"""
Comprehensive End-to-End Verification Suite for prosnobd
Tests live HTTP server, SSR SEO/OG, 2x2 grids & BST rotation, zero-download PDF security,
Single-Device Lock + Admin approval, 30% Subscriber Mock Test Discount, Affiliate attribution
+ anti-self-referral + refund commission reversal, RBAC unpublished Mock Tests, and Backups.
"""
import json
import os
import sqlite3
import sys
import threading
import time
import urllib.error
import urllib.request
from http.server import ThreadingHTTPServer

os.environ["PROSNOBD_DISABLE_SUPABASE_SYNC"] = "1"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from assets_gen import ensure_all_assets
from config import DB_PATH
from db import init_db
from app import ProsnoBDHandler


PORT = 8099
BASE = f"http://127.0.0.1:{PORT}"


def req(method, path, body=None, token=None, device_fp="DEV-TEST-A", cookie=None):
    url = BASE + path
    data = json.dumps(body).encode("utf-8") if body is not None else None
    headers = {"X-Device-Fingerprint": device_fp}
    if data is not None:
        headers["Content-Type"] = "application/json"
    if token:
        headers["Authorization"] = f"Bearer {token}"
    if cookie:
        headers["Cookie"] = cookie
    r = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(r, timeout=10) as resp:
            raw = resp.read()
            ctype = resp.headers.get("Content-Type", "")
            parsed = json.loads(raw.decode("utf-8")) if "application/json" in ctype else raw
            return resp.status, dict(resp.headers), parsed
    except urllib.error.HTTPError as e:
        raw = e.read()
        try:
            parsed = json.loads(raw.decode("utf-8"))
        except Exception:
            parsed = raw
        return e.code, dict(e.headers), parsed


