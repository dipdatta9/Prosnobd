"use strict";
/**
 * Public, Student, Auth, Protected Streaming (PDF & Video Range),
 * Mock Test OMR, Checkout, Refund, Affiliate, and Inquiry REST APIs for prosnobd (Node.js)
 */
const fs = require("node:fs");
const path = require("node:path");
const {
  ACADEMIC_TAXONOMY,
  DEFAULT_EXAM_YEARS,
  EDUCATION_BOARDS,
  PROTECTED_PDF_DIR,
  PROTECTED_VIDEO_DIR,
  SITE_NAME,
} = require("./config");
const { ADMISSION_MENU_TREE, ADMISSION_UNIVERSITIES } = require("./admission_config");
const {
  TEST_PAPER_LEVELS,
  TEST_PAPER_MENU_TREE,
  TEST_PAPER_QA_SECTIONS,
} = require("./test_paper_config");
const {
  GOVT_JOB_MENU_TREE,
  GOVT_JOB_PAGES,
  GOVT_JOB_UPLOAD_OPTIONS,
} = require("./govt_job_config");
const { computeDefaultExamRules } = require("./db");
const {
  RATE_LIMITER,
  detectAndNormalizeIdentifier,
  generateOtp,
  generateToken,
  hashPassword,
  normalizeBdPhone,
  normalizeEmail,
  nowBstParts,
  nowUtcIso,
  sanitizeText,
  signStreamToken,
  verifyPassword,
  verifyStreamToken,
} = require("./security");
const {
  buildDocumentDeepLink,
  calculateCheckoutQuote,
  completePaymentAndGrantAccess,
  evaluateRefundEligibility,
  formatValidityLabel,
  getEffectiveValidityDays,
  getHomepageData,
  getSettings,
  hasActiveSubscription,
  isDocumentPayable,
  logUserHistory,
  matureEligibleCommissions,
  sendNotification,
  sortDocumentsByLatestYear,
  syncExpiredSubscriptions,
  userCanAccessDocument,
  userHasCourseAccess,
} = require("./services");
const {
  downloadProtectedPdfBytes,
  isSupabaseStorageConfigured,
} = require("./supabase_storage");
const {
  syncAffiliateApplication,
  syncAffiliatePayoutInquiry,
  syncContactInquiry,
  syncDeviceChangeInquiry,
  syncEnrollmentOrder,
  syncRefundInquiry,
  syncStudentSignup,
} = require("./supabase_sync");
const {
  normalizeVideoEmbedUrl,
  renderCampusBannerSvg,
  renderGovtJobBannerSvg,
  renderHomeCardArtSvg,
  renderStoryPosterSvg,
  renderTestPaperBannerSvg,
  safeJsonParse,
} = require("./ssr_and_svg");
const { handleAdminGet, handleAdminPost } = require("./routes_admin");

function round2(n) {
  return Math.round(Number(n || 0) * 100) / 100;
}

function getQsFirst(qs, key, fallback = "") {
  return qs && qs[key] && qs[key].length ? String(qs[key][0]) : fallback;
}

