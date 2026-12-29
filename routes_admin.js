"use strict";
/**
 * Role-Based Admin & Editor REST API Handlers for prosnobd (Node.js)
 * Enforces strict Main Admin vs Editor isolation:
 *   - Editors CAN post, edit, delete content (PDFs, courses/videos, mock tests, homepage rotation, stories)
 *   - Editors receive 403 on core settings, staff management, student history, financials, backups,
 *     ads, legal CMS, mock packages, inquiries, and Supabase status.
 */
const fs = require("node:fs");
const path = require("node:path");
const {
  PROTECTED_PDF_DIR,
  PROTECTED_VIDEO_DIR,
  UPLOAD_DIR,
} = require("./config");
const { ADMISSION_UNIVERSITIES } = require("./admission_config");
const { computeDefaultExamRules, createDatabaseBackup } = require("./db");
const {
  hashPassword,
  normalizeBdPhone,
  normalizeEmail,
  nowUtcIso,
  sanitizeText,
} = require("./security");
const {
  buildDocumentDeepLink,
  getAdminHomepageRotationCatalog,
  getAllStudentsHistorySummary,
  getHomepageData,
  getSettings,
  getSingleStudentFullHistory,
  runExpiryReminders,
  sendNotification,
  sortDocumentsByLatestYear,
} = require("./services");
const {
  checkSupabaseConnection,
  isSupabaseStorageConfigured,
  uploadProtectedPdf,
} = require("./supabase_storage");
const {
  normalizeVideoEmbedUrl,
  safeJsonParse,
  sanitizeFilename,
} = require("./ssr_and_svg");

function requireAdminOnly(ctx, user) {
  if (!user || user.role !== "admin") {
    ctx.sendJson(403, {
      error:
        "Restricted: Only the Main Admin can access core processing, settings, staff accounts, or database info.",
    });
    return false;
  }
  return true;
}

function saveBase64Image(b64Data, fallbackName) {
  const raw = String(b64Data || "").split(",").pop();
  const buf = Buffer.from(raw, "base64");
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  const imgName = sanitizeFilename(fallbackName, [".png", ".jpg", ".jpeg", ".webp"]);
  fs.writeFileSync(path.join(UPLOAD_DIR, imgName), buf);
  return `/uploads/${imgName}`;
}

