"""
Real-Time Supabase Backend Persistence for ALL prosnobd Forms & Inquiries
Saves every website form submission & inquiry directly into the connected Supabase project
(using PostgREST + zero external dependencies):
  1. Student Sign-Up (/register)               -> public.student_signups + public.form_submissions
  2. Affiliate Registration (/affiliate/reg)   -> public.affiliate_applications + public.form_submissions
  3. Course / Sub / Mock Checkout              -> public.enrollment_orders + public.form_submissions
  4. Single-Device Change Request              -> public.device_change_inquiries + public.form_submissions
  5. 48-Hour Refund Request                    -> public.refund_inquiries + public.form_submissions
  6. Affiliate Payout Request                  -> public.affiliate_payout_inquiries + public.form_submissions
  7. Contact & Support Inquiry (/contact)      -> public.contact_inquiries + public.form_submissions
"""
import json
import os
import urllib.error
import urllib.request

from config import SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_URL


def _active_key() -> str:
    return SUPABASE_SERVICE_ROLE_KEY or SUPABASE_ANON_KEY


def is_sync_enabled() -> bool:
    if os.environ.get("PROSNOBD_DISABLE_SUPABASE_SYNC") == "1":
        return False
    return bool(SUPABASE_URL and _active_key())


def insert_row(table: str, row: dict, timeout: float = 6.0) -> tuple:
    """
    Inserts a validated JSON record into a Supabase table via PostgREST.
    Returns (ok: bool, detail: str). Never raises to callers so user UX stays resilient.
    """
    if not is_sync_enabled():
        return False, "Supabase sync disabled or not configured."

    api_key = _active_key()
    url = f"{SUPABASE_URL}/rest/v1/{table}"
    payload = json.dumps(row, ensure_ascii=False).encode("utf-8")
    headers = {
        "apikey": api_key,
        "Content-Type": "application/json; charset=utf-8",
        "Prefer": "return=minimal",
    }
    # Legacy JWT keys accept Authorization: Bearer; modern sb_publishable_ keys use apikey (and Bearer works too)
    if api_key.startswith("eyJ"):
        headers["Authorization"] = f"Bearer {api_key}"

    req = urllib.request.Request(url, data=payload, method="POST", headers=headers)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            if 200 <= resp.status < 300:
                return True, f"Saved to Supabase table '{table}' (HTTP {resp.status})"
            return False, f"Unexpected HTTP {resp.status}"
    except urllib.error.HTTPError as e:
        err_txt = e.read().decode("utf-8", errors="replace")[:260]
        return False, f"Supabase HTTP {e.code} on '{table}': {err_txt}"
    except Exception as e:
        return False, f"Supabase network error on '{table}': {e}"


def _log_master(form_type: str, name: str, mobile: str, email: str, summary: str, payload: dict, status: str = "received") -> bool:
    ok, _ = insert_row("form_submissions", {
        "form_type": form_type,
        "submitter_name": (name or "Visitor")[:120],
        "submitter_mobile": (mobile or "")[:40],
        "submitter_email": (email or "")[:120],
        "summary": (summary or form_type)[:300],
        "payload": payload or {},
        "status": status,
    })
    return ok


def sync_student_signup(local_user_id: int, full_name: str, mobile: str, email: str, academic_category: str, address: str, institution_name: str, device_label: str = "") -> bool:
    row = {
        "local_user_id": local_user_id,
        "full_name": full_name,
        "mobile": mobile,
        "email": email or "",
        "academic_category": academic_category or "Others",
        "address": address or "",
        "institution_name": institution_name or "",
        "device_label": device_label or "",
        "status": "registered",
    }
    ok1, _ = insert_row("student_signups", row)
    ok2 = _log_master(
        "student_signup", full_name, mobile, email or "",
        f"New Student Sign-Up ({academic_category}) — {mobile}",
        row, status="received"
    )
    return ok1 and ok2


def sync_affiliate_application(application_ref_id: str, ref_code: str, full_name: str, mobile: str, email: str, district: str, channels: list, channel_url: str, target_categories: list, payout_method: str, payout_account_type: str, payout_holder_name: str, payout_mobile: str) -> bool:
    row = {
        "application_ref_id": application_ref_id,
        "ref_code": ref_code,
        "full_name": full_name,
        "mobile": mobile,
        "email": email,
        "district": district or "Dhaka",
        "channels": channels or [],
        "channel_url": channel_url,
        "target_categories": target_categories or [],
        "payout_method": payout_method,
        "payout_account_type": payout_account_type or "Personal",
        "payout_holder_name": payout_holder_name,
        "payout_mobile": payout_mobile,
        "status": "pending",
    }
    ok1, _ = insert_row("affiliate_applications", row)
    ok2 = _log_master(
        "affiliate_register", full_name, mobile, email,
        f"Affiliate Application {application_ref_id} ({payout_method} {payout_account_type}: {payout_mobile})",
        row, status="pending"
    )
    return ok1 and ok2