async function handleApiGet(ctx, conn, user, reqPath, qs) {
  // 1. Bootstrap config & session
  if (reqPath === "/api/bootstrap") {
    const settings = getSettings(conn);
    const cats = conn.all("SELECT * FROM categories");
    const adRows = conn.all("SELECT * FROM ad_slots");
    const adsMap = {};
    for (const a of adRows) adsMap[a.slot_id] = a;
    const valDays = Number(settings.default_validity_days || 365) || 365;

    let userOut = user;
    if (userOut) {
      userOut = Object.assign({}, userOut);
      const aff = conn.get(
        "SELECT status, ref_code, coupon_code FROM affiliates WHERE user_id = ?",
        userOut.id
      );
      const [okDev, lockMsg] = ctx.checkDeviceLockForUser(conn, userOut, ctx.getDeviceFp());
      userOut.device_locked = !okDev;
      userOut.device_lock_message = lockMsg;
      userOut.affiliate = aff || null;
    }

    const refCookie = ctx.cookies.prosnobd_ref || "";
    return ctx.sendJson(200, {
      site: {
        name: SITE_NAME,
        domain: "www.prosnobd.com",
        currency: settings.currency || "BDT",
        currency_symbol: settings.currency_symbol || "৳",
        support_email: settings.support_email,
        helpline_number: settings.helpline_number,
        default_validity_days: valDays,
        default_validity_label: formatValidityLabel(valDays),
        affiliate_commission_rate: Number(settings.affiliate_commission_rate || 15),
        affiliate_min_payout: Number(settings.affiliate_min_payout || 500),
        affiliate_cookie_days: Number(settings.affiliate_cookie_days || 30),
        affiliate_hold_days: Number(settings.affiliate_hold_days || 8),
        ad_global: {
          mode: settings.ad_global_mode || "default_brand",
          image_url: settings.ad_global_image || "/static/images/prosnobd-ad-banner.png",
          link_url: settings.ad_global_link || "/others/courses",
          script_html: settings.ad_global_script || "",
        },
      },
      categories: cats,
      taxonomy: ACADEMIC_TAXONOMY,
      boards: EDUCATION_BOARDS,
      admission_menu: ADMISSION_MENU_TREE,
      admission_universities: ADMISSION_UNIVERSITIES,
      test_paper_menu: TEST_PAPER_MENU_TREE,
      test_paper_levels: TEST_PAPER_LEVELS,
      test_paper_qa_sections: TEST_PAPER_QA_SECTIONS,
      govt_job_menu: GOVT_JOB_MENU_TREE,
      govt_job_upload_options: GOVT_JOB_UPLOAD_OPTIONS,
      ad_slots: adsMap,
      user: userOut,
      referral_cookie: refCookie,
    });
  }

  // 2. Homepage 2x2 grids + BST Daily Rotation
  if (reqPath === "/api/homepage") {
    const rawOff = parseInt(getQsFirst(qs, "day_offset", "0"), 10);
    const dOff = Number.isNaN(rawOff) ? 0 : rawOff;
    return ctx.sendJson(200, getHomepageData(conn, dOff));
  }

  // 2B. Dynamic Subject/Section Photocard SVG
  if (reqPath.startsWith("/api/home-card-art/")) {
    const parts = reqPath.slice("/api/home-card-art/".length).split("/").filter(Boolean);
    if (parts.length >= 2) {
      const svg = renderHomeCardArtSvg(parts[0], parts[1]);
      return ctx.sendBytes(200, svg, "image/svg+xml; charset=utf-8", {
        "Cache-Control": "public, max-age=3600",
      });
    }
    return ctx.sendBytes(404, "Not found", "text/plain");
  }

  // 2C. Dynamic 9:16 Student Success Story Portrait SVG
  if (reqPath.startsWith("/api/story-poster/")) {
    const sid = parseInt(reqPath.slice("/api/story-poster/".length).replace(/^\/+|\/+$/g, ""), 10);
    if (Number.isNaN(sid)) return ctx.sendBytes(404, "Not found", "text/plain");
    const svg = renderStoryPosterSvg(conn, sid);
    if (!svg) return ctx.sendBytes(404, "Story not found", "text/plain");
    return ctx.sendBytes(200, svg, "image/svg+xml; charset=utf-8", {
      "Cache-Control": "public, max-age=3600",
    });
  }

  // 3. Fast Global Search
  if (reqPath === "/api/search") {
    const q = getQsFirst(qs, "q", "").trim();
    if (!q) return ctx.sendJson(200, { results: [] });
    const like = `%${q}%`;
    const results = [];

    const docs = conn.all(
      `SELECT id, slug, category_slug, sub_category, subject, paper_section, title, subtitle, year, institution, photocard_image, is_paid
       FROM documents
       WHERE title LIKE ? OR subtitle LIKE ? OR year LIKE ? OR institution LIKE ? OR category_slug LIKE ?
       ORDER BY CAST(year AS INTEGER) DESC, year DESC, id DESC
       LIMIT 24`,
      like, like, like, like, like
    );
    for (const dd of sortDocumentsByLatestYear(docs).slice(0, 12)) {
      results.push({
        type: "Question / PDF",
        title: dd.title,
        subtitle: `${dd.institution} • ${dd.year}`,
        url: buildDocumentDeepLink(dd),
        image: dd.photocard_image,
        badge: !dd.is_paid ? "FREE" : "PRO PDF",
      });
    }

    const courses = conn.all(
      `SELECT slug, title, subtitle, price, photocard_image FROM courses
       WHERE title LIKE ? OR subtitle LIKE ? OR description LIKE ? LIMIT 6`,
      like, like, like
    );
    for (const c of courses) {
      results.push({
        type: "Course",
        title: c.title,
        subtitle: c.subtitle,
        url: `/others/courses/${c.slug}`,
        image: c.photocard_image,
        badge: `৳${Math.trunc(Number(c.price || 0))}`,
      });
    }

    const cats = conn.all(
      `SELECT slug, name, bn_name, group_key, hero_image FROM categories
       WHERE name LIKE ? OR bn_name LIKE ? OR description LIKE ? LIMIT 6`,
      like, like, like
    );
    const urlMap = {
      scholarship: "/scholarship",
      "ssc-test-paper": "/test-papers/ssc",
      "hsc-test-paper": "/test-papers/hsc",
      "university-admission": "/university-admission",
    };
    for (const c of cats) {
      results.push({
        type: "Category",
        title: `${c.name} (${c.bn_name})`,
        subtitle: "Question Bank & Mock Tests",
        url: urlMap[c.slug] || `/govt-job/${c.slug}`,
        image: c.hero_image,
        badge: "CATEGORY",
      });
    }

    const mocks = conn.all(
      `SELECT slug, category_slug, title, subtitle FROM mock_tests
       WHERE is_published = 1 AND (title LIKE ? OR subtitle LIKE ? OR category_slug LIKE ?) LIMIT 6`,
      like, like, like
    );
    for (const m of mocks) {
      results.push({
        type: "Mock Test",
        title: m.title,
        subtitle: m.subtitle,
        url: `/others/mock-test?category=${m.category_slug}`,
        image: "/static/images/cards/bcs-46.png",
        badge: "OMR TEST",
      });
    }

    return ctx.sendJson(200, { query: q, results });
  }

  // 4. Category Page Data
  if (reqPath.startsWith("/api/category/")) {
    const catSlug = reqPath.slice("/api/category/".length).replace(/^\/+|\/+$/g, "");
    const subFilter = getQsFirst(qs, "sub", "").trim().toLowerCase();
    const cat = conn.get("SELECT * FROM categories WHERE slug = ?", catSlug);
    if (!cat) return ctx.sendJson(404, { error: "Category not found" });

    let docs = subFilter
      ? conn.all(
          `SELECT id, slug, category_slug, sub_category, title, subtitle, year, institution,
                  photocard_image, is_paid, price, preview_questions_json, is_pinned
           FROM documents WHERE category_slug = ? AND LOWER(sub_category) = ?
           ORDER BY CAST(year AS INTEGER) DESC, year DESC, id DESC`,
          catSlug, subFilter
        )
      : conn.all(
          `SELECT id, slug, category_slug, sub_category, title, subtitle, year, institution,
                  photocard_image, is_paid, price, preview_questions_json, is_pinned
           FROM documents WHERE category_slug = ?
           ORDER BY CAST(year AS INTEGER) DESC, year DESC, id DESC`,
          catSlug
        );
    docs = sortDocumentsByLatestYear(docs);
    for (const d of docs) {
      d.can_view = userCanAccessDocument(conn, user, d);
      d.preview_questions = safeJsonParse(d.preview_questions_json, []);
      delete d.preview_questions_json;
    }

    const valDays = getEffectiveValidityDays(conn, catSlug);
    const isStaff = Boolean(user && (user.role === "admin" || user.role === "editor"));
    const hasCatSub = Boolean(user && (isStaff || hasActiveSubscription(conn, user.id, "category_sub", catSlug)));
    const hasMockSub = Boolean(user && (isStaff || hasActiveSubscription(conn, user.id, "mock_package", catSlug)));

    cat.validity_days = valDays;
    cat.validity_label = formatValidityLabel(valDays);
    cat.has_category_subscription = hasCatSub;
    cat.has_mock_subscription = hasMockSub;
    cat.mock_discounted_price = hasCatSub ? round2(Number(cat.mock_test_price) * 0.7) : cat.mock_test_price;

    const mocks = conn.all(
      `SELECT id, slug, title, subtitle, duration_minutes, total_marks, negative_marking, is_free_demo
       FROM mock_tests WHERE category_slug = ? AND is_published = 1`,
      catSlug
    );
    return ctx.sendJson(200, { category: cat, sub_filter: subFilter, documents: docs, mock_tests: mocks });
  }

  // 4B. Dedicated Scholarship Class 5 / Class 8 Multi-Page API
  if (reqPath === "/api/scholarship/class-5" || reqPath === "/api/scholarship/class-8") {
    const clsSlug = reqPath.split("/").pop();
    const clsCfg = ACADEMIC_TAXONOMY.scholarship.classes[clsSlug];
    const cat = conn.get("SELECT * FROM categories WHERE slug = 'scholarship'");
    const valDays = getEffectiveValidityDays(conn, "scholarship");
    const isStaff = Boolean(user && (user.role === "admin" || user.role === "editor"));
    const hasSub = Boolean(user && (isStaff || hasActiveSubscription(conn, user.id, "category_sub", "scholarship")));
    const docs = sortDocumentsByLatestYear(
      conn.all(
        `SELECT id, slug, category_slug, sub_category, subject, board, title, subtitle, year, institution,
                photocard_image, is_paid, price
         FROM documents
         WHERE category_slug = 'scholarship' AND LOWER(sub_category) = ?
         ORDER BY CAST(year AS INTEGER) DESC, year DESC, id DESC`,
        clsSlug
      )
    );

    const bySubj = {};
    for (const s of clsCfg.subjects) bySubj[s.slug] = [];
    const unassigned = [];
    for (const d of docs) {
      d.can_view = userCanAccessDocument(conn, user, d);
      const skey = String(d.subject || "").trim().toLowerCase();
      if (bySubj[skey]) bySubj[skey].push(d);
      else unassigned.push(d);
    }

    const sections = clsCfg.subjects.map((s) => ({
      slug: s.slug,
      name: s.name,
      documents: bySubj[s.slug],
    }));

    return ctx.sendJson(200, {
      class_info: clsCfg,
      category: {
        slug: cat.slug,
        name: cat.name,
        subscription_price: cat.subscription_price,
        validity_label: formatValidityLabel(valDays),
        has_category_subscription: hasSub,
      },
      sections,
      unassigned,
    });
  }

  // 4C. Dedicated SSC & HSC Group + Year Multi-Page API
  if (reqPath.startsWith("/api/board-exam/")) {
    const parts = reqPath.slice("/api/board-exam/".length).split("/").filter(Boolean);
    if (parts.length < 2 || (parts[0] !== "ssc" && parts[0] !== "hsc")) {
      return ctx.sendJson(404, { error: "Exam level/group not found" });
    }
    const [level, grpSlug] = parts;
    const lvlCfg = ACADEMIC_TAXONOMY[level];
    if (!lvlCfg.groups[grpSlug]) return ctx.sendJson(404, { error: "Exam group not found" });
    const grpCfg = lvlCfg.groups[grpSlug];
    const catSlug = lvlCfg.category_slug;
    const cat = conn.get("SELECT * FROM categories WHERE slug = ?", catSlug);
    const valDays = getEffectiveValidityDays(conn, catSlug);
    const isStaff = Boolean(user && (user.role === "admin" || user.role === "editor"));
    const hasSub = Boolean(user && (isStaff || hasActiveSubscription(conn, user.id, "category_sub", catSlug)));

    const yrRows = conn.all(
      `SELECT DISTINCT year FROM documents
       WHERE category_slug = ? AND LOWER(sub_category) = ? AND COALESCE(paper_section, '') = '' AND year != ''`,
      catSlug, grpSlug
    );
    const yrSet = new Set(DEFAULT_EXAM_YEARS);
    for (const r of yrRows) {
      if (/^\d{4}$/.test(String(r.year))) yrSet.add(String(r.year));
    }
    const availableYears = Array.from(yrSet).sort();

    let reqYear = getQsFirst(qs, "year", availableYears[availableYears.length - 1]).trim();
    if (!availableYears.includes(reqYear)) reqYear = availableYears[availableYears.length - 1];
    const reqBoard = getQsFirst(qs, "board", "").trim();

    const docs = sortDocumentsByLatestYear(
      reqBoard && reqBoard !== "All Boards"
        ? conn.all(
            `SELECT id, slug, category_slug, sub_category, subject, board, title, subtitle, year, institution,
                    photocard_image, is_paid, price
             FROM documents
             WHERE category_slug = ? AND LOWER(sub_category) = ? AND COALESCE(paper_section, '') = '' AND year = ? AND (board = ? OR board = 'All Boards')
             ORDER BY CAST(year AS INTEGER) DESC, year DESC, id DESC`,
            catSlug, grpSlug, reqYear, reqBoard
          )
        : conn.all(
            `SELECT id, slug, category_slug, sub_category, subject, board, title, subtitle, year, institution,
                    photocard_image, is_paid, price
             FROM documents
             WHERE category_slug = ? AND LOWER(sub_category) = ? AND COALESCE(paper_section, '') = '' AND year = ?
             ORDER BY CAST(year AS INTEGER) DESC, year DESC, id DESC`,
            catSlug, grpSlug, reqYear
          )
    );

    const bySubj = {};
    for (const s of grpCfg.subjects) bySubj[s.slug] = [];
    for (const d of docs) {
      d.can_view = userCanAccessDocument(conn, user, d);
      const skey = String(d.subject || "").trim().toLowerCase();
      if (bySubj[skey]) bySubj[skey].push(d);
    }

    const sections = grpCfg.subjects.map((s) => ({
      slug: s.slug,
      name: s.name,
      documents: bySubj[s.slug],
    }));

    return ctx.sendJson(200, {
      level,
      level_label: lvlCfg.level,
      group: grpCfg,
      active_year: reqYear,
      available_years: availableYears,
      active_board: reqBoard || "All Boards",
      boards: EDUCATION_BOARDS,
      category: {
        slug: cat.slug,
        name: cat.name,
        subscription_price: cat.subscription_price,
        validity_label: formatValidityLabel(valDays),
        has_category_subscription: hasSub,
      },
      sections,
    });
  }

  // 4D. Dynamic SVG Campus Landmark Banner
  if (reqPath.startsWith("/api/campus-banner/")) {
    const parts = reqPath.slice("/api/campus-banner/".length).split("/").filter(Boolean);
    if (parts.length === 2 && ADMISSION_UNIVERSITIES[parts[0]]) {
      const idx = /^\d+$/.test(parts[1]) ? parseInt(parts[1], 10) : 0;
      const svg = renderCampusBannerSvg(parts[0], idx);
      if (svg) {
        return ctx.sendBytes(200, svg, "image/svg+xml; charset=utf-8", {
          "Cache-Control": "public, max-age=3600",
        });
      }
    }
    return ctx.sendBytes(404, "Banner not found", "text/plain");
  }

  // 4E. Dedicated Admission Test University Page API
  if (reqPath.startsWith("/api/admission/")) {
    const uniSlug = reqPath.slice("/api/admission/".length).replace(/^\/+|\/+$/g, "");
    const uni = ADMISSION_UNIVERSITIES[uniSlug];
    if (!uni) return ctx.sendJson(404, { error: "University admission page not found." });

    const cat = conn.get("SELECT * FROM categories WHERE slug = 'university-admission'");
    const valDays = getEffectiveValidityDays(conn, "university-admission");
    const isStaff = Boolean(user && (user.role === "admin" || user.role === "editor"));
    const hasSub = Boolean(
      user && (isStaff || hasActiveSubscription(conn, user.id, "category_sub", "university-admission"))
    );

    const ovRows = conn.all("SELECT * FROM campus_slides WHERE university_slug = ?", uniSlug);
    const ovMap = {};
    for (const r of ovRows) ovMap[r.slide_index] = r;
    const slides = uni.slides.map((sl) => {
      const ov = ovMap[sl.slide_index];
      return ov
        ? { slide_index: sl.slide_index, title: ov.title, caption: ov.caption, image_url: ov.image_url, is_custom: true }
        : { slide_index: sl.slide_index, title: sl.title, caption: sl.caption, image_url: sl.image_url, is_custom: false };
    });

    const reqYear = getQsFirst(qs, "year", "").trim();
    const docs = sortDocumentsByLatestYear(
      reqYear && reqYear !== "All"
        ? conn.all(
            `SELECT id, slug, category_slug, sub_category, subject, board, title, subtitle, year, institution,
                    photocard_image, is_paid, price
             FROM documents
             WHERE category_slug = 'university-admission' AND LOWER(sub_category) = ? AND year = ?
             ORDER BY CAST(year AS INTEGER) DESC, year DESC, id DESC`,
            uniSlug, reqYear
          )
        : conn.all(
            `SELECT id, slug, category_slug, sub_category, subject, board, title, subtitle, year, institution,
                    photocard_image, is_paid, price
             FROM documents
             WHERE category_slug = 'university-admission' AND LOWER(sub_category) = ?
             ORDER BY CAST(year AS INTEGER) DESC, year DESC, id DESC`,
            uniSlug
          )
    );

    const yrRows = conn.all(
      `SELECT DISTINCT year FROM documents
       WHERE category_slug = 'university-admission' AND LOWER(sub_category) = ? AND year != ''
       ORDER BY year DESC`,
      uniSlug
    );
    const yrSet = new Set(["2024", "2025", "2026"]);
    for (const r of yrRows) yrSet.add(String(r.year));
    const years = Array.from(yrSet).sort().reverse();

    const byUnit = {};
    for (const u of uni.units) byUnit[u.slug] = [];
    const singleUnitSlug = uni.units.length === 1 ? uni.units[0].slug : null;
    for (const d of docs) {
      d.can_view = userCanAccessDocument(conn, user, d);
      const ukey = String(d.subject || "").trim().toLowerCase();
      if (byUnit[ukey]) byUnit[ukey].push(d);
      else if (singleUnitSlug) byUnit[singleUnitSlug].push(d);
    }

    const unitSections = uni.units.map((u) => ({
      slug: u.slug,
      name: u.name,
      documents: byUnit[u.slug],
    }));

    return ctx.sendJson(200, {
      university: {
        slug: uni.slug,
        name: uni.name,
        short_name: uni.short_name,
        bn: uni.bn,
        group_slug: uni.group_slug,
        group_name: uni.group_name,
        route: uni.route,
      },
      slides,
      years,
      active_year: reqYear || "All",
      category: {
        slug: cat.slug,
        name: cat.name,
        subscription_price: cat.subscription_price,
        validity_label: formatValidityLabel(valDays),
        has_category_subscription: hasSub,
      },
      sections: unitSections,
    });
  }

  // 4F. Dynamic SVG Subject Banner for Test Paper Subject Pages
  if (reqPath.startsWith("/api/test-paper-banner/")) {
    const parts = reqPath.slice("/api/test-paper-banner/".length).split("/").filter(Boolean);
    if (parts.length === 3) {
      const svg = renderTestPaperBannerSvg(parts[0], parts[1], parts[2]);
      if (svg) {
        return ctx.sendBytes(200, svg, "image/svg+xml; charset=utf-8", {
          "Cache-Control": "public, max-age=3600",
        });
      }
    }
    return ctx.sendBytes(404, "Subject banner not found", "text/plain");
  }

  // 4G. Dedicated 3-Level Test Paper APIs
  if (reqPath.startsWith("/api/test-paper/")) {
    const parts = reqPath.slice("/api/test-paper/".length).split("/").filter(Boolean);
    if (!parts.length || !TEST_PAPER_LEVELS[parts[0]]) {
      return ctx.sendJson(404, { error: "Test Paper level not found." });
    }
    const lvlSlug = parts[0];
    const lvl = TEST_PAPER_LEVELS[lvlSlug];
    const catSlug = lvl.category_slug;
    const cat = conn.get("SELECT * FROM categories WHERE slug = ?", catSlug);
    const valDays = getEffectiveValidityDays(conn, catSlug);
    const isStaff = Boolean(user && (user.role === "admin" || user.role === "editor"));
    const hasSub = Boolean(user && (isStaff || hasActiveSubscription(conn, user.id, "category_sub", catSlug)));
    const catInfo = {
      slug: cat.slug,
      name: cat.name,
      subscription_price: cat.subscription_price,
      validity_label: formatValidityLabel(valDays),
      has_category_subscription: hasSub,
    };

    if (parts.length === 1) {
      const recentDocs = sortDocumentsByLatestYear(
        conn.all(
          `SELECT id, slug, category_slug, sub_category, subject, paper_section, board, title, subtitle, year, institution,
                  photocard_image, is_paid, price
           FROM documents
           WHERE category_slug = ? AND paper_section != ''
           ORDER BY CAST(year AS INTEGER) DESC, year DESC, id DESC`,
          catSlug
        )
      ).slice(0, 16);
      for (const d of recentDocs) d.can_view = userCanAccessDocument(conn, user, d);

      const groupsSummary = Object.entries(lvl.groups).map(([gSlug, grp]) => {
        const cnt = conn.get(
          "SELECT COUNT(*) AS c FROM documents WHERE category_slug = ? AND LOWER(sub_category) = ? AND paper_section != ''",
          catSlug, gSlug
        ).c;
        return {
          slug: gSlug,
          name: grp.name,
          bn: grp.bn,
          route: grp.route,
          subject_count: grp.subjects.length,
          paper_count: cnt,
          subjects_preview: grp.subjects.slice(0, 4).map((s) => s.name),
        };
      });
      return ctx.sendJson(200, {
        mode: "level_overview",
        level: {
          slug: lvlSlug,
          name: lvl.name,
          bn: lvl.bn,
          level_code: lvl.level_code,
          institution_label: lvl.institution_label,
        },
        groups: groupsSummary,
        recent_documents: recentDocs,
        category: catInfo,
      });
    }

    const grpSlug = parts[1];
    const grp = lvl.groups[grpSlug];
    if (!grp) return ctx.sendJson(404, { error: "Test Paper group not found." });

    if (parts.length === 2) {
      const docs = sortDocumentsByLatestYear(
        conn.all(
          `SELECT id, slug, category_slug, sub_category, subject, paper_section, board, title, subtitle, year, institution,
                  photocard_image, is_paid, price
           FROM documents
           WHERE category_slug = ? AND LOWER(sub_category) = ? AND paper_section != ''
           ORDER BY CAST(year AS INTEGER) DESC, year DESC, id DESC`,
          catSlug, grpSlug
        )
      ).slice(0, 20);
      for (const d of docs) d.can_view = userCanAccessDocument(conn, user, d);

      const subjList = grp.subjects.map((s) => {
        const cnt = conn.get(
          "SELECT COUNT(*) AS c FROM documents WHERE category_slug = ? AND LOWER(sub_category) = ? AND LOWER(subject) = ? AND paper_section != ''",
          catSlug, grpSlug, s.slug
        ).c;
        return {
          slug: s.slug,
          name: s.name,
          route: `/test-paper/${lvlSlug}/${grpSlug}/${s.slug}`,
          paper_count: cnt,
        };
      });
      return ctx.sendJson(200, {
        mode: "group_overview",
        level: { slug: lvlSlug, name: lvl.name, bn: lvl.bn, route: lvl.route },
        group: { slug: grpSlug, name: grp.name, bn: grp.bn, route: grp.route },
        subjects: subjList,
        recent_documents: docs,
        category: catInfo,
      });
    }

    const subjSlug = parts[2];
    const subj = grp.subjects.find((s) => s.slug === subjSlug);
    if (!subj) return ctx.sendJson(404, { error: "Test Paper subject not found." });

    const bannerKey = `${lvlSlug}/${grpSlug}/${subjSlug}`;
    const ovBanner = conn.get("SELECT title, image_url FROM subject_banners WHERE banner_key = ?", bannerKey);
    const bannerUrl = ovBanner ? ovBanner.image_url : `/api/test-paper-banner/${bannerKey}`;

    const docs = sortDocumentsByLatestYear(
      conn.all(
        `SELECT id, slug, category_slug, sub_category, subject, paper_section, board, title, subtitle, year, institution,
                photocard_image, is_paid, price
         FROM documents
         WHERE category_slug = ? AND LOWER(sub_category) = ? AND LOWER(subject) = ? AND paper_section != ''
         ORDER BY CAST(year AS INTEGER) DESC, year DESC, id DESC`,
        catSlug, grpSlug, subjSlug
      )
    );
    const bySec = {};
    for (const sec of TEST_PAPER_QA_SECTIONS) bySec[sec.slug] = [];
    for (const d of docs) {
      d.can_view = userCanAccessDocument(conn, user, d);
      const pk = String(d.paper_section || "").trim().toLowerCase();
      if (bySec[pk]) bySec[pk].push(d);
    }
    const qaSections = TEST_PAPER_QA_SECTIONS.map((sec) => ({
      slug: sec.slug,
      name: sec.name,
      documents: bySec[sec.slug],
    }));

    return ctx.sendJson(200, {
      mode: "subject_detail",
      level: { slug: lvlSlug, name: lvl.name, route: lvl.route },
      group: { slug: grpSlug, name: grp.name, route: grp.route },
      subject: { slug: subj.slug, name: subj.name, banner_key: bannerKey, banner_url: bannerUrl },
      qa_sections: qaSections,
      category: catInfo,
    });
  }

  // 4H. Dynamic SVG Header Banner for Govt. Job Dedicated Sub-Pages
  if (reqPath.startsWith("/api/govt-job-banner/")) {
    const pkey = reqPath.slice("/api/govt-job-banner/".length).replace(/^\/+|\/+$/g, "");
    const svg = renderGovtJobBannerSvg(pkey);
    if (svg) {
      return ctx.sendBytes(200, svg, "image/svg+xml; charset=utf-8", {
        "Cache-Control": "public, max-age=3600",
      });
    }
    return ctx.sendBytes(404, "Banner not found", "text/plain");
  }

  // 4I. Dedicated Govt. Job Multi-Level Page API
  if (reqPath.startsWith("/api/govt-job-page/")) {
    const pkey = reqPath.slice("/api/govt-job-page/".length).replace(/^\/+|\/+$/g, "");
    const pg = GOVT_JOB_PAGES[`/govt-job/${pkey}`];
    if (!pg) return ctx.sendJson(404, { error: "Govt. Job dedicated page not found." });

    const catSlug = pg.category_slug;
    const cat = conn.get("SELECT * FROM categories WHERE slug = ?", catSlug);
    const valDays = getEffectiveValidityDays(conn, catSlug);
    const isStaff = Boolean(user && (user.role === "admin" || user.role === "editor"));
    const hasSub = Boolean(user && (isStaff || hasActiveSubscription(conn, user.id, "category_sub", catSlug)));

    const ovBanner = conn.get("SELECT image_url FROM subject_banners WHERE banner_key = ?", pg.banner_key);
    const bannerUrl = ovBanner ? ovBanner.image_url : pg.banner_url;

    const docs = sortDocumentsByLatestYear(
      pg.subject === "all"
        ? conn.all(
            `SELECT id, slug, category_slug, sub_category, subject, board, title, subtitle, year, institution,
                    photocard_image, is_paid, price
             FROM documents
             WHERE category_slug = ? AND LOWER(sub_category) = ?
             ORDER BY CAST(year AS INTEGER) DESC, year DESC, id DESC`,
            catSlug, pg.sub_category.toLowerCase()
          )
        : conn.all(
            `SELECT id, slug, category_slug, sub_category, subject, board, title, subtitle, year, institution,
                    photocard_image, is_paid, price
             FROM documents
             WHERE category_slug = ? AND LOWER(sub_category) = ? AND LOWER(subject) = ?
             ORDER BY CAST(year AS INTEGER) DESC, year DESC, id DESC`,
            catSlug, pg.sub_category.toLowerCase(), pg.subject.toLowerCase()
          )
    );
    for (const d of docs) d.can_view = userCanAccessDocument(conn, user, d);

    return ctx.sendJson(200, {
      page: {
        route: pg.route,
        page_key: pg.page_key,
        title: pg.title,
        section_title: pg.section_title,
        breadcrumbs: pg.breadcrumbs,
        banner_key: pg.banner_key,
        banner_url: bannerUrl,
      },
      category: {
        slug: cat.slug,
        name: cat.name,
        subscription_price: cat.subscription_price,
        validity_label: formatValidityLabel(valDays),
        has_category_subscription: hasSub,
      },
      documents: docs,
    });
  }

  // 5. Courses
  if (reqPath === "/api/courses") {
    const courses = conn.all("SELECT * FROM courses ORDER BY display_order ASC, id ASC");
    for (const c of courses) {
      c.syllabus = safeJsonParse(c.syllabus_json, []);
      c.features = safeJsonParse(c.features_json, []);
      c.outcomes = safeJsonParse(c.outcomes_json, []);
      c.faqs = safeJsonParse(c.faqs_json, []);
      c.requirements = safeJsonParse(c.requirements_json, []);
      delete c.syllabus_json;
      delete c.features_json;
      delete c.outcomes_json;
      delete c.faqs_json;
      delete c.requirements_json;
      c.is_enrolled = userHasCourseAccess(conn, user, c.id, c.slug);
    }
    return ctx.sendJson(200, { courses });
  }

  if (reqPath.startsWith("/api/courses/")) {
    const slug = reqPath.slice("/api/courses/".length).replace(/^\/+|\/+$/g, "");
    const course = conn.get("SELECT * FROM courses WHERE slug = ?", slug);
    if (!course) return ctx.sendJson(404, { error: "Course not found" });
    course.syllabus = safeJsonParse(course.syllabus_json, []);
    course.features = safeJsonParse(course.features_json, []);
    course.outcomes = safeJsonParse(course.outcomes_json, []);
    course.faqs = safeJsonParse(course.faqs_json, []);
    course.requirements = safeJsonParse(course.requirements_json, []);
    delete course.syllabus_json;
    delete course.features_json;
    delete course.outcomes_json;
    delete course.faqs_json;
    delete course.requirements_json;
    course.is_enrolled = userHasCourseAccess(conn, user, course.id, course.slug);
    let completed = [];
    let cert = false;
    if (user) {
      const enr = conn.get(
        "SELECT completed_lessons_json, certificate_earned FROM course_enrollments WHERE user_id = ? AND course_id = ?",
        user.id, course.id
      );
      if (enr) {
        completed = safeJsonParse(enr.completed_lessons_json, []);
        cert = Boolean(enr.certificate_earned);
      }
    }
    course.completed_lessons = completed;
    course.certificate_earned = cert;
    course.validity_label = formatValidityLabel(getEffectiveValidityDays(conn, null));
    return ctx.sendJson(200, { course });
  }

  // 6. Protected PDF Streaming & Canvas Fallback (Live Re-Verification!)
  if (reqPath.startsWith("/api/pdf/stream/") || reqPath.startsWith("/api/pdf/fallback-pages/")) {
    const isFallback = reqPath.startsWith("/api/pdf/fallback-pages/");
    const prefix = isFallback ? "/api/pdf/fallback-pages/" : "/api/pdf/stream/";
    const tokStr = reqPath.slice(prefix.length).replace(/^\/+|\/+$/g, "");
    const payload = verifyStreamToken(tokStr);
    if (!payload || payload.kind !== "pdf") {
      return ctx.sendJson(403, { error: "Invalid or expired PDF stream token." });
    }

    const docId = payload.doc_id;
    const cSlug = payload.course_slug || "";
    const docRow = docId ? conn.get("SELECT * FROM documents WHERE id = ?", docId) : null;
    const mustBeSubscribed = Boolean(payload.is_paid || cSlug || (docRow && isDocumentPayable(docRow)));

    if (mustBeSubscribed || Number(payload.uid || 0) > 0) {
      const uid = Number(payload.uid || 0);
      const sess = uid > 0 ? conn.get("SELECT is_active FROM sessions WHERE token = ? AND user_id = ?", payload.sid, uid) : null;
      if (mustBeSubscribed && (uid <= 0 || !sess || !sess.is_active)) {
        return ctx.sendJson(403, { error: "Active subscriber session required to stream this payable PDF." });
      }
      if (uid > 0 && (!sess || !sess.is_active)) {
        return ctx.sendJson(403, { error: "Session terminated (device switch or logout)." });
      }
      if (mustBeSubscribed) {
        const tokUser = conn.get("SELECT id, role, is_active FROM users WHERE id = ?", uid);
        if (!tokUser || (tokUser.is_active !== undefined && !tokUser.is_active)) {
          return ctx.sendJson(403, { error: "Account inactive." });
        }
        if (cSlug) {
          const cRow = conn.get("SELECT id, slug FROM courses WHERE slug = ?", cSlug);
          if (!cRow || !userHasCourseAccess(conn, tokUser, cRow.id, cRow.slug)) {
            return ctx.sendJson(403, { error: "Active course enrollment required to view this PDF." });
          }
        } else if (docRow && !userCanAccessDocument(conn, tokUser, docRow)) {
          return ctx.sendJson(403, { error: "Active subscription required to stream this payable PDF." });
        }
      }
    }

    if (!isFallback) {
      const pdfFile = path.basename(String(payload.file || ""));
      const fullP = path.join(PROTECTED_PDF_DIR, pdfFile);
      let pdfBytes = null;
      if (pdfFile && fs.existsSync(fullP) && fs.statSync(fullP).isFile()) {
        pdfBytes = fs.readFileSync(fullP);
      } else if (isSupabaseStorageConfigured()) {
        pdfBytes = await downloadProtectedPdfBytes(pdfFile);
      }
      if (!pdfBytes) return ctx.sendJson(404, { error: "Protected PDF file not found." });
      return ctx.sendBytes(200, pdfBytes, "application/pdf", {
        "Content-Disposition": "inline",
        "Cache-Control": "no-store, no-cache, must-revalidate, private",
        Pragma: "no-cache",
        "X-Robots-Tag": "noindex, nofollow, noarchive",
      });
    }

    const docTitle = payload.title || "prosnobd Question Paper";
    const docCat = String(payload.cat || "prosnobd").toUpperCase();
    const previewQs = docRow ? safeJsonParse(docRow.preview_questions_json, []) : [];
    const pages = [
      {
        page: 1,
        header: `prosnobd Official View-Only Bank — ${docCat}`,
        title: docTitle,
        items: previewQs.concat([
          {
            q: "বাংলাদেশের জাতীয় সংসদে মোট আসন সংখ্যা কতটি?",
            options: ["৩০০টি", "৩৩০টি", "৩৫০টি", "৩৬০টি"],
            answer: "৩৫০টি (৩০০ নির্বাচিত + ৫০ সংরক্ষিত)",
          },
          {
            q: "Choose the correct spelling:",
            options: ["Accomodation", "Accommodation", "Acommodation", "Accommadation"],
            answer: "Accommodation",
          },
        ]),
      },
      {
        page: 2,
        header: `prosnobd Detailed Solutions & Shortcuts — ${docCat}`,
        title: `${docTitle} (Page 2)`,
        items: [
          {
            q: "পদ্মা সেতুর পিলার ও স্প্যান সংখ্যা যথাক্রমে কতটি?",
            options: ["৪০টি ও ৪০টি", "৪২টি ও ৪১টি", "৪৫টি ও ৪২টি", "৪১টি ও ৪০টি"],
            answer: "৪২টি পিলার ও ৪১টি স্প্যান",
          },
          {
            q: "If 2^(x+1) = 32, find the value of x:",
            options: ["3", "4", "5", "6"],
            answer: "4 (since 2^5 = 32 => x+1 = 5)",
          },
          {
            q: "কম্পিউটারে CPU এর পূর্ণরূপ কী?",
            options: ["Central Processing Unit", "Central Program Utility", "Control Processing Unit", "Core Processor Unit"],
            answer: "Central Processing Unit",
          },
        ],
      },
    ];
    return ctx.sendJson(200, { pages });
  }

  // 6B. Protected Private Course Video Streaming (HTTP Range 206 Seeking)
  if (reqPath.startsWith("/api/video/stream/")) {
    const vtok = reqPath.slice("/api/video/stream/".length).replace(/^\/+|\/+$/g, "");
    const payload = verifyStreamToken(vtok);
    if (!payload || payload.kind !== "video") {
      return ctx.sendJson(403, { error: "Invalid or expired private video stream token." });
    }
    if (!payload.is_preview && Number(payload.uid || 0) > 0) {
      const sess = conn.get("SELECT is_active FROM sessions WHERE token = ?", payload.sid);
      if (!sess || !sess.is_active) {
        return ctx.sendJson(403, { error: "Session terminated (device switch or logout)." });
      }
    }
    const vidFile = path.basename(String(payload.file || ""));
    const fullP = path.join(PROTECTED_VIDEO_DIR, vidFile);
    if (!vidFile || !fs.existsSync(fullP) || !fs.statSync(fullP).isFile()) {
      return ctx.sendJson(404, { error: "Protected video file not found." });
    }
    const fileSize = fs.statSync(fullP).size;
    const low = vidFile.toLowerCase();
    const ctype = low.endsWith(".webm") ? "video/webm" : low.endsWith(".mov") ? "video/quicktime" : "video/mp4";
    const rngHdr = String(ctx.req.headers.range || "");
    if (rngHdr.startsWith("bytes=")) {
      const rng = rngHdr.slice(6).split(",")[0].trim();
      const [p0 = "", p1 = ""] = rng.split("-", 2);
      const start = /^\d+$/.test(p0) ? parseInt(p0, 10) : 0;
      const end = Math.min(/^\d+$/.test(p1) ? parseInt(p1, 10) : fileSize - 1, fileSize - 1);
      if (start > end || start >= fileSize) {
        ctx.res.writeHead(416, { "Content-Range": `bytes */${fileSize}` });
        ctx.res.end();
        return;
      }
      const chunkLen = end - start + 1;
      const chunk = Buffer.alloc(chunkLen);
      const fd = fs.openSync(fullP, "r");
      try {
        fs.readSync(fd, chunk, 0, chunkLen, start);
      } finally {
        fs.closeSync(fd);
      }
      return ctx.sendBytes(206, chunk, ctype, {
        "Content-Range": `bytes ${start}-${end}/${fileSize}`,
        "Accept-Ranges": "bytes",
        "Content-Disposition": "inline",
        "Cache-Control": "no-store, no-cache, must-revalidate, private",
        "X-Robots-Tag": "noindex, nofollow, noarchive",
      });
    }
    const data = fs.readFileSync(fullP);
    return ctx.sendBytes(200, data, ctype, {
      "Accept-Ranges": "bytes",
      "Content-Disposition": "inline",
      "Cache-Control": "no-store, no-cache, must-revalidate, private",
      "X-Robots-Tag": "noindex, nofollow, noarchive",
    });
  }

  // 7A. Mock Test Packages 3-Column Modal Data
  if (reqPath === "/api/mock-packages") {
    const settings = getSettings(conn);
    const pkgs = conn.all("SELECT * FROM mock_packages WHERE is_active = 1 ORDER BY display_order ASC, id ASC");
    const isStaff = Boolean(user && (user.role === "admin" || user.role === "editor"));
    for (const p of pkgs) {
      const hasReg = Boolean(user && (isStaff || hasActiveSubscription(conn, user.id, "category_sub", p.category_slug)));
      const hasMk = Boolean(user && (isStaff || hasActiveSubscription(conn, user.id, "mock_package", p.category_slug)));
      p.has_regular_subscription = hasReg;
      p.has_mock_subscription = hasMk;
      p.discounted_price = hasReg ? round2(Number(p.price) * 0.7) : Number(p.price);
    }
    return ctx.sendJson(200, {
      top_message:
        settings.mock_modal_message ||
        "Choose a Mock Test Package to start practicing. Existing subscribers of the same category automatically receive a 30% discount!",
      packages: pkgs,
    });
  }

  // 7B. Post-Payment Multi-Option Mock Test Search
  if (reqPath === "/api/mock-test/search") {
    const catSlug = getQsFirst(qs, "category", "bcs").trim();
    const subjPost = getQsFirst(qs, "subject_post", "").trim();
    const examNo = getQsFirst(qs, "exam_no", "").trim();
    const isStaff = Boolean(user && (user.role === "admin" || user.role === "editor"));

    if (!user) return ctx.sendJson(401, { error: "Please sign up or log in to access the Mock Test Search Portal." });
    const [okDev, lockMsg] = ctx.checkDeviceLockForUser(conn, user, ctx.getDeviceFp());
    if (!okDev) return ctx.sendJson(423, { code: "DEVICE_LOCKED", error: lockMsg });

    const hasMk = isStaff || hasActiveSubscription(conn, user.id, "mock_package", catSlug);
    const hasReg = isStaff || hasActiveSubscription(conn, user.id, "category_sub", catSlug);
    const mp = conn.get("SELECT * FROM mock_packages WHERE category_slug = ?", catSlug);
    const pkgPrice = mp ? Number(mp.price) : 0;
    if (!hasMk) {
      return ctx.sendJson(402, {
        code: "MOCK_SUB_REQUIRED",
        category_slug: catSlug,
        package_name: mp ? mp.name : catSlug,
        base_price: pkgPrice,
        has_regular_subscription: hasReg,
        discounted_price: hasReg ? round2(pkgPrice * 0.7) : pkgPrice,
        error: `Active Mock Test subscription required for ${mp ? mp.name : catSlug}.`,
      });
    }

    const sugRows = conn.all(
      "SELECT DISTINCT subject_post FROM mock_tests WHERE category_slug = ? AND subject_post != ''",
      catSlug
    );
    const suggestions = Array.from(new Set(sugRows.map((r) => r.subject_post))).sort();

    let sql = `
      SELECT id, slug, category_slug, title, subtitle, subject_post, exam_no,
             duration_minutes, total_marks, marks_per_question, negative_marking,
             pass_threshold_percent, exam_mode, test_type, is_published
      FROM mock_tests WHERE category_slug = ?
    `;
    const params = [catSlug];
    if (subjPost) {
      sql += " AND (LOWER(subject_post) LIKE ? OR LOWER(title) LIKE ?)";
      params.push(`%${subjPost.toLowerCase()}%`, `%${subjPost.toLowerCase()}%`);
    }
    if (examNo) {
      sql += " AND (LOWER(exam_no) = ? OR LOWER(exam_no) LIKE ? OR LOWER(title) LIKE ?)";
      params.push(examNo.toLowerCase(), `%${examNo.toLowerCase()}%`, `%${examNo.toLowerCase()}%`);
    }
    sql += " ORDER BY id DESC";
    const matches = conn.all(sql, params);

    return ctx.sendJson(200, {
      category_slug: catSlug,
      package_name: mp ? mp.name : catSlug,
      suggestions,
      results: matches,
    });
  }

  // 7C. 20-Q Quick Quiz Generator
  if (reqPath === "/api/mock-tests/quick-quiz") {
    const catSlug = getQsFirst(qs, "category", "bcs").trim();
    if (!user) return ctx.sendJson(401, { error: "Please log in to start a 20-Q Quick Quiz." });
    const isStaff = user.role === "admin" || user.role === "editor";
    if (!isStaff && !hasActiveSubscription(conn, user.id, "mock_package", catSlug)) {
      return ctx.sendJson(402, {
        code: "MOCK_SUB_REQUIRED",
        category_slug: catSlug,
        error: "Active Mock Test subscription required for Quick Quiz.",
      });
    }
    let mt = conn.get("SELECT * FROM mock_tests WHERE category_slug = ? ORDER BY id ASC LIMIT 1", catSlug);
    if (!mt) mt = conn.get("SELECT * FROM mock_tests ORDER BY id ASC LIMIT 1");
    const rawQs = safeJsonParse(mt.questions_json, []);
    const rules = computeDefaultExamRules(catSlug, mt.subject_post || "");
    const safeQs = rawQs.slice(0, 20).map((q, i) => ({ index: i, q: q.q, opts: q.opts }));
    return ctx.sendJson(200, {
      mock_test: {
        id: mt.id,
        slug: mt.slug,
        category_slug: catSlug,
        title: `⚡ 20-Q Quick Quiz — ${catSlug.toUpperCase()} (12 Min Drill)`,
        subtitle: "Rapid 100% MCQ Practice Drill",
        duration_minutes: 12,
        total_marks: safeQs.length * rules.marks_per_question,
        marks_per_question: rules.marks_per_question,
        negative_marking: rules.negative_marking,
        pass_threshold_percent: rules.pass_threshold_percent,
        exam_mode: "100% MCQ",
        is_free_demo: false,
      },
      questions: safeQs,
    });
  }

  // 7D. STRICTLY RESTRICTED Staff-Only Bottom Mock Test Section API
  if (reqPath === "/api/staff/mock-tests") {
    if (!user || (user.role !== "admin" && user.role !== "editor")) {
      return ctx.sendJson(403, { error: "Access Denied: Restricted Admin/Editor Mock Test section." });
    }
    const catSlug = getQsFirst(qs, "category", "bcs").trim();
    const ctxKey = getQsFirst(qs, "context", "").trim();
    const subjHint = getQsFirst(qs, "subject_post", "").trim();
    const rows = ctxKey
      ? conn.all(
          `SELECT id, slug, category_slug, title, subtitle, subject_post, exam_no, page_context,
                  duration_minutes, total_marks, marks_per_question, negative_marking,
                  pass_threshold_percent, exam_mode, is_published
           FROM mock_tests
           WHERE category_slug = ? AND (page_context = ? OR page_context = '')
           ORDER BY CASE WHEN page_context = ? THEN 0 ELSE 1 END, id DESC
           LIMIT 20`,
          catSlug, ctxKey, ctxKey
        )
      : conn.all(
          `SELECT id, slug, category_slug, title, subtitle, subject_post, exam_no, page_context,
                  duration_minutes, total_marks, marks_per_question, negative_marking,
                  pass_threshold_percent, exam_mode, is_published
           FROM mock_tests WHERE category_slug = ? ORDER BY id DESC LIMIT 20`,
          catSlug
        );
    return ctx.sendJson(200, {
      role: user.role,
      category_slug: catSlug,
      context: ctxKey,
      default_rules: computeDefaultExamRules(catSlug, subjHint),
      tests: rows,
    });
  }

  // 7. Mock Test Portal & Engine
  if (reqPath === "/api/mock-tests") {
    let catSlug = getQsFirst(qs, "category", "bcs").trim();
    let cat = conn.get("SELECT * FROM categories WHERE slug = ?", catSlug);
    if (!cat) {
      cat = conn.get("SELECT * FROM categories WHERE slug = 'bcs'");
      catSlug = "bcs";
    }
    const isStaff = Boolean(user && (user.role === "admin" || user.role === "editor"));
    const tests = isStaff
      ? conn.all(
          `SELECT id, slug, category_slug, title, subtitle, duration_minutes, total_marks,
                  negative_marking, is_published, is_free_demo
           FROM mock_tests WHERE category_slug = ? ORDER BY is_published DESC, id ASC`,
          catSlug
        )
      : conn.all(
          `SELECT id, slug, category_slug, title, subtitle, duration_minutes, total_marks,
                  negative_marking, is_published, is_free_demo
           FROM mock_tests WHERE category_slug = ? AND is_published = 1 ORDER BY id ASC`,
          catSlug
        );

    const hasCatSub = Boolean(user && (isStaff || hasActiveSubscription(conn, user.id, "category_sub", catSlug)));
    const hasMockSub = Boolean(user && (isStaff || hasActiveSubscription(conn, user.id, "mock_package", catSlug)));

    let unlockedMockCats = [];
    if (user) {
      const rows = conn.all(
        `SELECT DISTINCT item_key FROM subscriptions
         WHERE user_id = ? AND item_type = 'mock_package' AND status = 'active' AND expires_at > ?`,
        user.id, nowUtcIso()
      );
      unlockedMockCats = rows.map((r) => r.item_key);
    }

    return ctx.sendJson(200, {
      category: cat,
      has_category_subscription: hasCatSub,
      has_mock_subscription: hasMockSub,
      subscriber_discount_percent: hasCatSub ? 30 : 0,
      discounted_mock_price: hasCatSub ? round2(Number(cat.mock_test_price) * 0.7) : cat.mock_test_price,
      unlocked_mock_categories: unlockedMockCats,
      tests,
    });
  }

  if (reqPath.startsWith("/api/mock-tests/") && reqPath.endsWith("/start")) {
    const slug = reqPath.slice("/api/mock-tests/".length, -"/start".length).replace(/^\/+|\/+$/g, "");
    const mt = conn.get("SELECT * FROM mock_tests WHERE slug = ?", slug);
    if (!mt) return ctx.sendJson(404, { error: "Mock test not found" });
    const isStaff = Boolean(user && (user.role === "admin" || user.role === "editor"));
    if (!mt.is_published && !isStaff) {
      return ctx.sendJson(403, {
        error: "Access denied: This unpublished Mock Test section is restricted to Admin/Editor roles.",
      });
    }
    if (!mt.is_free_demo) {
      if (!user) return ctx.sendJson(401, { error: "Please log in to take this Mock Test." });
      const [okDev, lockMsg] = ctx.checkDeviceLockForUser(conn, user, ctx.getDeviceFp());
      if (!okDev) return ctx.sendJson(423, { code: "DEVICE_LOCKED", error: lockMsg });
      if (!isStaff && !hasActiveSubscription(conn, user.id, "mock_package", mt.category_slug)) {
        return ctx.sendJson(402, {
          code: "MOCK_SUB_REQUIRED",
          category_slug: mt.category_slug,
          error: "Active Mock Test subscription required for this category.",
        });
      }
    }

    const rawQs = safeJsonParse(mt.questions_json, []);
    const safeQs = rawQs.map((q, i) => ({ index: i, q: q.q, opts: q.opts }));
    return ctx.sendJson(200, {
      mock_test: {
        id: mt.id,
        slug: mt.slug,
        category_slug: mt.category_slug,
        title: mt.title,
        subtitle: mt.subtitle,
        subject_post: mt.subject_post || "",
        exam_no: mt.exam_no || "1",
        duration_minutes: mt.duration_minutes,
        total_marks: mt.total_marks,
        marks_per_question: mt.marks_per_question || 1.0,
        negative_marking: mt.negative_marking,
        pass_threshold_percent: mt.pass_threshold_percent || 50.0,
        exam_mode: "100% MCQ",
        is_free_demo: Boolean(mt.is_free_demo),
      },
      questions: safeQs,
    });
  }

  if (reqPath.startsWith("/api/mock-tests/") && reqPath.endsWith("/leaderboard")) {
    const slug = reqPath.slice("/api/mock-tests/".length, -"/leaderboard".length).replace(/^\/+|\/+$/g, "");
    const mt = conn.get("SELECT id, title FROM mock_tests WHERE slug = ?", slug);
    if (!mt) return ctx.sendJson(404, { error: "Mock test not found" });
    const rows = conn.all(
      `SELECT u.full_name, u.district, a.score, a.total_marks, a.correct_count, a.wrong_count,
              a.time_taken_seconds, a.submitted_at
       FROM mock_attempts a JOIN users u ON u.id = a.user_id
       WHERE a.mock_test_id = ?
       ORDER BY a.score DESC, a.time_taken_seconds ASC
       LIMIT 25`,
      mt.id
    );
    rows.forEach((r, idx) => {
      r.rank = idx + 1;
    });
    return ctx.sendJson(200, { title: mt.title, leaderboard: rows });
  }

  // 8. Legal Pages
  if (reqPath.startsWith("/api/legal/")) {
    const slug = reqPath.slice("/api/legal/".length).replace(/^\/+|\/+$/g, "");
    const page = conn.get("SELECT * FROM legal_pages WHERE slug = ?", slug);
    if (!page) return ctx.sendJson(404, { error: "Legal page not found" });
    const settings = getSettings(conn);
    let htmlOut = String(page.content_html || "")
      .split("{{SUPPORT_EMAIL}}")
      .join(settings.support_email || "support@prosnobd.com")
      .split("{{HELPLINE_NUMBER}}")
      .join(settings.helpline_number || "+880 1700-000999");
    page.rendered_html = htmlOut;
    return ctx.sendJson(200, { page });
  }

  // 9. Student Dashboard
  if (reqPath === "/api/dashboard") {
    if (!user) return ctx.sendJson(401, { error: "Please log in to view your dashboard." });
    syncExpiredSubscriptions(conn);

    const subs = conn.all("SELECT * FROM subscriptions WHERE user_id = ? ORDER BY id DESC", user.id);
    const enrollments = conn.all(
      `SELECT e.*, c.slug, c.title, c.photocard_image, c.syllabus_json
       FROM course_enrollments e JOIN courses c ON c.id = e.course_id
       WHERE e.user_id = ? ORDER BY e.id DESC`,
      user.id
    );
    for (const e of enrollments) {
      const syl = safeJsonParse(e.syllabus_json, []);
      const done = safeJsonParse(e.completed_lessons_json, []);
      delete e.syllabus_json;
      delete e.completed_lessons_json;
      e.total_lessons = syl.length;
      e.completed_count = done.length;
      e.progress_percent = Math.trunc((done.length / Math.max(1, syl.length)) * 100);
    }

    const attempts = conn.all(
      `SELECT a.*, m.title AS mock_title, m.slug AS mock_slug
       FROM mock_attempts a JOIN mock_tests m ON m.id = a.mock_test_id
       WHERE a.user_id = ? ORDER BY a.id DESC`,
      user.id
    );
    for (const a of attempts) {
      const better = conn.get(
        `SELECT COUNT(*) AS c FROM mock_attempts
         WHERE mock_test_id = ? AND (score > ? OR (score = ? AND time_taken_seconds < ?))`,
        a.mock_test_id, a.score, a.score, a.time_taken_seconds
      ).c;
      a.merit_rank = better + 1;
    }

    const wrongs = conn.all(
      `SELECT w.*, m.title AS mock_title
       FROM wrong_answers w JOIN mock_tests m ON m.id = w.mock_test_id
       WHERE w.user_id = ? ORDER BY w.id DESC LIMIT 50`,
      user.id
    );
    for (const w of wrongs) {
      w.options = safeJsonParse(w.options_json, []);
      delete w.options_json;
    }

    const payments = conn.all(
      `SELECT p.*, (SELECT status FROM refund_requests r WHERE r.payment_id = p.id ORDER BY r.id DESC LIMIT 1) AS refund_status
       FROM payments p WHERE p.user_id = ? ORDER BY p.id DESC`,
      user.id
    );
    const devReqs = conn.all("SELECT * FROM device_change_requests WHERE user_id = ? ORDER BY id DESC", user.id);
    const notifs = conn.all("SELECT * FROM notifications WHERE user_id = ? ORDER BY id DESC LIMIT 20", user.id);
    const aff = conn.get("SELECT * FROM affiliates WHERE user_id = ?", user.id);

    return ctx.sendJson(200, {
      user,
      subscriptions: subs,
      enrollments,
      mock_attempts: attempts,
      wrong_answers: wrongs,
      payments,
      device_requests: devReqs,
      notifications: notifs,
      affiliate: aff,
    });
  }

  // 10. Affiliate Dashboard
  if (reqPath === "/api/affiliate/dashboard") {
    if (!user) return ctx.sendJson(401, { error: "Please log in first." });
    const aff = conn.get("SELECT * FROM affiliates WHERE user_id = ?", user.id);
    if (!aff) return ctx.sendJson(200, { status: "not_applied" });
    const settings = getSettings(conn);
    const comms = conn.all(
      `SELECT ac.*, p.item_title, p.trx_id
       FROM affiliate_commissions ac JOIN payments p ON p.id = ac.payment_id
       WHERE ac.affiliate_id = ? ORDER BY ac.id DESC`,
      aff.id
    );
    const payouts = conn.all("SELECT * FROM affiliate_payouts WHERE affiliate_id = ? ORDER BY id DESC", aff.id);

    const pendingBal = round2(comms.filter((c) => c.status === "pending").reduce((s, c) => s + Number(c.commission_amount), 0));
    const maturedTotal = round2(comms.filter((c) => c.status === "matured").reduce((s, c) => s + Number(c.commission_amount), 0));
    const paidOutOrReq = round2(payouts.filter((p) => p.status === "pending" || p.status === "paid").reduce((s, p) => s + Number(p.amount), 0));
    const availableMatured = Math.max(0, round2(maturedTotal - paidOutOrReq));
    const totalPaid = round2(payouts.filter((p) => p.status === "paid").reduce((s, p) => s + Number(p.amount), 0));
    const conversions = comms.filter((c) => c.status !== "reversed").length;

    const effRate = aff.commission_rate_override != null ? Number(aff.commission_rate_override) : Number(settings.affiliate_commission_rate || 15);
    const effDiscType = aff.buyer_discount_type_override || settings.affiliate_buyer_discount_type || "percent";
    const effDiscVal =
      aff.buyer_discount_value_override != null
        ? Number(aff.buyer_discount_value_override)
        : Number(settings.affiliate_buyer_discount_value || 10);

    return ctx.sendJson(200, {
      status: aff.status,
      affiliate: aff,
      stats: {
        clicks: aff.clicks,
        conversions,
        pending_balance: pendingBal,
        available_matured_balance: availableMatured,
        total_paid: totalPaid,
        min_payout: Number(settings.affiliate_min_payout || 500),
        commission_rate: effRate,
        buyer_discount_label: effDiscType === "percent" ? `${effDiscVal}% OFF` : `BDT ${effDiscVal} OFF`,
        cookie_days: Number(settings.affiliate_cookie_days || 30),
        hold_days: Number(settings.affiliate_hold_days || 8),
      },
      commissions: comms,
      payouts,
    });
  }

  // 10B. Public Affiliate Verification Portal
  if (reqPath === "/api/affiliate/verify") {
    const rawQ = getQsFirst(qs, "q", "").trim();
    if (!rawQ) return ctx.sendJson(400, { error: "Enter a Referral Code, Coupon Code, or Mobile Number." });
    const qUpper = rawQ.toUpperCase();
    const qPhone = normalizeBdPhone(rawQ) || rawQ;
    const row = conn.get(
      `SELECT payout_holder_name, ref_code, coupon_code, district, status, approved_at, channel_url
       FROM affiliates
       WHERE UPPER(ref_code) = ? OR UPPER(COALESCE(coupon_code,'')) = ? OR mobile = ?
       LIMIT 1`,
      qUpper, qUpper, qPhone
    );
    if (!row) {
      return ctx.sendJson(200, { found: false, message: "No Prosnobd affiliate matched this code or mobile number." });
    }
    return ctx.sendJson(200, {
      found: true,
      verified: row.status === "approved",
      affiliate: {
        name: row.payout_holder_name,
        ref_code: row.ref_code,
        coupon_code: row.coupon_code,
        district: row.district,
        status: row.status,
        approved_at: row.approved_at,
        channel_url: row.channel_url,
      },
    });
  }

  // 10C. Public Certificate Verification Portal
  if (reqPath === "/api/certificates/verify") {
    const rawQ = getQsFirst(qs, "q", "").trim();
    if (!rawQ) return ctx.sendJson(400, { error: "Enter a Certificate ID (e.g., PBD-CERT-1) or registered Mobile Number." });
    const m = rawQ.toUpperCase().match(/^PBD-CERT-(\d+)$/);
    const qPhone = normalizeBdPhone(rawQ) || rawQ;
    const rows = m
      ? conn.all(
          `SELECT e.id, e.student_name, e.enrolled_at, c.title AS course_title, c.instructor
           FROM course_enrollments e JOIN courses c ON c.id = e.course_id
           WHERE e.id = ? AND e.certificate_earned = 1`,
          Number(m[1])
        )
      : conn.all(
          `SELECT e.id, e.student_name, e.enrolled_at, c.title AS course_title, c.instructor
           FROM course_enrollments e JOIN courses c ON c.id = e.course_id
           WHERE e.student_mobile = ? AND e.certificate_earned = 1`,
          qPhone
        );
    if (!rows.length) {
      return ctx.sendJson(200, {
        found: false,
        message: "No verified Prosnobd Course Certificate found for this query.",
      });
    }
    const certs = rows.map((r) => ({
      certificate_id: `PBD-CERT-${r.id}`,
      student_name: r.student_name,
      course_title: r.course_title,
      instructor: r.instructor,
      issued_date: String(r.enrolled_at || "").slice(0, 10),
    }));
    return ctx.sendJson(200, { found: true, certificates: certs });
  }

  // 11. Admin / Editor GET endpoints
  if (reqPath.startsWith("/api/admin/")) {
    if (!user || (user.role !== "admin" && user.role !== "editor")) {
      return ctx.sendJson(403, { error: "Admin or Editor access required." });
    }
    return handleAdminGet(ctx, conn, user, reqPath);
  }

  return ctx.sendJson(404, { error: "API route not found" });
}

