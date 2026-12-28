"""
Business Logic Services for prosnobd:
- Dynamic Settings & Validity Duration Formatting
- Daily Automatic Rotation at 12:00 AM BST (UTC+6) with Admin Pin Override
- Pricing Engine: BDT currency, 30% Subscriber Mock Test Discount, Affiliate Referral/Coupon Buyer Discount & Stacking Rules
- Subscription Access & Single-Device Lock Enforcement
- Refund Eligibility Engine (48h window, PDF view check, >5 videos check, Mock attempt check, Certificate check)
- Affiliate Commission Attribution (30-day cookie, 7-10 day hold, anti-self-referral, automatic reversal on refund)
- Automated Notification Triggers (Payment, Expiry 7-day reminder, Device Change, Affiliate Status, Payout TrxID, OTP)
"""
import json
import re
from datetime import datetime, timedelta, timezone
from db import get_conn, dict_from_row, dicts_from_rows
from security import now_utc_iso, bst_day_index, now_bst, generate_trx_id


def get_settings(conn=None) -> dict:
    close_after = False
    if conn is None:
        conn = get_conn()
        close_after = True
    rows = conn.execute("SELECT key, value FROM settings").fetchall()
    if close_after:
        conn.close()
    return {r["key"]: r["value"] for r in rows}


def format_validity_label(days: int) -> str:
    if days == 365:
        return "1 year"
    if days == 30:
        return "30 days (1 month)"
    if days == 90:
        return "90 days (3 months)"
    if days == 180:
        return "180 days (6 months)"
    if days % 365 == 0:
        yrs = days // 365
        return f"{yrs} years"
    return f"{days} days"


def get_effective_validity_days(conn, category_slug: str = None) -> int:
    settings = get_settings(conn)
    default_days = int(settings.get("default_validity_days", "365") or 365)
    if category_slug:
        cat = conn.execute("SELECT validity_days_override FROM categories WHERE slug = ?", (category_slug,)).fetchone()
        if cat and cat["validity_days_override"]:
            return int(cat["validity_days_override"])
    return default_days


def send_notification(conn, user_id, channel: str, recipient: str, event_type: str, subject: str, message: str):
    conn.execute("""
        INSERT INTO notifications (user_id, channel, recipient, event_type, subject, message, status, created_at)
        VALUES (?, ?, ?, ?, ?, ?, 'sent', ?)
    """, (user_id, channel, recipient, event_type, subject, message, now_utc_iso()))


def log_user_history(conn, user_id: int, event_type: str, summary: str, details: dict = None):
    """Permanently records user milestones (signup, subscription, renewal, course, expiry, refund) forever."""
    conn.execute("""
        INSERT INTO user_history_logs (user_id, event_type, summary, details_json, created_at)
        VALUES (?, ?, ?, ?, ?)
    """, (user_id, event_type, summary, json.dumps(details or {}, ensure_ascii=False), now_utc_iso()))


def sync_expired_subscriptions(conn) -> int:
    """Marks ended subscriptions as 'expired' (NEVER deletes them) and records permanent expiry history."""
    now = now_utc_iso()
    ended = dicts_from_rows(conn.execute("""
        SELECT id, user_id, item_type, item_key, item_title, started_at, expires_at
        FROM subscriptions
        WHERE status = 'active' AND expires_at <= ?
    """, (now,)).fetchall())
    for sub in ended:
        conn.execute("UPDATE subscriptions SET status = 'expired' WHERE id = ?", (sub["id"],))
        log_user_history(
            conn,
            sub["user_id"],
            "subscription_expired",
            f"Subscription period ended: {sub['item_title']} (Expired {sub['expires_at'][:10]})",
            {"subscription_id": sub["id"], "item_type": sub["item_type"], "item_key": sub["item_key"],
             "started_at": sub["started_at"], "expires_at": sub["expires_at"]},
        )
    return len(ended)


def get_all_students_history_summary(conn) -> dict:
    """Returns permanent directory of EVERY student/user who ever signed up (active, expired, or free)."""
    sync_expired_subscriptions(conn)
    now = now_utc_iso()
    users = dicts_from_rows(conn.execute("""
        SELECT id, full_name, email, mobile, role, district, address, institution_name,
               academic_category, bound_device_label, voucher_balance, is_active, created_at
        FROM users
        WHERE role IN ('student', 'affiliate')
        ORDER BY id DESC
    """).fetchall())

    active_cnt = 0
    expired_only_cnt = 0
    free_cnt = 0
    total_lifetime_revenue = 0.0

    for u in users:
        uid = u["id"]
        subs = dicts_from_rows(conn.execute(
            "SELECT id, item_type, item_key, item_title, status, started_at, expires_at FROM subscriptions WHERE user_id = ? ORDER BY id DESC",
            (uid,)
        ).fetchall())
        active_subs = [s for s in subs if s["status"] == "active" and s["expires_at"] > now]
        expired_subs = [s for s in subs if s["status"] == "expired" or (s["status"] == "active" and s["expires_at"] <= now)]
        total_paid = float(conn.execute(
            "SELECT COALESCE(SUM(net_amount), 0) FROM payments WHERE user_id = ? AND status = 'paid'", (uid,)
        ).fetchone()[0] or 0)
        mock_cnt = conn.execute("SELECT COUNT(*) FROM mock_attempts WHERE user_id = ?", (uid,)).fetchone()[0]
        course_cnt = conn.execute("SELECT COUNT(*) FROM course_enrollments WHERE user_id = ?", (uid,)).fetchone()[0]

        if active_subs:
            lifecycle = "active_subscriber"
            active_cnt += 1
        elif expired_subs or subs:
            lifecycle = "expired_subscriber"
            expired_only_cnt += 1
        else:
            lifecycle = "signed_up_free"
            free_cnt += 1

        total_lifetime_revenue += total_paid
        u["lifecycle_status"] = lifecycle
        u["active_subs_count"] = len(active_subs)
        u["expired_subs_count"] = len(expired_subs)
        u["total_subs_count"] = len(subs)
        u["latest_subscription"] = subs[0] if subs else None
        u["total_paid"] = round(total_paid, 2)
        u["mock_attempts_count"] = mock_cnt
        u["courses_count"] = course_cnt

    return {
        "metrics": {
            "total_registered": len(users),
            "active_subscribers": active_cnt,
            "expired_subscribers": expired_only_cnt,
            "free_signups": free_cnt,
            "total_lifetime_paid": round(total_lifetime_revenue, 2),
        },
        "students": users,
    }


