"""
SQLite Database layer for prosnobd:
- Complete relational schema covering Users, Sessions, Device Lock & Change Requests,
  Categories, Documents/Question Papers (view-only PDFs), Daily Rotation & Homepage Cards,
  Courses & Enrollments, Mock Tests & Attempts & Wrong Answers, Subscriptions & Validity,
  Payments & Refunds, Affiliate Program (Applications, Clicks, Commissions, Payouts),
  Global Ad Slots, Legal CMS Pages, Notifications Log, and Automated Backups.
"""
import json
import os
import shutil
import sqlite3
from datetime import datetime, timedelta, timezone
from config import (
    DB_PATH, BACKUP_DIR, MAIN_CATEGORIES, DEFAULT_SUPPORT_EMAIL, DEFAULT_HELPLINE, BST
)
from security import hash_password, now_utc_iso, generate_trx_id


def get_conn():
    conn = sqlite3.connect(DB_PATH, timeout=30.0, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")
    conn.execute("PRAGMA busy_timeout = 30000;")
    conn.execute("PRAGMA journal_mode = WAL;")
    return conn


def dict_from_row(row):
    return dict(row) if row is not None else None


def dicts_from_rows(rows):
    return [dict(r) for r in rows]


LEGAL_TERMS_HTML = """
<h2>Terms &amp; Conditions — prosnobd</h2>
<p><strong>Effective Date:</strong> January 1, 2026 &nbsp;|&nbsp; <strong>Website:</strong> www.prosnobd.com</p>
<p>Welcome to <strong>prosnobd</strong> (www.prosnobd.com). By creating an account, browsing, subscribing, enrolling in courses, taking Mock Tests, or accessing any digital study materials on this platform, you agree to be legally bound by these Terms &amp; Conditions.</p>

<h3>1. Personal, Non-Commercial Use Only</h3>
<p>All accounts, subscriptions, question banks, courses, and Mock Tests are licensed strictly for individual, personal, non-commercial educational preparation. Account sharing, institutional resale, coaching-center bulk display, or commercial redistribution is strictly prohibited.</p>

<h3>2. Intellectual Property &amp; Strict View-Only Policy</h3>
<p>All content on www.prosnobd.com—including curated question papers, explanations, photocards, video lessons, OMR mock test sets, graphics, and platform code—is the protected intellectual property of prosnobd.</p>
<ul>
  <li><strong>No Downloads:</strong> All PDFs, question banks, test papers, and digital study materials on prosnobd are <strong>strictly view-only</strong> inside our secure in-browser canvas viewer.</li>
  <li>Users may <strong>not</strong> download, save, print, screen-record, screenshot-distribute, scrape, mirror, or redistribute any PDF, video, or exam question from the platform.</li>
</ul>

<h3>3. Prohibited Conduct</h3>
<p>Users must not engage in web scraping, automated harvesting, piracy, cheating during timed Mock Tests, circumventing single-device locks, attempting to bypass paywalls, or accessing unpublished Admin/Editor sections.</p>

<h3>4. Account Registration &amp; Security</h3>
<p>You must provide accurate information (including valid mobile number and email verified via OTP). You are responsible for maintaining the confidentiality of your credentials.</p>

<h3>5. Payments &amp; Access</h3>
<ul>
  <li>All prices are listed in <strong>Bangladeshi Taka (BDT)</strong> (editable by prosnobd administration).</li>
  <li><strong>Instant Access:</strong> Access to paid Courses, Mock Test packages, and any other payable questions, PDFs, or subscriptions across all menubar options (Scholarship, SSC Test Paper, HSC Test Paper, University Admission, and all 10 Govt. Job categories: BCS, Bank Job, Teacher, Judge, Engineer, BPSC, Police &amp; NSI, NBR, Power Sector, ACC) is granted <strong>immediately after payment verification</strong> through the configured payment gateway.</li>
</ul>

<h3>6. Subscription Validity &amp; Single-Device Lock</h3>
<ul>
  <li>Each subscription is valid for the exact duration shown at checkout (default: <strong>1 year / 365 days</strong>, subject to Admin-configured settings).</li>
  <li><strong>Single-Device Rule:</strong> Each active subscription is accessible on <strong>one device only</strong> (bound via device fingerprint and active session). Changing to a new device requires explicit permission from prosnobd via a Device Change Request. Unauthorized device sharing may result in suspension.</li>
</ul>

<h3>7. Mock Test Rules &amp; 30% Subscriber Discount</h3>
<ul>
  <li>Mock Test packages are sold per category. Subscribers holding an active subscription matching the exact category name receive an automatic <strong>30% discount</strong> on that category's Mock Test package.</li>
  <li>Switching to a different category in the Mock Test portal requires an active Mock Test subscription for that target category.</li>
  <li>Anti-cheating telemetry (tab-switch detection and timed enforcement) applies to all ranked Mock Tests.</li>
</ul>

<h3>8. Disclaimer, Limitation of Liability &amp; Indemnification</h3>
<p>prosnobd provides exam preparation materials in good faith and strives for high accuracy, but makes no guarantee of examination selection or uninterrupted third-party network availability. To the maximum extent permitted by law, prosnobd shall not be liable for indirect or consequential damages. You agree to indemnify prosnobd against claims arising from your misuse of the platform or violation of these Terms.</p>

<h3>9. Suspension &amp; Termination</h3>
<p>prosnobd reserves the right to suspend or permanently terminate accounts involved in piracy, PDF extraction attempts, self-referral affiliate fraud, cheating, or repeated policy violations without refund.</p>

<h3>10. Governing Law &amp; Jurisdiction</h3>
<p>These Terms &amp; Conditions are governed by the <strong>laws of Bangladesh</strong>. Any disputes arising out of or relating to the use of prosnobd shall fall under the <strong>exclusive jurisdiction of the courts of Bangladesh</strong>.</p>

<h3>11. Contact Us</h3>
<p>Email: <strong><a href="mailto:prosnobd100.com">prosnobd100.com</a></strong></p>
"""

LEGAL_REFUND_HTML = """
<h2>Cancellation &amp; Refund Policy — prosnobd</h2>
<p><strong>Applies To:</strong> All purchased Courses, Mock Test packages, and any payable question bank, PDF, or category subscription under all menubar options on www.prosnobd.com.</p>

<h3>1. Eligibility Window (48 Hours)</h3>
<p>A refund request must be submitted within <strong>48 hours</strong> of verified payment and is eligible <strong>only</strong> under the following verified grounds:</p>
<ul>
  <li><strong>Verified Platform Technical Failure:</strong> Paid content failed to unlock or remained inaccessible due to a confirmed prosnobd server/system fault.</li>
  <li><strong>Undelivered Promised Resources:</strong> A listed paid resource or course module promised in the package was not delivered.</li>
  <li><strong>Accidental Wrong Category Purchase:</strong> You accidentally subscribed to the wrong exam category (eligible for category transfer or a prosnobd voucher of equivalent value).</li>
</ul>

<h3>2. Strictly Non-Eligible Cases</h3>
<p>Refunds will <strong>NOT</strong> be granted if any of the following conditions apply:</p>
<ul>
  <li>The request is submitted <strong>after 48 hours</strong> from the verified payment timestamp.</li>
  <li>The user has <strong>opened or viewed any paid PDF</strong> under the purchased subscription or course.</li>
  <li>The user has <strong>completed more than 5 paid course videos</strong>.</li>
  <li>The user has <strong>attempted any Mock Test</strong> under the purchased Mock Test package.</li>
  <li>The user has <strong>earned a Course Certificate</strong>.</li>
  <li>The user violated prosnobd's Terms &amp; Conditions (including piracy, account sharing, or anti-cheating violations).</li>
</ul>

<h3>3. Review Process &amp; Timeline</h3>
<ul>
  <li>Once a refund request is submitted from your Student Dashboard or via <strong>{{SUPPORT_EMAIL}}</strong>, access to the disputed package is <strong>temporarily paused during review</strong>.</li>
  <li>Our team reviews and notifies you of the decision within <strong>3 working days</strong>.</li>
  <li>Approved refunds are processed within <strong>7–14 working days</strong> back to your original payment method (bKash, Nagad, Rocket, or Card) or issued as a <strong>prosnobd voucher</strong> upon your preference.</li>
  <li>Any affiliate commission associated with a refunded order is automatically reversed.</li>
</ul>

<h3>4. Contact for Refund Support</h3>
<p>Email: <strong>{{SUPPORT_EMAIL}}</strong> &nbsp;|&nbsp; Helpline: <strong>{{HELPLINE_NUMBER}}</strong></p>
"""

LEGAL_PRIVACY_HTML = """
<h2>Privacy Policy — prosnobd</h2>
<p><strong>Website:</strong> www.prosnobd.com &nbsp;|&nbsp; <strong>Operator:</strong> prosnobd</p>
<p>Your privacy is important to us. This Privacy Policy explains how prosnobd collects, uses, protects, and retains information when you use our educational portal.</p>

<h3>1. Definitions</h3>
<p>"Platform" means www.prosnobd.com and its mobile-responsive web application. "User" means any student, job seeker, subscriber, or affiliate using the Platform. "Personal Data" means information that identifies or can reasonably identify an individual.</p>

<h3>2. User-Provided Information</h3>
<p>When you register, subscribe, enroll, or apply as an affiliate, we collect your name, mobile number, email address, district, chosen academic/job category, affiliate promotion channels, bKash/Nagad payout details (for approved affiliates), and transaction records (Transaction ID, amount in BDT, payment timestamp).</p>

<h3>3. Activity &amp; Exam Data</h3>
<p>To personalize your learning experience, we store your Mock Test answers, scores, merit rankings, <em>My Wrong Answers</em> mistake bank, course lesson progress, PDF viewing audit logs (for refund validation &amp; watermarking), and subscription expiry timelines.</p>

<h3>4. Automatically Collected Information &amp; Single-Device Lock</h3>
<p>We automatically collect IP address, browser/OS user-agent, session tokens, and a privacy-preserving <strong>device fingerprint</strong> strictly to enforce our <strong>Single-Device Access Lock</strong>, prevent unauthorized sharing, and verify device-change permission requests.</p>

<h3>5. Payment Processing</h3>
<p>All payments are processed via secure third-party payment gateways. <strong>prosnobd never stores full debit/credit card numbers, CVV codes, or mobile banking PINs/OTPs</strong> on its servers.</p>

<h3>6. Cookies &amp; LocalStorage</h3>
<ul>
  <li><strong>Essential Session &amp; Referral Cookies:</strong> Used to maintain authenticated sessions and track 30-day last-click affiliate referrals (<code>?ref=</code>).</li>
  <li><strong>LocalStorage Auto-Save:</strong> Used during active timed Mock Tests to automatically save your selected OMR answers and remaining timer locally so your progress is protected against sudden internet or power drops.</li>
  <li><strong>Future Ad Network Cookies:</strong> Where third-party ad networks (such as Google AdSense) are enabled by Admin in designated content ad slots, those networks may set cookies subject to their privacy policies. Ads are never placed inside payment gateways or active timed Mock Tests.</li>
</ul>

<h3>7. External Links &amp; Confidentiality</h3>
<p>Our portal may contain links to official job circulars or sponsor websites; we are not responsible for their external privacy practices. <strong>We never sell, rent, or trade your personal data</strong> to third-party marketers.</p>

<h3>8. Legal &amp; Security Disclosures</h3>
<p>We may disclose necessary information only when required by applicable law, lawful court order, or to investigate fraud, piracy, or security threats.</p>

<h3>9. Data Access, Retention &amp; Security</h3>
<p>You may review and update your profile data from your Student Dashboard or request account data assistance via email. We retain transaction and security audit records as required for accounting and legal compliance. While we implement strong encryption, HMAC-signed streaming, and automated backups, no internet transmission is 100% immune from risk.</p>

<h3>10. Disputes &amp; Jurisdiction</h3>
<p>This Privacy Policy is governed by the <strong>laws of Bangladesh</strong>. Any unresolved disputes shall fall under the <strong>exclusive jurisdiction of the courts of Bangladesh</strong>.</p>

<h3>11. Contact</h3>
<p>Email: <strong><a href="mailto:prosnobd100.com">prosnobd100.com</a></strong></p>
"""


def init_db():
    conn = get_conn()
    cur = conn.cursor()

    cur.executescript("""
    CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL,
        updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        full_name TEXT NOT NULL,
        email TEXT UNIQUE,
        mobile TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'student', -- admin, editor, student, affiliate
        district TEXT DEFAULT 'Cumilla',
        address TEXT DEFAULT '',
        institution_name TEXT DEFAULT '',
        academic_category TEXT DEFAULT 'Govt. Job',
        is_verified INTEGER NOT NULL DEFAULT 1,
        is_active INTEGER NOT NULL DEFAULT 1,
        bound_device_fp TEXT,
        bound_device_label TEXT,
        device_changes_used INTEGER NOT NULL DEFAULT 0,
        voucher_balance REAL NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS otp_codes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        target TEXT NOT NULL,
        purpose TEXT NOT NULL, -- register, reset_password
        code TEXT NOT NULL,
        expires_at TEXT NOT NULL,
        used INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
        token TEXT PRIMARY KEY,
        user_id INTEGER NOT NULL,
        device_fp TEXT NOT NULL,
        device_label TEXT,
        ip_address TEXT,
        is_active INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL,
        last_seen_at TEXT NOT NULL,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS device_change_requests (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        old_device_fp TEXT,
        old_device_label TEXT,
        new_device_fp TEXT NOT NULL,
        new_device_label TEXT,
        reason TEXT,
        status TEXT NOT NULL DEFAULT 'pending', -- pending, approved, rejected
        admin_note TEXT,
        created_at TEXT NOT NULL,
        resolved_at TEXT,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS device_switch_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        old_device_fp TEXT,
        new_device_fp TEXT,
        approved_by INTEGER,
        switched_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS categories (
        slug TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        bn_name TEXT NOT NULL,
        group_key TEXT NOT NULL, -- scholarship, test-papers, university-admission, govt-job
        description TEXT,
        subscription_price REAL NOT NULL DEFAULT 499,
        mock_test_price REAL NOT NULL DEFAULT 299,
        validity_days_override INTEGER, -- NULL means use global setting
        hero_image TEXT
    );

    CREATE TABLE IF NOT EXISTS documents (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        slug TEXT UNIQUE NOT NULL,
        category_slug TEXT NOT NULL,
        sub_category TEXT DEFAULT '', -- e.g. 'police', 'class-5', 'class-8', 'common-subjects', 'science', 'commerce', 'arts'
        subject TEXT DEFAULT '',      -- canonical subject slug e.g. 'bangla', 'physics-1st-paper'
        paper_section TEXT DEFAULT '', -- Test Paper Q&A section: creative-questions, mcq, creative-questions-answer, mcq-answer
        board TEXT DEFAULT 'All Boards',
        title TEXT NOT NULL,
        subtitle TEXT,
        year TEXT DEFAULT '2026',
        institution TEXT DEFAULT '',
        pdf_filename TEXT NOT NULL,
        photocard_image TEXT NOT NULL,
        is_paid INTEGER NOT NULL DEFAULT 1,
        price REAL NOT NULL DEFAULT 0,
        is_daily_rotation_item INTEGER NOT NULL DEFAULT 0,
        rotation_order INTEGER NOT NULL DEFAULT 0,
        is_pinned INTEGER NOT NULL DEFAULT 0,
        homepage_section TEXT DEFAULT '', -- scholarship, test-papers, university-admission, govt-job
        homepage_slot INTEGER DEFAULT 0,
        preview_questions_json TEXT DEFAULT '[]',
        created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS courses (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        slug TEXT UNIQUE NOT NULL,
        title TEXT NOT NULL,
        subtitle TEXT NOT NULL,
        instructor TEXT NOT NULL,
        duration TEXT NOT NULL,
        level TEXT NOT NULL,
        price REAL NOT NULL,
        photocard_image TEXT NOT NULL,
        description TEXT NOT NULL,
        syllabus_json TEXT NOT NULL,
        pdf_filename TEXT NOT NULL,
        created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS course_enrollments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        course_id INTEGER NOT NULL,
        student_name TEXT,
        student_mobile TEXT,
        student_email TEXT,
        completed_lessons_json TEXT NOT NULL DEFAULT '[]',
        certificate_earned INTEGER NOT NULL DEFAULT 0,
        status TEXT NOT NULL DEFAULT 'active', -- active, paused_refund, refunded
        enrolled_at TEXT NOT NULL,
        UNIQUE(user_id, course_id),
        FOREIGN KEY (user_id) REFERENCES users(id),
        FOREIGN KEY (course_id) REFERENCES courses(id)
    );

    CREATE TABLE IF NOT EXISTS mock_tests (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        slug TEXT UNIQUE NOT NULL,
        category_slug TEXT NOT NULL,
        title TEXT NOT NULL,
        subtitle TEXT,
        duration_minutes INTEGER NOT NULL DEFAULT 20,
        total_marks REAL NOT NULL DEFAULT 10,
        negative_marking REAL NOT NULL DEFAULT 0.25,
        is_published INTEGER NOT NULL DEFAULT 1, -- 0 = Admin/Editor-only unpublished draft
        is_free_demo INTEGER NOT NULL DEFAULT 0,
        questions_json TEXT NOT NULL,
        created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS mock_attempts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        mock_test_id INTEGER NOT NULL,
        category_slug TEXT NOT NULL,
        answers_json TEXT NOT NULL,
        correct_count INTEGER NOT NULL,
        wrong_count INTEGER NOT NULL,
        skipped_count INTEGER NOT NULL,
        score REAL NOT NULL,
        total_marks REAL NOT NULL,
        tab_switches INTEGER NOT NULL DEFAULT 0,
        time_taken_seconds INTEGER NOT NULL DEFAULT 0,
        submitted_at TEXT NOT NULL,
        FOREIGN KEY (user_id) REFERENCES users(id),
        FOREIGN KEY (mock_test_id) REFERENCES mock_tests(id)
    );

    CREATE TABLE IF NOT EXISTS wrong_answers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        mock_test_id INTEGER NOT NULL,
        category_slug TEXT NOT NULL,
        question_index INTEGER NOT NULL,
        question_text TEXT NOT NULL,
        options_json TEXT NOT NULL,
        selected_option INTEGER,
        correct_option INTEGER NOT NULL,
        explanation TEXT,
        created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS subscriptions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        item_type TEXT NOT NULL, -- category_sub, mock_package, course, document
        item_key TEXT NOT NULL,  -- category_slug or course_slug or doc_slug
        item_title TEXT NOT NULL,
        category_slug TEXT,
        status TEXT NOT NULL DEFAULT 'active', -- active, expired, paused_refund, refunded
        started_at TEXT NOT NULL,
        expires_at TEXT NOT NULL,
        payment_id INTEGER,
        FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS payments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        trx_id TEXT UNIQUE NOT NULL,
        user_id INTEGER NOT NULL,
        item_type TEXT NOT NULL, -- category_sub, mock_package, course, document
        item_key TEXT NOT NULL,
        item_title TEXT NOT NULL,
        category_slug TEXT,
        base_amount REAL NOT NULL,
        subscriber_discount REAL NOT NULL DEFAULT 0,
        affiliate_discount REAL NOT NULL DEFAULT 0,
        voucher_used REAL NOT NULL DEFAULT 0,
        net_amount REAL NOT NULL,
        currency TEXT NOT NULL DEFAULT 'BDT',
        gateway TEXT NOT NULL DEFAULT 'bKash',
        status TEXT NOT NULL DEFAULT 'paid', -- paid, refunded
        affiliate_id INTEGER,
        coupon_code TEXT,
        terms_accepted INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL,
        FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS pdf_view_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        document_id INTEGER NOT NULL,
        category_slug TEXT NOT NULL,
        viewed_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS refund_requests (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        payment_id INTEGER NOT NULL,
        reason_type TEXT NOT NULL, -- technical_failure, undelivered, wrong_category
        reason_details TEXT,
        preferred_resolution TEXT NOT NULL DEFAULT 'original_method', -- original_method, voucher
        status TEXT NOT NULL DEFAULT 'pending', -- pending, approved, rejected
        eligibility_notes TEXT,
        admin_note TEXT,
        created_at TEXT NOT NULL,
        resolved_at TEXT,
        FOREIGN KEY (user_id) REFERENCES users(id),
        FOREIGN KEY (payment_id) REFERENCES payments(id)
    );

    CREATE TABLE IF NOT EXISTS affiliates (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER UNIQUE NOT NULL,
        ref_code TEXT UNIQUE NOT NULL,
        coupon_code TEXT UNIQUE,
        payout_holder_name TEXT NOT NULL,
        mobile TEXT NOT NULL,
        email TEXT NOT NULL,
        district TEXT NOT NULL,
        channels_json TEXT NOT NULL,
        channel_url TEXT NOT NULL,
        target_categories_json TEXT NOT NULL,
        payout_method TEXT NOT NULL, -- bKash or Nagad ONLY
        payout_mobile TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'pending', -- pending, approved, rejected, suspended
        commission_rate_override REAL, -- NULL uses global default 15%
        buyer_discount_type_override TEXT, -- NULL, percent, fixed
        buyer_discount_value_override REAL,
        clicks INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL,
        approved_at TEXT,
        FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS affiliate_commissions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        affiliate_id INTEGER NOT NULL,
        payment_id INTEGER NOT NULL,
        buyer_user_id INTEGER NOT NULL,
        net_sale_amount REAL NOT NULL,
        commission_rate REAL NOT NULL,
        commission_amount REAL NOT NULL,
        status TEXT NOT NULL DEFAULT 'pending', -- pending (in hold), matured, paid, reversed
        matures_at TEXT NOT NULL,
        created_at TEXT NOT NULL,
        FOREIGN KEY (affiliate_id) REFERENCES affiliates(id),
        FOREIGN KEY (payment_id) REFERENCES payments(id)
    );

    CREATE TABLE IF NOT EXISTS affiliate_payouts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        affiliate_id INTEGER NOT NULL,
        amount REAL NOT NULL,
        payout_method TEXT NOT NULL,
        payout_mobile TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'pending', -- pending, paid, rejected
        trx_id TEXT,
        admin_note TEXT,
        requested_at TEXT NOT NULL,
        paid_at TEXT,
        FOREIGN KEY (affiliate_id) REFERENCES affiliates(id)
    );

    CREATE TABLE IF NOT EXISTS ad_slots (
        slot_id TEXT PRIMARY KEY,
        label TEXT NOT NULL,
        mode TEXT NOT NULL DEFAULT 'default_brand', -- default_brand, custom_banner, ad_script
        image_url TEXT DEFAULT '/static/images/prosnobd-ad-banner.png',
        link_url TEXT DEFAULT '/others/courses',
        script_html TEXT DEFAULT '',
        is_enabled INTEGER NOT NULL DEFAULT 1,
        updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS legal_pages (
        slug TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        content_html TEXT NOT NULL,
        updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS notifications (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        channel TEXT NOT NULL, -- email, sms, email+sms
        recipient TEXT NOT NULL,
        event_type TEXT NOT NULL,
        subject TEXT NOT NULL,
        message TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'sent',
        created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS backups (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        filename TEXT NOT NULL,
        size_bytes INTEGER NOT NULL,
        trigger_type TEXT NOT NULL DEFAULT 'manual', -- manual, scheduled
        created_by TEXT,
        created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS campus_slides (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        university_slug TEXT NOT NULL,
        slide_index INTEGER NOT NULL,
        title TEXT NOT NULL,
        caption TEXT DEFAULT '',
        image_url TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        UNIQUE(university_slug, slide_index)
    );
    """)

    conn.commit()
    seed_if_empty(conn)
    ensure_seven_sections(conn)
    ensure_user_profile_columns(conn)
    ensure_academic_taxonomy_docs(conn)
    ensure_admission_university_docs(conn)
    ensure_test_paper_hub_docs(conn)
    ensure_govt_job_hierarchy_docs(conn)
    ensure_courses_and_mock_engine_v2(conn)
    conn.close()


def seed_if_empty(conn):
    cur = conn.cursor()
    cur.execute("SELECT COUNT(*) FROM settings")
    if cur.fetchone()[0] > 0:
        return

    now = now_utc_iso()

    # 1. Global Settings
    default_settings = {
        "currency": "BDT",
        "currency_symbol": "৳",
        "default_validity_days": "365",
        "max_device_changes_per_user": "3",
        "support_email": DEFAULT_SUPPORT_EMAIL,
        "helpline_number": DEFAULT_HELPLINE,
        "affiliate_commission_rate": "15",
        "affiliate_buyer_discount_type": "percent",  # percent or fixed
        "affiliate_buyer_discount_value": "10",
        "affiliate_discount_stacking": "stack",  # stack, best_only, subscriber_only
        "affiliate_min_payout": "500",
        "affiliate_cookie_days": "30",
        "affiliate_hold_days": "8",
        "ad_global_mode": "default_brand",
        "ad_global_image": "/static/images/prosnobd-ad-banner.png",
        "ad_global_link": "/others/mock-test",
        "ad_global_script": "",
        "auto_backup_interval_hours": "24",
    }
    for k, v in default_settings.items():
        cur.execute("INSERT OR REPLACE INTO settings (key, value, updated_at) VALUES (?, ?, ?)", (k, v, now))

    # 2. Seed Users (Admin, Editor, Student, Approved Affiliate)
    users_seed = [
        ("Tanvir Rahman (Admin)", "admin@prosnobd.com", "01711000001", hash_password("Admin@123"), "admin", "Chattogram", "bcs", None, None),
        ("Nusrat Jahan (Editor)", "editor@prosnobd.com", "01711000002", hash_password("Editor@123"), "editor", "Sylhet", "bank-job", None, None),
        ("Mahmudul Hasan (Student)", "student@prosnobd.com", "01711000003", hash_password("Student@123"), "student", "Rajshahi", "bcs", None, None),
        ("Farhana Akter (Affiliate)", "affiliate@prosnobd.com", "01711000004", hash_password("Affiliate@123"), "affiliate", "Khulna", "university-admission", None, None),
    ]
    for fn, em, mob, ph, role, dist, cat, fp, lbl in users_seed:
        cur.execute("""
            INSERT INTO users (full_name, email, mobile, password_hash, role, district, academic_category, is_verified, bound_device_fp, bound_device_label, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?)
        """, (fn, em, mob, ph, role, dist, cat, fp, lbl, now))

    # 3. Seed Categories (all 14 canonical categories)
    cat_desc = {
        "scholarship": "Primary Class 5, Junior Class 8, Cadet College & Olympiad model papers and solutions.",
        "ssc-test-paper": "All Education Boards SSC Test Paper solutions for Science, Business Studies, and Humanities.",
        "hsc-test-paper": "All Education Boards HSC Test Paper banks with step-by-step math and science solutions.",
        "university-admission": "Dhaka University, BUET, Medical (MBBS), GST Cluster, RU, CU, and JU admission question banks.",
        "bcs": "10th to 46th BCS Preliminary & Written question banks, subject digests, and daily drills.",
        "bank-job": "Bangladesh Bank AD, Combined 9 Bank Senior Officer, Sonali, Rupali, and Private Bank solutions.",
        "teacher": "Primary Assistant Teacher, 18th NTRCA School & College, and Govt. High School teacher prep.",
        "judge": "Bangladesh Judicial Service (BJS) Assistant Judge Preliminary & Law subject solutions.",
        "engineer": "LGED, BPDB, DESCO, DPDC, PGCB, and BUET-pattern Assistant Engineer job question banks.",
        "bpsc": "BPSC 9th to 12th Grade Non-Cadre Ministry recruitment question papers and model sets.",
        "police-nsi": "Bangladesh Police SI, Sergeant, Constable, and NSI Field Officer/AD recruitment question banks.",
        "nbr": "National Board of Revenue (NBR) Assistant Revenue Officer, VAT, Customs & Tax exam banks.",
        "power-sector": "PGCB, BPDB, DPDC, DESCO, NESCO & WZPDCL technical and general exam solutions.",
        "acc": "Anti-Corruption Commission (ACC / দুদক) Assistant Director & Deputy Assistant Director question banks.",
    }
    cat_hero = {
        "scholarship": "/static/images/cards/sch-class8.png",
        "ssc-test-paper": "/static/images/cards/tp-ssc-sci.png",
        "hsc-test-paper": "/static/images/cards/tp-hsc-sci.png",
        "university-admission": "/static/images/cards/uni-du.png",
        "bcs": "/static/images/cards/bcs-46.png",
        "bank-job": "/static/images/cards/bank-bb.png",
        "teacher": "/static/images/cards/teacher-primary.png",
        "judge": "/static/images/cards/job-judge.png",
        "engineer": "/static/images/cards/job-engineer.png",
        "bpsc": "/static/images/cards/job-bpsc.png",
        "police-nsi": "/static/images/cards/police-si.png",
        "nbr": "/static/images/cards/job-nbr.png",
        "power-sector": "/static/images/cards/job-power.png",
        "acc": "/static/images/cards/job-acc.png",
    }
    for c in MAIN_CATEGORIES:
        cur.execute("""
            INSERT INTO categories (slug, name, bn_name, group_key, description, subscription_price, mock_test_price, hero_image)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """, (c["slug"], c["name"], c["bn"], c["group"], cat_desc[c["slug"]], c["price"], c["mock_price"], cat_hero[c["slug"]]))

    # 4. Seed Documents (Question Papers & View-Only PDFs across ALL categories + Homepage 2x2 + Daily Rotation)
    sample_preview_qs = json.dumps([
        {"q": "বাংলাদেশের সংবিধানের কোন অনুচ্ছেদে আইনের দৃষ্টিতে সমতার কথা বলা হয়েছে?", "options": ["অনুচ্ছেদ ২৬", "অনুচ্ছেদ ২৭", "অনুচ্ছেদ ২৮", "অনুচ্ছেদ ৩১"], "answer": "অনুচ্ছেদ ২৭"},
        {"q": "যদি x + 1/x = 4 হয়, তবে x² + 1/x² এর মান কত?", "options": ["12", "14", "16", "18"], "answer": "14"},
        {"q": "ঐতিহাসিক ছয় দফা দাবি কোন সালে ঘোষণা করা হয়?", "options": ["১৯৫২", "১৯৬২", "১৯৬৬", "১৯৬৯"], "answer": "১৯৬৬"},
    ], ensure_ascii=False)

    docs_seed = [
        # Scholarship (4 Homepage 2x2 cards)
        ("scholarship-class-5-britti", "scholarship", "", "প্রাথমিক বৃত্তি পরীক্ষা (Class 5) মডেল প্রশ্নব্যাংক", "বিগত ১০ বছরের সমাধান ও মডেল সেট", "2026", "DPE Bangladesh", "scholarship-class8.pdf", "/static/images/cards/sch-class5.png", 0, 0, 0, 0, 0, "scholarship", 1),
        ("scholarship-class-8-junior", "scholarship", "", "জুনিয়র বৃত্তি (Class 8) পূর্ণাঙ্গ প্রশ্নব্যাংক", "বাংলা, ইংরেজি, গণিত ও বিজ্ঞান সমাধান", "2026", "NCTB Board", "scholarship-class8.pdf", "/static/images/cards/sch-class8.png", 1, 149, 0, 0, 0, "scholarship", 2),
        ("scholarship-cadet-college", "scholarship", "", "ক্যাডেট কলেজ ভর্তি পরীক্ষা (১৫ বছরের প্রশ্ন)", "গণিত, ইংরেজি, বাংলা ও সাধারণ জ্ঞান", "2026", "Bangladesh Army Cadet", "scholarship-class8.pdf", "/static/images/cards/sch-cadet.png", 1, 199, 0, 0, 0, "scholarship", 3),
        ("scholarship-math-olympiad", "scholarship", "", "বাংলাদেশ গণিত ও বিজ্ঞান অলিম্পিয়াড গাইড", "আঞ্চলিক ও জাতীয় পর্যায়ের সমাধান", "2026", "BdMO & Science", "scholarship-class8.pdf", "/static/images/cards/sch-olympiad.png", 1, 149, 0, 0, 0, "scholarship", 4),

        # SSC & HSC Test Papers (4 Homepage 2x2 cards: 2 SSC + 2 HSC)
        ("ssc-science-all-board-2026", "ssc-test-paper", "", "SSC 2026 বিজ্ঞান বিভাগ টেস্ট পেপার সমাধান", "পদার্থ, রসায়ন, উচ্চতর গণিত ও জীববিজ্ঞান", "2026", "All Education Boards", "ssc-science-2026.pdf", "/static/images/cards/tp-ssc-sci.png", 0, 0, 0, 0, 0, "test-papers", 1),
        ("ssc-business-all-board-2026", "ssc-test-paper", "", "SSC 2026 ব্যবসায় শিক্ষা টেস্ট পেপার ব্যাংক", "হিসাববিজ্ঞান, ফিন্যান্স ও ব্যবসায় উদ্যোগ", "2026", "All Education Boards", "ssc-science-2026.pdf", "/static/images/cards/tp-ssc-bus.png", 1, 199, 0, 0, 0, "test-papers", 2),
        ("hsc-science-all-board-2026", "hsc-test-paper", "", "HSC 2026 বিজ্ঞান বিভাগ মাস্টার টেস্ট পেপার", "উচ্চতর গণিত, পদার্থবিজ্ঞান ও রসায়ন", "2026", "All Education Boards", "hsc-science-2026.pdf", "/static/images/cards/tp-hsc-sci.png", 1, 249, 0, 0, 0, "test-papers", 3),
        ("hsc-humanities-all-board-2026", "hsc-test-paper", "", "HSC 2026 মানবিক বিভাগ বোর্ড প্রশ্নব্যাংক", "অর্থনীতি, পৌরনীতি, ইতিহাস ও যুক্তিবিদ্যা", "2026", "All Education Boards", "hsc-science-2026.pdf", "/static/images/cards/tp-hsc-hum.png", 1, 199, 0, 0, 0, "test-papers", 4),

        # University Admission (4 Homepage 2x2 cards)
        ("du-ka-kha-ga-unit-bank", "university-admission", "", "ঢাকা বিশ্ববিদ্যালয় (ক, খ, গ ইউনিট) ১৫ বছরের প্রশ্নব্যাংক", "সর্বশেষ ভর্তি পরীক্ষার ব্যাখ্যাসহ সমাধান", "2026", "University of Dhaka", "uni-du-ka.pdf", "/static/images/cards/uni-du.png", 0, 0, 0, 0, 0, "university-admission", 1),
        ("buet-ckruet-engineering-bank", "university-admission", "", "BUET ও CKRUET ইঞ্জিনিয়ারিং ভর্তি প্রশ্নব্যাংক", "উচ্চতর গণিত, পদার্থ ও রসায়ন লিখিত সমাধান", "2026", "BUET / CKRUET", "uni-du-ka.pdf", "/static/images/cards/uni-buet.png", 1, 299, 0, 0, 0, "university-admission", 2),
        ("medical-mbbs-dghs-bank", "university-admission", "", "মেডিকেল (MBBS) ভর্তি ২০ বছরের প্রশ্নব্যাংক", "DGHS জীববিজ্ঞান, রসায়ন, পদার্থ ও ইংরেজি", "2026", "DGHS Medical", "uni-medical.pdf", "/static/images/cards/uni-medical.png", 1, 249, 0, 0, 0, "university-admission", 3),
        ("gst-ru-cu-ju-cluster-bank", "university-admission", "", "GST গুচ্ছ, রাবি, চবি ও জাবি ভর্তি প্রশ্নব্যাংক", "সকল বিশ্ববিদ্যালয়ের সমন্বিত শর্টকাট সমাধান", "2026", "GST / RU / CU / JU", "uni-du-ka.pdf", "/static/images/cards/uni-gst.png", 1, 249, 0, 0, 0, "university-admission", 4),

        # Govt Job — DAILY ROTATION ITEMS (3 per category for BCS, Bank Job, Teacher, Police under Police & NSI)
        # BCS (3 rotating items)
        ("bcs-46th-preli-full", "bcs", "", "৪৬তম বিসিএস প্রিলিমিনারি পূর্ণাঙ্গ সমাধান (PDF)", "২০০ নম্বরের ব্যাখ্যাসহ নির্ভুল উত্তরপত্র", "2026", "BPSC", "bcs-46-preli.pdf", "/static/images/cards/bcs-46.png", 0, 0, 1, 0, 0, "govt-job", 1),
        ("bcs-45th-bangla-english", "bcs", "", "৪৫তম বিসিএস বাংলা ও ইংরেজি ডাইজেস্ট", "সাহিত্য, ব্যাকরণ ও ভোকাবুলারি স্পেশাল", "2025", "BPSC", "bcs-45-digest.pdf", "/static/images/cards/bcs-45.png", 1, 199, 1, 1, 0, "govt-job", 1),
        ("bcs-math-mental-ability", "bcs", "", "১০ম-৪৬তম বিসিএস গণিত ও মানসিক দক্ষতা ব্যাংক", "শর্টকাট টেকনিক ও ব্যাখ্যাসহ সমাধান", "2026", "BPSC", "bcs-math-gk.pdf", "/static/images/cards/bcs-math.png", 1, 199, 1, 2, 0, "govt-job", 1),

        # Bank Job (3 rotating items)
        ("bank-bangladesh-bank-ad", "bank-job", "", "বাংলাদেশ ব্যাংক (AD) বিগত বছরের প্রশ্নব্যাংক", "ম্যাথ, অ্যানালিটিক্যাল ও সাধারণ জ্ঞান সমাধান", "2026", "Bangladesh Bank", "bank-bb-ad.pdf", "/static/images/cards/bank-bb.png", 1, 199, 1, 0, 0, "govt-job", 2),
        ("bank-combined-9-senior-officer", "bank-job", "", "সমন্বিত ৯ ব্যাংক সিনিয়র অফিসার প্রশ্নব্যাংক", "প্রিলিমিনারি ও লিখিত পূর্ণাঙ্গ সমাধান", "2026", "Bankers Selection Committee", "bank-combined-9.pdf", "/static/images/cards/bank-combined.png", 1, 199, 1, 1, 0, "govt-job", 2),
        ("bank-sonali-rupali-cash", "bank-job", "", "সোনালী ও রূপালী ব্যাংক অফিসার ক্যাশ সলিউশন", "সাম্প্রতিক ব্যাংক নিয়োগ প্রশ্ন ও ব্যাখ্যা", "2025", "Sonali & Rupali Bank", "bank-sonali-rupali.pdf", "/static/images/cards/bank-sonali.png", 1, 179, 1, 2, 0, "govt-job", 2),

        # Teacher (3 rotating items)
        ("teacher-primary-assistant-2026", "teacher", "", "প্রাথমিক সহকারী শিক্ষক নিয়োগ প্রশ্নব্যাংক (২০১৫-২০২৬)", "১ম, ২য় ও ৩য় ধাপের পূর্ণাঙ্গ ব্যাখ্যাসহ সমাধান", "2026", "DPE Primary", "teacher-primary.pdf", "/static/images/cards/teacher-primary.png", 1, 149, 1, 0, 0, "govt-job", 3),
        ("teacher-18th-ntrca-preli", "teacher", "", "১৮তম NTRCA স্কুল ও কলেজ পর্যায় প্রশ্নব্যাংক", "বিগত সকল নিবন্ধন পরীক্ষার বিষয়ভিত্তিক সমাধান", "2026", "NTRCA", "teacher-ntrca-18.pdf", "/static/images/cards/teacher-ntrca.png", 1, 149, 1, 1, 0, "govt-job", 3),
        ("teacher-govt-high-school", "teacher", "", "সরকারি মাধ্যমিক বিদ্যালয় সহকারী শিক্ষক ব্যাংক", "বিপিএসসি নিয়োগ পরীক্ষার মডেল প্রশ্নপত্র", "2025", "DSHE / BPSC", "teacher-primary.pdf", "/static/images/cards/teacher-bcs-edu.png", 1, 149, 1, 2, 0, "govt-job", 3),

        # Police (under Police & NSI -> Police, 3 rotating items)
        ("police-si-recruitment-bank", "police-nsi", "police", "বাংলাদেশ পুলিশ সাব-ইন্সপেক্টর (SI) প্রশ্নব্যাংক", "ইংরেজি, বাংলা, গণিত ও মনস্তত্ত্ব সমাধান", "2026", "Bangladesh Police", "police-si-bank.pdf", "/static/images/cards/police-si.png", 1, 179, 1, 0, 0, "govt-job", 4),
        ("police-sergeant-written-mcq", "police-nsi", "police", "পুলিশ সার্জেন্ট নিয়োগ লিখিত ও MCQ সলিউশন", "বিগত ১০ বছরের প্রশ্ন ও প্রস্তুতি গাইড", "2026", "Bangladesh Police", "police-sergeant.pdf", "/static/images/cards/police-sergeant.png", 1, 179, 1, 1, 0, "govt-job", 4),
        ("police-constable-nsi-guide", "police-nsi", "police", "পুলিশ কনস্টেবল ও NSI ফিল্ড অফিসার গাইড", "সমন্বিত নিয়োগ প্রশ্নব্যাংক ও মডেল টেস্ট", "2026", "Police & NSI", "police-si-bank.pdf", "/static/images/cards/police-constable.png", 1, 149, 1, 2, 0, "govt-job", 4),
        # Also NSI item under Police & NSI
        ("nsi-assistant-director-bank", "police-nsi", "nsi", "NSI সহকারী পরিচালক (AD) ও জুনিয়র ফিল্ড অফিসার", "গোয়েন্দা সংস্থা নিয়োগ পরীক্ষার সমাধান", "2026", "NSI Bangladesh", "police-sergeant.pdf", "/static/images/cards/police-constable.png", 1, 199, 0, 0, 0, "", 0),

        # Remaining 6 Govt Job Categories (Judge, Engineer, BPSC, NBR, Power Sector, ACC)
        ("judge-17th-bjs-preli", "judge", "", "১৭তম বাংলাদেশ জুডিশিয়াল সার্ভিস (BJS) প্রিলি ব্যাংক", "দণ্ডবিধি, দেওয়ানি ও ফৌজদারি কার্যবিধি সমাধান", "2026", "BJSC", "job-judge-bjs.pdf", "/static/images/cards/job-judge.png", 1, 249, 0, 0, 0, "", 0),
        ("engineer-lged-bpdb-eee-civil", "engineer", "", "LGED, BPDB ও DESCO সহকারী প্রকৌশলী প্রশ্নব্যাংক", "BUET প্যাটার্ন EEE ও Civil টেকনিক্যাল সমাধান", "2026", "LGED / BPDB", "job-engineer-eee.pdf", "/static/images/cards/job-engineer.png", 1, 249, 0, 0, 0, "", 0),
        ("bpsc-9th-12th-noncadre", "bpsc", "", "BPSC ৯ম-১২তম গ্রেড নন-ক্যাডার প্রশ্নব্যাংক", "বিভিন্ন মন্ত্রণালয়ের বিগত ১০ বছরের সমাধান", "2026", "BPSC", "job-bpsc-noncadre.pdf", "/static/images/cards/job-bpsc.png", 1, 199, 0, 0, 0, "", 0),
        ("nbr-aro-vat-tax-bank", "nbr", "", "NBR সহকারী রাজস্ব কর্মকর্তা (ARO) ও ভ্যাট প্রশ্নব্যাংক", "কাস্টমস, এক্সাইজ ও আয়কর নিয়োগ সমাধান", "2026", "National Board of Revenue", "job-nbr-vat.pdf", "/static/images/cards/job-nbr.png", 1, 199, 0, 0, 0, "", 0),
        ("power-pgcb-dpdc-nesco", "power-sector", "", "PGCB, DPDC ও NESCO পাওয়ার সেক্টর প্রশ্নব্যাংক", "পাওয়ার সিস্টেম ও জেনারেল সেকশন সলিউশন", "2026", "Power Division BD", "job-power-pgcb.pdf", "/static/images/cards/job-power.png", 1, 199, 0, 0, 0, "", 0),
        ("acc-dudok-ad-dad-bank", "acc", "", "দুদক (ACC) সহকারী পরিচালক ও উপ-সহকারী পরিচালক ব্যাংক", "দুর্নীতি দমন কমিশন আইন ও জব সলিউশন", "2026", "ACC Bangladesh", "job-acc-ad.pdf", "/static/images/cards/job-acc.png", 1, 199, 0, 0, 0, "", 0),
    ]

    for row in docs_seed:
        cur.execute("""
            INSERT INTO documents (
                slug, category_slug, sub_category, title, subtitle, year, institution,
                pdf_filename, photocard_image, is_paid, price,
                is_daily_rotation_item, rotation_order, is_pinned,
                homepage_section, homepage_slot, preview_questions_json, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (*row, sample_preview_qs, now))

    # 5. Seed 4 Fixed Courses under Others -> Courses
    courses_seed = [
        (
            "web-development-with-ai",
            "Web Development with AI",
            "Build modern full-stack web apps using HTML, CSS, JavaScript, React & AI coding tools",
            "Engr. Arifuzzaman Khan",
            "12 Weeks • 36 Private Videos",
            "Beginner to Pro",
            2499,
            "/static/images/cards/course-web-ai.png",
            "মডার্ন ফুল-স্ট্যাক ওয়েব ডেভেলপমেন্ট এবং AI অ্যাসিস্ট্যান্ট ব্যবহার করে রিয়েল-ওয়ার্ল্ড প্রোজেক্ট, পোর্টফোলিও এবং ফ্রিল্যান্সিং মার্কেটপ্লেস প্রস্তুতি। কোর্সের সাথে থাকছে ভিউ-অনলি হ্যান্ডবুক PDF ও সার্টিফিকেট।",
            json.dumps([
                {"id": 1, "title": "Module 1: Modern HTML5 & Mobile-First CSS Grid", "duration": "24:15", "video_key": "web-ai-m1"},
                {"id": 2, "title": "Module 2: JavaScript ES6+ & Async APIs", "duration": "31:40", "video_key": "web-ai-m2"},
                {"id": 3, "title": "Module 3: Prompt Engineering & AI-Assisted UI Design", "duration": "28:10", "video_key": "web-ai-m3"},
                {"id": 4, "title": "Module 4: Backend REST APIs & SQLite/Postgres Databases", "duration": "36:25", "video_key": "web-ai-m4"},
                {"id": 5, "title": "Module 5: Integrating LLM APIs into Production Web Apps", "duration": "41:00", "video_key": "web-ai-m5"},
                {"id": 6, "title": "Module 6: Deployment, Performance & Career Capstone", "duration": "29:50", "video_key": "web-ai-m6"},
            ]),
            "course-web-ai-notes.pdf"
        ),
        (
            "cyber-security",
            "Cyber security",
            "Ethical hacking, network defense, OWASP Top 10 & SOC analyst career track",
            "Md. Sajidul Islam (CEH, OSCP)",
            "10 Weeks • 30 Private Videos",
            "Beginner to Intermediate",
            2999,
            "/static/images/cards/course-cyber.png",
            "বাংলাদেশ ও আন্তর্জাতিক সাইবার সিকিউরিটি ক্যারিয়ারের জন্য নেটওয়ার্ক সিকিউরিটি, লিনাক্স, OWASP Top 10 ভালনারেবিলিটি অ্যাসেসমেন্ট এবং হ্যান্ডস-অন ল্যাব ম্যানুয়াল।",
            json.dumps([
                {"id": 1, "title": "Module 1: Networking Fundamentals & TCP/IP Packet Analysis", "duration": "26:30", "video_key": "cyber-m1"},
                {"id": 2, "title": "Module 2: Linux Security & Command Line Mastery", "duration": "33:15", "video_key": "cyber-m2"},
                {"id": 3, "title": "Module 3: OWASP Top 10 Web Application Security", "duration": "38:45", "video_key": "cyber-m3"},
                {"id": 4, "title": "Module 4: Authentication, Cryptography & Zero-Trust", "duration": "29:20", "video_key": "cyber-m4"},
                {"id": 5, "title": "Module 5: SOC Monitoring, SIEM Logs & Incident Response", "duration": "35:00", "video_key": "cyber-m5"},
                {"id": 6, "title": "Module 6: Bug Bounty Reporting & Career Roadmap", "duration": "27:10", "video_key": "cyber-m6"},
            ]),
            "course-cyber-notes.pdf"
        ),
        (
            "python",
            "Python",
            "Master Python programming, task automation, data analysis & backend scripting",
            "Dr. Tasnim Chowdhury",
            "8 Weeks • 28 Private Videos",
            "Zero to Job-Ready",
            1999,
            "/static/images/cards/course-python.png",
            "শূন্য থেকে প্রফেশনাল পাইথন প্রোগ্রামিং, ফাইল ও এক্সেল অটোমেশন, ডেটা অ্যানালাইসিস এবং এপিআই ডেভেলপমেন্ট—বাংলায় সহজ উদাহরণসহ।",
            json.dumps([
                {"id": 1, "title": "Module 1: Python Syntax, Variables & Control Flow", "duration": "22:10", "video_key": "py-m1"},
                {"id": 2, "title": "Module 2: Data Structures, Functions & Modules", "duration": "30:05", "video_key": "py-m2"},
                {"id": 3, "title": "Module 3: Object-Oriented Python & Error Handling", "duration": "27:40", "video_key": "py-m3"},
                {"id": 4, "title": "Module 4: Working with Files, CSV, JSON & SQLite", "duration": "34:15", "video_key": "py-m4"},
                {"id": 5, "title": "Module 5: Automation Scripts & Web APIs", "duration": "32:50", "video_key": "py-m5"},
                {"id": 6, "title": "Module 6: Data Analysis Mini-Project & Certificate Test", "duration": "25:30", "video_key": "py-m6"},
            ]),
            "course-python-notes.pdf"
        ),
        (
            "microsoft-office",
            "Microsoft Office",
            "Complete MS Word, Advanced Excel Formulas, Pivot Tables & PowerPoint for Govt/Corporate Jobs",
            "Rafiqul Alam (MOS Certified)",
            "6 Weeks • 24 Private Videos",
            "Essential Office Mastery",
            1299,
            "/static/images/cards/course-office.png",
            "সরকারি ও বেসরকারি চাকরির কম্পিউটার প্র্যাকটিক্যাল পরীক্ষা এবং অফিসিয়াল কাজের জন্য MS Word, Advanced Excel (XLOOKUP, Pivot, Dashboard) ও PowerPoint।",
            json.dumps([
                {"id": 1, "title": "Module 1: MS Word Bangla/English Official Formatting & Mail Merge", "duration": "21:00", "video_key": "off-m1"},
                {"id": 2, "title": "Module 2: Excel Essentials, Tables & Conditional Formatting", "duration": "28:20", "video_key": "off-m2"},
                {"id": 3, "title": "Module 3: Advanced Formulas (IF, VLOOKUP, XLOOKUP, INDEX-MATCH)", "duration": "37:15", "video_key": "off-m3"},
                {"id": 4, "title": "Module 4: Pivot Tables, Charts & Executive Dashboards", "duration": "33:40", "video_key": "off-m4"},
                {"id": 5, "title": "Module 5: High-Impact PowerPoint Presentations & Infographics", "duration": "26:10", "video_key": "off-m5"},
                {"id": 6, "title": "Module 6: Govt. Job Computer Practical Exam Simulation", "duration": "24:45", "video_key": "off-m6"},
            ]),
            "course-office-notes.pdf"
        ),
    ]
    for row in courses_seed:
        cur.execute("""
            INSERT INTO courses (slug, title, subtitle, instructor, duration, level, price, photocard_image, description, syllabus_json, pdf_filename, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (*row, now))

    # 6. Seed Mock Tests across categories (including 1 unpublished Admin/Editor-only draft to verify RBAC!)
    bcs_questions = [
        {"q": "বাংলাদেশের সংবিধানের কোন অনুচ্ছেদে 'আইনের দৃষ্টিতে সমতা' নিশ্চিত করা হয়েছে?", "opts": ["অনুচ্ছেদ ২৬", "অনুচ্ছেদ ২৭", "অনুচ্ছেদ ২৮", "অনুচ্ছেদ ৩২"], "ans": 1, "exp": "সংবিধানের ২৭ নং অনুচ্ছেদে বলা হয়েছে সকল নাগরিক আইনের দৃষ্টিতে সমান এবং আইনের সমান আশ্রয় লাভের অধিকারী।"},
        {"q": "পদ্মা বহুমুখী সেতুর মূল সেতুর দৈর্ঘ্য কত কিলোমিটার?", "opts": ["৫.৯৫ কি.মি.", "৬.১৫ কি.মি.", "৬.৪৫ কি.মি.", "৭.১০ কি.মি."], "ans": 1, "exp": "পদ্মা মূল সেতুর দৈর্ঘ্য ৬.১৫ কিলোমিটার এবং প্রস্থ ১৮.১০ মিটার।"},
        {"q": "যদি x + 1/x = 5 হয়, তবে x² + 1/x² এর মান কত?", "opts": ["21", "23", "25", "27"], "ans": 1, "exp": "x² + 1/x² = (x + 1/x)² - 2 = 25 - 2 = 23।"},
        {"q": "Choose the correct synonym of 'Ubiquitous':", "opts": ["Rare", "Omnipresent", "Temporary", "Hidden"], "ans": 1, "exp": "Ubiquitous means present, appearing, or found everywhere (Omnipresent)."},
        {"q": "ঐতিহাসিক ছয় দফা দাবি কোন সালে পেশ করা হয়?", "opts": ["১৯৫৪", "১৯৬২", "১৯৬৬", "১৯৬৯"], "ans": 2, "exp": "১৯৬৬ সালের ৫-৬ ফেব্রুয়ারি লাহোরে ছয় দফা দাবি উত্থাপন করা হয়।"},
        {"q": "কোনটি বাংলা সাহিত্যের প্রাচীনতম নিদর্শন?", "opts": ["শ্রীকৃষ্ণকীর্তন", "চর্যাপদ", "মঙ্গলকাব্য", "পদাবলী"], "ans": 1, "exp": "চর্যাপদ বাংলা ভাষা ও সাহিত্যের প্রাচীনতম নিদর্শন, যা ১৯০৭ সালে হরপ্রসাদ শাস্ত্রী আবিষ্কার করেন।"},
        {"q": "Which river is known as the Jamuna after entering Bangladesh?", "opts": ["Ganges", "Brahmaputra", "Meghna", "Surma"], "ans": 1, "exp": "The main distributary of the Brahmaputra enters Bangladesh as the Jamuna."},
        {"q": "একটি ত্রিভুজের তিনটি কোণের সমষ্টি কত ডিগ্রি?", "opts": ["৯০°", "১৮০°", "২৭০°", "৩৬০°"], "ans": 1, "exp": "ইউক্লিডীয় জ্যামিতিতে যেকোনো ত্রিভুজের তিন কোণের সমষ্টি ১৮০°।"},
        {"q": "কম্পিউটারের স্থায়ী স্মৃতিশক্তি (Non-volatile memory) কোনটি?", "opts": ["RAM", "Cache", "ROM", "Register"], "ans": 2, "exp": "ROM (Read Only Memory) বিদ্যুৎ চলে গেলেও ডেটা ধরে রাখে।"},
        {"q": "বাংলাদেশ কত সালে জাতিসংঘের সদস্যপদ লাভ করে?", "opts": ["১৯৭২", "১৯৭৩", "১৯৭৪", "১৯৭৫"], "ans": 2, "exp": "১৭ সেপ্টেম্বর ১৯৭৪ সালে বাংলাদেশ জাতিসংঘের ১৩৬তম সদস্য হিসেবে যোগ দেয়।"},
    ]

    bank_questions = [
        {"q": "Which institution regulates scheduled commercial banks in Bangladesh?", "opts": ["BSEC", "Bangladesh Bank", "NBR", "Ministry of Commerce"], "ans": 1, "exp": "Bangladesh Bank is the central bank and regulatory authority under Bangladesh Bank Order 1972."},
        {"q": "A shopkeeper buys an item for BDT 800 and sells it at a 25% profit. What is the selling price?", "opts": ["BDT 950", "BDT 1000", "BDT 1025", "BDT 1050"], "ans": 1, "exp": "800 + 25% of 800 = 800 + 200 = BDT 1000."},
        {"q": "What does 'RTGS' stand for in banking?", "opts": ["Real Time Gross Settlement", "Rapid Transfer Gateway System", "Reserve Treasury General System", "Real Transaction Global Service"], "ans": 0, "exp": "RTGS stands for Real Time Gross Settlement."},
        {"q": "Find the missing number in the series: 3, 7, 15, 31, ?", "opts": ["47", "55", "63", "65"], "ans": 2, "exp": "Each term is 2*prev + 1: 31*2 + 1 = 63."},
        {"q": "If 12 workers complete a project in 15 days, how many days will 18 workers take?", "opts": ["8 days", "10 days", "12 days", "14 days"], "ans": 1, "exp": "Total work = 12 * 15 = 180 worker-days. 180 / 18 = 10 days."},
        {"q": "Which one is a liability for a commercial bank?", "opts": ["Loans disbursed", "Customer deposits", "Cash in vault", "Treasury bills held"], "ans": 1, "exp": "Customer deposits must be repaid on demand/maturity, so they are liabilities."},
    ]

    uni_questions = [
        {"q": "নিউটনের কোন সূত্র থেকে বলের সংজ্ঞা পাওয়া যায়?", "opts": ["প্রথম সূত্র", "দ্বিতীয় সূত্র", "তৃতীয় সূত্র", "মহাকর্ষ সূত্র"], "ans": 0, "exp": "নিউটনের প্রথম সূত্র জড়তা ও বলের গুণগত সংজ্ঞা প্রদান করে।"},
        {"q": "H₂SO₄ যৌগে সালফার (S)-এর জারণ সংখ্যা কত?", "opts": ["+2", "+4", "+6", "-2"], "ans": 2, "exp": "2(+1) + x + 4(-2) = 0 => x = +6।"},
        {"q": "মানবদেহের বৃহত্তম গ্রন্থি কোনটি?", "opts": ["অগ্ন্যাশয়", "যকৃত (Liver)", "থাইরয়েড", "পিটুইটারি"], "ans": 1, "exp": "যকৃত (Liver) মানবদেহের সবচেয়ে বড় গ্রন্থি।"},
        {"q": "d/dx (sin 2x) = ?", "opts": ["cos 2x", "2 cos 2x", "-2 cos 2x", "2 sin 2x"], "ans": 1, "exp": "চেইন রুল অনুযায়ী d/dx(sin 2x) = cos(2x) * 2 = 2 cos 2x।"},
        {"q": "Choose the grammatically correct sentence:", "opts": ["He insisted to go there.", "He insisted on going there.", "He insisted for going there.", "He insisted in going there."], "ans": 1, "exp": "'Insist' takes the preposition 'on' followed by a gerund."},
        {"q": "আলোর প্রতিসরণের সূত্র আবিষ্কার করেন কে?", "opts": ["নিউটন", "স্নেল", "হাইগেন্স", "ফ্যারাডে"], "ans": 1, "exp": "ডাচ বিজ্ঞানী উইলেব্রোর্ড স্নেল আলোর প্রতিসরণের সূত্র আবিষ্কার করেন।"},
    ]

    mock_seeds = [
        ("bcs-live-model-test-1", "bcs", "৪৭তম বিসিএস প্রিলিমিনারি লাইভ মডেল টেস্ট #০১", "পূর্ণাঙ্গ OMR শীট ও নেগেটিভ মার্কিং (০.২৫)", 15, 10, 0.25, 1, 1, bcs_questions),
        ("bcs-full-subject-final", "bcs", "BCS Full Subject Final Mock Test #02", "বাংলা, ইংরেজি, গণিত ও বাংলাদেশ বিষয়াবলি", 20, 10, 0.25, 1, 0, bcs_questions),
        ("bcs-admin-unpublished-draft", "bcs", "[DRAFT] ৪৮তম বিসিএস স্পেশাল (Unpublished Admin Section)", "শুধুমাত্র Admin ও Editor-দের জন্য সংরক্ষিত", 20, 10, 0.25, 0, 0, bcs_questions),
        ("bank-ad-combined-mock-1", "bank-job", "Bangladesh Bank AD & Combined 9 Bank Mock Test #01", "Math, Analytical & Banking GK OMR Test", 15, 6, 0.25, 1, 0, bank_questions),
        ("teacher-primary-ntrca-mock-1", "teacher", "Primary Assistant Teacher & 18th NTRCA Model Test #01", "সর্বশেষ সিলেবাস অনুযায়ী লাইভ মডেল টেস্ট", 15, 10, 0.25, 1, 0, bcs_questions),
        ("police-si-nsi-mock-1", "police-nsi", "Police SI & NSI Recruitment Mock Test #01", "General Knowledge, English & Math OMR", 15, 10, 0.25, 1, 0, bcs_questions),
        ("uni-du-ka-medical-mock-1", "university-admission", "DU Ka-Unit & Medical Admission Mock Test #01", "Physics, Chemistry, Biology & Math OMR", 15, 6, 0.25, 1, 1, uni_questions),
        ("ssc-science-model-mock-1", "ssc-test-paper", "SSC 2026 Science Board Standard MCQ Mock Test", "All Board MCQ Practice with Auto-Scoring", 15, 6, 0.0, 1, 0, uni_questions),
        ("hsc-science-model-mock-1", "hsc-test-paper", "HSC 2026 Science Board Standard MCQ Mock Test", "Physics, Chemistry & Higher Math OMR", 15, 6, 0.0, 1, 0, uni_questions),
        ("scholarship-class8-mock-1", "scholarship", "Junior Scholarship & Cadet Admission Mock Test #01", "Class 5-8 Scholarship OMR Assessment", 15, 6, 0.0, 1, 0, uni_questions),
        ("judge-bjs-preli-mock-1", "judge", "18th BJS Assistant Judge Preliminary Mock Test", "Law, Constitution & General Section", 15, 10, 0.25, 1, 0, bcs_questions),
        ("engineer-eee-civil-mock-1", "engineer", "LGED / BPDB Assistant Engineer Mock Test #01", "Technical & General Engineering MCQ", 15, 6, 0.25, 1, 0, uni_questions),
        ("bpsc-noncadre-mock-1", "bpsc", "BPSC 9th-12th Grade Non-Cadre Mock Test #01", "Full Ministry Standard OMR Test", 15, 10, 0.25, 1, 0, bcs_questions),
        ("nbr-vat-tax-mock-1", "nbr", "NBR ARO & VAT Inspector Mock Test #01", "Revenue, Math & English OMR Set", 15, 6, 0.25, 1, 0, bank_questions),
        ("power-pgcb-dpdc-mock-1", "power-sector", "PGCB & DPDC Power Sector Mock Test #01", "Aptitude & Engineering Model Test", 15, 6, 0.25, 1, 0, uni_questions),
        ("acc-dudok-ad-mock-1", "acc", "ACC (দুদক) AD & DAD Mock Test #01", "General & Analytical OMR Test", 15, 10, 0.25, 1, 0, bcs_questions),
    ]
    for slug, cat, title, sub, dur, marks, neg, pub, free_demo, qs in mock_seeds:
        cur.execute("""
            INSERT INTO mock_tests (slug, category_slug, title, subtitle, duration_minutes, total_marks, negative_marking, is_published, is_free_demo, questions_json, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (slug, cat, title, sub, dur, marks, neg, pub, free_demo, json.dumps(qs, ensure_ascii=False), now))

    # 7. Seed Demo Student Active BCS Subscription + Sample Payment + Affiliate Record
    exp_date = (datetime.now(timezone.utc) + timedelta(days=360)).strftime("%Y-%m-%dT%H:%M:%SZ")
    trx1 = generate_trx_id("PBD")
    cur.execute("""
        INSERT INTO payments (trx_id, user_id, item_type, item_key, item_title, category_slug, base_amount, subscriber_discount, affiliate_discount, voucher_used, net_amount, currency, gateway, status, terms_accepted, created_at)
        VALUES (?, 3, 'category_sub', 'bcs', 'BCS Category Subscription (1 Year)', 'bcs', 699, 0, 0, 0, 699, 'BDT', 'bKash', 'paid', 1, ?)
    """, (trx1, now))
    pay1_id = cur.lastrowid
    cur.execute("""
        INSERT INTO subscriptions (user_id, item_type, item_key, item_title, category_slug, status, started_at, expires_at, payment_id)
        VALUES (3, 'category_sub', 'bcs', 'BCS Category Subscription (1 Year)', 'bcs', 'active', ?, ?, ?)
    """, (now, exp_date, pay1_id))

    # Approved Demo Affiliate (user_id = 4)
    cur.execute("""
        INSERT INTO affiliates (
            user_id, ref_code, coupon_code, payout_holder_name, mobile, email, district,
            channels_json, channel_url, target_categories_json, payout_method, payout_mobile,
            status, clicks, created_at, approved_at
        ) VALUES (
            4, 'FARHANA15', 'PROSNO10', 'Farhana Akter', '01711000004', 'affiliate@prosnobd.com', 'Khulna',
            '["Facebook Page","YouTube","Telegram"]', 'https://facebook.com/prosnobdstudygroup',
            '["bcs","bank-job","university-admission"]', 'bKash', '01711000004',
            'approved', 142, ?, ?
        )
    """, (now, now))
    aff_id = cur.lastrowid

    # Seed one matured affiliate commission so affiliate dashboard shows live numbers
    matured_past = (datetime.now(timezone.utc) - timedelta(days=2)).strftime("%Y-%m-%dT%H:%M:%SZ")
    cur.execute("""
        INSERT INTO affiliate_commissions (affiliate_id, payment_id, buyer_user_id, net_sale_amount, commission_rate, commission_amount, status, matures_at, created_at)
        VALUES (?, ?, 3, 699, 15, 104.85, 'matured', ?, ?)
    """, (aff_id, pay1_id, matured_past, now))

    # 8. Seed Ad Slots (default animated prosnobd PNG across every section)
    ad_slots = [
        ("home-after-scholarship", "Homepage: After Scholarship 2x2"),
        ("home-after-test-papers", "Homepage: After SSC & HSC Test Papers 2x2"),
        ("home-after-university", "Homepage: After University Admission 2x2"),
        ("home-after-govt-job", "Homepage: After Govt. Job 2x2"),
        ("home-after-others", "Homepage: After Others (Courses) 2x2"),
        ("category-after-header", "Category Page: After Hero / Overview"),
        ("category-after-questions", "Category Page: After Questions & PDFs"),
        ("courses-after-grid", "Courses Listing: After Courses Grid"),
        ("course-detail-after-overview", "Course Detail: After Overview & Syllabus"),
        ("course-detail-after-resources", "Course Detail: After Video & PDF Section"),
        ("mock-landing-after-selector", "Mock Test Landing: After Category Portal"),
        ("mock-landing-after-packages", "Mock Test Landing: After Exam List"),
        ("affiliate-after-steps", "Affiliate Page: After How It Works"),
    ]
    for sid, lbl in ad_slots:
        cur.execute("""
            INSERT INTO ad_slots (slot_id, label, mode, image_url, link_url, script_html, is_enabled, updated_at)
            VALUES (?, ?, 'default_brand', '/static/images/prosnobd-ad-banner.png', '/others/courses', '', 1, ?)
        """, (sid, lbl, now))

    # 9. Seed Legal Pages (Editable in Admin Panel)
    cur.execute("INSERT INTO legal_pages (slug, title, content_html, updated_at) VALUES (?, ?, ?, ?)",
                ("terms-and-conditions", "Terms & Conditions", LEGAL_TERMS_HTML.strip(), now))
    cur.execute("INSERT INTO legal_pages (slug, title, content_html, updated_at) VALUES (?, ?, ?, ?)",
                ("refund-policy", "Cancellation & Refund Policy", LEGAL_REFUND_HTML.strip(), now))
    cur.execute("INSERT INTO legal_pages (slug, title, content_html, updated_at) VALUES (?, ?, ?, ?)",
                ("privacy-policy", "Privacy Policy", LEGAL_PRIVACY_HTML.strip(), now))

    # 10. Seed Initial Notification Log
    cur.execute("""
        INSERT INTO notifications (user_id, channel, recipient, event_type, subject, message, status, created_at)
        VALUES (3, 'email+sms', 'student@prosnobd.com / 01711000003', 'payment_confirmed',
                'Payment Confirmed — BCS Subscription', 'Your payment of BDT 699 (TrxID: ' || ? || ') is confirmed. Valid for 1 year.', 'sent', ?)
    """, (trx1, now))

    conn.commit()


def ensure_seven_sections(conn):
    """Idempotent migration ensuring dedicated SSC (4 cards), HSC (4 cards), and all 7 homepage AdSlots exist."""
    cur = conn.cursor()
    now = now_utc_iso()
    sample_preview_qs = json.dumps([
        {"q": "বাংলাদেশের সংবিধানের কোন অনুচ্ছেদে আইনের দৃষ্টিতে সমতার কথা বলা হয়েছে?", "options": ["অনুচ্ছেদ ২৬", "অনুচ্ছেদ ২৭", "অনুচ্ছেদ ২৮", "অনুচ্ছেদ ৩১"], "answer": "অনুচ্ছেদ ২৭"},
        {"q": "যদি x + 1/x = 4 হয়, তবে x² + 1/x² এর মান কত?", "options": ["12", "14", "16", "18"], "answer": "14"},
        {"q": "ঐতিহাসিক ছয় দফা দাবি কোন সালে ঘোষণা করা হয়?", "options": ["১৯৫২", "১৯৬২", "১৯৬৬", "১৯৬৯"], "answer": "১৯৬৬"},
    ], ensure_ascii=False)

    extra_docs = [
        # Dedicated SSC Section (4 cards)
        ("ssc-science-board-guide", "ssc-test-paper", "", "SSC বিজ্ঞান বিভাগ বোর্ড প্রশ্নব্যাংক ২০২৬", "পদার্থ, রসায়ন, উচ্চতর গণিত ও জীববিজ্ঞান", "2026", "All Education Boards", "ssc-science-2026.pdf", "/static/images/cards/tp-ssc-sci.png", 0, 0, 0, 0, 0, "ssc", 1),
        ("ssc-commerce-board-guide", "ssc-test-paper", "", "SSC ব্যবসায় শিক্ষা পূর্ণাঙ্গ বোর্ড সমাধান", "হিসাববিজ্ঞান, ফিন্যান্স ও ব্যবসায় উদ্যোগ", "2026", "All Education Boards", "ssc-science-2026.pdf", "/static/images/cards/tp-ssc-bus.png", 1, 199, 0, 0, 0, "ssc", 2),
        ("ssc-humanities-board-guide", "ssc-test-paper", "", "SSC মানবিক বিভাগ বোর্ড প্রশ্ন ও সাজেশন", "ইতিহাস, পৌরনীতি, ভূগোল ও অর্থনীতি", "2026", "All Education Boards", "ssc-science-2026.pdf", "/static/images/cards/ssc-hum.png", 1, 179, 0, 0, 0, "ssc", 3),
        ("ssc-bangla-english-ict", "ssc-test-paper", "", "SSC বাংলা, ইংরেজি ও ICT কমন সাজেশন", "সকল বোর্ডের MCQ ও সৃজনশীল গাইড", "2026", "NCTB All Boards", "ssc-science-2026.pdf", "/static/images/cards/ssc-common.png", 1, 149, 0, 0, 0, "ssc", 4),
        # Dedicated HSC Section (4 cards)
        ("hsc-science-board-guide", "hsc-test-paper", "", "HSC বিজ্ঞান বিভাগ পূর্ণাঙ্গ বোর্ড ব্যাংক ২০২৬", "উচ্চতর গণিত, পদার্থ, রসায়ন ও জীববিজ্ঞান", "2026", "All Education Boards", "hsc-science-2026.pdf", "/static/images/cards/tp-hsc-sci.png", 0, 0, 0, 0, 0, "hsc", 1),
        ("hsc-humanities-board-guide", "hsc-test-paper", "", "HSC মানবিক বিভাগ বোর্ড সমাধান ও সাজেশন", "অর্থনীতি, পৌরনীতি, ইতিহাস ও যুক্তিবিদ্যা", "2026", "All Education Boards", "hsc-science-2026.pdf", "/static/images/cards/tp-hsc-hum.png", 1, 199, 0, 0, 0, "hsc", 2),
        ("hsc-commerce-board-guide", "hsc-test-paper", "", "HSC ব্যবসায় শিক্ষা মাস্টার প্রশ্নব্যাংক", "হিসাববিজ্ঞান, ফিন্যান্স ও উৎপাদন ব্যবস্থাপনা", "2026", "All Education Boards", "hsc-science-2026.pdf", "/static/images/cards/hsc-bus.png", 1, 199, 0, 0, 0, "hsc", 3),
        ("hsc-bangla-english-ict", "hsc-test-paper", "", "HSC বাংলা, ইংরেজি ও ICT কমপ্লিট ব্যাংক", "সব বিভাগের আবশ্যিক বিষয়ের বোর্ড সমাধান", "2026", "NCTB All Boards", "hsc-science-2026.pdf", "/static/images/cards/hsc-common.png", 1, 179, 0, 0, 0, "hsc", 4),
    ]
    for row in extra_docs:
        cur.execute("""
            INSERT OR IGNORE INTO documents (
                slug, category_slug, sub_category, title, subtitle, year, institution,
                pdf_filename, photocard_image, is_paid, price,
                is_daily_rotation_item, rotation_order, is_pinned,
                homepage_section, homepage_slot, preview_questions_json, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (*row, sample_preview_qs, now))

    extra_ads = [
        ("home-after-ssc", "Homepage: After SSC 2x2"),
        ("home-after-hsc", "Homepage: After HSC 2x2"),
        ("home-after-admission", "Homepage: After Admission Test 2x2"),
    ]
    for sid, lbl in extra_ads:
        cur.execute("""
            INSERT OR IGNORE INTO ad_slots (slot_id, label, mode, image_url, link_url, script_html, is_enabled, updated_at)
            VALUES (?, ?, 'default_brand', '/static/images/prosnobd-ad-banner.png', '/others/courses', '', 1, ?)
        """, (sid, lbl, now))
    conn.commit()


def ensure_user_profile_columns(conn):
    """Idempotent migration adding address, institution_name & is_active columns to users table."""
    cols = {r[1] for r in conn.execute("PRAGMA table_info(users)").fetchall()}
    if "address" not in cols:
        conn.execute("ALTER TABLE users ADD COLUMN address TEXT DEFAULT ''")
    if "institution_name" not in cols:
        conn.execute("ALTER TABLE users ADD COLUMN institution_name TEXT DEFAULT ''")
    if "is_active" not in cols:
        conn.execute("ALTER TABLE users ADD COLUMN is_active INTEGER NOT NULL DEFAULT 1")
    conn.commit()


def ensure_academic_taxonomy_docs(conn):
    """Idempotent migration adding subject & board columns and seeding sample papers for Scholarship Class 5/8 and SSC/HSC groups & years."""
    cols = {r[1] for r in conn.execute("PRAGMA table_info(documents)").fetchall()}
    if "subject" not in cols:
        conn.execute("ALTER TABLE documents ADD COLUMN subject TEXT DEFAULT ''")
    if "board" not in cols:
        conn.execute("ALTER TABLE documents ADD COLUMN board TEXT DEFAULT 'All Boards'")

    now = now_utc_iso()
    sample_qs = json.dumps([
        {"q": "বাংলাদেশের সংবিধানের কোন অনুচ্ছেদে আইনের দৃষ্টিতে সমতার কথা বলা হয়েছে?", "options": ["অনুচ্ছেদ ২৬", "অনুচ্ছেদ ২৭", "অনুচ্ছেদ ২৮", "অনুচ্ছেদ ৩১"], "answer": "অনুচ্ছেদ ২৭"},
        {"q": "যদি x + 1/x = 4 হয়, তবে x² + 1/x² এর মান কত?", "options": ["12", "14", "16", "18"], "answer": "14"},
    ], ensure_ascii=False)

    # Seed representative question papers across Class 5, Class 8, and SSC/HSC groups (2024, 2025, 2026)
    taxonomy_docs = [
        # Scholarship Class 5 (all 5 subjects)
        ("sch-c5-bangla-2026", "scholarship", "class-5", "bangla", "All Boards", "Class 5 বাংলা বৃত্তি মডেল প্রশ্নব্যাংক ২০২৬", "গদ্যাংশ, পদ্যাংশ ও ব্যাকরণ পূর্ণাঙ্গ সমাধান", "2026", "DPE Bangladesh", "scholarship-class8.pdf", "/static/images/cards/sch-class5.png", 0, 0),
        ("sch-c5-english-2026", "scholarship", "class-5", "english", "All Boards", "Class 5 English Scholarship Solved Bank", "Seen/Unseen Passage, Grammar & Composition", "2026", "DPE Bangladesh", "scholarship-class8.pdf", "/static/images/cards/sch-class5.png", 1, 99),
        ("sch-c5-math-2026", "scholarship", "class-5", "math", "All Boards", "Class 5 গণিত বৃত্তি স্পেশাল শর্টকাট সমাধান", "যোগ্যতাভিত্তিক অঙ্ক ও সৃজনশীল সেট", "2026", "DPE Bangladesh", "scholarship-class8.pdf", "/static/images/cards/sch-olympiad.png", 1, 99),
        ("sch-c5-science-2026", "scholarship", "class-5", "science", "All Boards", "Class 5 প্রাথমিক বিজ্ঞান বৃত্তি প্রশ্নব্যাংক", "অধ্যায়ভিত্তিক সংক্ষিপ্ত ও কাঠামোবদ্ধ প্রশ্ন", "2026", "DPE Bangladesh", "scholarship-class8.pdf", "/static/images/cards/sch-cadet.png", 1, 99),
        ("sch-c5-bgs-2026", "scholarship", "class-5", "bgs", "All Boards", "Class 5 বাংলাদেশ ও বিশ্বপরিচয় (BGS) বৃত্তি ব্যাংক", "বিগত ১০ বছরের বোর্ড স্ট্যান্ডার্ড সমাধান", "2026", "DPE Bangladesh", "scholarship-class8.pdf", "/static/images/cards/sch-class5.png", 1, 99),

        # Scholarship Class 8 (all 5 subjects)
        ("sch-c8-bangla-2026", "scholarship", "class-8", "bangla", "All Boards", "Class 8 বাংলা জুনিয়র বৃত্তি প্রশ্নব্যাংক ২০২৬", "সৃজনশীল ও বহুনির্বাচনি ব্যাখ্যাসহ সমাধান", "2026", "NCTB Board", "scholarship-class8.pdf", "/static/images/cards/sch-class8.png", 0, 0),
        ("sch-c8-english-2026", "scholarship", "class-8", "english", "All Boards", "Class 8 English Junior Scholarship Guide", "Grammar, Writing & Model Question Sets", "2026", "NCTB Board", "scholarship-class8.pdf", "/static/images/cards/sch-class8.png", 1, 129),
        ("sch-c8-math-2026", "scholarship", "class-8", "math", "All Boards", "Class 8 গণিত জুনিয়র বৃত্তি পূর্ণাঙ্গ সমাধান", "পাটিগণিত, বীজগণিত ও জ্যামিতি মডেল ব্যাংক", "2026", "NCTB Board", "scholarship-class8.pdf", "/static/images/cards/sch-olympiad.png", 1, 129),
        ("sch-c8-science-2026", "scholarship", "class-8", "science", "All Boards", "Class 8 বিজ্ঞান জুনিয়র বৃত্তি প্রশ্নব্যাংক", "অধ্যায়ভিত্তিক MCQ ও সৃজনশীল সমাধান", "2026", "NCTB Board", "scholarship-class8.pdf", "/static/images/cards/sch-cadet.png", 1, 129),
        ("sch-c8-bgs-2026", "scholarship", "class-8", "bgs", "All Boards", "Class 8 BGS (বাংলাদেশ ও বিশ্বপরিচয়) বৃত্তি ব্যাংক", "মুক্তিযুদ্ধ, ভূগোল ও নাগরিক বিজ্ঞান সমাধান", "2026", "NCTB Board", "scholarship-class8.pdf", "/static/images/cards/sch-class8.png", 1, 129),

        # SSC Common Subjects (2024, 2025, 2026 samples)
        ("ssc-com-b1-2026", "ssc-test-paper", "common-subjects", "bangla-1st-paper", "Dhaka Board", "SSC 2026 বাংলা ১ম পত্র বোর্ড প্রশ্ন সমাধান", "ঢাকা ও সকল বোর্ডের সৃজনশীল + MCQ", "2026", "Dhaka Board", "ssc-science-2026.pdf", "/static/images/cards/ssc-common.png", 0, 0),
        ("ssc-com-e1-2026", "ssc-test-paper", "common-subjects", "english-1st-paper", "All Boards", "SSC 2026 English 1st Paper All Board Solved", "Reading, Writing & Model Answers", "2026", "All Boards", "ssc-science-2026.pdf", "/static/images/cards/ssc-common.png", 1, 149),
        ("ssc-com-gm-2026", "ssc-test-paper", "common-subjects", "general-math", "Rajshahi Board", "SSC 2026 General Math Complete Board Bank", "Step-by-step CQ & MCQ Solutions", "2026", "Rajshahi Board", "ssc-science-2026.pdf", "/static/images/cards/tp-ssc-sci.png", 1, 149),
        ("ssc-com-ict-2025", "ssc-test-paper", "common-subjects", "ict", "Cumilla Board", "SSC 2025 ICT All Board MCQ Question Bank", "25/25 Guaranteed Short-Notes & Solved Sets", "2025", "Cumilla Board", "ssc-science-2026.pdf", "/static/images/cards/ssc-common.png", 0, 0),
        ("ssc-com-b1-2024", "ssc-test-paper", "common-subjects", "bangla-1st-paper", "Chattogram Board", "SSC 2024 বাংলা ১ম পত্র বোর্ড সমাধান", "২০২৪ সালের পূর্ণাঙ্গ বোর্ড প্রশ্ন ও ব্যাখ্যা", "2024", "Chattogram Board", "ssc-science-2026.pdf", "/static/images/cards/ssc-common.png", 0, 0),

        # SSC Science (2024, 2025, 2026)
        ("ssc-sci-phy-2026", "ssc-test-paper", "science", "physics", "Dhaka Board", "SSC 2026 Physics Board Question & Math Bank", "Creative + Formula Shortcuts + MCQ", "2026", "Dhaka Board", "ssc-science-2026.pdf", "/static/images/cards/tp-ssc-sci.png", 0, 0),
        ("ssc-sci-chem-2026", "ssc-test-paper", "science", "chemistry", "All Boards", "SSC 2026 Chemistry All Board Solved PDF", "Reactions, Stoichiometry & Board CQ", "2026", "All Boards", "ssc-science-2026.pdf", "/static/images/cards/tp-ssc-sci.png", 1, 149),
        ("ssc-sci-hm-2025", "ssc-test-paper", "science", "higher-math", "Sylhet Board", "SSC 2025 Higher Math Board Question Bank", "Geometry, Trigonometry & Algebra Solved", "2025", "Sylhet Board", "ssc-science-2026.pdf", "/static/images/cards/tp-ssc-sci.png", 0, 0),
        ("ssc-sci-bio-2024", "ssc-test-paper", "science", "biology", "Jashore Board", "SSC 2024 Biology Complete Board Solutions", "Diagram-focused CQ & Verified MCQ", "2024", "Jashore Board", "ssc-science-2026.pdf", "/static/images/cards/tp-ssc-sci.png", 0, 0),

        # SSC Commerce
        ("ssc-bus-acc-2026", "ssc-test-paper", "commerce", "accounting", "Dhaka Board", "SSC 2026 Accounting Board Question Bank", "Ledger, Trial Balance & Financial Statements", "2026", "Dhaka Board", "ssc-science-2026.pdf", "/static/images/cards/tp-ssc-bus.png", 0, 0),
        ("ssc-bus-fin-2025", "ssc-test-paper", "commerce", "finance", "All Boards", "SSC 2025 Finance & Banking Solved Bank", "Time Value of Money & Banking CQ/MCQ", "2025", "All Boards", "ssc-science-2026.pdf", "/static/images/cards/tp-ssc-bus.png", 1, 149),
        ("ssc-bus-be-2024", "ssc-test-paper", "commerce", "business-entrepreneurship", "Cumilla Board", "SSC 2024 Business Entrepreneurship Board Bank", "All Chapters Creative & MCQ Solved", "2024", "Cumilla Board", "ssc-science-2026.pdf", "/static/images/cards/tp-ssc-bus.png", 0, 0),

        # SSC Arts
        ("ssc-arts-his-2026", "ssc-test-paper", "arts", "history", "All Boards", "SSC 2026 History of Bangladesh & World Civilization", "All Education Boards CQ & MCQ Bank", "2026", "All Boards", "ssc-science-2026.pdf", "/static/images/cards/ssc-hum.png", 0, 0),
        ("ssc-arts-eco-2025", "ssc-test-paper", "arts", "economics", "Rajshahi Board", "SSC 2025 Economics Complete Board Solution", "Demand-Supply Graphs & Solved Papers", "2025", "Rajshahi Board", "ssc-science-2026.pdf", "/static/images/cards/ssc-hum.png", 1, 149),
        ("ssc-arts-geo-2024", "ssc-test-paper", "arts", "geography", "Dinajpur Board", "SSC 2024 Geography & Environment Solved Bank", "Map Questions & Full Board Solutions", "2024", "Dinajpur Board", "ssc-science-2026.pdf", "/static/images/cards/ssc-hum.png", 0, 0),

        # HSC Common Subjects
        ("hsc-com-b1-2026", "hsc-test-paper", "common-subjects", "bangla-1st-paper", "Dhaka Board", "HSC 2026 বাংলা ১ম পত্র বোর্ড প্রশ্নব্যাংক", "সকল বোর্ডের সৃজনশীল ও MCQ ব্যাখ্যাসহ", "2026", "Dhaka Board", "hsc-science-2026.pdf", "/static/images/cards/hsc-common.png", 0, 0),
        ("hsc-com-ict-2026", "hsc-test-paper", "common-subjects", "ict", "All Boards", "HSC 2026 ICT Number System, HTML, C & SQL Bank", "All Boards Practical + CQ + MCQ", "2026", "All Boards", "hsc-science-2026.pdf", "/static/images/cards/hsc-common.png", 1, 199),
        ("hsc-com-e1-2025", "hsc-test-paper", "common-subjects", "english-1st-paper", "Chattogram Board", "HSC 2025 English 1st Paper Board Solutions", "Flowchart, Summary & Writing Bank", "2025", "Chattogram Board", "hsc-science-2026.pdf", "/static/images/cards/hsc-common.png", 0, 0),
        ("hsc-com-ict-2024", "hsc-test-paper", "common-subjects", "ict", "Sylhet Board", "HSC 2024 ICT Full Board Question Bank", "Logic Gates, Database & C Programming", "2024", "Sylhet Board", "hsc-science-2026.pdf", "/static/images/cards/hsc-common.png", 0, 0),

        # HSC Science
        ("hsc-sci-p1-2026", "hsc-test-paper", "science", "physics-1st-paper", "Dhaka Board", "HSC 2026 Physics 1st Paper All Board Bank", "Vector, Newtonian Mechanics & Gravitation", "2026", "Dhaka Board", "hsc-science-2026.pdf", "/static/images/cards/tp-hsc-sci.png", 0, 0),
        ("hsc-sci-c1-2026", "hsc-test-paper", "science", "chemistry-1st-paper", "All Boards", "HSC 2026 Chemistry 1st Paper Solved Bank", "Qualitative & Quantitative Chemistry CQ/MCQ", "2026", "All Boards", "hsc-science-2026.pdf", "/static/images/cards/tp-hsc-sci.png", 1, 199),
        ("hsc-sci-hm1-2025", "hsc-test-paper", "science", "higher-math-1st-paper", "Rajshahi Board", "HSC 2025 Higher Math 1st Paper Board Bank", "Matrix, Calculus & Straight Lines", "2025", "Rajshahi Board", "hsc-science-2026.pdf", "/static/images/cards/tp-hsc-sci.png", 0, 0),
        ("hsc-sci-b1-2024", "hsc-test-paper", "science", "biology-1st-paper", "Cumilla Board", "HSC 2024 Biology 1st Paper (Botany) Solved", "Cell Division, Plant Physiology & Genetics", "2024", "Cumilla Board", "hsc-science-2026.pdf", "/static/images/cards/tp-hsc-sci.png", 0, 0),

        # HSC Commerce
        ("hsc-bus-a1-2026", "hsc-test-paper", "commerce", "accounting-1st-paper", "Dhaka Board", "HSC 2026 Accounting 1st Paper Board Bank", "Work Sheet, Depreciation & Financial Reports", "2026", "Dhaka Board", "hsc-science-2026.pdf", "/static/images/cards/hsc-bus.png", 0, 0),
        ("hsc-bus-f1-2025", "hsc-test-paper", "commerce", "finance-1st-paper", "All Boards", "HSC 2025 Finance, Banking & Insurance 1st Paper", "Capital Budgeting & Risk-Return Solved", "2025", "All Boards", "hsc-science-2026.pdf", "/static/images/cards/hsc-bus.png", 1, 199),
        ("hsc-bus-m1-2024", "hsc-test-paper", "commerce", "management-1st-paper", "Chattogram Board", "HSC 2024 Business Organization & Management 1st", "Complete Board CQ & MCQ Solutions", "2024", "Chattogram Board", "hsc-science-2026.pdf", "/static/images/cards/hsc-bus.png", 0, 0),

        # HSC Arts
        ("hsc-arts-h1-2026", "hsc-test-paper", "arts", "history-1st-paper", "All Boards", "HSC 2026 History 1st Paper Complete Board Bank", "All Education Boards CQ & MCQ Solved", "2026", "All Boards", "hsc-science-2026.pdf", "/static/images/cards/tp-hsc-hum.png", 0, 0),
        ("hsc-arts-e1-2026", "hsc-test-paper", "arts", "economics-1st-paper", "Dhaka Board", "HSC 2026 Economics 1st Paper Board Solution", "Microeconomics, Utility & Market Equilibrium", "2026", "Dhaka Board", "hsc-science-2026.pdf", "/static/images/cards/tp-hsc-hum.png", 1, 199),
        ("hsc-arts-l1-2025", "hsc-test-paper", "arts", "logic-1st-paper", "Rajshahi Board", "HSC 2025 Logic 1st Paper Board Question Bank", "Syllogism, Deductive Logic & Full MCQ", "2025", "Rajshahi Board", "hsc-science-2026.pdf", "/static/images/cards/tp-hsc-hum.png", 0, 0),
        ("hsc-arts-s1-2024", "hsc-test-paper", "arts", "sociology-1st-paper", "Sylhet Board", "HSC 2024 Sociology 1st Paper Solved Bank", "Social Institutions & Board Answers", "2024", "Sylhet Board", "hsc-science-2026.pdf", "/static/images/cards/tp-hsc-hum.png", 0, 0),
    ]

    for slug, cat, sub, subj, brd, title, subtitle, yr, inst, pdf_fn, img, paid, price in taxonomy_docs:
        conn.execute("""
            INSERT OR IGNORE INTO documents (
                slug, category_slug, sub_category, subject, board, title, subtitle, year, institution,
                pdf_filename, photocard_image, is_paid, price, preview_questions_json, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (slug, cat, sub, subj, brd, title, subtitle, yr, inst, pdf_fn, img, paid, price, sample_qs, now))
    conn.commit()


def ensure_admission_university_docs(conn):
    """Idempotent migration creating campus_slides table (if older DB) and seeding sample Admission Test papers across universities."""
    conn.execute("""
        CREATE TABLE IF NOT EXISTS campus_slides (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            university_slug TEXT NOT NULL,
            slide_index INTEGER NOT NULL,
            title TEXT NOT NULL,
            caption TEXT DEFAULT '',
            image_url TEXT NOT NULL,
            updated_at TEXT NOT NULL,
            UNIQUE(university_slug, slide_index)
        )
    """)
    now = now_utc_iso()
    sample_qs = json.dumps([
        {"q": "নিউটনের কোন সূত্র থেকে বলের সংজ্ঞা পাওয়া যায়?", "options": ["প্রথম সূত্র", "দ্বিতীয় সূত্র", "তৃতীয় সূত্র", "মহাকর্ষ সূত্র"], "answer": "প্রথম সূত্র"},
        {"q": "H₂SO₄ যৌগে সালফার (S)-এর জারণ সংখ্যা কত?", "options": ["+2", "+4", "+6", "-2"], "answer": "+6"},
    ], ensure_ascii=False)

    uni_docs = [
        ("du-a-unit-2025-26", "university-admission", "dhaka-university", "a-unit", "Dhaka University", "DU A Unit (Science) 2025-26 Question Bank & Solution", "Physics, Chemistry, Math & Biology MCQ + Written", "2026", "Dhaka University", "uni-du-ka.pdf", "/static/images/cards/uni-du.png", 0, 0),
        ("du-b-unit-2025-26", "university-admission", "dhaka-university", "b-unit", "Dhaka University", "DU B Unit (Arts, Law & Social Sciences) 15-Year Bank", "Bangla, English & General Knowledge Solved", "2026", "Dhaka University", "uni-du-ka.pdf", "/static/images/cards/uni-du.png", 1, 199),
        ("du-c-unit-2025-26", "university-admission", "dhaka-university", "c-unit", "Dhaka University", "DU C Unit (Business Studies) Complete Solution", "Accounting, Management, Finance & English", "2026", "Dhaka University", "uni-du-ka.pdf", "/static/images/cards/uni-du.png", 1, 199),
        ("du-iba-2025-26", "university-admission", "dhaka-university", "iba-unit", "Dhaka University", "DU IBA BBA Admission Question Bank (2010-2026)", "Math, Analytical Ability, English & Essay", "2026", "IBA-DU", "uni-du-ka.pdf", "/static/images/cards/uni-du.png", 1, 249),
        ("jnu-a-unit-2026", "university-admission", "jagannath-university", "a-unit", "Jagannath University", "JnU A Unit (Science) Past Question Bank & Solutions", "Full MCQ & Written Explanations", "2026", "Jagannath University", "uni-du-ka.pdf", "/static/images/cards/uni-du.png", 0, 0),
        ("ju-a-unit-2026", "university-admission", "jahangirnagar-university", "a-unit", "Jahangirnagar University", "JU A Unit (Math, Physics & IIT) Solved Bank", "Shift-wise Past Questions & Shortcuts", "2026", "Jahangirnagar University", "uni-gst.png", "/static/images/cards/uni-gst.png", 0, 0),
        ("ju-d-unit-2026", "university-admission", "jahangirnagar-university", "d-unit", "Jahangirnagar University", "JU D Unit (Biological Sciences) Master Bank", "Biology, Chemistry & IQ Complete Set", "2026", "Jahangirnagar University", "uni-medical.pdf", "/static/images/cards/uni-medical.png", 1, 179),
        ("ru-c-unit-2026", "university-admission", "rajshahi-university", "c-unit", "Rajshahi University", "RU C Unit (Science & Engineering) Question Bank", "All Shifts 2016–2026 Solved Edition", "2026", "Rajshahi University", "uni-du-ka.pdf", "/static/images/cards/uni-gst.png", 0, 0),
        ("cu-a-unit-2026", "university-admission", "chittagong-university", "a-unit", "Chittagong University", "CU A Unit (Science & Engineering) Past Bank", "Physics, Chemistry, Math & Biology Solved", "2026", "Chittagong University", "uni-du-ka.pdf", "/static/images/cards/uni-gst.png", 0, 0),
        ("ku-a-unit-2026", "university-admission", "khulna-university", "a-unit", "Khulna University", "KU A Unit (SET School) Admission Question Bank", "Engineering & Science Solved Papers", "2026", "Khulna University", "uni-du-ka.pdf", "/static/images/cards/uni-gst.png", 0, 0),
        ("cou-a-unit-2026", "university-admission", "cumilla-university", "a-unit", "Cumilla University", "CoU A Unit (Science & Engineering) Solved Bank", "Past Years MCQ & Analytical Explanations", "2026", "Cumilla University", "uni-du-ka.pdf", "/static/images/cards/uni-gst.png", 0, 0),
        ("bup-fbs-2026", "university-admission", "bup", "fbs", "BUP", "BUP FBS (Business Studies) Admission Bank", "English, Math & General Knowledge Solved", "2026", "BUP", "uni-du-ka.pdf", "/static/images/cards/uni-du.png", 0, 0),
        ("gst-unit-a-2026", "university-admission", "gst-cluster", "unit-a", "GST Cluster", "GST Cluster Unit A (Science) Complete Solved Bank", "All 23 Cluster Universities Past Papers", "2026", "GST Cluster", "uni-du-ka.pdf", "/static/images/cards/uni-gst.png", 0, 0),
        ("buet-ka-2026", "university-admission", "buet", "group-ka", "BUET", "BUET Group Ka (Preli & Written) 15-Year Question Bank", "Physics, Chemistry & Higher Math Written Solutions", "2026", "BUET", "uni-du-ka.pdf", "/static/images/cards/uni-buet.png", 0, 0),
        ("cuet-ka-2026", "university-admission", "cuet", "group-ka", "CUET", "CUET Group Ka Engineering Admission Solved Bank", "Past CKRUET & CUET Question Papers", "2026", "CUET", "uni-du-ka.pdf", "/static/images/cards/uni-buet.png", 0, 0),
        ("ruet-ka-2026", "university-admission", "ruet", "group-ka", "RUET", "RUET Group Ka Engineering Admission Question Bank", "Physics, Chemistry, Math & English Solved", "2026", "RUET", "uni-du-ka.pdf", "/static/images/cards/uni-buet.png", 0, 0),
        ("kuet-adm-2026", "university-admission", "kuet", "kuet-admission", "KUET", "KUET Combined Engineering Admission Question Bank", "Complete Past 12 Years Solved Edition", "2026", "KUET", "uni-du-ka.pdf", "/static/images/cards/uni-buet.png", 0, 0),
        ("duet-1st-paper-2026", "university-admission", "duet", "1st-paper", "DUET", "DUET 1st Paper (Non-Departmental) Complete Bank", "Physics, Chemistry, Mathematics & English", "2026", "DUET", "uni-du-ka.pdf", "/static/images/cards/uni-buet.png", 0, 0),
        ("duet-cse-2nd-2026", "university-admission", "duet", "2nd-paper-cse", "DUET", "DUET 2nd Paper (CSE) Departmental Question Bank", "C/C++, Data Structures, DBMS & Networking", "2026", "DUET", "uni-du-ka.pdf", "/static/images/cards/uni-buet.png", 1, 199),
        ("butex-adm-2026", "university-admission", "butex", "butex-admission", "BUTEX", "BUTEX Textile Engineering Admission Bank (10 Years)", "Written Solutions & Formula Guide", "2026", "BUTEX", "uni-du-ka.pdf", "/static/images/cards/uni-buet.png", 0, 0),
        ("mist-unit-a-2026", "university-admission", "mist", "unit-a", "MIST", "MIST Unit A (Engineering & Architecture) Question Bank", "Past 10 Years Written & MCQ Solutions", "2026", "MIST", "uni-du-ka.pdf", "/static/images/cards/uni-buet.png", 0, 0),
        ("sust-a-unit-2026", "university-admission", "sust", "unit-a-group-1", "SUST", "SUST Unit A(Group 1) Science & Engineering Question Bank", "Sylhet Science & Tech Past Papers Solved", "2026", "SUST", "uni-du-ka.pdf", "/static/images/cards/uni-gst.png", 0, 0),
        ("hstu-b-unit-2026", "university-admission", "hstu", "unit-b", "HSTU", "HSTU Unit B (CSE, Engineering & Science) Question Bank", "Dinajpur HSTU Past Papers & Solutions", "2026", "HSTU", "uni-du-ka.pdf", "/static/images/cards/uni-gst.png", 0, 0),
        ("med-mbbs-2026", "university-admission", "medical", "medical-admission", "MBBS • DGHS", "MBBS & BDS Medical Admission 20-Year Verified Bank", "Biology, Chemistry, Physics, English & GK", "2026", "DGHS Medical", "uni-medical.pdf", "/static/images/cards/uni-medical.png", 0, 0),
        ("agri-cluster-2026", "university-admission", "agricultural-universities", "acas-admission", "ACAS Cluster", "Agricultural Universities (ACAS) Combined Admission Bank", "All 9 ACAS Universities Past Papers Solved", "2026", "ACAS Cluster", "uni-du-ka.pdf", "/static/images/cards/uni-gst.png", 0, 0),
        ("dcu-sci-2026", "university-admission", "dhaka-central-university", "science-unit", "7 College", "Dhaka Central University (7 College) Science Unit Bank", "All 7 Affiliated Colleges Past Papers Solved", "2026", "7 College", "uni-du-ka.pdf", "/static/images/cards/uni-du.png", 0, 0),
        ("nu-sci-2026", "university-admission", "national-university", "science-unit", "National University", "National University Science Unit Admission Question Bank", "Honours & Professional Admission Solutions", "2026", "National University", "uni-du-ka.pdf", "/static/images/cards/uni-gst.png", 0, 0),
        ("aaub-adm-2026", "university-admission", "aviation-university", "aviation-admission", "AAUB", "Aviation University (AAUB) Complete Admission Question Bank", "Aeronautical, Avionics & Aerospace Past Papers", "2026", "AAUB", "uni-du-ka.pdf", "/static/images/cards/uni-buet.png", 0, 0),
        ("priv-nsu-2026", "university-admission", "private-universities", "north-south-university", "NSU", "North South University (NSU) Admission Test Question Bank", "English, Quantitative Aptitude & Essay Solved", "2026", "NSU", "uni-du-ka.pdf", "/static/images/cards/uni-du.png", 0, 0),
        ("priv-brac-2026", "university-admission", "private-universities", "brac-university", "BRACU", "BRAC University Admission Test Master Bank", "Math, English Composition & Analytical Solved", "2026", "BRAC University", "uni-du-ka.pdf", "/static/images/cards/uni-du.png", 0, 0),
    ]
    for slug, cat, sub, subj, brd, title, subtitle, yr, inst, pdf_fn, img, paid, price in uni_docs:
        conn.execute("""
            INSERT OR IGNORE INTO documents (
                slug, category_slug, sub_category, subject, board, title, subtitle, year, institution,
                pdf_filename, photocard_image, is_paid, price, preview_questions_json, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (slug, cat, sub, subj, brd, title, subtitle, yr, inst, pdf_fn, img, paid, price, sample_qs, now))
    conn.commit()


def ensure_test_paper_hub_docs(conn):
    """Idempotent migration adding paper_section column, subject_banners table, and seeding SSC/HSC Test Paper Q&A items."""
    cols = {r[1] for r in conn.execute("PRAGMA table_info(documents)").fetchall()}
    if "paper_section" not in cols:
        conn.execute("ALTER TABLE documents ADD COLUMN paper_section TEXT DEFAULT ''")

    conn.execute("""
        CREATE TABLE IF NOT EXISTS subject_banners (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            banner_key TEXT UNIQUE NOT NULL, -- e.g. ssc-test-paper/science/physics
            title TEXT NOT NULL,
            image_url TEXT NOT NULL,
            updated_at TEXT NOT NULL
        )
    """)

    now = now_utc_iso()
    sample_qs = json.dumps([
        {"q": "কোনটি সৃজনশীল ও বহুনির্বাচনি টেস্ট পেপারের মূল বৈশিষ্ট্য?", "options": ["শীর্ষ স্কুলের প্রশ্ন", "বোর্ড স্ট্যান্ডার্ড উত্তর", "ব্যাখ্যাসহ সমাধান", "সবগুলোই"], "answer": "সবগুলোই"},
    ], ensure_ascii=False)

    # Seed realistic school & college test papers across all 4 Q&A sections (Creative Questions, MCQ, Creative Questions(Answer), MCQ(Answer))
    tp_docs = [
        # SSC Common Subjects -> Bangla 1st Paper (all 4 sections!)
        ("tp-ssc-b1-cq-vnsc", "ssc-test-paper", "common-subjects", "bangla-1st-paper", "creative-questions", "Dhaka Board", "Viqarunnisa Noon School — বাংলা ১ম পত্র সৃজনশীল প্রশ্ন", "টেস্ট পরীক্ষা ২০২৬ সৃজনশীল প্রশ্নপত্র", "2026", "Viqarunnisa Noon School & College", "ssc-science-2026.pdf", "/static/images/cards/ssc-common.png", 0, 0),
        ("tp-ssc-b1-mcq-ideal", "ssc-test-paper", "common-subjects", "bangla-1st-paper", "mcq", "Dhaka Board", "Ideal School & College — বাংলা ১ম পত্র MCQ টেস্ট পেপার", "৩০ নম্বরের বহুনির্বাচনি প্রশ্নপত্র", "2026", "Ideal School & College, Motijheel", "ssc-science-2026.pdf", "/static/images/cards/ssc-common.png", 0, 0),
        ("tp-ssc-b1-cq-ans", "ssc-test-paper", "common-subjects", "bangla-1st-paper", "creative-questions-answer", "Dhaka Board", "রাজউক উত্তরা মডেল কলেজ — বাংলা ১ম পত্র সৃজনশীল উত্তরপত্র", "বোর্ড স্ট্যান্ডার্ড পূর্ণাঙ্গ উত্তর ও ব্যাখ্যা", "2026", "RAJUK Uttara Model College", "ssc-science-2026.pdf", "/static/images/cards/ssc-common.png", 1, 149),
        ("tp-ssc-b1-mcq-ans", "ssc-test-paper", "common-subjects", "bangla-1st-paper", "mcq-answer", "All Boards", "শীর্ষ ১০ স্কুল — বাংলা ১ম পত্র MCQ পূর্ণাঙ্গ সমাধান", "ব্যাখ্যাসহ সঠিক উত্তরপত্র", "2026", "Top 10 Cadet & Govt. Schools", "ssc-science-2026.pdf", "/static/images/cards/ssc-common.png", 1, 149),

        # SSC Science -> Physics (all 4 sections!)
        ("tp-ssc-phy-cq-rajuk", "ssc-test-paper", "science", "physics", "creative-questions", "Dhaka Board", "RAJUK Uttara Model College — Physics Creative Questions", "SSC 2026 Test Exam Creative Question Paper", "2026", "RAJUK Uttara Model College", "ssc-science-2026.pdf", "/static/images/cards/tp-ssc-sci.png", 0, 0),
        ("tp-ssc-phy-mcq-cadet", "ssc-test-paper", "science", "physics", "mcq", "All Boards", "Mirzapur Cadet College — Physics MCQ Test Paper", "High-Yield Conceptual & Math MCQs", "2026", "Mirzapur Cadet College", "ssc-science-2026.pdf", "/static/images/cards/tp-ssc-sci.png", 0, 0),
        ("tp-ssc-phy-cq-ans", "ssc-test-paper", "science", "physics", "creative-questions-answer", "Dhaka Board", "Dhaka Residential Model College — Physics CQ Answers", "Step-by-Step Mathematical & Conceptual Solutions", "2026", "Dhaka Residential Model College", "ssc-science-2026.pdf", "/static/images/cards/tp-ssc-sci.png", 1, 149),
        ("tp-ssc-phy-mcq-ans", "ssc-test-paper", "science", "physics", "mcq-answer", "All Boards", "Top 15 Schools — Physics MCQ Answer Sheet & Formulas", "Verified Answers with Shortcut Derivations", "2026", "Top 15 Schools Bangladesh", "ssc-science-2026.pdf", "/static/images/cards/tp-ssc-sci.png", 1, 149),

        # SSC Commerce -> Accounting
        ("tp-ssc-acc-cq-motijheel", "ssc-test-paper", "commerce", "accounting", "creative-questions", "Dhaka Board", "Motijheel Govt. Boys' School — Accounting Creative Paper", "SSC 2026 Test Exam Ledger & Balance Sheet CQ", "2026", "Motijheel Govt. Boys' High School", "ssc-science-2026.pdf", "/static/images/cards/tp-ssc-bus.png", 0, 0),
        ("tp-ssc-acc-mcq-ans", "ssc-test-paper", "commerce", "accounting", "mcq-answer", "All Boards", "Top Schools — Accounting MCQ Answer Key & Explanations", "Full Verified Solution Set", "2026", "All Top Schools", "ssc-science-2026.pdf", "/static/images/cards/tp-ssc-bus.png", 1, 149),

        # SSC Arts -> History
        ("tp-ssc-his-cq-govlab", "ssc-test-paper", "arts", "history", "creative-questions", "Dhaka Board", "Govt. Laboratory High School — History Creative Paper", "SSC 2026 Test Exam Creative Question Set", "2026", "Govt. Laboratory High School", "ssc-science-2026.pdf", "/static/images/cards/ssc-hum.png", 0, 0),
        ("tp-ssc-his-mcq-ans", "ssc-test-paper", "arts", "history", "mcq-answer", "All Boards", "Top Schools — History MCQ Verified Answer Bank", "Complete Solved MCQ Compilation", "2026", "Top Schools Bangladesh", "ssc-science-2026.pdf", "/static/images/cards/ssc-hum.png", 1, 149),

        # HSC Test Paper -> Science (Physics 1st) & Common (ICT) & Commerce & Arts
        ("tp-hsc-phy1-cq-ndc", "hsc-test-paper", "science", "physics-1st-paper", "creative-questions", "Dhaka Board", "Notre Dame College — Physics 1st Paper Creative Questions", "HSC 2026 Test Exam Creative Paper (NDC Standard)", "2026", "Notre Dame College, Dhaka", "hsc-science-2026.pdf", "/static/images/cards/tp-hsc-sci.png", 0, 0),
        ("tp-hsc-phy1-mcq-hcc", "hsc-test-paper", "science", "physics-1st-paper", "mcq", "Dhaka Board", "Holy Cross College — Physics 1st Paper MCQ Test Paper", "25 High-Standard Analytical MCQs", "2026", "Holy Cross College, Dhaka", "hsc-science-2026.pdf", "/static/images/cards/tp-hsc-sci.png", 0, 0),
        ("tp-hsc-phy1-cq-ans", "hsc-test-paper", "science", "physics-1st-paper", "creative-questions-answer", "Dhaka Board", "Notre Dame & Dhaka College — Physics 1st Paper CQ Answers", "Complete Worked Mathematical Solutions", "2026", "NDC & Dhaka College", "hsc-science-2026.pdf", "/static/images/cards/tp-hsc-sci.png", 1, 199),
        ("tp-hsc-phy1-mcq-ans", "hsc-test-paper", "science", "physics-1st-paper", "mcq-answer", "All Boards", "Top 10 Colleges — Physics 1st Paper MCQ Solved", "Explained Answer Key & Formula Sheet", "2026", "Top 10 Colleges Bangladesh", "hsc-science-2026.pdf", "/static/images/cards/tp-hsc-sci.png", 1, 199),
        ("tp-hsc-ict-cq-dc", "hsc-test-paper", "common-subjects", "ict", "creative-questions", "Dhaka Board", "Dhaka College — HSC ICT Creative Test Paper 2026", "Number System, Logic Gates, HTML & C Programming", "2026", "Dhaka College", "hsc-science-2026.pdf", "/static/images/cards/hsc-common.png", 0, 0),
        ("tp-hsc-acc1-cq-ccc", "hsc-test-paper", "commerce", "accounting-1st-paper", "creative-questions", "Chattogram Board", "Govt. Commerce College — Accounting 1st Paper CQ", "HSC 2026 College Test Exam Question Paper", "2026", "Govt. Commerce College, Chattogram", "hsc-science-2026.pdf", "/static/images/cards/hsc-bus.png", 0, 0),
        ("tp-hsc-eco1-cq-rc", "hsc-test-paper", "arts", "economics-1st-paper", "creative-questions", "Rajshahi Board", "Rajshahi College — Economics 1st Paper Creative Paper", "HSC 2026 College Test Exam Question Paper", "2026", "Rajshahi College", "hsc-science-2026.pdf", "/static/images/cards/tp-hsc-hum.png", 0, 0),
    ]

    for slug, cat, sub, subj, psec, brd, title, subtitle, yr, inst, pdf_fn, img, paid, price in tp_docs:
        conn.execute("""
            INSERT OR IGNORE INTO documents (
                slug, category_slug, sub_category, subject, paper_section, board, title, subtitle, year, institution,
                pdf_filename, photocard_image, is_paid, price, preview_questions_json, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (slug, cat, sub, subj, psec, brd, title, subtitle, yr, inst, pdf_fn, img, paid, price, sample_qs, now))
    conn.commit()


def ensure_govt_job_hierarchy_docs(conn):
    """Idempotent seed for dedicated BCS, Bank Job, and Teacher multi-level sub-pages."""
    now = now_utc_iso()
    sample_qs = json.dumps([
        {"q": "বাংলাদেশের সংবিধানের কোন অনুচ্ছেদে আইনের দৃষ্টিতে সমতার কথা বলা হয়েছে?", "options": ["অনুচ্ছেদ ২৬", "অনুচ্ছেদ ২৭", "অনুচ্ছেদ ২৮", "অনুচ্ছেদ ৩১"], "answer": "অনুচ্ছেদ ২৭"},
    ], ensure_ascii=False)

    gj_docs = [
        ("bcs-preli-46-full-sub", "bcs", "preliminary", "all", "", "BPSC", "46th BCS Preliminary Full Question & Solution (200 MCQ)", "Complete Explained Edition • All Subjects", "2026", "46th BCS • BPSC", "bcs-46-preli.pdf", "/static/images/cards/bcs-46.png", 0, 0),
        ("bcs-preli-45-bangla-sub", "bcs", "preliminary", "bangla", "", "BPSC", "45th BCS Preliminary Bangla Special Digest", "Literature, Grammar & Past 10th–45th Compilation", "2025", "45th BCS • BPSC", "bcs-45-digest.pdf", "/static/images/cards/bcs-45.png", 1, 149),
        ("bcs-written-bangla-45", "bcs", "written", "bangla", "", "BPSC", "45th & 44th BCS Written — Bangla Complete Solution", "Essay, Translation, Summary & Grammar Written Guide", "2026", "BPSC Written", "bcs-45-digest.pdf", "/static/images/cards/bcs-45.png", 0, 0),
        ("bcs-written-cse-45", "bcs", "written/post-related/engineering", "cse", "", "BPSC", "BCS Written Post-Related — CSE (200 Marks) Past Papers", "Data Structures, OS, DBMS, Networks & Algorithms", "2026", "BPSC Technical Cadre", "bcs-math-gk.pdf", "/static/images/cards/bcs-math.png", 0, 0),
        ("bcs-written-mbbs-45", "bcs", "written/post-related/health-medical", "mbbs", "", "BPSC", "BCS Health Cadre (MBBS) Written Question Bank", "Medicine, Surgery, Gynecology & Community Medicine", "2026", "BPSC Health Cadre", "bcs-46-preli.pdf", "/static/images/cards/bcs-46.png", 1, 199),
        ("bb-preli-ad-gen-2026", "bank-job", "bangladesh-bank/preliminary", "assistant-director-general", "", "Bangladesh Bank", "Bangladesh Bank Assistant Director (General) Preli Bank", "2015–2026 Full MCQ Solved with Math Shortcuts", "2026", "Bangladesh Bank", "bank-bb-ad.pdf", "/static/images/cards/bank-bb.png", 0, 0),
        ("bb-written-ad-gen-2026", "bank-job", "bangladesh-bank/written", "assistant-director-general", "", "Bangladesh Bank", "Bangladesh Bank AD (General) Written Focus Writing & Math", "Translation, Focus Writing & Analytical Math", "2026", "Bangladesh Bank", "bank-bb-ad.pdf", "/static/images/cards/bank-bb.png", 1, 199),
        ("ogb-preli-so-gen-2026", "bank-job", "others-govt-bank/preliminary", "senior-officer-general", "", "BSC Combined Bank", "Combined 9 Govt Bank Senior Officer (General) Preli Bank", "Sonali, Janata, Agrani & Rupali Solved MCQ", "2026", "Bankers Selection Committee", "bank-combined-9.pdf", "/static/images/cards/bank-combined.png", 0, 0),
        ("pbj-preli-2026", "bank-job", "private-bank-job/preliminary", "all", "", "Private Banks BD", "Top Private Banks (DBBL, BRAC, City, EBL) MTO Preli Bank", "IBA-Standard English, Math & Analytical MCQ", "2026", "Private Commercial Banks", "bank-sonali-rupali.pdf", "/static/images/cards/bank-sonali.png", 0, 0),
        ("teacher-preli-primary-at-2026", "teacher", "preliminary/primary", "assistant-teacher", "", "DPE Bangladesh", "Primary Assistant Teacher Preli Solved Bank (2015–2026)", "1st, 2nd & 3rd Phase Complete Explained MCQ", "2026", "DPE Primary", "teacher-primary.pdf", "/static/images/cards/teacher-primary.png", 0, 0),
        ("teacher-preli-primary-ht-2026", "teacher", "preliminary/primary", "head-teacher", "", "BPSC Primary", "Primary Head Teacher Preli Question Bank & Solutions", "BPSC Primary Head Teacher Past Papers", "2026", "BPSC / DPE", "teacher-primary.pdf", "/static/images/cards/teacher-primary.png", 0, 0),
        ("teacher-ntrca-school-phy-2026", "teacher", "written/ntrca-school", "physics", "", "NTRCA", "18th NTRCA (School) Written — Physics Full Solved Bank", "10th to 18th NTRCA Written Questions & Answers", "2026", "NTRCA School Level", "teacher-ntrca-18.pdf", "/static/images/cards/teacher-ntrca.png", 0, 0),
        ("teacher-ntrca-college-eng-2026", "teacher", "written/ntrca-college", "english", "", "NTRCA", "18th NTRCA (College) Written — English Lecturer Bank", "Literature, Linguistics & Critical Appreciation", "2026", "NTRCA College Level", "teacher-ntrca-18.pdf", "/static/images/cards/teacher-ntrca.png", 0, 0),
        ("judge-preli-17th-bjs", "judge", "preliminary", "all", "", "BJSC", "17th BJS Assistant Judge Preliminary Solved Bank", "1st–17th BJS Preli Law & General MCQ", "2026", "BJSC", "job-judge-bjs.pdf", "/static/images/cards/job-judge.png", 0, 0),
        ("judge-written-const-law", "judge", "written", "constitutional-law", "", "BJSC", "BJS Written — Constitutional Law Master Notes & Bank", "Constitution of Bangladesh Case Laws & Answers", "2026", "BJSC", "job-judge-bjs.pdf", "/static/images/cards/job-judge.png", 1, 199),
        ("eng-preli-eee-ae-2026", "engineer", "preliminary/eee", "assistant-engineer", "", "BUET Pattern", "Assistant Engineer (EEE) Preli Bank — BPDB, PGCB, DESCO", "Core Circuits, Power Systems & General MCQ", "2026", "BPDB / PGCB", "job-engineer-eee.pdf", "/static/images/cards/job-engineer.png", 0, 0),
        ("bpsc-preli-subreg-2026", "bpsc", "preliminary", "sub-registrar", "", "BPSC", "BPSC Sub Registrar Preliminary Complete Question Bank", "Past Non-Cadre Sub Registrar Papers Solved", "2026", "BPSC", "job-bpsc-noncadre.pdf", "/static/images/cards/job-bpsc.png", 0, 0),
        ("police-si-sub-2026", "police-nsi", "police", "sub-inspector", "", "Bangladesh Police", "Bangladesh Police Sub Inspector (SI) Solved Question Bank", "English, Bangla, Math & Psychology Full Set", "2026", "Bangladesh Police", "police-si-bank.pdf", "/static/images/cards/police-si.png", 0, 0),
        ("nsi-preli-ad-2026", "police-nsi", "nsi/preliminary", "assistant-director", "", "NSI Bangladesh", "NSI Assistant Director (AD) Preliminary Question Bank", "Analytical, GK, Bangla & English Solved", "2026", "NSI Bangladesh", "police-sergeant.pdf", "/static/images/cards/police-constable.png", 0, 0),
        ("nbr-preli-aro-2026", "nbr", "preliminary", "assistant-revenue-officer", "", "NBR", "NBR Assistant Revenue Officer (ARO) Preli Solved Bank", "VAT, Customs & General Section MCQ", "2026", "NBR Bangladesh", "job-nbr-vat.pdf", "/static/images/cards/job-nbr.png", 0, 0),
        ("power-ae-2026", "power-sector", "post", "assistant-engineer", "", "PGCB / DPDC", "Power Sector Assistant Engineer (PGCB, DPDC, DESCO) Bank", "Electrical, Mechanical & General Question Bank", "2026", "Power Division BD", "job-power-pgcb.pdf", "/static/images/cards/job-power.png", 0, 0),
        ("acc-preli-ad-2026", "acc", "preliminary", "assistant-director", "", "ACC Bangladesh", "ACC (Dudok) Assistant Director Preli Solved Bank", "Anti-Corruption Act & Complete MCQ Solution", "2026", "ACC Bangladesh", "job-acc-ad.pdf", "/static/images/cards/job-acc.png", 0, 0),
    ]
    for slug, cat, sub, subj, psec, brd, title, subtitle, yr, inst, pdf_fn, img, paid, price in gj_docs:
        conn.execute("""
            INSERT OR IGNORE INTO documents (
                slug, category_slug, sub_category, subject, paper_section, board, title, subtitle, year, institution,
                pdf_filename, photocard_image, is_paid, price, preview_questions_json, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (slug, cat, sub, subj, psec, brd, title, subtitle, yr, inst, pdf_fn, img, paid, price, sample_qs, now))
    conn.commit()


def compute_default_exam_rules(category_slug: str, subject_post: str = ""):
    """
    Canonical Exam Rule Engine defaults per user specification:
    - SSC / HSC / Scholarship: 30 min (25 min for Science subjects), 0.00 negative marking, 40% pass threshold, 100% MCQ
    - University Admission: 60 min (1 hour), -0.25 negative marking, 60% pass threshold, 100% MCQ
    - Govt. Job: 120 min (BCS), 90 min (Power Sector/Police & NSI), 60 min (others); -0.50 (BCS/BPSC) or -0.25 (others); 50% pass threshold, 100% MCQ
    """
    cat = (category_slug or "").lower()
    sp = (subject_post or "").lower()
    science_keywords = ("physics", "chemistry", "biology", "higher math", "higher-math", "science", "বিজ্ঞান", "পদার্থ", "রসায়ন", "জীববিজ্ঞান")

    if cat in ("scholarship", "ssc-test-paper", "hsc-test-paper"):
        is_sci = any(k in sp for k in science_keywords)
        return {
            "duration_minutes": 25 if is_sci else 30,
            "marks_per_question": 1.0,
            "negative_marking": 0.0,
            "pass_threshold_percent": 40.0,
            "exam_mode": "100% MCQ",
        }
    if cat == "university-admission":
        return {
            "duration_minutes": 60,
            "marks_per_question": 1.0,
            "negative_marking": 0.25,
            "pass_threshold_percent": 60.0,
            "exam_mode": "100% MCQ",
        }
    # Govt. Job
    dur = 120 if cat == "bcs" else (90 if cat in ("power-sector", "police-nsi") else 60)
    neg = 0.50 if cat in ("bcs", "bpsc") else 0.25
    return {
        "duration_minutes": dur,
        "marks_per_question": 1.0,
        "negative_marking": neg,
        "pass_threshold_percent": 50.0,
        "exam_mode": "100% MCQ",
    }


def ensure_courses_and_mock_engine_v2(conn):
    """
    Idempotent migration for:
    1. Extended courses columns (badge, features_json, rating, enrolled_count, video_count, quiz_count,
       instructor_role, instructor_org, outcomes_json, faqs_json, requirements_json, display_order) + 10 editable courses (Course 1–10)
    2. mock_packages table (Admin-editable 3-column table: Name, Number of test, Price BDT — initial defaults 0 / 0)
    3. Extended mock_tests columns (subject_post, exam_no, page_context, marks_per_question, pass_threshold_percent, exam_mode, test_type)
    """
    now = now_utc_iso()

    # 1. Extend courses table
    c_cols = {r[1] for r in conn.execute("PRAGMA table_info(courses)").fetchall()}
    for col_def in [
        ("badge", "TEXT DEFAULT 'Online Batch'"),
        ("features_json", "TEXT DEFAULT '[]'"),
        ("rating", "REAL DEFAULT 4.9"),
        ("review_count", "INTEGER DEFAULT 128"),
        ("enrolled_count", "INTEGER DEFAULT 420"),
        ("video_count", "INTEGER DEFAULT 30"),
        ("quiz_count", "INTEGER DEFAULT 15"),
        ("live_classes", "INTEGER DEFAULT 12"),
        ("instructor_role", "TEXT DEFAULT 'Senior Instructor'"),
        ("instructor_org", "TEXT DEFAULT 'prosnobd Academy'"),
        ("outcomes_json", "TEXT DEFAULT '[]'"),
        ("faqs_json", "TEXT DEFAULT '[]'"),
        ("requirements_json", "TEXT DEFAULT '[]'"),
        ("display_order", "INTEGER DEFAULT 1"),
    ]:
        if col_def[0] not in c_cols:
            conn.execute(f"ALTER TABLE courses ADD COLUMN {col_def[0]} {col_def[1]}")

    default_features = json.dumps([
        "Live interactive & recorded HD video classes",
        "Problem-solving classes & view-only handbook PDFs",
        "Daily practice quizzes & verified Course Certificate",
    ])
    default_outcomes = json.dumps([
        "Build practical job-ready skills with guided Bangladesh-focused projects",
        "Master step-by-step exam & industry problem-solving techniques",
        "Earn a verifiable prosnobd digital certificate upon completion",
        "Access structured study notes & revision checklists on mobile or desktop",
    ])
    default_faqs = json.dumps([
        {"q": "How do I get access after payment?", "a": "Access unlocks immediately after verified payment and redirects you straight to this course page."},
        {"q": "Can I watch lessons on my mobile phone?", "a": "Yes! prosnobd is mobile-first and works smoothly on any Android, iOS, or desktop browser (bound to one device)."},
        {"q": "Will I receive a verifiable certificate?", "a": "Yes, completing all course modules automatically issues a verifiable prosnobd Certificate."},
    ])
    default_reqs = json.dumps([
        "Stable internet connection (Wi-Fi or Mobile Data)",
        "Smartphone, tablet, or laptop/desktop browser",
        "Basic reading familiarity in Bangla or English",
    ])

    # Backfill rich fields on existing 4 courses
    existing_courses = conn.execute("SELECT id, slug FROM courses ORDER BY id ASC").fetchall()
    for idx, ec in enumerate(existing_courses, start=1):
        conn.execute("""
            UPDATE courses SET
                badge = COALESCE(NULLIF(badge, ''), 'Career Track'),
                features_json = CASE WHEN features_json IS NULL OR features_json = '[]' THEN ? ELSE features_json END,
                outcomes_json = CASE WHEN outcomes_json IS NULL OR outcomes_json = '[]' THEN ? ELSE outcomes_json END,
                faqs_json = CASE WHEN faqs_json IS NULL OR faqs_json = '[]' THEN ? ELSE faqs_json END,
                requirements_json = CASE WHEN requirements_json IS NULL OR requirements_json = '[]' THEN ? ELSE requirements_json END,
                display_order = ?
            WHERE id = ?
        """, (default_features, default_outcomes, default_faqs, default_reqs, idx, ec["id"]))

    # Seed Course 5 through Course 10 so /others/courses has all 10 editable Course sections!
    extra_courses = [
        ("course-5", "Course 5", "Editable Online Batch — Spoken English & IELTS Foundation", "Mahfuzur Rahman", "8 Weeks • 24 Videos", "Online Batch", 1499, "/static/images/cards/bcs-45.png", "course-office-notes.pdf", 5),
        ("course-6", "Course 6", "Editable Online Batch — BCS & Govt. Job Math Shortcut Pro", "Md. Kamrul Hasan", "10 Weeks • 30 Videos", "Online Batch", 1299, "/static/images/cards/bcs-math.png", "course-python-notes.pdf", 6),
        ("course-7", "Course 7", "Editable Online Batch — Bank Job English & Focus Writing", "Farzana Yasmin", "8 Weeks • 22 Videos", "Online Batch", 1399, "/static/images/cards/bank-bb.png", "course-office-notes.pdf", 7),
        ("course-8", "Course 8", "Editable Online Batch — Graphic Design & UI/UX Essentials", "Tanvir Ahmed", "10 Weeks • 28 Videos", "Online Batch", 1999, "/static/images/cards/course-web-ai.png", "course-web-ai-notes.pdf", 8),
        ("course-9", "Course 9", "Editable Online Batch — Digital Marketing & Freelancing", "Nadia Sultana", "8 Weeks • 25 Videos", "Online Batch", 1599, "/static/images/cards/course-office.png", "course-office-notes.pdf", 9),
        ("course-10", "Course 10", "Editable Online Batch — Data Analytics with Excel & SQL", "Sabbir Hossain", "10 Weeks • 26 Videos", "Online Batch", 1899, "/static/images/cards/course-python.png", "course-python-notes.pdf", 10),
    ]
    sample_syl = json.dumps([
        {"id": 1, "title": "Module 1: Orientation, Roadmap & Core Foundations", "duration": "22:00", "video_key": "gen-m1"},
        {"id": 2, "title": "Module 2: Step-by-Step Practical Concepts & Drills", "duration": "28:30", "video_key": "gen-m2"},
        {"id": 3, "title": "Module 3: Live Problem-Solving & Past Examples", "duration": "31:15", "video_key": "gen-m3"},
        {"id": 4, "title": "Module 4: Capstone Assessment & Certificate Prep", "duration": "25:45", "video_key": "gen-m4"},
    ])
    for slug, title, sub, inst, dur, badge, price, img, pdf_fn, order_num in extra_courses:
        conn.execute("""
            INSERT OR IGNORE INTO courses (
                slug, title, subtitle, instructor, duration, level, price, photocard_image, description,
                syllabus_json, pdf_filename, badge, features_json, outcomes_json, faqs_json, requirements_json,
                display_order, created_at
            ) VALUES (?, ?, ?, ?, ?, 'Beginner to Pro', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (slug, title, sub, inst, dur, price, img, sub, sample_syl, pdf_fn, badge, default_features, default_outcomes, default_faqs, default_reqs, order_num, now))

    # 2. Mock Packages 3-Column Table (Admin-editable, defaults 0 tests / 0 BDT per exact spec!)
    conn.execute("""
        CREATE TABLE IF NOT EXISTS mock_packages (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            category_slug TEXT UNIQUE NOT NULL,
            name TEXT NOT NULL,
            num_tests INTEGER NOT NULL DEFAULT 0,
            price REAL NOT NULL DEFAULT 0,
            is_active INTEGER NOT NULL DEFAULT 1,
            display_order INTEGER NOT NULL DEFAULT 0,
            updated_at TEXT NOT NULL
        )
    """)
    conn.execute("""
        INSERT OR IGNORE INTO settings (key, value, updated_at)
        VALUES ('mock_modal_message', 'Choose a Mock Test Package to start practicing. Existing subscribers of the same category automatically receive a 30% discount!', ?)
    """, (now,))
    for idx, c in enumerate(MAIN_CATEGORIES, start=1):
        conn.execute("""
            INSERT OR IGNORE INTO mock_packages (category_slug, name, num_tests, price, is_active, display_order, updated_at)
            VALUES (?, ?, 0, 0, 1, ?, ?)
        """, (c["slug"], c["name"], idx, now))

    # 3. Extend mock_tests for 4-Phase Engine & Multi-Option Search (Category + Subject/Post + Exam No + Exact Rules)
    mt_cols = {r[1] for r in conn.execute("PRAGMA table_info(mock_tests)").fetchall()}
    for col_def in [
        ("subject_post", "TEXT DEFAULT 'General'"),
        ("exam_no", "TEXT DEFAULT '1'"),
        ("page_context", "TEXT DEFAULT ''"),
        ("marks_per_question", "REAL DEFAULT 1.0"),
        ("pass_threshold_percent", "REAL DEFAULT 50.0"),
        ("exam_mode", "TEXT DEFAULT '100% MCQ'"),
        ("test_type", "TEXT DEFAULT 'past_paper'"),
    ]:
        if col_def[0] not in mt_cols:
            conn.execute(f"ALTER TABLE mock_tests ADD COLUMN {col_def[0]} {col_def[1]}")

    # Normalize existing mock_tests to exact user exam rules (100% MCQ, exact durations/negative/pass thresholds!)
    rows = conn.execute("SELECT id, category_slug, title, subject_post FROM mock_tests").fetchall()
    subj_map = {
        "bcs": "BCS Preliminary", "bank-job": "Assistant Director(General)", "teacher": "Primary Assistant Teacher",
        "judge": "Assistant Judge", "engineer": "Civil Engineer", "bpsc": "Sub Registrar",
        "police-nsi": "Sub Inspector", "nbr": "Assistant Revenue Officer", "power-sector": "Assistant Engineer",
        "acc": "Assistant Director", "scholarship": "Science", "ssc-test-paper": "Physics",
        "hsc-test-paper": "Physics 1st Paper", "university-admission": "Dhaka University A Unit",
    }
    exam_counter = {}
    for r in rows:
        cslug = r["category_slug"]
        exam_counter[cslug] = exam_counter.get(cslug, 0) + 1
        sp = r["subject_post"] if (r["subject_post"] and r["subject_post"] != "General") else subj_map.get(cslug, "General")
        rules = compute_default_exam_rules(cslug, sp)
        conn.execute("""
            UPDATE mock_tests
            SET subject_post = ?, exam_no = COALESCE(NULLIF(exam_no, ''), ?),
                duration_minutes = ?, marks_per_question = ?, negative_marking = ?,
                pass_threshold_percent = ?, exam_mode = '100% MCQ'
            WHERE id = ?
        """, (sp, str(exam_counter[cslug]), rules["duration_minutes"], rules["marks_per_question"],
              rules["negative_marking"], rules["pass_threshold_percent"], r["id"]))

    # 4. Homepage Daily Rotation Slot Overrides & Per-Item Custom Photocard/Title Table (Admin/Editor Control)
    conn.execute("""
        CREATE TABLE IF NOT EXISTS homepage_card_overrides (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            override_key TEXT UNIQUE NOT NULL,
            pinned_item_key TEXT DEFAULT '',
            custom_title TEXT DEFAULT '',
            custom_image_url TEXT DEFAULT '',
            updated_at TEXT NOT NULL
        )
    """)
    for sid, lbl in [
        ("home-after-ssc-test-paper", "Homepage: After SSC Test Paper 2x2"),
        ("home-after-hsc-test-paper", "Homepage: After HSC Test Paper 2x2"),
        ("home-after-success-stories", "Homepage: After Student Success Stories"),
    ]:
        conn.execute("""
            INSERT OR IGNORE INTO ad_slots (slot_id, label, mode, image_url, link_url, script_html, is_enabled, updated_at)
            VALUES (?, ?, 'default_brand', '/static/images/prosnobd-ad-banner.png', '/others/courses', '', 1, ?)
        """, (sid, lbl, now))

    # 5. Homepage Student Success Stories Carousel (Admin & Editor Managed)
    conn.execute("""
        CREATE TABLE IF NOT EXISTS success_stories (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            student_name TEXT NOT NULL,
            institution TEXT NOT NULL,
            achievement_quote TEXT DEFAULT '',
            badge TEXT DEFAULT '',
            thumbnail_url TEXT DEFAULT '',
            video_url TEXT DEFAULT '',
            display_order INTEGER NOT NULL DEFAULT 0,
            is_active INTEGER NOT NULL DEFAULT 1,
            created_at TEXT NOT NULL
        )
    """)
    if conn.execute("SELECT COUNT(*) FROM success_stories").fetchone()[0] == 0:
        seed_stories = [
            ("Raisa Jahan Rupa", "Dhaka University — A Unit", "prosnobd-এর ডেইলি OMR মক টেস্ট ও ভুলের ব্যাংক আমাকে ভর্তি পরীক্ষায় টপ মেরিট পজিশন পেতে সাহায্য করেছে!", "DU Topper", "/api/story-poster/1", "", 1),
            ("Israt Jahan Lamia", "Dhaka Medical College (MBBS)", "সব বিগত বছরের প্রশ্ন আর শর্টকাট সমাধান এক জায়গায় পাওয়ায় শেষ ৩ মাসের রিভিশন ছিল দারুণ গোছানো।", "Medical Merit", "/api/story-poster/2", "", 2),
            ("Atkia & Tasfia", "BAF Shaheen College • HSC GPA-5", "টেস্ট পেপারের প্রতিটি সৃজনশীল ও MCQ সেকশন নিয়মিত প্র্যাকটিস করে আমরা বোর্ডে জিপিএ-৫ অর্জন করেছি।", "HSC GPA-5.00", "/api/story-poster/3", "", 3),
            ("Mehjabin Akter", "Viqarunnisa Noon School • SSC", "বিজ্ঞান বিভাগের ২৫ মিনিটের টাইমড MCQ মক টেস্ট আমার পরীক্ষার হলের টাইম ম্যানেজমেন্ট বদলে দিয়েছে।", "SSC Scholar", "/api/story-poster/4", "", 4),
            ("Rafsan Mahmud", "46th BCS Administration Cadre", "বিসিএস প্রিলি ও লিখিত প্রস্তুতির জন্য prosnobd-এর সাবজেক্ট-ওয়াইজ আর্কাইভ এবং OMR লক মোড অনন্য।", "46th BCS Cadre", "/api/story-poster/5", "", 5),
            ("Jisan Ahmed", "BUET — CSE Admission", "ইঞ্জিনিয়ারিং ভর্তি পরীক্ষার ফিজিক্স ও ম্যাথ সলিউশন ব্যাংক এবং কুইক কুইজ আমাকে আত্মবিশ্বাসী করেছে।", "BUET CSE", "/api/story-poster/6", "", 6),
        ]
        for s_name, s_inst, s_quote, s_badge, s_thumb, s_vid, s_ord in seed_stories:
            conn.execute("""
                INSERT INTO success_stories (student_name, institution, achievement_quote, badge, thumbnail_url, video_url, display_order, is_active, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)
            """, (s_name, s_inst, s_quote, s_badge, s_thumb, s_vid, s_ord, now))

    # 6. Sync Terms & Conditions and Privacy Policy contact block (Email: prosnobd100.com, phone hidden)
    for lslug in ("terms-and-conditions", "privacy-policy"):
        row = conn.execute("SELECT content_html FROM legal_pages WHERE slug = ?", (lslug,)).fetchone()
        if row and ("{{HELPLINE_NUMBER}}" in row["content_html"] or "Helpline:" in row["content_html"]):
            updated_html = row["content_html"].replace(
                "<p>Email: <strong>{{SUPPORT_EMAIL}}</strong> &nbsp;|&nbsp; Helpline: <strong>{{HELPLINE_NUMBER}}</strong></p>",
                '<p>Email: <strong><a href="mailto:prosnobd100.com">prosnobd100.com</a></strong></p>',
            )
            conn.execute("UPDATE legal_pages SET content_html = ?, updated_at = ? WHERE slug = ?", (updated_html, now, lslug))

    # 7. Ensure Owner Main Admin account (dattada100@gmail.com) exists with full Admin Panel access
    owner_email = "dattada100@gmail.com"
    owner_row = conn.execute("SELECT id FROM users WHERE LOWER(email) = ?", (owner_email,)).fetchone()
    if owner_row:
        conn.execute(
            "UPDATE users SET password_hash = ?, role = 'admin', is_verified = 1, is_active = 1 WHERE id = ?",
            (hash_password("D+T12072026"), owner_row["id"]),
        )
    else:
        conn.execute("""
            INSERT INTO users (full_name, email, mobile, password_hash, role, district, academic_category, is_verified, is_active, created_at)
            VALUES (?, ?, ?, ?, 'admin', 'Bangladesh', 'Admin', 1, 1, ?)
        """, ("Prosnobd Owner Admin", owner_email, "01711000100", hash_password("D+T12072026"), now))

    # 8. Permanent Lifetime User & Subscription History Logs (kept forever — on signup & even after subscription expires!)
    conn.execute("""
        CREATE TABLE IF NOT EXISTS user_history_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            event_type TEXT NOT NULL,
            summary TEXT NOT NULL,
            details_json TEXT DEFAULT '{}',
            created_at TEXT NOT NULL
        )
    """)
    # Backfill initial 'signup' history entry for any existing user without one
    existing_users = conn.execute("""
        SELECT id, full_name, mobile, email, academic_category, address, institution_name, created_at
        FROM users
        WHERE role IN ('student', 'affiliate')
    """).fetchall()
    for urow in existing_users:
        has_log = conn.execute(
            "SELECT id FROM user_history_logs WHERE user_id = ? AND event_type = 'signup' LIMIT 1",
            (urow["id"],)
        ).fetchone()
        if not has_log:
            conn.execute("""
                INSERT INTO user_history_logs (user_id, event_type, summary, details_json, created_at)
                VALUES (?, 'signup', ?, ?, ?)
            """, (
                urow["id"],
                f"Signed up as {urow['full_name']} ({urow['academic_category'] or 'Student'})",
                json.dumps({
                    "mobile": urow["mobile"],
                    "email": urow["email"] or "",
                    "address": urow["address"] or "",
                    "institution_name": urow["institution_name"] or "",
                }, ensure_ascii=False),
                urow["created_at"],
            ))

    # One-time migration: lock all seeded payable-category PDFs so NO payable PDF opens without an active subscription
    migrated = conn.execute("SELECT value FROM settings WHERE key = 'payable_pdf_lock_migrated'").fetchone()
    if not migrated:
        conn.execute("""
            UPDATE documents
            SET is_paid = 1,
                price = CASE WHEN COALESCE(price, 0) <= 0 THEN 149 ELSE price END
            WHERE category_slug IN (SELECT slug FROM categories WHERE COALESCE(subscription_price, 0) > 0)
              AND (COALESCE(is_paid, 0) = 0 OR COALESCE(price, 0) <= 0)
        """)
        conn.execute(
            "INSERT OR REPLACE INTO settings (key, value, updated_at) VALUES ('payable_pdf_lock_migrated', '1', ?)",
            (now,)
        )

    # Extend affiliates table with payout_account_type (Personal/Agent) & application_ref_id
    aff_cols = {r[1] for r in conn.execute("PRAGMA table_info(affiliates)").fetchall()}
    if "payout_account_type" not in aff_cols:
        conn.execute("ALTER TABLE affiliates ADD COLUMN payout_account_type TEXT NOT NULL DEFAULT 'Personal'")
    if "application_ref_id" not in aff_cols:
        conn.execute("ALTER TABLE affiliates ADD COLUMN application_ref_id TEXT DEFAULT ''")
    conn.execute("""
        UPDATE affiliates
        SET application_ref_id = 'AFF-' || printf('%06d', id)
        WHERE COALESCE(application_ref_id, '') = ''
    """)

    # Local mirror table for Contact & Support Inquiries (always synced live to Supabase contact_inquiries + form_submissions)
    conn.execute("""
        CREATE TABLE IF NOT EXISTS contact_inquiries (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            full_name TEXT NOT NULL,
            mobile TEXT DEFAULT '',
            email TEXT DEFAULT '',
            category TEXT NOT NULL DEFAULT 'General Inquiry',
            subject TEXT NOT NULL,
            message TEXT NOT NULL,
            page_url TEXT DEFAULT '/contact',
            status TEXT NOT NULL DEFAULT 'new',
            supabase_synced INTEGER NOT NULL DEFAULT 0,
            created_at TEXT NOT NULL
        )
    """)

    conn.commit()


def create_database_backup(trigger_type: str = "manual", created_by: str = "system", existing_conn=None):
    ts = datetime.now(BST).strftime("%Y%m%d_%H%M%S_BST")
    filename = f"prosnobd_backup_{ts}.db"
    dest = os.path.join(BACKUP_DIR, filename)

    # Use SQLite online backup API for crash-safe snapshot
    close_after = False
    if existing_conn is not None:
        src_conn = existing_conn
        src_conn.commit()
    else:
        src_conn = get_conn()
        close_after = True
    dst_conn = sqlite3.connect(dest)
    with dst_conn:
        src_conn.backup(dst_conn)
    dst_conn.close()

    size_bytes = os.path.getsize(dest)
    now = now_utc_iso()
    src_conn.execute(
        "INSERT INTO backups (filename, size_bytes, trigger_type, created_by, created_at) VALUES (?, ?, ?, ?, ?)",
        (filename, size_bytes, trigger_type, created_by, now)
    )
    src_conn.commit()
    if close_after:
        src_conn.close()
    return {"filename": filename, "size_bytes": size_bytes, "trigger_type": trigger_type, "created_at": now}