async function handleApiPost(ctx, conn, user, token, reqPath, body) {
  const secFlag = ctx.req.headers["x-forwarded-proto"] === "https" ? "; Secure" : "";

  // 1. Send OTP
  if (reqPath === "/api/auth/send-otp") {
    const rawTarget = String(body.target || "").trim();
    const purpose = String(body.purpose || "register").trim();
    const [kind, target] = detectAndNormalizeIdentifier(rawTarget);
    if (!target) {
      return ctx.sendJson(400, {
        error: "Please enter a valid Bangladeshi mobile number (013–019) or email address.",
      });
    }
    const code = generateOtp();
    const exp = nowUtcIso(10 * 60 * 1000);
    conn.run(
      "INSERT INTO otp_codes (target, purpose, code, expires_at, created_at) VALUES (?, ?, ?, ?, ?)",
      target, purpose, code, exp, nowUtcIso()
    );
    sendNotification(
      conn, null, "email+sms", target, `otp_${purpose}`,
      `prosnobd Verification OTP: ${code}`,
      `Your prosnobd OTP code is ${code}. Valid for 10 minutes. Never share this code.`
    );
    return ctx.sendJson(200, {
      ok: true,
      normalized_target: target,
      target_kind: kind,
      message: `OTP sent to ${target}.`,
      demo_otp_preview: code,
    });
  }

  // 2. Student Sign-Up (/register)
  if (reqPath === "/api/auth/register") {
    const fullName = sanitizeText(body.full_name, 80);
    const mobile = normalizeBdPhone(body.mobile);
    const rawEmail = String(body.email || "").trim();
    let email = null;
    if (rawEmail) {
      email = normalizeEmail(rawEmail);
      if (!email) return ctx.sendJson(400, { error: "Please enter a valid email address or leave it blank." });
    }
    const allowedCats = new Set([
      "Scholarship (Class 5 & 8)",
      "SSC",
      "HSC",
      "Admission Test",
      "Govt. Job",
      "Others",
    ]);
    const category = sanitizeText(body.academic_category, 50);
    if (!allowedCats.has(category)) return ctx.sendJson(400, { error: "Please select a valid Exam Category." });
    const address = sanitizeText(body.address, 150);
    const institutionName = sanitizeText(body.institution_name, 120);
    const password = String(body.password || "");
    const confirmPassword = body.confirm_password;
    const otp = String(body.otp || "").trim();
    const termsOk = Boolean(body.terms_accepted);
    const deviceFp = ctx.getDeviceFp() || body.device_fp || generateToken(12);
    const deviceLabel = String(body.device_label || ctx.req.headers["user-agent"] || "Web Browser").slice(0, 120);

    if (fullName.length < 2 || fullName.length > 80) {
      return ctx.sendJson(400, { error: "Full Name must be between 2 and 80 characters." });
    }
    if (!mobile) {
      return ctx.sendJson(400, { error: "Enter a valid Bangladeshi mobile number (013–019, 11 digits)." });
    }
    if (!address) return ctx.sendJson(400, { error: "Address (ঠিকানা) is required." });
    if (password.length < 8) return ctx.sendJson(400, { error: "Password must be at least 8 characters long." });
    if (confirmPassword !== undefined && confirmPassword !== null && password !== confirmPassword) {
      return ctx.sendJson(400, { error: "Password and Confirm Password do not match." });
    }
    if (!termsOk) {
      return ctx.sendJson(400, { error: "You must accept the Terms & Conditions and Privacy Policy to sign up." });
    }

    const now = nowUtcIso();
    if (otp) {
      const otpRow = conn.get(
        `SELECT id FROM otp_codes
         WHERE (target = ? OR (? IS NOT NULL AND target = ?)) AND purpose = 'register' AND code = ? AND used = 0 AND expires_at > ?
         ORDER BY id DESC LIMIT 1`,
        mobile, email, email, otp, now
      );
      if (!otpRow) return ctx.sendJson(400, { error: "Invalid or expired OTP code. Please request a fresh OTP." });
      conn.run("UPDATE otp_codes SET used = 1 WHERE id = ?", otpRow.id);
    }

    const exists = email
      ? conn.get("SELECT id FROM users WHERE mobile = ? OR LOWER(email) = ?", mobile, email)
      : conn.get("SELECT id FROM users WHERE mobile = ?", mobile);
    if (exists) {
      return ctx.sendJson(409, { error: "An account with this mobile number or email already exists." });
    }

    const districtGuess = address.split(",").pop().trim().slice(0, 40) || "Bangladesh";
    const res = conn.run(
      `INSERT INTO users (full_name, email, mobile, password_hash, role, district, address, institution_name,
                          academic_category, is_verified, bound_device_fp, bound_device_label, created_at)
       VALUES (?, ?, ?, ?, 'student', ?, ?, ?, ?, 1, ?, ?, ?)`,
      fullName, email, mobile, hashPassword(password), districtGuess, address, institutionName,
      category, deviceFp, deviceLabel, now
    );
    const uid = res.lastInsertRowid;

    const sessTok = generateToken(32);
    conn.run(
      `INSERT INTO sessions (token, user_id, device_fp, device_label, ip_address, is_active, created_at, last_seen_at)
       VALUES (?, ?, ?, ?, ?, 1, ?, ?)`,
      sessTok, uid, deviceFp, deviceLabel, ctx.clientIp, now, now
    );
    logUserHistory(conn, uid, "signup", `Signed up as ${fullName} (${category})`, {
      mobile,
      email: email || "",
      address,
      institution_name: institutionName,
      device_label: deviceLabel,
    });
    const sbSaved = await syncStudentSignup(
      uid, fullName, mobile, email || "", category, address, institutionName, deviceLabel
    );
    return ctx.sendJson(
      201,
      {
        ok: true,
        token: sessTok,
        mobile,
        supabase_saved: sbSaved,
        message: "Student account created and logged in!",
      },
      { "Set-Cookie": `prosnobd_session=${sessTok}; Path=/; Max-Age=2592000; HttpOnly; SameSite=Lax${secFlag}` }
    );
  }

  // 3. Student Login
  if (reqPath === "/api/auth/login") {
    const rlKey = `student_login:${ctx.clientIp}`;
    const [allowed, retryAfter] = RATE_LIMITER.check(rlKey, 5, 300);
    if (!allowed) {
      return ctx.sendJson(
        429,
        { error: `Too many failed login attempts. Please try again in ${retryAfter} seconds.` },
        { "Retry-After": String(retryAfter) }
      );
    }

    const rawId = String(body.identifier || "").trim();
    const password = String(body.password || "");
    const deviceFp = ctx.getDeviceFp() || body.device_fp || generateToken(12);
    const deviceLabel = String(body.device_label || ctx.req.headers["user-agent"] || "Web Browser").slice(0, 120);

    const [kind, normId] = detectAndNormalizeIdentifier(rawId);
    let u = null;
    if (kind === "email") u = conn.get("SELECT * FROM users WHERE LOWER(email) = ?", normId);
    else if (kind === "mobile") u = conn.get("SELECT * FROM users WHERE mobile = ?", normId);

    if (!u || u.role === "admin" || u.role === "editor" || !verifyPassword(password, u.password_hash)) {
      RATE_LIMITER.recordFailure(rlKey, 300);
      return ctx.sendJson(401, { error: "Invalid phone/email or password" });
    }

    RATE_LIMITER.clear(rlKey);
    const now = nowUtcIso();
    if (!u.bound_device_fp) {
      conn.run("UPDATE users SET bound_device_fp = ?, bound_device_label = ? WHERE id = ?", deviceFp, deviceLabel, u.id);
      u.bound_device_fp = deviceFp;
    }

    const hasPaidSub = conn.get(
      "SELECT id FROM subscriptions WHERE user_id = ? AND status = 'active' AND expires_at > ? LIMIT 1",
      u.id, now
    );
    if (hasPaidSub && u.bound_device_fp && u.bound_device_fp !== deviceFp) {
      return ctx.sendJson(423, {
        code: "DEVICE_LOCKED",
        user_id: u.id,
        email: u.email || u.mobile,
        bound_device_label: u.bound_device_label || "Registered Device",
        error: "This subscription is locked to another device. Submit a device-change request to continue.",
      });
    }

    const sessTok = generateToken(32);
    conn.run(
      `INSERT INTO sessions (token, user_id, device_fp, device_label, ip_address, is_active, created_at, last_seen_at)
       VALUES (?, ?, ?, ?, ?, 1, ?, ?)`,
      sessTok, u.id, deviceFp, deviceLabel, ctx.clientIp, now, now
    );
    return ctx.sendJson(
      200,
      { ok: true, token: sessTok, role: u.role, full_name: u.full_name },
      { "Set-Cookie": `prosnobd_session=${sessTok}; Path=/; Max-Age=2592000; HttpOnly; SameSite=Lax${secFlag}` }
    );
  }

  // 3B. Dedicated Admin/Editor Login (/api/admin/login)
  if (reqPath === "/api/admin/login") {
    const rlKey = `admin_login:${ctx.clientIp}`;
    const [allowed, retryAfter] = RATE_LIMITER.check(rlKey, 3, 900);
    const noIdx = { "X-Robots-Tag": "noindex, nofollow, noarchive" };
    if (!allowed) {
      noIdx["Retry-After"] = String(retryAfter);
      return ctx.sendJson(
        429,
        { error: `Admin login temporarily locked due to repeated failed attempts. Retry in ${retryAfter} seconds.` },
        noIdx
      );
    }

    const rawId = String(body.identifier || "").trim();
    const password = String(body.password || "");
    const deviceFp = ctx.getDeviceFp() || body.device_fp || generateToken(12);
    const deviceLabel = String(body.device_label || ctx.req.headers["user-agent"] || "Admin Browser").slice(0, 120);

    const [kind, normId] = detectAndNormalizeIdentifier(rawId);
    let u = null;
    if (kind === "email") u = conn.get("SELECT * FROM users WHERE LOWER(email) = ?", normId);
    else if (kind === "mobile") u = conn.get("SELECT * FROM users WHERE mobile = ?", normId);

    if (
      !u ||
      (u.role !== "admin" && u.role !== "editor") ||
      (u.is_active !== undefined && !u.is_active) ||
      !verifyPassword(password, u.password_hash)
    ) {
      RATE_LIMITER.recordFailure(rlKey, 900);
      return ctx.sendJson(401, { error: "Invalid phone/email or password" }, noIdx);
    }

    RATE_LIMITER.clear(rlKey);
    const now = nowUtcIso();
    const sessTok = generateToken(32);
    conn.run(
      `INSERT INTO sessions (token, user_id, device_fp, device_label, ip_address, is_active, created_at, last_seen_at)
       VALUES (?, ?, ?, ?, ?, 1, ?, ?)`,
      sessTok, u.id, deviceFp, deviceLabel, ctx.clientIp, now, now
    );
    noIdx["Set-Cookie"] = `prosnobd_session=${sessTok}; Path=/; Max-Age=43200; HttpOnly; SameSite=Strict${secFlag}`;
    return ctx.sendJson(200, { ok: true, token: sessTok, role: u.role, full_name: u.full_name }, noIdx);
  }

  // 4. Forgot Password
  if (reqPath === "/api/auth/forgot-password") {
    const [kind, target] = detectAndNormalizeIdentifier(body.target);
    const otp = String(body.otp || "").trim();
    const newPw = String(body.new_password || "");
    if (!target) return ctx.sendJson(400, { error: "Enter a valid Bangladeshi phone number or email." });
    if (newPw.length < 8) return ctx.sendJson(400, { error: "New password must be at least 8 characters." });
    const now = nowUtcIso();
    const otpRow = conn.get(
      `SELECT id FROM otp_codes
       WHERE target = ? AND purpose = 'reset_password' AND code = ? AND used = 0 AND expires_at > ?
       ORDER BY id DESC LIMIT 1`,
      target, otp, now
    );
    if (!otpRow) return ctx.sendJson(400, { error: "Invalid or expired reset OTP." });
    const u =
      kind === "email"
        ? conn.get("SELECT id FROM users WHERE LOWER(email) = ?", target)
        : conn.get("SELECT id FROM users WHERE mobile = ?", target);
    if (!u) return ctx.sendJson(400, { error: "Unable to reset password for this account." });
    conn.run("UPDATE otp_codes SET used = 1 WHERE id = ?", otpRow.id);
    conn.run("UPDATE users SET password_hash = ? WHERE id = ?", hashPassword(newPw), u.id);
    return ctx.sendJson(200, { ok: true, message: "Password reset successfully. Please log in." });
  }

  // 5. Logout
  if (reqPath === "/api/auth/logout") {
    if (token) conn.run("UPDATE sessions SET is_active = 0 WHERE token = ?", token);
    return ctx.sendJson(200, { ok: true }, { "Set-Cookie": "prosnobd_session=; Path=/; Max-Age=0" });
  }

  // 6. Request New Device Access
  if (reqPath === "/api/device/request-change") {
    let uid = user ? user.id : body.user_id;
    const identifier = String(body.identifier || "").trim().toLowerCase();
    if (!uid && identifier) {
      const uRow = conn.get("SELECT id FROM users WHERE LOWER(email) = ? OR mobile = ?", identifier, identifier);
      if (uRow) uid = uRow.id;
    }
    if (!uid) return ctx.sendJson(400, { error: "User identification required." });
    const u = conn.get("SELECT * FROM users WHERE id = ?", Number(uid));
    if (!u) return ctx.sendJson(404, { error: "User not found." });

    const settings = getSettings(conn);
    const maxChanges = Number(settings.max_device_changes_per_user || 3) || 3;
    if (Number(u.device_changes_used || 0) >= maxChanges) {
      return ctx.sendJson(403, {
        error: `Maximum device change limit (${maxChanges}) reached. Please contact support@prosnobd.com.`,
      });
    }

    const newFp = ctx.getDeviceFp() || body.device_fp || generateToken(12);
    const newLabel = String(body.device_label || ctx.req.headers["user-agent"] || "New Device").slice(0, 120);
    const reason = String(body.reason || "Switched to a new device").trim().slice(0, 400);

    const pending = conn.get("SELECT id FROM device_change_requests WHERE user_id = ? AND status = 'pending'", u.id);
    if (pending) {
      return ctx.sendJson(200, { ok: true, message: "Your device-change request is already pending Admin review." });
    }

    conn.run(
      `INSERT INTO device_change_requests (user_id, old_device_fp, old_device_label, new_device_fp, new_device_label, reason, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, 'pending', ?)`,
      u.id, u.bound_device_fp, u.bound_device_label, newFp, newLabel, reason, nowUtcIso()
    );
    sendNotification(
      conn, u.id, "email+sms", `${u.email || ""} / ${u.mobile}`,
      "device_change_requested", "Device Change Request Received — prosnobd",
      "We received your request to transfer your subscription to a new device. You will be notified as soon as Admin approves or reviews it."
    );
    const sbSaved = await syncDeviceChangeInquiry(
      u.full_name, u.mobile || "", u.email || "",
      u.bound_device_label || "", newFp, newLabel, reason
    );
    return ctx.sendJson(201, {
      ok: true,
      supabase_saved: sbSaved,
      message: "Device-change request submitted! Admin will review and notify you via Email/SMS.",
    });
  }

  // 7. Request Short-Lived View-Only PDF Stream Token (STRICT Paywall Enforcement)
  if (reqPath === "/api/pdf/token") {
    const docId = body.document_id;
    const courseSlug = body.course_slug;
    let pdfFilename;
    let title;
    let catSlug;
    let docIdVal = null;
    let isPaidStream = false;

    if (courseSlug) {
      const course = conn.get("SELECT * FROM courses WHERE slug = ?", courseSlug);
      if (!course) return ctx.sendJson(404, { error: "Course PDF not found" });
      if (!user) {
        return ctx.sendJson(401, {
          code: "LOGIN_REQUIRED",
          course_slug: courseSlug,
          error: "Please log in and enroll in this course to open its PDF.",
        });
      }
      if (!userHasCourseAccess(conn, user, course.id, course.slug)) {
        return ctx.sendJson(402, {
          code: "PAYMENT_REQUIRED",
          course_slug: courseSlug,
          error: "Please enroll in this course to view its handbook PDF.",
        });
      }
      const [okDev, lockMsg] = ctx.checkDeviceLockForUser(conn, user, ctx.getDeviceFp());
      if (!okDev) return ctx.sendJson(423, { code: "DEVICE_LOCKED", error: lockMsg });
      pdfFilename = course.pdf_filename;
      title = `${course.title} — Course Handbook (View-Only)`;
      catSlug = "courses";
      isPaidStream = true;
    } else {
      const doc = conn.get("SELECT * FROM documents WHERE id = ?", Number(docId || 0));
      if (!doc) return ctx.sendJson(404, { error: "Question paper not found" });
      const payable = isDocumentPayable(doc);
      isPaidStream = payable;
      if (payable) {
        if (!user) {
          return ctx.sendJson(401, {
            code: "LOGIN_REQUIRED",
            category_slug: doc.category_slug,
            document_slug: doc.slug,
            error: "Please log in and subscribe to open this payable PDF.",
          });
        }
        const [okDev, lockMsg] = ctx.checkDeviceLockForUser(conn, user, ctx.getDeviceFp());
        if (!okDev) return ctx.sendJson(423, { code: "DEVICE_LOCKED", error: lockMsg });
        if (!userCanAccessDocument(conn, user, doc)) {
          return ctx.sendJson(402, {
            code: "PAYMENT_REQUIRED",
            category_slug: doc.category_slug,
            document_slug: doc.slug,
            price: Number(doc.price || 0),
            error: "Subscription required! Please subscribe to this category or unlock this paper to open the PDF.",
          });
        }
        conn.run(
          "INSERT INTO pdf_view_logs (user_id, document_id, category_slug, viewed_at) VALUES (?, ?, ?, ?)",
          user.id, doc.id, doc.category_slug, nowUtcIso()
        );
      }
      pdfFilename = doc.pdf_filename;
      title = doc.title;
      catSlug = doc.category_slug;
      docIdVal = doc.id;
    }

    const streamTok = signStreamToken(
      {
        kind: "pdf",
        uid: user ? user.id : 0,
        sid: token || "",
        file: pdfFilename,
        title,
        cat: catSlug,
        doc_id: docIdVal,
        course_slug: courseSlug || "",
        is_paid: isPaidStream,
      },
      180
    );

    const bst = nowBstParts();
    const watermark = user
      ? `${user.full_name} • ${user.mobile} • ${user.email || ""} • prosnobd`
      : `Guest Preview • www.prosnobd.com • ${bst.dateStr} ${bst.timeStr}`;

    return ctx.sendJson(200, {
      stream_url: `/api/pdf/stream/${streamTok}`,
      fallback_url: `/api/pdf/fallback-pages/${streamTok}`,
      title,
      watermark,
      expires_in_seconds: 180,
    });
  }

  // 8. Private Course Video Signed Token
  if (reqPath === "/api/video/token") {
    const courseSlug = body.course_slug;
    const lessonId = body.lesson_id;
    const course = conn.get("SELECT * FROM courses WHERE slug = ?", courseSlug);
    if (!course) return ctx.sendJson(404, { error: "Course not found." });
    const syl = safeJsonParse(course.syllabus_json, []);
    const lesson = syl.find((m) => String(m.id) === String(lessonId)) || syl[0] || null;
    if (!lesson) return ctx.sendJson(404, { error: "Course video lesson not found." });

    const isPreview = Boolean(lesson.is_preview);
    const hasAccess = Boolean(user && userHasCourseAccess(conn, user, course.id, course.slug));
    if (!isPreview) {
      if (!user) return ctx.sendJson(401, { error: "Please log in to watch course lessons." });
      if (!hasAccess) return ctx.sendJson(402, { error: "Enroll in this course to watch private video lessons." });
      const [okDev, lockMsg] = ctx.checkDeviceLockForUser(conn, user, ctx.getDeviceFp());
      if (!okDev) return ctx.sendJson(423, { code: "DEVICE_LOCKED", error: lockMsg });
    }

    const srcType = lesson.source_type || (lesson.video_url ? "embed" : lesson.video_file ? "upload" : "placeholder");
    const vtok = signStreamToken(
      {
        kind: "video",
        uid: user ? user.id : 0,
        sid: token || "",
        key: lesson.video_key || `lesson-${lesson.id}`,
        file: lesson.video_file || "",
        is_preview: isPreview,
      },
      600
    );
    const streamUrl = srcType === "upload" && lesson.video_file ? `/api/video/stream/${vtok}` : "";
    const embedUrl = srcType === "embed" ? normalizeVideoEmbedUrl(lesson.video_url || "") : "";
    const wm = user ? `${user.full_name} • ${user.mobile} • prosnobd Private Stream` : "Free Preview • www.prosnobd.com";
    return ctx.sendJson(200, {
      signed_token: vtok,
      source_type: srcType,
      stream_url: streamUrl,
      embed_url: embedUrl,
      is_enrolled: hasAccess,
      lesson,
      watermark: wm,
      expires_in_seconds: 600,
    });
  }

  // Course Lesson Progress
  if (reqPath.startsWith("/api/courses/") && reqPath.endsWith("/progress")) {
    if (!user) return ctx.sendJson(401, { error: "Login required." });
    const slug = reqPath.slice("/api/courses/".length, -"/progress".length).replace(/^\/+|\/+$/g, "");
    const lessonId = Number(body.lesson_id || 0);
    const course = conn.get("SELECT * FROM courses WHERE slug = ?", slug);
    if (!course) return ctx.sendJson(404, { error: "Course not found" });
    const enr = conn.get("SELECT * FROM course_enrollments WHERE user_id = ? AND course_id = ?", user.id, course.id);
    if (!enr) return ctx.sendJson(403, { error: "Not enrolled in this course." });
    const done = safeJsonParse(enr.completed_lessons_json, []);
    if (lessonId && !done.includes(lessonId)) done.push(lessonId);
    const syl = safeJsonParse(course.syllabus_json, []);
    const cert = syl.length > 0 && done.length >= syl.length ? 1 : enr.certificate_earned;
    conn.run(
      "UPDATE course_enrollments SET completed_lessons_json = ?, certificate_earned = ? WHERE id = ?",
      JSON.stringify(done), cert, enr.id
    );
    return ctx.sendJson(200, { ok: true, completed_lessons: done, certificate_earned: Boolean(cert) });
  }

  // 9. Checkout Quote & Payment Completion
  if (reqPath === "/api/checkout/quote") {
    const refCode = body.ref_code || ctx.cookies.prosnobd_ref || "";
    const [quote, err] = calculateCheckoutQuote(
      conn,
      user,
      body.item_type || "",
      body.item_key || "",
      refCode,
      body.coupon_code || null,
      Boolean(body.use_voucher)
    );
    if (err) return ctx.sendJson(400, { error: err });
    return ctx.sendJson(200, { quote });
  }

  if (reqPath === "/api/checkout/pay") {
    if (!user) return ctx.sendJson(401, { error: "Please log in to complete payment." });
    if (!body.terms_accepted) {
      return ctx.sendJson(400, { error: "You must accept Terms & Conditions and Privacy Policy before paying." });
    }
    const gateway = String(body.gateway || "bKash").trim();
    const refCode = body.ref_code || ctx.cookies.prosnobd_ref || "";
    const [quote, err] = calculateCheckoutQuote(
      conn,
      user,
      body.item_type || "",
      body.item_key || "",
      refCode,
      body.coupon_code || null,
      Boolean(body.use_voucher)
    );
    if (err) return ctx.sendJson(400, { error: err });
    const devFp = ctx.getDeviceFp();
    if (!user.bound_device_fp && devFp && user.role !== "admin" && user.role !== "editor") {
      conn.run(
        "UPDATE users SET bound_device_fp = ?, bound_device_label = ? WHERE id = ?",
        devFp, String(ctx.req.headers["user-agent"] || "Browser").slice(0, 120), user.id
      );
    }
    const enrollForm = body.enroll_form || {};
    const result = completePaymentAndGrantAccess(conn, user, quote, gateway, enrollForm);
    const sbSaved = await syncEnrollmentOrder(
      result.trx_id, quote.item_type, quote.item_key, quote.item_title,
      quote.category_slug || "",
      enrollForm.full_name || user.full_name,
      enrollForm.mobile || user.mobile || "",
      enrollForm.email || user.email || "",
      gateway, quote.base_amount, quote.subscriber_discount,
      quote.affiliate_discount, quote.net_amount,
      quote.coupon_code || "", quote.validity_days, result.expires_at
    );
    return ctx.sendJson(200, { ok: true, receipt: result, quote, supabase_saved: sbSaved });
  }

  // 10. Submit Mock Test OMR Sheet
  if (reqPath.startsWith("/api/mock-tests/") && reqPath.endsWith("/submit")) {
    const slug = reqPath.slice("/api/mock-tests/".length, -"/submit".length).replace(/^\/+|\/+$/g, "");
    const mt = conn.get("SELECT * FROM mock_tests WHERE slug = ?", slug);
    if (!mt) return ctx.sendJson(404, { error: "Mock test not found" });
    const questions = safeJsonParse(mt.questions_json, []);
    const answers = body.answers || {};
    const tabSwitches = Number(body.tab_switches || 0);
    const timeTaken = Number(body.time_taken_seconds || 0);

    let correct = 0;
    let wrong = 0;
    let skipped = 0;
    const review = [];
    const now = nowUtcIso();

    questions.forEach((q, i) => {
      let sel = answers[String(i)];
      let isOk = false;
      if (sel === undefined || sel === null) {
        sel = null;
        skipped += 1;
      } else {
        sel = Number(sel);
        if (sel === Number(q.ans)) {
          correct += 1;
          isOk = true;
        } else {
          wrong += 1;
          if (user) {
            conn.run(
              `INSERT INTO wrong_answers (user_id, mock_test_id, category_slug, question_index,
                                          question_text, options_json, selected_option, correct_option, explanation, created_at)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
              user.id, mt.id, mt.category_slug, i, q.q, JSON.stringify(q.opts), sel, Number(q.ans), q.exp || "", now
            );
          }
        }
      }
      review.push({
        index: i,
        q: q.q,
        opts: q.opts,
        selected: sel,
        correct: Number(q.ans),
        is_correct: isOk,
        exp: q.exp || "",
      });
    });

    const mpq = Number(mt.marks_per_question || Number(mt.total_marks) / Math.max(1, questions.length));
    const negDeducted = round2(wrong * Number(mt.negative_marking || 0));
    const score = round2(correct * mpq - negDeducted);
    const totalM = round2(questions.length * mpq);
    const passPct = Number(mt.pass_threshold_percent || 50.0);
    const accuracy = Math.round((correct / Math.max(1, correct + wrong)) * 1000) / 10;
    const scorePct = Math.round((Math.max(0, score) / Math.max(1, totalM)) * 1000) / 10;
    const passed = scorePct >= passPct;
    let rank = 1;
    let totalCandidates = 1;

    if (user) {
      conn.run(
        `INSERT INTO mock_attempts (user_id, mock_test_id, category_slug, answers_json,
                                    correct_count, wrong_count, skipped_count, score, total_marks,
                                    tab_switches, time_taken_seconds, submitted_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        user.id, mt.id, mt.category_slug, JSON.stringify(answers),
        correct, wrong, skipped, score, totalM, tabSwitches, timeTaken, now
      );
      const better = conn.get(
        `SELECT COUNT(*) AS c FROM mock_attempts
         WHERE mock_test_id = ? AND (score > ? OR (score = ? AND time_taken_seconds < ?))`,
        mt.id, score, score, timeTaken
      ).c;
      totalCandidates = conn.get("SELECT COUNT(*) AS c FROM mock_attempts WHERE mock_test_id = ?", mt.id).c;
      rank = better + 1;
    }

    return ctx.sendJson(200, {
      score,
      total_marks: totalM,
      correct,
      wrong,
      skipped,
      negative_marks_deducted: negDeducted,
      accuracy_percent: accuracy,
      score_percent: scorePct,
      pass_threshold_percent: passPct,
      passed,
      merit_rank: rank,
      total_candidates: totalCandidates,
      tab_switches: tabSwitches,
      review,
    });
  }

  // 11. Refund Request Submission
  if (reqPath === "/api/refunds/request") {
    if (!user) return ctx.sendJson(401, { error: "Please log in first." });
    const paymentId = Number(body.payment_id || 0);
    const reasonType = String(body.reason_type || "technical_failure").trim();
    const reasonDetails = String(body.reason_details || "").trim().slice(0, 500);
    const pref = String(body.preferred_resolution || "original_method").trim();

    const pay = conn.get(
      "SELECT * FROM payments WHERE id = ? AND user_id = ? AND status = 'paid'",
      paymentId, user.id
    );
    if (!pay) return ctx.sendJson(404, { error: "Paid order not found." });
    const dup = conn.get("SELECT id FROM refund_requests WHERE payment_id = ? AND status = 'pending'", paymentId);
    if (dup) return ctx.sendJson(400, { error: "A refund request for this order is already under review." });

    const [eligible, notes] = evaluateRefundEligibility(conn, user.id, pay);
    if (!eligible) return ctx.sendJson(400, { error: `Not eligible for refund: ${notes}` });

    conn.run(
      `INSERT INTO refund_requests (user_id, payment_id, reason_type, reason_details, preferred_resolution, status, eligibility_notes, created_at)
       VALUES (?, ?, ?, ?, ?, 'pending', ?, ?)`,
      user.id, paymentId, reasonType, reasonDetails, pref, notes, nowUtcIso()
    );
    conn.run("UPDATE subscriptions SET status = 'paused_refund' WHERE payment_id = ?", paymentId);
    if (pay.item_type === "course") {
      const c = conn.get("SELECT id FROM courses WHERE slug = ?", pay.item_key);
      if (c) {
        conn.run("UPDATE course_enrollments SET status = 'paused_refund' WHERE user_id = ? AND course_id = ?", user.id, c.id);
      }
    }
    sendNotification(
      conn, user.id, "email+sms", `${user.email || ""} / ${user.mobile}`,
      "refund_requested", "Refund Request Received — Under Review",
      `Your refund request for ${pay.item_title} (TrxID: ${pay.trx_id}) is under review. Access is paused during review; decision within 3 working days.`
    );
    const sbSaved = await syncRefundInquiry(
      user.full_name, user.mobile || "", user.email || "",
      pay.trx_id, pay.item_title, pay.net_amount,
      reasonType, reasonDetails, pref, notes
    );
    return ctx.sendJson(201, {
      ok: true,
      supabase_saved: sbSaved,
      message: "Refund request submitted! Access is paused during review (decision within 3 working days).",
    });
  }

  // 12. Affiliate Program Registration
  if (reqPath === "/api/affiliate/register") {
    const payoutMethod = String(body.payout_method || "").trim();
    if (payoutMethod !== "bKash" && payoutMethod !== "Nagad") {
      return ctx.sendJson(400, { error: "Payout method must be bKash or Nagad ONLY." });
    }
    let payoutAccountType = String(body.payout_account_type || "Personal").trim();
    if (payoutAccountType !== "Personal" && payoutAccountType !== "Agent") payoutAccountType = "Personal";

    if (!body.compliance_terms) {
      return ctx.sendJson(400, {
        error: "You must agree to the prosnobd Terms & Conditions, Privacy Policy, and Affiliate Rules.",
      });
    }
    if ("compliance_no_self_ref" in body && !body.compliance_no_self_ref) {
      return ctx.sendJson(400, { error: "You must agree to all mandatory affiliate compliance checkboxes." });
    }

    const fullName = sanitizeText(body.full_name || body.payout_holder_name || (user ? user.full_name : ""), 80);
    const holder = sanitizeText(body.payout_holder_name || fullName, 80);
    const rawMobile = body.mobile || (user ? user.mobile : "");
    const mobile = normalizeBdPhone(rawMobile);
    const rawEmail = String(body.email || (user ? user.email : "") || "").trim();
    const email = rawEmail ? normalizeEmail(rawEmail) : null;
    const district = sanitizeText(body.district || (user ? user.district : "") || "Dhaka", 60);
    const channels = Array.isArray(body.channels)
      ? body.channels.map((c) => sanitizeText(c, 80)).filter(Boolean)
      : [];
    const channelUrl = String(body.channel_url || "").trim().slice(0, 300);
    const targets = Array.isArray(body.target_categories)
      ? body.target_categories.map((t) => sanitizeText(t, 80)).filter(Boolean)
      : [];
    const payoutMobile = normalizeBdPhone(body.payout_mobile || rawMobile);

    if (fullName.length < 2 || fullName.length > 80) return ctx.sendJson(400, { error: "Full Name is required (2–80 characters)." });
    if (!mobile) return ctx.sendJson(400, { error: "Please enter a valid 11-digit Bangladesh mobile number (01XXXXXXXXX)." });
    if (!email) return ctx.sendJson(400, { error: "A valid Email Address is required for login and notifications." });
    if (!channels.length) return ctx.sendJson(400, { error: "Please select at least one Promotion Channel." });
    if (!channelUrl) return ctx.sendJson(400, { error: "Primary Channel / Page URL is required." });
    if (!targets.length) return ctx.sendJson(400, { error: "Please select at least one Target Category." });
    if (!holder) return ctx.sendJson(400, { error: "bKash / Nagad Account Holder Name is required." });
    if (!payoutMobile) return ctx.sendJson(400, { error: "Please enter a valid 11-digit bKash / Nagad mobile number (01XXXXXXXXX)." });

    const now = nowUtcIso();
    const extraHeaders = {};
    let targetUser = user;

    if (!targetUser) {
      const password = String(body.password || "");
      const confirmPassword = body.confirm_password;
      const otp = String(body.otp || "").trim();
      if (password.length < 8) return ctx.sendJson(400, { error: "Password must be at least 8 characters." });
      if (confirmPassword !== undefined && confirmPassword !== null && password !== confirmPassword) {
        return ctx.sendJson(400, { error: "Password and Confirm Password do not match." });
      }
      if (otp) {
        const otpRow = conn.get(
          `SELECT id FROM otp_codes
           WHERE target IN (?, ?) AND code = ? AND used = 0 AND expires_at > ?
           ORDER BY id DESC LIMIT 1`,
          mobile, email, otp, now
        );
        if (!otpRow) return ctx.sendJson(400, { error: "Invalid or expired OTP code. Please click Send OTP and try again." });
        conn.run("UPDATE otp_codes SET used = 1 WHERE id = ?", otpRow.id);
      }
      const dupU = conn.get("SELECT id FROM users WHERE mobile = ? OR LOWER(email) = ?", mobile, email);
      if (dupU) {
        return ctx.sendJson(409, {
          error: "An account with this mobile number or email already exists. Please log in first and then apply.",
        });
      }
      const deviceFp = ctx.getDeviceFp() || body.device_fp || generateToken(12);
      const deviceLabel = String(body.device_label || ctx.req.headers["user-agent"] || "Web Browser").slice(0, 120);
      const resU = conn.run(
        `INSERT INTO users (
           full_name, email, mobile, password_hash, role, district, address,
           institution_name, academic_category, is_verified, bound_device_fp, bound_device_label, created_at
         ) VALUES (?, ?, ?, ?, 'affiliate', ?, ?, '', 'Others', 1, ?, ?, ?)`,
        fullName, email, mobile, hashPassword(password), district, district, deviceFp, deviceLabel, now
      );
      const newUid = resU.lastInsertRowid;
      logUserHistory(conn, newUid, "signup", `Signed up as Affiliate Applicant: ${fullName} (${district})`, {
        mobile,
        email,
        district,
      });
      const sessTok = generateToken(32);
      conn.run(
        `INSERT INTO sessions (token, user_id, device_fp, device_label, ip_address, is_active, created_at, last_seen_at)
         VALUES (?, ?, ?, ?, ?, 1, ?, ?)`,
        sessTok, newUid, deviceFp, deviceLabel, ctx.clientIp, now, now
      );
      extraHeaders["Set-Cookie"] = `prosnobd_session=${sessTok}; Path=/; Max-Age=2592000; HttpOnly; SameSite=Lax${secFlag}`;
      targetUser = { id: newUid, full_name: fullName, email, mobile, role: "affiliate" };
    }

    const existing = conn.get("SELECT id, status, application_ref_id FROM affiliates WHERE user_id = ?", targetUser.id);
    if (existing) {
      return ctx.sendJson(400, {
        error: `You already have an affiliate application (Ref: ${existing.application_ref_id || existing.id}, status: ${existing.status}).`,
      });
    }

    const cleanPrefix = holder.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6) || "USER";
    const refCode = `${cleanPrefix}${targetUser.id}${Math.floor(Date.now() / 1000) % 100}`;
    const appRefId = `AFF-${nowBstParts().compactDate}-${String(targetUser.id).padStart(4, "0")}`;

    conn.run(
      `INSERT INTO affiliates (
         user_id, ref_code, payout_holder_name, mobile, email, district,
         channels_json, channel_url, target_categories_json,
         payout_method, payout_account_type, payout_mobile,
         application_ref_id, status, created_at
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?)`,
      targetUser.id, refCode, holder, mobile, email, district,
      JSON.stringify(channels), channelUrl, JSON.stringify(targets),
      payoutMethod, payoutAccountType, payoutMobile, appRefId, now
    );
    logUserHistory(
      conn, targetUser.id, "affiliate_applied",
      `Submitted Affiliate Application (${appRefId}) — ${payoutMethod} ${payoutAccountType} (${payoutMobile})`,
      { application_ref_id: appRefId, ref_code: refCode, payout_method: payoutMethod, payout_account_type: payoutAccountType }
    );
    sendNotification(
      conn, targetUser.id, "email+sms", `${email} / ${mobile}`,
      "affiliate_applied", `Affiliate Application Received (${appRefId}) — prosnobd`,
      `Thank you ${holder}! Your prosnobd Affiliate application (Ref: ${appRefId}) is pending Admin review (24–48 hours).`
    );
    const sbSaved = await syncAffiliateApplication(
      appRefId, refCode, fullName, mobile, email, district,
      channels, channelUrl, targets, payoutMethod, payoutAccountType, holder, payoutMobile
    );
    return ctx.sendJson(
      201,
      {
        ok: true,
        ref_code: refCode,
        application_ref_id: appRefId,
        status: "pending",
        supabase_saved: sbSaved,
        message: `Affiliate application submitted! Reference ID: ${appRefId}. Pending Admin review (24–48 hours).`,
      },
      extraHeaders
    );
  }

  // 12B. Dedicated Affiliate Login Panel
  if (reqPath === "/api/affiliate/login") {
    const rlKey = `aff_login:${ctx.clientIp}`;
    const [allowed, retryAfter] = RATE_LIMITER.check(rlKey, 10, 900);
    if (!allowed) {
      return ctx.sendJson(
        429,
        { error: `Too many login attempts. Retry in ${retryAfter} seconds.` },
        { "Retry-After": String(retryAfter) }
      );
    }

    const rawId = String(body.identifier || "").trim();
    const password = String(body.password || "");
    const remember = body.remember_me === undefined ? true : Boolean(body.remember_me);
    const [kind, normId] = detectAndNormalizeIdentifier(rawId);
    let u = null;
    if (kind === "email") u = conn.get("SELECT * FROM users WHERE LOWER(email) = ?", normId);
    else if (kind === "mobile") u = conn.get("SELECT * FROM users WHERE mobile = ?", normId);

    if (!u || (u.is_active !== undefined && !u.is_active) || !verifyPassword(password, u.password_hash)) {
      RATE_LIMITER.recordFailure(rlKey, 900);
      return ctx.sendJson(401, { error: "Invalid email/mobile number or password." });
    }

    RATE_LIMITER.clear(rlKey);
    const aff = conn.get("SELECT * FROM affiliates WHERE user_id = ?", u.id);
    if (!aff) {
      return ctx.sendJson(403, {
        ok: false,
        affiliate_status: "not_applied",
        error: "No Affiliate application found for this account. Please register as an Affiliate first.",
      });
    }
    const refId = aff.application_ref_id || `AFF-${String(aff.id).padStart(6, "0")}`;
    if (aff.status === "pending") {
      return ctx.sendJson(200, {
        ok: false,
        affiliate_status: "pending",
        application_ref_id: refId,
        ref_code: aff.ref_code,
        message: "Your affiliate application is under review. You will be notified via Email/SMS once approved.",
      });
    }
    if (aff.status === "rejected" || aff.status === "suspended") {
      const stLbl = aff.status.charAt(0).toUpperCase() + aff.status.slice(1);
      return ctx.sendJson(200, {
        ok: false,
        affiliate_status: aff.status,
        application_ref_id: refId,
        message: `Your affiliate account status is currently ${stLbl}. Please contact support@prosnobd.com for assistance.`,
      });
    }

    const now = nowUtcIso();
    const deviceFp = ctx.getDeviceFp() || body.device_fp || generateToken(12);
    const deviceLabel = String(body.device_label || ctx.req.headers["user-agent"] || "Affiliate Browser").slice(0, 120);
    const sessTok = generateToken(32);
    conn.run(
      `INSERT INTO sessions (token, user_id, device_fp, device_label, ip_address, is_active, created_at, last_seen_at)
       VALUES (?, ?, ?, ?, ?, 1, ?, ?)`,
      sessTok, u.id, deviceFp, deviceLabel, ctx.clientIp, now, now
    );
    const maxAge = remember ? 2592000 : 43200;
    return ctx.sendJson(
      200,
      {
        ok: true,
        affiliate_status: "approved",
        redirect: "/affiliate/dashboard",
        token: sessTok,
        role: u.role,
        full_name: u.full_name,
        ref_code: aff.ref_code,
      },
      { "Set-Cookie": `prosnobd_session=${sessTok}; Path=/; Max-Age=${maxAge}; HttpOnly; SameSite=Lax${secFlag}` }
    );
  }

  // Affiliate Custom Coupon
  if (reqPath === "/api/affiliate/coupon") {
    if (!user) return ctx.sendJson(401, { error: "Login required." });
    const aff = conn.get("SELECT * FROM affiliates WHERE user_id = ? AND status = 'approved'", user.id);
    if (!aff) return ctx.sendJson(403, { error: "Approved affiliate account required." });
    const code = String(body.coupon_code || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 16);
    if (code.length < 4) return ctx.sendJson(400, { error: "Coupon code must be 4–16 letters/numbers." });
    const dup = conn.get("SELECT id FROM affiliates WHERE UPPER(coupon_code) = ? AND id != ?", code, aff.id);
    if (dup) return ctx.sendJson(409, { error: "Coupon code already taken." });
    conn.run("UPDATE affiliates SET coupon_code = ? WHERE id = ?", code, aff.id);
    return ctx.sendJson(200, { ok: true, coupon_code: code });
  }

  // Affiliate Payout Request
  if (reqPath === "/api/affiliate/payout") {
    if (!user) return ctx.sendJson(401, { error: "Login required." });
    const aff = conn.get("SELECT * FROM affiliates WHERE user_id = ? AND status = 'approved'", user.id);
    if (!aff) return ctx.sendJson(403, { error: "Approved affiliate account required." });
    matureEligibleCommissions(conn);
    const settings = getSettings(conn);
    const minPayout = Number(settings.affiliate_min_payout || 500);
    const matured = Number(
      conn.get("SELECT COALESCE(SUM(commission_amount), 0) AS s FROM affiliate_commissions WHERE affiliate_id = ? AND status = 'matured'", aff.id).s || 0
    );
    const used = Number(
      conn.get("SELECT COALESCE(SUM(amount), 0) AS s FROM affiliate_payouts WHERE affiliate_id = ? AND status IN ('pending','paid')", aff.id).s || 0
    );
    const avail = round2(matured - used);
    const reqAmt = round2(body.amount !== undefined && body.amount !== null && body.amount !== "" ? Number(body.amount) : avail);
    if (reqAmt < minPayout) {
      return ctx.sendJson(400, {
        error: `Minimum payout threshold is BDT ${Math.trunc(minPayout)}. Your available matured balance (BDT ${avail.toFixed(2)}) rolls over until eligible.`,
      });
    }
    if (reqAmt > avail) {
      return ctx.sendJson(400, { error: `Requested amount exceeds available matured balance (BDT ${avail.toFixed(2)}).` });
    }
    conn.run(
      `INSERT INTO affiliate_payouts (affiliate_id, amount, payout_method, payout_mobile, status, requested_at)
       VALUES (?, ?, ?, ?, 'pending', ?)`,
      aff.id, reqAmt, aff.payout_method, aff.payout_mobile, nowUtcIso()
    );
    const sbSaved = await syncAffiliatePayoutInquiry(
      aff.ref_code, aff.payout_holder_name, aff.payout_method,
      aff.payout_account_type || "Personal", aff.payout_mobile, reqAmt
    );
    return ctx.sendJson(201, {
      ok: true,
      supabase_saved: sbSaved,
      message: `Payout request of BDT ${reqAmt.toFixed(2)} via ${aff.payout_method} (${aff.payout_mobile}) submitted!`,
    });
  }

  // 12C. Public Website Contact & Support Inquiry Form
  if (reqPath === "/api/inquiries") {
    const fullName = sanitizeText(body.full_name || (user ? user.full_name : ""), 80);
    const rawMobile = String(body.mobile || (user ? user.mobile : "") || "").trim();
    const mobile = normalizeBdPhone(rawMobile) || sanitizeText(rawMobile, 24);
    const rawEmail = String(body.email || (user ? user.email : "") || "").trim();
    const email = normalizeEmail(rawEmail) || "";
    const category = sanitizeText(body.category || "General Inquiry", 60);
    const subject = sanitizeText(body.subject, 140);
    const message = sanitizeText(body.message, 1500);
    const pageUrl = sanitizeText(body.page_url || "/contact", 160);

    if (fullName.length < 2) return ctx.sendJson(400, { error: "Please enter your Full Name (at least 2 characters)." });
    if (!(mobile || email)) {
      return ctx.sendJson(400, { error: "Please provide your Mobile Number or Email Address so we can reply." });
    }
    if (subject.length < 2) return ctx.sendJson(400, { error: "Please enter a Subject for your inquiry." });
    if (message.length < 5) return ctx.sendJson(400, { error: "Please enter your inquiry message (at least 5 characters)." });

    const sbSaved = await syncContactInquiry(fullName, mobile, email, category, subject, message, pageUrl);
    const res = conn.run(
      `INSERT INTO contact_inquiries (full_name, mobile, email, category, subject, message, page_url, status, supabase_synced, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'new', ?, ?)`,
      fullName, mobile, email, category, subject, message, pageUrl, sbSaved ? 1 : 0, nowUtcIso()
    );
    return ctx.sendJson(201, {
      ok: true,
      inquiry_id: res.lastInsertRowid,
      supabase_saved: sbSaved,
      message: "Thank you! Your inquiry has been received and saved. Our team will contact you shortly.",
    });
  }

  // 13. Admin / Editor POST endpoints
  if (reqPath.startsWith("/api/admin/")) {
    if (!user || (user.role !== "admin" && user.role !== "editor")) {
      return ctx.sendJson(403, { error: "Admin or Editor access required." });
    }
    return handleAdminPost(ctx, conn, user, reqPath, body);
  }

  return ctx.sendJson(404, { error: "POST API route not found" });
}

module.exports = { handleApiGet, handleApiPost };