async function handleAdminGet(ctx, conn, user, reqPath) {
  if (reqPath === "/api/admin/overview") {
    const totalDocs = conn.get("SELECT COUNT(*) AS c FROM documents").c;
    const totalMocks = conn.get("SELECT COUNT(*) AS c FROM mock_tests").c;
    const totalCourses = conn.get("SELECT COUNT(*) AS c FROM courses").c;

    if (user.role !== "admin") {
      return ctx.sendJson(200, {
        role: user.role,
        metrics: {
          total_documents: totalDocs,
          total_mock_tests: totalMocks,
          total_courses: totalCourses,
        },
        homepage_rotation: getHomepageData(conn),
      });
    }

    const todayPrefix = nowUtcIso().slice(0, 10);
    const dailyRev = Number(
      conn.get(
        "SELECT COALESCE(SUM(net_amount), 0) AS s FROM payments WHERE status = 'paid' AND created_at LIKE ?",
        `${todayPrefix}%`
      ).s || 0
    );
    const totalRev = Number(
      conn.get("SELECT COALESCE(SUM(net_amount), 0) AS s FROM payments WHERE status = 'paid'").s || 0
    );
    const activeSubs = conn.get(
      "SELECT COUNT(*) AS c FROM subscriptions WHERE status = 'active' AND expires_at > ?",
      nowUtcIso()
    ).c;
    const pendingDev = conn.get("SELECT COUNT(*) AS c FROM device_change_requests WHERE status = 'pending'").c;
    const pendingAff = conn.get("SELECT COUNT(*) AS c FROM affiliates WHERE status = 'pending'").c;
    const pendingRef = conn.get("SELECT COUNT(*) AS c FROM refund_requests WHERE status = 'pending'").c;
    const totalUsers = conn.get("SELECT COUNT(*) AS c FROM users").c;
    const totalEditors = conn.get("SELECT COUNT(*) AS c FROM users WHERE role = 'editor'").c;
    const backups = conn.all("SELECT * FROM backups ORDER BY id DESC LIMIT 10");
    const recentPayments = conn.all(
      `SELECT p.*, u.full_name, u.mobile FROM payments p JOIN users u ON u.id = p.user_id
       ORDER BY p.id DESC LIMIT 15`
    );

    return ctx.sendJson(200, {
      role: user.role,
      metrics: {
        daily_revenue: Math.round(dailyRev * 100) / 100,
        total_revenue: Math.round(totalRev * 100) / 100,
        active_subscriptions: activeSubs,
        pending_device_requests: pendingDev,
        pending_affiliates: pendingAff,
        pending_refunds: pendingRef,
        total_users: totalUsers,
        total_editors: totalEditors,
        total_documents: totalDocs,
        total_mock_tests: totalMocks,
        total_courses: totalCourses,
      },
      backups,
      recent_payments: recentPayments,
      homepage_rotation: getHomepageData(conn),
    });
  }

  if (reqPath === "/api/admin/editors") {
    if (!requireAdminOnly(ctx, user)) return;
    const editors = conn.all(
      `SELECT id, full_name, email, mobile, role, COALESCE(is_active, 1) AS is_active, created_at
       FROM users WHERE role = 'editor' ORDER BY id DESC`
    );
    const admins = conn.all(
      `SELECT id, full_name, email, mobile, role, created_at
       FROM users WHERE role = 'admin' ORDER BY id ASC`
    );
    return ctx.sendJson(200, { editors, main_admins: admins });
  }

  if (reqPath === "/api/admin/students") {
    if (!requireAdminOnly(ctx, user)) return;
    return ctx.sendJson(200, getAllStudentsHistorySummary(conn));
  }

  const mSh = reqPath.match(/^\/api\/admin\/students\/(\d+)\/history$/);
  if (mSh) {
    if (!requireAdminOnly(ctx, user)) return;
    const hist = getSingleStudentFullHistory(conn, Number(mSh[1]));
    if (!hist) return ctx.sendJson(404, { error: "Student record not found." });
    return ctx.sendJson(200, hist);
  }

  if (reqPath === "/api/admin/documents") {
    const docs = sortDocumentsByLatestYear(
      conn.all("SELECT * FROM documents ORDER BY CAST(year AS INTEGER) DESC, year DESC, id DESC")
    );
    for (const d of docs) d.routed_url = buildDocumentDeepLink(d);
    return ctx.sendJson(200, { documents: docs });
  }

  if (reqPath === "/api/admin/mock-tests") {
    const mts = conn.all("SELECT * FROM mock_tests ORDER BY id DESC");
    return ctx.sendJson(200, { mock_tests: mts });
  }

  if (reqPath === "/api/admin/courses") {
    const crs = conn.all("SELECT * FROM courses ORDER BY display_order ASC, id ASC");
    for (const c of crs) {
      c.syllabus = safeJsonParse(c.syllabus_json, []);
      c.features = safeJsonParse(c.features_json, []);
    }
    return ctx.sendJson(200, { courses: crs });
  }

  if (reqPath === "/api/admin/homepage-rotation") {
    return ctx.sendJson(200, getAdminHomepageRotationCatalog(conn));
  }

  if (reqPath === "/api/admin/success-stories") {
    const rows = conn.all("SELECT * FROM success_stories ORDER BY display_order ASC, id ASC");
    return ctx.sendJson(200, { stories: rows });
  }

  if (reqPath === "/api/admin/mock-packages") {
    if (!requireAdminOnly(ctx, user)) return;
    const pkgs = conn.all("SELECT * FROM mock_packages ORDER BY display_order ASC, id ASC");
    const settings = getSettings(conn);
    return ctx.sendJson(200, {
      packages: pkgs,
      top_message: settings.mock_modal_message || "",
    });
  }

  if (reqPath === "/api/admin/settings") {
    if (!requireAdminOnly(ctx, user)) return;
    const settings = getSettings(conn);
    const cats = conn.all("SELECT * FROM categories ORDER BY group_key, name");
    return ctx.sendJson(200, { settings, categories: cats });
  }

  if (reqPath === "/api/admin/device-requests") {
    if (!requireAdminOnly(ctx, user)) return;
    const reqs = conn.all(
      `SELECT r.*, u.full_name, u.email, u.mobile, u.device_changes_used
       FROM device_change_requests r JOIN users u ON u.id = r.user_id
       ORDER BY CASE r.status WHEN 'pending' THEN 0 ELSE 1 END, r.id DESC`
    );
    const logs = conn.all(
      `SELECT l.*, u.full_name, u.email FROM device_switch_logs l JOIN users u ON u.id = l.user_id
       ORDER BY l.id DESC LIMIT 30`
    );
    return ctx.sendJson(200, { requests: reqs, switch_logs: logs });
  }

  if (reqPath === "/api/admin/refunds") {
    if (!requireAdminOnly(ctx, user)) return;
    const refs = conn.all(
      `SELECT r.*, u.full_name, u.email, u.mobile, p.trx_id, p.item_title, p.net_amount, p.gateway, p.created_at AS paid_at
       FROM refund_requests r
       JOIN users u ON u.id = r.user_id
       JOIN payments p ON p.id = r.payment_id
       ORDER BY CASE r.status WHEN 'pending' THEN 0 ELSE 1 END, r.id DESC`
    );
    return ctx.sendJson(200, { refunds: refs });
  }

  if (reqPath === "/api/admin/affiliates") {
    if (!requireAdminOnly(ctx, user)) return;
    const affs = conn.all(
      `SELECT a.*, u.full_name AS user_name,
              (SELECT COUNT(*) FROM affiliate_commissions c WHERE c.affiliate_id = a.id AND c.status != 'reversed') AS conversions,
              (SELECT COALESCE(SUM(commission_amount), 0) FROM affiliate_commissions c WHERE c.affiliate_id = a.id AND c.status = 'matured') AS matured_sum
       FROM affiliates a JOIN users u ON u.id = a.user_id
       ORDER BY CASE a.status WHEN 'pending' THEN 0 ELSE 1 END, a.id DESC`
    );
    for (const a of affs) {
      a.channels = safeJsonParse(a.channels_json, []);
      a.target_categories = safeJsonParse(a.target_categories_json, []);
    }
    const payouts = conn.all(
      `SELECT ap.*, a.payout_holder_name, a.ref_code
       FROM affiliate_payouts ap JOIN affiliates a ON a.id = ap.affiliate_id
       ORDER BY CASE ap.status WHEN 'pending' THEN 0 ELSE 1 END, ap.id DESC`
    );
    return ctx.sendJson(200, { affiliates: affs, payouts });
  }

  if (reqPath === "/api/admin/ads") {
    if (!requireAdminOnly(ctx, user)) return;
    const slots = conn.all("SELECT * FROM ad_slots ORDER BY slot_id");
    const settings = getSettings(conn);
    return ctx.sendJson(200, {
      slots,
      global: {
        mode: settings.ad_global_mode || "default_brand",
        image_url: settings.ad_global_image || "/static/images/prosnobd-ad-banner.png",
        link_url: settings.ad_global_link || "/others/courses",
        script_html: settings.ad_global_script || "",
      },
    });
  }

  if (reqPath === "/api/admin/legal") {
    if (!requireAdminOnly(ctx, user)) return;
    const pages = conn.all("SELECT * FROM legal_pages ORDER BY slug");
    return ctx.sendJson(200, { pages });
  }

  if (reqPath === "/api/admin/notifications") {
    if (!requireAdminOnly(ctx, user)) return;
    const notifs = conn.all("SELECT * FROM notifications ORDER BY id DESC LIMIT 50");
    return ctx.sendJson(200, { notifications: notifs });
  }

  if (reqPath === "/api/admin/backups") {
    if (!requireAdminOnly(ctx, user)) return;
    const bks = conn.all("SELECT * FROM backups ORDER BY id DESC LIMIT 20");
    return ctx.sendJson(200, { backups: bks });
  }

  if (reqPath === "/api/admin/campus-slides") {
    if (!requireAdminOnly(ctx, user)) return;
    const ovRows = conn.all("SELECT * FROM campus_slides ORDER BY university_slug, slide_index");
    return ctx.sendJson(200, { overrides: ovRows, universities: ADMISSION_UNIVERSITIES });
  }

  if (reqPath === "/api/admin/supabase-status") {
    if (!requireAdminOnly(ctx, user)) return;
    const st = await checkSupabaseConnection();
    return ctx.sendJson(200, st);
  }

  if (reqPath === "/api/admin/inquiries") {
    if (!requireAdminOnly(ctx, user)) return;
    const rows = conn.all("SELECT * FROM contact_inquiries ORDER BY id DESC LIMIT 150");
    return ctx.sendJson(200, { inquiries: rows });
  }

  return ctx.sendJson(404, { error: "Admin GET route not found" });
}

