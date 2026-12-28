"""
Zero-Dependency Supabase Storage Bridge for prosnobd ("protected-pdfs" private bucket)
Uses Python stdlib urllib.request with SUPABASE_SERVICE_ROLE_KEY (server-side ONLY).
- Uploads Admin/Editor PDFs directly to the private "protected-pdfs" bucket when configured.
- Fetches PDF bytes server-side for view-only canvas streaming (/api/pdf/stream/<token>)
  so ZERO public download URLs are ever exposed to browsers.
"""
import json
import urllib.error
import urllib.parse
import urllib.request

from config import (
    SUPABASE_ANON_KEY,
    SUPABASE_PDF_BUCKET,
    SUPABASE_SERVICE_ROLE_KEY,
    SUPABASE_URL,
)


def is_supabase_client_configured() -> bool:
    return bool(SUPABASE_URL and SUPABASE_ANON_KEY)


def is_supabase_storage_configured() -> bool:
    return bool(SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY)


def _storage_headers(content_type: str = None, upsert: bool = False) -> dict:
    hdrs = {
        "apikey": SUPABASE_SERVICE_ROLE_KEY,
        "Authorization": f"Bearer {SUPABASE_SERVICE_ROLE_KEY}",
    }
    if content_type:
        hdrs["Content-Type"] = content_type
    if upsert:
        hdrs["x-upsert"] = "true"
    return hdrs


def upload_protected_pdf(object_path: str, pdf_bytes: bytes) -> tuple:
    """
    Uploads a validated PDF into the private Supabase Storage bucket `protected-pdfs`.
    Returns (ok: bool, message_or_path: str).
    """
    if not is_supabase_storage_configured():
        return False, "Supabase service role key not configured (using local protected_pdfs storage)."

    safe_path = urllib.parse.quote(object_path.lstrip("/"), safe="/")
    url = f"{SUPABASE_URL}/storage/v1/object/{SUPABASE_PDF_BUCKET}/{safe_path}"
    req = urllib.request.Request(
        url,
        data=pdf_bytes,
        method="POST",
        headers=_storage_headers("application/pdf", upsert=True),
    )
    try:
        with urllib.request.urlopen(req, timeout=20) as resp:
            return (200 <= resp.status < 300), object_path.lstrip("/")
    except urllib.error.HTTPError as e:
        err_body = e.read().decode("utf-8", errors="replace")
        return False, f"Supabase Storage upload HTTP {e.code}: {err_body[:200]}"
    except Exception as e:
        return False, f"Supabase Storage upload error: {e}"


def download_protected_pdf_bytes(object_path: str):
    """
    Downloads PDF bytes server-side from the private `protected-pdfs` bucket so app.py
    can stream them inline with no-store headers & HTML5 canvas watermarking.
    Returns bytes or None if unavailable.
    """
    if not is_supabase_storage_configured():
        return None

    safe_path = urllib.parse.quote(object_path.lstrip("/"), safe="/")
    url = f"{SUPABASE_URL}/storage/v1/object/authenticated/{SUPABASE_PDF_BUCKET}/{safe_path}"
    req = urllib.request.Request(url, method="GET", headers=_storage_headers())
    try:
        with urllib.request.urlopen(req, timeout=20) as resp:
            if resp.status == 200:
                return resp.read()
    except Exception:
        return None
    return None


def create_short_lived_signed_pdf_url(object_path: str, expires_in: int = 120):
    """Creates a short-lived signed URL (default 120s) for internal view-only streaming."""
    if not is_supabase_storage_configured():
        return None

    safe_path = urllib.parse.quote(object_path.lstrip("/"), safe="/")
    url = f"{SUPABASE_URL}/storage/v1/object/sign/{SUPABASE_PDF_BUCKET}/{safe_path}"
    payload = json.dumps({"expiresIn": int(expires_in)}).encode("utf-8")
    req = urllib.request.Request(
        url,
        data=payload,
        method="POST",
        headers=_storage_headers("application/json"),
    )
    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            signed = data.get("signedURL") or data.get("signedUrl")
            if signed:
                return f"{SUPABASE_URL}/storage/v1{signed}" if signed.startswith("/") else signed
    except Exception:
        return None
    return None


def check_supabase_connection() -> dict:
    """Checks Supabase configuration & private `protected-pdfs` bucket status for Main Admin."""
    info = {
        "client_configured": is_supabase_client_configured(),
        "storage_configured": is_supabase_storage_configured(),
        "supabase_url": SUPABASE_URL or "",
        "pdf_bucket": SUPABASE_PDF_BUCKET,
        "bucket_private_verified": False,
        "message": "Set SUPABASE_URL, SUPABASE_ANON_KEY, and SUPABASE_SERVICE_ROLE_KEY in .env to connect.",
    }
    if not is_supabase_storage_configured():
        return info

    url = f"{SUPABASE_URL}/storage/v1/bucket/{SUPABASE_PDF_BUCKET}"
    req = urllib.request.Request(url, method="GET", headers=_storage_headers())
    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            b = json.loads(resp.read().decode("utf-8"))
            is_private = (b.get("public") is False)
            info["bucket_private_verified"] = is_private
            info["message"] = (
                f"Connected to Supabase! Bucket '{SUPABASE_PDF_BUCKET}' is PRIVATE (zero public downloads)."
                if is_private
                else f"Warning: Bucket '{SUPABASE_PDF_BUCKET}' is public — run supabase/schema.sql to lock it!"
            )
    except urllib.error.HTTPError as e:
        info["message"] = f"Connected to Supabase URL, but bucket '{SUPABASE_PDF_BUCKET}' returned HTTP {e.code}. Run supabase/schema.sql in Supabase SQL Editor."
    except Exception as e:
        info["message"] = f"Could not reach Supabase: {e}"
    return info