def get_single_student_full_history(conn, user_id: int) -> dict:
    """Returns full permanent record & timeline for a single user (even after all subscriptions expire)."""
    sync_expired_subscriptions(conn)
    u = dict_from_row(conn.execute("""
        SELECT id, full_name, email, mobile, role, district, address, institution_name,
               academic_category, bound_device_label, bound_device_fp, device_changes_used,
               voucher_balance, is_active, created_at
        FROM users WHERE id = ?
    """, (user_id,)).fetchone())
    if not u:
        return None
    subs = dicts_from_rows(conn.execute("SELECT * FROM subscriptions WHERE user_id = ? ORDER BY id DESC", (user_id,)).fetchall())
    payments = dicts_from_rows(conn.execute("SELECT * FROM payments WHERE user_id = ? ORDER BY id DESC", (user_id,)).fetchall())
    enrollments = dicts_from_rows(conn.execute("""
        SELECT e.*, c.title AS course_title, c.slug AS course_slug
        FROM course_enrollments e JOIN courses c ON c.id = e.course_id
        WHERE e.user_id = ? ORDER BY e.id DESC
    """, (user_id,)).fetchall())
    attempts = dicts_from_rows(conn.execute("""
        SELECT a.*, m.title AS mock_title
        FROM mock_attempts a JOIN mock_tests m ON m.id = a.mock_test_id
        WHERE a.user_id = ? ORDER BY a.id DESC
    """, (user_id,)).fetchall())
    timeline = dicts_from_rows(conn.execute("""
        SELECT * FROM user_history_logs WHERE user_id = ? ORDER BY id DESC
    """, (user_id,)).fetchall())
    for t in timeline:
        t["details"] = json.loads(t.pop("details_json") or "{}")
    return {
        "student": u,
        "subscriptions": subs,
        "payments": payments,
        "enrollments": enrollments,
        "mock_attempts": attempts,
        "timeline": timeline,
    }


def _load_homepage_overrides(conn) -> dict:
    try:
        rows = conn.execute("SELECT override_key, pinned_item_key, custom_title, custom_image_url FROM homepage_card_overrides").fetchall()
        return {r["override_key"]: dict(r) for r in rows}
    except Exception:
        return {}


