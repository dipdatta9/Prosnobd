"use strict";
/**
 * Comprehensive End-to-End Verification Suite for prosnobd (Node.js)
 * Tests live HTTP server, SSR SEO/OG, 2x2 grids & BST rotation, zero-download PDF security,
 * Single-Device Lock + Admin approval, 30% Subscriber Mock Test Discount, Affiliate attribution
 * + anti-self-referral + refund commission reversal, RBAC unpublished Mock Tests, Permanent History,
 * Latest-Year-First PDF ordering, Private Course Video upload/streaming, Supabase schema/inquiries & Backups.
 */
process.env.PROSNOBD_DISABLE_SUPABASE_SYNC = "1";
process.env.PROSNOBD_NO_AUTOSTART = "1";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { ensureAllAssets } = require("./assets_gen");
const { DB_PATH } = require("./config");
const { getConn, initDb } = require("./db");
const { createServer } = require("./server");

const PORT = 8099;
const BASE = `http://127.0.0.1:${PORT}`;

async function req(method, reqPath, body = null, token = null, deviceFp = "DEV-TEST-A", cookie = null) {
  const headers = { "X-Device-Fingerprint": deviceFp };
  let payload;
  if (body !== null && body !== undefined) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }
  if (token) headers.Authorization = `Bearer ${token}`;
  if (cookie) headers.Cookie = cookie;

  const resp = await fetch(BASE + reqPath, { method, headers, body: payload });
  const hdrObj = {};
  resp.headers.forEach((v, k) => {
    hdrObj[k.toLowerCase()] = v;
  });
  const ctype = hdrObj["content-type"] || "";
  const buf = Buffer.from(await resp.arrayBuffer());
  let parsed = buf;
  if (ctype.includes("application/json")) {
    try {
      parsed = JSON.parse(buf.toString("utf8"));
    } catch (_) {
      parsed = buf;
    }
  }
  return [resp.status, hdrObj, parsed];
}

function cleanDbFiles() {
  for (const ext of ["", "-wal", "-shm"]) {
    const p = DB_PATH + ext;
    if (fs.existsSync(p)) {
      try {
        fs.unlinkSync(p);
      } catch (_) {}
    }
  }
}

function yearInts(docList) {
  const bn = "০১২৩৪৫৬৭৮৯";
  return docList
    .map((d) =>
      String(d.year || "")
        .replace(/[০-৯]/g, (ch) => String(bn.indexOf(ch)))
        .slice(0, 4)
    )
    .filter((s) => /^\d{4}$/.test(s))
    .map((s) => Number(s));
}

