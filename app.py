"""
prosnobd (www.prosnobd.com) — Full-Stack Web Application Server
- Server-Side Rendered dynamic SEO & Open Graph metadata for every route
- Complete REST API for Students, Affiliates, Editors, and Admins
- Zero-download HMAC-signed PDF & private Video streaming (protected_pdfs never exposed publicly)
- Single-device lock enforcement & Admin device-change approval workflow
"""
import base64
import html
import json
import mimetypes
import os
import re
import threading
import time
import urllib.parse
from datetime import datetime, timedelta, timezone
from http import cookies
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

from admission_config import (
    ADMISSION_MENU_TREE, ADMISSION_ROUTE_MAP, ADMISSION_UNIVERSITIES
)
from test_paper_config import (
    TEST_PAPER_LEVELS, TEST_PAPER_MENU_TREE, TEST_PAPER_QA_SECTIONS
)
from govt_job_config import (
    GOVT_JOB_MENU_TREE, GOVT_JOB_PAGES, GOVT_JOB_UPLOAD_OPTIONS
)
from assets_gen import ensure_all_assets
from config import (
    ACADEMIC_TAXONOMY, BACKUP_DIR, BST, DEFAULT_EXAM_YEARS, DEFAULT_HOST,
    DEFAULT_PORT, EDUCATION_BOARDS, PROTECTED_PDF_DIR, PROTECTED_VIDEO_DIR,
    SITE_NAME, SITE_URL, STATIC_DIR, SUPABASE_ANON_KEY, SUPABASE_PDF_BUCKET,
    SUPABASE_URL, UPLOAD_DIR
)
from supabase_storage import (
    check_supabase_connection, download_protected_pdf_bytes,
    is_supabase_storage_configured, upload_protected_pdf
)
from supabase_sync import (
    sync_affiliate_application, sync_affiliate_payout_inquiry,
    sync_contact_inquiry, sync_device_change_inquiry,
    sync_enrollment_order, sync_refund_inquiry, sync_student_signup
)
from db import (
    compute_default_exam_rules, create_database_backup, dict_from_row,
    dicts_from_rows, get_conn, init_db
)
from security import (
    RATE_LIMITER, detect_and_normalize_identifier, generate_otp, generate_token,
    hash_password, normalize_bd_phone, normalize_email, now_bst, now_utc_iso,
    sanitize_text, sign_stream_token, verify_password, verify_stream_token
)
from services import (
    build_document_deep_link, calculate_checkout_quote,
    complete_payment_and_grant_access, evaluate_refund_eligibility,
    format_validity_label, get_admin_homepage_rotation_catalog,
    get_all_students_history_summary, get_effective_validity_days,
    get_homepage_data, get_settings, get_single_student_full_history,
    has_active_subscription, is_document_payable, log_user_history, mature_eligible_commissions,
    run_expiry_reminders, send_notification, sort_documents_by_latest_year,
    sync_expired_subscriptions, user_can_access_document, user_has_course_access
)

# Map URL slugs for Menubar category routes -> canonical category slug
ROUTE_TO_CATEGORY = {
    "/scholarship": ("scholarship", ""),
    "/ssc": ("ssc-test-paper", ""),
    "/hsc": ("hsc-test-paper", ""),
    "/test-papers/ssc": ("ssc-test-paper", ""),
    "/test-papers/hsc": ("hsc-test-paper", ""),
    "/university-admission": ("university-admission", ""),
    "/govt-job/bcs": ("bcs", ""),
    "/govt-job/bank-job": ("bank-job", ""),
    "/govt-job/teacher": ("teacher", ""),
    "/govt-job/judge": ("judge", ""),
    "/govt-job/engineer": ("engineer", ""),
    "/govt-job/bpsc": ("bpsc", ""),
    "/govt-job/police-nsi": ("police-nsi", ""),
    "/govt-job/police-and-nsi": ("police-nsi", ""),
    "/govt-job/police-nsi/police": ("police-nsi", "police"),
    "/govt-job/nbr": ("nbr", ""),
    "/govt-job/power-sector": ("power-sector", ""),
    "/govt-job/acc": ("acc", ""),
}


def sanitize_filename(name: str, allowed_exts: tuple) -> str:
    base = os.path.basename(name or "file")
    base = re.sub(r"[^a-zA-Z0-9._-]", "_", base)
    ext = os.path.splitext(base)[1].lower()
    if ext not in allowed_exts:
        ext = allowed_exts[0]
        base = os.path.splitext(base)[0] + ext
    return f"{int(time.time())}_{base}"


def build_seo_meta(conn, path: str) -> dict:
    """Computes dynamic SEO title, description, and Open Graph photocard image per route."""
    base_url = SITE_URL
    meta = {
        "title": "prosnobd — Bangladesh's Smart Exam, Question Bank & Career Portal",
        "description": "Access view-only question banks, SSC/HSC test papers, University Admission, BCS, Bank Job, Teacher, Police & NSI, Courses & live OMR Mock Tests in Bangladesh.",
        "image": "/static/images/prosnobd-ad-banner.png",
        "url": f"{base_url}{path}",
    }

    if path == "/" or path == "":
        hp = get_homepage_data(conn)
        govt_cards = hp["sections"]["govt_job"]
        if govt_cards:
            meta["image"] = govt_cards[0]["photocard_image"]
            titles = ", ".join(c["title"] for c in govt_cards[:2])
            meta["description"] = f"Today's Featured ({hp['bst_date']}): {titles} — plus Scholarship, SSC/HSC Test Papers, University Admission, Career Courses & OMR Mock Tests on prosnobd."
        return meta

    if path in ROUTE_TO_CATEGORY:
        cat_slug, sub = ROUTE_TO_CATEGORY[path]
        cat = conn.execute("SELECT * FROM categories WHERE slug = ?", (cat_slug,)).fetchone()
        if cat:
            label = "Police (Police & NSI)" if sub == "police" else cat["name"]
            meta["title"] = f"{label} Question Bank, PDFs & Mock Tests — prosnobd"
            meta["description"] = cat["description"] or meta["description"]
            # Prefer today's active rotated photocard if applicable
            if cat_slug in ("bcs", "bank-job", "teacher", "police-nsi"):
                hp = get_homepage_data(conn)
                for gc in hp["sections"]["govt_job"]:
                    if gc.get("category_slug") == cat_slug and (not sub or gc.get("sub_category") == sub):
                        meta["image"] = gc["photocard_image"]
                        meta["title"] = f"{gc['title']} | {label} — prosnobd"
                        break
            else:
                meta["image"] = cat["hero_image"] or meta["image"]
        return meta

    if path.startswith("/others/courses/"):
        slug = path.split("/others/courses/", 1)[1].strip("/")
        course = conn.execute("SELECT * FROM courses WHERE slug = ?", (slug,)).fetchone()
        if course:
            meta["title"] = f"{course['title']} — Online Career Course | prosnobd"
            meta["description"] = course["subtitle"]
            meta["image"] = course["photocard_image"]
        return meta

    if path in ("/scholarship/class-5", "/scholarship/class-8"):
        cls_key = path.rsplit("/", 1)[-1]
        cls_info = ACADEMIC_TAXONOMY["scholarship"]["classes"][cls_key]
        meta["title"] = f"{cls_info['title']} — prosnobd"
        meta["description"] = f"{cls_info['title']} organized by Bangla, English, Math, Science & BGS."
        meta["image"] = "/static/images/cards/sch-class5.png" if cls_key == "class-5" else "/static/images/cards/sch-class8.png"
        return meta

    m_board = re.match(r"^/(ssc|hsc)/(common-subjects|science|commerce|arts)(?:/(\d{4}))?$", path)
    if m_board:
        lvl, grp, yr = m_board.group(1), m_board.group(2), m_board.group(3) or "2026"
        g_info = ACADEMIC_TAXONOMY[lvl]["groups"][grp]
        meta["title"] = f"{lvl.upper()} {yr} {g_info['name']} Question Bank & PDFs — prosnobd"
        meta["description"] = f"All Education Boards {lvl.upper()} {yr} {g_info['name']} subject-wise question papers & view-only PDFs on prosnobd."
        meta["image"] = "/static/images/cards/tp-ssc-sci.png" if lvl == "ssc" else "/static/images/cards/tp-hsc-sci.png"
        return meta

    if path in ADMISSION_ROUTE_MAP:
        uni_slug = ADMISSION_ROUTE_MAP[path]
        u_info = ADMISSION_UNIVERSITIES[uni_slug]
        meta["title"] = f"{u_info['name']} Admission Question Bank & Units — prosnobd"
        meta["description"] = f"{u_info['name']} ({u_info['bn']}) admission test unit-wise question papers, view-only PDFs & iconic campus showcase on prosnobd."
        meta["image"] = u_info["default_card"]
        return meta

    if path.startswith("/test-paper/") or path.startswith("/ssc-test-paper/") or path.startswith("/hsc-test-paper/"):
        if path.startswith("/test-paper/"):
            parts = [p for p in path[len("/test-paper/"):].split("/") if p]
        else:
            parts = [p for p in path.strip("/").split("/") if p]
        if parts and parts[0] in TEST_PAPER_LEVELS:
            lvl = TEST_PAPER_LEVELS[parts[0]]
            if len(parts) == 1:
                meta["title"] = f"{lvl['name']} — All Groups & Top School/College Papers | prosnobd"
            elif len(parts) == 2 and parts[1] in lvl["groups"]:
                grp = lvl["groups"][parts[1]]
                meta["title"] = f"{lvl['name']} — {grp['name']} | prosnobd"
            elif len(parts) >= 3 and parts[1] in lvl["groups"]:
                grp = lvl["groups"][parts[1]]
                subj = next((s for s in grp["subjects"] if s["slug"] == parts[2]), None)
                if subj:
                    meta["title"] = f"{subj['name']} | {lvl['name']} — {grp['name']} | prosnobd"
            meta["image"] = "/static/images/cards/tp-ssc-sci.png" if parts[0] == "ssc-test-paper" else "/static/images/cards/tp-hsc-sci.png"
            return meta

    if path in GOVT_JOB_PAGES:
        pg = GOVT_JOB_PAGES[path]
        meta["title"] = f"{pg['title']} | Govt. Job — prosnobd"
        meta["description"] = f"{pg['title']} — {pg['section_title']} on prosnobd."
        meta["image"] = "/static/images/cards/bcs-46.png" if pg["category_slug"] == "bcs" else (
            "/static/images/cards/bank-bb.png" if pg["category_slug"] == "bank-job" else "/static/images/cards/teacher-primary.png"
        )
        return meta

    if path == "/others/courses":
        meta["title"] = "Career Courses (Web Dev with AI, Cyber Security, Python, MS Office) — prosnobd"
        meta["image"] = "/static/images/cards/course-web-ai.png"
    elif path == "/others/mock-test" or path == "/others/mock-test/search":
        meta["title"] = "Live OMR Mock Test Search & Engine (30% Subscriber Discount) — prosnobd"
        meta["image"] = "/static/images/cards/bcs-46.png"
    elif path == "/affiliate/login":
        meta["title"] = "Affiliate Login — prosnobd Affiliate Program"
        meta["description"] = "Sign in to your prosnobd Affiliate Dashboard to view referral links, custom coupons, live analytics, and bKash/Nagad payouts."
    elif path == "/affiliate/register":
        meta["title"] = "Affiliate Register — Earn 15% Commission | prosnobd"
        meta["description"] = "Apply to become a prosnobd Affiliate Partner and earn 15% commission via bKash or Nagad (BDT 500 minimum payout)."
    elif path == "/affiliate/verify":
        meta["title"] = "Affiliate Verification Portal — Prosnobd"
    elif path == "/verify-certificate":
        meta["title"] = "Verify Certificate — Prosnobd"
    elif path.startswith("/affiliate"):
        meta["title"] = "prosnobd Affiliate Program — Earn 15% Commission via bKash & Nagad"
        meta["description"] = "Join the prosnobd Affiliate Program. Share referral links & custom coupons to earn 15% commission paid directly via bKash or Nagad."
    elif path == "/terms-and-conditions":
        meta["title"] = "Terms & Conditions — prosnobd"
    elif path == "/refund-policy":
        meta["title"] = "Cancellation & Refund Policy — prosnobd"
    elif path == "/privacy-policy":
        meta["title"] = "Privacy Policy — prosnobd"
    elif path == "/about":
        meta["title"] = "About & Contact Us — prosnobd"
    elif path == "/contact":
        meta["title"] = "Contact & Support Inquiry — prosnobd"
        meta["description"] = "Send your inquiry about Scholarship, SSC/HSC, University Admission, Govt. Job subscriptions, Courses, or Mock Tests to prosnobd."
    elif path == "/login":
        meta["title"] = "Student Login — prosnobd"
        meta["description"] = "Sign in to your prosnobd student account with your Bangladeshi mobile number or email."
    elif path == "/register":
        meta["title"] = "Student Sign Up — prosnobd"
        meta["description"] = "Create your free prosnobd student account for Scholarship, SSC, HSC, Admission Test & Govt. Job prep."
    elif path == "/forgot-password":
        meta["title"] = "Reset Password — prosnobd"
    elif path == "/dashboard":
        meta["title"] = "Student Dashboard — prosnobd"
    elif path in ("/admin", "/admin/login"):
        meta["title"] = "Admin Sign In — prosnobd"
        meta["noindex"] = True

    return meta


def render_spa_shell(meta: dict) -> bytes:
    t = html.escape(meta["title"])
    d = html.escape(meta["description"])
    img = html.escape(meta["image"])
    url = html.escape(meta["url"])
    robots_tag = '\n  <meta name="robots" content="noindex, nofollow, noarchive" />' if meta.get("noindex") else ""
    page = f"""<!DOCTYPE html>
<html lang="bn">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0" />
  <title>{t}</title>{robots_tag}
  <link rel="icon" type="image/jpeg" href="/static/images/prosnobd-icon.jpg" />
  <link rel="apple-touch-icon" href="/static/images/prosnobd-icon.jpg" />
  <meta name="description" content="{d}" />
  <meta property="og:site_name" content="prosnobd" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="{t}" />
  <meta property="og:description" content="{d}" />
  <meta property="og:image" content="{img}" />
  <meta property="og:url" content="{url}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="{t}" />
  <meta name="twitter:description" content="{d}" />
  <meta name="twitter:image" content="{img}" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Bengali:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="/static/css/styles.css?v=20261228b" />
  <!-- PDF.js for secure HTML5 Canvas view-only rendering (with built-in offline canvas fallback) -->
  <script src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js" defer></script>
  <!-- Public Supabase Client Config -->
  <script>window.__PROSNOBD_ENV__ = {json.dumps({"SUPABASE_URL": SUPABASE_URL, "SUPABASE_ANON_KEY": SUPABASE_ANON_KEY, "SUPABASE_PDF_BUCKET": SUPABASE_PDF_BUCKET})};</script>
  <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js"></script>
</head>
<body>
  <div id="app">
    <div class="boot-loader">
      <div class="boot-brand">
        <img src="/static/images/prosnobd-icon.jpg" alt="prosnobd" class="boot-brand-icon" />
        <span>prosnobd</span>
      </div>
      <div class="boot-spinner"></div>
    </div>
  </div>
  <div id="modal-root"></div>
  <div id="toast-root"></div>
  <script src="/static/js/supabaseClient.js?v=20261228b"></script>
  <script src="/static/js/api.js?v=20261228b"></script>
  <script src="/static/js/components.js?v=20261228b"></script>
  <script src="/static/js/pages.js?v=20261228b"></script>
  <script src="/static/js/admin.js?v=20261228b"></script>
</body>
</html>"""
    return page.encode("utf-8")


def normalize_video_embed_url(raw_url: str) -> str:
    """Converts YouTube, Shorts, Vimeo, or Google Drive links into clean private embed URLs."""
    u = (raw_url or "").strip()
    if not u:
        return ""
    m_yt = re.search(r"(?:youtube\.com/(?:watch\?v=|shorts/|embed/)|youtu\.be/)([A-Za-z0-9_-]{6,})", u)
    if m_yt:
        return f"https://www.youtube.com/embed/{m_yt.group(1)}?rel=0&modestbranding=1"
    m_vm = re.search(r"vimeo\.com/(?:video/)?(\d+)", u)
    if m_vm:
        return f"https://player.vimeo.com/video/{m_vm.group(1)}"
    m_gd = re.search(r"drive\.google\.com/file/d/([A-Za-z0-9_-]+)", u)
    if m_gd:
        return f"https://drive.google.com/file/d/{m_gd.group(1)}/preview"
    return u


class ProsnoBDHandler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, format, *args):
        # Clean concise server log
        pass

    # ---------- Helpers ----------
    def _send_bytes(self, status: int, data: bytes, content_type: str, extra_headers: dict = None):
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(data)))
        self.send_header("X-Content-Type-Options", "nosniff")
        if extra_headers:
            for k, v in extra_headers.items():
                self.send_header(k, v)
        self.end_headers()
        self.wfile.write(data)

    def _send_json(self, status: int, payload: dict, extra_headers: dict = None):
        raw = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        hdrs = {"Cache-Control": "no-store"}
        if extra_headers:
            hdrs.update(extra_headers)
        self._send_bytes(status, raw, "application/json; charset=utf-8", hdrs)

    def _read_json_body(self) -> dict:
        length = int(self.headers.get("Content-Length", "0") or 0)
        if length <= 0 or length > 115 * 1024 * 1024:
            return {}
        raw = self.rfile.read(length)
        try:
            return json.loads(raw.decode("utf-8"))
        except Exception:
            return {}

    def _get_cookies(self) -> dict:
        c = cookies.SimpleCookie()
        raw = self.headers.get("Cookie", "")
        if raw:
            try:
                c.load(raw)
            except Exception:
                pass
        return {k: v.value for k, v in c.items()}

    def _get_device_fp(self) -> str:
        return (self.headers.get("X-Device-Fingerprint") or "").strip()[:120]

    def _get_session_token(self) -> str:
        auth = self.headers.get("Authorization", "")
        if auth.startswith("Bearer "):
            return auth[7:].strip()
        return self._get_cookies().get("prosnobd_session", "")

    def _get_current_user(self, conn):
        token = self._get_session_token()
        if not token:
            return None, None
        row = conn.execute("""
            SELECT s.token, s.device_fp, s.device_label, s.is_active,
                   u.id, u.full_name, u.email, u.mobile, u.role, u.district,
                   u.address, u.institution_name, u.academic_category, u.bound_device_fp, u.bound_device_label,
                   u.device_changes_used, u.voucher_balance, u.created_at
            FROM sessions s JOIN users u ON u.id = s.user_id
            WHERE s.token = ? AND s.is_active = 1 AND COALESCE(u.is_active, 1) = 1
        """, (token,)).fetchone()
        if not row:
            return None, None
        u = dict(row)
        # Update last_seen and immediately release write lock
        conn.execute("UPDATE sessions SET last_seen_at = ? WHERE token = ?", (now_utc_iso(), token))
        conn.commit()
        return u, token

    def _check_device_lock_for_user(self, conn, user: dict, req_fp: str) -> tuple:
        """
        Enforces Single-Device Lock:
        If user has any active paid subscription and a bound_device_fp different from current device,
        return (False, error_message).
        """
        if not user or user["role"] in ("admin", "editor"):
            return True, None
        now = now_utc_iso()
        has_paid_sub = conn.execute(
            "SELECT id FROM subscriptions WHERE user_id = ? AND status = 'active' AND expires_at > ? LIMIT 1",
            (user["id"], now)
        ).fetchone()
        if has_paid_sub and user["bound_device_fp"] and req_fp and user["bound_device_fp"] != req_fp:
            return False, "This subscription is locked to another device. Submit a device-change request to continue."
        return True, None

    def _serve_static_file(self, base_dir: str, rel_path: str):
        # Strictly prevent directory traversal and NEVER serve protected_pdfs or protected_videos
        safe_rel = os.path.normpath(urllib.parse.unquote(rel_path)).lstrip("\\/")
        low = safe_rel.lower()
        if (
            safe_rel.startswith("..")
            or "protected_pdfs" in low
            or "protected_videos" in low
            or low.endswith(".pdf")
            or low.endswith((".mp4", ".webm", ".mov", ".mkv"))
        ):
            self._send_json(403, {"error": "Direct protected media access is strictly forbidden."})
            return
        full_path = os.path.abspath(os.path.join(base_dir, safe_rel))
        if not full_path.startswith(os.path.abspath(base_dir)) or not os.path.isfile(full_path):
            self._send_bytes(404, b"Not Found", "text/plain")
            return
        ctype, _ = mimetypes.guess_type(full_path)
        if not ctype:
            ctype = "application/octet-stream"
        with open(full_path, "rb") as f:
            data = f.read()
        self._send_bytes(200, data, ctype, {"Cache-Control": "public, max-age=3600"})

    # ---------- HTTP Methods ----------
    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path
        qs = urllib.parse.parse_qs(parsed.query)

        # Static assets & admin uploads (non-PDF images only)
        if path.startswith("/static/"):
            self._serve_static_file(STATIC_DIR, path[len("/static/"):])
            return
        if path.startswith("/uploads/"):
            self._serve_static_file(UPLOAD_DIR, path[len("/uploads/"):])
            return

        # API routes
        if path.startswith("/api/"):
            self._handle_api_get(path, qs)
            return

        # Referral tracking cookie (?ref=CODE) on any SPA page navigation
        extra_headers = {}
        ref_param = (qs.get("ref") or [""])[0].strip().upper()
        conn = get_conn()
        try:
            if ref_param:
                aff = conn.execute("SELECT id, ref_code FROM affiliates WHERE UPPER(ref_code) = ? AND status = 'approved'", (ref_param,)).fetchone()
                if aff:
                    conn.execute("UPDATE affiliates SET clicks = clicks + 1 WHERE id = ?", (aff["id"],))
                    conn.commit()
                    settings = get_settings(conn)
                    cookie_days = int(settings.get("affiliate_cookie_days", "30") or 30)
                    max_age = cookie_days * 86400
                    extra_headers["Set-Cookie"] = f"prosnobd_ref={aff['ref_code']}; Path=/; Max-Age={max_age}; SameSite=Lax"

            meta = build_seo_meta(conn, path)
            if path.startswith("/admin"):
                extra_headers["X-Robots-Tag"] = "noindex, nofollow, noarchive"
                extra_headers["Cache-Control"] = "no-store"
            body = render_spa_shell(meta)
            self._send_bytes(200, body, "text/html; charset=utf-8", extra_headers)
        finally:
            conn.close()

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path.startswith("/api/"):
            self._handle_api_post(parsed.path, self._read_json_body())
        else:
            self._send_json(404, {"error": "Endpoint not found"})

    def do_PUT(self):
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path.startswith("/api/"):
            self._handle_api_put(parsed.path, self._read_json_body())
        else:
            self._send_json(404, {"error": "Endpoint not found"})

    def do_DELETE(self):
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path.startswith("/api/"):
            self._handle_api_delete(parsed.path)
        else:
            self._send_json(404, {"error": "Endpoint not found"})

    # ---------- GET API ----------
    def _handle_api_get(self, path: str, qs: dict):
        conn = get_conn()
        try:
            user, _ = self._get_current_user(conn)
            mature_eligible_commissions(conn)

            # 1. Bootstrap config & session
            if path == "/api/bootstrap":
                settings = get_settings(conn)
                cats = dicts_from_rows(conn.execute("SELECT * FROM categories").fetchall())
                ad_rows = dicts_from_rows(conn.execute("SELECT * FROM ad_slots").fetchall())
                ads_map = {a["slot_id"]: a for a in ad_rows}
                val_days = int(settings.get("default_validity_days", "365") or 365)

                aff_status = None
                if user:
                    aff = conn.execute("SELECT status, ref_code, coupon_code FROM affiliates WHERE user_id = ?", (user["id"],)).fetchone()
                    if aff:
                        aff_status = dict(aff)
                    # Check if device-locked
                    ok_dev, lock_msg = self._check_device_lock_for_user(conn, user, self._get_device_fp())
                    user["device_locked"] = not ok_dev
                    user["device_lock_message"] = lock_msg
                    user["affiliate"] = aff_status

                ref_cookie = self._get_cookies().get("prosnobd_ref", "")
                self._send_json(200, {
                    "site": {
                        "name": SITE_NAME,
                        "domain": "www.prosnobd.com",
                        "currency": settings.get("currency", "BDT"),
                        "currency_symbol": settings.get("currency_symbol", "৳"),
                        "support_email": settings.get("support_email"),
                        "helpline_number": settings.get("helpline_number"),
                        "default_validity_days": val_days,
                        "default_validity_label": format_validity_label(val_days),
                        "affiliate_commission_rate": float(settings.get("affiliate_commission_rate", "15")),
                        "affiliate_min_payout": float(settings.get("affiliate_min_payout", "500")),
                        "affiliate_cookie_days": int(settings.get("affiliate_cookie_days", "30")),
                        "affiliate_hold_days": int(settings.get("affiliate_hold_days", "8")),
                        "ad_global": {
                            "mode": settings.get("ad_global_mode", "default_brand"),
                            "image_url": settings.get("ad_global_image", "/static/images/prosnobd-ad-banner.png"),
                            "link_url": settings.get("ad_global_link", "/others/courses"),
                            "script_html": settings.get("ad_global_script", ""),
                        }
                    },
                    "categories": cats,
                    "taxonomy": ACADEMIC_TAXONOMY,
                    "boards": EDUCATION_BOARDS,
                    "admission_menu": ADMISSION_MENU_TREE,
                    "admission_universities": ADMISSION_UNIVERSITIES,
                    "test_paper_menu": TEST_PAPER_MENU_TREE,
                    "test_paper_levels": TEST_PAPER_LEVELS,
                    "test_paper_qa_sections": TEST_PAPER_QA_SECTIONS,
                    "govt_job_menu": GOVT_JOB_MENU_TREE,
                    "govt_job_upload_options": GOVT_JOB_UPLOAD_OPTIONS,
                    "ad_slots": ads_map,
                    "user": user,
                    "referral_cookie": ref_cookie,
                })
                return

            # 2. Homepage 2x2 grids + BST Daily Rotation (supports optional ?day_offset for deterministic testing)
            if path == "/api/homepage":
                try:
                    d_off = int((qs.get("day_offset") or ["0"])[0])
                except ValueError:
                    d_off = 0
                self._send_json(200, get_homepage_data(conn, day_offset=d_off))
                return

            # 2B. Dynamic Subject/Section Photocard SVG Generator for Daily Rotated Homepage Cards
            if path.startswith("/api/home-card-art/"):
                parts = [p for p in path[len("/api/home-card-art/"):].split("/") if p]
                if len(parts) >= 2:
                    bucket, subj_slug = parts[0], parts[1]
                    palettes = [
                        ("#022c22", "#047857", "#f59e0b"),
                        ("#0f172a", "#1d4ed8", "#38bdf8"),
                        ("#1e1b4b", "#6d28d9", "#fbbf24"),
                        ("#3b0764", "#be185d", "#34d399"),
                        ("#14532d", "#15803d", "#facc15"),
                        ("#172554", "#0369a1", "#fb923c"),
                        ("#451a03", "#b45309", "#fde047"),
                    ]
                    p_idx = sum(ord(ch) for ch in (bucket + ":" + subj_slug)) % len(palettes)
                    c0, c1, c2 = palettes[p_idx]

                    # Resolve readable bucket badge & subject name
                    badge_map = {
                        "scholarship-c5": "SCHOLARSHIP • CLASS 5",
                        "scholarship-c8": "SCHOLARSHIP • CLASS 8",
                        "ssc-common-subjects": "SSC • COMMON SUBJECTS",
                        "ssc-science": "SSC • SCIENCE",
                        "ssc-commerce": "SSC • COMMERCE",
                        "ssc-arts": "SSC • ARTS",
                        "hsc-common-subjects": "HSC • COMMON SUBJECTS",
                        "hsc-science": "HSC • SCIENCE",
                        "hsc-commerce": "HSC • COMMERCE",
                        "hsc-arts": "HSC • ARTS",
                    }
                    badge_txt = badge_map.get(bucket, bucket.replace("-", " ").upper())
                    subj_name = subj_slug.replace("-", " ").title()
                    # Try exact subject label from ACADEMIC_TAXONOMY
                    if bucket == "scholarship-c5":
                        m = next((s["name"] for s in ACADEMIC_TAXONOMY["scholarship"]["classes"]["class-5"]["subjects"] if s["slug"] == subj_slug), None)
                        if m: subj_name = m
                    elif bucket == "scholarship-c8":
                        m = next((s["name"] for s in ACADEMIC_TAXONOMY["scholarship"]["classes"]["class-8"]["subjects"] if s["slug"] == subj_slug), None)
                        if m: subj_name = m
                    elif bucket.startswith("ssc-"):
                        grp = bucket[4:]
                        if grp in ACADEMIC_TAXONOMY["ssc"]["groups"]:
                            m = next((s["name"] for s in ACADEMIC_TAXONOMY["ssc"]["groups"][grp]["subjects"] if s["slug"] == subj_slug), None)
                            if m: subj_name = m
                    elif bucket.startswith("hsc-"):
                        grp = bucket[4:]
                        if grp in ACADEMIC_TAXONOMY["hsc"]["groups"]:
                            m = next((s["name"] for s in ACADEMIC_TAXONOMY["hsc"]["groups"][grp]["subjects"] if s["slug"] == subj_slug), None)
                            if m: subj_name = m

                    s_esc = html.escape(subj_name[:38])
                    b_esc = html.escape(badge_txt[:34])
                    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 420" width="600" height="420">
  <defs>
    <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="{c0}"/><stop offset="60%" stop-color="{c1}"/><stop offset="100%" stop-color="#020617"/>
    </linearGradient>
  </defs>
  <rect width="600" height="420" fill="url(#g)"/>
  <circle cx="510" cy="86" r="115" fill="{c2}" opacity="0.22"/>
  <circle cx="95" cy="365" r="95" fill="#ffffff" opacity="0.08"/>
  <rect x="34" y="34" width="320" height="36" rx="18" fill="rgba(255,255,255,0.16)"/>
  <text x="52" y="58" fill="#fef08a" font-family="Plus Jakarta Sans,Segoe UI,sans-serif" font-size="15" font-weight="800">{b_esc}</text>
  <text x="34" y="185" fill="#ffffff" font-family="Noto Sans Bengali,Plus Jakarta Sans,Segoe UI,sans-serif" font-size="34" font-weight="900">{s_esc}</text>
  <rect x="34" y="210" width="110" height="7" rx="3.5" fill="{c2}"/>
  <text x="34" y="264" fill="#e2e8f0" font-family="Plus Jakarta Sans,Segoe UI,sans-serif" font-size="18" font-weight="600">Updated Questions &amp; View-Only PDFs</text>
  <rect x="34" y="330" width="175" height="40" rx="20" fill="rgba(255,255,255,0.14)"/>
  <text x="56" y="356" fill="#ffffff" font-family="Plus Jakarta Sans,Segoe UI,sans-serif" font-size="16" font-weight="800">prosnobd.com</text>