def _build_home_rotation_pools():
    """Constructs deterministic pools for all homepage 2x2 daily-rotating slots (12:00 AM BST / UTC+6)."""
    from config import ACADEMIC_TAXONOMY
    from test_paper_config import TEST_PAPER_LEVELS
    from admission_config import ADMISSION_UNIVERSITIES
    from govt_job_config import GOVT_JOB_PAGES

    # 1. Scholarship Class 5 & Class 8 (5 subjects each -> 2 distinct subjects per class daily)
    sch_c5 = [
        {
            "item_key": s["slug"],
            "title": f"Class 5 — {s['name']}",
            "subtitle": f"Primary Class 5 Scholarship • {s['name']} Question Bank",
            "url": f"/scholarship/class-5#subj-{s['slug']}",
            "image": f"/api/home-card-art/scholarship-c5/{s['slug']}",
            "category_badge": "Class 5",
        }
        for s in ACADEMIC_TAXONOMY["scholarship"]["classes"]["class-5"]["subjects"]
    ]
    sch_c8 = [
        {
            "item_key": s["slug"],
            "title": f"Class 8 — {s['name']}",
            "subtitle": f"Junior Class 8 Scholarship • {s['name']} Question Bank",
            "url": f"/scholarship/class-8#subj-{s['slug']}",
            "image": f"/api/home-card-art/scholarship-c8/{s['slug']}",
            "category_badge": "Class 8",
        }
        for s in ACADEMIC_TAXONOMY["scholarship"]["classes"]["class-8"]["subjects"]
    ]

    # 2. SSC & HSC Board Exam (4 groups each: Common Subjects, Science, Commerce, Arts)
    group_defs = [
        ("common-subjects", "Common Subjects"),
        ("science", "Science"),
        ("commerce", "Commerce"),
        ("arts", "Arts"),
    ]
    ssc_pools = {}
    hsc_pools = {}
    for gslug, glabel in group_defs:
        ssc_pools[gslug] = [
            {
                "item_key": s["slug"],
                "title": f"{glabel} — {s['name']}",
                "subtitle": f"SSC 2026 All Boards • {s['name']} Questions & Solutions",
                "url": f"/ssc/{gslug}/2026#subj-{s['slug']}",
                "image": f"/api/home-card-art/ssc-{gslug}/{s['slug']}",
                "category_badge": glabel,
            }
            for s in ACADEMIC_TAXONOMY["ssc"]["groups"][gslug]["subjects"]
        ]
        hsc_pools[gslug] = [
            {
                "item_key": s["slug"],
                "title": f"{glabel} — {s['name']}",
                "subtitle": f"HSC 2026 All Boards • {s['name']} Questions & Solutions",
                "url": f"/hsc/{gslug}/2026#subj-{s['slug']}",
                "image": f"/api/home-card-art/hsc-{gslug}/{s['slug']}",
                "category_badge": glabel,
            }
            for s in ACADEMIC_TAXONOMY["hsc"]["groups"][gslug]["subjects"]
        ]

    # 3. SSC Test Paper & HSC Test Paper (4 groups each: Common Subjects, Science, Commerce, Arts)
    ssc_tp_pools = {}
    hsc_tp_pools = {}
    for gslug, glabel in group_defs:
        ssc_tp_pools[gslug] = [
            {
                "item_key": s["slug"],
                "title": f"{glabel} — {s['name']}",
                "subtitle": f"SSC Test Paper • CQ, MCQ & Verified Answers",
                "url": f"/ssc-test-paper/{gslug}/{s['slug']}#questions-pdfs",
                "image": f"/api/test-paper-banner/ssc-test-paper/{gslug}/{s['slug']}",
                "category_badge": glabel,
            }
            for s in TEST_PAPER_LEVELS["ssc-test-paper"]["groups"][gslug]["subjects"]
        ]
        hsc_tp_pools[gslug] = [
            {
                "item_key": s["slug"],
                "title": f"{glabel} — {s['name']}",
                "subtitle": f"HSC Test Paper • CQ, MCQ & Verified Answers",
                "url": f"/hsc-test-paper/{gslug}/{s['slug']}#questions-pdfs",
                "image": f"/api/test-paper-banner/hsc-test-paper/{gslug}/{s['slug']}",
                "category_badge": glabel,
            }
            for s in TEST_PAPER_LEVELS["hsc-test-paper"]["groups"][gslug]["subjects"]
        ]

    # 4. University Admission (4 cards: General University, Engineering University, Medical, Agricultural University — Named as University + Year!)
    adm_years = ["2026", "2025", "2024"]
    gen_unis = [u for u in ADMISSION_UNIVERSITIES.values() if u["group_slug"] == "general-universities"]
    eng_unis = [u for u in ADMISSION_UNIVERSITIES.values() if u["group_slug"] == "engineering-universities"]
    med_uni = ADMISSION_UNIVERSITIES["medical"]
    agri_uni = ADMISSION_UNIVERSITIES["agricultural-universities"]

    adm_general = []
    for y_idx, yr in enumerate(adm_years):
        for u in gen_unis:
            sl_img = u["slides"][y_idx % len(u["slides"])]["image_url"]
            adm_general.append({
                "item_key": f"{u['slug']}-{yr}",
                "title": f"{u['name']} ({yr})",
                "subtitle": f"{u['bn']} • {len(u['units'])} Admission Units",
                "url": f"{u['route']}?year={yr}#questions-pdfs",
                "image": sl_img,
                "category_badge": "General University",
            })

    adm_engineering = []
    for y_idx, yr in enumerate(adm_years):
        for u in eng_unis:
            sl_img = u["slides"][y_idx % len(u["slides"])]["image_url"]
            adm_engineering.append({
                "item_key": f"{u['slug']}-{yr}",
                "title": f"{u['name']} ({yr})",
                "subtitle": f"{u['bn']} • Engineering Question Bank & Solutions",
                "url": f"{u['route']}?year={yr}#questions-pdfs",
                "image": sl_img,
                "category_badge": "Engineering University",
            })

    adm_medical = []
    for idx, sl in enumerate(med_uni["slides"][:15]):
        yr = adm_years[idx % len(adm_years)]
        adm_medical.append({
            "item_key": f"medical-{idx}-{yr}",
            "title": f"{sl['title']} — Medical ({yr})",
            "subtitle": f"MBBS & BDS Admission Question Bank • Session {yr}",
            "url": f"{med_uni['route']}?year={yr}#questions-pdfs",
            "image": sl["image_url"],
            "category_badge": "Medical",
        })

    adm_agri = []
    for idx, sl in enumerate(agri_uni["slides"]):
        yr = adm_years[idx % len(adm_years)]
        adm_agri.append({
            "item_key": f"acas-{idx}-{yr}",
            "title": f"{sl['title']} ({yr})",
            "subtitle": f"ACAS Agricultural Cluster Admission • Session {yr}",
            "url": f"{agri_uni['route']}?year={yr}#questions-pdfs",
            "image": sl["image_url"],
            "category_badge": "Agricultural University",
        })

    # 5. Govt. Job (4 cards: BCS, Bank Job, Teacher, Police -> directly linked to exact dedicated pages!)
    def gj_pool(cat_slug, badge_label, prefix_filter=None):
        items = []
        for pg in GOVT_JOB_PAGES.values():
            if pg["category_slug"] != cat_slug:
                continue
            if prefix_filter and not pg["page_key"].startswith(prefix_filter):
                continue
            items.append({
                "item_key": pg["page_key"],
                "title": pg["title"],
                "subtitle": f"{pg['section_title']} • Protected View-Only PDFs",
                "url": f"{pg['route']}#questions-pdfs",
                "image": pg["banner_url"],
                "category_badge": badge_label,
            })
        return items

    return {
        "scholarship:class-5": sch_c5,
        "scholarship:class-8": sch_c8,
        "ssc": ssc_pools,
        "hsc": hsc_pools,
        "ssc_test_paper": ssc_tp_pools,
        "hsc_test_paper": hsc_tp_pools,
        "admission": {
            "general": adm_general,
            "engineering": adm_engineering,
            "medical": adm_medical,
            "agricultural": adm_agri,
        },
        "govt_job": {
            "bcs": gj_pool("bcs", "BCS"),
            "bank-job": gj_pool("bank-job", "Bank Job"),
            "teacher": gj_pool("teacher", "Teacher"),
            "police": gj_pool("police-nsi", "Police", prefix_filter="police-and-nsi/police/"),
        },
    }


def _pick_daily_card(slot_key: str, pool: list, day_idx: int, slot_offset: int, overrides: dict, exclude_key: str = None) -> dict:
    """Selects active daily rotated item (or Admin-pinned override) and applies custom title/photocard if set."""
    if not pool:
        return {}
    slot_ov = overrides.get(slot_key) or {}
    pinned_key = (slot_ov.get("pinned_item_key") or "").strip()

    chosen = None
    rotation_mode = "auto_bst"
    active_idx = 0

    if pinned_key:
        for idx, it in enumerate(pool):
            if it["item_key"] == pinned_key:
                chosen = dict(it)
                active_idx = idx
                rotation_mode = "pinned"
                break

    if chosen is None:
        active_idx = (day_idx + slot_offset) % len(pool)
        if exclude_key and len(pool) > 1 and pool[active_idx]["item_key"] == exclude_key:
            active_idx = (active_idx + 1) % len(pool)
        chosen = dict(pool[active_idx])

    # Apply per-item custom title/photocard override (or slot-level custom title/photocard)
    item_ov = overrides.get(f"item:{slot_key}:{chosen['item_key']}") or {}
    custom_title = (item_ov.get("custom_title") or slot_ov.get("custom_title") or "").strip()
    custom_img = (item_ov.get("custom_image_url") or slot_ov.get("custom_image_url") or "").strip()

    title = custom_title or chosen["title"]
    img = custom_img or chosen["image"]

    return {
        "slot_key": slot_key,
        "item_key": chosen["item_key"],
        "title": title,
        "subtitle": chosen["subtitle"],
        "url": chosen["url"],
        "photocard_image": img,
        "category_badge": chosen["category_badge"],
        "rotation_mode": rotation_mode,
        "rotation_pool_size": len(pool),
        "rotation_active_index": active_idx,
        "is_paid": True,
        "bullets": [
            chosen["subtitle"],
            "📌 Admin Pinned • View-Only PDF" if rotation_mode == "pinned" else "🔄 Daily 12:00 AM BST Rotated Card",
        ],
    }


