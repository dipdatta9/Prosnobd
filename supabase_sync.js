"use strict";
/**
 * Real-Time Supabase Backend Persistence for ALL posnobd Forms & Inquiries (Node.js)
 * Saves every website form submission & inquiry directly into the connected Supabase project:
 *   1. Student Sign-Up (/register)               -> public.student_signups + public.form_submissions
 *   2. Affiliate Registration (/affiliate/reg)   -> public.affiliate_applications + public.form_submissions
 *   3. Course / Sub / Mock Checkout              -> public.enrollment_orders + public.form_submissions
 *   4. Single-Device Change Request              -> public.device_change_inquiries + public.form_submissions
 *   5. 48-Hour Refund Request                    -> public.refund_inquiries + public.form_submissions
 *   6. Affiliate Payout Request                  -> public.affiliate_payout_inquiries + public.form_submissions
 *   7. Contact & Support Inquiry (/contact)      -> public.contact_inquiries + public.form_submissions
 */
const { SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY } = require("./config");

function activeKey() {
  return SUPABASE_SERVICE_ROLE_KEY || SUPABASE_ANON_KEY;
}

function isSyncEnabled() {
  if ((process.env.POSNOBD_DISABLE_SUPABASE_SYNC === "1" || process.env.PROSNOBD_DISABLE_SUPABASE_SYNC === "1")) return false;
  return Boolean(SUPABASE_URL && activeKey());
}

