"""
Security helpers:
- PBKDF2-HMAC-SHA256 password hashing
- Cryptographically secure session tokens
- HMAC-signed short-lived PDF & Video streaming tokens (bound to user + session + device)
- Single-device lock validation
- OTP generation & verification
"""
import base64
import hashlib
import hmac
import json
import re
import secrets
import threading
import time
from datetime import datetime, timezone
from config import APP_SECRET, BST

BANGLA_DIGITS_MAP = str.maketrans("০১২৩৪৫৬৭৮৯", "0123456789")
EMAIL_RE = re.compile(r"^[a-z0-9._%+\-]+@[a-z0-9.\-]+\.[a-z]{2,}$")
BD_PHONE_RE = re.compile(r"^01[3-9]\d{8}$")
HTML_TAG_RE = re.compile(r"<[^>]+>")


def translate_bangla_digits(text: str) -> str:
    return (text or "").translate(BANGLA_DIGITS_MAP)


def normalize_bd_phone(raw: str):
    """
    Normalizes Bangladeshi mobile numbers to canonical 11-digit 01XXXXXXXXX format.
    Supports 013-019 prefixes, +880/880/00880 country codes, spaces/hyphens, and Bangla digits ০-৯.
    Returns canonical '01XXXXXXXXX' string or None if invalid.
    """
    if not raw:
        return None
    s = translate_bangla_digits(str(raw)).strip()
    s = re.sub(r"[\s\-().]+", "", s)
    if s.startswith("+880"):
        s = "0" + s[4:]
    elif s.startswith("00880"):
        s = "0" + s[5:]
    elif s.startswith("880") and len(s) == 13:
        s = "0" + s[3:]
    elif len(s) == 10 and s.startswith("1"):
        s = "0" + s
    if BD_PHONE_RE.match(s):
        return s
    return None


def normalize_email(raw: str):
    if not raw:
        return None
    s = str(raw).strip().lower()
    if len(s) <= 120 and EMAIL_RE.match(s):
        return s
    return None


def detect_and_normalize_identifier(raw: str):
    """Detects whether input is a valid Email or Bangladeshi Phone Number and normalizes it."""
    if not raw:
        return None, None
    trimmed = str(raw).strip()
    if "@" in trimmed:
        em = normalize_email(trimmed)
        return ("email", em) if em else (None, None)
    ph = normalize_bd_phone(trimmed)
    if ph:
        return "mobile", ph
    return None, None


def sanitize_text(raw: str, max_len: int = 150) -> str:
    s = HTML_TAG_RE.sub("", str(raw or ""))
    s = re.sub(r"[\x00-\x1f\x7f]+", " ", s)
    s = re.sub(r"\s+", " ", s).strip()
    return s[:max_len]


class BruteForceRateLimiter:
    """Thread-safe sliding-window rate limiter for student and stricter admin login endpoints."""
    def __init__(self):
        self._lock = threading.Lock()
        self._attempts = {}

    def _prune(self, key: str, window_seconds: int, now: float):
        arr = self._attempts.get(key, [])
        cutoff = now - window_seconds
        arr = [t for t in arr if t > cutoff]
        if arr:
            self._attempts[key] = arr
        elif key in self._attempts:
            del self._attempts[key]
        return arr

    def check(self, key: str, max_attempts: int, window_seconds: int):
        now = time.time()
        with self._lock:
            arr = self._prune(key, window_seconds, now)
            if len(arr) >= max_attempts:
                retry_after = max(1, int(window_seconds - (now - arr[0])))
                return False, retry_after
            return True, 0

    def record_failure(self, key: str, window_seconds: int):
        now = time.time()
        with self._lock:
            arr = self._prune(key, window_seconds, now)
            arr.append(now)
            self._attempts[key] = arr

    def clear(self, key: str):
        with self._lock:
            self._attempts.pop(key, None)


RATE_LIMITER = BruteForceRateLimiter()


def now_utc_iso() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def now_bst() -> datetime:
    return datetime.now(BST)


def bst_day_index() -> int:
    """Deterministic daily index that ticks precisely at 12:00 AM BST (UTC+6)."""
    bst_epoch_seconds = int(time.time()) + (6 * 3600)
    return bst_epoch_seconds // 86400


def hash_password(password: str, salt: str = None) -> str:
    if salt is None:
        salt = secrets.token_hex(16)
    dk = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("utf-8"), 120000)
    return f"pbkdf2_sha256${salt}${dk.hex()}"


def verify_password(password: str, stored_hash: str) -> bool:
    try:
        algo, salt, expected = stored_hash.split("$", 2)
        if algo != "pbkdf2_sha256":
            return False
        dk = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("utf-8"), 120000)
        return hmac.compare_digest(dk.hex(), expected)
    except Exception:
        return False


def generate_token(length: int = 32) -> str:
    return secrets.token_urlsafe(length)


def generate_otp() -> str:
    return f"{secrets.randbelow(900000) + 100000}"


def generate_trx_id(prefix: str = "PBD") -> str:
    ts = datetime.now(BST).strftime("%y%m%d%H%M")
    rnd = secrets.token_hex(3).upper()
    return f"{prefix}{ts}{rnd}"


def sign_stream_token(payload: dict, ttl_seconds: int = 180) -> str:
    """Create a short-lived HMAC-SHA256 signed token for PDF or Video streaming."""
    data = dict(payload)
    data["exp"] = int(time.time()) + ttl_seconds
    raw = json.dumps(data, separators=(",", ":"), sort_keys=True).encode("utf-8")
    b64 = base64.urlsafe_b64encode(raw).decode("ascii").rstrip("=")
    sig = hmac.new(APP_SECRET.encode("utf-8"), b64.encode("ascii"), hashlib.sha256).hexdigest()
    return f"{b64}.{sig}"


def verify_stream_token(token: str):
    """Verify HMAC signature and expiration; return payload dict or None."""
    try:
        b64, sig = token.rsplit(".", 1)
        expected = hmac.new(APP_SECRET.encode("utf-8"), b64.encode("ascii"), hashlib.sha256).hexdigest()
        if not hmac.compare_digest(sig, expected):
            return None
        pad = "=" * ((4 - len(b64) % 4) % 4)
        payload = json.loads(base64.urlsafe_b64decode(b64 + pad).decode("utf-8"))
        if int(payload.get("exp", 0)) < int(time.time()):
            return None
        return payload
    except Exception:
        return None