def get_homepage_data(conn, day_offset: int = 0):
    """Returns all dedicated menubar homepage sections in strict 2x2 grids with deterministic 12:00 AM BST daily rotation."""
    day_idx = bst_day_index() + int(day_offset or 0)
    bst_now = now_bst() + timedelta(days=int(day_offset or 0))
    next_midnight = (now_bst() + timedelta(days=1)).replace(hour=0, minute=0, second=0, microsecond=0)
    seconds_until_rotation = int((next_midnight - now_bst()).total_seconds())

    pools = _build_home_rotation_pools()
    overrides = _load_homepage_overrides(conn)

    # 1. Scholarship Exam (Class 5 & 8) — 2x2: Cards 1 & 2 = 2 DIFFERENT Class 5 subjects; Cards 3 & 4 = 2 DIFFERENT Class 8 subjects
    c5_pool = pools["scholarship:class-5"]
    c8_pool = pools["scholarship:class-8"]
    c5_1 = _pick_daily_card("scholarship:class-5:1", c5_pool, day_idx * 2, 0, overrides)
    c5_2 = _pick_daily_card("scholarship:class-5:2", c5_pool, day_idx * 2, 1, overrides, exclude_key=c5_1.get("item_key"))
    c8_1 = _pick_daily_card("scholarship:class-8:1", c8_pool, day_idx * 2, 2, overrides)
    c8_2 = _pick_daily_card("scholarship:class-8:2", c8_pool, day_idx * 2, 3, overrides, exclude_key=c8_1.get("item_key"))
    scholarship_cards = [c5_1, c5_2, c8_1, c8_2]

    # 2. SSC — 2x2: Common Subjects, Science, Commerce, Arts (each rotates daily across its subjects)
    groups_seq = ["common-subjects", "science", "commerce", "arts"]
    ssc_cards = [
        _pick_daily_card(f"ssc:{g}", pools["ssc"][g], day_idx, idx, overrides)
        for idx, g in enumerate(groups_seq)
    ]

    # 3. HSC — 2x2: Common Subjects, Science, Commerce, Arts (each rotates daily across its subjects)
    hsc_cards = [
        _pick_daily_card(f"hsc:{g}", pools["hsc"][g], day_idx, idx, overrides)
        for idx, g in enumerate(groups_seq)
    ]

    # 4. University Admission — 2x2: General University, Engineering University, Medical, Agricultural University (Named as University + Year)
    admission_cards = [
        _pick_daily_card("admission:general", pools["admission"]["general"], day_idx, 0, overrides),
        _pick_daily_card("admission:engineering", pools["admission"]["engineering"], day_idx, 1, overrides),
        _pick_daily_card("admission:medical", pools["admission"]["medical"], day_idx, 2, overrides),
        _pick_daily_card("admission:agricultural", pools["admission"]["agricultural"], day_idx, 3, overrides),
    ]

    # 5A & 5B. SSC Test Paper (2x2) & HSC Test Paper (2x2): Common Subjects, Science, Commerce, Arts
    ssc_tp_cards = [
        _pick_daily_card(f"ssc-test-paper:{g}", pools["ssc_test_paper"][g], day_idx, idx + 1, overrides)
        for idx, g in enumerate(groups_seq)
    ]
    hsc_tp_cards = [
        _pick_daily_card(f"hsc-test-paper:{g}", pools["hsc_test_paper"][g], day_idx, idx + 2, overrides)
        for idx, g in enumerate(groups_seq)
    ]

    # 6. Govt. Job — 2x2: BCS, Bank Job, Teacher, Police (respects homepage_card_overrides)
    govt_meta = [
        ("govt-job:bcs", "bcs", "bcs", "", 0),
        ("govt-job:bank-job", "bank-job", "bank-job", "", 1),
        ("govt-job:teacher", "teacher", "teacher", "", 2),
        ("govt-job:police", "police", "police-nsi", "police", 3),
    ]
    govt_cards = []
    for skey, pkey, cslug, subc, off in govt_meta:
        card = _pick_daily_card(skey, pools["govt_job"][pkey], day_idx, off, overrides)
        card["category_slug"] = cslug
        card["sub_category"] = subc
        govt_cards.append(card)

    # 7. Others — 2x2 Fixed Clickable Cards: Web Development with AI, Cyber security, Python, Microsoft Office
    fixed_slugs = ["web-development-with-ai", "cyber-security", "python", "microsoft-office"]
    course_rows = dicts_from_rows(conn.execute("""
        SELECT id, slug, title, subtitle, badge, instructor, duration, level, price, photocard_image
        FROM courses WHERE slug IN ('web-development-with-ai', 'cyber-security', 'python', 'microsoft-office')
    """).fetchall())
    by_slug = {c["slug"]: c for c in course_rows}
    courses = []
    for sl in fixed_slugs:
        c = by_slug.get(sl)
        if not c:
            continue
        c["url"] = f"/others/courses/{c['slug']}"
        c["category_badge"] = c.get("badge") or "Career Course"
        c["bullets"] = [
            f"{c['duration']} • {c['level']}",
            f"Instant Enrollment • ৳{int(c['price'])} BDT",
        ]
        courses.append(c)

    stories = dicts_from_rows(conn.execute("""
        SELECT id, student_name, institution, achievement_quote, badge, thumbnail_url, video_url, display_order
        FROM success_stories
        WHERE is_active = 1
        ORDER BY display_order ASC, id ASC
    """).fetchall())

    return {
        "bst_date": bst_now.strftime("%Y-%m-%d"),
        "bst_time": bst_now.strftime("%I:%M %p BST"),
        "bst_day_index": day_idx,
        "seconds_until_rotation": seconds_until_rotation,
        "success_stories": stories,
        "sections": {
            "scholarship": scholarship_cards,
            "ssc": ssc_cards,
            "hsc": hsc_cards,
            "admission": admission_cards,
            "ssc_test_paper": ssc_tp_cards,
            "hsc_test_paper": hsc_tp_cards,
            "test_papers": ssc_tp_cards,
            "govt_job": govt_cards,
            "others": courses,
        },
    }