async function handleAdminPost(ctx, conn, user, reqPath, body) {
  const now = nowUtcIso();

  // Main Admin ONLY: Add New Editor
  if (reqPath === "/api/admin/editors") {
    if (!requireAdminOnly(ctx, user)) return;
    const fullName = sanitizeText(body.full_name, 80);
    const email = normalizeEmail(body.email);
    const mobile = normalizeBdPhone(body.mobile);
    const password = String(body.password || "");
    if (fullName.length < 2 || fullName.length > 80) {
      return ctx.sendJson(400, { error: "Editor full name must be 2–80 characters." });
    }
    if (!email) return ctx.sendJson(400, { error: "A valid email address is required for an Editor." });
    if (!mobile) {
      return ctx.sendJson(400, { error: "A valid Bangladeshi mobile number (013–019) is required." });
    }
    if (password.length < 8) {
      return ctx.sendJson(400, { error: "Editor password must be at least 8 characters." });
    }
    const dup = conn.get("SELECT id FROM users WHERE LOWER(email) = ? OR mobile = ?", email, mobile);
    if (dup) return ctx.sendJson(409, { error: "An account with this email or mobile number already exists." });
    const res = conn.run(
      `INSERT INTO users (full_name, email, mobile, password_hash, role, district, academic_category, is_verified, is_active, created_at)
       VALUES (?, ?, ?, ?, 'editor', 'Bangladesh', 'Editorial', 1, 1, ?)`,
      fullName, email, mobile, hashPassword(password), now
    );
    return ctx.sendJson(201, {
      ok: true,
      editor_id: res.lastInsertRowid,
      message: `New Editor '${fullName}' added successfully!`,
    });
  }

  // Main Admin ONLY: Suspend / Reactivate Editor (NEVER touches Main Admin!)
  if (reqPath.startsWith("/api/admin/editors/") && reqPath.endsWith("/status")) {
    if (!requireAdminOnly(ctx, user)) return;
    const targetId = Number(reqPath.split("/")[4]);
    const active = body.is_active === undefined ? 1 : body.is_active ? 1 : 0;
    const target = conn.get("SELECT id, full_name, role FROM users WHERE id = ?", targetId);
    if (!target) return ctx.sendJson(404, { error: "Editor not found." });
    if (target.role === "admin") {
      return ctx.sendJson(403, { error: "Main Admin account is protected and cannot be modified or suspended." });
    }
    if (target.role !== "editor") return ctx.sendJson(400, { error: "Target account is not an Editor." });
    conn.run("UPDATE users SET is_active = ? WHERE id = ? AND role = 'editor'", active, targetId);
    if (!active) conn.run("UPDATE sessions SET is_active = 0 WHERE user_id = ?", targetId);
    return ctx.sendJson(200, {
      ok: true,
      message: `Editor '${target.full_name}' ${active ? "reactivated" : "suspended (sessions logged out)"}.`,
    });
  }

  // Upload/Create or Replace Document (PDF stored ONLY in data/protected_pdfs/)
  if (reqPath === "/api/admin/documents") {
    const docId = body.id;
    const title = sanitizeText(body.title, 160);
    const subtitle = sanitizeText(body.subtitle, 220);
    const catSlug = sanitizeText(body.category_slug || "bcs", 40).toLowerCase();
    const subCat = sanitizeText(body.sub_category, 120).toLowerCase();
    const subject = sanitizeText(body.subject, 120).toLowerCase();
    const paperSection = sanitizeText(body.paper_section, 40).toLowerCase();
    const board = sanitizeText(body.board || "All Boards", 50);
    const year = sanitizeText(body.year || "2026", 12);
    const institution = sanitizeText(body.institution || board || "prosnobd Editorial", 100);
    const rawPrice = Math.max(0, Number(body.price || 0));
    const isPaid = (body.is_paid !== undefined ? Boolean(body.is_paid) : true) || rawPrice > 0 ? 1 : 0;
    const price = isPaid ? rawPrice : 0;
    const isRot = body.is_daily_rotation_item ? 1 : 0;

    let pdfFilename = String(body.pdf_filename || "bcs-46-preli.pdf").trim();
    if (body.pdf_base64) {
      const rawB64 = String(body.pdf_base64).split(",").pop();
      let pdfBuf;
      try {
        pdfBuf = Buffer.from(rawB64, "base64");
      } catch (_) {
        return ctx.sendJson(400, { error: "Invalid PDF upload encoding." });
      }
      if (pdfBuf.length > 25 * 1024 * 1024) {
        return ctx.sendJson(400, { error: "PDF file exceeds the 25 MB upload limit." });
      }
      if (!pdfBuf.subarray(0, 5).equals(Buffer.from("%PDF-"))) {
        return ctx.sendJson(400, {
          error: "Security check failed: Uploaded file is not a valid PDF document (invalid PDF header/MIME).",
        });
      }
      fs.mkdirSync(PROTECTED_PDF_DIR, { recursive: true });
      pdfFilename = sanitizeFilename(body.pdf_upload_name || "document.pdf", [".pdf"]);
      fs.writeFileSync(path.join(PROTECTED_PDF_DIR, pdfFilename), pdfBuf);
      if (isSupabaseStorageConfigured()) {
        await uploadProtectedPdf(pdfFilename, pdfBuf);
      }
    }

    const defaultCardMap = {
      scholarship: subCat === "class-5" ? "/static/images/cards/sch-class5.png" : "/static/images/cards/sch-class8.png",
      "ssc-test-paper": "/static/images/cards/tp-ssc-sci.png",
      "hsc-test-paper": "/static/images/cards/tp-hsc-sci.png",
      "university-admission": "/static/images/cards/adm-du.png",
      "bank-job": "/static/images/cards/bank-bb.png",
      teacher: "/static/images/cards/teacher-primary.png",
    };
    let photocard = String(body.photocard_image || defaultCardMap[catSlug] || "/static/images/cards/bcs-46.png").trim();
    if (body.image_base64) {
      const rawB64 = String(body.image_base64).split(",").pop();
      let imgBuf;
      try {
        imgBuf = Buffer.from(rawB64, "base64");
      } catch (_) {
        return ctx.sendJson(400, { error: "Invalid image upload encoding." });
      }
      if (imgBuf.length > 5 * 1024 * 1024) {
        return ctx.sendJson(400, { error: "Photocard image exceeds the 5 MB limit." });
      }
      const isPng = imgBuf.length >= 8 && imgBuf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
      const isJpg = imgBuf.length >= 3 && imgBuf[0] === 0xff && imgBuf[1] === 0xd8 && imgBuf[2] === 0xff;
      const isWebp = imgBuf.length >= 12 && imgBuf.subarray(0, 4).toString("ascii") === "RIFF" && imgBuf.subarray(8, 12).toString("ascii") === "WEBP";
      if (!(isPng || isJpg || isWebp)) {
        return ctx.sendJson(400, {
          error: "Security check failed: Photocard must be a valid PNG, JPG, or WebP image.",
        });
      }
      fs.mkdirSync(UPLOAD_DIR, { recursive: true });
      const imgName = sanitizeFilename(body.image_upload_name || "photocard.png", [".png", ".jpg", ".jpeg", ".webp"]);
      fs.writeFileSync(path.join(UPLOAD_DIR, imgName), imgBuf);
      photocard = `/uploads/${imgName}`;
    }

    if (docId) {
      const existing = conn.get("SELECT slug FROM documents WHERE id = ?", Number(docId));
      if (!existing) return ctx.sendJson(404, { error: "Document not found." });
      conn.run(
        `UPDATE documents SET title=?, subtitle=?, category_slug=?, sub_category=?, subject=?, paper_section=?, board=?, year=?,
                institution=?, pdf_filename=?, photocard_image=?, is_paid=?, price=?, is_daily_rotation_item=?
         WHERE id=?`,
        title, subtitle, catSlug, subCat, subject, paperSection, board, year,
        institution, pdfFilename, photocard, isPaid, price, isRot, Number(docId)
      );
      const routed = buildDocumentDeepLink({
        slug: existing.slug,
        category_slug: catSlug,
        sub_category: subCat,
        subject,
        paper_section: paperSection,
        year,
      });
      return ctx.sendJson(200, { ok: true, routed_url: routed, message: `Protected PDF updated & routed to ${routed}` });
    } else {
      if (!title) return ctx.sendJson(400, { error: "Title is required." });
      const baseSlug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 45) || `doc-${Math.floor(Date.now() / 1000)}`;
      const slug = `${baseSlug}-${Math.floor(Date.now() / 1000) % 10000}`;
      conn.run(
        `INSERT INTO documents (slug, category_slug, sub_category, subject, paper_section, board, title, subtitle, year, institution,
                                pdf_filename, photocard_image, is_paid, price, is_daily_rotation_item, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        slug, catSlug, subCat, subject, paperSection, board, title, subtitle, year, institution,
        pdfFilename, photocard, isPaid, price, isRot, now
      );
      const routed = buildDocumentDeepLink({
        slug,
        category_slug: catSlug,
        sub_category: subCat,
        subject,
        paper_section: paperSection,
        year,
      });
      return ctx.sendJson(201, { ok: true, slug, routed_url: routed, message: `Published & routed to ${routed}` });
    }
  }

  // Pin / Unpin Daily Rotation Card
  if (reqPath === "/api/admin/rotation/pin") {
    const docId = Number(body.document_id || 0);
    const pin = body.pin === undefined ? 1 : body.pin ? 1 : 0;
    const doc = conn.get("SELECT category_slug, sub_category FROM documents WHERE id = ?", docId);
    if (!doc) return ctx.sendJson(404, { error: "Document not found" });
    conn.run(
      "UPDATE documents SET is_pinned = 0 WHERE category_slug = ? AND sub_category = ? AND is_daily_rotation_item = 1",
      doc.category_slug, doc.sub_category
    );
    if (pin) conn.run("UPDATE documents SET is_pinned = 1 WHERE id = ?", docId);
    return ctx.sendJson(200, {
      ok: true,
      message: pin ? "Daily rotation card pinned!" : "Returned to automatic 12:00 AM BST daily rotation.",
    });
  }

  // Manage Homepage 2x2 Daily Rotation Slots
  if (reqPath === "/api/admin/homepage-rotation") {
    const slotKey = sanitizeText(body.slot_key, 120);
    if (!slotKey) return ctx.sendJson(400, { error: "slot_key is required." });
    const itemKey = sanitizeText(body.item_key || "", 120);
    const pinnedItemKey = sanitizeText(body.pinned_item_key || "", 120);
    const customTitle = sanitizeText(body.custom_title || "", 160);
    let customImageUrl = String(body.custom_image_url || "").trim();
    if (body.image_base64) {
      customImageUrl = saveBase64Image(body.image_base64, body.image_upload_name || "home-photocard.png");
    }

    if (itemKey && (customTitle || customImageUrl)) {
      const ikey = `item:${slotKey}:${itemKey}`;
      conn.run(
        `INSERT INTO homepage_card_overrides (override_key, pinned_item_key, custom_title, custom_image_url, updated_at)
         VALUES (?, '', ?, ?, ?)
         ON CONFLICT(override_key) DO UPDATE SET
           custom_title=excluded.custom_title, custom_image_url=excluded.custom_image_url, updated_at=excluded.updated_at`,
        ikey, customTitle, customImageUrl, now
      );
      conn.run(
        `INSERT INTO homepage_card_overrides (override_key, pinned_item_key, custom_title, custom_image_url, updated_at)
         VALUES (?, ?, '', '', ?)
         ON CONFLICT(override_key) DO UPDATE SET
           pinned_item_key=excluded.pinned_item_key, updated_at=excluded.updated_at`,
        slotKey, pinnedItemKey, now
      );
    } else {
      conn.run(
        `INSERT INTO homepage_card_overrides (override_key, pinned_item_key, custom_title, custom_image_url, updated_at)
         VALUES (?, ?, ?, ?, ?)
         ON CONFLICT(override_key) DO UPDATE SET
           pinned_item_key=excluded.pinned_item_key,
           custom_title=excluded.custom_title,
           custom_image_url=excluded.custom_image_url,
           updated_at=excluded.updated_at`,
        slotKey, pinnedItemKey, customTitle, customImageUrl, now
      );
    }
    const msg = pinnedItemKey
      ? `Pinned '${pinnedItemKey}' to ${slotKey}!`
      : `Saved ${slotKey} (Auto 12:00 AM BST daily rotation active).`;
    return ctx.sendJson(200, { ok: true, custom_image_url: customImageUrl, message: msg });
  }

  // Create or Edit Homepage Student Success Story
  if (reqPath === "/api/admin/success-stories") {
    const sid = body.id;
    const studentName = sanitizeText(body.student_name, 90);
    const institution = sanitizeText(body.institution, 120);
    const achievementQuote = sanitizeText(body.achievement_quote || "", 360);
    const badge = sanitizeText(body.badge || "High Achiever", 50);
    const videoUrl = String(body.video_url || "").trim().slice(0, 300);
    const displayOrder = Number(body.display_order || 0);
    const isActive = body.is_active === undefined ? 1 : body.is_active ? 1 : 0;
    if (!studentName || !institution) {
      return ctx.sendJson(400, { error: "Student name and institution/achievement are required." });
    }
    let thumbUrl = String(body.thumbnail_url || "").trim();
    if (body.image_base64) {
      thumbUrl = saveBase64Image(body.image_base64, body.image_upload_name || "story-thumb.png");
    }

    if (sid) {
      const existing = conn.get("SELECT thumbnail_url FROM success_stories WHERE id = ?", Number(sid));
      if (!existing) return ctx.sendJson(404, { error: "Story not found." });
      const finalThumb = thumbUrl || existing.thumbnail_url || `/api/story-poster/${Number(sid)}`;
      conn.run(
        `UPDATE success_stories
         SET student_name=?, institution=?, achievement_quote=?, badge=?, thumbnail_url=?, video_url=?, display_order=?, is_active=?
         WHERE id=?`,
        studentName, institution, achievementQuote, badge, finalThumb, videoUrl, displayOrder, isActive, Number(sid)
      );
      return ctx.sendJson(200, { ok: true, message: `Updated story for '${studentName}'!` });
    } else {
      const res = conn.run(
        `INSERT INTO success_stories (student_name, institution, achievement_quote, badge, thumbnail_url, video_url, display_order, is_active, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        studentName, institution, achievementQuote, badge, thumbUrl, videoUrl, displayOrder, isActive, now
      );
      const newId = res.lastInsertRowid;
      if (!thumbUrl) {
        conn.run("UPDATE success_stories SET thumbnail_url = ? WHERE id = ?", `/api/story-poster/${newId}`, newId);
      }
      return ctx.sendJson(201, { ok: true, id: newId, message: `Added student success story for '${studentName}'!` });
    }
  }

  // Update any of the 10 Editable Courses
  if (reqPath === "/api/admin/courses") {
    const cid = body.id;
    if (!cid) return ctx.sendJson(400, { error: "Course ID is required." });
    const curRow = conn.get("SELECT * FROM courses WHERE id = ?", Number(cid));
    if (!curRow) return ctx.sendJson(404, { error: "Course not found." });

    const title = sanitizeText(body.title, 120) || curRow.title;
    const subtitle = sanitizeText(body.subtitle, 240);
    const badge = sanitizeText(body.badge || "Online Batch", 50);
    const instructor = sanitizeText(body.instructor || "prosnobd Instructor", 80);
    const instructorRole = sanitizeText(body.instructor_role || "Senior Instructor", 80);
    const instructorOrg = sanitizeText(body.instructor_org || "prosnobd Academy", 80);
    const price = Number(body.price || 0);
    const duration = sanitizeText(body.duration || "8 Weeks", 60);
    const description = sanitizeText(body.description || subtitle, 800);
    const featuresJson = Array.isArray(body.features)
      ? JSON.stringify(body.features.map((x) => sanitizeText(x, 120)).filter(Boolean))
      : null;

    let imgUrl = String(body.photocard_image || curRow.photocard_image).trim();
    if (body.image_base64) {
      imgUrl = saveBase64Image(body.image_base64, body.image_upload_name || "course-thumb.png");
    }

    conn.run(
      `UPDATE courses
       SET title=?, subtitle=?, badge=?, instructor=?, instructor_role=?, instructor_org=?,
           price=?, duration=?, description=?, photocard_image=?,
           features_json=COALESCE(?, features_json)
       WHERE id=?`,
      title, subtitle, badge, instructor, instructorRole, instructorOrg,
      price, duration, description, imgUrl, featuresJson, Number(cid)
    );
    return ctx.sendJson(200, { ok: true, message: `Updated course '${title}'!` });
  }

  // Post / Edit Private Course Video Lesson
  const mCvp = reqPath.match(/^\/api\/admin\/courses\/(\d+)\/videos$/);
  if (mCvp) {
    const cid = Number(mCvp[1]);
    const cRow = conn.get("SELECT id, slug, title, syllabus_json FROM courses WHERE id = ?", cid);
    if (!cRow) return ctx.sendJson(404, { error: "Course not found." });

    const lessonId = body.lesson_id;
    const lTitle = sanitizeText(body.title, 160);
    const lDur = sanitizeText(body.duration || "15 min", 40);
    const lDesc = sanitizeText(body.description || "", 400);
    let srcType = String(body.source_type || "embed").trim().toLowerCase();
    const isPreview = Boolean(body.is_preview);
    if (!lTitle) return ctx.sendJson(400, { error: "Video lesson title is required." });

    const syl = safeJsonParse(cRow.syllabus_json, []);
    const existingLesson = lessonId ? syl.find((m) => String(m.id) === String(lessonId)) : null;

    let videoFile = (existingLesson && existingLesson.video_file) || "";
    let videoUrl = String(body.video_url || "").trim().slice(0, 400);

    if (srcType === "upload") {
      if (body.video_base64) {
        const rawB64 = String(body.video_base64).split(",").pop();
        let vidBuf;
        try {
          vidBuf = Buffer.from(rawB64, "base64");
        } catch (_) {
          return ctx.sendJson(400, { error: "Invalid video upload encoding." });
        }
        if (vidBuf.length > 80 * 1024 * 1024) {
          return ctx.sendJson(400, { error: "Video file exceeds the 80 MB upload limit." });
        }
        const isMp4Mov = vidBuf.length >= 12 && vidBuf.subarray(4, 8).toString("ascii") === "ftyp";
        const isWebm = vidBuf.length >= 4 && vidBuf[0] === 0x1a && vidBuf[1] === 0x45 && vidBuf[2] === 0xdf && vidBuf[3] === 0xa3;
        if (!(isMp4Mov || isWebm)) {
          return ctx.sendJson(400, { error: "Security check failed: Upload a valid MP4, MOV, or WebM video file." });
        }
        fs.mkdirSync(PROTECTED_VIDEO_DIR, { recursive: true });
        videoFile = sanitizeFilename(body.video_upload_name || "lesson.mp4", [".mp4", ".webm", ".mov"]);
        fs.writeFileSync(path.join(PROTECTED_VIDEO_DIR, videoFile), vidBuf);
      } else if (!videoFile) {
        return ctx.sendJson(400, { error: "Please select an MP4, WebM, or MOV video file to upload." });
      }
      videoUrl = "";
    } else {
      srcType = "embed";
      if (!videoUrl) {
        return ctx.sendJson(400, {
          error: "Please provide a private video embed URL (YouTube / Vimeo / Google Drive / Stream).",
        });
      }
      videoUrl = normalizeVideoEmbedUrl(videoUrl);
    }

    let savedLesson;
    let statusCode;
    let msg;
    if (existingLesson) {
      Object.assign(existingLesson, {
        title: lTitle,
        duration: lDur,
        description: lDesc,
        source_type: srcType,
        video_url: videoUrl,
        video_file: videoFile,
        is_preview: isPreview,
      });
      savedLesson = existingLesson;
      statusCode = 200;
      msg = `Updated video lesson '${lTitle}'!`;
    } else {
      const nextId = syl.reduce((mx, m) => Math.max(mx, Number(m.id || 0)), 0) + 1;
      savedLesson = {
        id: nextId,
        title: lTitle,
        duration: lDur,
        description: lDesc,
        source_type: srcType,
        video_url: videoUrl,
        video_file: videoFile,
        video_key: `${cRow.slug}-vid-${nextId}`,
        is_preview: isPreview,
      };
      syl.push(savedLesson);
      statusCode = 201;
      msg = `Posted new course video lesson '${lTitle}'!`;
    }

    conn.run("UPDATE courses SET syllabus_json = ?, video_count = ? WHERE id = ?", JSON.stringify(syl), syl.length, cid);
    return ctx.sendJson(statusCode, { ok: true, lesson: savedLesson, syllabus: syl, message: msg });
  }

  // Main Admin ONLY: Manage 3-Column Mock Test Packages Table & Editable Modal Message
  if (reqPath === "/api/admin/mock-packages") {
    if (!requireAdminOnly(ctx, user)) return;
    if ("top_message" in body) {
      conn.run(
        "INSERT OR REPLACE INTO settings (key, value, updated_at) VALUES ('mock_modal_message', ?, ?)",
        sanitizeText(body.top_message, 400), now
      );
    }
    for (const pkg of body.packages || []) {
      const pid = pkg.id;
      const name = sanitizeText(pkg.name, 80);
      const cslug = sanitizeText(pkg.category_slug, 50).toLowerCase();
      const numT = Number(pkg.num_tests || 0);
      const price = Number(pkg.price || 0);
      const isAct = pkg.is_active === undefined ? 1 : pkg.is_active ? 1 : 0;
      if (pid) {
        conn.run(
          "UPDATE mock_packages SET name=?, num_tests=?, price=?, is_active=?, updated_at=? WHERE id=?",
          name, numT, price, isAct, now, Number(pid)
        );
      } else if (name && cslug) {
        conn.run(
          `INSERT OR REPLACE INTO mock_packages (category_slug, name, num_tests, price, is_active, display_order, updated_at)
           VALUES (?, ?, ?, ?, ?, 99, ?)`,
          cslug, name, numT, price, isAct, now
        );
      }
    }
    return ctx.sendJson(200, { ok: true, message: "Mock Test packages & modal message saved!" });
  }

  // Create, Edit, or Toggle Mock Test Publish State
  if (reqPath === "/api/admin/mock-tests") {
    const mtId = body.id;
    if (mtId && "toggle_publish" in body) {
      const val = body.toggle_publish ? 1 : 0;
      conn.run("UPDATE mock_tests SET is_published = ? WHERE id = ?", val, Number(mtId));
      return ctx.sendJson(200, { ok: true, message: "Mock test visibility updated." });
    }
    const title = sanitizeText(body.title, 160);
    const catSlug = sanitizeText(body.category_slug || "bcs", 40);
    const subtitle = sanitizeText(body.subtitle || "Timed 100% MCQ OMR Model Test", 180);
    const subjectPost = sanitizeText(body.subject_post || "General", 100);
    const examNo = sanitizeText(body.exam_no || "1", 30);
    const pageContext = sanitizeText(body.page_context || "", 140);
    const rules = computeDefaultExamRules(catSlug, subjectPost);

    const duration =
      body.duration_minutes !== undefined && body.duration_minutes !== null && body.duration_minutes !== ""
        ? Number(body.duration_minutes)
        : rules.duration_minutes;
    const mpq =
      body.marks_per_question !== undefined && body.marks_per_question !== null && body.marks_per_question !== ""
        ? Number(body.marks_per_question)
        : rules.marks_per_question;
    const neg =
      body.negative_marking !== undefined && body.negative_marking !== null && body.negative_marking !== ""
        ? Number(body.negative_marking)
        : rules.negative_marking;
    const passPct =
      body.pass_threshold_percent !== undefined && body.pass_threshold_percent !== null && body.pass_threshold_percent !== ""
        ? Number(body.pass_threshold_percent)
        : rules.pass_threshold_percent;
    const isPub = body.is_published ? 1 : 0;

    if (!title) return ctx.sendJson(400, { error: "Mock test title is required." });

    if (mtId) {
      conn.run(
        `UPDATE mock_tests
         SET title=?, category_slug=?, subtitle=?, subject_post=?, exam_no=?, page_context=?,
             duration_minutes=?, marks_per_question=?, negative_marking=?, pass_threshold_percent=?,
             exam_mode='100% MCQ', is_published=?
         WHERE id=?`,
        title, catSlug, subtitle, subjectPost, examNo, pageContext,
        duration, mpq, neg, passPct, isPub, Number(mtId)
      );
      return ctx.sendJson(200, { ok: true, message: "Mock test updated!" });
    }

    const qsList = body.questions || [
      {
        q: "বাংলাদেশের সংবিধানের কোন অনুচ্ছেদে আইনের দৃষ্টিতে সমতার কথা বলা হয়েছে?",
        opts: ["অনুচ্ছেদ ২৬", "অনুচ্ছেদ ২৭", "অনুচ্ছেদ ২৮", "অনুচ্ছেদ ৩১"],
        ans: 1,
        exp: "সংবিধানের ২৭ নং অনুচ্ছেদে আইনের দৃষ্টিতে সমতার নিশ্চয়তা দেওয়া হয়েছে।",
      },
      {
        q: "যদি x + 1/x = 5 হয়, তবে x² + 1/x² এর মান কত?",
        opts: ["21", "23", "25", "27"],
        ans: 1,
        exp: "(x + 1/x)² - 2 = 25 - 2 = 23।",
      },
      {
        q: "Choose the correct synonym of 'Ubiquitous':",
        opts: ["Rare", "Omnipresent", "Temporary", "Hidden"],
        ans: 1,
        exp: "Ubiquitous means present everywhere (Omnipresent).",
      },
      {
        q: "পদ্মা বহুমুখী সেতুর মূল সেতুর দৈর্ঘ্য কত কিলোমিটার?",
        opts: ["৫.৯৫ কি.মি.", "৬.১৫ কি.মি.", "৬.৪৫ কি.মি.", "৭.১০ কি.মি."],
        ans: 1,
        exp: "মূল সেতুর দৈর্ঘ্য ৬.১৫ কিলোমিটার।",
      },
    ];
    const totalMarks = Math.round(qsList.length * mpq * 100) / 100;
    const slug = `${catSlug}-mock-${Math.floor(Date.now() / 1000)}`;
    conn.run(
      `INSERT INTO mock_tests (
         slug, category_slug, title, subtitle, subject_post, exam_no, page_context,
         duration_minutes, total_marks, marks_per_question, negative_marking,
         pass_threshold_percent, exam_mode, test_type, is_published, is_free_demo, questions_json, created_at
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '100% MCQ', 'past_paper', ?, 0, ?, ?)`,
      slug, catSlug, title, subtitle, subjectPost, examNo, pageContext,
      duration, totalMarks, mpq, neg, passPct, isPub, JSON.stringify(qsList), now
    );
    return ctx.sendJson(201, { ok: true, slug, message: "New 100% MCQ Mock Test created!" });
  }

  // Device Change Request Approve / Reject (Admin Only)
  if (reqPath.startsWith("/api/admin/device-requests/") && reqPath.endsWith("/resolve")) {
    if (!requireAdminOnly(ctx, user)) return;
    const reqId = Number(reqPath.split("/")[4]);
    const action = body.action;
    const note = String(body.admin_note || "").trim();
    const reqRow = conn.get("SELECT * FROM device_change_requests WHERE id = ?", reqId);
    if (!reqRow || reqRow.status !== "pending") {
      return ctx.sendJson(404, { error: "Pending device request not found." });
    }
    const u = conn.get("SELECT * FROM users WHERE id = ?", reqRow.user_id);
    let msg;
    if (action === "approve") {
      conn.run("UPDATE sessions SET is_active = 0 WHERE user_id = ?", u.id);
      conn.run(
        `UPDATE users SET bound_device_fp = ?, bound_device_label = ?, device_changes_used = device_changes_used + 1
         WHERE id = ?`,
        reqRow.new_device_fp, reqRow.new_device_label, u.id
      );
      conn.run(
        "UPDATE device_change_requests SET status = 'approved', admin_note = ?, resolved_at = ? WHERE id = ?",
        note || "Approved by Admin", now, reqId
      );
      conn.run(
        `INSERT INTO device_switch_logs (user_id, old_device_fp, new_device_fp, approved_by, switched_at)
         VALUES (?, ?, ?, ?, ?)`,
        u.id, reqRow.old_device_fp, reqRow.new_device_fp, user.id, now
      );
      sendNotification(
        conn, u.id, "email+sms", `${u.email || ""} / ${u.mobile}`,
        "device_change_approved", "Device Change Approved — prosnobd",
        "Your device-change request has been APPROVED! Your previous device was logged out immediately and your new device is now authorized."
      );
      msg = "Approved! Old sessions logged out immediately and new device authorized.";
    } else {
      conn.run(
        "UPDATE device_change_requests SET status = 'rejected', admin_note = ?, resolved_at = ? WHERE id = ?",
        note || "Rejected by Admin", now, reqId
      );
      sendNotification(
        conn, u.id, "email+sms", `${u.email || ""} / ${u.mobile}`,
        "device_change_rejected", "Device Change Request Rejected — prosnobd",
        `Your device-change request was rejected. Note: ${note || "Please contact support@prosnobd.com."}`
      );
      msg = "Device-change request rejected and user notified.";
    }
    return ctx.sendJson(200, { ok: true, message: msg });
  }

  // Refund Request Approve / Reject (Admin Only — auto-reverses affiliate commission!)
  if (reqPath.startsWith("/api/admin/refunds/") && reqPath.endsWith("/resolve")) {
    if (!requireAdminOnly(ctx, user)) return;
    const refId = Number(reqPath.split("/")[4]);
    const action = body.action;
    const note = String(body.admin_note || "").trim();
    const rr = conn.get("SELECT * FROM refund_requests WHERE id = ?", refId);
    if (!rr || rr.status !== "pending") return ctx.sendJson(404, { error: "Pending refund request not found." });
    const pay = conn.get("SELECT * FROM payments WHERE id = ?", rr.payment_id);
    const u = conn.get("SELECT * FROM users WHERE id = ?", rr.user_id);

    let msg;
    if (action === "approve") {
      conn.run("UPDATE refund_requests SET status = 'approved', admin_note = ?, resolved_at = ? WHERE id = ?", note || "Approved", now, refId);
      conn.run("UPDATE payments SET status = 'refunded' WHERE id = ?", pay.id);
      conn.run("UPDATE subscriptions SET status = 'refunded' WHERE payment_id = ?", pay.id);
      if (pay.item_type === "course") {
        const c = conn.get("SELECT id FROM courses WHERE slug = ?", pay.item_key);
        if (c) conn.run("UPDATE course_enrollments SET status = 'refunded' WHERE user_id = ? AND course_id = ?", u.id, c.id);
      }
      conn.run("UPDATE affiliate_commissions SET status = 'reversed' WHERE payment_id = ?", pay.id);
      let resTxt;
      if (rr.preferred_resolution === "voucher") {
        conn.run("UPDATE users SET voucher_balance = voucher_balance + ? WHERE id = ?", pay.net_amount, u.id);
        resTxt = `Credited BDT ${Number(pay.net_amount).toFixed(2)} as a prosnobd Voucher.`;
      } else {
        resTxt = `Refund of BDT ${Number(pay.net_amount).toFixed(2)} to ${pay.gateway} will be completed within 7–14 working days.`;
      }
      sendNotification(conn, u.id, "email+sms", `${u.email || ""} / ${u.mobile}`, "refund_approved", `Refund Approved — ${pay.item_title}`, resTxt);
      msg = `Refund approved! Affiliate commission reversed automatically. ${resTxt}`;
    } else {
      conn.run("UPDATE refund_requests SET status = 'rejected', admin_note = ?, resolved_at = ? WHERE id = ?", note || "Does not meet policy", now, refId);
      conn.run("UPDATE subscriptions SET status = 'active' WHERE payment_id = ? AND status = 'paused_refund'", pay.id);
      if (pay.item_type === "course") {
        const c = conn.get("SELECT id FROM courses WHERE slug = ?", pay.item_key);
        if (c) {
          conn.run("UPDATE course_enrollments SET status = 'active' WHERE user_id = ? AND course_id = ? AND status = 'paused_refund'", u.id, c.id);
        }
      }
      sendNotification(
        conn, u.id, "email+sms", `${u.email || ""} / ${u.mobile}`,
        "refund_rejected", `Refund Decision — ${pay.item_title}`,
        `Your refund request was not approved (${note || "policy check"}). Your access has been restored.`
      );
      msg = "Refund rejected and user access restored.";
    }
    return ctx.sendJson(200, { ok: true, message: msg });
  }

  // Affiliate Approve / Reject / Suspend & Per-Affiliate Overrides (Admin Only)
  if (reqPath.startsWith("/api/admin/affiliates/") && reqPath.endsWith("/update")) {
    if (!requireAdminOnly(ctx, user)) return;
    const affId = Number(reqPath.split("/")[4]);
    const aff = conn.get("SELECT * FROM affiliates WHERE id = ?", affId);
    if (!aff) return ctx.sendJson(404, { error: "Affiliate not found" });

    const status = body.status || aff.status;
    const rateOv = body.commission_rate_override;
    const dtOv = body.buyer_discount_type_override || null;
    const dvOv = body.buyer_discount_value_override;
    const rateVal = rateOv !== undefined && rateOv !== null && String(rateOv).trim() !== "" ? Number(rateOv) : null;
    const dvVal = dvOv !== undefined && dvOv !== null && String(dvOv).trim() !== "" ? Number(dvOv) : null;
    const couponIn = body.coupon_code;
    const couponVal =
      typeof couponIn === "string" && couponIn.trim()
        ? couponIn.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 16)
        : aff.coupon_code;

    const approvedAt = status === "approved" && !aff.approved_at ? now : aff.approved_at;
    conn.run(
      `UPDATE affiliates SET status=?, coupon_code=?, commission_rate_override=?, buyer_discount_type_override=?,
              buyer_discount_value_override=?, approved_at=?
       WHERE id=?`,
      status, couponVal, rateVal, dtOv, dvVal, approvedAt, affId
    );
    if (status === "approved") {
      conn.run("UPDATE users SET role = 'affiliate' WHERE id = ? AND role = 'student'", aff.user_id);
    }
    sendNotification(
      conn, aff.user_id, "email+sms", `${aff.email || ""} / ${aff.mobile}`,
      `affiliate_${status}`, `Affiliate Status Updated: ${status.toUpperCase()}`,
      `Your prosnobd Affiliate status is now ${status.toUpperCase()}. Referral Code: ${aff.ref_code}.`
    );
    return ctx.sendJson(200, { ok: true, message: `Affiliate updated (${status}).` });
  }

  // Mark Affiliate Payout as Paid with TrxID (Admin Only)
  if (reqPath.startsWith("/api/admin/affiliate-payouts/") && reqPath.endsWith("/pay")) {
    if (!requireAdminOnly(ctx, user)) return;
    const pid = Number(reqPath.split("/")[4]);
    const trxId = String(body.trx_id || "").trim();
    if (!trxId) return ctx.sendJson(400, { error: "bKash/Nagad TrxID is required." });
    const po = conn.get("SELECT * FROM affiliate_payouts WHERE id = ?", pid);
    if (!po) return ctx.sendJson(404, { error: "Payout request not found." });
    const aff = conn.get("SELECT * FROM affiliates WHERE id = ?", po.affiliate_id);
    conn.run("UPDATE affiliate_payouts SET status='paid', trx_id=?, paid_at=? WHERE id=?", trxId, now, pid);
    sendNotification(
      conn, aff.user_id, "email+sms", `${aff.email || ""} / ${aff.mobile}`,
      "affiliate_payout_paid", `Affiliate Payout Sent — BDT ${Number(po.amount).toFixed(2)}`,
      `Your affiliate payout of BDT ${Number(po.amount).toFixed(2)} has been sent via ${po.payout_method} (${po.payout_mobile}). TrxID: ${trxId}.`
    );
    return ctx.sendJson(200, { ok: true, message: `Marked as Paid (TrxID: ${trxId}) and affiliate notified!` });
  }

  // Trigger 7-Day Subscription Expiry Reminders
  if (reqPath === "/api/admin/notifications/run-expiry") {
    if (!requireAdminOnly(ctx, user)) return;
    const cnt = runExpiryReminders(conn);
    return ctx.sendJson(200, {
      ok: true,
      reminders_sent: cnt,
      message: `Triggered ${cnt} subscription expiry reminder(s).`,
    });
  }

  // Trigger Instant Database Backup
  if (reqPath === "/api/admin/backups") {
    if (!requireAdminOnly(ctx, user)) return;
    const bk = createDatabaseBackup("manual", user.email || "admin", conn);
    return ctx.sendJson(201, { ok: true, backup: bk, message: `Database backup created: ${bk.filename}` });
  }

  // Upload / Replace Test Paper Subject Header Banner
  if (reqPath === "/api/admin/subject-banner") {
    if (!requireAdminOnly(ctx, user)) return;
    const bkey = sanitizeText(body.banner_key, 120);
    const title = sanitizeText(body.title || bkey, 120);
    let imgUrl = String(body.image_url || "").trim();
    if (body.image_base64) {
      imgUrl = saveBase64Image(body.image_base64, body.image_upload_name || "subject-banner.png");
    }
    if (!bkey || !imgUrl) return ctx.sendJson(400, { error: "Subject banner key and image are required." });
    conn.run(
      `INSERT INTO subject_banners (banner_key, title, image_url, updated_at)
       VALUES (?, ?, ?, ?)
       ON CONFLICT(banner_key) DO UPDATE SET title=excluded.title, image_url=excluded.image_url, updated_at=excluded.updated_at`,
      bkey, title, imgUrl, now
    );
    return ctx.sendJson(200, { ok: true, image_url: imgUrl, message: `Updated subject banner '${bkey}'!` });
  }

  // Upload / Replace Campus Carousel Slide Image & Caption
  if (reqPath === "/api/admin/campus-slides") {
    if (!requireAdminOnly(ctx, user)) return;
    const uniSlug = String(body.university_slug || "").trim();
    const slideIdx = Number(body.slide_index || 0);
    const uni = ADMISSION_UNIVERSITIES[uniSlug];
    if (!uni) return ctx.sendJson(400, { error: "Invalid university slug." });
    if (slideIdx < 0 || slideIdx >= uni.slides.length) {
      return ctx.sendJson(400, { error: "Invalid slide index." });
    }
    const defaultSl = uni.slides[slideIdx];
    const title = sanitizeText(body.title || defaultSl.title, 140);
    const caption = sanitizeText(body.caption || defaultSl.caption, 200);
    let imgUrl = String(body.image_url || defaultSl.image_url).trim();
    if (body.image_base64) {
      imgUrl = saveBase64Image(body.image_base64, body.image_upload_name || `${uniSlug}-slide-${slideIdx}.png`);
    }
    conn.run(
      `INSERT INTO campus_slides (university_slug, slide_index, title, caption, image_url, updated_at)
       VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT(university_slug, slide_index) DO UPDATE SET
         title=excluded.title, caption=excluded.caption, image_url=excluded.image_url, updated_at=excluded.updated_at`,
      uniSlug, slideIdx, title, caption, imgUrl, now
    );
    return ctx.sendJson(200, {
      ok: true,
      image_url: imgUrl,
      message: `Updated ${uni.short_name} Slide #${slideIdx + 1}!`,
    });
  }

  return ctx.sendJson(404, { error: "Admin POST route not found" });
}