</svg>'''.encode("utf-8")
                    self._send_bytes(200, svg, "image/svg+xml; charset=utf-8", {"Cache-Control": "public, max-age=3600"})
                    return
                self._send_bytes(404, b"Not found", "text/plain")
                return

            # 2C. Dynamic 9:16 Vertical Portrait Poster SVG for Student Success Stories (Admin-replaceable)
            if path.startswith("/api/story-poster/"):
                sid_str = path[len("/api/story-poster/"):].strip("/")
                try:
                    sid = int(sid_str)
                except ValueError:
                    self._send_bytes(404, b"Not found", "text/plain")
                    return
                row = dict_from_row(conn.execute("SELECT * FROM success_stories WHERE id = ?", (sid,)).fetchone())
                if not row:
                    self._send_bytes(404, b"Story not found", "text/plain")
                    return
                palettes = [
                    ("#1c1917", "#7c2d12", "#f59e0b"),
                    ("#0f172a", "#065f46", "#34d399"),
                    ("#1e1b4b", "#6d28d9", "#fbbf24"),
                    ("#1f2937", "#9a3412", "#38bdf8"),
                    ("#0c4a6e", "#1e3a8a", "#facc15"),
                    ("#3b0764", "#9d174d", "#fb7185"),
                ]
                c0, c1, c2 = palettes[(sid - 1) % len(palettes)]
                initials = "".join([w[0].upper() for w in (row["student_name"] or "PS").split()[:2]]) or "PS"
                badge = html.escape((row.get("badge") or "HIGH ACHIEVER")[:26])
                quote_short = html.escape((row.get("achievement_quote") or "")[:36])
                svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 600" width="360" height="600">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="{c0}"/><stop offset="55%" stop-color="{c1}"/><stop offset="100%" stop-color="#050505"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="35%" r="55%">
      <stop offset="0%" stop-color="{c2}" stop-opacity="0.32"/><stop offset="100%" stop-color="{c2}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="360" height="600" fill="url(#bg)"/>
  <rect width="360" height="600" fill="url(#glow)"/>
  <circle cx="180" cy="215" r="88" fill="rgba(255,255,255,0.12)" stroke="{c2}" stroke-width="3"/>
  <circle cx="180" cy="188" r="36" fill="rgba(255,255,255,0.22)"/>
  <path d="M114 282 C122 242 238 242 246 282" fill="rgba(255,255,255,0.18)"/>
  <text x="180" y="200" text-anchor="middle" fill="#ffffff" font-family="Plus Jakarta Sans,Segoe UI,sans-serif" font-size="28" font-weight="900">{html.escape(initials)}</text>
  <rect x="75" y="34" width="210" height="32" rx="16" fill="rgba(0,0,0,0.45)" stroke="{c2}" stroke-opacity="0.6"/>
  <text x="180" y="55" text-anchor="middle" fill="#fef08a" font-family="Plus Jakarta Sans,Segoe UI,sans-serif" font-size="13" font-weight="800">★ {badge}</text>
  <text x="180" y="388" text-anchor="middle" fill="#fde047" font-family="Noto Sans Bengali,Plus Jakarta Sans,sans-serif" font-size="15" font-weight="700">{quote_short}</text>
  <text x="180" y="420" text-anchor="middle" fill="rgba(255,255,255,0.55)" font-family="Plus Jakarta Sans,Segoe UI,sans-serif" font-size="12" font-weight="700">prosnobd Student Story</text>
</svg>'''.encode("utf-8")
                self._send_bytes(200, svg, "image/svg+xml; charset=utf-8", {"Cache-Control": "public, max-age=3600"})
                return

            # 3. Fast Global Search
            if path == "/api/search":
                q = (qs.get("q") or [""])[0].strip()
                if not q:
                    self._send_json(200, {"results": []})
                    return
                like = f"%{q}%"
                results = []

                docs = dicts_from_rows(conn.execute("""
                    SELECT id, slug, category_slug, sub_category, title, subtitle, year, institution, photocard_image, is_paid
                    FROM documents
                    WHERE title LIKE ? OR subtitle LIKE ? OR year LIKE ? OR institution LIKE ? OR category_slug LIKE ?
                    ORDER BY CAST(year AS INTEGER) DESC, year DESC, id DESC
                    LIMIT 24
                """, (like, like, like, like, like)).fetchall())
                for dd in sort_documents_by_latest_year(docs)[:12]:
                    results.append({
                        "type": "Question / PDF",
                        "title": dd["title"],
                        "subtitle": f"{dd['institution']} • {dd['year']}",
                        "url": build_document_deep_link(dd),
                        "image": dd["photocard_image"],
                        "badge": "FREE" if not dd["is_paid"] else "PRO PDF"
                    })

                courses = conn.execute("""
                    SELECT slug, title, subtitle, price, photocard_image FROM courses
                    WHERE title LIKE ? OR subtitle LIKE ? OR description LIKE ?
                    LIMIT 6
                """, (like, like, like)).fetchall()
                for c in courses:
                    results.append({
                        "type": "Course",
                        "title": c["title"],
                        "subtitle": c["subtitle"],
                        "url": f"/others/courses/{c['slug']}",
                        "image": c["photocard_image"],
                        "badge": f"৳{int(c['price'])}"
                    })

                cats = conn.execute("""
                    SELECT slug, name, bn_name, group_key, hero_image FROM categories
                    WHERE name LIKE ? OR bn_name LIKE ? OR description LIKE ?
                    LIMIT 6
                """, (like, like, like)).fetchall()
                for c in cats:
                    url_map = {
                        "scholarship": "/scholarship",
                        "ssc-test-paper": "/test-papers/ssc",
                        "hsc-test-paper": "/test-papers/hsc",
                        "university-admission": "/university-admission",
                    }
                    url = url_map.get(c["slug"], f"/govt-job/{c['slug']}")
                    results.append({
                        "type": "Category",
                        "title": f"{c['name']} ({c['bn_name']})",
                        "subtitle": "Question Bank & Mock Tests",
                        "url": url,
                        "image": c["hero_image"],
                        "badge": "CATEGORY"
                    })

                mocks = conn.execute("""
                    SELECT slug, category_slug, title, subtitle FROM mock_tests
                    WHERE is_published = 1 AND (title LIKE ? OR subtitle LIKE ? OR category_slug LIKE ?)
                    LIMIT 6
                """, (like, like, like)).fetchall()
                for m in mocks:
                    results.append({
                        "type": "Mock Test",
                        "title": m["title"],
                        "subtitle": m["subtitle"],
                        "url": f"/others/mock-test?category={m['category_slug']}",
                        "image": "/static/images/cards/bcs-46.png",
                        "badge": "OMR TEST"
                    })

                self._send_json(200, {"query": q, "results": results})
                return

            # 4. Category Page Data
            if path.startswith("/api/category/"):
                cat_slug = path[len("/api/category/"):].strip("/")
                sub_filter = (qs.get("sub") or [""])[0].strip().lower()
                cat = dict_from_row(conn.execute("SELECT * FROM categories WHERE slug = ?", (cat_slug,)).fetchone())
                if not cat:
                    self._send_json(404, {"error": "Category not found"})
                    return

                if sub_filter:
                    docs = dicts_from_rows(conn.execute("""
                        SELECT id, slug, category_slug, sub_category, title, subtitle, year, institution,
                               photocard_image, is_paid, price, preview_questions_json, is_pinned
                        FROM documents WHERE category_slug = ? AND LOWER(sub_category) = ?
                        ORDER BY CAST(year AS INTEGER) DESC, year DESC, id DESC
                    """, (cat_slug, sub_filter)).fetchall())
                else:
                    docs = dicts_from_rows(conn.execute("""
                        SELECT id, slug, category_slug, sub_category, title, subtitle, year, institution,
                               photocard_image, is_paid, price, preview_questions_json, is_pinned
                        FROM documents WHERE category_slug = ?
                        ORDER BY CAST(year AS INTEGER) DESC, year DESC, id DESC
                    """, (cat_slug,)).fetchall())
                docs = sort_documents_by_latest_year(docs)

                for d in docs:
                    d["can_view"] = user_can_access_document(conn, user, d)
                    d["preview_questions"] = json.loads(d.pop("preview_questions_json") or "[]")

                val_days = get_effective_validity_days(conn, cat_slug)
                has_cat_sub = bool(user and (user["role"] in ("admin", "editor") or has_active_subscription(conn, user["id"], "category_sub", cat_slug)))
                has_mock_sub = bool(user and (user["role"] in ("admin", "editor") or has_active_subscription(conn, user["id"], "mock_package", cat_slug)))

                cat["validity_days"] = val_days
                cat["validity_label"] = format_validity_label(val_days)
                cat["has_category_subscription"] = has_cat_sub
                cat["has_mock_subscription"] = has_mock_sub
                cat["mock_discounted_price"] = round(cat["mock_test_price"] * 0.70, 2) if has_cat_sub else cat["mock_test_price"]

                mocks = dicts_from_rows(conn.execute("""
                    SELECT id, slug, title, subtitle, duration_minutes, total_marks, negative_marking, is_free_demo
                    FROM mock_tests WHERE category_slug = ? AND is_published = 1
                """, (cat_slug,)).fetchall())

                self._send_json(200, {"category": cat, "sub_filter": sub_filter, "documents": docs, "mock_tests": mocks})
                return

            # 4B. Dedicated Scholarship Class 5 / Class 8 Multi-Page API (5 Exact Subjects)
            if path in ("/api/scholarship/class-5", "/api/scholarship/class-8"):
                cls_slug = path.rsplit("/", 1)[-1]
                cls_cfg = ACADEMIC_TAXONOMY["scholarship"]["classes"][cls_slug]
                cat = dict_from_row(conn.execute("SELECT * FROM categories WHERE slug = 'scholarship'").fetchone())
                val_days = get_effective_validity_days(conn, "scholarship")
                has_sub = bool(user and (user["role"] in ("admin", "editor") or has_active_subscription(conn, user["id"], "category_sub", "scholarship")))
                docs = sort_documents_by_latest_year(dicts_from_rows(conn.execute("""
                    SELECT id, slug, category_slug, sub_category, subject, board, title, subtitle, year, institution,
                           photocard_image, is_paid, price
                    FROM documents
                    WHERE category_slug = 'scholarship' AND LOWER(sub_category) = ?
                    ORDER BY CAST(year AS INTEGER) DESC, year DESC, id DESC
                """, (cls_slug,)).fetchall()))

                by_subj = {s["slug"]: [] for s in cls_cfg["subjects"]}
                unassigned = []
                for d in docs:
                    d["can_view"] = user_can_access_document(conn, user, d)
                    skey = (d.get("subject") or "").strip().lower()
                    if skey in by_subj:
                        by_subj[skey].append(d)
                    else:
                        unassigned.append(d)

                sections = [{
                    "slug": s["slug"],
                    "name": s["name"],
                    "documents": by_subj[s["slug"]],
                } for s in cls_cfg["subjects"]]

                self._send_json(200, {
                    "class_info": cls_cfg,
                    "category": {
                        "slug": cat["slug"],
                        "name": cat["name"],
                        "subscription_price": cat["subscription_price"],
                        "validity_label": format_validity_label(val_days),
                        "has_category_subscription": has_sub,
                    },
                    "sections": sections,
                    "unassigned": unassigned,
                })
                return

            # 4C. Dedicated SSC & HSC Group + Year Multi-Page API (Pill Year Tabs + Board Filter + Exact Subjects)
            if path.startswith("/api/board-exam/"):
                parts = [p for p in path[len("/api/board-exam/"):].split("/") if p]
                if len(parts) < 2 or parts[0] not in ("ssc", "hsc"):
                    self._send_json(404, {"error": "Exam level/group not found"})
                    return
                level, grp_slug = parts[0], parts[1]
                lvl_cfg = ACADEMIC_TAXONOMY[level]
                if grp_slug not in lvl_cfg["groups"]:
                    self._send_json(404, {"error": "Exam group not found"})
                    return
                grp_cfg = lvl_cfg["groups"][grp_slug]
                cat_slug = lvl_cfg["category_slug"]
                cat = dict_from_row(conn.execute("SELECT * FROM categories WHERE slug = ?", (cat_slug,)).fetchone())
                val_days = get_effective_validity_days(conn, cat_slug)
                has_sub = bool(user and (user["role"] in ("admin", "editor") or has_active_subscription(conn, user["id"], "category_sub", cat_slug)))

                # Build available years: 2024, 2025, 2026 + any published future/additional years (Board Exam papers only)
                yr_rows = conn.execute("""
                    SELECT DISTINCT year FROM documents
                    WHERE category_slug = ? AND LOWER(sub_category) = ? AND COALESCE(paper_section, '') = '' AND year != ''
                """, (cat_slug, grp_slug)).fetchall()
                yr_set = set(DEFAULT_EXAM_YEARS)
                for r in yr_rows:
                    if re.match(r"^\d{4}$", str(r["year"])):
                        yr_set.add(str(r["year"]))
                available_years = sorted(yr_set)

                req_year = (qs.get("year") or [available_years[-1]])[0].strip()
                if req_year not in available_years:
                    req_year = available_years[-1]
                req_board = (qs.get("board") or [""])[0].strip()

                if req_board and req_board != "All Boards":
                    docs = sort_documents_by_latest_year(dicts_from_rows(conn.execute("""
                        SELECT id, slug, category_slug, sub_category, subject, board, title, subtitle, year, institution,
                               photocard_image, is_paid, price
                        FROM documents
                        WHERE category_slug = ? AND LOWER(sub_category) = ? AND COALESCE(paper_section, '') = '' AND year = ? AND (board = ? OR board = 'All Boards')
                        ORDER BY CAST(year AS INTEGER) DESC, year DESC, id DESC
                    """, (cat_slug, grp_slug, req_year, req_board)).fetchall()))
                else:
                    docs = sort_documents_by_latest_year(dicts_from_rows(conn.execute("""
                        SELECT id, slug, category_slug, sub_category, subject, board, title, subtitle, year, institution,
                               photocard_image, is_paid, price
                        FROM documents
                        WHERE category_slug = ? AND LOWER(sub_category) = ? AND COALESCE(paper_section, '') = '' AND year = ?
                        ORDER BY CAST(year AS INTEGER) DESC, year DESC, id DESC
                    """, (cat_slug, grp_slug, req_year)).fetchall()))

                by_subj = {s["slug"]: [] for s in grp_cfg["subjects"]}
                for d in docs:
                    d["can_view"] = user_can_access_document(conn, user, d)
                    skey = (d.get("subject") or "").strip().lower()
                    if skey in by_subj:
                        by_subj[skey].append(d)

                sections = [{
                    "slug": s["slug"],
                    "name": s["name"],
                    "documents": by_subj[s["slug"]],
                } for s in grp_cfg["subjects"]]

                self._send_json(200, {
                    "level": level,
                    "level_label": lvl_cfg["level"],
                    "group": grp_cfg,
                    "active_year": req_year,
                    "available_years": available_years,
                    "active_board": req_board or "All Boards",
                    "boards": EDUCATION_BOARDS,
                    "category": {
                        "slug": cat["slug"],
                        "name": cat["name"],
                        "subscription_price": cat["subscription_price"],
                        "validity_label": format_validity_label(val_days),
                        "has_category_subscription": has_sub,
                    },
                    "sections": sections,
                })
                return

            # 4D. Dynamic SVG Campus Landmark Banner Placeholder (Admin-replaceable via campus_slides)
            if path.startswith("/api/campus-banner/"):
                parts = [p for p in path[len("/api/campus-banner/"):].split("/") if p]
                if len(parts) == 2 and parts[0] in ADMISSION_UNIVERSITIES:
                    uni = ADMISSION_UNIVERSITIES[parts[0]]
                    idx = int(parts[1]) if parts[1].isdigit() else 0
                    sl = uni["slides"][idx % len(uni["slides"])]
                    c1, c2, c3 = sl["colors"]
                    uni_lbl = html.escape(uni["name"])
                    lm_title = html.escape(sl["title"])
                    lm_cap = html.escape(sl["caption"])
                    badge_txt = html.escape(f"{uni['short_name']} • SLIDE {idx + 1} OF {len(uni['slides'])}")
                    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 460" width="1200" height="460">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="{c1}"/><stop offset="55%" stop-color="{c2}"/><stop offset="100%" stop-color="#020617"/>
    </linearGradient>
    <radialGradient id="glow" cx="82%" cy="22%" r="48%">
      <stop offset="0%" stop-color="{c3}" stop-opacity="0.45"/><stop offset="100%" stop-color="{c3}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="460" fill="url(#bg)"/>
  <rect width="1200" height="460" fill="url(#glow)"/>
  <g opacity="0.13" fill="#ffffff">
    <path d="M0 390 Q240 310 520 370 T1200 340 L1200 460 L0 460 Z"/>
    <rect x="760" y="170" width="260" height="220" rx="8"/>
    <polygon points="740,170 890,95 1040,170"/>
    <rect x="815" y="210" width="38" height="75" rx="19"/><rect x="872" y="210" width="38" height="75" rx="19"/><rect x="929" y="210" width="38" height="75" rx="19"/>
    <circle cx="1065" cy="115" r="56" fill="none" stroke="#ffffff" stroke-width="5"/>
  </g>
  <rect x="54" y="48" width="260" height="36" rx="18" fill="rgba(255,255,255,0.16)"/>
  <text x="74" y="72" fill="#fef08a" font-family="Plus Jakarta Sans,Segoe UI,sans-serif" font-size="16" font-weight="800" letter-spacing="1">{badge_txt}</text>
  <text x="54" y="134" fill="#cbd5e1" font-family="Plus Jakarta Sans,Segoe UI,sans-serif" font-size="22" font-weight="700">{uni_lbl}</text>
  <text x="54" y="198" fill="#ffffff" font-family="Plus Jakarta Sans,Segoe UI,sans-serif" font-size="40" font-weight="900">{lm_title[:48]}</text>
  <rect x="54" y="220" width="140" height="6" rx="3" fill="{c3}"/>
  <text x="54" y="264" fill="#e2e8f0" font-family="Plus Jakarta Sans,Segoe UI,sans-serif" font-size="22" font-weight="500">{lm_cap[:72]}</text>
</svg>'''.encode("utf-8")
                    self._send_bytes(200, svg, "image/svg+xml; charset=utf-8", {"Cache-Control": "public, max-age=3600"})
                    return
                self._send_bytes(404, b"Banner not found", "text/plain")
                return

            # 4E. Dedicated Admission Test University Page API (Campus Carousel + Exact Unit Sections + Session Filter)
            if path.startswith("/api/admission/"):
                uni_slug = path[len("/api/admission/"):].strip("/")
                if uni_slug not in ADMISSION_UNIVERSITIES:
                    self._send_json(404, {"error": "University admission page not found."})
                    return
                uni = ADMISSION_UNIVERSITIES[uni_slug]
                cat = dict_from_row(conn.execute("SELECT * FROM categories WHERE slug = 'university-admission'").fetchone())
                val_days = get_effective_validity_days(conn, "university-admission")
                has_sub = bool(user and (user["role"] in ("admin", "editor") or has_active_subscription(conn, user["id"], "category_sub", "university-admission")))

                # Merge Main Admin custom campus slide overrides
                ov_rows = conn.execute("SELECT * FROM campus_slides WHERE university_slug = ?", (uni_slug,)).fetchall()
                ov_map = {r["slide_index"]: dict(r) for r in ov_rows}
                slides = []
                for sl in uni["slides"]:
                    ov = ov_map.get(sl["slide_index"])
                    if ov:
                        slides.append({
                            "slide_index": sl["slide_index"],
                            "title": ov["title"],
                            "caption": ov["caption"],
                            "image_url": ov["image_url"],
                            "is_custom": True,
                        })
                    else:
                        slides.append({
                            "slide_index": sl["slide_index"],
                            "title": sl["title"],
                            "caption": sl["caption"],
                            "image_url": sl["image_url"],
                            "is_custom": False,
                        })

                req_year = (qs.get("year") or [""])[0].strip()
                if req_year and req_year != "All":
                    docs = sort_documents_by_latest_year(dicts_from_rows(conn.execute("""
                        SELECT id, slug, category_slug, sub_category, subject, board, title, subtitle, year, institution,
                               photocard_image, is_paid, price
                        FROM documents
                        WHERE category_slug = 'university-admission' AND LOWER(sub_category) = ? AND year = ?
                        ORDER BY CAST(year AS INTEGER) DESC, year DESC, id DESC
                    """, (uni_slug, req_year)).fetchall()))
                else:
                    docs = sort_documents_by_latest_year(dicts_from_rows(conn.execute("""
                        SELECT id, slug, category_slug, sub_category, subject, board, title, subtitle, year, institution,
                               photocard_image, is_paid, price
                        FROM documents
                        WHERE category_slug = 'university-admission' AND LOWER(sub_category) = ?
                        ORDER BY CAST(year AS INTEGER) DESC, year DESC, id DESC
                    """, (uni_slug,)).fetchall()))

                yr_rows = conn.execute("""
                    SELECT DISTINCT year FROM documents
                    WHERE category_slug = 'university-admission' AND LOWER(sub_category) = ? AND year != ''
                    ORDER BY year DESC
                """, (uni_slug,)).fetchall()
                years = sorted({str(r["year"]) for r in yr_rows} | {"2024", "2025", "2026"}, reverse=True)

                by_unit = {u["slug"]: [] for u in uni["units"]}
                single_unit_slug = uni["units"][0]["slug"] if len(uni["units"]) == 1 else None
                for d in docs:
                    d["can_view"] = user_can_access_document(conn, user, d)
                    ukey = (d.get("subject") or "").strip().lower()
                    if ukey in by_unit:
                        by_unit[ukey].append(d)
                    elif single_unit_slug:
                        # Unified single-section universities (KUET, BUTEX, Agri) display all uploaded papers cleanly
                        by_unit[single_unit_slug].append(d)

                unit_sections = [{
                    "slug": u["slug"],
                    "name": u["name"],
                    "documents": by_unit[u["slug"]],
                } for u in uni["units"]]

                self._send_json(200, {
                    "university": {
                        "slug": uni["slug"],
                        "name": uni["name"],
                        "short_name": uni["short_name"],
                        "bn": uni["bn"],
                        "group_slug": uni["group_slug"],
                        "group_name": uni["group_name"],
                        "route": uni["route"],
                    },
                    "slides": slides,
                    "years": years,
                    "active_year": req_year or "All",
                    "category": {
                        "slug": cat["slug"],
                        "name": cat["name"],
                        "subscription_price": cat["subscription_price"],
                        "validity_label": format_validity_label(val_days),
                        "has_category_subscription": has_sub,
                    },
                    "sections": unit_sections,
                })
                return

            # 4F. Dynamic SVG Subject Banner for Test Paper Subject Pages (Admin-replaceable)
            if path.startswith("/api/test-paper-banner/"):
                parts = [p for p in path[len("/api/test-paper-banner/"):].split("/") if p]
                if len(parts) == 3 and parts[0] in TEST_PAPER_LEVELS:
                    lvl = TEST_PAPER_LEVELS[parts[0]]
                    grp = lvl["groups"].get(parts[1])
                    subj = next((s for s in (grp["subjects"] if grp else []) if s["slug"] == parts[2]), None)
                    if grp and subj:
                        c1, c2, c3 = ("#064e3b", "#0f766e", "#f59e0b") if parts[0] == "ssc-test-paper" else ("#312e81", "#4f46e5", "#38bdf8")
                        crumb = html.escape(f"{lvl['name']} • {grp['name']}")
                        stitle = html.escape(subj["name"])
                        svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 320" width="1200" height="320">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="{c1}"/><stop offset="60%" stop-color="{c2}"/><stop offset="100%" stop-color="#020617"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="320" fill="url(#bg)"/>
  <circle cx="1040" cy="80" r="140" fill="{c3}" opacity="0.22"/>
  <circle cx="960" cy="260" r="110" fill="#ffffff" opacity="0.08"/>
  <rect x="52" y="42" width="380" height="34" rx="17" fill="rgba(255,255,255,0.16)"/>
  <text x="72" y="65" fill="#fef08a" font-family="Plus Jakarta Sans,Segoe UI,sans-serif" font-size="15" font-weight="800">{crumb}</text>
  <text x="52" y="148" fill="#ffffff" font-family="Plus Jakarta Sans,Segoe UI,sans-serif" font-size="44" font-weight="900">{stitle}</text>
  <rect x="52" y="168" width="130" height="6" rx="3" fill="{c3}"/>
  <text x="52" y="216" fill="#e2e8f0" font-family="Plus Jakarta Sans,Segoe UI,sans-serif" font-size="20" font-weight="600">Creative Questions • MCQ • Creative Questions(Answer) • MCQ(Answer)</text>
</svg>'''.encode("utf-8")
                        self._send_bytes(200, svg, "image/svg+xml; charset=utf-8", {"Cache-Control": "public, max-age=3600"})
                        return
                self._send_bytes(404, b"Subject banner not found", "text/plain")
                return

            # 4G. Dedicated 3-Level Test Paper APIs (Level Overview / Group Page / Subject 4-Section Q&A Page)
            if path.startswith("/api/test-paper/"):
                parts = [p for p in path[len("/api/test-paper/"):].split("/") if p]
                if not parts or parts[0] not in TEST_PAPER_LEVELS:
                    self._send_json(404, {"error": "Test Paper level not found."})
                    return
                lvl_slug = parts[0]
                lvl = TEST_PAPER_LEVELS[lvl_slug]
                cat_slug = lvl["category_slug"]
                cat = dict_from_row(conn.execute("SELECT * FROM categories WHERE slug = ?", (cat_slug,)).fetchone())
                val_days = get_effective_validity_days(conn, cat_slug)
                has_sub = bool(user and (user["role"] in ("admin", "editor") or has_active_subscription(conn, user["id"], "category_sub", cat_slug)))
                cat_info = {
                    "slug": cat["slug"],
                    "name": cat["name"],
                    "subscription_price": cat["subscription_price"],
                    "validity_label": format_validity_label(val_days),
                    "has_category_subscription": has_sub,
                }

                # Level Overview Page (/api/test-paper/ssc-test-paper or /api/test-paper/hsc-test-paper)
                if len(parts) == 1:
                    recent_docs = sort_documents_by_latest_year(dicts_from_rows(conn.execute("""
                        SELECT id, slug, category_slug, sub_category, subject, paper_section, board, title, subtitle, year, institution,
                               photocard_image, is_paid, price
                        FROM documents
                        WHERE category_slug = ? AND paper_section != ''
                        ORDER BY CAST(year AS INTEGER) DESC, year DESC, id DESC
                    """, (cat_slug,)).fetchall()))[:16]
                    for d in recent_docs:
                        d["can_view"] = user_can_access_document(conn, user, d)

                    groups_summary = []
                    for g_slug, grp in lvl["groups"].items():
                        cnt = conn.execute("""
                            SELECT COUNT(*) FROM documents
                            WHERE category_slug = ? AND LOWER(sub_category) = ? AND paper_section != ''
                        """, (cat_slug, g_slug)).fetchone()[0]
                        groups_summary.append({
                            "slug": g_slug,
                            "name": grp["name"],
                            "bn": grp["bn"],
                            "route": grp["route"],
                            "subject_count": len(grp["subjects"]),
                            "paper_count": cnt,
                            "subjects_preview": [s["name"] for s in grp["subjects"][:4]],
                        })
                    self._send_json(200, {
                        "mode": "level_overview",
                        "level": {"slug": lvl_slug, "name": lvl["name"], "bn": lvl["bn"], "level_code": lvl["level_code"], "institution_label": lvl["institution_label"]},
                        "groups": groups_summary,
                        "recent_documents": recent_docs,
                        "category": cat_info,
                    })
                    return

                # Group Page (/api/test-paper/<level>/<group>)
                grp_slug = parts[1]
                if grp_slug not in lvl["groups"]:
                    self._send_json(404, {"error": "Test Paper group not found."})
                    return
                grp = lvl["groups"][grp_slug]

                if len(parts) == 2:
                    docs = sort_documents_by_latest_year(dicts_from_rows(conn.execute("""
                        SELECT id, slug, category_slug, sub_category, subject, paper_section, board, title, subtitle, year, institution,
                               photocard_image, is_paid, price
                        FROM documents
                        WHERE category_slug = ? AND LOWER(sub_category) = ? AND paper_section != ''
                        ORDER BY CAST(year AS INTEGER) DESC, year DESC, id DESC
                    """, (cat_slug, grp_slug)).fetchall()))[:20]
                    for d in docs:
                        d["can_view"] = user_can_access_document(conn, user, d)

                    subj_list = []
                    for s in grp["subjects"]:
                        cnt = conn.execute("""
                            SELECT COUNT(*) FROM documents
                            WHERE category_slug = ? AND LOWER(sub_category) = ? AND LOWER(subject) = ? AND paper_section != ''
                        """, (cat_slug, grp_slug, s["slug"])).fetchone()[0]
                        subj_list.append({
                            "slug": s["slug"],
                            "name": s["name"],
                            "route": f"/test-paper/{lvl_slug}/{grp_slug}/{s['slug']}",
                            "paper_count": cnt,
                        })
                    self._send_json(200, {
                        "mode": "group_overview",
                        "level": {"slug": lvl_slug, "name": lvl["name"], "bn": lvl["bn"], "route": lvl["route"]},
                        "group": {"slug": grp_slug, "name": grp["name"], "bn": grp["bn"], "route": grp["route"]},
                        "subjects": subj_list,
                        "recent_documents": docs,
                        "category": cat_info,
                    })
                    return

                # Dedicated Subject Page (/api/test-paper/<level>/<group>/<subject>) with 4 Exact Q&A Sections!
                subj_slug = parts[2]
                subj = next((s for s in grp["subjects"] if s["slug"] == subj_slug), None)
                if not subj:
                    self._send_json(404, {"error": "Test Paper subject not found."})
                    return

                banner_key = f"{lvl_slug}/{grp_slug}/{subj_slug}"
                ov_banner = conn.execute("SELECT title, image_url FROM subject_banners WHERE banner_key = ?", (banner_key,)).fetchone()
                banner_url = ov_banner["image_url"] if ov_banner else f"/api/test-paper-banner/{banner_key}"

                docs = sort_documents_by_latest_year(dicts_from_rows(conn.execute("""
                    SELECT id, slug, category_slug, sub_category, subject, paper_section, board, title, subtitle, year, institution,
                           photocard_image, is_paid, price
                    FROM documents
                    WHERE category_slug = ? AND LOWER(sub_category) = ? AND LOWER(subject) = ? AND paper_section != ''
                    ORDER BY CAST(year AS INTEGER) DESC, year DESC, id DESC
                """, (cat_slug, grp_slug, subj_slug)).fetchall()))

                by_sec = {sec["slug"]: [] for sec in TEST_PAPER_QA_SECTIONS}
                for d in docs:
                    d["can_view"] = user_can_access_document(conn, user, d)
                    pk = (d.get("paper_section") or "").strip().lower()
                    if pk in by_sec:
                        by_sec[pk].append(d)

                qa_sections = [{
                    "slug": sec["slug"],
                    "name": sec["name"],
                    "documents": by_sec[sec["slug"]],
                } for sec in TEST_PAPER_QA_SECTIONS]

                self._send_json(200, {
                    "mode": "subject_detail",
                    "level": {"slug": lvl_slug, "name": lvl["name"], "route": lvl["route"]},
                    "group": {"slug": grp_slug, "name": grp["name"], "route": grp["route"]},
                    "subject": {"slug": subj["slug"], "name": subj["name"], "banner_key": banner_key, "banner_url": banner_url},
                    "qa_sections": qa_sections,
                    "category": cat_info,
                })
                return

            # 4H. Dynamic SVG Header Banner for Govt. Job Dedicated Sub-Pages (Admin-replaceable)
            if path.startswith("/api/govt-job-banner/"):
                pkey = path[len("/api/govt-job-banner/"):].strip("/")
                route = f"/govt-job/{pkey}"
                pg = GOVT_JOB_PAGES.get(route)
                if pg:
                    c1 = pg.get("accent", "#047857")
                    crumb = html.escape(" › ".join(b["label"] for b in pg["breadcrumbs"][:-1]))
                    ptitle = html.escape(pg["title"])
                    stitle = html.escape(pg["section_title"])
                    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 300" width="1200" height="300">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#020617"/><stop offset="55%" stop-color="{c1}"/><stop offset="100%" stop-color="#0f172a"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="300" fill="url(#bg)"/>
  <circle cx="1050" cy="80" r="145" fill="#f59e0b" opacity="0.20"/>
  <circle cx="940" cy="250" r="105" fill="#ffffff" opacity="0.08"/>
  <rect x="50" y="38" width="520" height="32" rx="16" fill="rgba(255,255,255,0.14)"/>
  <text x="68" y="60" fill="#fef08a" font-family="Plus Jakarta Sans,Segoe UI,sans-serif" font-size="14" font-weight="800">{crumb[:68]}</text>
  <text x="50" y="138" fill="#ffffff" font-family="Plus Jakarta Sans,Segoe UI,sans-serif" font-size="38" font-weight="900">{ptitle[:52]}</text>
  <rect x="50" y="158" width="125" height="6" rx="3" fill="#f59e0b"/>
  <text x="50" y="204" fill="#e2e8f0" font-family="Plus Jakarta Sans,Segoe UI,sans-serif" font-size="19" font-weight="600">{stitle} • View-Only Protected PDFs &amp; Solutions</text>
</svg>'''.encode("utf-8")
                    self._send_bytes(200, svg, "image/svg+xml; charset=utf-8", {"Cache-Control": "public, max-age=3600"})
                    return
                self._send_bytes(404, b"Banner not found", "text/plain")
                return

            # 4I. Dedicated Govt. Job Multi-Level Page API (all 144 BCS / Bank Job / Teacher sub-pages)
            if path.startswith("/api/govt-job-page/"):
                pkey = path[len("/api/govt-job-page/"):].strip("/")
                route = f"/govt-job/{pkey}"
                pg = GOVT_JOB_PAGES.get(route)
                if not pg:
                    self._send_json(404, {"error": "Govt. Job dedicated page not found."})
                    return
                cat_slug = pg["category_slug"]
                cat = dict_from_row(conn.execute("SELECT * FROM categories WHERE slug = ?", (cat_slug,)).fetchone())
                val_days = get_effective_validity_days(conn, cat_slug)
                has_sub = bool(user and (user["role"] in ("admin", "editor") or has_active_subscription(conn, user["id"], "category_sub", cat_slug)))

                ov_banner = conn.execute("SELECT image_url FROM subject_banners WHERE banner_key = ?", (pg["banner_key"],)).fetchone()
                banner_url = ov_banner["image_url"] if ov_banner else pg["banner_url"]

                if pg["subject"] == "all":
                    docs = sort_documents_by_latest_year(dicts_from_rows(conn.execute("""
                        SELECT id, slug, category_slug, sub_category, subject, board, title, subtitle, year, institution,
                               photocard_image, is_paid, price
                        FROM documents
                        WHERE category_slug = ? AND LOWER(sub_category) = ?
                        ORDER BY CAST(year AS INTEGER) DESC, year DESC, id DESC
                    """, (cat_slug, pg["sub_category"].lower())).fetchall()))
                else:
                    docs = sort_documents_by_latest_year(dicts_from_rows(conn.execute("""
                        SELECT id, slug, category_slug, sub_category, subject, board, title, subtitle, year, institution,
                               photocard_image, is_paid, price
                        FROM documents
                        WHERE category_slug = ? AND LOWER(sub_category) = ? AND LOWER(subject) = ?
                        ORDER BY CAST(year AS INTEGER) DESC, year DESC, id DESC
                    """, (cat_slug, pg["sub_category"].lower(), pg["subject"].lower())).fetchall()))

                for d in docs:
                    d["can_view"] = user_can_access_document(conn, user, d)

                self._send_json(200, {
                    "page": {
                        "route": pg["route"],
                        "page_key": pg["page_key"],
                        "title": pg["title"],
                        "section_title": pg["section_title"],
                        "breadcrumbs": pg["breadcrumbs"],
                        "banner_key": pg["banner_key"],
                        "banner_url": banner_url,
                    },
                    "category": {
                        "slug": cat["slug"],
                        "name": cat["name"],
                        "subscription_price": cat["subscription_price"],
                        "validity_label": format_validity_label(val_days),
                        "has_category_subscription": has_sub,
                    },
                    "documents": docs,
                })
                return

            # 5. Courses (10 Editable Course Sections + Full Rich Course Detail)
            if path == "/api/courses":
                courses = dicts_from_rows(conn.execute("SELECT * FROM courses ORDER BY display_order ASC, id ASC").fetchall())
                for c in courses:
                    c["syllabus"] = json.loads(c.pop("syllabus_json") or "[]")
                    c["features"] = json.loads(c.pop("features_json") or "[]")
                    c["outcomes"] = json.loads(c.pop("outcomes_json") or "[]")
                    c["faqs"] = json.loads(c.pop("faqs_json") or "[]")
                    c["requirements"] = json.loads(c.pop("requirements_json") or "[]")
                    c["is_enrolled"] = user_has_course_access(conn, user, c["id"], c["slug"])
                self._send_json(200, {"courses": courses})
                return

            if path.startswith("/api/courses/"):
                slug = path[len("/api/courses/"):].strip("/")
                course = dict_from_row(conn.execute("SELECT * FROM courses WHERE slug = ?", (slug,)).fetchone())
                if not course:
                    self._send_json(404, {"error": "Course not found"})
                    return
                course["syllabus"] = json.loads(course.pop("syllabus_json") or "[]")
                course["features"] = json.loads(course.pop("features_json") or "[]")
                course["outcomes"] = json.loads(course.pop("outcomes_json") or "[]")
                course["faqs"] = json.loads(course.pop("faqs_json") or "[]")
                course["requirements"] = json.loads(course.pop("requirements_json") or "[]")
                course["is_enrolled"] = user_has_course_access(conn, user, course["id"], course["slug"])
                completed = []
                cert = False
                if user:
                    enr = conn.execute("SELECT completed_lessons_json, certificate_earned FROM course_enrollments WHERE user_id = ? AND course_id = ?", (user["id"], course["id"])).fetchone()
                    if enr:
                        completed = json.loads(enr["completed_lessons_json"] or "[]")
                        cert = bool(enr["certificate_earned"])
                course["completed_lessons"] = completed
                course["certificate_earned"] = cert
                val_days = get_effective_validity_days(conn, None)
                course["validity_label"] = format_validity_label(val_days)
                self._send_json(200, {"course": course})
                return

            # 6. Protected PDF Streaming (Authenticated Short-Lived HMAC Token ONLY — Zero Direct URLs)
            if path.startswith("/api/pdf/stream/") or path.startswith("/api/pdf/fallback-pages/"):
                is_fallback = path.startswith("/api/pdf/fallback-pages/")
                prefix = "/api/pdf/fallback-pages/" if is_fallback else "/api/pdf/stream/"
                tok_str = path[len(prefix):].strip("/")
                payload = verify_stream_token(tok_str)
                if not payload or payload.get("kind") != "pdf":
                    self._send_json(403, {"error": "Invalid or expired PDF stream token."})
                    return

                # Live re-verification: NEVER stream a payable PDF without an active session & active subscription!
                doc_id = payload.get("doc_id")
                c_slug = payload.get("course_slug") or ""
                doc_row = dict_from_row(conn.execute("SELECT * FROM documents WHERE id = ?", (doc_id,)).fetchone()) if doc_id else None
                must_be_subscribed = bool(payload.get("is_paid") or c_slug or (doc_row and is_document_payable(doc_row)))

                if must_be_subscribed or payload.get("uid", 0) > 0:
                    uid = int(payload.get("uid") or 0)
                    sess = conn.execute("SELECT is_active FROM sessions WHERE token = ? AND user_id = ?", (payload.get("sid"), uid)).fetchone() if uid > 0 else None
                    if must_be_subscribed and (uid <= 0 or not sess or not sess["is_active"]):
                        self._send_json(403, {"error": "Active subscriber session required to stream this payable PDF."})
                        return
                    if uid > 0 and (not sess or not sess["is_active"]):
                        self._send_json(403, {"error": "Session terminated (device switch or logout)."})
                        return
                    if must_be_subscribed:
                        tok_user = dict_from_row(conn.execute("SELECT id, role, is_active FROM users WHERE id = ?", (uid,)).fetchone())
                        if not tok_user or not tok_user.get("is_active", 1):
                            self._send_json(403, {"error": "Account inactive."})
                            return
                        if c_slug:
                            c_row = dict_from_row(conn.execute("SELECT id, slug FROM courses WHERE slug = ?", (c_slug,)).fetchone())
                            if not c_row or not user_has_course_access(conn, tok_user, c_row["id"], c_row["slug"]):
                                self._send_json(403, {"error": "Active course enrollment required to view this PDF."})
                                return
                        elif doc_row and not user_can_access_document(conn, tok_user, doc_row):
                            self._send_json(403, {"error": "Active subscription required to stream this payable PDF."})
                            return

                if not is_fallback:
                    pdf_file = os.path.basename(payload.get("file", ""))
                    full_p = os.path.join(PROTECTED_PDF_DIR, pdf_file)
                    pdf_bytes = None
                    if os.path.isfile(full_p):
                        with open(full_p, "rb") as f:
                            pdf_bytes = f.read()
                    elif is_supabase_storage_configured():
                        # Fallback/Primary stream from private Supabase Storage bucket "protected-pdfs" (zero public URLs)
                        pdf_bytes = download_protected_pdf_bytes(pdf_file)
                    if not pdf_bytes:
                        self._send_json(404, {"error": "Protected PDF file not found."})
                        return
                    self._send_bytes(200, pdf_bytes, "application/pdf", {
                        "Content-Disposition": "inline",
                        "Cache-Control": "no-store, no-cache, must-revalidate, private",
                        "Pragma": "no-cache",
                        "X-Robots-Tag": "noindex, nofollow, noarchive",
                    })
                    return

                # Return structured Bangla+English question paper pages for offline HTML5 canvas rendering
                doc_title = payload.get("title", "prosnobd Question Paper")
                doc_cat = payload.get("cat", "prosnobd")
                preview_qs = json.loads(doc_row["preview_questions_json"] or "[]") if doc_row else []
                pages = [
                    {
                        "page": 1,
                        "header": f"prosnobd Official View-Only Bank — {doc_cat.upper()}",
                        "title": doc_title,
                        "items": preview_qs + [
                            {"q": "বাংলাদেশের জাতীয় সংসদে মোট আসন সংখ্যা কতটি?", "options": ["৩০০টি", "৩৩০টি", "৩৫০টি", "৩৬০টি"], "answer": "৩৫০টি (৩০০ নির্বাচিত + ৫০ সংরক্ষিত)"},
                            {"q": "Choose the correct spelling:", "options": ["Accomodation", "Accommodation", "Acommodation", "Accommadation"], "answer": "Accommodation"},
                        ]
                    },
                    {
                        "page": 2,
                        "header": f"prosnobd Detailed Solutions & Shortcuts — {doc_cat.upper()}",
                        "title": f"{doc_title} (Page 2)",
                        "items": [
                            {"q": "পদ্মা সেতুর পিলার ও স্প্যান সংখ্যা যথাক্রমে কতটি?", "options": ["৪০টি ও ৪০টি", "৪২টি ও ৪১টি", "৪৫টি ও ৪২টি", "৪১টি ও ৪০টি"], "answer": "৪২টি পিলার ও ৪১টি স্প্যান"},
                            {"q": "If 2^(x+1) = 32, find the value of x:", "options": ["3", "4", "5", "6"], "answer": "4 (since 2^5 = 32 => x+1 = 5)"},
                            {"q": "কম্পিউটারে CPU এর পূর্ণরূপ কী?", "options": ["Central Processing Unit", "Central Program Utility", "Control Processing Unit", "Core Processor Unit"], "answer": "Central Processing Unit"},
                        ]
                    }
                ]
                self._send_json(200, {"pages": pages})
                return

            # 6B. Protected Private Course Video Streaming (Authenticated Short-Lived HMAC Token + HTTP Range Seeking)
            if path.startswith("/api/video/stream/"):
                vtok = path[len("/api/video/stream/"):].strip("/")
                payload = verify_stream_token(vtok)
                if not payload or payload.get("kind") != "video":
                    self._send_json(403, {"error": "Invalid or expired private video stream token."})
                    return
                if not payload.get("is_preview") and payload.get("uid", 0) > 0:
                    sess = conn.execute("SELECT is_active FROM sessions WHERE token = ?", (payload.get("sid"),)).fetchone()
                    if not sess or not sess["is_active"]:
                        self._send_json(403, {"error": "Session terminated (device switch or logout)."})
                        return
                vid_file = os.path.basename(payload.get("file", ""))
                full_p = os.path.join(PROTECTED_VIDEO_DIR, vid_file)
                if not vid_file or not os.path.isfile(full_p):
                    self._send_json(404, {"error": "Protected video file not found."})
                    return
                file_size = os.path.getsize(full_p)
                ctype = "video/webm" if vid_file.lower().endswith(".webm") else (
                    "video/quicktime" if vid_file.lower().endswith(".mov") else "video/mp4"
                )
                rng_hdr = self.headers.get("Range")
                if rng_hdr and rng_hdr.startswith("bytes="):
                    rng = rng_hdr[6:].split(",")[0].strip()
                    p0, p1 = (rng.split("-", 1) + [""])[:2]
                    start = int(p0) if p0.isdigit() else 0
                    end = int(p1) if p1.isdigit() else file_size - 1
                    end = min(end, file_size - 1)
                    if start > end or start >= file_size:
                        self.send_response(416)
                        self.send_header("Content-Range", f"bytes */{file_size}")
                        self.end_headers()
                        return
                    chunk_len = end - start + 1
                    with open(full_p, "rb") as f:
                        f.seek(start)
                        chunk = f.read(chunk_len)
                    self.send_response(206)
                    self.send_header("Content-Type", ctype)
                    self.send_header("Content-Range", f"bytes {start}-{end}/{file_size}")
                    self.send_header("Accept-Ranges", "bytes")
                    self.send_header("Content-Length", str(len(chunk)))
                    self.send_header("Content-Disposition", "inline")
                    self.send_header("Cache-Control", "no-store, no-cache, must-revalidate, private")
                    self.send_header("X-Robots-Tag", "noindex, nofollow, noarchive")
                    self.end_headers()
                    self.wfile.write(chunk)
                    return
                with open(full_p, "rb") as f:
                    data = f.read()
                self._send_bytes(200, data, ctype, {
                    "Accept-Ranges": "bytes",
                    "Content-Disposition": "inline",
                    "Cache-Control": "no-store, no-cache, must-revalidate, private",
                    "X-Robots-Tag": "noindex, nofollow, noarchive",
                })
                return

            # 7A. Mock Test Packages 3-Column Modal Data (Admin-Editable Name, Number of test, Price BDT)
            if path == "/api/mock-packages":
                settings = get_settings(conn)
                pkgs = dicts_from_rows(conn.execute("""
                    SELECT * FROM mock_packages WHERE is_active = 1 ORDER BY display_order ASC, id ASC
                """).fetchall())
                is_staff = bool(user and user["role"] in ("admin", "editor"))
                for p in pkgs:
                    has_reg = bool(user and (is_staff or has_active_subscription(conn, user["id"], "category_sub", p["category_slug"])))
                    has_mk = bool(user and (is_staff or has_active_subscription(conn, user["id"], "mock_package", p["category_slug"])))
                    p["has_regular_subscription"] = has_reg
                    p["has_mock_subscription"] = has_mk
                    p["discounted_price"] = round(float(p["price"]) * 0.70, 2) if has_reg else float(p["price"])
                self._send_json(200, {
                    "top_message": settings.get("mock_modal_message", "Choose a Mock Test Package to start practicing. Existing subscribers of the same category automatically receive a 30% discount!"),
                    "packages": pkgs,
                })
                return

            # 7B. Post-Payment Multi-Option Mock Test Search (Category + Subject/Post + Exam No + Strict Sub Check on Switch)
            if path == "/api/mock-test/search":
                cat_slug = (qs.get("category") or ["bcs"])[0].strip()
                subj_post = (qs.get("subject_post") or [""])[0].strip()
                exam_no = (qs.get("exam_no") or [""])[0].strip()
                is_staff = bool(user and user["role"] in ("admin", "editor"))

                if not user:
                    self._send_json(401, {"error": "Please sign up or log in to access the Mock Test Search Portal."})
                    return
                ok_dev, lock_msg = self._check_device_lock_for_user(conn, user, self._get_device_fp())
                if not ok_dev:
                    self._send_json(423, {"code": "DEVICE_LOCKED", "error": lock_msg})
                    return

                has_mk = is_staff or has_active_subscription(conn, user["id"], "mock_package", cat_slug)
                has_reg = is_staff or has_active_subscription(conn, user["id"], "category_sub", cat_slug)
                mp = dict_from_row(conn.execute("SELECT * FROM mock_packages WHERE category_slug = ?", (cat_slug,)).fetchone())
                pkg_price = float(mp["price"]) if mp else 0.0
                if not has_mk:
                    self._send_json(402, {
                        "code": "MOCK_SUB_REQUIRED",
                        "category_slug": cat_slug,
                        "package_name": mp["name"] if mp else cat_slug,
                        "base_price": pkg_price,
                        "has_regular_subscription": has_reg,
                        "discounted_price": round(pkg_price * 0.70, 2) if has_reg else pkg_price,
                        "error": f"Active Mock Test subscription required for {mp['name'] if mp else cat_slug}."
                    })
                    return

                # Fetch autocomplete Subject/Post suggestions for active category
                sug_rows = conn.execute(
                    "SELECT DISTINCT subject_post FROM mock_tests WHERE category_slug = ? AND subject_post != ''",
                    (cat_slug,)
                ).fetchall()
                suggestions = sorted({r["subject_post"] for r in sug_rows})

                # Query hidden Mock Test records strictly by Category + Subject/Post + Exam No
                sql = """
                    SELECT id, slug, category_slug, title, subtitle, subject_post, exam_no,
                           duration_minutes, total_marks, marks_per_question, negative_marking,
                           pass_threshold_percent, exam_mode, test_type, is_published
                    FROM mock_tests WHERE category_slug = ?
                """
                params = [cat_slug]
                if subj_post:
                    sql += " AND (LOWER(subject_post) LIKE ? OR LOWER(title) LIKE ?)"
                    params.extend([f"%{subj_post.lower()}%", f"%{subj_post.lower()}%"])
                if exam_no:
                    sql += " AND (LOWER(exam_no) = ? OR LOWER(exam_no) LIKE ? OR LOWER(title) LIKE ?)"
                    params.extend([exam_no.lower(), f"%{exam_no.lower()}%", f"%{exam_no.lower()}%"])
                sql += " ORDER BY id DESC"
                matches = dicts_from_rows(conn.execute(sql, tuple(params)).fetchall())

                self._send_json(200, {
                    "category_slug": cat_slug,
                    "package_name": mp["name"] if mp else cat_slug,
                    "suggestions": suggestions,
                    "results": matches,
                })
                return

            # 7C. 20-Q Quick Quiz Generator (12-Minute Rapid 100% MCQ Drill)
            if path == "/api/mock-tests/quick-quiz":
                cat_slug = (qs.get("category") or ["bcs"])[0].strip()
                if not user:
                    self._send_json(401, {"error": "Please log in to start a 20-Q Quick Quiz."})
                    return
                is_staff = user["role"] in ("admin", "editor")
                if not is_staff and not has_active_subscription(conn, user["id"], "mock_package", cat_slug):
                    self._send_json(402, {"code": "MOCK_SUB_REQUIRED", "category_slug": cat_slug, "error": "Active Mock Test subscription required for Quick Quiz."})
                    return
                mt = dict_from_row(conn.execute("SELECT * FROM mock_tests WHERE category_slug = ? ORDER BY id ASC LIMIT 1", (cat_slug,)).fetchone())
                if not mt:
                    mt = dict_from_row(conn.execute("SELECT * FROM mock_tests ORDER BY id ASC LIMIT 1").fetchone())
                raw_qs = json.loads(mt["questions_json"] or "[]")
                rules = compute_default_exam_rules(cat_slug, mt.get("subject_post", ""))
                safe_qs = [{"index": i, "q": q["q"], "opts": q["opts"]} for i, q in enumerate(raw_qs[:20])]
                self._send_json(200, {
                    "mock_test": {
                        "id": mt["id"], "slug": mt["slug"], "category_slug": cat_slug,
                        "title": f"⚡ 20-Q Quick Quiz — {cat_slug.upper()} (12 Min Drill)",
                        "subtitle": "Rapid 100% MCQ Practice Drill",
                        "duration_minutes": 12,
                        "total_marks": len(safe_qs) * rules["marks_per_question"],
                        "marks_per_question": rules["marks_per_question"],
                        "negative_marking": rules["negative_marking"],
                        "pass_threshold_percent": rules["pass_threshold_percent"],
                        "exam_mode": "100% MCQ",
                        "is_free_demo": False,
                    },
                    "questions": safe_qs,
                })
                return

            # 7D. STRICTLY RESTRICTED Staff-Only Bottom Mock Test Section API (Admin & Editor ONLY — 403 for public/students!)
            if path == "/api/staff/mock-tests":
                if not user or user["role"] not in ("admin", "editor"):
                    self._send_json(403, {"error": "Access Denied: Restricted Admin/Editor Mock Test section."})
                    return
                cat_slug = (qs.get("category") or ["bcs"])[0].strip()
                ctx_key = (qs.get("context") or [""])[0].strip()
                subj_hint = (qs.get("subject_post") or [""])[0].strip()
                if ctx_key:
                    rows = dicts_from_rows(conn.execute("""
                        SELECT id, slug, category_slug, title, subtitle, subject_post, exam_no, page_context,
                               duration_minutes, total_marks, marks_per_question, negative_marking,
                               pass_threshold_percent, exam_mode, is_published
                        FROM mock_tests
                        WHERE category_slug = ? AND (page_context = ? OR page_context = '')
                        ORDER BY CASE WHEN page_context = ? THEN 0 ELSE 1 END, id DESC
                        LIMIT 20
                    """, (cat_slug, ctx_key, ctx_key)).fetchall())
                else:
                    rows = dicts_from_rows(conn.execute("""
                        SELECT id, slug, category_slug, title, subtitle, subject_post, exam_no, page_context,
                               duration_minutes, total_marks, marks_per_question, negative_marking,
                               pass_threshold_percent, exam_mode, is_published
                        FROM mock_tests WHERE category_slug = ? ORDER BY id DESC LIMIT 20
                    """, (cat_slug,)).fetchall())
                default_rules = compute_default_exam_rules(cat_slug, subj_hint)
                self._send_json(200, {
                    "role": user["role"],
                    "category_slug": cat_slug,
                    "context": ctx_key,
                    "default_rules": default_rules,
                    "tests": rows,
                })
                return

            # 7. Mock Test Portal & Engine
            if path == "/api/mock-tests":
                cat_slug = (qs.get("category") or ["bcs"])[0].strip()
                cat = dict_from_row(conn.execute("SELECT * FROM categories WHERE slug = ?", (cat_slug,)).fetchone())
                if not cat:
                    cat = dict_from_row(conn.execute("SELECT * FROM categories WHERE slug = 'bcs'").fetchone())
                    cat_slug = "bcs"

                is_staff = bool(user and user["role"] in ("admin", "editor"))
                if is_staff:
                    tests = dicts_from_rows(conn.execute("""
                        SELECT id, slug, category_slug, title, subtitle, duration_minutes, total_marks,
                               negative_marking, is_published, is_free_demo
                        FROM mock_tests WHERE category_slug = ? ORDER BY is_published DESC, id ASC
                    """, (cat_slug,)).fetchall())
                else:
                    # Role-based protection: hide unpublished Admin/Editor-only Mock Test sections
                    tests = dicts_from_rows(conn.execute("""
                        SELECT id, slug, category_slug, title, subtitle, duration_minutes, total_marks,
                               negative_marking, is_published, is_free_demo
                        FROM mock_tests WHERE category_slug = ? AND is_published = 1 ORDER BY id ASC
                    """, (cat_slug,)).fetchall())

                has_cat_sub = bool(user and (is_staff or has_active_subscription(conn, user["id"], "category_sub", cat_slug)))
                has_mock_sub = bool(user and (is_staff or has_active_subscription(conn, user["id"], "mock_package", cat_slug)))

                # Show which categories user has unlocked Mock Test access for
                unlocked_mock_cats = []
                if user:
                    now = now_utc_iso()
                    rows = conn.execute("""
                        SELECT DISTINCT item_key FROM subscriptions
                        WHERE user_id = ? AND item_type = 'mock_package' AND status = 'active' AND expires_at > ?
                    """, (user["id"], now)).fetchall()
                    unlocked_mock_cats = [r["item_key"] for r in rows]

                self._send_json(200, {
                    "category": cat,
                    "has_category_subscription": has_cat_sub,
                    "has_mock_subscription": has_mock_sub,
                    "subscriber_discount_percent": 30 if has_cat_sub else 0,
                    "discounted_mock_price": round(cat["mock_test_price"] * 0.70, 2) if has_cat_sub else cat["mock_test_price"],
                    "unlocked_mock_categories": unlocked_mock_cats,
                    "tests": tests,
                })
                return

            if path.startswith("/api/mock-tests/") and path.endswith("/start"):
                slug = path[len("/api/mock-tests/"):-len("/start")].strip("/")
                mt = dict_from_row(conn.execute("SELECT * FROM mock_tests WHERE slug = ?", (slug,)).fetchone())
                if not mt:
                    self._send_json(404, {"error": "Mock test not found"})
                    return
                is_staff = bool(user and user["role"] in ("admin", "editor"))
                if not mt["is_published"] and not is_staff:
                    self._send_json(403, {"error": "Access denied: This unpublished Mock Test section is restricted to Admin/Editor roles."})
                    return
                if not mt["is_free_demo"]:
                    if not user:
                        self._send_json(401, {"error": "Please log in to take this Mock Test."})
                        return
                    ok_dev, lock_msg = self._check_device_lock_for_user(conn, user, self._get_device_fp())
                    if not ok_dev:
                        self._send_json(423, {"code": "DEVICE_LOCKED", "error": lock_msg})
                        return
                    if not is_staff and not has_active_subscription(conn, user["id"], "mock_package", mt["category_slug"]):
                        self._send_json(402, {
                            "code": "MOCK_SUB_REQUIRED",
                            "category_slug": mt["category_slug"],
                            "error": f"Active Mock Test subscription required for this category."
                        })
                        return

                raw_qs = json.loads(mt["questions_json"] or "[]")
                # Strip correct answers before sending to student OMR sheet
                safe_qs = [{"index": i, "q": q["q"], "opts": q["opts"]} for i, q in enumerate(raw_qs)]
                self._send_json(200, {
                    "mock_test": {
                        "id": mt["id"], "slug": mt["slug"], "category_slug": mt["category_slug"],
                        "title": mt["title"], "subtitle": mt["subtitle"],
                        "subject_post": mt.get("subject_post", ""),
                        "exam_no": mt.get("exam_no", "1"),
                        "duration_minutes": mt["duration_minutes"], "total_marks": mt["total_marks"],
                        "marks_per_question": mt.get("marks_per_question", 1.0),
                        "negative_marking": mt["negative_marking"],
                        "pass_threshold_percent": mt.get("pass_threshold_percent", 50.0),
                        "exam_mode": "100% MCQ",
                        "is_free_demo": bool(mt["is_free_demo"]),
                    },
                    "questions": safe_qs,
                })
                return

            if path.startswith("/api/mock-tests/") and path.endswith("/leaderboard"):
                slug = path[len("/api/mock-tests/"):-len("/leaderboard")].strip("/")
                mt = conn.execute("SELECT id, title FROM mock_tests WHERE slug = ?", (slug,)).fetchone()
                if not mt:
                    self._send_json(404, {"error": "Mock test not found"})
                    return
                rows = dicts_from_rows(conn.execute("""
                    SELECT u.full_name, u.district, a.score, a.total_marks, a.correct_count, a.wrong_count,
                           a.time_taken_seconds, a.submitted_at
                    FROM mock_attempts a JOIN users u ON u.id = a.user_id
                    WHERE a.mock_test_id = ?
                    ORDER BY a.score DESC, a.time_taken_seconds ASC
                    LIMIT 25
                """, (mt["id"],)).fetchall())
                for idx, r in enumerate(rows, start=1):
                    r["rank"] = idx
                self._send_json(200, {"title": mt["title"], "leaderboard": rows})
                return

            # 8. Legal Pages (with Admin-editable support email & helpline injection)
            if path.startswith("/api/legal/"):
                slug = path[len("/api/legal/"):].strip("/")
                page = dict_from_row(conn.execute("SELECT * FROM legal_pages WHERE slug = ?", (slug,)).fetchone())
                if not page:
                    self._send_json(404, {"error": "Legal page not found"})
                    return
                settings = get_settings(conn)
                html_out = page["content_html"].replace("{{SUPPORT_EMAIL}}", settings.get("support_email", "support@prosnobd.com"))
                html_out = html_out.replace("{{HELPLINE_NUMBER}}", settings.get("helpline_number", "+880 1700-000999"))
                page["rendered_html"] = html_out
                self._send_json(200, {"page": page})
                return

            # 9. Student Dashboard
            if path == "/api/dashboard":
                if not user:
                    self._send_json(401, {"error": "Please log in to view your dashboard."})
                    return
                if sync_expired_subscriptions(conn):
                    conn.commit()
                subs = dicts_from_rows(conn.execute("""
                    SELECT * FROM subscriptions WHERE user_id = ? ORDER BY id DESC
                """, (user["id"],)).fetchall())

                enrollments = dicts_from_rows(conn.execute("""
                    SELECT e.*, c.slug, c.title, c.photocard_image, c.syllabus_json
                    FROM course_enrollments e JOIN courses c ON c.id = e.course_id
                    WHERE e.user_id = ? ORDER BY e.id DESC
                """, (user["id"],)).fetchall())
                for e in enrollments:
                    syl = json.loads(e.pop("syllabus_json") or "[]")
                    done = json.loads(e.pop("completed_lessons_json") or "[]")
                    e["total_lessons"] = len(syl)
                    e["completed_count"] = len(done)
                    e["progress_percent"] = int((len(done) / max(1, len(syl))) * 100)

                attempts = dicts_from_rows(conn.execute("""
                    SELECT a.*, m.title AS mock_title, m.slug AS mock_slug
                    FROM mock_attempts a JOIN mock_tests m ON m.id = a.mock_test_id
                    WHERE a.user_id = ? ORDER BY a.id DESC
                """, (user["id"],)).fetchall())
                for a in attempts:
                    better = conn.execute("""
                        SELECT COUNT(*) FROM mock_attempts
                        WHERE mock_test_id = ? AND (score > ? OR (score = ? AND time_taken_seconds < ?))
                    """, (a["mock_test_id"], a["score"], a["score"], a["time_taken_seconds"])).fetchone()[0]
                    a["merit_rank"] = better + 1

                wrongs = dicts_from_rows(conn.execute("""
                    SELECT w.*, m.title AS mock_title
                    FROM wrong_answers w JOIN mock_tests m ON m.id = w.mock_test_id
                    WHERE w.user_id = ? ORDER BY w.id DESC LIMIT 50
                """, (user["id"],)).fetchall())
                for w in wrongs:
                    w["options"] = json.loads(w.pop("options_json") or "[]")

                payments = dicts_from_rows(conn.execute("""
                    SELECT p.*, (SELECT status FROM refund_requests r WHERE r.payment_id = p.id ORDER BY r.id DESC LIMIT 1) AS refund_status
                    FROM payments p WHERE p.user_id = ? ORDER BY p.id DESC
                """, (user["id"],)).fetchall())

                dev_reqs = dicts_from_rows(conn.execute("""
                    SELECT * FROM device_change_requests WHERE user_id = ? ORDER BY id DESC
                """, (user["id"],)).fetchall())

                notifs = dicts_from_rows(conn.execute("""
                    SELECT * FROM notifications WHERE user_id = ? ORDER BY id DESC LIMIT 20
                """, (user["id"],)).fetchall())

                aff = dict_from_row(conn.execute("SELECT * FROM affiliates WHERE user_id = ?", (user["id"],)).fetchone())

                self._send_json(200, {
                    "user": user,
                    "subscriptions": subs,
                    "enrollments": enrollments,
                    "mock_attempts": attempts,
                    "wrong_answers": wrongs,
                    "payments": payments,
                    "device_requests": dev_reqs,
                    "notifications": notifs,
                    "affiliate": aff,
                })
                return

            # 10. Affiliate Dashboard & Tracking
            if path == "/api/affiliate/dashboard":
                if not user:
                    self._send_json(401, {"error": "Please log in first."})
                    return
                aff = dict_from_row(conn.execute("SELECT * FROM affiliates WHERE user_id = ?", (user["id"],)).fetchone())
                if not aff:
                    self._send_json(200, {"status": "not_applied"})
                    return
                settings = get_settings(conn)
                comms = dicts_from_rows(conn.execute("""
                    SELECT ac.*, p.item_title, p.trx_id
                    FROM affiliate_commissions ac JOIN payments p ON p.id = ac.payment_id
                    WHERE ac.affiliate_id = ? ORDER BY ac.id DESC
                """, (aff["id"],)).fetchall())
                payouts = dicts_from_rows(conn.execute("""
                    SELECT * FROM affiliate_payouts WHERE affiliate_id = ? ORDER BY id DESC
                """, (aff["id"],)).fetchall())

                pending_bal = round(sum(c["commission_amount"] for c in comms if c["status"] == "pending"), 2)
                matured_total = round(sum(c["commission_amount"] for c in comms if c["status"] == "matured"), 2)
                paid_out_or_req = round(sum(p["amount"] for p in payouts if p["status"] in ("pending", "paid")), 2)
                available_matured = max(0.0, round(matured_total - paid_out_or_req, 2))
                total_paid = round(sum(p["amount"] for p in payouts if p["status"] == "paid"), 2)
                conversions = len([c for c in comms if c["status"] != "reversed"])

                eff_rate = aff["commission_rate_override"] if aff["commission_rate_override"] is not None else float(settings.get("affiliate_commission_rate", "15"))
                eff_disc_type = aff["buyer_discount_type_override"] or settings.get("affiliate_buyer_discount_type", "percent")
                eff_disc_val = aff["buyer_discount_value_override"] if aff["buyer_discount_value_override"] is not None else float(settings.get("affiliate_buyer_discount_value", "10"))

                self._send_json(200, {
                    "status": aff["status"],
                    "affiliate": aff,
                    "stats": {
                        "clicks": aff["clicks"],
                        "conversions": conversions,
                        "pending_balance": pending_bal,
                        "available_matured_balance": available_matured,
                        "total_paid": total_paid,
                        "min_payout": float(settings.get("affiliate_min_payout", "500")),
                        "commission_rate": eff_rate,
                        "buyer_discount_label": f"{eff_disc_val}% OFF" if eff_disc_type == "percent" else f"BDT {eff_disc_val} OFF",
                        "cookie_days": int(settings.get("affiliate_cookie_days", "30")),
                        "hold_days": int(settings.get("affiliate_hold_days", "8")),
                    },
                    "commissions": comms,
                    "payouts": payouts,
                })
                return

            # 10B. Public Affiliate Verification Portal & Certificate Verification
            if path == "/api/affiliate/verify":
                raw_q = (qs.get("q") or [""])[0].strip()
                if not raw_q:
                    self._send_json(400, {"error": "Enter a Referral Code, Coupon Code, or Mobile Number."})
                    return
                q_upper = raw_q.upper()
                q_phone = normalize_bd_phone(raw_q) or raw_q
                row = conn.execute("""
                    SELECT payout_holder_name, ref_code, coupon_code, district, status, approved_at, channel_url
                    FROM affiliates
                    WHERE UPPER(ref_code) = ? OR UPPER(COALESCE(coupon_code,'')) = ? OR mobile = ?
                    LIMIT 1
                """, (q_upper, q_upper, q_phone)).fetchone()
                if not row:
                    self._send_json(200, {"found": False, "message": "No Prosnobd affiliate matched this code or mobile number."})
                    return
                r = dict(row)
                self._send_json(200, {
                    "found": True,
                    "verified": r["status"] == "approved",
                    "affiliate": {
                        "name": r["payout_holder_name"],
                        "ref_code": r["ref_code"],
                        "coupon_code": r["coupon_code"],
                        "district": r["district"],
                        "status": r["status"],
                        "approved_at": r["approved_at"],
                        "channel_url": r["channel_url"],
                    }
                })
                return

            if path == "/api/certificates/verify":
                raw_q = (qs.get("q") or [""])[0].strip()
                if not raw_q:
                    self._send_json(400, {"error": "Enter a Certificate ID (e.g., PBD-CERT-1) or registered Mobile Number."})
                    return
                cert_num = None
                m = re.match(r"^PBD-CERT-(\d+)$", raw_q.upper())
                if m:
                    cert_num = int(m.group(1))
                q_phone = normalize_bd_phone(raw_q) or raw_q
                if cert_num is not None:
                    rows = dicts_from_rows(conn.execute("""
                        SELECT e.id, e.student_name, e.enrolled_at, c.title AS course_title, c.instructor
                        FROM course_enrollments e JOIN courses c ON c.id = e.course_id
                        WHERE e.id = ? AND e.certificate_earned = 1
                    """, (cert_num,)).fetchall())
                else:
                    rows = dicts_from_rows(conn.execute("""
                        SELECT e.id, e.student_name, e.enrolled_at, c.title AS course_title, c.instructor
                        FROM course_enrollments e JOIN courses c ON c.id = e.course_id
                        WHERE e.student_mobile = ? AND e.certificate_earned = 1
                    """, (q_phone,)).fetchall())
                if not rows:
                    self._send_json(200, {"found": False, "message": "No verified Prosnobd Course Certificate found for this query."})
                    return
                certs = [{
                    "certificate_id": f"PBD-CERT-{r['id']}",
                    "student_name": r["student_name"],
                    "course_title": r["course_title"],
                    "instructor": r["instructor"],
                    "issued_date": (r["enrolled_at"] or "")[:10],
                } for r in rows]
                self._send_json(200, {"found": True, "certificates": certs})
                return

            # 11. Admin / Editor Panel GET endpoints
            if path.startswith("/api/admin/"):
                if not user or user["role"] not in ("admin", "editor"):
                    self._send_json(403, {"error": "Admin or Editor access required."})
                    return
                self._handle_admin_get(conn, user, path)
                return

            self._send_json(404, {"error": "API route not found"})
        finally:
            conn.close()

    # ---------- POST API ----------
    def _handle_api_post(self, path: str, body: dict):
        conn = get_conn()
        try:
            user, token = self._get_current_user(conn)

            # 1. Send OTP (Register / Forgot Password) — Smart BD Phone & Email Normalization
            if path == "/api/auth/send-otp":
                raw_target = (body.get("target") or "").strip()
                purpose = (body.get("purpose") or "register").strip()
                kind, target = detect_and_normalize_identifier(raw_target)
                if not target:
                    self._send_json(400, {"error": "Please enter a valid Bangladeshi mobile number (013–019) or email address."})
                    return
                code = generate_otp()
                exp = (datetime.now(timezone.utc) + timedelta(minutes=10)).strftime("%Y-%m-%dT%H:%M:%SZ")
                conn.execute("""
                    INSERT INTO otp_codes (target, purpose, code, expires_at, created_at)
                    VALUES (?, ?, ?, ?, ?)
                """, (target, purpose, code, exp, now_utc_iso()))
                send_notification(conn, None, "email+sms", target, f"otp_{purpose}",
                                  f"prosnobd Verification OTP: {code}",
                                  f"Your prosnobd OTP code is {code}. Valid for 10 minutes. Never share this code.")
                conn.commit()
                self._send_json(200, {
                    "ok": True,
                    "normalized_target": target,
                    "target_kind": kind,
                    "message": f"OTP sent to {target}.",
                    "demo_otp_preview": code
                })
                return

            # 2. Student Sign-Up (/register) with BD Phone Normalization, Optional Email, Address, Institution, Min 8-Char Password
            if path == "/api/auth/register":
                full_name = sanitize_text(body.get("full_name"), 80)
                mobile = normalize_bd_phone(body.get("mobile"))
                raw_email = (body.get("email") or "").strip()
                email = None
                if raw_email:
                    email = normalize_email(raw_email)
                    if not email:
                        self._send_json(400, {"error": "Please enter a valid email address or leave it blank."})
                        return
                allowed_cats = {
                    "Scholarship (Class 5 & 8)", "SSC", "HSC", "Admission Test", "Govt. Job", "Others"
                }
                category = sanitize_text(body.get("academic_category"), 50)
                if category not in allowed_cats:
                    self._send_json(400, {"error": "Please select a valid Exam Category."})
                    return
                address = sanitize_text(body.get("address"), 150)
                institution_name = sanitize_text(body.get("institution_name"), 120)
                password = body.get("password") or ""
                confirm_password = body.get("confirm_password")
                otp = (body.get("otp") or "").strip()
                terms_ok = bool(body.get("terms_accepted"))
                device_fp = self._get_device_fp() or body.get("device_fp") or generate_token(12)
                device_label = (body.get("device_label") or self.headers.get("User-Agent", "Web Browser"))[:120]

                if not (2 <= len(full_name) <= 80):
                    self._send_json(400, {"error": "Full Name must be between 2 and 80 characters."})
                    return
                if not mobile:
                    self._send_json(400, {"error": "Enter a valid Bangladeshi mobile number (013–019, 11 digits)."})
                    return
                if not address:
                    self._send_json(400, {"error": "Address (ঠিকানা) is required."})
                    return
                if len(password) < 8:
                    self._send_json(400, {"error": "Password must be at least 8 characters long."})
                    return
                if confirm_password is not None and password != confirm_password:
                    self._send_json(400, {"error": "Password and Confirm Password do not match."})
                    return
                if not terms_ok:
                    self._send_json(400, {"error": "You must accept the Terms & Conditions and Privacy Policy to sign up."})
                    return

                # Verify OTP if sent/required (verify against normalized mobile or optional email)
                now = now_utc_iso()
                if otp:
                    otp_row = conn.execute("""
                        SELECT id FROM otp_codes
                        WHERE (target = ? OR (? IS NOT NULL AND target = ?)) AND purpose = 'register' AND code = ? AND used = 0 AND expires_at > ?
                        ORDER BY id DESC LIMIT 1
                    """, (mobile, email, email, otp, now)).fetchone()
                    if not otp_row:
                        self._send_json(400, {"error": "Invalid or expired OTP code. Please request a fresh OTP."})
                        return
                    conn.execute("UPDATE otp_codes SET used = 1 WHERE id = ?", (otp_row["id"],))

                if email:
                    exists = conn.execute("SELECT id FROM users WHERE mobile = ? OR LOWER(email) = ?", (mobile, email)).fetchone()
                else:
                    exists = conn.execute("SELECT id FROM users WHERE mobile = ?", (mobile,)).fetchone()
                if exists:
                    self._send_json(409, {"error": "An account with this mobile number or email already exists."})
                    return

                district_guess = address.split(",")[-1].strip()[:40] or "Bangladesh"
                cur = conn.execute("""
                    INSERT INTO users (full_name, email, mobile, password_hash, role, district, address, institution_name,
                                       academic_category, is_verified, bound_device_fp, bound_device_label, created_at)
                    VALUES (?, ?, ?, ?, 'student', ?, ?, ?, ?, 1, ?, ?, ?)
                """, (full_name, email, mobile, hash_password(password), district_guess, address, institution_name, category, device_fp, device_label, now))
                uid = cur.lastrowid

                sess_tok = generate_token(32)
                conn.execute("""
                    INSERT INTO sessions (token, user_id, device_fp, device_label, ip_address, is_active, created_at, last_seen_at)
                    VALUES (?, ?, ?, ?, ?, 1, ?, ?)
                """, (sess_tok, uid, device_fp, device_label, self.client_address[0], now, now))
                log_user_history(
                    conn, uid, "signup",
                    f"Signed up as {full_name} ({category})",
                    {"mobile": mobile, "email": email or "", "address": address, "institution_name": institution_name, "device_label": device_label},
                )
                conn.commit()
                sb_saved = sync_student_signup(
                    uid, full_name, mobile, email or "", category, address, institution_name, device_label
                )
                sec_flag = "; Secure" if self.headers.get("X-Forwarded-Proto") == "https" else ""
                self._send_json(201, {
                    "ok": True,
                    "token": sess_tok,
                    "mobile": mobile,
                    "supabase_saved": sb_saved,
                    "message": "Student account created and logged in!",
                }, {"Set-Cookie": f"prosnobd_session={sess_tok}; Path=/; Max-Age=2592000; HttpOnly; SameSite=Lax{sec_flag}"})
                return

            # 3. Student Login (/api/auth/login) — Smart BD Phone & Email Normalization + Brute-Force Rate Limit + Generic Error
            if path == "/api/auth/login":
                client_ip = self.client_address[0]
                rl_key = f"student_login:{client_ip}"
                allowed, retry_after = RATE_LIMITER.check(rl_key, max_attempts=5, window_seconds=300)
                if not allowed:
                    self._send_json(429, {
                        "error": f"Too many failed login attempts. Please try again in {retry_after} seconds."
                    }, {"Retry-After": str(retry_after)})
                    return

                raw_id = (body.get("identifier") or "").strip()
                password = body.get("password") or ""
                device_fp = self._get_device_fp() or body.get("device_fp") or generate_token(12)
                device_label = (body.get("device_label") or self.headers.get("User-Agent", "Web Browser"))[:120]

                kind, norm_id = detect_and_normalize_identifier(raw_id)
                u = None
                if kind == "email":
                    u = dict_from_row(conn.execute("SELECT * FROM users WHERE LOWER(email) = ?", (norm_id,)).fetchone())
                elif kind == "mobile":
                    u = dict_from_row(conn.execute("SELECT * FROM users WHERE mobile = ?", (norm_id,)).fetchone())

                # Strictly block admin/editor accounts from signing in via public Student Login (generic error prevents enumeration!)
                if not u or u["role"] in ("admin", "editor") or not verify_password(password, u["password_hash"]):
                    RATE_LIMITER.record_failure(rl_key, window_seconds=300)
                    self._send_json(401, {"error": "Invalid phone/email or password"})
                    return

                RATE_LIMITER.clear(rl_key)
                now = now_utc_iso()
                # Bind device on very first login if unbound
                if not u["bound_device_fp"]:
                    conn.execute("UPDATE users SET bound_device_fp = ?, bound_device_label = ? WHERE id = ?",
                                 (device_fp, device_label, u["id"]))
                    u["bound_device_fp"] = device_fp

                # Single-Device Lock Check for subscribers
                has_paid_sub = conn.execute(
                    "SELECT id FROM subscriptions WHERE user_id = ? AND status = 'active' AND expires_at > ? LIMIT 1",
                    (u["id"], now)
                ).fetchone()
                if has_paid_sub and u["bound_device_fp"] and u["bound_device_fp"] != device_fp:
                    conn.commit()
                    self._send_json(423, {
                        "code": "DEVICE_LOCKED",
                        "user_id": u["id"],
                        "email": u["email"] or u["mobile"],
                        "bound_device_label": u["bound_device_label"] or "Registered Device",
                        "error": "This subscription is locked to another device. Submit a device-change request to continue."
                    })
                    return

                sess_tok = generate_token(32)
                conn.execute("""
                    INSERT INTO sessions (token, user_id, device_fp, device_label, ip_address, is_active, created_at, last_seen_at)
                    VALUES (?, ?, ?, ?, ?, 1, ?, ?)
                """, (sess_tok, u["id"], device_fp, device_label, client_ip, now, now))
                conn.commit()
                sec_flag = "; Secure" if self.headers.get("X-Forwarded-Proto") == "https" else ""
                self._send_json(200, {
                    "ok": True,
                    "token": sess_tok,
                    "role": u["role"],
                    "full_name": u["full_name"],
                }, {"Set-Cookie": f"prosnobd_session={sess_tok}; Path=/; Max-Age=2592000; HttpOnly; SameSite=Lax{sec_flag}"})
                return

            # 3B. Dedicated Admin/Editor Login (/api/admin/login) — Stricter Rate Limit (3/15min), Server-Side Role Verification, noindex, HttpOnly Strict Cookie
            if path == "/api/admin/login":
                client_ip = self.client_address[0]
                rl_key = f"admin_login:{client_ip}"
                allowed, retry_after = RATE_LIMITER.check(rl_key, max_attempts=3, window_seconds=900)
                no_idx = {"X-Robots-Tag": "noindex, nofollow, noarchive"}
                if not allowed:
                    no_idx["Retry-After"] = str(retry_after)
                    self._send_json(429, {
                        "error": f"Admin login temporarily locked due to repeated failed attempts. Retry in {retry_after} seconds."
                    }, no_idx)
                    return

                raw_id = (body.get("identifier") or "").strip()
                password = body.get("password") or ""
                device_fp = self._get_device_fp() or body.get("device_fp") or generate_token(12)
                device_label = (body.get("device_label") or self.headers.get("User-Agent", "Admin Browser"))[:120]

                kind, norm_id = detect_and_normalize_identifier(raw_id)
                u = None
                if kind == "email":
                    u = dict_from_row(conn.execute("SELECT * FROM users WHERE LOWER(email) = ?", (norm_id,)).fetchone())
                elif kind == "mobile":
                    u = dict_from_row(conn.execute("SELECT * FROM users WHERE mobile = ?", (norm_id,)).fetchone())

                # Strict server-side role & active status verification: ONLY active admin or editor allowed
                if not u or u["role"] not in ("admin", "editor") or not u.get("is_active", 1) or not verify_password(password, u["password_hash"]):
                    RATE_LIMITER.record_failure(rl_key, window_seconds=900)
                    self._send_json(401, {"error": "Invalid phone/email or password"}, no_idx)
                    return

                RATE_LIMITER.clear(rl_key)
                now = now_utc_iso()
                sess_tok = generate_token(32)
                conn.execute("""
                    INSERT INTO sessions (token, user_id, device_fp, device_label, ip_address, is_active, created_at, last_seen_at)
                    VALUES (?, ?, ?, ?, ?, 1, ?, ?)
                """, (sess_tok, u["id"], device_fp, device_label, client_ip, now, now))
                conn.commit()
                sec_flag = "; Secure" if self.headers.get("X-Forwarded-Proto") == "https" else ""
                no_idx["Set-Cookie"] = f"prosnobd_session={sess_tok}; Path=/; Max-Age=43200; HttpOnly; SameSite=Strict{sec_flag}"
                self._send_json(200, {
                    "ok": True,
                    "token": sess_tok,
                    "role": u["role"],
                    "full_name": u["full_name"],
                }, no_idx)
                return

            # 4. Forgot Password Reset via OTP (Normalized BD Phone or Email, Min 8 Chars)
            if path == "/api/auth/forgot-password":
                kind, target = detect_and_normalize_identifier(body.get("target"))
                otp = (body.get("otp") or "").strip()
                new_pw = body.get("new_password") or ""
                if not target:
                    self._send_json(400, {"error": "Enter a valid Bangladeshi phone number or email."})
                    return
                if len(new_pw) < 8:
                    self._send_json(400, {"error": "New password must be at least 8 characters."})
                    return
                now = now_utc_iso()
                otp_row = conn.execute("""
                    SELECT id FROM otp_codes
                    WHERE target = ? AND purpose = 'reset_password' AND code = ? AND used = 0 AND expires_at > ?
                    ORDER BY id DESC LIMIT 1
                """, (target, otp, now)).fetchone()
                if not otp_row:
                    self._send_json(400, {"error": "Invalid or expired reset OTP."})
                    return
                if kind == "email":
                    u = conn.execute("SELECT id FROM users WHERE LOWER(email) = ?", (target,)).fetchone()
                else:
                    u = conn.execute("SELECT id FROM users WHERE mobile = ?", (target,)).fetchone()
                if not u:
                    self._send_json(400, {"error": "Unable to reset password for this account."})
                    return
                conn.execute("UPDATE otp_codes SET used = 1 WHERE id = ?", (otp_row["id"],))
                conn.execute("UPDATE users SET password_hash = ? WHERE id = ?", (hash_password(new_pw), u["id"]))
                conn.commit()
                self._send_json(200, {"ok": True, "message": "Password reset successfully. Please log in."})
                return

            # 5. Logout
            if path == "/api/auth/logout":
                if token:
                    conn.execute("UPDATE sessions SET is_active = 0 WHERE token = ?", (token,))
                    conn.commit()
                self._send_json(200, {"ok": True}, {"Set-Cookie": "prosnobd_session=; Path=/; Max-Age=0"})
                return

            # 6. Request New Device Access (works both when blocked at login and from Student Dashboard)
            if path == "/api/device/request-change":
                uid = user["id"] if user else body.get("user_id")
                identifier = (body.get("identifier") or "").strip().lower()
                if not uid and identifier:
                    u_row = conn.execute("SELECT id FROM users WHERE LOWER(email) = ? OR mobile = ?", (identifier, identifier)).fetchone()
                    if u_row:
                        uid = u_row["id"]
                if not uid:
                    self._send_json(400, {"error": "User identification required."})
                    return
                u = dict_from_row(conn.execute("SELECT * FROM users WHERE id = ?", (uid,)).fetchone())
                if not u:
                    self._send_json(404, {"error": "User not found."})
                    return

                settings = get_settings(conn)
                max_changes = int(settings.get("max_device_changes_per_user", "3") or 3)
                if u["device_changes_used"] >= max_changes:
                    self._send_json(403, {"error": f"Maximum device change limit ({max_changes}) reached. Please contact support@prosnobd.com."})
                    return

                new_fp = self._get_device_fp() or body.get("device_fp") or generate_token(12)
                new_label = (body.get("device_label") or self.headers.get("User-Agent", "New Device"))[:120]
                reason = (body.get("reason") or "Switched to a new device").strip()[:400]

                # Prevent duplicate pending request
                pending = conn.execute(
                    "SELECT id FROM device_change_requests WHERE user_id = ? AND status = 'pending'", (u["id"],)
                ).fetchone()
                if pending:
                    self._send_json(200, {"ok": True, "message": "Your device-change request is already pending Admin review."})
                    return

                conn.execute("""
                    INSERT INTO device_change_requests (user_id, old_device_fp, old_device_label, new_device_fp, new_device_label, reason, status, created_at)
                    VALUES (?, ?, ?, ?, ?, ?, 'pending', ?)
                """, (u["id"], u["bound_device_fp"], u["bound_device_label"], new_fp, new_label, reason, now_utc_iso()))
                send_notification(conn, u["id"], "email+sms", f"{u['email']} / {u['mobile']}",
                                  "device_change_requested",
                                  "Device Change Request Received — prosnobd",
                                  "We received your request to transfer your subscription to a new device. You will be notified as soon as Admin approves or reviews it.")
                conn.commit()
                sb_saved = sync_device_change_inquiry(
                    u["full_name"], u["mobile"] or "", u["email"] or "",
                    u["bound_device_label"] or "", new_fp, new_label, reason
                )
                self._send_json(201, {"ok": True, "supabase_saved": sb_saved, "message": "Device-change request submitted! Admin will review and notify you via Email/SMS."})
                return

            # 7. Request Short-Lived View-Only PDF Stream Token (STRICT Paywall Enforcement for Payable PDFs)
            if path == "/api/pdf/token":
                doc_id = body.get("document_id")
                course_slug = body.get("course_slug")
                doc = None
                is_paid_stream = False
                if course_slug:
                    course = dict_from_row(conn.execute("SELECT * FROM courses WHERE slug = ?", (course_slug,)).fetchone())
                    if not course:
                        self._send_json(404, {"error": "Course PDF not found"})
                        return
                    if not user:
                        self._send_json(401, {"code": "LOGIN_REQUIRED", "course_slug": course_slug, "error": "Please log in and enroll in this course to open its PDF."})
                        return
                    if not user_has_course_access(conn, user, course["id"], course["slug"]):
                        self._send_json(402, {"code": "PAYMENT_REQUIRED", "course_slug": course_slug, "error": "Please enroll in this course to view its handbook PDF."})
                        return
                    ok_dev, lock_msg = self._check_device_lock_for_user(conn, user, self._get_device_fp())
                    if not ok_dev:
                        self._send_json(423, {"code": "DEVICE_LOCKED", "error": lock_msg})
                        return
                    pdf_filename = course["pdf_filename"]
                    title = f"{course['title']} — Course Handbook (View-Only)"
                    cat_slug = "courses"
                    doc_id_val = None
                    is_paid_stream = True
                else:
                    doc = dict_from_row(conn.execute("SELECT * FROM documents WHERE id = ?", (doc_id,)).fetchone())
                    if not doc:
                        self._send_json(404, {"error": "Question paper not found"})
                        return
                    payable = is_document_payable(doc)
                    is_paid_stream = payable
                    if payable:
                        if not user:
                            self._send_json(401, {
                                "code": "LOGIN_REQUIRED",
                                "category_slug": doc["category_slug"],
                                "document_slug": doc["slug"],
                                "error": "Please log in and subscribe to open this payable PDF.",
                            })
                            return
                        ok_dev, lock_msg = self._check_device_lock_for_user(conn, user, self._get_device_fp())
                        if not ok_dev:
                            self._send_json(423, {"code": "DEVICE_LOCKED", "error": lock_msg})
                            return
                        if not user_can_access_document(conn, user, doc):
                            self._send_json(402, {
                                "code": "PAYMENT_REQUIRED",
                                "category_slug": doc["category_slug"],
                                "document_slug": doc["slug"],
                                "price": float(doc.get("price") or 0),
                                "error": "Subscription required! Please subscribe to this category or unlock this paper to open the PDF.",
                            })
                            return
                        # Log paid PDF view for Refund Policy validation!
                        conn.execute("""
                            INSERT INTO pdf_view_logs (user_id, document_id, category_slug, viewed_at)
                            VALUES (?, ?, ?, ?)
                        """, (user["id"], doc["id"], doc["category_slug"], now_utc_iso()))
                        conn.commit()
                    pdf_filename = doc["pdf_filename"]
                    title = doc["title"]
                    cat_slug = doc["category_slug"]
                    doc_id_val = doc["id"]

                stream_tok = sign_stream_token({
                    "kind": "pdf",
                    "uid": user["id"] if user else 0,
                    "sid": token or "",
                    "file": pdf_filename,
                    "title": title,
                    "cat": cat_slug,
                    "doc_id": doc_id_val,
                    "course_slug": course_slug or "",
                    "is_paid": is_paid_stream,
                }, ttl_seconds=180)

                watermark = (
                    f"{user['full_name']} • {user['mobile']} • {user['email']} • prosnobd"
                    if user else f"Guest Preview • www.prosnobd.com • {now_bst().strftime('%Y-%m-%d %H:%M BST')}"
                )
                self._send_json(200, {
                    "stream_url": f"/api/pdf/stream/{stream_tok}",
                    "fallback_url": f"/api/pdf/fallback-pages/{stream_tok}",
                    "title": title,
                    "watermark": watermark,
                    "expires_in_seconds": 180,
                })
                return

            # 8. Private Course Video Signed Embed / Stream Token & Progress
            if path == "/api/video/token":
                course_slug = body.get("course_slug")
                lesson_id = body.get("lesson_id")
                course = dict_from_row(conn.execute("SELECT * FROM courses WHERE slug = ?", (course_slug,)).fetchone())
                if not course:
                    self._send_json(404, {"error": "Course not found."})
                    return
                syl = json.loads(course["syllabus_json"] or "[]")
                lesson = next((m for m in syl if str(m.get("id")) == str(lesson_id)), syl[0] if syl else None)
                if not lesson:
                    self._send_json(404, {"error": "Course video lesson not found."})
                    return
                is_preview = bool(lesson.get("is_preview"))
                has_access = bool(user and user_has_course_access(conn, user, course["id"], course["slug"]))
                if not is_preview:
                    if not user:
                        self._send_json(401, {"error": "Please log in to watch course lessons."})
                        return
                    if not has_access:
                        self._send_json(402, {"error": "Enroll in this course to watch private video lessons."})
                        return
                    ok_dev, lock_msg = self._check_device_lock_for_user(conn, user, self._get_device_fp())
                    if not ok_dev:
                        self._send_json(423, {"code": "DEVICE_LOCKED", "error": lock_msg})
                        return

                src_type = lesson.get("source_type") or ("embed" if lesson.get("video_url") else ("upload" if lesson.get("video_file") else "placeholder"))
                vtok = sign_stream_token({
                    "kind": "video",
                    "uid": user["id"] if user else 0,
                    "sid": token or "",
                    "key": lesson.get("video_key") or f"lesson-{lesson['id']}",
                    "file": lesson.get("video_file") or "",
                    "is_preview": is_preview,
                }, ttl_seconds=600)
                stream_url = f"/api/video/stream/{vtok}" if (src_type == "upload" and lesson.get("video_file")) else ""
                embed_url = normalize_video_embed_url(lesson.get("video_url") or "") if src_type == "embed" else ""
                wm = (
                    f"{user['full_name']} • {user['mobile']} • prosnobd Private Stream"
                    if user else "Free Preview • www.prosnobd.com"
                )
                self._send_json(200, {
                    "signed_token": vtok,
                    "source_type": src_type,
                    "stream_url": stream_url,
                    "embed_url": embed_url,
                    "is_enrolled": has_access,
                    "lesson": lesson,
                    "watermark": wm,
                    "expires_in_seconds": 600,
                })
                return

            if path.startswith("/api/courses/") and path.endswith("/progress"):
                if not user:
                    self._send_json(401, {"error": "Login required."})
                    return
                slug = path[len("/api/courses/"):-len("/progress")].strip("/")
                lesson_id = int(body.get("lesson_id") or 0)
                course = dict_from_row(conn.execute("SELECT * FROM courses WHERE slug = ?", (slug,)).fetchone())
                if not course:
                    self._send_json(404, {"error": "Course not found"})
                    return
                enr = dict_from_row(conn.execute("SELECT * FROM course_enrollments WHERE user_id = ? AND course_id = ?", (user["id"], course["id"])).fetchone())
                if not enr:
                    self._send_json(403, {"error": "Not enrolled in this course."})
                    return
                done = json.loads(enr["completed_lessons_json"] or "[]")
                if lesson_id and lesson_id not in done:
                    done.append(lesson_id)
                syl = json.loads(course["syllabus_json"] or "[]")
                cert = 1 if (len(syl) > 0 and len(done) >= len(syl)) else enr["certificate_earned"]
                conn.execute("UPDATE course_enrollments SET completed_lessons_json = ?, certificate_earned = ? WHERE id = ?",
                             (json.dumps(done), cert, enr["id"]))
                conn.commit()
                self._send_json(200, {"ok": True, "completed_lessons": done, "certificate_earned": bool(cert)})
                return

            # 9. Checkout Quote & Payment Completion
            if path == "/api/checkout/quote":
                ref_code = body.get("ref_code") or self._get_cookies().get("prosnobd_ref", "")
                quote, err = calculate_checkout_quote(
                    conn, user,
                    body.get("item_type", ""),
                    body.get("item_key", ""),
                    ref_code=ref_code,
                    coupon_code=body.get("coupon_code"),
                    use_voucher=bool(body.get("use_voucher"))
                )
                if err:
                    self._send_json(400, {"error": err})
                    return
                self._send_json(200, {"quote": quote})
                return

            if path == "/api/checkout/pay":
                if not user:
                    self._send_json(401, {"error": "Please log in to complete payment."})
                    return
                if not body.get("terms_accepted"):
                    self._send_json(400, {"error": "You must accept Terms & Conditions and Privacy Policy before paying."})
                    return
                gateway = (body.get("gateway") or "bKash").strip()
                ref_code = body.get("ref_code") or self._get_cookies().get("prosnobd_ref", "")
                quote, err = calculate_checkout_quote(
                    conn, user,
                    body.get("item_type", ""),
                    body.get("item_key", ""),
                    ref_code=ref_code,
                    coupon_code=body.get("coupon_code"),
                    use_voucher=bool(body.get("use_voucher"))
                )
                if err:
                    self._send_json(400, {"error": err})
                    return
                # Bind device on first paid purchase if unbound
                dev_fp = self._get_device_fp()
                if not user["bound_device_fp"] and dev_fp and user["role"] not in ("admin", "editor"):
                    conn.execute("UPDATE users SET bound_device_fp = ?, bound_device_label = ? WHERE id = ?",
                                 (dev_fp, self.headers.get("User-Agent", "Browser")[:120], user["id"]))
                enroll_form = body.get("enroll_form") or {}
                result = complete_payment_and_grant_access(conn, user, quote, gateway, enroll_form=enroll_form)
                conn.commit()
                sb_saved = sync_enrollment_order(
                    result["trx_id"], quote["item_type"], quote["item_key"], quote["item_title"],
                    quote.get("category_slug") or "",
                    enroll_form.get("full_name") or user["full_name"],
                    enroll_form.get("mobile") or user["mobile"] or "",
                    enroll_form.get("email") or user["email"] or "",
                    gateway, quote["base_amount"], quote["subscriber_discount"],
                    quote["affiliate_discount"], quote["net_amount"],
                    quote.get("coupon_code") or "", quote["validity_days"], result["expires_at"]
                )
                self._send_json(200, {"ok": True, "receipt": result, "quote": quote, "supabase_saved": sb_saved})
                return

            # 10. Submit Mock Test OMR Sheet
            if path.startswith("/api/mock-tests/") and path.endswith("/submit"):
                slug = path[len("/api/mock-tests/"):-len("/submit")].strip("/")
                mt = dict_from_row(conn.execute("SELECT * FROM mock_tests WHERE slug = ?", (slug,)).fetchone())
                if not mt:
                    self._send_json(404, {"error": "Mock test not found"})
                    return
                questions = json.loads(mt["questions_json"] or "[]")
                answers = body.get("answers") or {}
                tab_switches = int(body.get("tab_switches") or 0)
                time_taken = int(body.get("time_taken_seconds") or 0)

                correct = 0
                wrong = 0
                skipped = 0
                review = []
                now = now_utc_iso()

                for i, q in enumerate(questions):
                    sel = answers.get(str(i))
                    if sel is None:
                        skipped += 1
                        is_ok = False
                    else:
                        sel = int(sel)
                        if sel == int(q["ans"]):
                            correct += 1
                            is_ok = True
                        else:
                            wrong += 1
                            is_ok = False
                            if user:
                                conn.execute("""
                                    INSERT INTO wrong_answers (user_id, mock_test_id, category_slug, question_index,
                                                               question_text, options_json, selected_option, correct_option, explanation, created_at)
                                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                                """, (user["id"], mt["id"], mt["category_slug"], i, q["q"], json.dumps(q["opts"], ensure_ascii=False), sel, int(q["ans"]), q.get("exp", ""), now))
                    review.append({
                        "index": i, "q": q["q"], "opts": q["opts"],
                        "selected": sel, "correct": int(q["ans"]), "is_correct": is_ok, "exp": q.get("exp", "")
                    })

                mpq = float(mt.get("marks_per_question") or (float(mt["total_marks"]) / max(1, len(questions))))
                neg_deducted = round(wrong * float(mt["negative_marking"]), 2)
                score = round(correct * mpq - neg_deducted, 2)
                total_m = round(len(questions) * mpq, 2)
                pass_pct = float(mt.get("pass_threshold_percent") or 50.0)
                accuracy = round((correct / max(1, correct + wrong)) * 100.0, 1)
                score_pct = round((max(0.0, score) / max(1.0, total_m)) * 100.0, 1)
                passed = score_pct >= pass_pct
                rank = 1
                total_candidates = 1
                if user:
                    conn.execute("""
                        INSERT INTO mock_attempts (user_id, mock_test_id, category_slug, answers_json,
                                                   correct_count, wrong_count, skipped_count, score, total_marks,
                                                   tab_switches, time_taken_seconds, submitted_at)
                        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """, (user["id"], mt["id"], mt["category_slug"], json.dumps(answers),
                          correct, wrong, skipped, score, total_m, tab_switches, time_taken, now))
                    better = conn.execute("""
                        SELECT COUNT(*) FROM mock_attempts
                        WHERE mock_test_id = ? AND (score > ? OR (score = ? AND time_taken_seconds < ?))
                    """, (mt["id"], score, score, time_taken)).fetchone()[0]
                    total_candidates = conn.execute("SELECT COUNT(*) FROM mock_attempts WHERE mock_test_id = ?", (mt["id"],)).fetchone()[0]
                    rank = better + 1
                    conn.commit()

                self._send_json(200, {
                    "score": score,
                    "total_marks": total_m,
                    "correct": correct,
                    "wrong": wrong,
                    "skipped": skipped,
                    "negative_marks_deducted": neg_deducted,
                    "accuracy_percent": accuracy,
                    "score_percent": score_pct,
                    "pass_threshold_percent": pass_pct,
                    "passed": passed,
                    "merit_rank": rank,
                    "total_candidates": total_candidates,
                    "tab_switches": tab_switches,
                    "review": review,
                })
                return

            # 11. Refund Request Submission
            if path == "/api/refunds/request":
                if not user:
                    self._send_json(401, {"error": "Please log in first."})
                    return
                payment_id = int(body.get("payment_id") or 0)
                reason_type = (body.get("reason_type") or "technical_failure").strip()
                reason_details = (body.get("reason_details") or "").strip()[:500]
                pref = (body.get("preferred_resolution") or "original_method").strip()

                pay = dict_from_row(conn.execute("SELECT * FROM payments WHERE id = ? AND user_id = ? AND status = 'paid'", (payment_id, user["id"])).fetchone())
                if not pay:
                    self._send_json(404, {"error": "Paid order not found."})
                    return
                dup = conn.execute("SELECT id FROM refund_requests WHERE payment_id = ? AND status = 'pending'", (payment_id,)).fetchone()
                if dup:
                    self._send_json(400, {"error": "A refund request for this order is already under review."})
                    return

                eligible, notes = evaluate_refund_eligibility(conn, user["id"], pay)
                if not eligible:
                    self._send_json(400, {"error": f"Not eligible for refund: {notes}"})
                    return

                conn.execute("""
                    INSERT INTO refund_requests (user_id, payment_id, reason_type, reason_details, preferred_resolution, status, eligibility_notes, created_at)
                    VALUES (?, ?, ?, ?, ?, 'pending', ?, ?)
                """, (user["id"], payment_id, reason_type, reason_details, pref, notes, now_utc_iso()))
                # Pause access during review per Refund Policy!
                conn.execute("UPDATE subscriptions SET status = 'paused_refund' WHERE payment_id = ?", (payment_id,))
                if pay["item_type"] == "course":
                    c = conn.execute("SELECT id FROM courses WHERE slug = ?", (pay["item_key"],)).fetchone()
                    if c:
                        conn.execute("UPDATE course_enrollments SET status = 'paused_refund' WHERE user_id = ? AND course_id = ?", (user["id"], c["id"]))
                send_notification(conn, user["id"], "email+sms", f"{user['email']} / {user['mobile']}",
                                  "refund_requested", "Refund Request Received — Under Review",
                                  f"Your refund request for {pay['item_title']} (TrxID: {pay['trx_id']}) is under review. Access is paused during review; decision within 3 working days.")
                conn.commit()
                sb_saved = sync_refund_inquiry(
                    user["full_name"], user["mobile"] or "", user["email"] or "",
                    pay["trx_id"], pay["item_title"], pay["net_amount"],
                    reason_type, reason_details, pref, notes
                )
                self._send_json(201, {"ok": True, "supabase_saved": sb_saved, "message": "Refund request submitted! Access is paused during review (decision within 3 working days)."})
                return

            # 12. Affiliate Program Registration (Logged-In OR New Account + OTP), Affiliate Login, Coupon & Payout Request
            if path == "/api/affiliate/register":
                payout_method = (body.get("payout_method") or "").strip()
                if payout_method not in ("bKash", "Nagad"):
                    self._send_json(400, {"error": "Payout method must be bKash or Nagad ONLY."})
                    return
                payout_account_type = (body.get("payout_account_type") or "Personal").strip()
                if payout_account_type not in ("Personal", "Agent"):
                    payout_account_type = "Personal"

                # Accept either unified compliance_terms checkbox or legacy compliance_no_self_ref + compliance_terms
                if not body.get("compliance_terms"):
                    self._send_json(400, {"error": "You must agree to the prosnobd Terms & Conditions, Privacy Policy, and Affiliate Rules."})
                    return
                if "compliance_no_self_ref" in body and not body.get("compliance_no_self_ref"):
                    self._send_json(400, {"error": "You must agree to all mandatory affiliate compliance checkboxes."})
                    return

                full_name = sanitize_text(body.get("full_name") or body.get("payout_holder_name") or (user["full_name"] if user else ""), 80)
                holder = sanitize_text(body.get("payout_holder_name") or full_name, 80)
                raw_mobile = body.get("mobile") or (user["mobile"] if user else "")
                mobile = normalize_bd_phone(raw_mobile)
                raw_email = (body.get("email") or (user["email"] if user else "") or "").strip()
                email = normalize_email(raw_email) if raw_email else None
                district = sanitize_text(body.get("district") or (user["district"] if user else "") or "Dhaka", 60)
                channels = body.get("channels") or []
                if isinstance(channels, list):
                    channels = [sanitize_text(c, 80) for c in channels if str(c).strip()]
                channel_url = (body.get("channel_url") or "").strip()[:300]
                targets = body.get("target_categories") or []
                if isinstance(targets, list):
                    targets = [sanitize_text(t, 80) for t in targets if str(t).strip()]
                payout_mobile = normalize_bd_phone(body.get("payout_mobile") or raw_mobile)

                if not (2 <= len(full_name) <= 80):
                    self._send_json(400, {"error": "Full Name is required (2–80 characters)."})
                    return
                if not mobile:
                    self._send_json(400, {"error": "Please enter a valid 11-digit Bangladesh mobile number (01XXXXXXXXX)."})
                    return
                if not email:
                    self._send_json(400, {"error": "A valid Email Address is required for login and notifications."})
                    return
                if not channels:
                    self._send_json(400, {"error": "Please select at least one Promotion Channel."})
                    return
                if not channel_url:
                    self._send_json(400, {"error": "Primary Channel / Page URL is required."})
                    return
                if not targets:
                    self._send_json(400, {"error": "Please select at least one Target Category."})
                    return
                if not holder:
                    self._send_json(400, {"error": "bKash / Nagad Account Holder Name is required."})
                    return
                if not payout_mobile:
                    self._send_json(400, {"error": "Please enter a valid 11-digit bKash / Nagad mobile number (01XXXXXXXXX)."})
                    return

                now = now_utc_iso()
                extra_headers = {}
                target_user = user

                # Step 1: If applicant is NOT logged in, create & verify their account seamlessly
                if not target_user:
                    password = body.get("password") or ""
                    confirm_password = body.get("confirm_password")
                    otp = (body.get("otp") or "").strip()
                    if len(password) < 8:
                        self._send_json(400, {"error": "Password must be at least 8 characters."})
                        return
                    if confirm_password is not None and password != confirm_password:
                        self._send_json(400, {"error": "Password and Confirm Password do not match."})
                        return
                    if otp:
                        otp_row = conn.execute("""
                            SELECT id FROM otp_codes
                            WHERE target IN (?, ?) AND code = ? AND used = 0 AND expires_at > ?
                            ORDER BY id DESC LIMIT 1
                        """, (mobile, email, otp, now)).fetchone()
                        if not otp_row:
                            self._send_json(400, {"error": "Invalid or expired OTP code. Please click Send OTP and try again."})
                            return
                        conn.execute("UPDATE otp_codes SET used = 1 WHERE id = ?", (otp_row["id"],))

                    dup_u = conn.execute(
                        "SELECT id FROM users WHERE mobile = ? OR LOWER(email) = ?",
                        (mobile, email)
                    ).fetchone()
                    if dup_u:
                        self._send_json(409, {"error": "An account with this mobile number or email already exists. Please log in first and then apply."})
                        return

                    device_fp = self._get_device_fp() or body.get("device_fp") or generate_token(12)
                    device_label = (body.get("device_label") or self.headers.get("User-Agent", "Web Browser"))[:120]
                    cur_u = conn.execute("""
                        INSERT INTO users (
                            full_name, email, mobile, password_hash, role, district, address,
                            institution_name, academic_category, is_verified, bound_device_fp, bound_device_label, created_at
                        ) VALUES (?, ?, ?, ?, 'affiliate', ?, ?, '', 'Others', 1, ?, ?, ?)
                    """, (full_name, email, mobile, hash_password(password), district, district, device_fp, device_label, now))
                    new_uid = cur_u.lastrowid
                    log_user_history(
                        conn, new_uid, "signup",
                        f"Signed up as Affiliate Applicant: {full_name} ({district})",
                        {"mobile": mobile, "email": email, "district": district},
                    )
                    sess_tok = generate_token(32)
                    conn.execute("""
                        INSERT INTO sessions (token, user_id, device_fp, device_label, ip_address, is_active, created_at, last_seen_at)
                        VALUES (?, ?, ?, ?, ?, 1, ?, ?)
                    """, (sess_tok, new_uid, device_fp, device_label, self.client_address[0], now, now))
                    sec_flag = "; Secure" if self.headers.get("X-Forwarded-Proto") == "https" else ""
                    extra_headers["Set-Cookie"] = f"prosnobd_session={sess_tok}; Path=/; Max-Age=2592000; HttpOnly; SameSite=Lax{sec_flag}"
                    target_user = {"id": new_uid, "full_name": full_name, "email": email, "mobile": mobile, "role": "affiliate"}

                existing = conn.execute("SELECT id, status, application_ref_id FROM affiliates WHERE user_id = ?", (target_user["id"],)).fetchone()
                if existing:
                    self._send_json(400, {"error": f"You already have an affiliate application (Ref: {existing['application_ref_id'] or existing['id']}, status: {existing['status']})."})
                    return

                clean_prefix = re.sub(r"[^A-Z0-9]", "", holder.upper())[:6] or "USER"
                ref_code = f"{clean_prefix}{target_user['id']}{int(time.time()) % 100}"
                app_ref_id = f"AFF-{now_bst().strftime('%Y%m%d')}-{target_user['id']:04d}"

                conn.execute("""
                    INSERT INTO affiliates (
                        user_id, ref_code, payout_holder_name, mobile, email, district,
                        channels_json, channel_url, target_categories_json,
                        payout_method, payout_account_type, payout_mobile,
                        application_ref_id, status, created_at
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?)
                """, (
                    target_user["id"], ref_code, holder, mobile, email, district,
                    json.dumps(channels, ensure_ascii=False), channel_url,
                    json.dumps(targets, ensure_ascii=False),
                    payout_method, payout_account_type, payout_mobile,
                    app_ref_id, now
                ))
                log_user_history(
                    conn, target_user["id"], "affiliate_applied",
                    f"Submitted Affiliate Application ({app_ref_id}) — {payout_method} {payout_account_type} ({payout_mobile})",
                    {"application_ref_id": app_ref_id, "ref_code": ref_code, "payout_method": payout_method, "payout_account_type": payout_account_type},
                )
                send_notification(
                    conn, target_user["id"], "email+sms", f"{email} / {mobile}",
                    "affiliate_applied", f"Affiliate Application Received ({app_ref_id}) — prosnobd",
                    f"Thank you {holder}! Your prosnobd Affiliate application (Ref: {app_ref_id}) is pending Admin review (24–48 hours)."
                )
                conn.commit()
                sb_saved = sync_affiliate_application(
                    app_ref_id, ref_code, full_name, mobile, email, district,
                    channels, channel_url, targets, payout_method, payout_account_type, holder, payout_mobile
                )
                self._send_json(201, {
                    "ok": True,
                    "ref_code": ref_code,
                    "application_ref_id": app_ref_id,
                    "status": "pending",
                    "supabase_saved": sb_saved,
                    "message": f"Affiliate application submitted! Reference ID: {app_ref_id}. Pending Admin review (24–48 hours).",
                }, extra_headers)
                return

            # 12B. Dedicated Affiliate Login Panel (/api/affiliate/login) with Status Handling (Approved / Pending / Rejected / Suspended)
            if path == "/api/affiliate/login":
                client_ip = self.client_address[0]
                rl_key = f"aff_login:{client_ip}"
                allowed, retry_after = RATE_LIMITER.check(rl_key, max_attempts=10, window_seconds=900)
                if not allowed:
                    self._send_json(429, {"error": f"Too many login attempts. Retry in {retry_after} seconds."}, {"Retry-After": str(retry_after)})
                    return

                raw_id = (body.get("identifier") or "").strip()
                password = body.get("password") or ""
                remember = bool(body.get("remember_me", True))
                kind, norm_id = detect_and_normalize_identifier(raw_id)
                u = None
                if kind == "email":
                    u = dict_from_row(conn.execute("SELECT * FROM users WHERE LOWER(email) = ?", (norm_id,)).fetchone())
                elif kind == "mobile":
                    u = dict_from_row(conn.execute("SELECT * FROM users WHERE mobile = ?", (norm_id,)).fetchone())

                if not u or not u.get("is_active", 1) or not verify_password(password, u["password_hash"]):
                    RATE_LIMITER.record_failure(rl_key, window_seconds=900)
                    self._send_json(401, {"error": "Invalid email/mobile number or password."})
                    return

                RATE_LIMITER.clear(rl_key)
                aff = dict_from_row(conn.execute("SELECT * FROM affiliates WHERE user_id = ?", (u["id"],)).fetchone())
                if not aff:
                    self._send_json(403, {
                        "ok": False,
                        "affiliate_status": "not_applied",
                        "error": "No Affiliate application found for this account. Please register as an Affiliate first.",
                    })
                    return

                if aff["status"] == "pending":
                    self._send_json(200, {
                        "ok": False,
                        "affiliate_status": "pending",
                        "application_ref_id": aff.get("application_ref_id") or f"AFF-{aff['id']:06d}",
                        "ref_code": aff["ref_code"],
                        "message": "Your affiliate application is under review. You will be notified via Email/SMS once approved.",
                    })
                    return

                if aff["status"] in ("rejected", "suspended"):
                    st_lbl = aff["status"].capitalize()
                    self._send_json(200, {
                        "ok": False,
                        "affiliate_status": aff["status"],
                        "application_ref_id": aff.get("application_ref_id") or f"AFF-{aff['id']:06d}",
                        "message": f"Your affiliate account status is currently {st_lbl}. Please contact support@prosnobd.com for assistance.",
                    })
                    return

                # Approved Affiliate -> create session and redirect straight to /affiliate/dashboard
                now = now_utc_iso()
                device_fp = self._get_device_fp() or body.get("device_fp") or generate_token(12)
                device_label = (body.get("device_label") or self.headers.get("User-Agent", "Affiliate Browser"))[:120]
                sess_tok = generate_token(32)
                conn.execute("""
                    INSERT INTO sessions (token, user_id, device_fp, device_label, ip_address, is_active, created_at, last_seen_at)
                    VALUES (?, ?, ?, ?, ?, 1, ?, ?)
                """, (sess_tok, u["id"], device_fp, device_label, client_ip, now, now))
                conn.commit()
                max_age = 2592000 if remember else 43200
                sec_flag = "; Secure" if self.headers.get("X-Forwarded-Proto") == "https" else ""
                self._send_json(200, {
                    "ok": True,
                    "affiliate_status": "approved",
                    "redirect": "/affiliate/dashboard",
                    "token": sess_tok,
                    "role": u["role"],
                    "full_name": u["full_name"],
                    "ref_code": aff["ref_code"],
                }, {"Set-Cookie": f"prosnobd_session={sess_tok}; Path=/; Max-Age={max_age}; HttpOnly; SameSite=Lax{sec_flag}"})
                return

            if path == "/api/affiliate/coupon":
                if not user:
                    self._send_json(401, {"error": "Login required."})
                    return
                aff = dict_from_row(conn.execute("SELECT * FROM affiliates WHERE user_id = ? AND status = 'approved'", (user["id"],)).fetchone())
                if not aff:
                    self._send_json(403, {"error": "Approved affiliate account required."})
                    return
                code = re.sub(r"[^A-Z0-9]", "", (body.get("coupon_code") or "").upper())[:16]
                if len(code) < 4:
                    self._send_json(400, {"error": "Coupon code must be 4–16 letters/numbers."})
                    return
                dup = conn.execute("SELECT id FROM affiliates WHERE UPPER(coupon_code) = ? AND id != ?", (code, aff["id"])).fetchone()
                if dup:
                    self._send_json(409, {"error": "Coupon code already taken."})
                    return
                conn.execute("UPDATE affiliates SET coupon_code = ? WHERE id = ?", (code, aff["id"]))
                conn.commit()
                self._send_json(200, {"ok": True, "coupon_code": code})
                return

            if path == "/api/affiliate/payout":
                if not user:
                    self._send_json(401, {"error": "Login required."})
                    return
                aff = dict_from_row(conn.execute("SELECT * FROM affiliates WHERE user_id = ? AND status = 'approved'", (user["id"],)).fetchone())
                if not aff:
                    self._send_json(403, {"error": "Approved affiliate account required."})
                    return
                mature_eligible_commissions(conn)
                settings = get_settings(conn)
                min_payout = float(settings.get("affiliate_min_payout", "500"))
                matured = conn.execute("SELECT COALESCE(SUM(commission_amount), 0) FROM affiliate_commissions WHERE affiliate_id = ? AND status = 'matured'", (aff["id"],)).fetchone()[0]
                used = conn.execute("SELECT COALESCE(SUM(amount), 0) FROM affiliate_payouts WHERE affiliate_id = ? AND status IN ('pending','paid')", (aff["id"],)).fetchone()[0]
                avail = round(matured - used, 2)
                req_amt = round(float(body.get("amount") or avail), 2)
                if req_amt < min_payout:
                    self._send_json(400, {"error": f"Minimum payout threshold is BDT {int(min_payout)}. Your available matured balance (BDT {avail:.2f}) rolls over until eligible."})
                    return
                if req_amt > avail:
                    self._send_json(400, {"error": f"Requested amount exceeds available matured balance (BDT {avail:.2f})."})
                    return
                conn.execute("""
                    INSERT INTO affiliate_payouts (affiliate_id, amount, payout_method, payout_mobile, status, requested_at)
                    VALUES (?, ?, ?, ?, 'pending', ?)
                """, (aff["id"], req_amt, aff["payout_method"], aff["payout_mobile"], now_utc_iso()))
                conn.commit()
                sb_saved = sync_affiliate_payout_inquiry(
                    aff["ref_code"], aff["payout_holder_name"], aff["payout_method"],
                    aff.get("payout_account_type") or "Personal", aff["payout_mobile"], req_amt
                )
                self._send_json(201, {"ok": True, "supabase_saved": sb_saved, "message": f"Payout request of BDT {req_amt:.2f} via {aff['payout_method']} ({aff['payout_mobile']}) submitted!"})
                return

            # 12C. Public Website Contact & Support Inquiry Form (/api/inquiries -> saved in SQLite + live Supabase!)
            if path == "/api/inquiries":
                full_name = sanitize_text(body.get("full_name") or (user["full_name"] if user else ""), 80)
                raw_mobile = (body.get("mobile") or (user["mobile"] if user else "") or "").strip()
                mobile = normalize_bd_phone(raw_mobile) or sanitize_text(raw_mobile, 24)
                raw_email = (body.get("email") or (user["email"] if user else "") or "").strip()
                email = normalize_email(raw_email) or ""
                category = sanitize_text(body.get("category") or "General Inquiry", 60)
                subject = sanitize_text(body.get("subject"), 140)
                message = sanitize_text(body.get("message"), 1500)
                page_url = sanitize_text(body.get("page_url") or "/contact", 160)

                if len(full_name) < 2:
                    self._send_json(400, {"error": "Please enter your Full Name (at least 2 characters)."})
                    return
                if not (mobile or email):
                    self._send_json(400, {"error": "Please provide your Mobile Number or Email Address so we can reply."})
                    return
                if len(subject) < 2:
                    self._send_json(400, {"error": "Please enter a Subject for your inquiry."})
                    return
                if len(message) < 5:
                    self._send_json(400, {"error": "Please enter your inquiry message (at least 5 characters)."})
                    return

                sb_saved = sync_contact_inquiry(full_name, mobile, email, category, subject, message, page_url)
                cur = conn.execute("""
                    INSERT INTO contact_inquiries (full_name, mobile, email, category, subject, message, page_url, status, supabase_synced, created_at)
                    VALUES (?, ?, ?, ?, ?, ?, ?, 'new', ?, ?)
                """, (full_name, mobile, email, category, subject, message, page_url, 1 if sb_saved else 0, now_utc_iso()))
                conn.commit()
                self._send_json(201, {
                    "ok": True,
                    "inquiry_id": cur.lastrowid,
                    "supabase_saved": sb_saved,
                    "message": "Thank you! Your inquiry has been received and saved. Our team will contact you shortly.",
                })
                return

            # 13. Admin / Editor POST endpoints
            if path.startswith("/api/admin/"):
                if not user or user["role"] not in ("admin", "editor"):
                    self._send_json(403, {"error": "Admin or Editor access required."})
                    return
                self._handle_admin_post(conn, user, path, body)
                return

            self._send_json(404, {"error": "POST API route not found"})
        finally:
            conn.close()

    # ---------- PUT API ----------
    def _handle_api_put(self, path: str, body: dict):
        conn = get_conn()
        try:
            user, _ = self._get_current_user(conn)
            if not user or user["role"] not in ("admin", "editor"):
                self._send_json(403, {"error": "Admin or Editor access required."})
                return
            self._handle_admin_put(conn, user, path, body)
        finally:
            conn.close()

    # ---------- DELETE API ----------
    def _handle_api_delete(self, path: str):
        conn = get_conn()
        try:
            user, _ = self._get_current_user(conn)
            if not user or user["role"] not in ("admin", "editor"):
                self._send_json(403, {"error": "Admin or Editor access required."})
                return

            # Editor & Admin: Delete content (Documents / Question Papers)
            if path.startswith("/api/admin/documents/"):
                doc_id = int(path.split("/")[4])
                doc = conn.execute("SELECT id, title FROM documents WHERE id = ?", (doc_id,)).fetchone()
                if not doc:
                    self._send_json(404, {"error": "Document not found."})
                    return
                conn.execute("DELETE FROM documents WHERE id = ?", (doc_id,))
                conn.commit()
                self._send_json(200, {"ok": True, "message": f"Deleted '{doc['title']}'."})
                return

            # Editor & Admin: Delete Mock Test
            if path.startswith("/api/admin/mock-tests/"):
                mt_id = int(path.split("/")[4])
                mt = conn.execute("SELECT id, title FROM mock_tests WHERE id = ?", (mt_id,)).fetchone()
                if not mt:
                    self._send_json(404, {"error": "Mock test not found."})
                    return
                conn.execute("DELETE FROM mock_attempts WHERE mock_test_id = ?", (mt_id,))
                conn.execute("DELETE FROM wrong_answers WHERE mock_test_id = ?", (mt_id,))
                conn.execute("DELETE FROM mock_tests WHERE id = ?", (mt_id,))
                conn.commit()
                self._send_json(200, {"ok": True, "message": f"Deleted mock test '{mt['title']}'."})
                return

            # Main Admin ONLY: Remove an Editor account (NEVER allows deleting Main Admin!)
            if path.startswith("/api/admin/editors/"):
                if not self._require_admin_only(user):
                    return
                target_id = int(path.split("/")[4])
                target = dict_from_row(conn.execute("SELECT id, full_name, role FROM users WHERE id = ?", (target_id,)).fetchone())
                if not target:
                    self._send_json(404, {"error": "Editor account not found."})
                    return
                if target["role"] == "admin":
                    self._send_json(403, {"error": "Main Admin account is protected and cannot be modified or removed."})
                    return
                if target["role"] != "editor":
                    self._send_json(400, {"error": "Only Editor accounts can be removed here."})
                    return
                conn.execute("UPDATE sessions SET is_active = 0 WHERE user_id = ?", (target_id,))
                conn.execute("DELETE FROM users WHERE id = ? AND role = 'editor'", (target_id,))
                conn.commit()
                self._send_json(200, {"ok": True, "message": f"Editor '{target['full_name']}' removed and sessions terminated."})
                return

            # Main Admin ONLY: Remove a Mock Test Package row
            if path.startswith("/api/admin/mock-packages/"):
                if not self._require_admin_only(user):
                    return
                pkg_id = int(path.split("/")[4])
                pkg = conn.execute("SELECT id, name FROM mock_packages WHERE id = ?", (pkg_id,)).fetchone()
                if not pkg:
                    self._send_json(404, {"error": "Mock package not found."})
                    return
                conn.execute("DELETE FROM mock_packages WHERE id = ?", (pkg_id,))
                conn.commit()
                self._send_json(200, {"ok": True, "message": f"Removed Mock Test Package '{pkg['name']}'."})
                return

            # Admin & Editor: Delete a Course Video Lesson
            m_cv = re.match(r"^/api/admin/courses/(\d+)/videos/(\d+)$", path)
            if m_cv:
                cid, lid = int(m_cv.group(1)), int(m_cv.group(2))
                c_row = dict_from_row(conn.execute("SELECT id, title, syllabus_json FROM courses WHERE id = ?", (cid,)).fetchone())
                if not c_row:
                    self._send_json(404, {"error": "Course not found."})
                    return
                syl = json.loads(c_row["syllabus_json"] or "[]")
                new_syl = [m for m in syl if int(m.get("id", 0)) != lid]
                if len(new_syl) == len(syl):
                    self._send_json(404, {"error": "Video lesson not found."})
                    return
                conn.execute("UPDATE courses SET syllabus_json = ?, video_count = ? WHERE id = ?",
                             (json.dumps(new_syl, ensure_ascii=False), len(new_syl), cid))
                conn.commit()
                self._send_json(200, {"ok": True, "syllabus": new_syl, "message": "Course video lesson deleted."})
                return

            # Admin & Editor: Delete Student Success Story
            if path.startswith("/api/admin/success-stories/"):
                sid = int(path.split("/")[4])
                st_row = conn.execute("SELECT id, student_name FROM success_stories WHERE id = ?", (sid,)).fetchone()
                if not st_row:
                    self._send_json(404, {"error": "Success story not found."})
                    return
                conn.execute("DELETE FROM success_stories WHERE id = ?", (sid,))
                conn.commit()
                self._send_json(200, {"ok": True, "message": f"Deleted story for '{st_row['student_name']}'."})
                return

            self._send_json(404, {"error": "DELETE route not found"})
        finally:
            conn.close()

    # ---------- Admin / Editor Handlers ----------
    def _require_admin_only(self, user: dict) -> bool:
        if user["role"] != "admin":
            self._send_json(403, {"error": "Restricted: Only the Main Admin can access core processing, settings, staff accounts, or database info."})
            return False
        return True

    def _handle_admin_get(self, conn, user: dict, path: str):
        if path == "/api/admin/overview":
            total_docs = conn.execute("SELECT COUNT(*) FROM documents").fetchone()[0]
            total_mocks = conn.execute("SELECT COUNT(*) FROM mock_tests").fetchone()[0]
            total_courses = conn.execute("SELECT COUNT(*) FROM courses").fetchone()[0]

            # Strict Data Isolation: Editors NEVER receive financial records, user DB tables, or database backup info!
            if user["role"] != "admin":
                self._send_json(200, {
                    "role": user["role"],
                    "metrics": {
                        "total_documents": total_docs,
                        "total_mock_tests": total_mocks,
                        "total_courses": total_courses,
                    },
                    "homepage_rotation": get_homepage_data(conn),
                })
                return

            today_prefix = datetime.now(timezone.utc).strftime("%Y-%m-%d")
            daily_rev = conn.execute("SELECT COALESCE(SUM(net_amount), 0) FROM payments WHERE status = 'paid' AND created_at LIKE ?", (f"{today_prefix}%",)).fetchone()[0]
            total_rev = conn.execute("SELECT COALESCE(SUM(net_amount), 0) FROM payments WHERE status = 'paid'").fetchone()[0]
            active_subs = conn.execute("SELECT COUNT(*) FROM subscriptions WHERE status = 'active' AND expires_at > ?", (now_utc_iso(),)).fetchone()[0]
            pending_dev = conn.execute("SELECT COUNT(*) FROM device_change_requests WHERE status = 'pending'").fetchone()[0]
            pending_aff = conn.execute("SELECT COUNT(*) FROM affiliates WHERE status = 'pending'").fetchone()[0]
            pending_ref = conn.execute("SELECT COUNT(*) FROM refund_requests WHERE status = 'pending'").fetchone()[0]
            total_users = conn.execute("SELECT COUNT(*) FROM users").fetchone()[0]
            total_editors = conn.execute("SELECT COUNT(*) FROM users WHERE role = 'editor'").fetchone()[0]
            backups = dicts_from_rows(conn.execute("SELECT * FROM backups ORDER BY id DESC LIMIT 10").fetchall())
            recent_payments = dicts_from_rows(conn.execute("""
                SELECT p.*, u.full_name, u.mobile FROM payments p JOIN users u ON u.id = p.user_id
                ORDER BY p.id DESC LIMIT 15
            """).fetchall())
            self._send_json(200, {
                "role": user["role"],
                "metrics": {
                    "daily_revenue": round(daily_rev, 2),
                    "total_revenue": round(total_rev, 2),
                    "active_subscriptions": active_subs,
                    "pending_device_requests": pending_dev,
                    "pending_affiliates": pending_aff,
                    "pending_refunds": pending_ref,
                    "total_users": total_users,
                    "total_editors": total_editors,
                    "total_documents": total_docs,
                    "total_mock_tests": total_mocks,
                    "total_courses": total_courses,
                },
                "backups": backups,
                "recent_payments": recent_payments,
                "homepage_rotation": get_homepage_data(conn),
            })
            return

        if path == "/api/admin/editors":
            if not self._require_admin_only(user):
                return
            editors = dicts_from_rows(conn.execute("""
                SELECT id, full_name, email, mobile, role, COALESCE(is_active, 1) AS is_active, created_at
                FROM users WHERE role = 'editor' ORDER BY id DESC
            """).fetchall())
            admins = dicts_from_rows(conn.execute("""
                SELECT id, full_name, email, mobile, role, created_at
                FROM users WHERE role = 'admin' ORDER BY id ASC
            """).fetchall())
            self._send_json(200, {"editors": editors, "main_admins": admins})
            return

        # Main Admin ONLY: Permanent Student Sign-Up Directory & Lifetime Subscription History (403 for Editors!)
        if path == "/api/admin/students":
            if not self._require_admin_only(user):
                return
            res = get_all_students_history_summary(conn)
            conn.commit()
            self._send_json(200, res)
            return

        m_sh = re.match(r"^/api/admin/students/(\d+)/history$", path)
        if m_sh:
            if not self._require_admin_only(user):
                return
            sid = int(m_sh.group(1))
            hist = get_single_student_full_history(conn, sid)
            conn.commit()
            if not hist:
                self._send_json(404, {"error": "Student record not found."})
                return
            self._send_json(200, hist)
            return

        if path == "/api/admin/documents":
            docs = sort_documents_by_latest_year(dicts_from_rows(conn.execute("SELECT * FROM documents ORDER BY CAST(year AS INTEGER) DESC, year DESC, id DESC").fetchall()))
            for d in docs:
                d["routed_url"] = build_document_deep_link(d)
            self._send_json(200, {"documents": docs})
            return

        if path == "/api/admin/mock-tests":
            mts = dicts_from_rows(conn.execute("SELECT * FROM mock_tests ORDER BY id DESC").fetchall())
            self._send_json(200, {"mock_tests": mts})
            return

        if path == "/api/admin/courses":
            crs = dicts_from_rows(conn.execute("SELECT * FROM courses ORDER BY display_order ASC, id ASC").fetchall())
            for c in crs:
                c["syllabus"] = json.loads(c.get("syllabus_json") or "[]")
                c["features"] = json.loads(c.get("features_json") or "[]")
            self._send_json(200, {"courses": crs})
            return

        if path == "/api/admin/homepage-rotation":
            self._send_json(200, get_admin_homepage_rotation_catalog(conn))
            return

        if path == "/api/admin/success-stories":
            rows = dicts_from_rows(conn.execute("SELECT * FROM success_stories ORDER BY display_order ASC, id ASC").fetchall())
            self._send_json(200, {"stories": rows})
            return

        if path == "/api/admin/mock-packages":
            if not self._require_admin_only(user):
                return
            pkgs = dicts_from_rows(conn.execute("SELECT * FROM mock_packages ORDER BY display_order ASC, id ASC").fetchall())
            settings = get_settings(conn)
            self._send_json(200, {
                "packages": pkgs,
                "top_message": settings.get("mock_modal_message", ""),
            })
            return

        if path == "/api/admin/settings":
            if not self._require_admin_only(user):
                return
            settings = get_settings(conn)
            cats = dicts_from_rows(conn.execute("SELECT * FROM categories ORDER BY group_key, name").fetchall())
            self._send_json(200, {"settings": settings, "categories": cats})
            return

        if path == "/api/admin/device-requests":
            if not self._require_admin_only(user):
                return
            reqs = dicts_from_rows(conn.execute("""
                SELECT r.*, u.full_name, u.email, u.mobile, u.device_changes_used
                FROM device_change_requests r JOIN users u ON u.id = r.user_id
                ORDER BY CASE r.status WHEN 'pending' THEN 0 ELSE 1 END, r.id DESC
            """).fetchall())
            logs = dicts_from_rows(conn.execute("""
                SELECT l.*, u.full_name, u.email FROM device_switch_logs l JOIN users u ON u.id = l.user_id
                ORDER BY l.id DESC LIMIT 30
            """).fetchall())
            self._send_json(200, {"requests": reqs, "switch_logs": logs})
            return

        if path == "/api/admin/refunds":
            if not self._require_admin_only(user):
                return
            refs = dicts_from_rows(conn.execute("""
                SELECT r.*, u.full_name, u.email, u.mobile, p.trx_id, p.item_title, p.net_amount, p.gateway, p.created_at AS paid_at
                FROM refund_requests r
                JOIN users u ON u.id = r.user_id
                JOIN payments p ON p.id = r.payment_id
                ORDER BY CASE r.status WHEN 'pending' THEN 0 ELSE 1 END, r.id DESC
            """).fetchall())
            self._send_json(200, {"refunds": refs})
            return

        if path == "/api/admin/affiliates":
            if not self._require_admin_only(user):
                return
            affs = dicts_from_rows(conn.execute("""
                SELECT a.*, u.full_name AS user_name,
                       (SELECT COUNT(*) FROM affiliate_commissions c WHERE c.affiliate_id = a.id AND c.status != 'reversed') AS conversions,
                       (SELECT COALESCE(SUM(commission_amount), 0) FROM affiliate_commissions c WHERE c.affiliate_id = a.id AND c.status = 'matured') AS matured_sum
                FROM affiliates a JOIN users u ON u.id = a.user_id
                ORDER BY CASE a.status WHEN 'pending' THEN 0 ELSE 1 END, a.id DESC
            """).fetchall())
            for a in affs:
                try:
                    a["channels"] = json.loads(a.get("channels_json") or "[]")
                except Exception:
                    a["channels"] = []
                try:
                    a["target_categories"] = json.loads(a.get("target_categories_json") or "[]")
                except Exception:
                    a["target_categories"] = []
            payouts = dicts_from_rows(conn.execute("""
                SELECT ap.*, a.payout_holder_name, a.ref_code
                FROM affiliate_payouts ap JOIN affiliates a ON a.id = ap.affiliate_id
                ORDER BY CASE ap.status WHEN 'pending' THEN 0 ELSE 1 END, ap.id DESC
            """).fetchall())
            self._send_json(200, {"affiliates": affs, "payouts": payouts})
            return

        if path == "/api/admin/ads":
            if not self._require_admin_only(user):
                return
            slots = dicts_from_rows(conn.execute("SELECT * FROM ad_slots ORDER BY slot_id").fetchall())
            settings = get_settings(conn)
            self._send_json(200, {
                "slots": slots,
                "global": {
                    "mode": settings.get("ad_global_mode", "default_brand"),
                    "image_url": settings.get("ad_global_image", "/static/images/prosnobd-ad-banner.png"),
                    "link_url": settings.get("ad_global_link", "/others/courses"),
                    "script_html": settings.get("ad_global_script", ""),
                }
            })
            return

        if path == "/api/admin/legal":
            if not self._require_admin_only(user):
                return
            pages = dicts_from_rows(conn.execute("SELECT * FROM legal_pages ORDER BY slug").fetchall())
            self._send_json(200, {"pages": pages})
            return

        if path == "/api/admin/notifications":
            if not self._require_admin_only(user):
                return
            notifs = dicts_from_rows(conn.execute("SELECT * FROM notifications ORDER BY id DESC LIMIT 50").fetchall())
            self._send_json(200, {"notifications": notifs})
            return

        if path == "/api/admin/backups":
            if not self._require_admin_only(user):
                return
            bks = dicts_from_rows(conn.execute("SELECT * FROM backups ORDER BY id DESC LIMIT 20").fetchall())
            self._send_json(200, {"backups": bks})
            return

        if path == "/api/admin/campus-slides":
            if not self._require_admin_only(user):
                return
            ov_rows = dicts_from_rows(conn.execute("SELECT * FROM campus_slides ORDER BY university_slug, slide_index").fetchall())
            self._send_json(200, {"overrides": ov_rows, "universities": ADMISSION_UNIVERSITIES})
            return

        if path == "/api/admin/supabase-status":
            if not self._require_admin_only(user):
                return
            self._send_json(200, check_supabase_connection())
            return

        if path == "/api/admin/inquiries":
            if not self._require_admin_only(user):
                return
            rows = dicts_from_rows(conn.execute("SELECT * FROM contact_inquiries ORDER BY id DESC LIMIT 150").fetchall())
            self._send_json(200, {"inquiries": rows})
            return

        self._send_json(404, {"error": "Admin GET route not found"})

    def _handle_admin_post(self, conn, user: dict, path: str, body: dict):
        now = now_utc_iso()

        # Main Admin ONLY: Add New Editor
        if path == "/api/admin/editors":
            if not self._require_admin_only(user):
                return
            full_name = sanitize_text(body.get("full_name"), 80)
            email = normalize_email(body.get("email"))
            mobile = normalize_bd_phone(body.get("mobile"))
            password = body.get("password") or ""
            if not (2 <= len(full_name) <= 80):
                self._send_json(400, {"error": "Editor full name must be 2–80 characters."})
                return
            if not email:
                self._send_json(400, {"error": "A valid email address is required for an Editor."})
                return
            if not mobile:
                self._send_json(400, {"error": "A valid Bangladeshi mobile number (013–019) is required."})
                return
            if len(password) < 8:
                self._send_json(400, {"error": "Editor password must be at least 8 characters."})
                return
            dup = conn.execute("SELECT id FROM users WHERE LOWER(email) = ? OR mobile = ?", (email, mobile)).fetchone()
            if dup:
                self._send_json(409, {"error": "An account with this email or mobile number already exists."})
                return
            cur = conn.execute("""
                INSERT INTO users (full_name, email, mobile, password_hash, role, district, academic_category, is_verified, is_active, created_at)
                VALUES (?, ?, ?, ?, 'editor', 'Bangladesh', 'Editorial', 1, 1, ?)
            """, (full_name, email, mobile, hash_password(password), now))
            conn.commit()
            self._send_json(201, {"ok": True, "editor_id": cur.lastrowid, "message": f"New Editor '{full_name}' added successfully!"})
            return

        # Main Admin ONLY: Suspend / Reactivate Editor (NEVER touches Main Admin!)
        if path.startswith("/api/admin/editors/") and path.endswith("/status"):
            if not self._require_admin_only(user):
                return
            target_id = int(path.split("/")[4])
            active = 1 if body.get("is_active", True) else 0
            target = dict_from_row(conn.execute("SELECT id, full_name, role FROM users WHERE id = ?", (target_id,)).fetchone())
            if not target:
                self._send_json(404, {"error": "Editor not found."})
                return
            if target["role"] == "admin":
                self._send_json(403, {"error": "Main Admin account is protected and cannot be modified or suspended."})
                return
            if target["role"] != "editor":
                self._send_json(400, {"error": "Target account is not an Editor."})
                return
            conn.execute("UPDATE users SET is_active = ? WHERE id = ? AND role = 'editor'", (active, target_id))
            if not active:
                conn.execute("UPDATE sessions SET is_active = 0 WHERE user_id = ?", (target_id,))
            conn.commit()
            self._send_json(200, {"ok": True, "message": f"Editor '{target['full_name']}' {'reactivated' if active else 'suspended (sessions logged out)'}."})
            return

        # Upload/Create or Replace Document (PDF stored ONLY in data/protected_pdfs/) — Sanitized + Magic-Byte & Size Validated
        if path == "/api/admin/documents":
            doc_id = body.get("id")
            title = sanitize_text(body.get("title"), 160)
            subtitle = sanitize_text(body.get("subtitle"), 220)
            cat_slug = sanitize_text(body.get("category_slug") or "bcs", 40).lower()
            sub_cat = sanitize_text(body.get("sub_category"), 120).lower()
            subject = sanitize_text(body.get("subject"), 120).lower()
            paper_section = sanitize_text(body.get("paper_section"), 40).lower()
            board = sanitize_text(body.get("board") or "All Boards", 50)
            year = sanitize_text(body.get("year") or "2026", 12)
            institution = sanitize_text(body.get("institution") or board or "prosnobd Editorial", 100)
            raw_price = max(0.0, float(body.get("price") or 0))
            is_paid = 1 if (body.get("is_paid", True) or raw_price > 0) else 0
            price = raw_price if is_paid else 0.0
            is_rot = 1 if body.get("is_daily_rotation_item") else 0

            # Optional real PDF upload (base64 data) with strict %PDF- header + 25 MB size validation
            pdf_filename = (body.get("pdf_filename") or "bcs-46-preli.pdf").strip()
            if body.get("pdf_base64"):
                raw_b64 = body["pdf_base64"].split(",")[-1]
                try:
                    pdf_bytes = base64.b64decode(raw_b64)
                except Exception:
                    self._send_json(400, {"error": "Invalid PDF upload encoding."})
                    return
                if len(pdf_bytes) > 25 * 1024 * 1024:
                    self._send_json(400, {"error": "PDF file exceeds the 25 MB upload limit."})
                    return
                if not pdf_bytes.startswith(b"%PDF-"):
                    self._send_json(400, {"error": "Security check failed: Uploaded file is not a valid PDF document (invalid PDF header/MIME)."})
                    return
                pdf_filename = sanitize_filename(body.get("pdf_upload_name") or "document.pdf", (".pdf",))
                with open(os.path.join(PROTECTED_PDF_DIR, pdf_filename), "wb") as f:
                    f.write(pdf_bytes)
                # Mirror validated PDF directly to private Supabase Storage bucket "protected-pdfs" when configured
                if is_supabase_storage_configured():
                    upload_protected_pdf(pdf_filename, pdf_bytes)

            # Optional photocard image upload (base64 PNG/JPG/WebP) with magic-byte + 5 MB validation
            default_card_map = {
                "scholarship": "/static/images/cards/sch-class5.png" if sub_cat == "class-5" else "/static/images/cards/sch-class8.png",
                "ssc-test-paper": "/static/images/cards/tp-ssc-sci.png",
                "hsc-test-paper": "/static/images/cards/tp-hsc-sci.png",
                "university-admission": "/static/images/cards/adm-du.png",
                "bank-job": "/static/images/cards/bank-bb.png",
                "teacher": "/static/images/cards/teacher-primary.png",
            }
            photocard = (body.get("photocard_image") or default_card_map.get(cat_slug, "/static/images/cards/bcs-46.png")).strip()
            if body.get("image_base64"):
                raw_b64 = body["image_base64"].split(",")[-1]
                try:
                    img_bytes = base64.b64decode(raw_b64)
                except Exception:
                    self._send_json(400, {"error": "Invalid image upload encoding."})
                    return
                if len(img_bytes) > 5 * 1024 * 1024:
                    self._send_json(400, {"error": "Photocard image exceeds the 5 MB limit."})
                    return
                is_valid_img = (
                    img_bytes.startswith(b"\x89PNG\r\n\x1a\n")
                    or img_bytes.startswith(b"\xff\xd8\xff")
                    or (img_bytes.startswith(b"RIFF") and img_bytes[8:12] == b"WEBP")
                )
                if not is_valid_img:
                    self._send_json(400, {"error": "Security check failed: Photocard must be a valid PNG, JPG, or WebP image."})
                    return
                img_name = sanitize_filename(body.get("image_upload_name") or "photocard.png", (".png", ".jpg", ".jpeg", ".webp"))
                with open(os.path.join(UPLOAD_DIR, img_name), "wb") as f:
                    f.write(img_bytes)
                photocard = f"/uploads/{img_name}"

            if doc_id:
                existing = dict_from_row(conn.execute("SELECT slug FROM documents WHERE id = ?", (int(doc_id),)).fetchone())
                if not existing:
                    self._send_json(404, {"error": "Document not found."})
                    return
                conn.execute("""
                    UPDATE documents SET title=?, subtitle=?, category_slug=?, sub_category=?, subject=?, paper_section=?, board=?, year=?,
                           institution=?, pdf_filename=?, photocard_image=?, is_paid=?, price=?,
                           is_daily_rotation_item=?
                    WHERE id=?
                """, (title, subtitle, cat_slug, sub_cat, subject, paper_section, board, year, institution, pdf_filename, photocard, is_paid, price, is_rot, int(doc_id)))
                conn.commit()
                routed = build_document_deep_link({
                    "slug": existing["slug"], "category_slug": cat_slug, "sub_category": sub_cat,
                    "subject": subject, "paper_section": paper_section, "year": year,
                })
                self._send_json(200, {"ok": True, "routed_url": routed, "message": f"Protected PDF updated & routed to {routed}"})
                return
            else:
                if not title:
                    self._send_json(400, {"error": "Title is required."})
                    return
                slug = re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-")[:45] or f"doc-{int(time.time())}"
                slug = f"{slug}-{int(time.time()) % 10000}"
                conn.execute("""
                    INSERT INTO documents (slug, category_slug, sub_category, subject, paper_section, board, title, subtitle, year, institution,
                                           pdf_filename, photocard_image, is_paid, price, is_daily_rotation_item, created_at)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, (slug, cat_slug, sub_cat, subject, paper_section, board, title, subtitle, year, institution, pdf_filename, photocard, is_paid, price, is_rot, now))
                conn.commit()
                routed = build_document_deep_link({
                    "slug": slug, "category_slug": cat_slug, "sub_category": sub_cat,
                    "subject": subject, "paper_section": paper_section, "year": year,
                })
                self._send_json(201, {"ok": True, "slug": slug, "routed_url": routed, "message": f"Published & routed to {routed}"})
                return

        # Pin / Unpin Daily Rotation Card
        if path == "/api/admin/rotation/pin":
            doc_id = int(body.get("document_id") or 0)
            pin = 1 if body.get("pin", True) else 0
            doc = conn.execute("SELECT category_slug, sub_category FROM documents WHERE id = ?", (doc_id,)).fetchone()
            if not doc:
                self._send_json(404, {"error": "Document not found"})
                return
            # Clear other pins in same rotation bucket
            conn.execute("UPDATE documents SET is_pinned = 0 WHERE category_slug = ? AND sub_category = ? AND is_daily_rotation_item = 1",
                         (doc["category_slug"], doc["sub_category"]))
            if pin:
                conn.execute("UPDATE documents SET is_pinned = 1 WHERE id = ?", (doc_id,))
            conn.commit()
            self._send_json(200, {"ok": True, "message": "Daily rotation card pinned!" if pin else "Returned to automatic 12:00 AM BST daily rotation."})
            return

        # Admin & Editor: Manage Homepage 2x2 Daily Rotation Slots (Pin Subject/Page + Custom Photocard/Title)
        if path == "/api/admin/homepage-rotation":
            slot_key = sanitize_text(body.get("slot_key"), 120)
            if not slot_key:
                self._send_json(400, {"error": "slot_key is required."})
                return
            item_key = sanitize_text(body.get("item_key") or "", 120)
            pinned_item_key = sanitize_text(body.get("pinned_item_key") or "", 120)
            custom_title = sanitize_text(body.get("custom_title") or "", 160)
            custom_image_url = (body.get("custom_image_url") or "").strip()

            if body.get("image_base64"):
                raw_b64 = body["image_base64"].split(",")[-1]
                img_name = sanitize_filename(body.get("image_upload_name") or "home-photocard.png", (".png", ".jpg", ".jpeg", ".webp"))
                with open(os.path.join(UPLOAD_DIR, img_name), "wb") as f:
                    f.write(base64.b64decode(raw_b64))
                custom_image_url = f"/uploads/{img_name}"

            # If item_key is explicitly supplied with custom title/image, save per-item override; always update slot pin
            if item_key and (custom_title or custom_image_url):
                ikey = f"item:{slot_key}:{item_key}"
                conn.execute("""
                    INSERT INTO homepage_card_overrides (override_key, pinned_item_key, custom_title, custom_image_url, updated_at)
                    VALUES (?, '', ?, ?, ?)
                    ON CONFLICT(override_key) DO UPDATE SET
                        custom_title=excluded.custom_title, custom_image_url=excluded.custom_image_url, updated_at=excluded.updated_at
                """, (ikey, custom_title, custom_image_url, now))
                conn.execute("""
                    INSERT INTO homepage_card_overrides (override_key, pinned_item_key, custom_title, custom_image_url, updated_at)
                    VALUES (?, ?, '', '', ?)
                    ON CONFLICT(override_key) DO UPDATE SET
                        pinned_item_key=excluded.pinned_item_key, updated_at=excluded.updated_at
                """, (slot_key, pinned_item_key, now))
            else:
                conn.execute("""
                    INSERT INTO homepage_card_overrides (override_key, pinned_item_key, custom_title, custom_image_url, updated_at)
                    VALUES (?, ?, ?, ?, ?)
                    ON CONFLICT(override_key) DO UPDATE SET
                        pinned_item_key=excluded.pinned_item_key,
                        custom_title=excluded.custom_title,
                        custom_image_url=excluded.custom_image_url,
                        updated_at=excluded.updated_at
                """, (slot_key, pinned_item_key, custom_title, custom_image_url, now))
            conn.commit()
            msg = f"Pinned '{pinned_item_key}' to {slot_key}!" if pinned_item_key else f"Saved {slot_key} (Auto 12:00 AM BST daily rotation active)."
            self._send_json(200, {"ok": True, "custom_image_url": custom_image_url, "message": msg})
            return

        # Admin & Editor: Create or Edit Homepage Student Success Story
        if path == "/api/admin/success-stories":
            sid = body.get("id")
            student_name = sanitize_text(body.get("student_name"), 90)
            institution = sanitize_text(body.get("institution"), 120)
            achievement_quote = sanitize_text(body.get("achievement_quote") or "", 360)
            badge = sanitize_text(body.get("badge") or "High Achiever", 50)
            video_url = (body.get("video_url") or "").strip()[:300]
            display_order = int(body.get("display_order") or 0)
            is_active = 1 if body.get("is_active", True) else 0
            if not (student_name and institution):
                self._send_json(400, {"error": "Student name and institution/achievement are required."})
                return

            thumb_url = (body.get("thumbnail_url") or "").strip()
            if body.get("image_base64"):
                raw_b64 = body["image_base64"].split(",")[-1]
                img_name = sanitize_filename(body.get("image_upload_name") or "story-thumb.png", (".png", ".jpg", ".jpeg", ".webp"))
                with open(os.path.join(UPLOAD_DIR, img_name), "wb") as f:
                    f.write(base64.b64decode(raw_b64))
                thumb_url = f"/uploads/{img_name}"

            if sid:
                existing = conn.execute("SELECT thumbnail_url FROM success_stories WHERE id = ?", (int(sid),)).fetchone()
                if not existing:
                    self._send_json(404, {"error": "Story not found."})
                    return
                final_thumb = thumb_url or existing["thumbnail_url"] or f"/api/story-poster/{int(sid)}"
                conn.execute("""
                    UPDATE success_stories
                    SET student_name=?, institution=?, achievement_quote=?, badge=?, thumbnail_url=?, video_url=?, display_order=?, is_active=?
                    WHERE id=?
                """, (student_name, institution, achievement_quote, badge, final_thumb, video_url, display_order, is_active, int(sid)))
                conn.commit()
                self._send_json(200, {"ok": True, "message": f"Updated story for '{student_name}'!"})
                return
            else:
                cur = conn.execute("""
                    INSERT INTO success_stories (student_name, institution, achievement_quote, badge, thumbnail_url, video_url, display_order, is_active, created_at)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, (student_name, institution, achievement_quote, badge, thumb_url, video_url, display_order, is_active, now))
                new_id = cur.lastrowid
                if not thumb_url:
                    conn.execute("UPDATE success_stories SET thumbnail_url = ? WHERE id = ?", (f"/api/story-poster/{new_id}", new_id))
                conn.commit()
                self._send_json(201, {"ok": True, "id": new_id, "message": f"Added student success story for '{student_name}'!"})
                return

        # Admin & Editor: Update any of the 10 Editable Courses (Course 1 - Course 10)
        if path == "/api/admin/courses":
            cid = body.get("id")
            if not cid:
                self._send_json(400, {"error": "Course ID is required."})
                return
            title = sanitize_text(body.get("title"), 120)
            subtitle = sanitize_text(body.get("subtitle"), 240)
            badge = sanitize_text(body.get("badge") or "Online Batch", 50)
            instructor = sanitize_text(body.get("instructor") or "prosnobd Instructor", 80)
            instructor_role = sanitize_text(body.get("instructor_role") or "Senior Instructor", 80)
            instructor_org = sanitize_text(body.get("instructor_org") or "prosnobd Academy", 80)
            price = float(body.get("price") or 0)
            duration = sanitize_text(body.get("duration") or "8 Weeks", 60)
            description = sanitize_text(body.get("description") or subtitle, 800)
            features = body.get("features")
            features_json = json.dumps([sanitize_text(x, 120) for x in features if str(x).strip()], ensure_ascii=False) if isinstance(features, list) else None

            cur_row = dict_from_row(conn.execute("SELECT * FROM courses WHERE id = ?", (int(cid),)).fetchone())
            if not cur_row:
                self._send_json(404, {"error": "Course not found."})
                return
            img_url = (body.get("photocard_image") or cur_row["photocard_image"]).strip()
            if body.get("image_base64"):
                raw_b64 = body["image_base64"].split(",")[-1]
                img_name = sanitize_filename(body.get("image_upload_name") or "course-thumb.png", (".png", ".jpg", ".jpeg", ".webp"))
                with open(os.path.join(UPLOAD_DIR, img_name), "wb") as f:
                    f.write(base64.b64decode(raw_b64))
                img_url = f"/uploads/{img_name}"

            conn.execute("""
                UPDATE courses
                SET title=?, subtitle=?, badge=?, instructor=?, instructor_role=?, instructor_org=?,
                    price=?, duration=?, description=?, photocard_image=?,
                    features_json=COALESCE(?, features_json)
                WHERE id=?
            """, (title or cur_row["title"], subtitle, badge, instructor, instructor_role, instructor_org,
                  price, duration, description, img_url, features_json, int(cid)))
            conn.commit()
            self._send_json(200, {"ok": True, "message": f"Updated course '{title or cur_row['title']}'!"})
            return

        # Admin & Editor: Post / Edit Private Course Video Lesson (Upload MP4/WebM/MOV OR Private Embed URL)
        m_cvp = re.match(r"^/api/admin/courses/(\d+)/videos$", path)
        if m_cvp:
            cid = int(m_cvp.group(1))
            c_row = dict_from_row(conn.execute("SELECT id, slug, title, syllabus_json FROM courses WHERE id = ?", (cid,)).fetchone())
            if not c_row:
                self._send_json(404, {"error": "Course not found."})
                return
            lesson_id = body.get("lesson_id")
            l_title = sanitize_text(body.get("title"), 160)
            l_dur = sanitize_text(body.get("duration") or "15 min", 40)
            l_desc = sanitize_text(body.get("description") or "", 400)
            src_type = (body.get("source_type") or "embed").strip().lower()
            is_preview = bool(body.get("is_preview", False))
            if not l_title:
                self._send_json(400, {"error": "Video lesson title is required."})
                return

            syl = json.loads(c_row["syllabus_json"] or "[]")
            existing_lesson = next((m for m in syl if str(m.get("id")) == str(lesson_id)), None) if lesson_id else None

            video_file = (existing_lesson.get("video_file") if existing_lesson else "") or ""
            video_url = (body.get("video_url") or "").strip()[:400]

            if src_type == "upload":
                if body.get("video_base64"):
                    raw_b64 = body["video_base64"].split(",")[-1]
                    try:
                        vid_bytes = base64.b64decode(raw_b64)
                    except Exception:
                        self._send_json(400, {"error": "Invalid video upload encoding."})
                        return
                    if len(vid_bytes) > 80 * 1024 * 1024:
                        self._send_json(400, {"error": "Video file exceeds the 80 MB upload limit."})
                        return
                    is_mp4_mov = len(vid_bytes) >= 12 and vid_bytes[4:8] == b"ftyp"
                    is_webm = vid_bytes.startswith(b"\x1a\x45\xdf\xa3")
                    if not (is_mp4_mov or is_webm):
                        self._send_json(400, {"error": "Security check failed: Upload a valid MP4, MOV, or WebM video file."})
                        return
                    os.makedirs(PROTECTED_VIDEO_DIR, exist_ok=True)
                    video_file = sanitize_filename(body.get("video_upload_name") or "lesson.mp4", (".mp4", ".webm", ".mov"))
                    with open(os.path.join(PROTECTED_VIDEO_DIR, video_file), "wb") as f:
                        f.write(vid_bytes)
                elif not video_file:
                    self._send_json(400, {"error": "Please select an MP4, WebM, or MOV video file to upload."})
                    return
                video_url = ""
            else:
                src_type = "embed"
                if not video_url:
                    self._send_json(400, {"error": "Please provide a private video embed URL (YouTube / Vimeo / Google Drive / Stream)."})
                    return
                video_url = normalize_video_embed_url(video_url)

            if existing_lesson:
                existing_lesson.update({
                    "title": l_title,
                    "duration": l_dur,
                    "description": l_desc,
                    "source_type": src_type,
                    "video_url": video_url,
                    "video_file": video_file,
                    "is_preview": is_preview,
                })
                saved_lesson = existing_lesson
                status_code = 200
                msg = f"Updated video lesson '{l_title}'!"
            else:
                next_id = max([int(m.get("id", 0)) for m in syl] + [0]) + 1
                saved_lesson = {
                    "id": next_id,
                    "title": l_title,
                    "duration": l_dur,
                    "description": l_desc,
                    "source_type": src_type,
                    "video_url": video_url,
                    "video_file": video_file,
                    "video_key": f"{c_row['slug']}-vid-{next_id}",
                    "is_preview": is_preview,
                }
                syl.append(saved_lesson)
                status_code = 201
                msg = f"Posted new course video lesson '{l_title}'!"

            conn.execute("UPDATE courses SET syllabus_json = ?, video_count = ? WHERE id = ?",
                         (json.dumps(syl, ensure_ascii=False), len(syl), cid))
            conn.commit()
            self._send_json(status_code, {"ok": True, "lesson": saved_lesson, "syllabus": syl, "message": msg})
            return

        # Main Admin ONLY: Manage 3-Column Mock Test Packages Table & Editable Modal Message
        if path == "/api/admin/mock-packages":
            if not self._require_admin_only(user):
                return
            if "top_message" in body:
                conn.execute("INSERT OR REPLACE INTO settings (key, value, updated_at) VALUES ('mock_modal_message', ?, ?)",
                             (sanitize_text(body["top_message"], 400), now))
            for pkg in (body.get("packages") or []):
                pid = pkg.get("id")
                name = sanitize_text(pkg.get("name"), 80)
                cslug = sanitize_text(pkg.get("category_slug"), 50).lower()
                num_t = int(pkg.get("num_tests") or 0)
                price = float(pkg.get("price") or 0)
                is_act = 1 if pkg.get("is_active", True) else 0
                if pid:
                    conn.execute("""
                        UPDATE mock_packages SET name=?, num_tests=?, price=?, is_active=?, updated_at=?
                        WHERE id=?
                    """, (name, num_t, price, is_act, now, int(pid)))
                elif name and cslug:
                    conn.execute("""
                        INSERT OR REPLACE INTO mock_packages (category_slug, name, num_tests, price, is_active, display_order, updated_at)
                        VALUES (?, ?, ?, ?, ?, 99, ?)
                    """, (cslug, name, num_t, price, is_act, now))
            conn.commit()
            self._send_json(200, {"ok": True, "message": "Mock Test packages & modal message saved!"})
            return

        # Create, Edit, or Toggle Mock Test Publish State (Sanitized + Exact 4-Phase Exam Rule Defaults)
        if path == "/api/admin/mock-tests":
            mt_id = body.get("id")
            if mt_id and "toggle_publish" in body:
                val = 1 if body["toggle_publish"] else 0
                conn.execute("UPDATE mock_tests SET is_published = ? WHERE id = ?", (val, int(mt_id)))
                conn.commit()
                self._send_json(200, {"ok": True, "message": "Mock test visibility updated."})
                return
            title = sanitize_text(body.get("title"), 160)
            cat_slug = sanitize_text(body.get("category_slug") or "bcs", 40)
            subtitle = sanitize_text(body.get("subtitle") or "Timed 100% MCQ OMR Model Test", 180)
            subject_post = sanitize_text(body.get("subject_post") or "General", 100)
            exam_no = sanitize_text(body.get("exam_no") or "1", 30)
            page_context = sanitize_text(body.get("page_context") or "", 140)
            rules = compute_default_exam_rules(cat_slug, subject_post)

            duration = int(body.get("duration_minutes")) if body.get("duration_minutes") not in (None, "") else rules["duration_minutes"]
            mpq = float(body.get("marks_per_question")) if body.get("marks_per_question") not in (None, "") else rules["marks_per_question"]
            neg = float(body.get("negative_marking")) if body.get("negative_marking") not in (None, "") else rules["negative_marking"]
            pass_pct = float(body.get("pass_threshold_percent")) if body.get("pass_threshold_percent") not in (None, "") else rules["pass_threshold_percent"]
            is_pub = 1 if body.get("is_published", False) else 0
            if not title:
                self._send_json(400, {"error": "Mock test title is required."})
                return
            if mt_id:
                conn.execute("""
                    UPDATE mock_tests
                    SET title=?, category_slug=?, subtitle=?, subject_post=?, exam_no=?, page_context=?,
                        duration_minutes=?, marks_per_question=?, negative_marking=?, pass_threshold_percent=?,
                        exam_mode='100% MCQ', is_published=?
                    WHERE id=?
                """, (title, cat_slug, subtitle, subject_post, exam_no, page_context, duration, mpq, neg, pass_pct, is_pub, int(mt_id)))
                conn.commit()
                self._send_json(200, {"ok": True, "message": "Mock test updated!"})
                return
            qs_list = body.get("questions") or [
                {"q": "বাংলাদেশের সংবিধানের কোন অনুচ্ছেদে আইনের দৃষ্টিতে সমতার কথা বলা হয়েছে?", "opts": ["অনুচ্ছেদ ২৬", "অনুচ্ছেদ ২৭", "অনুচ্ছেদ ২৮", "অনুচ্ছেদ ৩১"], "ans": 1, "exp": "সংবিধানের ২৭ নং অনুচ্ছেদে আইনের দৃষ্টিতে সমতার নিশ্চয়তা দেওয়া হয়েছে।"},
                {"q": "যদি x + 1/x = 5 হয়, তবে x² + 1/x² এর মান কত?", "opts": ["21", "23", "25", "27"], "ans": 1, "exp": "(x + 1/x)² - 2 = 25 - 2 = 23।"},
                {"q": "Choose the correct synonym of 'Ubiquitous':", "opts": ["Rare", "Omnipresent", "Temporary", "Hidden"], "ans": 1, "exp": "Ubiquitous means present everywhere (Omnipresent)."},
                {"q": "পদ্মা বহুমুখী সেতুর মূল সেতুর দৈর্ঘ্য কত কিলোমিটার?", "opts": ["৫.৯৫ কি.মি.", "৬.১৫ কি.মি.", "৬.৪৫ কি.মি.", "৭.১০ কি.মি."], "ans": 1, "exp": "মূল সেতুর দৈর্ঘ্য ৬.১৫ কিলোমিটার।"},
            ]
            total_marks = round(len(qs_list) * mpq, 2)
            slug = f"{cat_slug}-mock-{int(time.time())}"
            conn.execute("""
                INSERT INTO mock_tests (
                    slug, category_slug, title, subtitle, subject_post, exam_no, page_context,
                    duration_minutes, total_marks, marks_per_question, negative_marking,
                    pass_threshold_percent, exam_mode, test_type, is_published, is_free_demo, questions_json, created_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '100% MCQ', 'past_paper', ?, 0, ?, ?)
            """, (slug, cat_slug, title, subtitle, subject_post, exam_no, page_context,
                  duration, total_marks, mpq, neg, pass_pct, is_pub, json.dumps(qs_list, ensure_ascii=False), now))
            conn.commit()
            self._send_json(201, {"ok": True, "slug": slug, "message": "New 100% MCQ Mock Test created!"})
            return

        # Device Change Request Approve / Reject (Admin Only)
        if path.startswith("/api/admin/device-requests/") and path.endswith("/resolve"):
            if not self._require_admin_only(user):
                return
            req_id = int(path.split("/")[4])
            action = body.get("action")  # approve or reject
            note = (body.get("admin_note") or "").strip()
            req = dict_from_row(conn.execute("SELECT * FROM device_change_requests WHERE id = ?", (req_id,)).fetchone())
            if not req or req["status"] != "pending":
                self._send_json(404, {"error": "Pending device request not found."})
                return
            u = dict_from_row(conn.execute("SELECT * FROM users WHERE id = ?", (req["user_id"],)).fetchone())
            if action == "approve":
                # Unbind old device, log out ALL old sessions immediately, authorize new device
                conn.execute("UPDATE sessions SET is_active = 0 WHERE user_id = ?", (u["id"],))
                conn.execute("""
                    UPDATE users SET bound_device_fp = ?, bound_device_label = ?, device_changes_used = device_changes_used + 1
                    WHERE id = ?
                """, (req["new_device_fp"], req["new_device_label"], u["id"]))
                conn.execute("UPDATE device_change_requests SET status = 'approved', admin_note = ?, resolved_at = ? WHERE id = ?",
                             (note or "Approved by Admin", now, req_id))
                conn.execute("""
                    INSERT INTO device_switch_logs (user_id, old_device_fp, new_device_fp, approved_by, switched_at)
                    VALUES (?, ?, ?, ?, ?)
                """, (u["id"], req["old_device_fp"], req["new_device_fp"], user["id"], now))
                send_notification(conn, u["id"], "email+sms", f"{u['email']} / {u['mobile']}",
                                  "device_change_approved", "Device Change Approved — prosnobd",
                                  "Your device-change request has been APPROVED! Your previous device was logged out immediately and your new device is now authorized.")
                msg = "Approved! Old sessions logged out immediately and new device authorized."
            else:
                conn.execute("UPDATE device_change_requests SET status = 'rejected', admin_note = ?, resolved_at = ? WHERE id = ?",
                             (note or "Rejected by Admin", now, req_id))
                send_notification(conn, u["id"], "email+sms", f"{u['email']} / {u['mobile']}",
                                  "device_change_rejected", "Device Change Request Rejected — prosnobd",
                                  f"Your device-change request was rejected. Note: {note or 'Please contact support@prosnobd.com.'}")
                msg = "Device-change request rejected and user notified."
            conn.commit()
            self._send_json(200, {"ok": True, "message": msg})
            return

        # Refund Request Approve / Reject (Admin Only — auto-reverses affiliate commission!)
        if path.startswith("/api/admin/refunds/") and path.endswith("/resolve"):
            if not self._require_admin_only(user):
                return
            ref_id = int(path.split("/")[4])
            action = body.get("action")  # approve or reject
            note = (body.get("admin_note") or "").strip()
            rr = dict_from_row(conn.execute("SELECT * FROM refund_requests WHERE id = ?", (ref_id,)).fetchone())
            if not rr or rr["status"] != "pending":
                self._send_json(404, {"error": "Pending refund request not found."})
                return
            pay = dict_from_row(conn.execute("SELECT * FROM payments WHERE id = ?", (rr["payment_id"],)).fetchone())
            u = dict_from_row(conn.execute("SELECT * FROM users WHERE id = ?", (rr["user_id"],)).fetchone())

            if action == "approve":
                conn.execute("UPDATE refund_requests SET status = 'approved', admin_note = ?, resolved_at = ? WHERE id = ?", (note or "Approved", now, ref_id))
                conn.execute("UPDATE payments SET status = 'refunded' WHERE id = ?", (pay["id"],))
                conn.execute("UPDATE subscriptions SET status = 'refunded' WHERE payment_id = ?", (pay["id"],))
                if pay["item_type"] == "course":
                    c = conn.execute("SELECT id FROM courses WHERE slug = ?", (pay["item_key"],)).fetchone()
                    if c:
                        conn.execute("UPDATE course_enrollments SET status = 'refunded' WHERE user_id = ? AND course_id = ?", (u["id"], c["id"]))
                # Automatically reverse affiliate commission on refunded orders!
                conn.execute("UPDATE affiliate_commissions SET status = 'reversed' WHERE payment_id = ?", (pay["id"],))
                if rr["preferred_resolution"] == "voucher":
                    conn.execute("UPDATE users SET voucher_balance = voucher_balance + ? WHERE id = ?", (pay["net_amount"], u["id"]))
                    res_txt = f"Credited BDT {pay['net_amount']:.2f} as a prosnobd Voucher."
                else:
                    res_txt = f"Refund of BDT {pay['net_amount']:.2f} to {pay['gateway']} will be completed within 7–14 working days."
                send_notification(conn, u["id"], "email+sms", f"{u['email']} / {u['mobile']}",
                                  "refund_approved", f"Refund Approved — {pay['item_title']}", res_txt)
                msg = f"Refund approved! Affiliate commission reversed automatically. {res_txt}"
            else:
                conn.execute("UPDATE refund_requests SET status = 'rejected', admin_note = ?, resolved_at = ? WHERE id = ?", (note or "Does not meet policy", now, ref_id))
                # Restore paused access
                conn.execute("UPDATE subscriptions SET status = 'active' WHERE payment_id = ? AND status = 'paused_refund'", (pay["id"],))
                if pay["item_type"] == "course":
                    c = conn.execute("SELECT id FROM courses WHERE slug = ?", (pay["item_key"],)).fetchone()
                    if c:
                        conn.execute("UPDATE course_enrollments SET status = 'active' WHERE user_id = ? AND course_id = ? AND status = 'paused_refund'", (u["id"], c["id"]))
                send_notification(conn, u["id"], "email+sms", f"{u['email']} / {u['mobile']}",
                                  "refund_rejected", f"Refund Decision — {pay['item_title']}",
                                  f"Your refund request was not approved ({note or 'policy check'}). Your access has been restored.")
                msg = "Refund rejected and user access restored."
            conn.commit()
            self._send_json(200, {"ok": True, "message": msg})
            return

        # Affiliate Approve / Reject / Suspend & Per-Affiliate Overrides (Admin Only)
        if path.startswith("/api/admin/affiliates/") and path.endswith("/update"):
            if not self._require_admin_only(user):
                return
            aff_id = int(path.split("/")[4])
            aff = dict_from_row(conn.execute("SELECT * FROM affiliates WHERE id = ?", (aff_id,)).fetchone())
            if not aff:
                self._send_json(404, {"error": "Affiliate not found"})
                return
            status = body.get("status") or aff["status"]
            rate_ov = body.get("commission_rate_override")
            dt_ov = body.get("buyer_discount_type_override") or None
            dv_ov = body.get("buyer_discount_value_override")
            rate_val = float(rate_ov) if (rate_ov is not None and str(rate_ov).strip() != "") else None
            dv_val = float(dv_ov) if (dv_ov is not None and str(dv_ov).strip() != "") else None
            coupon_in = body.get("coupon_code")
            coupon_val = re.sub(r"[^A-Z0-9]", "", coupon_in.upper())[:16] if isinstance(coupon_in, str) and coupon_in.strip() else aff["coupon_code"]

            approved_at = now if (status == "approved" and not aff["approved_at"]) else aff["approved_at"]
            conn.execute("""
                UPDATE affiliates SET status=?, coupon_code=?, commission_rate_override=?, buyer_discount_type_override=?,
                       buyer_discount_value_override=?, approved_at=?
                WHERE id=?
            """, (status, coupon_val, rate_val, dt_ov, dv_val, approved_at, aff_id))
            if status == "approved":
                conn.execute("UPDATE users SET role = 'affiliate' WHERE id = ? AND role = 'student'", (aff["user_id"],))
            send_notification(conn, aff["user_id"], "email+sms", f"{aff['email']} / {aff['mobile']}",
                              f"affiliate_{status}", f"Affiliate Status Updated: {status.upper()}",
                              f"Your prosnobd Affiliate status is now {status.upper()}. Referral Code: {aff['ref_code']}.")
            conn.commit()
            self._send_json(200, {"ok": True, "message": f"Affiliate updated ({status})."})
            return

        # Mark Affiliate Payout as Paid with TrxID (Admin Only)
        if path.startswith("/api/admin/affiliate-payouts/") and path.endswith("/pay"):
            if not self._require_admin_only(user):
                return
            pid = int(path.split("/")[4])
            trx_id = (body.get("trx_id") or "").strip()
            if not trx_id:
                self._send_json(400, {"error": "bKash/Nagad TrxID is required."})
                return
            po = dict_from_row(conn.execute("SELECT * FROM affiliate_payouts WHERE id = ?", (pid,)).fetchone())
            if not po:
                self._send_json(404, {"error": "Payout request not found."})
                return
            aff = dict_from_row(conn.execute("SELECT * FROM affiliates WHERE id = ?", (po["affiliate_id"],)).fetchone())
            conn.execute("UPDATE affiliate_payouts SET status='paid', trx_id=?, paid_at=? WHERE id=?", (trx_id, now, pid))
            send_notification(conn, aff["user_id"], "email+sms", f"{aff['email']} / {aff['mobile']}",
                              "affiliate_payout_paid", f"Affiliate Payout Sent — BDT {po['amount']:.2f}",
                              f"Your affiliate payout of BDT {po['amount']:.2f} has been sent via {po['payout_method']} ({po['payout_mobile']}). TrxID: {trx_id}.")
            conn.commit()
            self._send_json(200, {"ok": True, "message": f"Marked as Paid (TrxID: {trx_id}) and affiliate notified!"})
            return

        # Trigger 7-Day Subscription Expiry Reminders
        if path == "/api/admin/notifications/run-expiry":
            if not self._require_admin_only(user):
                return
            cnt = run_expiry_reminders(conn)
            conn.commit()
            self._send_json(200, {"ok": True, "reminders_sent": cnt, "message": f"Triggered {cnt} subscription expiry reminder(s)."})
            return

        # Trigger Instant Database Backup
        if path == "/api/admin/backups":
            if not self._require_admin_only(user):
                return
            bk = create_database_backup("manual", user["email"], existing_conn=conn)
            self._send_json(201, {"ok": True, "backup": bk, "message": f"Database backup created: {bk['filename']}"})
            return

        # Main Admin ONLY: Upload / Replace Test Paper Subject Header Banner
        if path == "/api/admin/subject-banner":
            if not self._require_admin_only(user):
                return
            bkey = sanitize_text(body.get("banner_key"), 120)
            title = sanitize_text(body.get("title") or bkey, 120)
            img_url = (body.get("image_url") or "").strip()
            if body.get("image_base64"):
                raw_b64 = body["image_base64"].split(",")[-1]
                img_name = sanitize_filename(body.get("image_upload_name") or "subject-banner.png", (".png", ".jpg", ".jpeg", ".webp"))
                with open(os.path.join(UPLOAD_DIR, img_name), "wb") as f:
                    f.write(base64.b64decode(raw_b64))
                img_url = f"/uploads/{img_name}"
            if not (bkey and img_url):
                self._send_json(400, {"error": "Subject banner key and image are required."})
                return
            conn.execute("""
                INSERT INTO subject_banners (banner_key, title, image_url, updated_at)
                VALUES (?, ?, ?, ?)
                ON CONFLICT(banner_key) DO UPDATE SET title=excluded.title, image_url=excluded.image_url, updated_at=excluded.updated_at
            """, (bkey, title, img_url, now))
            conn.commit()
            self._send_json(200, {"ok": True, "image_url": img_url, "message": f"Updated subject banner '{bkey}'!"})
            return

        # Main Admin ONLY: Upload / Replace Campus Carousel Slide Image & Caption
        if path == "/api/admin/campus-slides":
            if not self._require_admin_only(user):
                return
            uni_slug = (body.get("university_slug") or "").strip()
            slide_idx = int(body.get("slide_index") or 0)
            if uni_slug not in ADMISSION_UNIVERSITIES:
                self._send_json(400, {"error": "Invalid university slug."})
                return
            uni = ADMISSION_UNIVERSITIES[uni_slug]
            if not (0 <= slide_idx < len(uni["slides"])):
                self._send_json(400, {"error": "Invalid slide index."})
                return
            default_sl = uni["slides"][slide_idx]
            title = sanitize_text(body.get("title") or default_sl["title"], 140)
            caption = sanitize_text(body.get("caption") or default_sl["caption"], 200)
            img_url = (body.get("image_url") or default_sl["image_url"]).strip()
            if body.get("image_base64"):
                raw_b64 = body["image_base64"].split(",")[-1]
                img_name = sanitize_filename(body.get("image_upload_name") or f"{uni_slug}-slide-{slide_idx}.png", (".png", ".jpg", ".jpeg", ".webp"))
                with open(os.path.join(UPLOAD_DIR, img_name), "wb") as f:
                    f.write(base64.b64decode(raw_b64))
                img_url = f"/uploads/{img_name}"
            conn.execute("""
                INSERT INTO campus_slides (university_slug, slide_index, title, caption, image_url, updated_at)
                VALUES (?, ?, ?, ?, ?, ?)
                ON CONFLICT(university_slug, slide_index) DO UPDATE SET
                    title=excluded.title, caption=excluded.caption, image_url=excluded.image_url, updated_at=excluded.updated_at
            """, (uni_slug, slide_idx, title, caption, img_url, now))
            conn.commit()
            self._send_json(200, {"ok": True, "image_url": img_url, "message": f"Updated {uni['short_name']} Slide #{slide_idx + 1}!"})
            return

        self._send_json(404, {"error": "Admin POST route not found"})

    def _handle_admin_put(self, conn, user: dict, path: str, body: dict):
        now = now_utc_iso()

        # Global & Category Validity/Pricing/Affiliate Settings (Admin Only)
        if path == "/api/admin/settings":
            if not self._require_admin_only(user):
                return
            for k, v in (body.get("settings") or {}).items():
                conn.execute("INSERT OR REPLACE INTO settings (key, value, updated_at) VALUES (?, ?, ?)", (k, str(v), now))
            for cat in (body.get("categories") or []):
                v_ov = cat.get("validity_days_override")
                v_ov = int(v_ov) if (v_ov is not None and str(v_ov).strip() != "") else None
                conn.execute("""
                    UPDATE categories SET subscription_price=?, mock_test_price=?, validity_days_override=?
                    WHERE slug=?
                """, (float(cat["subscription_price"]), float(cat["mock_test_price"]), v_ov, cat["slug"]))
            conn.commit()
            self._send_json(200, {"ok": True, "message": "Settings, pricing & validity rules saved!"})
            return

        # Ad Slots Manager (Individual or One-Click Global Swap)
        if path == "/api/admin/ads":
            if not self._require_admin_only(user):
                return
            img_url = body.get("image_url") or "/static/images/prosnobd-ad-banner.png"
            if body.get("image_base64"):
                raw_b64 = body["image_base64"].split(",")[-1]
                img_name = sanitize_filename(body.get("image_upload_name") or "ad-banner.png", (".png", ".jpg", ".jpeg", ".webp"))
                with open(os.path.join(UPLOAD_DIR, img_name), "wb") as f:
                    f.write(base64.b64decode(raw_b64))
                img_url = f"/uploads/{img_name}"

            if body.get("apply_globally"):
                mode = body.get("mode", "default_brand")
                link_url = body.get("link_url", "/others/courses")
                script_html = body.get("script_html", "")
                conn.execute("UPDATE ad_slots SET mode=?, image_url=?, link_url=?, script_html=?, updated_at=?",
                             (mode, img_url, link_url, script_html, now))
                for k, v in [("ad_global_mode", mode), ("ad_global_image", img_url), ("ad_global_link", link_url), ("ad_global_script", script_html)]:
                    conn.execute("INSERT OR REPLACE INTO settings (key, value, updated_at) VALUES (?, ?, ?)", (k, str(v), now))
                conn.commit()
                self._send_json(200, {"ok": True, "message": f"Updated ALL ad slots globally to '{mode}'!"})
                return
            else:
                slot_id = body.get("slot_id")
                conn.execute("""
                    UPDATE ad_slots SET mode=?, image_url=?, link_url=?, script_html=?, is_enabled=?, updated_at=?
                    WHERE slot_id=?
                """, (body.get("mode", "default_brand"), img_url, body.get("link_url", "/others/courses"),
                      body.get("script_html", ""), 1 if body.get("is_enabled", True) else 0, now, slot_id))
                conn.commit()
                self._send_json(200, {"ok": True, "message": f"Updated ad slot '{slot_id}'!"})
                return

        # Legal CMS Editor (Admin Only)
        if path.startswith("/api/admin/legal/"):
            if not self._require_admin_only(user):
                return
            slug = path[len("/api/admin/legal/"):].strip("/")
            conn.execute("UPDATE legal_pages SET title=?, content_html=?, updated_at=? WHERE slug=?",
                         (body.get("title"), body.get("content_html"), now, slug))
            conn.commit()
            self._send_json(200, {"ok": True, "message": f"Legal page '/{slug}' saved!"})
            return

        self._send_json(404, {"error": "Admin PUT route not found"})


def background_scheduler():
    """Lightweight background daemon for daily automated backups, commission maturation & expiry reminders."""
    while True:
        try:
            conn = get_conn()
            sync_expired_subscriptions(conn)
            mature_eligible_commissions(conn)
            run_expiry_reminders(conn)
            conn.commit()
            # Check if latest backup is older than configured interval
            settings = get_settings(conn)
            interval_hrs = max(1, int(settings.get("auto_backup_interval_hours", "24") or 24))
            last_bk = conn.execute("SELECT created_at FROM backups ORDER BY id DESC LIMIT 1").fetchone()
            need_bk = True
            if last_bk:
                last_dt = datetime.strptime(last_bk["created_at"], "%Y-%m-%dT%H:%M:%SZ").replace(tzinfo=timezone.utc)
                if (datetime.now(timezone.utc) - last_dt).total_seconds() < interval_hrs * 3600:
                    need_bk = False
            conn.close()
            if need_bk:
                create_database_backup("scheduled", "auto-scheduler")
        except Exception:
            pass
        time.sleep(3600)


def main():
    os.makedirs(PROTECTED_VIDEO_DIR, exist_ok=True)
    ensure_all_assets()
    init_db()
    t = threading.Thread(target=background_scheduler, daemon=True)
    t.start()
    server = ThreadingHTTPServer((DEFAULT_HOST, DEFAULT_PORT), ProsnoBDHandler)
    print(f"prosnobd server running at http://{DEFAULT_HOST}:{DEFAULT_PORT}  (BST: {now_bst().strftime('%Y-%m-%d %I:%M %p')})")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