def get_admin_homepage_rotation_catalog(conn):
    """Returns all configurable homepage 2x2 slots, their full candidate pools, and active overrides for Admin/Editor."""
    pools = _build_home_rotation_pools()
    overrides = _load_homepage_overrides(conn)
    slots = [
        ("scholarship:class-5:1", "Scholarship — Card 1 (Class 5 Slot A)", pools["scholarship:class-5"]),
        ("scholarship:class-5:2", "Scholarship — Card 2 (Class 5 Slot B)", pools["scholarship:class-5"]),
        ("scholarship:class-8:1", "Scholarship — Card 3 (Class 8 Slot A)", pools["scholarship:class-8"]),
        ("scholarship:class-8:2", "Scholarship — Card 4 (Class 8 Slot B)", pools["scholarship:class-8"]),
        ("ssc:common-subjects", "SSC — Common Subjects", pools["ssc"]["common-subjects"]),
        ("ssc:science", "SSC — Science", pools["ssc"]["science"]),
        ("ssc:commerce", "SSC — Commerce", pools["ssc"]["commerce"]),
        ("ssc:arts", "SSC — Arts", pools["ssc"]["arts"]),
        ("hsc:common-subjects", "HSC — Common Subjects", pools["hsc"]["common-subjects"]),
        ("hsc:science", "HSC — Science", pools["hsc"]["science"]),
        ("hsc:commerce", "HSC — Commerce", pools["hsc"]["commerce"]),
        ("hsc:arts", "HSC — Arts", pools["hsc"]["arts"]),
        ("admission:general", "Admission Test — General University", pools["admission"]["general"]),
        ("admission:engineering", "Admission Test — Engineering University", pools["admission"]["engineering"]),
        ("admission:medical", "Admission Test — Medical", pools["admission"]["medical"]),
        ("admission:agricultural", "Admission Test — Agricultural University", pools["admission"]["agricultural"]),
        ("ssc-test-paper:common-subjects", "SSC Test Paper — Common Subjects", pools["ssc_test_paper"]["common-subjects"]),
        ("ssc-test-paper:science", "SSC Test Paper — Science", pools["ssc_test_paper"]["science"]),
        ("ssc-test-paper:commerce", "SSC Test Paper — Commerce", pools["ssc_test_paper"]["commerce"]),
        ("ssc-test-paper:arts", "SSC Test Paper — Arts", pools["ssc_test_paper"]["arts"]),
        ("hsc-test-paper:common-subjects", "HSC Test Paper — Common Subjects", pools["hsc_test_paper"]["common-subjects"]),
        ("hsc-test-paper:science", "HSC Test Paper — Science", pools["hsc_test_paper"]["science"]),
        ("hsc-test-paper:commerce", "HSC Test Paper — Commerce", pools["hsc_test_paper"]["commerce"]),
        ("hsc-test-paper:arts", "HSC Test Paper — Arts", pools["hsc_test_paper"]["arts"]),
        ("govt-job:bcs", "Govt. Job — BCS", pools["govt_job"]["bcs"]),
        ("govt-job:bank-job", "Govt. Job — Bank Job", pools["govt_job"]["bank-job"]),
        ("govt-job:teacher", "Govt. Job — Teacher", pools["govt_job"]["teacher"]),
        ("govt-job:police", "Govt. Job — Police", pools["govt_job"]["police"]),
    ]
    out = []
    for skey, slabel, pool in slots:
        ov = overrides.get(skey) or {}
        out.append({
            "slot_key": skey,
            "label": slabel,
            "pinned_item_key": ov.get("pinned_item_key", ""),
            "custom_title": ov.get("custom_title", ""),
            "custom_image_url": ov.get("custom_image_url", ""),
            "items": [{"item_key": it["item_key"], "title": it["title"]} for it in pool],
        })
    return {"slots": out, "overrides": overrides}


def build_document_deep_link(doc: dict) -> str:
    cat = doc["category_slug"]
    sub = (doc.get("sub_category") or "").strip().lower()
    subj = (doc.get("subject") or "").strip().lower()
    yr = doc.get("year") or "2026"
    if cat == "scholarship":
        if sub in ("class-5", "class-8"):
            anchor = f"#subj-{subj}" if subj else f"#doc-{doc['slug']}"
            return f"/scholarship/{sub}{anchor}"
        return f"/scholarship#doc-{doc['slug']}"
    if cat in ("ssc-test-paper", "hsc-test-paper"):
        psec = (doc.get("paper_section") or "").strip().lower()
        if psec and sub in ("common-subjects", "science", "commerce", "arts") and subj:
            return f"/{cat}/{sub}/{subj}#sec-{psec}"
        if sub in ("common-subjects", "science", "commerce", "arts"):
            lvl = "ssc" if cat == "ssc-test-paper" else "hsc"
            anchor = f"#subj-{subj}" if subj else f"#doc-{doc['slug']}"
            return f"/{lvl}/{sub}/{yr}{anchor}"
        return f"/test-paper/{cat}#doc-{doc['slug']}"
    if cat == "university-admission":
        from admission_config import ADMISSION_UNIVERSITIES
        if sub in ADMISSION_UNIVERSITIES:
            anchor = f"#subj-{subj}" if subj else f"#doc-{doc['slug']}"
            return f"{ADMISSION_UNIVERSITIES[sub]['route']}{anchor}"
        return f"/university-admission#doc-{doc['slug']}"
    if cat == "police-nsi" and sub == "police" and not subj:
        return f"/govt-job/police-nsi/police#doc-{doc['slug']}"
    if sub:
        route_cat = "police-and-nsi" if cat == "police-nsi" else cat
        from govt_job_config import GOVT_JOB_PAGES
        cands = [
            f"/govt-job/{route_cat}/{subj}" if sub == "post" else f"/govt-job/{route_cat}/{sub}/{subj}",
            f"/govt-job/{route_cat}/{sub}",
        ]
        for cand in cands:
            if cand in GOVT_JOB_PAGES:
                return f"{cand}#questions-pdfs"
    return f"/govt-job/{cat}#doc-{doc['slug']}"


def has_active_subscription(conn, user_id: int, item_type: str, item_key: str) -> bool:
    if not user_id:
        return False
    now = now_utc_iso()
    row = conn.execute("""
        SELECT id FROM subscriptions
        WHERE user_id = ? AND item_type = ? AND item_key = ?
          AND status = 'active' AND expires_at > ?
        LIMIT 1
    """, (user_id, item_type, item_key, now)).fetchone()
    return row is not None


_BN_DIGITS = str.maketrans("০১২৩৪৫৬৭৮৯", "0123456789")