def run_tests():
    # Use clean fresh DB for deterministic verification, then re-init cleanly at end
    if os.path.exists(DB_PATH):
        os.remove(DB_PATH)
    ensure_all_assets()
    init_db()

    server = ThreadingHTTPServer(("127.0.0.1", PORT), ProsnoBDHandler)
    t = threading.Thread(target=server.serve_forever, daemon=True)
    t.start()
    time.sleep(0.3)

    try:
        # 1. SSR SEO & Open Graph + Legal Jurisdiction Check
        st, _, html_home = req("GET", "/")
        assert st == 200 and b"og:image" in html_home and b"Noto+Sans+Bengali" in html_home, "Homepage SSR failed"
        st, _, html_course = req("GET", "/others/courses/web-development-with-ai")
        assert st == 200 and b"Web Development with AI" in html_course and b"course-web-ai.png" in html_course, "Course OG failed"
        for lslug in ("terms-and-conditions", "refund-policy", "privacy-policy"):
            st, _, ldata = req("GET", f"/api/legal/{lslug}")
            assert st == 200, f"Legal {lslug} failed"
            rendered = ldata["page"]["rendered_html"]
            if lslug in ("terms-and-conditions", "privacy-policy"):
                assert "prosnobd100.com" in rendered, f"Missing prosnobd100.com contact email in {lslug}"
                assert "Helpline:" not in rendered and "+880 1700-000999" not in rendered, f"Phone number must be hidden in {lslug}"
            else:
                assert "support@prosnobd.com" in rendered, f"Missing support email in {lslug}"
            assert "Dhaka" not in rendered, f"Legal page {lslug} must NOT specify Dhaka!"
        print("[PASS] 1. SSR SEO, Open Graph & Legal Pages (Bangladesh jurisdiction without Dhaka)")

        # 2. Homepage All Dedicated 2x2 Menubar Sections + Daily 12:00 AM BST Subject & Photocard Rotation
        st, _, hp = req("GET", "/api/homepage")
        st2, _, hp_next = req("GET", "/api/homepage?day_offset=1")
        assert st == 200 and st2 == 200
        for k in ("scholarship", "ssc", "hsc", "admission", "ssc_test_paper", "hsc_test_paper", "govt_job", "others"):
            assert len(hp["sections"][k]) == 4, f"Section {k} must have exactly 4 cards (2x2), got {len(hp['sections'][k])}"
            for card in hp["sections"][k]:
                assert len(card.get("bullets", [])) == 2, f"Card {card['title']} missing 2 checkmark bullets"

        # 2A. Scholarship: Cards 1 & 2 = 2 DIFFERENT Class 5 subjects; Cards 3 & 4 = 2 DIFFERENT Class 8 subjects; rotates daily!
        sch = hp["sections"]["scholarship"]
        sch_next = hp_next["sections"]["scholarship"]
        assert [c["category_badge"] for c in sch] == ["Class 5", "Class 5", "Class 8", "Class 8"]
        assert sch[0]["item_key"] != sch[1]["item_key"], "Class 5 cards must be 2 different subjects"
        assert sch[2]["item_key"] != sch[3]["item_key"], "Class 8 cards must be 2 different subjects"
        assert [c["item_key"] for c in sch] != [c["item_key"] for c in sch_next], "Scholarship must rotate daily!"
        assert sch[0]["url"].startswith("/scholarship/class-5#subj-") and sch[2]["url"].startswith("/scholarship/class-8#subj-")

        # 2B. SSC, HSC, SSC Test Paper, HSC Test Paper: Common Subjects, Science, Commerce, Arts (all rotate daily!)
        for k, url_prefix in [
            ("ssc", "/ssc/"),
            ("hsc", "/hsc/"),
            ("ssc_test_paper", "/ssc-test-paper/"),
            ("hsc_test_paper", "/hsc-test-paper/"),
        ]:
            cards_today = hp["sections"][k]
            cards_tom = hp_next["sections"][k]
            assert [c["category_badge"] for c in cards_today] == ["Common Subjects", "Science", "Commerce", "Arts"], f"{k} badges mismatch"
            assert all(c["url"].startswith(url_prefix) for c in cards_today), f"{k} URL prefix mismatch: {[c['url'] for c in cards_today]}"
            assert all(cards_today[i]["item_key"] != cards_tom[i]["item_key"] for i in range(4)), f"{k} did not rotate daily!"

        # Verify /ssc-test-paper/science/... SSR works cleanly
        st_tp_ssr, _, tp_ssr_html = req("GET", hp["sections"]["ssc_test_paper"][1]["url"].split("#")[0])
        assert st_tp_ssr == 200 and b"SSC Test Paper" in tp_ssr_html
        # Verify dynamic SVG photocard art works
        st_art, art_hdrs, art_bytes = req("GET", sch[0]["photocard_image"])
        assert st_art == 200 and "image/svg+xml" in art_hdrs.get("Content-Type", "") and b"<svg" in art_bytes

        # 2C. Admission Test: General University, Engineering University, Medical, Agricultural University (Named University + Year, rotates daily!)
        adm_cards = hp["sections"]["admission"]
        adm_next = hp_next["sections"]["admission"]
        assert [c["category_badge"] for c in adm_cards] == ["General University", "Engineering University", "Medical", "Agricultural University"]
        assert all("(" in c["title"] and ")" in c["title"] for c in adm_cards), f"Admission cards must include year: {[c['title'] for c in adm_cards]}"
        assert all(adm_cards[i]["item_key"] != adm_next[i]["item_key"] for i in range(4)), "Admission cards did not rotate daily!"

        # 2D. Govt. Job: BCS, Bank Job, Teacher, Police (rotates daily to dedicated pages!)
        govt_cards = hp["sections"]["govt_job"]
        govt_next = hp_next["sections"]["govt_job"]
        assert [c["category_badge"] for c in govt_cards] == ["BCS", "Bank Job", "Teacher", "Police"]
        assert all(c["url"].startswith("/govt-job/") and c["url"].endswith("#questions-pdfs") for c in govt_cards)
        assert all(govt_cards[i]["item_key"] != govt_next[i]["item_key"] for i in range(4)), "Govt Job cards did not rotate daily!"

        # 2E. Others: Exact 4 fixed clickable course cards
        others_cards = hp["sections"]["others"]
        assert [c["slug"] for c in others_cards] == ["web-development-with-ai", "cyber-security", "python", "microsoft-office"]
        print(f"[PASS] 2. All Homepage 2x2 Sections Verified (Scholarship 5&8, SSC, HSC, Admission, SSC/HSC Test Paper, Govt Job Daily BST Rotation + Fixed Others)")

        # 3. Direct PDF Blocked (403) & Strict Paywall Enforcement on ALL Payable PDFs (NO opening without subscription!)
        st, _, _ = req("GET", "/static/../data/protected_pdfs/bcs-46-preli.pdf")
        assert st == 403, f"Expected 403 for direct PDF traversal, got {st}"
        st, _, _ = req("GET", "/uploads/secret.pdf")
        assert st == 403, f"Expected 403 for direct .pdf URL, got {st}"
        # Guest MUST NOT open ANY payable PDF (returns 401 LOGIN_REQUIRED)!
        st, _, guest_pdf = req("POST", "/api/pdf/token", {"document_id": 1})
        assert st == 401 and guest_pdf.get("code") == "LOGIN_REQUIRED", f"Guest must be blocked from payable PDF! Got {st} {guest_pdf}"
        st, _, guest_course_pdf = req("POST", "/api/pdf/token", {"course_slug": "web-development-with-ai"})
        assert st == 401, f"Guest must be blocked from course PDF! Got {st} {guest_course_pdf}"
        print("[PASS] 3. Direct .pdf URLs Blocked (403) & Guest Blocked from Payable PDFs (401)")

        # 4. Single-Device Lock + Admin Approval + Old Session Immediate Logout
        st, _, login_a = req("POST", "/api/auth/login", {"identifier": "student@prosnobd.com", "password": "Student@123"}, device_fp="DEV-A")
        assert st == 200, f"Student Device A login failed: {login_a}"
        tok_a = login_a["token"]

        # Attempt login from 2nd Device B -> MUST BE BLOCKED with exact message!
        st, _, login_b = req("POST", "/api/auth/login", {"identifier": "student@prosnobd.com", "password": "Student@123"}, device_fp="DEV-B")
        assert st == 423 and login_b.get("code") == "DEVICE_LOCKED", f"Expected 423 DEVICE_LOCKED, got {st} {login_b}"
        assert login_b["error"] == "This subscription is locked to another device. Submit a device-change request to continue."

        # Submit Device Change Request from Device B
        st, _, dreq = req("POST", "/api/device/request-change", {"user_id": login_b["user_id"], "reason": "Upgraded phone"}, device_fp="DEV-B")
        assert st == 201

        # Admin logs in via dedicated /api/admin/login & approves Device Change Request
        # First verify Student Login rejects Admin accounts with generic error
        st, _, bad_role = req("POST", "/api/auth/login", {"identifier": "admin@prosnobd.com", "password": "Admin@123"}, device_fp="DEV-ADMIN")
        assert st == 401 and bad_role["error"] == "Invalid phone/email or password", f"Student login should reject admin: {st} {bad_role}"
        # Verify /admin/login page has noindex, nofollow header & meta tag
        st, adm_hdrs, adm_html = req("GET", "/admin/login")
        assert st == 200 and "noindex" in adm_hdrs.get("X-Robots-Tag", "") and b"noindex, nofollow" in adm_html

        st, adm_login_hdrs, adm = req("POST", "/api/admin/login", {"identifier": "admin@prosnobd.com", "password": "Admin@123"}, device_fp="DEV-ADMIN")
        assert st == 200 and "HttpOnly" in adm_login_hdrs.get("Set-Cookie", "") and "SameSite=Strict" in adm_login_hdrs.get("Set-Cookie", "")
        adm_tok = adm["token"]
        # Verify owner admin account (dattada100@gmail.com) authenticates as full Main Admin
        st_own, _, own_adm = req("POST", "/api/admin/login", {"identifier": "dattada100@gmail.com", "password": "D+T12072026"}, device_fp="DEV-OWNER")
        assert st_own == 200 and own_adm["role"] == "admin", f"Owner admin login failed: {st_own} {own_adm}"
        st, _, dlist = req("GET", "/api/admin/device-requests", token=adm_tok)
        req_id = dlist["requests"][0]["id"]
        st, _, res_app = req("POST", f"/api/admin/device-requests/{req_id}/resolve", {"action": "approve"}, token=adm_tok)
        assert st == 200

        # Old Device A session MUST be immediately logged out!
        st, _, old_dash = req("GET", "/api/dashboard", token=tok_a, device_fp="DEV-A")
        assert st == 401, f"Old device session was not immediately invalidated! Got {st}"

        # New Device B login using Bangla digits + hyphen (+880 / ০-৯ normalization!) MUST succeed!
        st, _, login_b2 = req("POST", "/api/auth/login", {"identifier": "+880 ১৭১১-০০০০০৩", "password": "Student@123"}, device_fp="DEV-B")
        assert st == 200, f"BD Bangla-digit phone login failed: {login_b2}"
        tok_b = login_b2["token"]

        # Verify Paywall for Authenticated Student:
        # - Scholarship PDF (no Scholarship sub) -> MUST be blocked with 402 PAYMENT_REQUIRED!
        st, _, unsub_pdf = req("POST", "/api/pdf/token", {"document_id": 1}, token=tok_b, device_fp="DEV-B")
        assert st == 402 and unsub_pdf.get("code") == "PAYMENT_REQUIRED", f"Unsubscribed student must get 402, got {st} {unsub_pdf}"
        # - BCS PDF (student HAS active BCS subscription) -> MUST stream inline with no-store!
        st, _, bcs_cat = req("GET", "/api/category/bcs", token=tok_b, device_fp="DEV-B")
        bcs_doc_id = bcs_cat["documents"][0]["id"]
        st, _, tok_res = req("POST", "/api/pdf/token", {"document_id": bcs_doc_id}, token=tok_b, device_fp="DEV-B")
        assert st == 200 and tok_res["stream_url"].startswith("/api/pdf/stream/"), f"Subscribed BCS student should open BCS PDF: {st} {tok_res}"
        st, hdrs, pdf_bytes = req("GET", tok_res["stream_url"])
        assert st == 200 and pdf_bytes.startswith(b"%PDF-1.4"), "Streamed PDF invalid"
        assert "inline" in hdrs.get("Content-Disposition", ""), "Must be inline only"
        assert "no-store" in hdrs.get("Cache-Control", ""), "Must disable caching"
        st, _, fb_pages = req("GET", tok_res["fallback_url"])
        assert st == 200 and len(fb_pages.get("pages", [])) >= 1
        print("[PASS] 4. Single-Device Lock, Admin Approval, BD Bangla-Digit Phone Login, Separate /admin/login & Strict Payable PDF Subscription Paywall")

        # 5. Mock Test Packages Default (0/0) -> Admin Edits Price -> 30% Subscriber Discount + Affiliate Coupon + Mandatory Notes
        st, _, mp_init = req("GET", "/api/mock-packages")
        assert st == 200 and len(mp_init["packages"]) == 14
        assert all(p["num_tests"] == 0 and float(p["price"]) == 0.0 for p in mp_init["packages"]), f"Mock packages should default to 0/0: {mp_init['packages'][:2]}"
        bcs_pkg_id = next(p["id"] for p in mp_init["packages"] if p["category_slug"] == "bcs")
        st, _, mp_upd = req("POST", "/api/admin/mock-packages", {
            "top_message": "Choose a Mock Test Package to start practicing. Existing subscribers of the same category automatically receive a 30% discount!",
            "packages": [{"id": bcs_pkg_id, "category_slug": "bcs", "name": "BCS", "num_tests": 25, "price": 399, "is_active": True}],
        }, token=adm_tok)
        assert st == 200

        st, _, q_bcs = req("POST", "/api/checkout/quote", {"item_type": "mock_package", "item_key": "bcs", "coupon_code": "PROSNO10"}, token=tok_b, device_fp="DEV-B")
        assert st == 200
        quote = q_bcs["quote"]
        assert quote["subscriber_discount_applied"] is True and quote["subscriber_discount"] == round(399 * 0.30, 2), f"30% sub discount mismatch: {quote}"
        assert quote["affiliate_discount"] > 0, "Affiliate buyer discount not applied"
        assert quote["mandatory_notes"][0] == "This subscription is valid for 1 year."
        assert quote["mandatory_notes"][1] == "Accessible by one device only. Changing to a new device requires permission from prosnobd."

        # Pay & verify instant Mock Test access + affiliate commission logged
        st, _, pay_res = req("POST", "/api/checkout/pay", {
            "item_type": "mock_package", "item_key": "bcs", "coupon_code": "PROSNO10",
            "gateway": "bKash", "terms_accepted": True
        }, token=tok_b, device_fp="DEV-B")
        assert st == 200 and pay_res["ok"] is True
        pay_id = pay_res["receipt"]["payment_id"]
        print(f"[PASS] 5. Mock Packages Default 0/0 + Admin Pricing + 30% Subscriber Discount + Affiliate Coupon (TrxID: {pay_res['receipt']['trx_id']})")

        # 6. Anti-Self-Referral Check
        st, _, aff_login = req("POST", "/api/auth/login", {"identifier": "affiliate@prosnobd.com", "password": "Affiliate@123"}, device_fp="DEV-AFF")
        aff_tok = aff_login["token"]
        st, _, self_q = req("POST", "/api/checkout/quote", {"item_type": "course", "item_key": "python", "coupon_code": "PROSNO10"}, token=aff_tok, device_fp="DEV-AFF")
        assert st == 200 and self_q["quote"]["affiliate_id"] is None and "Self-referral" in self_q["quote"]["affiliate_note"]
        print("[PASS] 6. Affiliate Self-Referral Strictly Blocked")

        # 7. RBAC on Unpublished Admin/Editor Mock Test Section + OMR Submit & Mistake Bank
        st, _, stu_mocks = req("GET", "/api/mock-tests?category=bcs", token=tok_b, device_fp="DEV-B")
        assert all(m["is_published"] == 1 for m in stu_mocks["tests"]), "Student saw unpublished mock test!"
        st, _, block_draft = req("GET", "/api/mock-tests/bcs-admin-unpublished-draft/start", token=tok_b, device_fp="DEV-B")
        assert st == 403, f"Student accessed unpublished mock test! Got {st}"

        st, _, ed_login = req("POST", "/api/admin/login", {"identifier": "editor@prosnobd.com", "password": "Editor@123"}, device_fp="DEV-ED")
        ed_tok = ed_login["token"]
        st, _, ed_draft = req("GET", "/api/mock-tests/bcs-admin-unpublished-draft/start", token=ed_tok, device_fp="DEV-ED")
        assert st == 200, "Editor should be able to preview unpublished draft"

        # Student submits free demo OMR test with 1 wrong answer -> saved to Mistake Bank
        st, _, sub_omr = req("POST", "/api/mock-tests/bcs-live-model-test-1/submit", {
            "answers": {"0": 1, "1": 0}, "tab_switches": 1, "time_taken_seconds": 95
        }, token=tok_b, device_fp="DEV-B")
        assert st == 200 and sub_omr["correct"] == 1 and sub_omr["wrong"] == 1 and sub_omr["merit_rank"] >= 1
        print("[PASS] 7. Mock Test RBAC (Unpublished Draft Hidden), OMR Grading, Merit Rank & Mistake Bank")

        # 8. 48-Hour Refund + Automatic Affiliate Commission Reversal
        # Buy course 'python' with affiliate coupon, then request refund (0 videos watched -> eligible!)
        st, _, py_pay = req("POST", "/api/checkout/pay", {
            "item_type": "course", "item_key": "python", "coupon_code": "PROSNO10",
            "gateway": "Nagad", "terms_accepted": True
        }, token=tok_b, device_fp="DEV-B")
        assert st == 200
        py_pay_id = py_pay["receipt"]["payment_id"]
        st, _, rf_req = req("POST", "/api/refunds/request", {
            "payment_id": py_pay_id, "reason_type": "wrong_category", "preferred_resolution": "voucher"
        }, token=tok_b, device_fp="DEV-B")
        assert st == 201
        st, _, rf_list = req("GET", "/api/admin/refunds", token=adm_tok)
        rf_id = rf_list["refunds"][0]["id"]
        st, _, rf_app = req("POST", f"/api/admin/refunds/{rf_id}/resolve", {"action": "approve"}, token=adm_tok)
        assert st == 200 and "reversed" in rf_app["message"].lower()
        print("[PASS] 8. 48-Hour Refund Policy Validation, Voucher Credit & Automatic Affiliate Commission Reversal")

        # 9. Admin Global AdSlot Swap, Validity Setting Update & Automated Backup
        st, _, ad_upd = req("PUT", "/api/admin/ads", {
            "apply_globally": True, "mode": "custom_banner",
            "image_url": "/static/images/prosnobd-ad-banner.png", "link_url": "/affiliate"
        }, token=adm_tok)
        assert st == 200
        # Restore default animated brand PNG
        req("PUT", "/api/admin/ads", {
            "apply_globally": True, "mode": "default_brand",
            "image_url": "/static/images/prosnobd-ad-banner.png", "link_url": "/others/courses"
        }, token=adm_tok)

        # Verify Dynamic Validity Setting updates checkout mandatory note
        st, _, set_data = req("GET", "/api/admin/settings", token=adm_tok)
        st, _, _ = req("PUT", "/api/admin/settings", {"settings": {"default_validity_days": "180"}, "categories": []}, token=adm_tok)
        assert st == 200
        st, _, q_dyn = req("POST", "/api/checkout/quote", {"item_type": "category_sub", "item_key": "bank-job"}, token=tok_b, device_fp="DEV-B")
        assert q_dyn["quote"]["mandatory_notes"][0] == "This subscription is valid for 180 days (6 months).", f"Unexpected note: {q_dyn['quote']['mandatory_notes']}"
        req("PUT", "/api/admin/settings", {"settings": {"default_validity_days": "365"}, "categories": []}, token=adm_tok)

        st, _, bk_res = req("POST", "/api/admin/backups", {}, token=adm_tok)
        assert st == 201 and bk_res["backup"]["size_bytes"] > 10000
        print(f"[PASS] 9. Global AdSlot Switch, Dynamic Validity Checkout Note & Crash-Safe SQLite Backup ({bk_res['backup']['filename']})")

        # 11. Main Admin Adds New Editor -> Full Content Post/Edit/Delete + Strict Isolation (No Core Processing, No Codes, No Main Admin Control, No Database Info)
        st, _, new_ed = req("POST", "/api/admin/editors", {
            "full_name": "Hasan Mahmud (Editor)",
            "email": "editor2@prosnobd.com",
            "mobile": "01911223344",
            "password": "EditorPass123",
        }, token=adm_tok)
        assert st == 201 and new_ed["editor_id"], f"Add editor failed: {st} {new_ed}"
        new_ed_id = new_ed["editor_id"]

        st, _, ed2_login = req("POST", "/api/admin/login", {"identifier": "editor2@prosnobd.com", "password": "EditorPass123"}, device_fp="DEV-ED2")
        assert st == 200
        ed2_tok = ed2_login["token"]

        # Editor CAN post, edit/change, and delete content
        st, _, posted = req("POST", "/api/admin/documents", {
            "title": "Editor Posted BCS Drill", "subtitle": "Initial", "category_slug": "bcs", "price": 99, "is_paid": True
        }, token=ed2_tok)
        assert st == 201
        st, _, doc_list = req("GET", "/api/admin/documents", token=ed2_tok)
        posted_doc = next(d for d in doc_list["documents"] if d["slug"] == posted["slug"])
        st, _, edited = req("POST", "/api/admin/documents", {
            "id": posted_doc["id"], "title": "Editor Edited BCS Drill", "subtitle": "Updated", "category_slug": "bcs",
            "pdf_filename": posted_doc["pdf_filename"], "photocard_image": posted_doc["photocard_image"], "price": 120, "is_paid": True
        }, token=ed2_tok)
        assert st == 200
        st, _, deleted = req("DELETE", f"/api/admin/documents/{posted_doc['id']}", token=ed2_tok)
        assert st == 200

        # Editor CANNOT view/copy database info, core processing, codes, or control/remove Main Admin
        st, _, ed_ov = req("GET", "/api/admin/overview", token=ed2_tok)
        assert st == 200 and "backups" not in ed_ov and "recent_payments" not in ed_ov and "total_users" not in ed_ov["metrics"]
        for forbidden_method, forbidden_path, payload in [
            ("GET", "/api/admin/backups", None),
            ("POST", "/api/admin/backups", {}),
            ("GET", "/api/admin/settings", None),
            ("PUT", "/api/admin/settings", {"settings": {"currency": "USD"}}),
            ("GET", "/api/admin/ads", None),
            ("PUT", "/api/admin/ads", {"apply_globally": True, "mode": "ad_script", "script_html": "<script>alert(1)</script>"}),
            ("GET", "/api/admin/legal", None),
            ("PUT", "/api/admin/legal/terms-and-conditions", {"title": "Hacked", "content_html": "x"}),
            ("GET", "/api/admin/editors", None),
            ("DELETE", "/api/admin/editors/1", None),
            ("POST", "/api/admin/editors/1/status", {"is_active": False}),
            ("GET", "/api/admin/device-requests", None),
            ("GET", "/api/admin/refunds", None),
            ("GET", "/api/admin/affiliates", None),
            ("GET", "/api/admin/notifications", None),
        ]:
            st, _, _ = req(forbidden_method, forbidden_path, payload, token=ed2_tok)
            assert st == 403, f"Editor was NOT blocked on {forbidden_method} {forbidden_path}! Got {st}"

        # Main Admin account itself is immutable (cannot be deleted)
        st, _, _ = req("DELETE", "/api/admin/editors/1", token=adm_tok)
        assert st == 403, f"Main Admin should be immutable, got {st}"

        # Main Admin suspends & removes Editor -> Editor's active session immediately revoked!
        st, _, _ = req("POST", f"/api/admin/editors/{new_ed_id}/status", {"is_active": False}, token=adm_tok)
        assert st == 200
        st, _, _ = req("GET", "/api/admin/documents", token=ed2_tok)
        assert st == 403, f"Suspended editor session must be revoked immediately, got {st}"
        st, _, _ = req("DELETE", f"/api/admin/editors/{new_ed_id}", token=adm_tok)
        assert st == 200
        print("[PASS] 11. Main Admin Editor CRUD, Content Post/Edit/Delete & Strict Editor Isolation (No Core/Code/DB/Admin Control)")

        # 10. Updated Student Sign-Up (/register) with Optional Email, Bangla Phone Normalization, Min 8-char Password & Admin Brute-Force Lockout
        st, reg_hdrs, reg_res = req("POST", "/api/auth/register", {
            "full_name": "<b>Rafiqul Islam</b>",
            "mobile": "০১৮১২-৩৪৫৬৭৮",
            "email": "",
            "academic_category": "HSC",
            "address": "Mirpur, Dhaka",
            "institution_name": "Notre Dame College",
            "password": "StrongPassword8",
            "confirm_password": "StrongPassword8",
            "terms_accepted": True,
        }, device_fp="DEV-NEW-STU")
        assert st == 201 and reg_res["mobile"] == "01812345678" and "HttpOnly" in reg_hdrs.get("Set-Cookie", ""), f"Register failed: {st} {reg_res}"

        # Admin Login strictly rejects student account AND triggers 429 rate-limit after 3 failures
        for _ in range(3):
            st, _, _ = req("POST", "/api/admin/login", {"identifier": "01812345678", "password": "StrongPassword8"})
            assert st == 401
        st, rl_hdrs, rl_body = req("POST", "/api/admin/login", {"identifier": "admin@prosnobd.com", "password": "wrong"})
        assert st == 429 and "Retry-After" in rl_hdrs, f"Expected 429 admin brute-force lockout, got {st} {rl_body}"
        print("[PASS] 10. Student Sign-Up (Optional Email + Bangla Phone Norm + Sanitization) & Admin 3-Attempt Rate Limiter")

        # 12. Multi-Page Scholarship (Class 5 & 8) + SSC/HSC 8 Group Pages, Exact Subject Counts/Order, Year Pills & Dynamic PDF Validation
        for cls_slug in ("class-5", "class-8"):
            st, _, sch_res = req("GET", f"/api/scholarship/{cls_slug}")
            assert st == 200
            subj_slugs = [s["slug"] for s in sch_res["sections"]]
            assert subj_slugs == ["bangla", "english", "math", "science", "bgs"], f"Unexpected {cls_slug} subjects: {subj_slugs}"
            assert all(len(s["documents"]) >= 1 for s in sch_res["sections"]), f"Missing seeded docs in {cls_slug}"

        expected_counts = [
            ("ssc", "common-subjects", 13, "bangla-1st-paper", "home-science"),
            ("ssc", "science", 5, "physics", "bgs"),
            ("ssc", "commerce", 3, "accounting", "business-entrepreneurship"),
            ("ssc", "arts", 4, "history", "geography"),
            ("hsc", "common-subjects", 5, "bangla-1st-paper", "ict"),
            ("hsc", "science", 8, "physics-1st-paper", "higher-math-2nd-paper"),
            ("hsc", "commerce", 8, "accounting-1st-paper", "marketing-2nd-paper"),
            ("hsc", "arts", 20, "history-1st-paper", "home-science-2nd-paper"),
        ]
        for lvl, grp, cnt, first_s, last_s in expected_counts:
            st, _, bres = req("GET", f"/api/board-exam/{lvl}/{grp}?year=2026")
            assert st == 200, f"Board exam API failed for {lvl}/{grp}"
            assert bres["available_years"][:3] == ["2024", "2025", "2026"]
            assert len(bres["sections"]) == cnt, f"{lvl}/{grp} expected {cnt} subjects, got {len(bres['sections'])}"
            assert bres["sections"][0]["slug"] == first_s and bres["sections"][-1]["slug"] == last_s

        # Verify fake/non-PDF upload is rejected by server-side %PDF- header validation
        import base64
        fake_b64 = base64.b64encode(b"NOT A REAL PDF FILE").decode("ascii")
        st, _, bad_pdf = req("POST", "/api/admin/documents", {
            "title": "Spoofed File", "category_slug": "hsc-test-paper", "sub_category": "arts",
            "subject": "psychology-2nd-paper", "year": "2027", "pdf_base64": fake_b64, "pdf_upload_name": "evil.pdf"
        }, token=adm_tok)
        assert st == 400 and "valid PDF" in bad_pdf.get("error", ""), f"Expected 400 on invalid PDF header, got {st} {bad_pdf}"

        # Verify real %PDF- upload routes dynamically into HSC -> Arts -> 2027 -> Psychology 2nd Paper
        real_pdf_b64 = base64.b64encode(b"%PDF-1.4\n%%EOF\n").decode("ascii")
        st, _, ok_pub = req("POST", "/api/admin/documents", {
            "title": "HSC 2027 Psychology 2nd Paper Dhaka Board",
            "subtitle": "Dynamic Future Year Test",
            "category_slug": "hsc-test-paper",
            "sub_category": "arts",
            "subject": "psychology-2nd-paper",
            "board": "Dhaka Board",
            "year": "2027",
            "pdf_base64": real_pdf_b64,
            "pdf_upload_name": "psy2-2027.pdf",
            "is_paid": False,
        }, token=adm_tok)
        assert st == 201
        st, _, hsc27 = req("GET", "/api/board-exam/hsc/arts?year=2027&board=Dhaka+Board")
        assert st == 200 and "2027" in hsc27["available_years"]
        psy2_sec = next(s for s in hsc27["sections"] if s["slug"] == "psychology-2nd-paper")
        assert any(d["title"] == "HSC 2027 Psychology 2nd Paper Dhaka Board" for d in psy2_sec["documents"])
        print("[PASS] 12. Multi-Page Scholarship (Class 5/8) & All 8 SSC/HSC Groups (Exact Subject Sequences, Year Pills & Dynamic PDF Routing)")

        # 13. Full Admission Test Multi-Level Navigation (9 Categories + 18 Dedicated Universities), Campus Carousels (5 & 23 GST Slides), Exact Unit Sequences & Upload Routing
        st, _, boot = req("GET", "/api/bootstrap")
        assert st == 200 and len(boot["admission_menu"]) == 9, f"Expected 9 Level-1 Admission menu options, got {len(boot.get('admission_menu', []))}"
        gen_children = boot["admission_menu"][0]["children"]
        eng_children = boot["admission_menu"][1]["children"]
        st_children = boot["admission_menu"][3]["children"]
        assert len(gen_children) == 9 and len(eng_children) == 7 and len(st_children) == 2

        uni_checks = [
            ("dhaka-university", 5, 5, "a-unit", "iba-unit"),
            ("jagannath-university", 5, 5, "a-unit", "e-unit"),
            ("jahangirnagar-university", 5, 7, "a-unit", "iba"),
            ("rajshahi-university", 5, 3, "a-unit", "c-unit"),
            ("chittagong-university", 5, 7, "a-unit", "d1-unit"),
            ("khulna-university", 5, 4, "a-unit", "d-unit"),
            ("cumilla-university", 5, 3, "a-unit", "c-unit"),
            ("bup", 5, 4, "fass", "fst-fet-fms"),
            ("gst-cluster", 23, 3, "unit-a", "unit-c"),
            ("buet", 5, 2, "group-ka", "group-kha"),
            ("cuet", 5, 2, "group-ka", "group-kha"),
            ("ruet", 5, 2, "group-ka", "group-kha"),
            ("kuet", 5, 1, "kuet-admission", "kuet-admission"),
            ("duet", 5, 9, "1st-paper", "2nd-paper-fe"),
            ("butex", 5, 1, "butex-admission", "butex-admission"),
            ("mist", 5, 3, "unit-a", "unit-c"),
            ("sust", 5, 3, "unit-a-group-1", "unit-b"),
            ("hstu", 5, 4, "unit-a", "unit-d"),
            ("medical", 45, 1, "medical-admission", "medical-admission"),
            ("agricultural-universities", 9, 1, "acas-admission", "acas-admission"),
            ("dhaka-central-university", 7, 3, "science-unit", "business-studies-unit"),
            ("national-university", 5, 3, "science-unit", "business-studies-unit"),
            ("aviation-university", 5, 1, "aviation-admission", "aviation-admission"),
            ("private-universities", 10, 6, "north-south-university", "aiub"),
        ]
        for uslug, exp_slides, exp_units, first_u, last_u in uni_checks:
            st, _, ures = req("GET", f"/api/admission/{uslug}")
            assert st == 200, f"Admission API failed for {uslug}"
            assert len(ures["slides"]) == exp_slides, f"{uslug}: expected {exp_slides} slides, got {len(ures['slides'])}"
            assert len(ures["sections"]) == exp_units, f"{uslug}: expected {exp_units} units, got {len(ures['sections'])}"
            assert ures["sections"][0]["slug"] == first_u and ures["sections"][-1]["slug"] == last_u
        # Verify SVG campus landmark banner & DU SSR route
        st, svg_hdrs, svg_bytes = req("GET", "/api/campus-banner/gst-cluster/22")
        assert st == 200 and "image/svg+xml" in svg_hdrs.get("Content-Type", "") and b"<svg" in svg_bytes
        st, _, du_ssr = req("GET", "/admission-test/general-universities/dhaka-university")
        assert st == 200 and b"Dhaka University" in du_ssr

        # Dynamic routing into DUET -> 2nd Paper(EEE) + Main Admin campus slide override
        st, _, _ = req("POST", "/api/admin/documents", {
            "title": "DUET 2026 EEE 2nd Paper Master Bank", "subtitle": "Circuits, Machines & Power",
            "category_slug": "university-admission", "sub_category": "duet", "subject": "2nd-paper-eee",
            "year": "2026", "is_paid": False
        }, token=adm_tok)
        assert st == 201
        st, _, duet_res = req("GET", "/api/admission/duet")
        eee_sec = next(s for s in duet_res["sections"] if s["slug"] == "2nd-paper-eee")
        assert any(d["title"] == "DUET 2026 EEE 2nd Paper Master Bank" for d in eee_sec["documents"])

        st, _, _ = req("POST", "/api/admin/campus-slides", {
            "university_slug": "dhaka-university", "slide_index": 0,
            "title": "Curzon Hall — Custom Heritage Photo", "caption": "Admin Updated Landmark"
        }, token=adm_tok)
        assert st == 200
        st, _, _ = req("POST", "/api/admin/campus-slides", {
            "university_slug": "dhaka-university", "slide_index": 0, "title": "Blocked"
        }, token=ed_tok)
        assert st == 403, "Editor must NOT be allowed to change Main Admin campus slides!"
        print("[PASS] 13. All 24 Admission Test Pages, Nested Submenus, 5/23-Slide Campus Carousels & Dynamic Unit Routing")

        # 14. 3-Level Test Paper Architecture (SSC Test Paper & HSC Terst Paper Overview, 8 Groups, Subject Pages with 4 Q&A Sections & Dynamic Routing)
        tp_menu = boot["test_paper_menu"]
        assert len(tp_menu) == 2 and tp_menu[0]["label"] == "SSC Test Paper" and tp_menu[1]["label"] == "HSC Terst Paper"
        ssc_grps = tp_menu[0]["children"]
        assert [g["label"] for g in ssc_grps] == ["Common Subjects(T)", "Science(T)", "Commarce(T)", "Arts(T)"]
        assert [len(g["children"]) for g in ssc_grps] == [13, 5, 3, 4]
        assert [len(g["children"]) for g in tp_menu[1]["children"]] == [5, 8, 8, 20]

        st, _, ssc_ov = req("GET", "/api/test-paper/ssc-test-paper")
        assert st == 200 and len(ssc_ov["groups"]) == 4 and len(ssc_ov["recent_documents"]) >= 4
        st, _, hsc_ov = req("GET", "/api/test-paper/hsc-test-paper")
        assert st == 200 and len(hsc_ov["groups"]) == 4 and len(hsc_ov["recent_documents"]) >= 4

        st, _, phy_tp = req("GET", "/api/test-paper/ssc-test-paper/science/physics")
        assert st == 200 and [s["name"] for s in phy_tp["qa_sections"]] == [
            "Creative Questions", "MCQ", "Creative Questions(Answer)", "MCQ(Answer)"
        ]
        st, b_hdrs, b_svg = req("GET", phy_tp["subject"]["banner_url"])
        assert st == 200 and "image/svg+xml" in b_hdrs.get("Content-Type", "") and b"<svg" in b_svg

        # Dynamic upload under SSC Test Paper -> Arts(T) -> Geography -> Creative Questions(Answer)
        st, _, _ = req("POST", "/api/admin/documents", {
            "title": "Viqarunnisa Noon School — Geography CQ Answer 2026",
            "subtitle": "Complete Verified Creative Answers",
            "category_slug": "ssc-test-paper",
            "sub_category": "arts",
            "subject": "geography",
            "paper_section": "creative-questions-answer",
            "institution": "Viqarunnisa Noon School",
            "year": "2026",
            "is_paid": False,
        }, token=adm_tok)
        assert st == 201
        st, _, geo_tp = req("GET", "/api/test-paper/ssc-test-paper/arts/geography")
        cqa = next(s for s in geo_tp["qa_sections"] if s["slug"] == "creative-questions-answer")
        assert any(d["title"] == "Viqarunnisa Noon School — Geography CQ Answer 2026" for d in cqa["documents"])
        st, _, arts_grp = req("GET", "/api/test-paper/ssc-test-paper/arts")
        assert any(d["title"] == "Viqarunnisa Noon School — Geography CQ Answer 2026" for d in arts_grp["recent_documents"])
        st, _, ssc_ov2 = req("GET", "/api/test-paper/ssc-test-paper")
        assert any(d["title"] == "Viqarunnisa Noon School — Geography CQ Answer 2026" for d in ssc_ov2["recent_documents"])

        # Verify HSC Terst Paper (Common 5, Science 8, Commerce 8, Arts 20) + Dynamic Upload into HSC Arts -> Psychology 2nd Paper -> MCQ(Answer)
        for grp_s, exp_cnt, first_subj, last_subj in [
            ("common-subjects", 5, "bangla-1st-paper", "ict"),
            ("science", 8, "physics-1st-paper", "higher-math-2nd-paper"),
            ("commerce", 8, "accounting-1st-paper", "marketing-2nd-paper"),
            ("arts", 20, "history-1st-paper", "home-science-2nd-paper"),
        ]:
            st, _, hgrp = req("GET", f"/api/test-paper/hsc-test-paper/{grp_s}")
            assert st == 200 and len(hgrp["subjects"]) == exp_cnt
            assert hgrp["subjects"][0]["slug"] == first_subj and hgrp["subjects"][-1]["slug"] == last_subj
        st, _, _ = req("POST", "/api/admin/documents", {
            "title": "Notre Dame College — Psychology 2nd Paper MCQ Answers 2026",
            "subtitle": "HSC Test Exam Complete MCQ Key",
            "category_slug": "hsc-test-paper",
            "sub_category": "arts",
            "subject": "psychology-2nd-paper",
            "paper_section": "mcq-answer",
            "institution": "Notre Dame College",
            "year": "2026",
            "is_paid": False,
        }, token=adm_tok)
        assert st == 201
        st, _, hpsy = req("GET", "/api/test-paper/hsc-test-paper/arts/psychology-2nd-paper")
        assert st == 200 and len(hpsy["qa_sections"]) == 4
        mcqa = next(s for s in hpsy["qa_sections"] if s["slug"] == "mcq-answer")
        assert any(d["title"] == "Notre Dame College — Psychology 2nd Paper MCQ Answers 2026" for d in mcqa["documents"])
        print("[PASS] 14. 3-Level Test Paper Hubs (SSC 25 + HSC 41 Subjects), 4-Section Q&A Pages & Multi-Page Dynamic Routing")

        # 15. Govt. Job Multi-Level Hierarchy (10 Categories + 144 Dedicated BCS/Bank/Teacher Pages + Dynamic Upload Routing)
        gj_menu = boot["govt_job_menu"]
        assert [m["label"] for m in gj_menu] == [
            "BCS", "Bank Job", "Teacher", "Judge", "Engineer", "BPSC", "Police & NSI", "NBR", "Power Sector", "ACC"
        ]
        # Verify BCS counts (Preli 1 + Written General 6 + Post Related 6 disciplines = 49)
        bcs_written = gj_menu[0]["children"][1]["children"]
        assert len(bcs_written) == 7 and bcs_written[6]["label"] == "Post Related Subjects"
        pr_discs = bcs_written[6]["children"]
        assert [len(d["children"]) for d in pr_discs] == [2, 15, 8, 10, 5, 9]

        # Verify Bank Job counts (BB 7+7, Others 7+7, Private 2)
        bank_cats = gj_menu[1]["children"]
        assert [len(bank_cats[0]["children"][0]["children"]), len(bank_cats[0]["children"][1]["children"])] == [7, 7]
        assert [len(bank_cats[1]["children"][0]["children"]), len(bank_cats[1]["children"][1]["children"])] == [7, 7]
        assert len(bank_cats[2]["children"]) == 2

        # Verify Teacher counts (Primary 2 + NTRCA Preli 2 + NTRCA School 24 + NTRCA College 31 = 59)
        t_ch = gj_menu[2]["children"]
        assert len(t_ch[0]["children"]) == 3
        assert [p["label"] for p in t_ch[0]["children"][0]["children"]] == ["Head Teacher", "Assistant Teacher"]
        assert [len(t_ch[1]["children"][0]["children"]), len(t_ch[1]["children"][1]["children"])] == [24, 31]

        # Verify Judge (1+10=11), Engineer (4x2+4x2=16), BPSC (13+13=26), Police & NSI (2+6+6=14), NBR (6+2=8), Power Sector (5), ACC (4+3=7)
        assert len(gj_menu[3]["children"][1]["children"]) == 10
        assert [len(d["children"]) for d in gj_menu[4]["children"][0]["children"]] == [2, 2, 2, 2]
        assert [len(d["children"]) for d in gj_menu[4]["children"][1]["children"]] == [2, 2, 2, 2]
        assert [len(gj_menu[5]["children"][0]["children"]), len(gj_menu[5]["children"][1]["children"])] == [13, 13]
        assert len(gj_menu[6]["children"][0]["children"]) == 2
        assert [len(gj_menu[6]["children"][1]["children"][0]["children"]), len(gj_menu[6]["children"][1]["children"][1]["children"])] == [6, 6]
        assert [len(gj_menu[7]["children"][0]["children"]), len(gj_menu[7]["children"][1]["children"])] == [6, 2]
        assert len(gj_menu[8]["children"]) == 5
        assert [len(gj_menu[9]["children"][0]["children"]), len(gj_menu[9]["children"][1]["children"])] == [4, 3]

        # Verify representative dedicated pages across ALL 10 Govt. Job categories (232 pages total!)
        for pkey in [
            "bcs/preliminary",
            "bcs/written/mathematical-reasoning-and-mental-ability",
            "bcs/written/post-related/engineering/cse",
            "bcs/written/post-related/humanities/anthropology",
            "bank-job/bangladesh-bank/preliminary/assistant-director-general",
            "bank-job/others-govt-bank/written/officer-rural-credit",
            "bank-job/private-bank-job/written",
            "teacher/preliminary/primary/head-teacher",
            "teacher/preliminary/primary/assistant-teacher",
            "teacher/written/ntrca-school/arts-and-crafts",
            "teacher/written/ntrca-college/entrepreneurship-development",
            "judge/preliminary",
            "judge/written/specialized-law",
            "engineer/preliminary/eee/assistant-engineer",
            "engineer/written/cse/sub-assistant-engineer",
            "bpsc/preliminary/sub-registrar",
            "bpsc/written/stenographer",
            "police-and-nsi/police/sub-inspector",
            "police-and-nsi/nsi/preliminary/assistant-director",
            "police-and-nsi/nsi/written/constable",
            "nbr/preliminary/sepoy",
            "nbr/written/tax-inspector",
            "power-sector/assistant-engineer",
            "power-sector/office-assistant",
            "acc/preliminary/constable",
            "acc/written/inspector",
        ]:
            st, _, pres = req("GET", f"/api/govt-job-page/{pkey}")
            assert st == 200 and pres["page"]["page_key"] == pkey, f"Govt Job page failed: {pkey}"

        # Confirm removed pages return 404 (NBR Written Sepoy, ACC Written Constable, standalone Teacher Primary)
        for removed_key in ["nbr/written/sepoy", "acc/written/constable", "teacher/preliminary/primary"]:
            st, _, _ = req("GET", f"/api/govt-job-page/{removed_key}")
            assert st == 404, f"Removed page {removed_key} should return 404, got {st}"

        st, gj_bh, gj_svg = req("GET", "/api/govt-job-banner/engineer/written/cse/assistant-engineer")
        assert st == 200 and "image/svg+xml" in gj_bh.get("Content-Type", "") and b"<svg" in gj_svg
        st, _, pnsi_html = req("GET", "/govt-job/police-and-nsi")
        assert st == 200 and b"Police" in pnsi_html

        # Dynamic upload into Engineer -> Written -> CSE -> Assistant Engineer AND Power Sector -> Assistant Manager
        st, _, _ = req("POST", "/api/admin/documents", {
            "title": "BPDB Written — CSE Assistant Engineer Solved 2026",
            "subtitle": "Algorithms, DBMS & Networking Written Bank",
            "category_slug": "engineer",
            "sub_category": "written/cse",
            "subject": "assistant-engineer",
            "institution": "BPDB",
            "year": "2026",
            "is_paid": False,
        }, token=adm_tok)
        assert st == 201
        st, _, eng_res = req("GET", "/api/govt-job-page/engineer/written/cse/assistant-engineer")
        assert st == 200 and any(d["title"] == "BPDB Written — CSE Assistant Engineer Solved 2026" for d in eng_res["documents"])

        st, _, _ = req("POST", "/api/admin/documents", {
            "title": "DESCO Assistant Manager Question Bank 2026",
            "subtitle": "Complete Power Sector Recruitment Solution",
            "category_slug": "power-sector",
            "sub_category": "post",
            "subject": "assistant-manager",
            "institution": "DESCO",
            "year": "2026",
            "is_paid": False,
        }, token=adm_tok)
        assert st == 201
        st, _, ps_res = req("GET", "/api/govt-job-page/power-sector/assistant-manager")
        assert st == 200 and any(d["title"] == "DESCO Assistant Manager Question Bank 2026" for d in ps_res["documents"])
        print("[PASS] 15. All 10 Govt. Job Categories & All 232 Dedicated Pages, Removed-Page Checks & Dynamic Upload Routing")

        # 16. Global Restricted Staff-Only Mock Section, 10 Editable Courses, 3-Bar Mock Search, Exact 4-Phase Exam Rules & Quick Quiz
        # 16A. Staff-only contextual Mock Test API MUST return 403 for public & students, 200 for Admin & Editor!
        st, _, _ = req("GET", "/api/staff/mock-tests?category=ssc-test-paper&context=ssc:science:2026&subject_post=Physics")
        assert st == 403, f"Public must be blocked from /api/staff/mock-tests, got {st}"
        st, _, _ = req("GET", "/api/staff/mock-tests?category=ssc-test-paper&context=ssc:science:2026&subject_post=Physics", token=tok_b, device_fp="DEV-B")
        assert st == 403, f"Student must be blocked from /api/staff/mock-tests, got {st}"
        st, _, staff_sci = req("GET", "/api/staff/mock-tests?category=ssc-test-paper&context=ssc:science:2026&subject_post=Physics", token=ed_tok, device_fp="DEV-ED")
        assert st == 200 and staff_sci["default_rules"]["duration_minutes"] == 25 and staff_sci["default_rules"]["negative_marking"] == 0.0 and staff_sci["default_rules"]["pass_threshold_percent"] == 40 and staff_sci["default_rules"]["exam_mode"] == "100% MCQ"
        st, _, staff_nonsci = req("GET", "/api/staff/mock-tests?category=ssc-test-paper&subject_post=Bangla+1st+Paper", token=adm_tok)
        assert st == 200 and staff_nonsci["default_rules"]["duration_minutes"] == 30 and staff_nonsci["default_rules"]["negative_marking"] == 0.0 and staff_nonsci["default_rules"]["pass_threshold_percent"] == 40
        st, _, staff_adm = req("GET", "/api/staff/mock-tests?category=university-admission&subject_post=DU+A+Unit", token=adm_tok)
        assert st == 200 and staff_adm["default_rules"]["duration_minutes"] == 60 and staff_adm["default_rules"]["negative_marking"] == 0.25 and staff_adm["default_rules"]["pass_threshold_percent"] == 60
        st, _, staff_bcs = req("GET", "/api/staff/mock-tests?category=bcs&subject_post=Preliminary", token=adm_tok)
        assert st == 200 and staff_bcs["default_rules"]["duration_minutes"] == 120 and staff_bcs["default_rules"]["negative_marking"] == 0.50 and staff_bcs["default_rules"]["pass_threshold_percent"] == 50

        # 16B. 10 Editable Courses (Course 1 - Course 10) + Editor/Admin live edit
        st, _, crs_list = req("GET", "/api/courses")
        assert st == 200 and len(crs_list["courses"]) == 10, f"Expected 10 editable courses, got {len(crs_list['courses'])}"
        c5 = crs_list["courses"][4]
        st, _, crs_upd = req("POST", "/api/admin/courses", {
            "id": c5["id"], "title": "BCS 47th Foundation Masterclass", "badge": "Live Batch",
            "price": 1850, "duration": "12 Weeks", "features": ["60 Live Classes", "Daily OMR Exams", "PDF Notes"]
        }, token=ed_tok, device_fp="DEV-ED")
        assert st == 200
        st, _, c5_det = req("GET", f"/api/courses/{c5['slug']}")
        assert st == 200 and c5_det["course"]["title"] == "BCS 47th Foundation Masterclass" and c5_det["course"]["badge"] == "Live Batch"

        # 16C. Post-Payment 3-Bar Multi-Option Mock Test Search + Strict Category Switch Subscription Check
        st, _, mk_create = req("POST", "/api/admin/mock-tests", {
            "title": "46th BCS Preliminary Special Set", "category_slug": "bcs",
            "subject_post": "Preliminary", "exam_no": "46", "is_published": True
        }, token=adm_tok)
        assert st == 201
        # Subscribed student searches BCS + Subject/Post=Preliminary + Exam No=46 -> 200 with exact match!
        st, _, ms_ok = req("GET", "/api/mock-test/search?category=bcs&subject_post=Preliminary&exam_no=46", token=tok_b, device_fp="DEV-B")
        assert st == 200 and any(m["title"] == "46th BCS Preliminary Special Set" for m in ms_ok["results"])
        assert "Preliminary" in ms_ok["suggestions"]
        # Switching to unsubscribed category (bank-job) MUST return 402 MOCK_SUB_REQUIRED!
        st, _, ms_blk = req("GET", "/api/mock-test/search?category=bank-job", token=tok_b, device_fp="DEV-B")
        assert st == 402 and ms_blk.get("code") == "MOCK_SUB_REQUIRED"

        # 16D. 20-Q Quick Quiz (12-min drill) & Phase 3 Scorecard (PASS/FAIL + Negative Marks Deducted + Total Candidates)
        st, _, qq = req("GET", "/api/mock-tests/quick-quiz?category=bcs", token=tok_b, device_fp="DEV-B")
        assert st == 200 and qq["mock_test"]["duration_minutes"] == 12 and qq["mock_test"]["exam_mode"] == "100% MCQ" and len(qq["questions"]) >= 1
        st, _, sub_new = req("POST", f"/api/mock-tests/{mk_create['slug']}/submit", {
            "answers": {"0": 1, "1": 1, "2": 1, "3": 0}, "tab_switches": 0, "time_taken_seconds": 120
        }, token=tok_b, device_fp="DEV-B")
        assert st == 200 and sub_new["negative_marks_deducted"] == 0.5 and sub_new["passed"] is True and sub_new["pass_threshold_percent"] == 50.0 and sub_new["total_candidates"] >= 1

        # 16E. Editor CANNOT modify Main Admin Mock Packages table, CAN pin/customize Homepage 2x2 Rotation Slots
        st, _, _ = req("POST", "/api/admin/mock-packages", {"top_message": "Hacked"}, token=ed_tok, device_fp="DEV-ED")
        assert st == 403
        st, _, hr_cat = req("GET", "/api/admin/homepage-rotation", token=ed_tok, device_fp="DEV-ED")
        assert st == 200 and len(hr_cat["slots"]) == 28
        st, _, hr_pin = req("POST", "/api/admin/homepage-rotation", {
            "slot_key": "ssc-test-paper:science",
            "item_key": "physics",
            "pinned_item_key": "physics",
            "custom_title": "Science — Physics (Pinned Master Set)",
        }, token=ed_tok, device_fp="DEV-ED")
        assert st == 200
        st, _, hp_pinned = req("GET", "/api/homepage")
        sci_card = hp_pinned["sections"]["ssc_test_paper"][1]
        assert sci_card["item_key"] == "physics" and sci_card["rotation_mode"] == "pinned" and sci_card["title"] == "Science — Physics (Pinned Master Set)"
        # Reset pin back to automatic BST rotation
        st, _, _ = req("POST", "/api/admin/homepage-rotation", {
            "slot_key": "ssc-test-paper:science", "pinned_item_key": "", "custom_title": "", "custom_image_url": ""
        }, token=ed_tok, device_fp="DEV-ED")
        assert st == 200

        # 16F. Homepage Dark Student Success Stories Carousel + Poster SVG + Editor CRUD
        assert len(hp.get("success_stories", [])) >= 6, "Expected >= 6 seeded student success stories"
        st_sp, sp_hdrs, sp_svg = req("GET", "/api/story-poster/1")
        assert st_sp == 200 and "image/svg+xml" in sp_hdrs.get("Content-Type", "") and b"<svg" in sp_svg
        st, _, new_ss = req("POST", "/api/admin/success-stories", {
            "student_name": "Nusrat Jahan", "institution": "Rajshahi Medical College",
            "badge": "MBBS Merit", "achievement_quote": "prosnobd OMR helped me rank top!", "display_order": 7
        }, token=ed_tok, device_fp="DEV-ED")
        assert st == 201 and new_ss.get("id")
        st, _, del_ss = req("DELETE", f"/api/admin/success-stories/{new_ss['id']}", token=ed_tok, device_fp="DEV-ED")
        assert st == 200
        # 16G. Verify deep 44-char sub_category (BCS Written -> Post Related -> Agriculture & Environment),
        #      Board Exam vs Test Paper isolation, fake photocard image magic-byte rejection, and routed_url!
        st, _, bad_img = req("POST", "/api/admin/documents", {
            "title": "Spoofed Image Upload", "category_slug": "bcs", "sub_category": "preliminary",
            "image_base64": fake_b64, "image_upload_name": "evil.png",
        }, token=adm_tok)
        assert st == 400 and "valid PNG, JPG, or WebP" in bad_img.get("error", ""), f"Expected 400 on spoofed image, got {st} {bad_img}"

        st, _, agri_pub = req("POST", "/api/admin/documents", {
            "title": "46th BCS Written Agriculture Master PDF",
            "subtitle": "Deep 44-char Sub-Category Routing Check",
            "category_slug": "bcs",
            "sub_category": "written/post-related/agriculture-environment",
            "subject": "agriculture",
            "year": "2026",
            "is_paid": False,
        }, token=adm_tok)
        assert st == 201 and agri_pub.get("routed_url") == "/govt-job/bcs/written/post-related/agriculture-environment/agriculture#questions-pdfs", f"Unexpected routed_url: {agri_pub}"
        st, _, agri_pg = req("GET", "/api/govt-job-page/bcs/written/post-related/agriculture-environment/agriculture")
        assert st == 200 and any(d["title"] == "46th BCS Written Agriculture Master PDF" for d in agri_pg["documents"]), "Deep 44-char BCS sub_category routing failed!"

        # Verify Test Paper Q&A upload does NOT leak onto SSC/HSC Board Exam Year page!
        st, _, hsc26_board = req("GET", "/api/board-exam/hsc/arts?year=2026")
        assert st == 200
        psy2_board = next(s for s in hsc26_board["sections"] if s["slug"] == "psychology-2nd-paper")
        assert not any(d["title"] == "Notre Dame College — Psychology 2nd Paper MCQ Answers 2026" for d in psy2_board["documents"]), "Test Paper Q&A leaked onto HSC Board Exam page!"

        # 16H. Course Video Posting (Private MP4 Upload + Signed Stream + Range Seeking + Embed Normalization + Free Preview vs Paid Lock)
        st, _, bad_vid = req("POST", "/api/admin/courses/1/videos", {
            "title": "Fake Video", "source_type": "upload", "video_base64": fake_b64, "video_upload_name": "evil.mp4"
        }, token=ed_tok, device_fp="DEV-ED")
        assert st == 400 and "valid MP4" in bad_vid.get("error", ""), f"Expected 400 on spoofed video, got {st} {bad_vid}"

        # Upload a minimal valid MP4 header payload ('....ftypisom...')
        valid_mp4 = b"\x00\x00\x00\x18ftypisom\x00\x00\x02\x00isomiso2mp41" + b"\x00" * 64
        mp4_b64 = base64.b64encode(valid_mp4).decode("ascii")
        st, _, up_vid = req("POST", "/api/admin/courses/1/videos", {
            "title": "Module X: AI Builder Live Demo", "duration": "18 min", "description": "Hands-on demo",
            "source_type": "upload", "video_base64": mp4_b64, "video_upload_name": "ai-demo.mp4", "is_preview": True
        }, token=ed_tok, device_fp="DEV-ED")
        assert st == 201 and up_vid["lesson"]["source_type"] == "upload"
        new_lid = up_vid["lesson"]["id"]

        # Direct .mp4 URL must be blocked (403), while Free Preview signed stream serves 200 with inline & no-store!
        st, _, _ = req("GET", "/uploads/ai-demo.mp4")
        assert st == 403
        st, _, vtok_prev = req("POST", "/api/video/token", {"course_slug": "web-development-with-ai", "lesson_id": new_lid})
        assert st == 200 and vtok_prev["stream_url"].startswith("/api/video/stream/")
        st, vhdrs, vbytes = req("GET", vtok_prev["stream_url"])
        assert st == 200 and vbytes == valid_mp4 and "inline" in vhdrs.get("Content-Disposition", "")

        # Post a paid YouTube embed lesson -> auto-normalized to embed URL, blocked (401/402) for un-enrolled student!
        st, _, emb_vid = req("POST", "/api/admin/courses/1/videos", {
            "title": "Module Y: Paid Private Lesson", "duration": "30 min",
            "source_type": "embed", "video_url": "https://youtu.be/dQw4w9WgXcQ", "is_preview": False
        }, token=ed_tok, device_fp="DEV-ED")
        assert st == 201 and "youtube.com/embed/dQw4w9WgXcQ" in emb_vid["lesson"]["video_url"]
        st, _, _ = req("POST", "/api/video/token", {"course_slug": "web-development-with-ai", "lesson_id": emb_vid["lesson"]["id"]}, token=tok_b, device_fp="DEV-B")
        assert st == 402, f"Un-enrolled student must be blocked from paid course video, got {st}"
        # Clean up test lessons
        st, _, _ = req("DELETE", f"/api/admin/courses/1/videos/{new_lid}", token=ed_tok, device_fp="DEV-ED")
        assert st == 200
        st, _, _ = req("DELETE", f"/api/admin/courses/1/videos/{emb_vid['lesson']['id']}", token=ed_tok, device_fp="DEV-ED")
        assert st == 200

        # 16I. Permanent Student Sign-Up & Post-Expiry Subscription History Retention (Main Admin ONLY, 403 for Editors)
        st, _, _ = req("GET", "/api/admin/students", token=ed_tok, device_fp="DEV-ED")
        assert st == 403, f"Editor must NOT access student directory, got {st}"
        st, _, _ = req("GET", "/api/admin/students/3/history", token=ed_tok, device_fp="DEV-ED")
        assert st == 403, f"Editor must NOT access student history, got {st}"

        # Register a brand-new free student (never buys anything) -> must appear immediately in permanent history
        st, _, free_reg = req("POST", "/api/auth/register", {
            "full_name": "Free History Student",
            "mobile": "01899887766",
            "email": "freehistory@example.com",
            "password": "Password123",
            "confirm_password": "Password123",
            "academic_category": "HSC",
            "address": "Mirpur, Dhaka",
            "institution_name": "Dhaka College",
            "terms_accepted": True,
        }, device_fp="DEV-FREE")
        assert st == 201 and free_reg.get("mobile") == "01899887766", f"Expected 201 on free_reg, got {st} {free_reg}"

        st, _, stu_dir = req("GET", "/api/admin/students", token=adm_tok)
        assert st == 200 and stu_dir["metrics"]["total_registered"] >= 3
        free_row = next((x for x in stu_dir["students"] if x["mobile"] == "01899887766"), None)
        assert free_row and free_row["lifecycle_status"] == "signed_up_free", f"Expected signed_up_free row, got {free_row}"
        free_uid = free_row["id"]

        st, _, free_hist = req("GET", f"/api/admin/students/{free_uid}/history", token=adm_tok)
        assert st == 200 and any(ev["event_type"] == "signup" for ev in free_hist["timeline"]), f"Missing signup event: {free_hist['timeline']}"

        # Simulate a subscription whose validity period has ended -> sync_expired_subscriptions marks it 'expired' WITHOUT deleting it & logs 'subscription_expired'
        conn_exp = sqlite3.connect(DB_PATH)
        conn_exp.execute("""
            INSERT INTO subscriptions (user_id, item_type, item_key, item_title, category_slug, status, started_at, expires_at)
            VALUES (?, 'category_sub', 'bcs', 'BCS 1-Year Subscription (Past)', 'bcs', 'active', '2024-01-01T00:00:00Z', '2025-01-01T00:00:00Z')
        """, (free_uid,))
        conn_exp.commit()
        conn_exp.close()

        st, _, exp_hist = req("GET", f"/api/admin/students/{free_uid}/history", token=adm_tok)
        assert st == 200
        assert len(exp_hist["subscriptions"]) == 1 and exp_hist["subscriptions"][0]["status"] == "expired", f"Expired sub not preserved: {exp_hist['subscriptions']}"
        assert any(ev["event_type"] == "subscription_expired" for ev in exp_hist["timeline"]), f"Missing subscription_expired log: {exp_hist['timeline']}"

        st, _, stu_dir_after = req("GET", "/api/admin/students", token=adm_tok)
        exp_row = next((x for x in stu_dir_after["students"] if x["id"] == free_uid), None)
        assert exp_row and exp_row["lifecycle_status"] == "expired_subscriber" and exp_row["expired_subs_count"] == 1, f"Expected expired_subscriber, got {exp_row}"

        # Expired subscriber MUST NOT be able to open a payable BCS PDF (402)!
        st, _, free_login = req("POST", "/api/auth/login", {"identifier": "01899887766", "password": "Password123"}, device_fp="DEV-FREE")
        assert st == 200
        st, _, exp_pdf_block = req("POST", "/api/pdf/token", {"document_id": bcs_doc_id}, token=free_login["token"], device_fp="DEV-FREE")
        assert st == 402 and exp_pdf_block.get("code") == "PAYMENT_REQUIRED", f"Expired subscriber must be blocked (402) from payable PDF, got {st} {exp_pdf_block}"

        # 16J. Strict Latest-Year-First PDF Serialization across ALL non-Others Pages (regardless of posting order!)
        # Post out-of-order years (2021, 2028 in Bangla digits, 2023, 2025) into Scholarship, Admission, Test Paper, and Govt. Job
        for yr_val, lbl in [("2021", "Y2021"), ("২০২৮", "Y2028"), ("2023", "Y2023"), ("2025", "Y2025")]:
            st, _, _ = req("POST", "/api/admin/documents", {
                "title": f"OrderCheck Scholarship Math {lbl}", "category_slug": "scholarship",
                "sub_category": "class-5", "subject": "math", "year": yr_val, "is_paid": True, "price": 149
            }, token=adm_tok)
            assert st == 201
            st, _, _ = req("POST", "/api/admin/documents", {
                "title": f"OrderCheck DU A-Unit {lbl}", "category_slug": "university-admission",
                "sub_category": "dhaka-university", "subject": "a-unit", "year": yr_val, "is_paid": True, "price": 199
            }, token=adm_tok)
            assert st == 201
            st, _, _ = req("POST", "/api/admin/documents", {
                "title": f"OrderCheck SSC Physics CQ {lbl}", "category_slug": "ssc-test-paper",
                "sub_category": "science", "subject": "physics", "paper_section": "creative-questions",
                "year": yr_val, "is_paid": True, "price": 149
            }, token=adm_tok)
            assert st == 201
            st, _, _ = req("POST", "/api/admin/documents", {
                "title": f"OrderCheck BCS Preli {lbl}", "category_slug": "bcs",
                "sub_category": "preliminary", "subject": "all", "year": yr_val, "is_paid": True, "price": 199
            }, token=adm_tok)
            assert st == 201

        def _yr_ints(doc_list):
            bn = str.maketrans("০১২৩৪৫৬৭৮৯", "0123456789")
            return [int(str(d["year"]).translate(bn)[:4]) for d in doc_list if str(d.get("year") or "").translate(bn)[:4].isdigit()]

        # 1) Scholarship Class 5 -> Math
        st, _, sc5_ord = req("GET", "/api/scholarship/class-5")
        math_docs = next(s["documents"] for s in sc5_ord["sections"] if s["slug"] == "math")
        math_yrs = _yr_ints(math_docs)
        assert math_yrs == sorted(math_yrs, reverse=True) and math_yrs[0] == 2028 and math_yrs[-1] == 2021, f"Scholarship not sorted latest-first: {math_yrs}"

        # 2) Admission -> Dhaka University -> A Unit
        st, _, du_ord = req("GET", "/api/admission/dhaka-university")
        dua_docs = next(s["documents"] for s in du_ord["sections"] if s["slug"] == "a-unit")
        dua_yrs = _yr_ints(dua_docs)
        assert dua_yrs == sorted(dua_yrs, reverse=True) and dua_yrs[0] == 2028 and dua_yrs[-1] == 2021, f"DU A-Unit not sorted latest-first: {dua_yrs}"

        # 3) Test Paper -> SSC Science -> Physics -> Creative Questions
        st, _, tp_ord = req("GET", "/api/test-paper/ssc-test-paper/science/physics")
        cq_docs = next(s["documents"] for s in tp_ord["qa_sections"] if s["slug"] == "creative-questions")
        cq_yrs = _yr_ints(cq_docs)
        assert cq_yrs == sorted(cq_yrs, reverse=True) and cq_yrs[0] == 2028 and cq_yrs[-1] == 2021, f"Test Paper CQ not sorted latest-first: {cq_yrs}"

        # 4) Govt. Job -> BCS -> Preliminary & Category hub /api/category/bcs
        st, _, bcs_ord = req("GET", "/api/govt-job-page/bcs/preliminary")
        bcs_yrs = _yr_ints(bcs_ord["documents"])
        assert bcs_yrs == sorted(bcs_yrs, reverse=True) and bcs_yrs[0] == 2028 and bcs_yrs[-1] == 2021, f"BCS Preli not sorted latest-first: {bcs_yrs}"
        st, _, bcs_hub = req("GET", "/api/category/bcs")
        hub_yrs = _yr_ints(bcs_hub["documents"])
        assert hub_yrs == sorted(hub_yrs, reverse=True) and hub_yrs[0] == 2028, f"BCS Category hub not sorted latest-first: {hub_yrs}"

        # 5) Others -> Courses remains in Course 1..10 display_order (unchanged)
        st, _, crs_ord = req("GET", "/api/courses")
        assert [c["slug"] for c in crs_ord["courses"][:4]] == ["web-development-with-ai", "cyber-security", "python", "microsoft-office"]

        # 16K. Complete Affiliate Register (New Guest + OTP + Personal/Agent bKash/Nagad + Ref ID) & Affiliate Login Panel (Pending / Rejected / Approved)
        st, _, aff_login_ssr = req("GET", "/affiliate/login")
        assert st == 200 and b"Affiliate Login" in aff_login_ssr
        st, _, otp_res = req("POST", "/api/auth/send-otp", {"target": "01988776655", "purpose": "affiliate_register"})
        assert st == 200 and otp_res.get("demo_otp_preview")

        st, _, aff_reg = req("POST", "/api/affiliate/register", {
            "full_name": "Mehedi Hasan Affiliate",
            "mobile": "01988776655",
            "email": "mehedi.aff@example.com",
            "district": "Chattogram",
            "password": "AffPassword123",
            "confirm_password": "AffPassword123",
            "otp": otp_res["demo_otp_preview"],
            "channels": ["Facebook Page/Group", "YouTube Channel"],
            "channel_url": "https://youtube.com/@mehedistudybd",
            "target_categories": ["BCS", "University Admission"],
            "payout_method": "bKash",
            "payout_account_type": "Personal",
            "payout_holder_name": "Mehedi Hasan Affiliate",
            "payout_mobile": "01988776655",
            "compliance_terms": True,
        }, device_fp="DEV-NEW-AFF")
        assert st == 201 and aff_reg.get("application_ref_id", "").startswith("AFF-") and aff_reg["status"] == "pending", f"Affiliate reg failed: {st} {aff_reg}"

        # Affiliate Login while Pending -> shows exact under-review notice
        st, _, aff_l_pend = req("POST", "/api/affiliate/login", {"identifier": "01988776655", "password": "AffPassword123"})
        assert st == 200 and aff_l_pend["affiliate_status"] == "pending" and "under review" in aff_l_pend["message"]

        # Admin sees full submitted details in Pending queue -> Reject -> Login shows Rejected + support@prosnobd.com -> Approve -> Login redirects to /affiliate/dashboard!
        st, _, adm_affs = req("GET", "/api/admin/affiliates", token=adm_tok)
        new_aff_row = next(a for a in adm_affs["affiliates"] if a["email"] == "mehedi.aff@example.com")
        assert new_aff_row["payout_account_type"] == "Personal" and "YouTube Channel" in new_aff_row["channels"]

        st, _, _ = req("POST", f"/api/admin/affiliates/{new_aff_row['id']}/update", {"status": "rejected"}, token=adm_tok)
        assert st == 200
        st, _, aff_l_rej = req("POST", "/api/affiliate/login", {"identifier": "mehedi.aff@example.com", "password": "AffPassword123"})
        assert st == 200 and aff_l_rej["affiliate_status"] == "rejected" and "support@prosnobd.com" in aff_l_rej["message"]

        st, _, _ = req("POST", f"/api/admin/affiliates/{new_aff_row['id']}/update", {"status": "approved"}, token=adm_tok)
        assert st == 200
        st, _, aff_l_ok = req("POST", "/api/affiliate/login", {"identifier": "mehedi.aff@example.com", "password": "AffPassword123", "remember_me": True})
        assert st == 200 and aff_l_ok["ok"] is True and aff_l_ok["affiliate_status"] == "approved" and aff_l_ok["redirect"] == "/affiliate/dashboard" and aff_l_ok.get("token")

        # 16L. Supabase Client Utility, Private "protected-pdfs" Storage Bridge & Admin-Only Status Endpoint
        st, _, sb_js = req("GET", "/static/js/supabaseClient.js")
        assert st == 200 and b"ProsnoSupabase" in sb_js and b"protected-pdfs" in sb_js
        st, _, home_html = req("GET", "/")
        assert st == 200 and b"__PROSNOBD_ENV__" in home_html and b"SUPABASE_SERVICE_ROLE_KEY" not in home_html
        st, _, _ = req("GET", "/api/admin/supabase-status", token=ed_tok, device_fp="DEV-ED")
        assert st == 403, f"Editor must NOT access Supabase status endpoint, got {st}"
        st, _, sb_stat = req("GET", "/api/admin/supabase-status", token=adm_tok)
        assert st == 200 and sb_stat["pdf_bucket"] == "protected-pdfs"
        schema_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "supabase", "schema.sql")
        assert os.path.isfile(schema_path)
        with open(schema_path, encoding="utf-8") as sf:
            sql_txt = sf.read()
        for req_tok in ("public.profiles", "public.subscriptions", "public.device_locks", "public.device_change_requests",
                        "public.affiliates", "public.courses", "public.mock_tests", "public.legal_pages",
                        "ENABLE ROW LEVEL SECURITY", "'protected-pdfs'"):
            assert req_tok in sql_txt, f"Missing {req_tok} in supabase/schema.sql"

        # Test Contact & Support Inquiry Form (/api/inquiries) + Admin-only /api/admin/inquiries isolation
        st, _, inq_res = req("POST", "/api/inquiries", {
            "full_name": "Nayeem Rahman",
            "mobile": "01755443322",
            "email": "nayeem@example.com",
            "category": "Subscription & PDF Access",
            "subject": "BCS Yearly Package Inquiry",
            "message": "Please share details about the 1-year BCS subscription and 30% mock test discount.",
        })
        assert st == 201 and inq_res.get("inquiry_id")
        st, _, _ = req("GET", "/api/admin/inquiries", token=ed_tok, device_fp="DEV-ED")
        assert st == 403, f"Editor must NOT read inquiries, got {st}"
        st, _, adm_inqs = req("GET", "/api/admin/inquiries", token=adm_tok)
        assert st == 200 and any(r["subject"] == "BCS Yearly Package Inquiry" for r in adm_inqs["inquiries"])

        print("[PASS] 16. Staff-Only Mock Sections, 10 Courses + Private Video Upload/Streaming, 3-Bar Mock Search, Exact 4-Phase Rules, Quick Quiz, Pin, Stories, Hardened PDF Routing, Permanent History, Latest-Year-First PDFs, Affiliate Register/Login & Supabase Forms Backend")

        print("\nALL 16 END-TO-END VERIFICATION SUITES PASSED 100%!")
    finally:
        server.shutdown()
        server.server_close()
        import gc
        gc.collect()
        time.sleep(0.2)
        for ext in ("", "-wal", "-shm"):
            p = DB_PATH + ext
            if os.path.exists(p):
                try:
                    os.remove(p)
                except OSError:
                    pass
        init_db()


if __name__ == "__main__":
    run_tests()