async function insertRow(table, row, timeoutMs = 6000) {
  if (!isSyncEnabled()) return [false, "Supabase sync disabled or not configured."];
  const apiKey = activeKey();
  const headers = {
    apikey: apiKey,
    "Content-Type": "application/json; charset=utf-8",
    Prefer: "return=minimal",
  };
  if (apiKey.startsWith("eyJ")) {
    headers.Authorization = `Bearer ${apiKey}`;
  }
  try {
    const resp = await fetch(`${SUPABASE_URL}/rest/v1/${table}`, {
      method: "POST",
      headers,
      body: JSON.stringify(row),
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (resp.ok) return [true, `Saved to Supabase '${table}' (HTTP ${resp.status})`];
    const errTxt = (await resp.text()).slice(0, 260);
    return [false, `Supabase HTTP ${resp.status} on '${table}': ${errTxt}`];
  } catch (e) {
    return [false, `Supabase network error on '${table}': ${e.message}`];
  }
}

async function logMaster(formType, name, mobile, email, summary, payload, status = "received") {
  const [ok] = await insertRow("form_submissions", {
    form_type: formType,
    submitter_name: String(name || "Visitor").slice(0, 120),
    submitter_mobile: String(mobile || "").slice(0, 40),
    submitter_email: String(email || "").slice(0, 120),
    summary: String(summary || formType).slice(0, 300),
    payload: payload || {},
    status,
  });
  return ok;
}

async function syncStudentSignup(localUserId, fullName, mobile, email, academicCategory, address, institutionName, deviceLabel = "") {
  const row = {
    local_user_id: localUserId,
    full_name: fullName,
    mobile,
    email: email || "",
    academic_category: academicCategory || "Others",
    address: address || "",
    institution_name: institutionName || "",
    device_label: deviceLabel || "",
    status: "registered",
  };
  const [ok1] = await insertRow("student_signups", row);
  const ok2 = await logMaster("student_signup", fullName, mobile, email || "", `New Student Sign-Up (${academicCategory}) — ${mobile}`, row, "received");
  return ok1 && ok2;
}

async function syncAffiliateApplication(applicationRefId, refCode, fullName, mobile, email, district, channels, channelUrl, targetCategories, payoutMethod, payoutAccountType, payoutHolderName, payoutMobile) {
  const row = {
    application_ref_id: applicationRefId,
    ref_code: refCode,
    full_name: fullName,
    mobile,
    email,
    district: district || "Dhaka",
    channels: channels || [],
    channel_url: channelUrl,
    target_categories: targetCategories || [],
    payout_method: payoutMethod,
    payout_account_type: payoutAccountType || "Personal",
    payout_holder_name: payoutHolderName,
    payout_mobile: payoutMobile,
    status: "pending",
  };
  const [ok1] = await insertRow("affiliate_applications", row);
  const ok2 = await logMaster("affiliate_register", fullName, mobile, email, `Affiliate Application ${applicationRefId} (${payoutMethod} ${payoutAccountType}: ${payoutMobile})`, row, "pending");
  return ok1 && ok2;
}

async function syncEnrollmentOrder(trxId, itemType, itemKey, itemTitle, categorySlug, studentName, studentMobile, studentEmail, gateway, baseAmount, subscriberDiscount, affiliateDiscount, netAmount, couponCode, validityDays, expiresAt) {
  const row = {
    trx_id: trxId,
    item_type: itemType,
    item_key: itemKey,
    item_title: itemTitle,
    category_slug: categorySlug || "",
    student_name: studentName,
    student_mobile: studentMobile || "",
    student_email: studentEmail || "",
    gateway: gateway || "bKash",
    base_amount_bdt: Number(baseAmount || 0),
    subscriber_discount_bdt: Number(subscriberDiscount || 0),
    affiliate_discount_bdt: Number(affiliateDiscount || 0),
    net_amount_bdt: Number(netAmount || 0),
    coupon_code: couponCode || "",
    validity_days: Number(validityDays || 365),
    expires_at: expiresAt,
    status: "paid",
  };
  const [ok1] = await insertRow("enrollment_orders", row);
  const ft = itemType === "course" ? "course_enrollment" : (itemType === "mock_package" ? "mock_test_checkout" : "subscription_checkout");
  const ok2 = await logMaster(ft, studentName, studentMobile || "", studentEmail || "", `${itemTitle} — BDT ${Number(netAmount || 0).toFixed(2)} via ${gateway} (TrxID: ${trxId})`, row, "paid");
  return ok1 && ok2;
}

async function syncDeviceChangeInquiry(studentName, studentMobile, studentEmail, oldDeviceLabel, newDeviceFp, newDeviceLabel, reason) {
  const row = {
    student_name: studentName,
    student_mobile: studentMobile || "",
    student_email: studentEmail || "",
    old_device_label: oldDeviceLabel || "",
    new_device_fp: newDeviceFp,
    new_device_label: newDeviceLabel || "New Device",
    reason: reason || "",
    status: "pending",
  };
  const [ok1] = await insertRow("device_change_inquiries", row);
  const ok2 = await logMaster("device_change_request", studentName, studentMobile || "", studentEmail || "", `Device Change Request: ${oldDeviceLabel || "Old"} -> ${newDeviceLabel} (${reason || "No reason"})`, row, "pending");
  return ok1 && ok2;
}

async function syncRefundInquiry(studentName, studentMobile, studentEmail, paymentTrxId, itemTitle, amountBdt, reasonType, reasonDetails, preferredResolution, eligibilityNotes) {
  const row = {
    student_name: studentName,
    student_mobile: studentMobile || "",
    student_email: studentEmail || "",
    payment_trx_id: paymentTrxId,
    item_title: itemTitle,
    amount_bdt: Number(amountBdt || 0),
    reason_type: reasonType,
    reason_details: reasonDetails || "",
    preferred_resolution: preferredResolution || "original_method",
    eligibility_notes: eligibilityNotes || "",
    status: "pending",
  };
  const [ok1] = await insertRow("refund_inquiries", row);
  const ok2 = await logMaster("refund_request", studentName, studentMobile || "", studentEmail || "", `Refund Request for ${itemTitle} (${paymentTrxId}) — BDT ${Number(amountBdt || 0).toFixed(2)}`, row, "pending");
  return ok1 && ok2;
}

async function syncAffiliatePayoutInquiry(refCode, payoutHolderName, payoutMethod, payoutAccountType, payoutMobile, amountBdt) {
  const row = {
    ref_code: refCode,
    payout_holder_name: payoutHolderName,
    payout_method: payoutMethod,
    payout_account_type: payoutAccountType || "Personal",
    payout_mobile: payoutMobile,
    amount_bdt: Number(amountBdt || 0),
    status: "pending",
  };
  const [ok1] = await insertRow("affiliate_payout_inquiries", row);
  const ok2 = await logMaster("affiliate_payout_request", payoutHolderName, payoutMobile, "", `Affiliate Payout Request BDT ${Number(amountBdt || 0).toFixed(2)} via ${payoutMethod} (${payoutMobile})`, row, "pending");
  return ok1 && ok2;
}

async function syncContactInquiry(fullName, mobile, email, category, subject, message, pageUrl = "/contact") {
  const row = {
    full_name: fullName,
    mobile: mobile || "",
    email: email || "",
    category: category || "General Inquiry",
    subject,
    message,
    page_url: pageUrl || "/contact",
    status: "new",
  };
  const [ok1] = await insertRow("contact_inquiries", row);
  const ok2 = await logMaster("contact_inquiry", fullName, mobile || "", email || "", `[${category}] ${subject}`, row, "received");
  return ok1 && ok2;
}

module.exports = {
  isSyncEnabled,
  insertRow,
  syncStudentSignup,
  syncAffiliateApplication,
  syncEnrollmentOrder,
  syncDeviceChangeInquiry,
  syncRefundInquiry,
  syncAffiliatePayoutInquiry,
  syncContactInquiry,
};