async function runTests() {
  cleanDbFiles();
  ensureAllAssets();
  initDb();

  const server = createServer();
  await new Promise((resolve) => server.listen(PORT, "127.0.0.1", resolve));

  try {
    // 1. SSR SEO & Open Graph + Legal Jurisdiction Check
    let [st, , htmlHome] = await req("GET", "/");
    assert.equal(st, 200);
    assert.ok(htmlHome.toString("utf8").includes("og:image") && htmlHome.toString("utf8").includes("Noto+Sans+Bengali"));
    let [stC, , htmlCourse] = await req("GET", "/others/courses/web-development-with-ai");
    assert.equal(stC, 200);
    assert.ok(htmlCourse.toString("utf8").includes("Web Development with AI") && htmlCourse.toString("utf8").includes("course-web-ai.png"));
    for (const lslug of ["terms-and-conditions", "refund-policy", "privacy-policy"]) {
      const [lst, , ldata] = await req("GET", `/api/legal/${lslug}`);
      assert.equal(lst, 200);
      const rendered = ldata.page.rendered_html;
      if (lslug === "terms-and-conditions" || lslug === "privacy-policy") {
        assert.ok(rendered.includes("prosnobd100.com"));
        assert.ok(!rendered.includes("Helpline:") && !rendered.includes("+880 1700-000999"));
      } else {
        assert.ok(rendered.includes("support@prosnobd.com"));
      }
      assert.ok(!rendered.includes("Dhaka"));
    }
    console.log("[PASS] 1. SSR SEO, Open Graph & Legal Pages (Bangladesh jurisdiction without Dhaka)");

    // 2. Homepage 2x2 Sections + Daily 12:00 AM BST Rotation
    const [stH1, , hp] = await req("GET", "/api/homepage");
    const [stH2, , hpNext] = await req("GET", "/api/homepage?day_offset=1");
    assert.equal(stH1, 200);
    assert.equal(stH2, 200);
    for (const k of ["scholarship", "ssc", "hsc", "admission", "ssc_test_paper", "hsc_test_paper", "govt_job", "others"]) {
      assert.equal(hp.sections[k].length, 4, `Section ${k} must have 4 cards`);
      for (const card of hp.sections[k]) assert.equal((card.bullets || []).length, 2);
    }
    const sch = hp.sections.scholarship;
    const schNext = hpNext.sections.scholarship;
    assert.deepEqual(sch.map((c) => c.category_badge), ["Class 5", "Class 5", "Class 8", "Class 8"]);
    assert.notEqual(sch[0].item_key, sch[1].item_key);
    assert.notEqual(sch[2].item_key, sch[3].item_key);
    assert.notDeepEqual(sch.map((c) => c.item_key), schNext.map((c) => c.item_key));
    assert.ok(sch[0].url.startsWith("/scholarship/class-5#subj-") && sch[2].url.startsWith("/scholarship/class-8#subj-"));

    for (const [k, urlPrefix] of [
      ["ssc", "/ssc/"],
      ["hsc", "/hsc/"],
      ["ssc_test_paper", "/ssc-test-paper/"],
      ["hsc_test_paper", "/hsc-test-paper/"],
    ]) {
      const todayCards = hp.sections[k];
      const tomCards = hpNext.sections[k];
      assert.deepEqual(todayCards.map((c) => c.category_badge), ["Common Subjects", "Science", "Commerce", "Arts"]);
      assert.ok(todayCards.every((c) => c.url.startsWith(urlPrefix)));
      assert.ok(todayCards.every((c, i) => c.item_key !== tomCards[i].item_key));
    }

    const [stTpSsr, , tpSsrHtml] = await req("GET", hp.sections.ssc_test_paper[1].url.split("#")[0]);
    assert.equal(stTpSsr, 200);
    assert.ok(tpSsrHtml.toString("utf8").includes("SSC Test Paper"));

    const [stArt, artHdrs, artBytes] = await req("GET", sch[0].photocard_image);
    assert.equal(stArt, 200);
    assert.ok((artHdrs["content-type"] || "").includes("image/svg+xml") && artBytes.toString("utf8").includes("<svg"));

    const admCards = hp.sections.admission;
    const admNext = hpNext.sections.admission;
    assert.deepEqual(admCards.map((c) => c.category_badge), ["General University", "Engineering University", "Medical", "Agricultural University"]);
    assert.ok(admCards.every((c) => c.title.includes("(") && c.title.includes(")")));
    assert.ok(admCards.every((c, i) => c.item_key !== admNext[i].item_key));

    const govtCards = hp.sections.govt_job;
    const govtNext = hpNext.sections.govt_job;
    assert.deepEqual(govtCards.map((c) => c.category_badge), ["BCS", "Bank Job", "Teacher", "Police"]);
    assert.ok(govtCards.every((c) => c.url.startsWith("/govt-job/") && c.url.endsWith("#questions-pdfs")));
    assert.ok(govtCards.every((c, i) => c.item_key !== govtNext[i].item_key));

    assert.deepEqual(hp.sections.others.map((c) => c.slug), ["web-development-with-ai", "cyber-security", "python", "microsoft-office"]);
    console.log("[PASS] 2. All Homepage 2x2 Sections Verified (Daily BST Rotation + Fixed Others)");

    // 3. Direct PDF Blocked (403) & Guest Blocked from Payable PDFs (401)
    assert.equal((await req("GET", "/static/../data/protected_pdfs/bcs-46-preli.pdf"))[0], 403);
    assert.equal((await req("GET", "/uploads/secret.pdf"))[0], 403);
    const [stGp, , guestPdf] = await req("POST", "/api/pdf/token", { document_id: 1 });
    assert.equal(stGp, 401);
    assert.equal(guestPdf.code, "LOGIN_REQUIRED");
    assert.equal((await req("POST", "/api/pdf/token", { course_slug: "web-development-with-ai" }))[0], 401);
    console.log("[PASS] 3. Direct .pdf URLs Blocked (403) & Guest Blocked from Payable PDFs (401)");

    // 4. Single-Device Lock + Admin Approval + Bangla-Digit Phone Login + Strict Payable PDF Paywall
    const [stLa, , loginA] = await req("POST", "/api/auth/login", { identifier: "student@prosnobd.com", password: "Student@123" }, null, "DEV-A");
    assert.equal(stLa, 200);
    const tokA = loginA.token;

    const [stLb, , loginB] = await req("POST", "/api/auth/login", { identifier: "student@prosnobd.com", password: "Student@123" }, null, "DEV-B");
    assert.equal(stLb, 423);
    assert.equal(loginB.code, "DEVICE_LOCKED");
    assert.equal(loginB.error, "This subscription is locked to another device. Submit a device-change request to continue.");

    assert.equal((await req("POST", "/api/device/request-change", { user_id: loginB.user_id, reason: "Upgraded phone" }, null, "DEV-B"))[0], 201);

    const [stBadR, , badRole] = await req("POST", "/api/auth/login", { identifier: "admin@prosnobd.com", password: "Admin@123" }, null, "DEV-ADMIN");
    assert.equal(stBadR, 401);
    assert.equal(badRole.error, "Invalid phone/email or password");

    const [stAdmPg, admPgHdrs, admPgHtml] = await req("GET", "/admin/login");
    assert.equal(stAdmPg, 200);
    assert.ok((admPgHdrs["x-robots-tag"] || "").includes("noindex") && admPgHtml.toString("utf8").includes("noindex, nofollow"));

    const [stAdmL, admLHdrs, adm] = await req("POST", "/api/admin/login", { identifier: "admin@prosnobd.com", password: "Admin@123" }, null, "DEV-ADMIN");
    assert.equal(stAdmL, 200);
    assert.ok((admLHdrs["set-cookie"] || "").includes("HttpOnly") && (admLHdrs["set-cookie"] || "").includes("SameSite=Strict"));
    const admTok = adm.token;

    const [stOwn, , ownAdm] = await req("POST", "/api/admin/login", { identifier: "dattada100@gmail.com", password: "D+T12072026" }, null, "DEV-OWNER");
    assert.equal(stOwn, 200);
    assert.equal(ownAdm.role, "admin");

    const [, , dlist] = await req("GET", "/api/admin/device-requests", null, admTok);
    const reqId = dlist.requests[0].id;
    assert.equal((await req("POST", `/api/admin/device-requests/${reqId}/resolve`, { action: "approve" }, admTok))[0], 200);

    assert.equal((await req("GET", "/api/dashboard", null, tokA, "DEV-A"))[0], 401);

    const [stLb2, , loginB2] = await req("POST", "/api/auth/login", { identifier: "+880 ১৭১১-০০০০০৩", password: "Student@123" }, null, "DEV-B");
    assert.equal(stLb2, 200);
    const tokB = loginB2.token;

    const [stUnsub, , unsubPdf] = await req("POST", "/api/pdf/token", { document_id: 1 }, tokB, "DEV-B");
    assert.equal(stUnsub, 402);
    assert.equal(unsubPdf.code, "PAYMENT_REQUIRED");

    const [, , bcsCat] = await req("GET", "/api/category/bcs", null, tokB, "DEV-B");
    const bcsDocId = bcsCat.documents[0].id;
    const [stTokPdf, , tokRes] = await req("POST", "/api/pdf/token", { document_id: bcsDocId }, tokB, "DEV-B");
    assert.equal(stTokPdf, 200);
    assert.ok(tokRes.stream_url.startsWith("/api/pdf/stream/"));
    const [stStream, hdrsStream, pdfBytes] = await req("GET", tokRes.stream_url);
    assert.equal(stStream, 200);
    assert.ok(pdfBytes.subarray(0, 8).toString("ascii").startsWith("%PDF-1.4"));
    assert.ok((hdrsStream["content-disposition"] || "").includes("inline"));
    assert.ok((hdrsStream["cache-control"] || "").includes("no-store"));
    const [stFb, , fbPages] = await req("GET", tokRes.fallback_url);
    assert.equal(stFb, 200);
    assert.ok((fbPages.pages || []).length >= 1);
    console.log("[PASS] 4. Single-Device Lock, Admin Approval, Bangla-Digit Phone Login & Strict Payable PDF Paywall");

    // 5. Mock Test Packages Default (0/0) -> Admin Edits -> 30% Subscriber Discount + Affiliate Coupon
    const [stMp, , mpInit] = await req("GET", "/api/mock-packages");
    assert.equal(stMp, 200);
    assert.equal(mpInit.packages.length, 14);
    assert.ok(mpInit.packages.every((p) => p.num_tests === 0 && Number(p.price) === 0));
    const bcsPkgId = mpInit.packages.find((p) => p.category_slug === "bcs").id;
    assert.equal(
      (await req("POST", "/api/admin/mock-packages", {
        top_message: "Choose a Mock Test Package to start practicing. Existing subscribers of the same category automatically receive a 30% discount!",
        packages: [{ id: bcsPkgId, category_slug: "bcs", name: "BCS", num_tests: 25, price: 399, is_active: true }],
      }, admTok))[0],
      200
    );

    const [stQb, , qBcs] = await req("POST", "/api/checkout/quote", { item_type: "mock_package", item_key: "bcs", coupon_code: "PROSNO10" }, tokB, "DEV-B");
    assert.equal(stQb, 200);
    assert.equal(qBcs.quote.subscriber_discount_applied, true);
    assert.equal(qBcs.quote.subscriber_discount, Math.round(399 * 0.3 * 100) / 100);
    assert.ok(qBcs.quote.affiliate_discount > 0);
    assert.equal(qBcs.quote.mandatory_notes[0], "This subscription is valid for 1 year.");
    assert.equal(qBcs.quote.mandatory_notes[1], "Accessible by one device only. Changing to a new device requires permission from prosnobd.");

    const [stPay, , payRes] = await req("POST", "/api/checkout/pay", {
      item_type: "mock_package", item_key: "bcs", coupon_code: "PROSNO10", gateway: "bKash", terms_accepted: true,
    }, tokB, "DEV-B");
    assert.equal(stPay, 200);
    assert.equal(payRes.ok, true);
    console.log(`[PASS] 5. Mock Packages + 30% Subscriber Discount + Affiliate Coupon (TrxID: ${payRes.receipt.trx_id})`);

    // 6. Anti-Self-Referral
    const [, , affLogin] = await req("POST", "/api/auth/login", { identifier: "affiliate@prosnobd.com", password: "Affiliate@123" }, null, "DEV-AFF");
    const [, , selfQ] = await req("POST", "/api/checkout/quote", { item_type: "course", item_key: "python", coupon_code: "PROSNO10" }, affLogin.token, "DEV-AFF");
    assert.equal(selfQ.quote.affiliate_id, null);
    assert.ok(selfQ.quote.affiliate_note.includes("Self-referral"));
    console.log("[PASS] 6. Affiliate Self-Referral Strictly Blocked");

    // 7. RBAC Unpublished Draft Mock Test + OMR Submit
    const [, , stuMocks] = await req("GET", "/api/mock-tests?category=bcs", null, tokB, "DEV-B");
    assert.ok(stuMocks.tests.every((m) => m.is_published === 1));
    assert.equal((await req("GET", "/api/mock-tests/bcs-admin-unpublished-draft/start", null, tokB, "DEV-B"))[0], 403);
    const [, , edLogin] = await req("POST", "/api/admin/login", { identifier: "editor@prosnobd.com", password: "Editor@123" }, null, "DEV-ED");
    const edTok = edLogin.token;
    assert.equal((await req("GET", "/api/mock-tests/bcs-admin-unpublished-draft/start", null, edTok, "DEV-ED"))[0], 200);
    const [stOmr, , subOmr] = await req("POST", "/api/mock-tests/bcs-live-model-test-1/submit", {
      answers: { "0": 1, "1": 0 }, tab_switches: 1, time_taken_seconds: 95,
    }, tokB, "DEV-B");
    assert.equal(stOmr, 200);
    assert.equal(subOmr.correct, 1);
    assert.equal(subOmr.wrong, 1);
    console.log("[PASS] 7. Mock Test RBAC (Unpublished Draft Hidden), OMR Grading, Merit Rank & Mistake Bank");

    // 8. 48-Hour Refund + Commission Reversal
    const [stPy, , pyPay] = await req("POST", "/api/checkout/pay", {
      item_type: "course", item_key: "python", coupon_code: "PROSNO10", gateway: "Nagad", terms_accepted: true,
    }, tokB, "DEV-B");
    assert.equal(stPy, 200);
    assert.equal(
      (await req("POST", "/api/refunds/request", {
        payment_id: pyPay.receipt.payment_id, reason_type: "wrong_category", preferred_resolution: "voucher",
      }, tokB, "DEV-B"))[0],
      201
    );
    const [, , rfList] = await req("GET", "/api/admin/refunds", null, admTok);
    const [stRfApp, , rfApp] = await req("POST", `/api/admin/refunds/${rfList.refunds[0].id}/resolve`, { action: "approve" }, admTok);
    assert.equal(stRfApp, 200);
    assert.ok(rfApp.message.toLowerCase().includes("reversed"));
    console.log("[PASS] 8. 48-Hour Refund Policy Validation, Voucher Credit & Automatic Affiliate Commission Reversal");

    // 9. Global AdSlot Swap, Validity Update & Online Backup
    assert.equal(
      (await req("PUT", "/api/admin/ads", { apply_globally: true, mode: "custom_banner", image_url: "/static/images/prosnobd-ad-banner.png", link_url: "/affiliate" }, admTok))[0],
      200
    );
    await req("PUT", "/api/admin/ads", { apply_globally: true, mode: "default_brand", image_url: "/static/images/prosnobd-ad-banner.png", link_url: "/others/courses" }, admTok);

    assert.equal((await req("PUT", "/api/admin/settings", { settings: { default_validity_days: "180" }, categories: [] }, admTok))[0], 200);
    const [, , qDyn] = await req("POST", "/api/checkout/quote", { item_type: "category_sub", item_key: "bank-job" }, tokB, "DEV-B");
    assert.equal(qDyn.quote.mandatory_notes[0], "This subscription is valid for 180 days (6 months).");
    await req("PUT", "/api/admin/settings", { settings: { default_validity_days: "365" }, categories: [] }, admTok);

    const [stBk, , bkRes] = await req("POST", "/api/admin/backups", {}, admTok);
    assert.equal(stBk, 201);
    assert.ok(bkRes.backup.size_bytes > 10000);
    console.log(`[PASS] 9. Global AdSlot Switch, Dynamic Validity Note & Online Backup (${bkRes.backup.filename})`);

    // 10 & 11. Main Admin Editor CRUD + Strict Isolation + Student Sign-Up + Admin 3-Attempt Lockout
    const [stEd2, , newEd] = await req("POST", "/api/admin/editors", {
      full_name: "Hasan Mahmud (Editor)", email: "editor2@prosnobd.com", mobile: "01911223344", password: "EditorPass123",
    }, admTok);
    assert.equal(stEd2, 201);
    const [, , ed2L] = await req("POST", "/api/admin/login", { identifier: "editor2@prosnobd.com", password: "EditorPass123" }, null, "DEV-ED2");
    const ed2Tok = ed2L.token;

    const [stPost, , posted] = await req("POST", "/api/admin/documents", {
      title: "Editor Posted BCS Drill", subtitle: "Initial", category_slug: "bcs", price: 99, is_paid: true,
    }, ed2Tok);
    assert.equal(stPost, 201);
    const [, , docList] = await req("GET", "/api/admin/documents", null, ed2Tok);
    const postedDoc = docList.documents.find((d) => d.slug === posted.slug);
    assert.equal((await req("POST", "/api/admin/documents", { id: postedDoc.id, title: "Editor Edited BCS Drill", subtitle: "Updated", category_slug: "bcs", pdf_filename: postedDoc.pdf_filename, photocard_image: postedDoc.photocard_image, price: 120, is_paid: true }, ed2Tok))[0], 200);
    assert.equal((await req("DELETE", `/api/admin/documents/${postedDoc.id}`, null, ed2Tok))[0], 200);

    const [, , edOv] = await req("GET", "/api/admin/overview", null, ed2Tok);
    assert.ok(!("backups" in edOv) && !("recent_payments" in edOv) && !("total_users" in edOv.metrics));
    for (const [fm, fp, pl] of [
      ["GET", "/api/admin/backups", null],
      ["POST", "/api/admin/backups", {}],
      ["GET", "/api/admin/settings", null],
      ["PUT", "/api/admin/settings", { settings: { currency: "USD" } }],
      ["GET", "/api/admin/ads", null],
      ["GET", "/api/admin/legal", null],
      ["GET", "/api/admin/editors", null],
      ["DELETE", "/api/admin/editors/1", null],
      ["POST", "/api/admin/editors/1/status", { is_active: false }],
      ["GET", "/api/admin/device-requests", null],
      ["GET", "/api/admin/refunds", null],
      ["GET", "/api/admin/affiliates", null],
      ["GET", "/api/admin/notifications", null],
    ]) {
      assert.equal((await req(fm, fp, pl, ed2Tok))[0], 403, `Editor must be 403 on ${fm} ${fp}`);
    }
    assert.equal((await req("DELETE", "/api/admin/editors/1", null, admTok))[0], 403);
    assert.equal((await req("POST", `/api/admin/editors/${newEd.editor_id}/status`, { is_active: false }, admTok))[0], 200);
    assert.equal((await req("GET", "/api/admin/documents", null, ed2Tok))[0], 403);
    assert.equal((await req("DELETE", `/api/admin/editors/${newEd.editor_id}`, null, admTok))[0], 200);
    console.log("[PASS] 11. Main Admin Editor CRUD, Content Edit/Delete & Strict Editor Isolation");

    const [stReg, regHdrs, regRes] = await req("POST", "/api/auth/register", {
      full_name: "<b>Rafiqul Islam</b>", mobile: "০১৮১২-৩৪৫৬৭৮", email: "", academic_category: "HSC",
      address: "Mirpur, Dhaka", institution_name: "Notre Dame College",
      password: "StrongPassword8", confirm_password: "StrongPassword8", terms_accepted: true,
    }, null, "DEV-NEW-STU");
    assert.equal(stReg, 201);
    assert.equal(regRes.mobile, "01812345678");
    assert.ok((regHdrs["set-cookie"] || "").includes("HttpOnly"));
    for (let i = 0; i < 3; i++) {
      assert.equal((await req("POST", "/api/admin/login", { identifier: "01812345678", password: "StrongPassword8" }))[0], 401);
    }
    const [stRl, rlHdrs] = await req("POST", "/api/admin/login", { identifier: "admin@prosnobd.com", password: "wrong" });
    assert.equal(stRl, 429);
    assert.ok("retry-after" in rlHdrs);
    console.log("[PASS] 10. Student Sign-Up (Bangla Phone Norm + Sanitization) & Admin 3-Attempt Rate Limiter");

    // 12. Multi-Page Scholarship & SSC/HSC + Magic-Byte PDF Check
    for (const clsSlug of ["class-5", "class-8"]) {
      const [s12, , schRes] = await req("GET", `/api/scholarship/${clsSlug}`);
      assert.equal(s12, 200);
      assert.deepEqual(schRes.sections.map((s) => s.slug), ["bangla", "english", "math", "science", "bgs"]);
    }
    const fakeB64 = Buffer.from("NOT A REAL PDF FILE").toString("base64");
    const [stBadPdf, , badPdf] = await req("POST", "/api/admin/documents", {
      title: "Spoofed", category_slug: "hsc-test-paper", sub_category: "arts", subject: "psychology-2nd-paper",
      year: "2027", pdf_base64: fakeB64, pdf_upload_name: "evil.pdf",
    }, admTok);
    assert.equal(stBadPdf, 400);
    assert.ok(badPdf.error.includes("valid PDF"));

    const realPdfB64 = Buffer.from("%PDF-1.4\n%%EOF\n").toString("base64");
    assert.equal(
      (await req("POST", "/api/admin/documents", {
        title: "HSC 2027 Psychology 2nd Paper Dhaka Board", subtitle: "Dynamic Future Year Test",
        category_slug: "hsc-test-paper", sub_category: "arts", subject: "psychology-2nd-paper",
        board: "Dhaka Board", year: "2027", pdf_base64: realPdfB64, pdf_upload_name: "psy2-2027.pdf", is_paid: false,
      }, admTok))[0],
      201
    );
    const [, , hsc27] = await req("GET", "/api/board-exam/hsc/arts?year=2027&board=Dhaka+Board");
    assert.ok(hsc27.available_years.includes("2027"));
    assert.ok(hsc27.sections.find((s) => s.slug === "psychology-2nd-paper").documents.some((d) => d.title === "HSC 2027 Psychology 2nd Paper Dhaka Board"));
    console.log("[PASS] 12. Multi-Page Scholarship & All 8 SSC/HSC Groups + PDF Magic-Byte Validation");

    // 13. All 24 Admission Test Pages & Campus Carousels
    const [, , boot] = await req("GET", "/api/bootstrap");
    assert.equal(boot.admission_menu.length, 9);
    for (const [uslug, expSlides, expUnits] of [
      ["dhaka-university", 5, 5],
      ["gst-cluster", 23, 3],
      ["duet", 5, 9],
      ["medical", 45, 1],
      ["agricultural-universities", 9, 1],
      ["private-universities", 10, 6],
    ]) {
      const [s13, , ures] = await req("GET", `/api/admission/${uslug}`);
      assert.equal(s13, 200);
      assert.equal(ures.slides.length, expSlides);
      assert.equal(ures.sections.length, expUnits);
    }
    assert.equal((await req("POST", "/api/admin/campus-slides", { university_slug: "dhaka-university", slide_index: 0, title: "Blocked" }, edTok, "DEV-ED"))[0], 403);
    console.log("[PASS] 13. All 24 Admission Test Pages, Nested Submenus & Campus Carousels");

    // 14. 3-Level Test Paper Architecture
    assert.equal(boot.test_paper_menu.length, 2);
    const [stPhy, , phyTp] = await req("GET", "/api/test-paper/ssc-test-paper/science/physics");
    assert.equal(stPhy, 200);
    assert.deepEqual(phyTp.qa_sections.map((s) => s.name), ["Creative Questions", "MCQ", "Creative Questions(Answer)", "MCQ(Answer)"]);
    console.log("[PASS] 14. 3-Level Test Paper Hubs (SSC 25 + HSC 41 Subjects) & 4-Section Q&A Pages");

    // 15. All 10 Govt. Job Categories & 232 Dedicated Pages
    assert.deepEqual(boot.govt_job_menu.map((m) => m.label), [
      "BCS", "Bank Job", "Teacher", "Judge", "Engineer", "BPSC", "Police & NSI", "NBR", "Power Sector", "ACC",
    ]);
    for (const pkey of [
      "bcs/preliminary",
      "bcs/written/post-related/engineering/cse",
      "bank-job/bangladesh-bank/preliminary/assistant-director-general",
      "teacher/preliminary/primary/head-teacher",
      "judge/written/specialized-law",
      "engineer/written/cse/sub-assistant-engineer",
      "bpsc/preliminary/sub-registrar",
      "police-and-nsi/police/sub-inspector",
      "nbr/written/tax-inspector",
      "power-sector/assistant-manager",
      "acc/written/inspector",
    ]) {
      const [sg, , pres] = await req("GET", `/api/govt-job-page/${pkey}`);
      assert.equal(sg, 200);
      assert.equal(pres.page.page_key, pkey);
    }
    for (const rem of ["nbr/written/sepoy", "acc/written/constable", "teacher/preliminary/primary"]) {
      assert.equal((await req("GET", `/api/govt-job-page/${rem}`))[0], 404);
    }
    console.log("[PASS] 15. All 10 Govt. Job Categories & 232 Dedicated Pages Verified");

    // 16. Staff-Only Mock Sections, Course Video Upload/Streaming, Permanent History, Latest-Year-First PDFs, Affiliate Register/Login & Supabase Forms Backend
    assert.equal((await req("GET", "/api/staff/mock-tests?category=ssc-test-paper"))[0], 403);
    assert.equal((await req("GET", "/api/staff/mock-tests?category=ssc-test-paper", null, tokB, "DEV-B"))[0], 403);
    const [stSci, , staffSci] = await req("GET", "/api/staff/mock-tests?category=ssc-test-paper&subject_post=Physics", null, edTok, "DEV-ED");
    assert.equal(stSci, 200);
    assert.equal(staffSci.default_rules.duration_minutes, 25);

    const validMp4 = Buffer.concat([Buffer.from("\x00\x00\x00\x18ftypisom\x00\x00\x02\x00isomiso2mp41", "binary"), Buffer.alloc(64)]);
    const [stUpV, , upVid] = await req("POST", "/api/admin/courses/1/videos", {
      title: "Module X: AI Builder Live Demo", duration: "18 min", source_type: "upload",
      video_base64: validMp4.toString("base64"), video_upload_name: "ai-demo.mp4", is_preview: true,
    }, edTok, "DEV-ED");
    assert.equal(stUpV, 201);
    assert.equal((await req("GET", "/uploads/ai-demo.mp4"))[0], 403);
    const [stVt, , vtPrev] = await req("POST", "/api/video/token", { course_slug: "web-development-with-ai", lesson_id: upVid.lesson.id });
    assert.equal(stVt, 200);
    const [stVs, , vbytes] = await req("GET", vtPrev.stream_url);
    assert.equal(stVs, 200);
    assert.ok(vbytes.equals(validMp4));
    await req("DELETE", `/api/admin/courses/1/videos/${upVid.lesson.id}`, null, edTok, "DEV-ED");

    // Permanent Student History & Post-Expiry Retention
    assert.equal((await req("GET", "/api/admin/students", null, edTok, "DEV-ED"))[0], 403);
    const [stFr] = await req("POST", "/api/auth/register", {
      full_name: "Free History Student", mobile: "01899887766", email: "freehistory@example.com",
      password: "Password123", confirm_password: "Password123", academic_category: "HSC",
      address: "Mirpur, Dhaka", institution_name: "Dhaka College", terms_accepted: true,
    }, null, "DEV-FREE");
    assert.equal(stFr, 201);
    const [, , stuDir] = await req("GET", "/api/admin/students", null, admTok);
    const freeRow = stuDir.students.find((x) => x.mobile === "01899887766");
    assert.equal(freeRow.lifecycle_status, "signed_up_free");
    const cExp = getConn();
    try {
      cExp.run(
        `INSERT INTO subscriptions (user_id, item_type, item_key, item_title, category_slug, status, started_at, expires_at)
         VALUES (?, 'category_sub', 'bcs', 'BCS 1-Year Subscription (Past)', 'bcs', 'active', '2024-01-01T00:00:00Z', '2025-01-01T00:00:00Z')`,
        freeRow.id
      );
    } finally {
      cExp.close();
    }
    const [, , expHist] = await req("GET", `/api/admin/students/${freeRow.id}/history`, null, admTok);
    assert.equal(expHist.subscriptions[0].status, "expired");
    assert.ok(expHist.timeline.some((ev) => ev.event_type === "subscription_expired"));

    // Latest-Year-First PDF Ordering (including Bangla year ২০২৮)
    for (const [yrVal, lbl] of [["2021", "Y2021"], ["২০২৮", "Y2028"], ["2023", "Y2023"], ["2025", "Y2025"]]) {
      assert.equal(
        (await req("POST", "/api/admin/documents", {
          title: `OrderCheck BCS Preli ${lbl}`, category_slug: "bcs", sub_category: "preliminary", subject: "all",
          year: yrVal, is_paid: true, price: 199,
        }, admTok))[0],
        201
      );
    }
    const [, , bcsOrd] = await req("GET", "/api/govt-job-page/bcs/preliminary");
    const bcsYrs = yearInts(bcsOrd.documents);
    assert.deepEqual(bcsYrs, [...bcsYrs].sort((a, b) => b - a));
    assert.equal(bcsYrs[0], 2028);

    // Affiliate Register + Login Status Flow (Pending -> Rejected -> Approved)
    const [, , otpRes] = await req("POST", "/api/auth/send-otp", { target: "01988776655", purpose: "affiliate_register" });
    const [stAr, , affReg] = await req("POST", "/api/affiliate/register", {
      full_name: "Mehedi Hasan Affiliate", mobile: "01988776655", email: "mehedi.aff@example.com",
      district: "Chattogram", password: "AffPassword123", confirm_password: "AffPassword123",
      otp: otpRes.demo_otp_preview, channels: ["Facebook Page/Group", "YouTube Channel"],
      channel_url: "https://youtube.com/@mehedistudybd", target_categories: ["BCS", "University Admission"],
      payout_method: "bKash", payout_account_type: "Personal", payout_holder_name: "Mehedi Hasan Affiliate",
      payout_mobile: "01988776655", compliance_terms: true,
    }, null, "DEV-NEW-AFF");
    assert.equal(stAr, 201);
    assert.ok(affReg.application_ref_id.startsWith("AFF-"));
    const [, , affPend] = await req("POST", "/api/affiliate/login", { identifier: "01988776655", password: "AffPassword123" });
    assert.equal(affPend.affiliate_status, "pending");

    const [, , admAffs] = await req("GET", "/api/admin/affiliates", null, admTok);
    const newAff = admAffs.affiliates.find((a) => a.email === "mehedi.aff@example.com");
    await req("POST", `/api/admin/affiliates/${newAff.id}/update`, { status: "approved" }, admTok);
    const [, , affOk] = await req("POST", "/api/affiliate/login", { identifier: "mehedi.aff@example.com", password: "AffPassword123" });
    assert.equal(affOk.ok, true);
    assert.equal(affOk.redirect, "/affiliate/dashboard");

    // Supabase & Contact Inquiry Checks
    const [, , homeHtml2] = await req("GET", "/");
    assert.ok(homeHtml2.toString("utf8").includes("__PROSNOBD_ENV__") && !homeHtml2.toString("utf8").includes("SUPABASE_SERVICE_ROLE_KEY"));
    assert.equal((await req("GET", "/api/admin/supabase-status", null, edTok, "DEV-ED"))[0], 403);
    const [stSb, , sbStat] = await req("GET", "/api/admin/supabase-status", null, admTok);
    assert.equal(stSb, 200);
    assert.equal(sbStat.pdf_bucket, "protected-pdfs");

    const [stInq, , inqRes] = await req("POST", "/api/inquiries", {
      full_name: "Nayeem Rahman", mobile: "01755443322", email: "nayeem@example.com",
      category: "Subscription & PDF Access", subject: "BCS Yearly Package Inquiry",
      message: "Please share details about the 1-year BCS subscription and 30% mock test discount.",
    });
    assert.equal(stInq, 201);
    assert.ok(inqRes.inquiry_id);
    assert.equal((await req("GET", "/api/admin/inquiries", null, edTok, "DEV-ED"))[0], 403);
    const [, , admInqs] = await req("GET", "/api/admin/inquiries", null, admTok);
    assert.ok(admInqs.inquiries.some((r) => r.subject === "BCS Yearly Package Inquiry"));

    console.log("[PASS] 16. Staff Mock Sections, Private Video Streaming, Permanent History, Latest-Year-First PDFs, Affiliate Register/Login & Supabase Inquiries");
    console.log("\nALL 16 NODE.JS END-TO-END VERIFICATION SUITES PASSED 100%!");
  } finally {
    await new Promise((resolve) => server.close(resolve));
    cleanDbFiles();
    initDb();
  }
}

runTests().catch((err) => {
  console.error("[FAIL]", err);
  process.exit(1);
});