def sync_enrollment_order(trx_id: str, item_type: str, item_key: str, item_title: str, category_slug: str, student_name: str, student_mobile: str, student_email: str, gateway: str, base_amount: float, subscriber_discount: float, affiliate_discount: float, net_amount: float, coupon_code: str, validity_days: int, expires_at: str) -> bool:
    row = {
        "trx_id": trx_id,
        "item_type": item_type,
        "item_key": item_key,
        "item_title": item_title,
        "category_slug": category_slug or "",
        "student_name": student_name,
        "student_mobile": student_mobile or "",
        "student_email": student_email or "",
        "gateway": gateway or "bKash",
        "base_amount_bdt": float(base_amount or 0),
        "subscriber_discount_bdt": float(subscriber_discount or 0),
        "affiliate_discount_bdt": float(affiliate_discount or 0),
        "net_amount_bdt": float(net_amount or 0),
        "coupon_code": coupon_code or "",
        "validity_days": int(validity_days or 365),
        "expires_at": expires_at,
        "status": "paid",
    }
    ok1, _ = insert_row("enrollment_orders", row)
    ft = "course_enrollment" if item_type == "course" else ("mock_test_checkout" if item_type == "mock_package" else "subscription_checkout")
    ok2 = _log_master(
        ft, student_name, student_mobile or "", student_email or "",
        f"{item_title} — BDT {float(net_amount or 0):.2f} via {gateway} (TrxID: {trx_id})",
        row, status="paid"
    )
    return ok1 and ok2


def sync_device_change_inquiry(student_name: str, student_mobile: str, student_email: str, old_device_label: str, new_device_fp: str, new_device_label: str, reason: str) -> bool:
    row = {
        "student_name": student_name,
        "student_mobile": student_mobile or "",
        "student_email": student_email or "",
        "old_device_label": old_device_label or "",
        "new_device_fp": new_device_fp,
        "new_device_label": new_device_label or "New Device",
        "reason": reason or "",
        "status": "pending",
    }
    ok1, _ = insert_row("device_change_inquiries", row)
    ok2 = _log_master(
        "device_change_request", student_name, student_mobile or "", student_email or "",
        f"Device Change Request: {old_device_label or 'Old'} -> {new_device_label} ({reason or 'No reason'})",
        row, status="pending"
    )
    return ok1 and ok2


def sync_refund_inquiry(student_name: str, student_mobile: str, student_email: str, payment_trx_id: str, item_title: str, amount_bdt: float, reason_type: str, reason_details: str, preferred_resolution: str, eligibility_notes: str) -> bool:
    row = {
        "student_name": student_name,
        "student_mobile": student_mobile or "",
        "student_email": student_email or "",
        "payment_trx_id": payment_trx_id,
        "item_title": item_title,
        "amount_bdt": float(amount_bdt or 0),
        "reason_type": reason_type,
        "reason_details": reason_details or "",
        "preferred_resolution": preferred_resolution or "original_method",
        "eligibility_notes": eligibility_notes or "",
        "status": "pending",
    }
    ok1, _ = insert_row("refund_inquiries", row)
    ok2 = _log_master(
        "refund_request", student_name, student_mobile or "", student_email or "",
        f"Refund Request for {item_title} ({payment_trx_id}) — BDT {float(amount_bdt or 0):.2f}",
        row, status="pending"
    )
    return ok1 and ok2


def sync_affiliate_payout_inquiry(ref_code: str, payout_holder_name: str, payout_method: str, payout_account_type: str, payout_mobile: str, amount_bdt: float) -> bool:
    row = {
        "ref_code": ref_code,
        "payout_holder_name": payout_holder_name,
        "payout_method": payout_method,
        "payout_account_type": payout_account_type or "Personal",
        "payout_mobile": payout_mobile,
        "amount_bdt": float(amount_bdt or 0),
        "status": "pending",
    }
    ok1, _ = insert_row("affiliate_payout_inquiries", row)
    ok2 = _log_master(
        "affiliate_payout_request", payout_holder_name, payout_mobile, "",
        f"Affiliate Payout Request BDT {float(amount_bdt or 0):.2f} via {payout_method} ({payout_mobile})",
        row, status="pending"
    )
    return ok1 and ok2


def sync_contact_inquiry(full_name: str, mobile: str, email: str, category: str, subject: str, message: str, page_url: str = "/contact") -> bool:
    row = {
        "full_name": full_name,
        "mobile": mobile or "",
        "email": email or "",
        "category": category or "General Inquiry",
        "subject": subject,
        "message": message,
        "page_url": page_url or "/contact",
        "status": "new",
    }
    ok1, _ = insert_row("contact_inquiries", row)
    ok2 = _log_master(
        "contact_inquiry", full_name, mobile or "", email or "",
        f"[{category}] {subject}",
        row, status="received"
    )
    return ok1 and ok2