def extract_document_year_sort_key(doc: dict) -> tuple:
    """
    Deterministic descending sort key by exam year (latest year first), regardless of when posted.
    Supports 4-digit years ('2026'), session ranges ('2025-26'), Bangla digits ('২০২৬'),
    and title fallback when year is blank.
    """
    raw_yr = str(doc.get("year") or "").translate(_BN_DIGITS).strip()
    nums = [int(m) for m in re.findall(r"(?:19|20)\d{2}", raw_yr)]
    if not nums:
        title_en = str(doc.get("title") or "").translate(_BN_DIGITS)
        nums = [int(m) for m in re.findall(r"(?:19|20)\d{2}", title_en)]
    doc_id = int(doc.get("id") or 0)
    if nums:
        top_yr = max(nums)
        m_sess = re.search(r"((?:19|20)\d{2})\s*[-/]\s*(\d{2})\b", raw_yr)
        if m_sess:
            y1 = int(m_sess.group(1))
            y2_short = int(m_sess.group(2))
            end_yr = (y1 // 100) * 100 + y2_short
            if end_yr < y1:
                end_yr += 100
            return (max(top_yr, y1), end_yr, doc_id)
        return (top_yr, top_yr, doc_id)
    return (0, 0, doc_id)


def sort_documents_by_latest_year(docs: list) -> list:
    """Serializes PDF documents strictly by year descending (latest year comes first), ignoring posting order."""
    return sorted(docs, key=extract_document_year_sort_key, reverse=True)


def is_document_payable(doc: dict) -> bool:
    """Returns True if a PDF/document is payable (marked paid OR has a non-zero price)."""
    if not doc:
        return True
    return bool(doc.get("is_paid")) or float(doc.get("price") or 0) > 0.0


def user_can_access_document(conn, user: dict, doc: dict) -> bool:
    if not is_document_payable(doc):
        return True
    if not user:
        return False
    if user["role"] in ("admin", "editor"):
        return True
    if has_active_subscription(conn, user["id"], "category_sub", doc["category_slug"]):
        return True
    if has_active_subscription(conn, user["id"], "document", doc["slug"]):
        return True
    return False


def user_has_course_access(conn, user: dict, course_id: int, course_slug: str) -> bool:
    if not user:
        return False
    if user["role"] in ("admin", "editor"):
        return True
    enr = conn.execute("""
        SELECT id FROM course_enrollments WHERE user_id = ? AND course_id = ? AND status = 'active'
    """, (user["id"], course_id)).fetchone()
    if not enr:
        return False
    # If the course has subscription records, require an active non-expired subscription
    any_sub = conn.execute("""
        SELECT id FROM subscriptions WHERE user_id = ? AND item_type = 'course' AND item_key = ? LIMIT 1
    """, (user["id"], course_slug)).fetchone()
    if any_sub and not has_active_subscription(conn, user["id"], "course", course_slug):
        return False
    return True


def calculate_checkout_quote(conn, user: dict, item_type: str, item_key: str, ref_code: str = None, coupon_code: str = None, use_voucher: bool = False):
    """
    Computes exact BDT price breakdown:
    - Base amount
    - Automatic 30% Subscriber Discount for Mock Test packages when holding matching active category subscription
    - Affiliate referral/coupon buyer discount (global default or per-affiliate override, with Admin stacking rule)
    - Anti-self-referral check
    - Validity duration note (dynamically from Admin settings / category override)
    """
    settings = get_settings(conn)
    currency = settings.get("currency", "BDT")
    currency_symbol = settings.get("currency_symbol", "৳")

    base_amount = 0.0
    item_title = ""
    category_slug = None

    if item_type == "category_sub":
        cat = conn.execute("SELECT * FROM categories WHERE slug = ?", (item_key,)).fetchone()
        if not cat:
            return None, "Category not found"
        base_amount = float(cat["subscription_price"])
        category_slug = cat["slug"]
        validity_days = get_effective_validity_days(conn, category_slug)
        item_title = f"{cat['name']} Subscription ({format_validity_label(validity_days)})"
    elif item_type == "mock_package":
        mp = conn.execute("SELECT * FROM mock_packages WHERE category_slug = ? AND is_active = 1", (item_key,)).fetchone()
        cat = conn.execute("SELECT * FROM categories WHERE slug = ?", (item_key,)).fetchone()
        if not mp and not cat:
            return None, "Mock Test category not found"
        base_amount = float(mp["price"]) if mp else float(cat["mock_test_price"])
        pkg_name = mp["name"] if mp else cat["name"]
        category_slug = item_key
        validity_days = get_effective_validity_days(conn, category_slug)
        item_title = f"{pkg_name} Mock Test Package"
    elif item_type == "course":
        course = conn.execute("SELECT * FROM courses WHERE slug = ?", (item_key,)).fetchone()
        if not course:
            return None, "Course not found"
        base_amount = float(course["price"])
        validity_days = get_effective_validity_days(conn, None)
        item_title = f"Course: {course['title']}"
    elif item_type == "document":
        doc = conn.execute("SELECT * FROM documents WHERE slug = ?", (item_key,)).fetchone()
        if not doc:
            return None, "Question paper not found"
        base_amount = float(doc["price"] or 149)
        category_slug = doc["category_slug"]
        validity_days = get_effective_validity_days(conn, category_slug)
        item_title = doc["title"]
    else:
        return None, "Invalid item type"

    # 1. Check 30% Subscriber Discount on matching Mock Test category
    subscriber_discount = 0.0
    subscriber_discount_applied = False
    if item_type == "mock_package" and user and has_active_subscription(conn, user["id"], "category_sub", category_slug):
        subscriber_discount = round(base_amount * 0.30, 2)
        subscriber_discount_applied = True

    # 2. Resolve Affiliate from coupon_code or ref_code
    affiliate = None
    affiliate_note = ""
    lookup_coupon = (coupon_code or "").strip().upper()
    lookup_ref = (ref_code or "").strip().upper()

    if lookup_coupon:
        affiliate = dict_from_row(conn.execute(
            "SELECT * FROM affiliates WHERE UPPER(coupon_code) = ? AND status = 'approved'", (lookup_coupon,)
        ).fetchone())
        if not affiliate:
            affiliate_note = "Invalid or inactive coupon code."
    if not affiliate and lookup_ref:
        affiliate = dict_from_row(conn.execute(
            "SELECT * FROM affiliates WHERE UPPER(ref_code) = ? AND status = 'approved'", (lookup_ref,)
        ).fetchone())

    # Anti-Abuse: Strictly block self-referrals
    if affiliate and user:
        user_email = (user.get("email") or "").lower()
        if (
            affiliate["user_id"] == user["id"]
            or (user_email and affiliate["email"].lower() == user_email)
            or affiliate["mobile"] == user["mobile"]
            or affiliate["payout_mobile"] == user["mobile"]
        ):
            affiliate = None
            affiliate_note = "Self-referral is strictly blocked by prosnobd anti-abuse policy."

    # 3. Compute Affiliate Buyer Discount + Stacking Rule
    affiliate_discount = 0.0
    stacking_rule = settings.get("affiliate_discount_stacking", "stack")
    if affiliate:
        d_type = affiliate["buyer_discount_type_override"] or settings.get("affiliate_buyer_discount_type", "percent")
        d_val = (
            float(affiliate["buyer_discount_value_override"])
            if affiliate["buyer_discount_value_override"] is not None
            else float(settings.get("affiliate_buyer_discount_value", "10") or 0)
        )
        if d_type == "fixed":
            raw_aff_disc = min(base_amount, d_val)
        else:
            raw_aff_disc = round(base_amount * (d_val / 100.0), 2)

        if subscriber_discount_applied:
            if stacking_rule == "stack":
                # Apply affiliate discount on remaining amount after subscriber 30% discount
                after_sub = max(0.0, base_amount - subscriber_discount)
                affiliate_discount = min(after_sub, round(after_sub * (d_val / 100.0), 2) if d_type == "percent" else d_val)
            elif stacking_rule == "best_only":
                if raw_aff_disc > subscriber_discount:
                    subscriber_discount = 0.0
                    subscriber_discount_applied = False
                    affiliate_discount = raw_aff_disc
                else:
                    affiliate_discount = 0.0
                    affiliate_note = "30% subscriber discount applied (higher than referral discount)."
            elif stacking_rule == "subscriber_only":
                affiliate_discount = 0.0
                affiliate_note = "30% subscriber discount active (non-stackable per Admin rule)."
        else:
            affiliate_discount = raw_aff_disc

    subtotal = max(0.0, round(base_amount - subscriber_discount - affiliate_discount, 2))

    # Optional prosnobd Voucher balance
    voucher_used = 0.0
    if use_voucher and user and float(user.get("voucher_balance") or 0) > 0:
        voucher_used = min(subtotal, float(user["voucher_balance"]))
    net_amount = max(0.0, round(subtotal - voucher_used, 2))

    validity_label = format_validity_label(validity_days)
    return {
        "item_type": item_type,
        "item_key": item_key,
        "item_title": item_title,
        "category_slug": category_slug,
        "currency": currency,
        "currency_symbol": currency_symbol,
        "base_amount": base_amount,
        "subscriber_discount": subscriber_discount,
        "subscriber_discount_applied": subscriber_discount_applied,
        "affiliate_discount": affiliate_discount,
        "affiliate_id": affiliate["id"] if affiliate else None,
        "affiliate_ref": affiliate["ref_code"] if affiliate else None,
        "coupon_code": affiliate["coupon_code"] if (affiliate and lookup_coupon) else (lookup_coupon if affiliate else None),
        "affiliate_note": affiliate_note,
        "stacking_rule": stacking_rule,
        "voucher_used": voucher_used,
        "net_amount": net_amount,
        "validity_days": validity_days,
        "validity_label": validity_label,
        "mandatory_notes": [
            f"This subscription is valid for {validity_label}.",
            "Accessible by one device only. Changing to a new device requires permission from prosnobd."
        ],
    }, None


def complete_payment_and_grant_access(
    conn, user: dict, quote: dict, gateway: str, enroll_form: dict = None
):
    """
    Verifies payment, grants instant post-payment access, logs notification,
    and records affiliate commission (with 7-10 day hold window).
    """
    now = now_utc_iso()
    trx_id = generate_trx_id("PBD")
    settings = get_settings(conn)

    # Deduct voucher if applied
    if quote["voucher_used"] > 0:
        conn.execute(
            "UPDATE users SET voucher_balance = MAX(0, voucher_balance - ?) WHERE id = ?",
            (quote["voucher_used"], user["id"])
        )

    cur = conn.execute("""
        INSERT INTO payments (
            trx_id, user_id, item_type, item_key, item_title, category_slug,
            base_amount, subscriber_discount, affiliate_discount, voucher_used, net_amount,
            currency, gateway, status, affiliate_id, coupon_code, terms_accepted, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'paid', ?, ?, 1, ?)
    """, (
        trx_id, user["id"], quote["item_type"], quote["item_key"], quote["item_title"],
        quote["category_slug"], quote["base_amount"], quote["subscriber_discount"],
        quote["affiliate_discount"], quote["voucher_used"], quote["net_amount"],
        quote["currency"], gateway, quote["affiliate_id"], quote["coupon_code"], now
    ))
    payment_id = cur.lastrowid

    # Grant instant access
    expires_at = (datetime.now(timezone.utc) + timedelta(days=quote["validity_days"])).strftime("%Y-%m-%dT%H:%M:%SZ")
    conn.execute("""
        INSERT INTO subscriptions (user_id, item_type, item_key, item_title, category_slug, status, started_at, expires_at, payment_id)
        VALUES (?, ?, ?, ?, ?, 'active', ?, ?, ?)
    """, (
        user["id"], quote["item_type"], quote["item_key"], quote["item_title"],
        quote["category_slug"], now, expires_at, payment_id
    ))

    # Course enrollment record
    if quote["item_type"] == "course":
        course = conn.execute("SELECT id FROM courses WHERE slug = ?", (quote["item_key"],)).fetchone()
        if course:
            ef = enroll_form or {}
            conn.execute("""
                INSERT INTO course_enrollments (user_id, course_id, student_name, student_mobile, student_email, completed_lessons_json, status, enrolled_at)
                VALUES (?, ?, ?, ?, ?, '[]', 'active', ?)
                ON CONFLICT(user_id, course_id) DO UPDATE SET status='active', enrolled_at=excluded.enrolled_at
            """, (
                user["id"], course["id"],
                ef.get("full_name") or user["full_name"],
                ef.get("mobile") or user["mobile"],
                ef.get("email") or user["email"],
                now
            ))

    # Record Affiliate Commission (calculated on net paid amount after any buyer discount)
    if quote["affiliate_id"] and quote["net_amount"] > 0:
        aff = dict_from_row(conn.execute("SELECT * FROM affiliates WHERE id = ?", (quote["affiliate_id"],)).fetchone())
        if aff and aff["status"] == "approved":
            rate = float(aff["commission_rate_override"]) if aff["commission_rate_override"] is not None else float(settings.get("affiliate_commission_rate", "15") or 15)
            comm_amt = round(quote["net_amount"] * (rate / 100.0), 2)
            hold_days = int(settings.get("affiliate_hold_days", "8") or 8)
            matures_at = (datetime.now(timezone.utc) + timedelta(days=hold_days)).strftime("%Y-%m-%dT%H:%M:%SZ")
            conn.execute("""
                INSERT INTO affiliate_commissions (affiliate_id, payment_id, buyer_user_id, net_sale_amount, commission_rate, commission_amount, status, matures_at, created_at)
                VALUES (?, ?, ?, ?, ?, ?, 'pending', ?, ?)
            """, (aff["id"], payment_id, user["id"], quote["net_amount"], rate, comm_amt, matures_at, now))

    # Automated Email/SMS Notification
    send_notification(
        conn, user["id"], "email+sms", f"{user['email']} / {user['mobile']}",
        "payment_confirmed",
        f"Payment Confirmed — {quote['item_title']}",
        f"Thank you! Your payment of {quote['currency']} {quote['net_amount']:.2f} via {gateway} (TrxID: {trx_id}) is verified. Instant access granted for {quote['validity_label']}."
    )

    # Permanent Lifetime User History Log
    log_user_history(
        conn,
        user["id"],
        "course_enrolled" if quote["item_type"] == "course" else "subscription_started",
        f"Unlocked {quote['item_title']} ({quote['currency']} {quote['net_amount']:.2f} via {gateway}, TrxID: {trx_id}) — valid until {expires_at[:10]}",
        {
            "payment_id": payment_id, "trx_id": trx_id, "item_type": quote["item_type"],
            "item_key": quote["item_key"], "net_amount": quote["net_amount"],
            "gateway": gateway, "expires_at": expires_at,
        },
    )

    return {"payment_id": payment_id, "trx_id": trx_id, "expires_at": expires_at, "net_amount": quote["net_amount"]}


def evaluate_refund_eligibility(conn, user_id: int, payment: dict) -> tuple:
    """
    Checks Cancellation & Refund Policy rules:
    - Within 48 hours of payment
    - Not opened/viewed any paid PDF under the category/package
    - Not completed > 5 paid course videos
    - Not attempted any Mock Test under the package
    - Not earned a Course Certificate
    """
    reasons_blocked = []
    paid_dt = datetime.strptime(payment["created_at"], "%Y-%m-%dT%H:%M:%SZ").replace(tzinfo=timezone.utc)
    hours_elapsed = (datetime.now(timezone.utc) - paid_dt).total_seconds() / 3600.0
    if hours_elapsed > 48.0:
        reasons_blocked.append(f"Request submitted after 48 hours ({hours_elapsed:.1f}h elapsed).")

    if payment["item_type"] in ("category_sub", "document"):
        viewed = conn.execute("""
            SELECT COUNT(*) FROM pdf_view_logs
            WHERE user_id = ? AND category_slug = ? AND viewed_at >= ?
        """, (user_id, payment["category_slug"] or "", payment["created_at"])).fetchone()[0]
        if viewed > 0:
            reasons_blocked.append(f"User has already opened/viewed {viewed} paid PDF(s).")

    if payment["item_type"] == "mock_package":
        attempts = conn.execute("""
            SELECT COUNT(*) FROM mock_attempts
            WHERE user_id = ? AND category_slug = ? AND submitted_at >= ?
        """, (user_id, payment["category_slug"] or "", payment["created_at"])).fetchone()[0]
        if attempts > 0:
            reasons_blocked.append(f"User has already attempted {attempts} Mock Test(s) under this package.")

    if payment["item_type"] == "course":
        course = conn.execute("SELECT id FROM courses WHERE slug = ?", (payment["item_key"],)).fetchone()
        if course:
            enr = conn.execute("SELECT completed_lessons_json, certificate_earned FROM course_enrollments WHERE user_id = ? AND course_id = ?", (user_id, course["id"])).fetchone()
            if enr:
                done = json.loads(enr["completed_lessons_json"] or "[]")
                if len(done) > 5:
                    reasons_blocked.append(f"User has completed {len(done)} paid course videos (limit: 5).")
                if enr["certificate_earned"]:
                    reasons_blocked.append("User has already earned the Course Certificate.")

    return (len(reasons_blocked) == 0, "; ".join(reasons_blocked) if reasons_blocked else "Eligible under 48-hour policy checks.")


def run_expiry_reminders(conn) -> int:
    """Finds active subscriptions expiring within 7 days and triggers automated Email/SMS reminders."""
    now_dt = datetime.now(timezone.utc)
    in_7_days = (now_dt + timedelta(days=7)).strftime("%Y-%m-%dT%H:%M:%SZ")
    now_iso = now_dt.strftime("%Y-%m-%dT%H:%M:%SZ")

    subs = conn.execute("""
        SELECT s.*, u.email, u.mobile, u.full_name
        FROM subscriptions s JOIN users u ON u.id = s.user_id
        WHERE s.status = 'active' AND s.expires_at > ? AND s.expires_at <= ?
    """, (now_iso, in_7_days)).fetchall()

    count = 0
    for s in subs:
        # Avoid duplicate reminder for the same subscription within 7 days
        exists = conn.execute("""
            SELECT id FROM notifications
            WHERE user_id = ? AND event_type = 'expiry_reminder' AND subject LIKE ?
        """, (s["user_id"], f"%{s['item_title']}%")).fetchone()
        if not exists:
            send_notification(
                conn, s["user_id"], "email+sms", f"{s['email']} / {s['mobile']}",
                "expiry_reminder",
                f"Subscription Expiring Soon — {s['item_title']}",
                f"Dear {s['full_name']}, your subscription '{s['item_title']}' expires on {s['expires_at'][:10]}. Renew on www.prosnobd.com to continue uninterrupted access."
            )
            count += 1
    return count


def mature_eligible_commissions(conn):
    """Transitions pending affiliate commissions whose 7-10 day hold window has passed to matured."""
    now = now_utc_iso()
    conn.execute("""
        UPDATE affiliate_commissions
        SET status = 'matured'
        WHERE status = 'pending' AND matures_at <= ?
    """, (now,))