function handleAdminPut(ctx, conn, user, reqPath, body) {
  const now = nowUtcIso();

  if (reqPath === "/api/admin/settings") {
    if (!requireAdminOnly(ctx, user)) return;
    for (const [k, v] of Object.entries(body.settings || {})) {
      conn.run("INSERT OR REPLACE INTO settings (key, value, updated_at) VALUES (?, ?, ?)", k, String(v), now);
    }
    for (const cat of body.categories || []) {
      const rawOv = cat.validity_days_override;
      const vOv = rawOv !== undefined && rawOv !== null && String(rawOv).trim() !== "" ? Number(rawOv) : null;
      conn.run(
        "UPDATE categories SET subscription_price=?, mock_test_price=?, validity_days_override=? WHERE slug=?",
        Number(cat.subscription_price), Number(cat.mock_test_price), vOv, cat.slug
      );
    }
    return ctx.sendJson(200, { ok: true, message: "Settings, pricing & validity rules saved!" });
  }

  if (reqPath === "/api/admin/ads") {
    if (!requireAdminOnly(ctx, user)) return;
    let imgUrl = body.image_url || "/static/images/prosnobd-ad-banner.png";
    if (body.image_base64) {
      imgUrl = saveBase64Image(body.image_base64, body.image_upload_name || "ad-banner.png");
    }
    if (body.apply_globally) {
      const mode = body.mode || "default_brand";
      const linkUrl = body.link_url || "/others/courses";
      const scriptHtml = body.script_html || "";
      conn.run(
        "UPDATE ad_slots SET mode=?, image_url=?, link_url=?, script_html=?, updated_at=?",
        mode, imgUrl, linkUrl, scriptHtml, now
      );
      for (const [k, v] of [
        ["ad_global_mode", mode],
        ["ad_global_image", imgUrl],
        ["ad_global_link", linkUrl],
        ["ad_global_script", scriptHtml],
      ]) {
        conn.run("INSERT OR REPLACE INTO settings (key, value, updated_at) VALUES (?, ?, ?)", k, String(v), now);
      }
      return ctx.sendJson(200, { ok: true, message: `Updated ALL ad slots globally to '${mode}'!` });
    } else {
      const slotId = body.slot_id;
      const enabled = body.is_enabled === undefined ? 1 : body.is_enabled ? 1 : 0;
      conn.run(
        `UPDATE ad_slots SET mode=?, image_url=?, link_url=?, script_html=?, is_enabled=?, updated_at=?
         WHERE slot_id=?`,
        body.mode || "default_brand", imgUrl, body.link_url || "/others/courses",
        body.script_html || "", enabled, now, slotId
      );
      return ctx.sendJson(200, { ok: true, message: `Updated ad slot '${slotId}'!` });
    }
  }

  if (reqPath.startsWith("/api/admin/legal/")) {
    if (!requireAdminOnly(ctx, user)) return;
    const slug = reqPath.slice("/api/admin/legal/".length).replace(/^\/+|\/+$/g, "");
    conn.run(
      "UPDATE legal_pages SET title=?, content_html=?, updated_at=? WHERE slug=?",
      body.title, body.content_html, now, slug
    );
    return ctx.sendJson(200, { ok: true, message: `Legal page '/${slug}' saved!` });
  }

  return ctx.sendJson(404, { error: "Admin PUT route not found" });
}

function handleAdminDelete(ctx, conn, user, reqPath) {
  if (reqPath.startsWith("/api/admin/documents/")) {
    const docId = Number(reqPath.split("/")[4]);
    const doc = conn.get("SELECT id, title FROM documents WHERE id = ?", docId);
    if (!doc) return ctx.sendJson(404, { error: "Document not found." });
    conn.run("DELETE FROM documents WHERE id = ?", docId);
    return ctx.sendJson(200, { ok: true, message: `Deleted '${doc.title}'.` });
  }

  if (reqPath.startsWith("/api/admin/mock-tests/")) {
    const mtId = Number(reqPath.split("/")[4]);
    const mt = conn.get("SELECT id, title FROM mock_tests WHERE id = ?", mtId);
    if (!mt) return ctx.sendJson(404, { error: "Mock test not found." });
    conn.run("DELETE FROM mock_attempts WHERE mock_test_id = ?", mtId);
    conn.run("DELETE FROM wrong_answers WHERE mock_test_id = ?", mtId);
    conn.run("DELETE FROM mock_tests WHERE id = ?", mtId);
    return ctx.sendJson(200, { ok: true, message: `Deleted mock test '${mt.title}'.` });
  }

  if (reqPath.startsWith("/api/admin/editors/")) {
    if (!requireAdminOnly(ctx, user)) return;
    const targetId = Number(reqPath.split("/")[4]);
    const target = conn.get("SELECT id, full_name, role FROM users WHERE id = ?", targetId);
    if (!target) return ctx.sendJson(404, { error: "Editor account not found." });
    if (target.role === "admin") {
      return ctx.sendJson(403, { error: "Main Admin account is protected and cannot be modified or removed." });
    }
    if (target.role !== "editor") return ctx.sendJson(400, { error: "Only Editor accounts can be removed here." });
    conn.run("UPDATE sessions SET is_active = 0 WHERE user_id = ?", targetId);
    conn.run("DELETE FROM users WHERE id = ? AND role = 'editor'", targetId);
    return ctx.sendJson(200, {
      ok: true,
      message: `Editor '${target.full_name}' removed and sessions terminated.`,
    });
  }

  if (reqPath.startsWith("/api/admin/mock-packages/")) {
    if (!requireAdminOnly(ctx, user)) return;
    const pkgId = Number(reqPath.split("/")[4]);
    const pkg = conn.get("SELECT id, name FROM mock_packages WHERE id = ?", pkgId);
    if (!pkg) return ctx.sendJson(404, { error: "Mock package not found." });
    conn.run("DELETE FROM mock_packages WHERE id = ?", pkgId);
    return ctx.sendJson(200, { ok: true, message: `Removed Mock Test Package '${pkg.name}'.` });
  }

  const mCv = reqPath.match(/^\/api\/admin\/courses\/(\d+)\/videos\/(\d+)$/);
  if (mCv) {
    const cid = Number(mCv[1]);
    const lid = Number(mCv[2]);
    const cRow = conn.get("SELECT id, title, syllabus_json FROM courses WHERE id = ?", cid);
    if (!cRow) return ctx.sendJson(404, { error: "Course not found." });
    const syl = safeJsonParse(cRow.syllabus_json, []);
    const newSyl = syl.filter((m) => Number(m.id || 0) !== lid);
    if (newSyl.length === syl.length) return ctx.sendJson(404, { error: "Video lesson not found." });
    conn.run("UPDATE courses SET syllabus_json = ?, video_count = ? WHERE id = ?", JSON.stringify(newSyl), newSyl.length, cid);
    return ctx.sendJson(200, { ok: true, syllabus: newSyl, message: "Course video lesson deleted." });
  }

  if (reqPath.startsWith("/api/admin/success-stories/")) {
    const sid = Number(reqPath.split("/")[4]);
    const stRow = conn.get("SELECT id, student_name FROM success_stories WHERE id = ?", sid);
    if (!stRow) return ctx.sendJson(404, { error: "Success story not found." });
    conn.run("DELETE FROM success_stories WHERE id = ?", sid);
    return ctx.sendJson(200, { ok: true, message: `Deleted story for '${stRow.student_name}'.` });
  }

  return ctx.sendJson(404, { error: "DELETE route not found" });
}

module.exports = {
  requireAdminOnly,
  handleAdminGet,
  handleAdminPost,
  handleAdminPut,
  handleAdminDelete,
};
