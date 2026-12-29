"use strict";
/**
 * Business Logic Services for prosnobd (Node.js):
 * - Dynamic Settings, Validity Duration Formatting & Permanent Student History
 * - Deterministic 12:00 AM BST (UTC+6) Homepage 2x2 Daily Rotation with Admin Pin Override
 * - Strict Latest-Year-First PDF Serialization across all non-Others pages
 * - Strict Payable PDF Paywall & Course Access Enforcement
 * - Pricing Engine: BDT Currency, 30% Subscriber Mock Test Discount, Affiliate Buyer Discount & Stacking
 * - 48-Hour Refund Eligibility Engine & Automatic Affiliate Commission Reversal
 * - 7-Day Expiry Reminders & Commission Maturation
 */
const { ACADEMIC_TAXONOMY } = require("./config");
const { ADMISSION_UNIVERSITIES } = require("./admission_config");
const { TEST_PAPER_LEVELS } = require("./test_paper_config");
const { GOVT_JOB_PAGES } = require("./govt_job_config");
const { getConn } = require("./db");
const {
  nowUtcIso, nowBstParts, bstDayIndex, generateTrxId, translateBanglaDigits,
} = require("./security");

function getSettings(conn = null) {
  const closeAfter = !conn;
  const c = conn || getConn();
  try {
    const rows = c.all("SELECT key, value FROM settings");
    return Object.fromEntries(rows.map((r) => [r.key, r.value]));
  } finally {
    if (closeAfter) c.close();
  }
}

function formatValidityLabel(days) {
  const d = Number(days || 365);
  if (d === 365) return "1 year";
  if (d === 30) return "30 days (1 month)";
  if (d === 90) return "90 days (3 months)";
  if (d === 180) return "180 days (6 months)";
  if (d % 365 === 0) return `${d / 365} years`;
  return `${d} days`;
}

function getEffectiveValidityDays(conn, categorySlug = null) {
  const settings = getSettings(conn);
  const defDays = Number(settings.default_validity_days || 365) || 365;
  if (categorySlug) {
    const cat = conn.get("SELECT validity_days_override FROM categories WHERE slug = ?", categorySlug);
    if (cat && cat.validity_days_override) return Number(cat.validity_days_override);
  }
  return defDays;
}

function sendNotification(conn, userId, channel, recipient, eventType, subject, message) {
  conn.run(
    `INSERT INTO notifications (user_id, channel, recipient, event_type, subject, message, status, created_at)
     VALUES (?, ?, ?, ?, ?, ?, 'sent', ?)`,
    userId ?? null, channel, recipient, eventType, subject, message, nowUtcIso()
  );
}

function logUserHistory(conn, userId, eventType, summary, details = {}) {
  conn.run(
    "INSERT INTO user_history_logs (user_id, event_type, summary, details_json, created_at) VALUES (?, ?, ?, ?, ?)",
    userId, eventType, summary, JSON.stringify(details || {}), nowUtcIso()
  );
}

function syncExpiredSubscriptions(conn) {
  const now = nowUtcIso();
  const ended = conn.all(
    "SELECT id, user_id, item_type, item_key, item_title, started_at, expires_at FROM subscriptions WHERE status = 'active' AND expires_at <= ?",
    now
  );
  for (const sub of ended) {
    conn.run("UPDATE subscriptions SET status = 'expired' WHERE id = ?", sub.id);
    logUserHistory(
      conn, sub.user_id, "subscription_expired",
      `Subscription period ended: ${sub.item_title} (Expired ${String(sub.expires_at).slice(0, 10)})`,
      { subscription_id: sub.id, item_type: sub.item_type, item_key: sub.item_key, started_at: sub.started_at, expires_at: sub.expires_at }
    );
  }
  return ended.length;
}

function getAllStudentsHistorySummary(conn) {
  syncExpiredSubscriptions(conn);
  const now = nowUtcIso();
  const users = conn.all(
    `SELECT id, full_name, email, mobile, role, district, address, institution_name,
            academic_category, bound_device_label, voucher_balance, is_active, created_at
     FROM users WHERE role IN ('student', 'affiliate') ORDER BY id DESC`
  );
  let activeCnt = 0;
  let expiredOnlyCnt = 0;
  let freeCnt = 0;
  let totalLifetimeRev = 0;

  for (const u of users) {
    const subs = conn.all(
      "SELECT id, item_type, item_key, item_title, status, started_at, expires_at FROM subscriptions WHERE user_id = ? ORDER BY id DESC",
      u.id
    );
    const activeSubs = subs.filter((s) => s.status === "active" && s.expires_at > now);
    const expiredSubs = subs.filter((s) => s.status === "expired" || (s.status === "active" && s.expires_at <= now));
    const totalPaid = Number(conn.get("SELECT COALESCE(SUM(net_amount), 0) AS s FROM payments WHERE user_id = ? AND status = 'paid'", u.id).s || 0);
    const mockCnt = conn.get("SELECT COUNT(*) AS c FROM mock_attempts WHERE user_id = ?", u.id).c;
    const courseCnt = conn.get("SELECT COUNT(*) AS c FROM course_enrollments WHERE user_id = ?", u.id).c;

    let lifecycle = "signed_up_free";
    if (activeSubs.length) {
      lifecycle = "active_subscriber";
      activeCnt += 1;
    } else if (expiredSubs.length || subs.length) {
      lifecycle = "expired_subscriber";
      expiredOnlyCnt += 1;
    } else {
      freeCnt += 1;
    }

    totalLifetimeRev += totalPaid;
    u.lifecycle_status = lifecycle;
    u.active_subs_count = activeSubs.length;
    u.expired_subs_count = expiredSubs.length;
    u.total_subs_count = subs.length;
    u.latest_subscription = subs[0] || null;
    u.total_paid = Math.round(totalPaid * 100) / 100;
    u.mock_attempts_count = mockCnt;
    u.courses_count = courseCnt;
  }

  return {
    metrics: {
      total_registered: users.length,
      active_subscribers: activeCnt,
      expired_subscribers: expiredOnlyCnt,
      free_signups: freeCnt,
      total_lifetime_paid: Math.round(totalLifetimeRev * 100) / 100,
    },
    students: users,
  };
}

function getSingleStudentFullHistory(conn, userId) {
  syncExpiredSubscriptions(conn);
  const u = conn.get(
    `SELECT id, full_name, email, mobile, role, district, address, institution_name,
            academic_category, bound_device_label, bound_device_fp, device_changes_used,
            voucher_balance, is_active, created_at
     FROM users WHERE id = ?`,
    userId
  );
  if (!u) return null;
  const subs = conn.all("SELECT * FROM subscriptions WHERE user_id = ? ORDER BY id DESC", userId);
  const payments = conn.all("SELECT * FROM payments WHERE user_id = ? ORDER BY id DESC", userId);
  const enrollments = conn.all(
    `SELECT e.*, c.title AS course_title, c.slug AS course_slug
     FROM course_enrollments e JOIN courses c ON c.id = e.course_id
     WHERE e.user_id = ? ORDER BY e.id DESC`,
    userId
  );
  const attempts = conn.all(
    `SELECT a.*, m.title AS mock_title
     FROM mock_attempts a JOIN mock_tests m ON m.id = a.mock_test_id
     WHERE a.user_id = ? ORDER BY a.id DESC`,
    userId
  );
  const timeline = conn.all("SELECT * FROM user_history_logs WHERE user_id = ? ORDER BY id DESC", userId).map((t) => {
    const details = JSON.parse(t.details_json || "{}");
    delete t.details_json;
    return Object.assign(t, { details });
  });
  return { student: u, subscriptions: subs, payments, enrollments, mock_attempts: attempts, timeline };
}

// ---- Strict Latest-Year-First PDF Serialization ----
function extractDocumentYearSortKey(doc) {
  const rawYr = translateBanglaDigits(doc.year || "").trim();
  let nums = (rawYr.match(/(?:19|20)\d{2}/g) || []).map(Number);
  if (!nums.length) {
    const titleEn = translateBanglaDigits(doc.title || "");
    nums = (titleEn.match(/(?:19|20)\d{2}/g) || []).map(Number);
  }
  const docId = Number(doc.id || 0);
  if (nums.length) {
    const topYr = Math.max(...nums);
    const mSess = rawYr.match(/((?:19|20)\d{2})\s*[-/]\s*(\d{2})\b/);
    if (mSess) {
      const y1 = Number(mSess[1]);
      let endYr = Math.floor(y1 / 100) * 100 + Number(mSess[2]);
      if (endYr < y1) endYr += 100;
      return [Math.max(topYr, y1), endYr, docId];
    }
    return [topYr, topYr, docId];
  }
  return [0, 0, docId];
}

function sortDocumentsByLatestYear(docs) {
  return [...docs].sort((a, b) => {
    const ka = extractDocumentYearSortKey(a);
    const kb = extractDocumentYearSortKey(b);
    if (kb[0] !== ka[0]) return kb[0] - ka[0];
    if (kb[1] !== ka[1]) return kb[1] - ka[1];
    return kb[2] - ka[2];
  });
}

// ---- Homepage 2x2 Daily BST Rotation ----
function loadHomepageOverrides(conn) {
  try {
    const rows = conn.all("SELECT override_key, pinned_item_key, custom_title, custom_image_url FROM homepage_card_overrides");
    return Object.fromEntries(rows.map((r) => [r.override_key, r]));
  } catch (_) {
    return {};
  }
}

function buildHomeRotationPools() {
  const schC5 = ACADEMIC_TAXONOMY.scholarship.classes["class-5"].subjects.map((s) => ({
    item_key: s.slug,
    title: `Class 5 — ${s.name}`,
    subtitle: `Primary Class 5 Scholarship • ${s.name} Question Bank`,
    url: `/scholarship/class-5#subj-${s.slug}`,
    image: `/api/home-card-art/scholarship-c5/${s.slug}`,
    category_badge: "Class 5",
  }));
  const schC8 = ACADEMIC_TAXONOMY.scholarship.classes["class-8"].subjects.map((s) => ({
    item_key: s.slug,
    title: `Class 8 — ${s.name}`,
    subtitle: `Junior Class 8 Scholarship • ${s.name} Question Bank`,
    url: `/scholarship/class-8#subj-${s.slug}`,
    image: `/api/home-card-art/scholarship-c8/${s.slug}`,
    category_badge: "Class 8",
  }));

  const groupDefs = [
    ["common-subjects", "Common Subjects"],
    ["science", "Science"],
    ["commerce", "Commerce"],
    ["arts", "Arts"],
  ];
  const sscPools = {};
  const hscPools = {};
  const sscTpPools = {};
  const hscTpPools = {};

  for (const [gslug, glabel] of groupDefs) {
    sscPools[gslug] = ACADEMIC_TAXONOMY.ssc.groups[gslug].subjects.map((s) => ({
      item_key: s.slug,
      title: `${glabel} — ${s.name}`,
      subtitle: `SSC 2026 All Boards • ${s.name} Questions & Solutions`,
      url: `/ssc/${gslug}/2026#subj-${s.slug}`,
      image: `/api/home-card-art/ssc-${gslug}/${s.slug}`,
      category_badge: glabel,
    }));
    hscPools[gslug] = ACADEMIC_TAXONOMY.hsc.groups[gslug].subjects.map((s) => ({
      item_key: s.slug,
      title: `${glabel} — ${s.name}`,
      subtitle: `HSC 2026 All Boards • ${s.name} Questions & Solutions`,
      url: `/hsc/${gslug}/2026#subj-${s.slug}`,
      image: `/api/home-card-art/hsc-${gslug}/${s.slug}`,
      category_badge: glabel,
    }));
    sscTpPools[gslug] = TEST_PAPER_LEVELS["ssc-test-paper"].groups[gslug].subjects.map((s) => ({
      item_key: s.slug,
      title: `${glabel} — ${s.name}`,
      subtitle: "SSC Test Paper • CQ, MCQ & Verified Answers",
      url: `/ssc-test-paper/${gslug}/${s.slug}#questions-pdfs`,
      image: `/api/test-paper-banner/ssc-test-paper/${gslug}/${s.slug}`,
      category_badge: glabel,
    }));
    hscTpPools[gslug] = TEST_PAPER_LEVELS["hsc-test-paper"].groups[gslug].subjects.map((s) => ({
      item_key: s.slug,
      title: `${glabel} — ${s.name}`,
      subtitle: "HSC Test Paper • CQ, MCQ & Verified Answers",
      url: `/hsc-test-paper/${gslug}/${s.slug}#questions-pdfs`,
      image: `/api/test-paper-banner/hsc-test-paper/${gslug}/${s.slug}`,
      category_badge: glabel,
    }));
  }

  const admYears = ["2026", "2025", "2024"];
  const allUnis = Object.values(ADMISSION_UNIVERSITIES);
  const admGeneral = [];
  const admEngineering = [];
  admYears.forEach((yr, yIdx) => {
    for (const u of allUnis.filter((x) => x.group_slug === "general-universities")) {
      admGeneral.push({
        item_key: `${u.slug}-${yr}`,
        title: `${u.name} (${yr})`,
        subtitle: `${u.bn} • ${u.units.length} Admission Units`,
        url: `${u.route}?year=${yr}#questions-pdfs`,
        image: u.slides[yIdx % u.slides.length].image_url,
        category_badge: "General University",
      });
    }
    for (const u of allUnis.filter((x) => x.group_slug === "engineering-universities")) {
      admEngineering.push({
        item_key: `${u.slug}-${yr}`,
        title: `${u.name} (${yr})`,
        subtitle: `${u.bn} • Engineering Question Bank & Solutions`,
        url: `${u.route}?year=${yr}#questions-pdfs`,
        image: u.slides[yIdx % u.slides.length].image_url,
        category_badge: "Engineering University",
      });
    }
  });

  const medUni = ADMISSION_UNIVERSITIES.medical;
  const admMedical = medUni.slides.slice(0, 15).map((sl, idx) => {
    const yr = admYears[idx % admYears.length];
    return {
      item_key: `medical-${idx}-${yr}`,
      title: `${sl.title} — Medical (${yr})`,
      subtitle: `MBBS & BDS Admission Question Bank • Session ${yr}`,
      url: `${medUni.route}?year=${yr}#questions-pdfs`,
      image: sl.image_url,
      category_badge: "Medical",
    };
  });

  const agriUni = ADMISSION_UNIVERSITIES["agricultural-universities"];
  const admAgri = agriUni.slides.map((sl, idx) => {
    const yr = admYears[idx % admYears.length];
    return {
      item_key: `acas-${idx}-${yr}`,
      title: `${sl.title} (${yr})`,
      subtitle: `ACAS Agricultural Cluster Admission • Session ${yr}`,
      url: `${agriUni.route}?year=${yr}#questions-pdfs`,
      image: sl.image_url,
      category_badge: "Agricultural University",
    };
  });

  const gjPool = (catSlug, badgeLabel, prefixFilter = null) =>
    Object.values(GOVT_JOB_PAGES)
      .filter((pg) => pg.category_slug === catSlug && (!prefixFilter || pg.page_key.startsWith(prefixFilter)))
      .map((pg) => ({
        item_key: pg.page_key,
        title: pg.title,
        subtitle: `${pg.section_title} • Protected View-Only PDFs`,
        url: `${pg.route}#questions-pdfs`,
        image: pg.banner_url,
        category_badge: badgeLabel,
      }));

  return {
    "scholarship:class-5": schC5,
    "scholarship:class-8": schC8,
    ssc: sscPools,
    hsc: hscPools,
    ssc_test_paper: sscTpPools,
    hsc_test_paper: hscTpPools,
    admission: { general: admGeneral, engineering: admEngineering, medical: admMedical, agricultural: admAgri },
    govt_job: {
      bcs: gjPool("bcs", "BCS"),
      "bank-job": gjPool("bank-job", "Bank Job"),
      teacher: gjPool("teacher", "Teacher"),
      police: gjPool("police-nsi", "Police", "police-and-nsi/police/"),
    },
  };
}

function pickDailyCard(slotKey, pool, dayIdx, slotOffset, overrides, excludeKey = null) {
  if (!pool || !pool.length) return {};
  const slotOv = overrides[slotKey] || {};
  const pinnedKey = String(slotOv.pinned_item_key || "").trim();
  let chosen = null;
  let rotationMode = "auto_bst";
  let activeIdx = 0;

  if (pinnedKey) {
    const foundIdx = pool.findIndex((it) => it.item_key === pinnedKey);
    if (foundIdx >= 0) {
      chosen = Object.assign({}, pool[foundIdx]);
      activeIdx = foundIdx;
      rotationMode = "pinned";
    }
  }
  if (!chosen) {
    activeIdx = ((dayIdx + slotOffset) % pool.length + pool.length) % pool.length;
    if (excludeKey && pool.length > 1 && pool[activeIdx].item_key === excludeKey) {
      activeIdx = (activeIdx + 1) % pool.length;
    }
    chosen = Object.assign({}, pool[activeIdx]);
  }

  const itemOv = overrides[`item:${slotKey}:${chosen.item_key}`] || {};
  const title = String(itemOv.custom_title || slotOv.custom_title || "").trim() || chosen.title;
  const img = String(itemOv.custom_image_url || slotOv.custom_image_url || "").trim() || chosen.image;

  return {
    slot_key: slotKey,
    item_key: chosen.item_key,
    title,
    subtitle: chosen.subtitle,
    url: chosen.url,
    photocard_image: img,
    category_badge: chosen.category_badge,
    rotation_mode: rotationMode,
    rotation_pool_size: pool.length,
    rotation_active_index: activeIdx,
    is_paid: true,
    bullets: [
      chosen.subtitle,
      rotationMode === "pinned" ? "📌 Admin Pinned • View-Only PDF" : "🔄 Daily 12:00 AM BST Rotated Card",
    ],
  };
}

function getHomepageData(conn, dayOffset = 0) {
  const off = Number(dayOffset || 0);
  const dayIdx = bstDayIndex() + off;
  const bst = nowBstParts();
  const secondsUntilRotation = Math.max(1, 86400 - bst.secondsSinceMidnight);
  const pools = buildHomeRotationPools();
  const overrides = loadHomepageOverrides(conn);

  const c5_1 = pickDailyCard("scholarship:class-5:1", pools["scholarship:class-5"], dayIdx * 2, 0, overrides);
  const c5_2 = pickDailyCard("scholarship:class-5:2", pools["scholarship:class-5"], dayIdx * 2, 1, overrides, c5_1.item_key);
  const c8_1 = pickDailyCard("scholarship:class-8:1", pools["scholarship:class-8"], dayIdx * 2, 2, overrides);
  const c8_2 = pickDailyCard("scholarship:class-8:2", pools["scholarship:class-8"], dayIdx * 2, 3, overrides, c8_1.item_key);

  const groupsSeq = ["common-subjects", "science", "commerce", "arts"];
  const sscCards = groupsSeq.map((g, i) => pickDailyCard(`ssc:${g}`, pools.ssc[g], dayIdx, i, overrides));
  const hscCards = groupsSeq.map((g, i) => pickDailyCard(`hsc:${g}`, pools.hsc[g], dayIdx, i, overrides));
  const admissionCards = [
    pickDailyCard("admission:general", pools.admission.general, dayIdx, 0, overrides),
    pickDailyCard("admission:engineering", pools.admission.engineering, dayIdx, 1, overrides),
    pickDailyCard("admission:medical", pools.admission.medical, dayIdx, 2, overrides),
    pickDailyCard("admission:agricultural", pools.admission.agricultural, dayIdx, 3, overrides),
  ];
  const sscTpCards = groupsSeq.map((g, i) => pickDailyCard(`ssc-test-paper:${g}`, pools.ssc_test_paper[g], dayIdx, i + 1, overrides));
  const hscTpCards = groupsSeq.map((g, i) => pickDailyCard(`hsc-test-paper:${g}`, pools.hsc_test_paper[g], dayIdx, i + 2, overrides));

  const govtMeta = [
    ["govt-job:bcs", "bcs", "bcs", "", 0],
    ["govt-job:bank-job", "bank-job", "bank-job", "", 1],
    ["govt-job:teacher", "teacher", "teacher", "", 2],
    ["govt-job:police", "police", "police-nsi", "police", 3],
  ];
  const govtCards = govtMeta.map(([skey, pkey, cslug, subc, slotOff]) => {
    const card = pickDailyCard(skey, pools.govt_job[pkey], dayIdx, slotOff, overrides);
    card.category_slug = cslug;
    card.sub_category = subc;
    return card;
  });

  const fixedSlugs = ["web-development-with-ai", "cyber-security", "python", "microsoft-office"];
  const courseRows = conn.all(
    `SELECT id, slug, title, subtitle, badge, instructor, duration, level, price, photocard_image
     FROM courses WHERE slug IN ('web-development-with-ai', 'cyber-security', 'python', 'microsoft-office')`
  );
  const bySlug = Object.fromEntries(courseRows.map((c) => [c.slug, c]));
  const courses = fixedSlugs.filter((s) => bySlug[s]).map((sl) => {
    const c = Object.assign({}, bySlug[sl]);
    c.url = `/others/courses/${c.slug}`;
    c.category_badge = c.badge || "Career Course";
    c.bullets = [`${c.duration} • ${c.level}`, `Instant Enrollment • ৳${Math.trunc(c.price)} BDT`];
    return c;
  });

  const stories = conn.all(
    "SELECT id, student_name, institution, achievement_quote, badge, thumbnail_url, video_url, display_order FROM success_stories WHERE is_active = 1 ORDER BY display_order ASC, id ASC"
  );

  return {
    bst_date: bst.dateStr,
    bst_time: bst.timeStr,
    bst_day_index: dayIdx,
    seconds_until_rotation: secondsUntilRotation,
    success_stories: stories,
    sections: {
      scholarship: [c5_1, c5_2, c8_1, c8_2],
      ssc: sscCards,
      hsc: hscCards,
      admission: admissionCards,
      ssc_test_paper: sscTpCards,
      hsc_test_paper: hscTpCards,
      test_papers: sscTpCards,
      govt_job: govtCards,
      others: courses,
    },
  };
}

function getAdminHomepageRotationCatalog(conn) {
  const pools = buildHomeRotationPools();
  const overrides = loadHomepageOverrides(conn);
  const defs = [
    ["scholarship:class-5:1", "Scholarship — Card 1 (Class 5 Slot A)", pools["scholarship:class-5"]],
    ["scholarship:class-5:2", "Scholarship — Card 2 (Class 5 Slot B)", pools["scholarship:class-5"]],
    ["scholarship:class-8:1", "Scholarship — Card 3 (Class 8 Slot A)", pools["scholarship:class-8"]],
    ["scholarship:class-8:2", "Scholarship — Card 4 (Class 8 Slot B)", pools["scholarship:class-8"]],
    ["ssc:common-subjects", "SSC — Common Subjects", pools.ssc["common-subjects"]],
    ["ssc:science", "SSC — Science", pools.ssc.science],
    ["ssc:commerce", "SSC — Commerce", pools.ssc.commerce],
    ["ssc:arts", "SSC — Arts", pools.ssc.arts],
    ["hsc:common-subjects", "HSC — Common Subjects", pools.hsc["common-subjects"]],
    ["hsc:science", "HSC — Science", pools.hsc.science],
    ["hsc:commerce", "HSC — Commerce", pools.hsc.commerce],
    ["hsc:arts", "HSC — Arts", pools.hsc.arts],
    ["admission:general", "Admission Test — General University", pools.admission.general],
    ["admission:engineering", "Admission Test — Engineering University", pools.admission.engineering],
    ["admission:medical", "Admission Test — Medical", pools.admission.medical],
    ["admission:agricultural", "Admission Test — Agricultural University", pools.admission.agricultural],
    ["ssc-test-paper:common-subjects", "SSC Test Paper — Common Subjects", pools.ssc_test_paper["common-subjects"]],
    ["ssc-test-paper:science", "SSC Test Paper — Science", pools.ssc_test_paper.science],
    ["ssc-test-paper:commerce", "SSC Test Paper — Commerce", pools.ssc_test_paper.commerce],
    ["ssc-test-paper:arts", "SSC Test Paper — Arts", pools.ssc_test_paper.arts],
    ["hsc-test-paper:common-subjects", "HSC Test Paper — Common Subjects", pools.hsc_test_paper["common-subjects"]],
    ["hsc-test-paper:science", "HSC Test Paper — Science", pools.hsc_test_paper.science],
    ["hsc-test-paper:commerce", "HSC Test Paper — Commerce", pools.hsc_test_paper.commerce],
    ["hsc-test-paper:arts", "HSC Test Paper — Arts", pools.hsc_test_paper.arts],
    ["govt-job:bcs", "Govt. Job — BCS", pools.govt_job.bcs],
    ["govt-job:bank-job", "Govt. Job — Bank Job", pools.govt_job["bank-job"]],
    ["govt-job:teacher", "Govt. Job — Teacher", pools.govt_job.teacher],
    ["govt-job:police", "Govt. Job — Police", pools.govt_job.police],
  ];
  return {
    slots: defs.map(([skey, slabel, pool]) => {
      const ov = overrides[skey] || {};
      return {
        slot_key: skey,
        label: slabel,
        pinned_item_key: ov.pinned_item_key || "",
        custom_title: ov.custom_title || "",
        custom_image_url: ov.custom_image_url || "",
        items: pool.map((it) => ({ item_key: it.item_key, title: it.title })),
      };
    }),
    overrides,
  };
}

function buildDocumentDeepLink(doc) {
  const cat = doc.category_slug;
  const sub = String(doc.sub_category || "").trim().toLowerCase();
  const subj = String(doc.subject || "").trim().toLowerCase();
  const yr = doc.year || "2026";
  if (cat === "scholarship") {
    if (sub === "class-5" || sub === "class-8") return `/scholarship/${sub}${subj ? `#subj-${subj}` : `#doc-${doc.slug}`}`;
    return `/scholarship#doc-${doc.slug}`;
  }
  if (cat === "ssc-test-paper" || cat === "hsc-test-paper") {
    const psec = String(doc.paper_section || "").trim().toLowerCase();
    if (psec && ["common-subjects", "science", "commerce", "arts"].includes(sub) && subj) {
      return `/${cat}/${sub}/${subj}#sec-${psec}`;
    }
    if (["common-subjects", "science", "commerce", "arts"].includes(sub)) {
      const lvl = cat === "ssc-test-paper" ? "ssc" : "hsc";
      return `/${lvl}/${sub}/${yr}${subj ? `#subj-${subj}` : `#doc-${doc.slug}`}`;
    }
    return `/test-paper/${cat}#doc-${doc.slug}`;
  }
  if (cat === "university-admission") {
    if (ADMISSION_UNIVERSITIES[sub]) return `${ADMISSION_UNIVERSITIES[sub].route}${subj ? `#subj-${subj}` : `#doc-${doc.slug}`}`;
    return `/university-admission#doc-${doc.slug}`;
  }
  if (cat === "police-nsi" && sub === "police" && !subj) return `/govt-job/police-nsi/police#doc-${doc.slug}`;
  if (sub) {
    const routeCat = cat === "police-nsi" ? "police-and-nsi" : cat;
    const cands = [sub === "post" ? `/govt-job/${routeCat}/${subj}` : `/govt-job/${routeCat}/${sub}/${subj}`, `/govt-job/${routeCat}/${sub}`];
    for (const cand of cands) {
      if (GOVT_JOB_PAGES[cand]) return `${cand}#questions-pdfs`;
    }
  }
  return `/govt-job/${cat}#doc-${doc.slug}`;
}

function hasActiveSubscription(conn, userId, itemType, itemKey) {
  if (!userId) return false;
  const row = conn.get(
    "SELECT id FROM subscriptions WHERE user_id = ? AND item_type = ? AND item_key = ? AND status = 'active' AND expires_at > ? LIMIT 1",
    userId, itemType, itemKey, nowUtcIso()
  );
  return row !== null;
}

function isDocumentPayable(doc) {
  if (!doc) return true;
  return Boolean(doc.is_paid) || Number(doc.price || 0) > 0;
}

function userCanAccessDocument(conn, user, doc) {
  if (!isDocumentPayable(doc)) return true;
  if (!user) return false;
  if (user.role === "admin" || user.role === "editor") return true;
  if (hasActiveSubscription(conn, user.id, "category_sub", doc.category_slug)) return true;
  if (hasActiveSubscription(conn, user.id, "document", doc.slug)) return true;
  return false;
}

function userHasCourseAccess(conn, user, courseId, courseSlug) {
  if (!user) return false;
  if (user.role === "admin" || user.role === "editor") return true;
  const enr = conn.get("SELECT id FROM course_enrollments WHERE user_id = ? AND course_id = ? AND status = 'active'", user.id, courseId);
  if (!enr) return false;
  const anySub = conn.get("SELECT id FROM subscriptions WHERE user_id = ? AND item_type = 'course' AND item_key = ? LIMIT 1", user.id, courseSlug);
  if (anySub && !hasActiveSubscription(conn, user.id, "course", courseSlug)) return false;
  return true;
}

function round2(n) {
  return Math.round(Number(n || 0) * 100) / 100;
}

function calculateCheckoutQuote(conn, user, itemType, itemKey, refCode = null, couponCode = null, useVoucher = false) {
  const settings = getSettings(conn);
  const currency = settings.currency || "BDT";
  const currencySymbol = settings.currency_symbol || "৳";
  let baseAmount = 0;
  let itemTitle = "";
  let categorySlug = null;
  let validityDays = getEffectiveValidityDays(conn, null);

  if (itemType === "category_sub") {
    const cat = conn.get("SELECT * FROM categories WHERE slug = ?", itemKey);
    if (!cat) return [null, "Category not found"];
    baseAmount = Number(cat.subscription_price);
    categorySlug = cat.slug;
    validityDays = getEffectiveValidityDays(conn, categorySlug);
    itemTitle = `${cat.name} Subscription (${formatValidityLabel(validityDays)})`;
  } else if (itemType === "mock_package") {
    const mp = conn.get("SELECT * FROM mock_packages WHERE category_slug = ? AND is_active = 1", itemKey);
    const cat = conn.get("SELECT * FROM categories WHERE slug = ?", itemKey);
    if (!mp && !cat) return [null, "Mock Test category not found"];
    baseAmount = mp ? Number(mp.price) : Number(cat.mock_test_price);
    const pkgName = mp ? mp.name : cat.name;
    categorySlug = itemKey;
    validityDays = getEffectiveValidityDays(conn, categorySlug);
    itemTitle = `${pkgName} Mock Test Package`;
  } else if (itemType === "course") {
    const course = conn.get("SELECT * FROM courses WHERE slug = ?", itemKey);
    if (!course) return [null, "Course not found"];
    baseAmount = Number(course.price);
    categorySlug = "courses";
    itemTitle = `Course: ${course.title}`;
  } else if (itemType === "document") {
    const doc = conn.get("SELECT * FROM documents WHERE slug = ?", itemKey);
    if (!doc) return [null, "Document not found"];
    baseAmount = Number(doc.price || 149);
    categorySlug = doc.category_slug;
    validityDays = getEffectiveValidityDays(conn, categorySlug);
    itemTitle = doc.title;
  } else {
    return [null, "Unsupported item type"];
  }

  let subscriberDiscount = 0;
  let subscriberDiscountApplied = false;
  if (itemType === "mock_package" && user && hasActiveSubscription(conn, user.id, "category_sub", categorySlug)) {
    subscriberDiscount = round2(baseAmount * 0.30);
    subscriberDiscountApplied = true;
  }

  let affiliate = null;
  let affiliateDiscount = 0;
  let affiliateNote = "";
  const lookupCoupon = String(couponCode || "").trim().toUpperCase();
  const lookupRef = String(refCode || "").trim().toUpperCase();

  if (lookupCoupon) {
    affiliate = conn.get("SELECT * FROM affiliates WHERE UPPER(coupon_code) = ? AND status = 'approved'", lookupCoupon);
    if (!affiliate) affiliateNote = "Coupon code not found or inactive.";
  } else if (lookupRef) {
    affiliate = conn.get("SELECT * FROM affiliates WHERE UPPER(ref_code) = ? AND status = 'approved'", lookupRef);
  }

  if (affiliate) {
    if (user && affiliate.user_id === user.id) {
      affiliate = null;
      affiliateNote = "Self-referral is strictly blocked under prosnobd Affiliate Rules.";
    } else {
      const dtype = affiliate.buyer_discount_type_override || settings.affiliate_buyer_discount_type || "percent";
      const dval = affiliate.buyer_discount_value_override != null
        ? Number(affiliate.buyer_discount_value_override)
        : Number(settings.affiliate_buyer_discount_value || 10);
      affiliateDiscount = dtype === "fixed" ? Math.min(baseAmount, round2(dval)) : round2(baseAmount * (dval / 100));
      affiliateNote = `Affiliate buyer discount applied (${affiliate.coupon_code || affiliate.ref_code})`;
    }
  }

  const stackingRule = settings.affiliate_discount_stacking || "stack";
  if (subscriberDiscountApplied && affiliateDiscount > 0) {
    if (stackingRule === "best_only") {
      if (subscriberDiscount >= affiliateDiscount) {
        affiliateDiscount = 0;
        affiliateNote = "30% Subscriber Discount applied (best single discount rule).";
      } else {
        subscriberDiscount = 0;
        subscriberDiscountApplied = false;
      }
    } else if (stackingRule === "subscriber_only") {
      affiliateDiscount = 0;
      affiliateNote = "30% Subscriber Discount applied (stacking disabled by Admin).";
    }
  }

  const subtotal = Math.max(0, round2(baseAmount - subscriberDiscount - affiliateDiscount));
  let voucherUsed = 0;
  if (useVoucher && user && Number(user.voucher_balance || 0) > 0) {
    voucherUsed = Math.min(subtotal, Number(user.voucher_balance));
  }
  const netAmount = Math.max(0, round2(subtotal - voucherUsed));
  const validityLabel = formatValidityLabel(validityDays);

  return [{
    item_type: itemType,
    item_key: itemKey,
    item_title: itemTitle,
    category_slug: categorySlug,
    currency,
    currency_symbol: currencySymbol,
    base_amount: baseAmount,
    subscriber_discount: subscriberDiscount,
    subscriber_discount_applied: subscriberDiscountApplied,
    affiliate_discount: affiliateDiscount,
    affiliate_id: affiliate ? affiliate.id : null,
    affiliate_ref: affiliate ? affiliate.ref_code : null,
    coupon_code: affiliate && lookupCoupon ? affiliate.coupon_code : (affiliate ? lookupCoupon || null : null),
    affiliate_note: affiliateNote,
    stacking_rule: stackingRule,
    voucher_used: voucherUsed,
    net_amount: netAmount,
    validity_days: validityDays,
    validity_label: validityLabel,
    mandatory_notes: [
      `This subscription is valid for ${validityLabel}.`,
      "Accessible by one device only. Changing to a new device requires permission from prosnobd.",
    ],
  }, null];
}

function completePaymentAndGrantAccess(conn, user, quote, gateway, enrollForm = null) {
  const now = nowUtcIso();
  const trxId = generateTrxId("PBD");
  const settings = getSettings(conn);

  if (quote.voucher_used > 0) {
    conn.run("UPDATE users SET voucher_balance = MAX(0, voucher_balance - ?) WHERE id = ?", quote.voucher_used, user.id);
  }

  const payRes = conn.run(
    `INSERT INTO payments (
      trx_id, user_id, item_type, item_key, item_title, category_slug,
      base_amount, subscriber_discount, affiliate_discount, voucher_used, net_amount,
      currency, gateway, status, affiliate_id, coupon_code, terms_accepted, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'paid', ?, ?, 1, ?)`,
    trxId, user.id, quote.item_type, quote.item_key, quote.item_title, quote.category_slug,
    quote.base_amount, quote.subscriber_discount, quote.affiliate_discount, quote.voucher_used, quote.net_amount,
    quote.currency, gateway, quote.affiliate_id, quote.coupon_code, now
  );
  const paymentId = payRes.lastInsertRowid;

  const expiresAt = nowUtcIso(Number(quote.validity_days || 365) * 86400 * 1000);
  conn.run(
    `INSERT INTO subscriptions (user_id, item_type, item_key, item_title, category_slug, status, started_at, expires_at, payment_id)
     VALUES (?, ?, ?, ?, ?, 'active', ?, ?, ?)`,
    user.id, quote.item_type, quote.item_key, quote.item_title, quote.category_slug, now, expiresAt, paymentId
  );

  if (quote.item_type === "course") {
    const course = conn.get("SELECT id FROM courses WHERE slug = ?", quote.item_key);
    if (course) {
      const ef = enrollForm || {};
      conn.run(
        `INSERT INTO course_enrollments (user_id, course_id, student_name, student_mobile, student_email, completed_lessons_json, status, enrolled_at)
         VALUES (?, ?, ?, ?, ?, '[]', 'active', ?)
         ON CONFLICT(user_id, course_id) DO UPDATE SET status='active', enrolled_at=excluded.enrolled_at`,
        user.id, course.id, ef.full_name || user.full_name, ef.mobile || user.mobile, ef.email || user.email, now
      );
    }
  }

  if (quote.affiliate_id && quote.net_amount > 0) {
    const aff = conn.get("SELECT * FROM affiliates WHERE id = ?", quote.affiliate_id);
    if (aff && aff.status === "approved") {
      const rate = aff.commission_rate_override != null
        ? Number(aff.commission_rate_override)
        : Number(settings.affiliate_commission_rate || 15);
      const commAmt = round2(quote.net_amount * (rate / 100));
      const holdDays = Number(settings.affiliate_hold_days || 8) || 8;
      const maturesAt = nowUtcIso(holdDays * 86400 * 1000);
      conn.run(
        `INSERT INTO affiliate_commissions (affiliate_id, payment_id, buyer_user_id, net_sale_amount, commission_rate, commission_amount, status, matures_at, created_at)
         VALUES (?, ?, ?, ?, ?, ?, 'pending', ?, ?)`,
        aff.id, paymentId, user.id, quote.net_amount, rate, commAmt, maturesAt, now
      );
    }
  }

  sendNotification(
    conn, user.id, "email+sms", `${user.email || ""} / ${user.mobile}`, "payment_confirmed",
    `Payment Confirmed — ${quote.item_title}`,
    `Thank you! Your payment of ${quote.currency} ${quote.net_amount.toFixed(2)} via ${gateway} (TrxID: ${trxId}) is verified. Instant access granted for ${quote.validity_label}.`
  );

  logUserHistory(
    conn, user.id, quote.item_type === "course" ? "course_enrolled" : "subscription_started",
    `Unlocked ${quote.item_title} (${quote.currency} ${quote.net_amount.toFixed(2)} via ${gateway}, TrxID: ${trxId}) — valid until ${expiresAt.slice(0, 10)}`,
    { payment_id: paymentId, trx_id: trxId, item_type: quote.item_type, item_key: quote.item_key, net_amount: quote.net_amount, gateway, expires_at: expiresAt }
  );

  return { payment_id: paymentId, trx_id: trxId, expires_at: expiresAt, net_amount: quote.net_amount };
}

function evaluateRefundEligibility(conn, userId, payment) {
  const blocked = [];
  const hoursElapsed = (Date.now() - Date.parse(payment.created_at)) / 3600000;
  if (hoursElapsed > 48) blocked.push(`Request submitted after 48 hours (${hoursElapsed.toFixed(1)}h elapsed).`);

  if (payment.item_type === "category_sub" || payment.item_type === "document") {
    const viewed = conn.get(
      "SELECT COUNT(*) AS c FROM pdf_view_logs WHERE user_id = ? AND category_slug = ? AND viewed_at >= ?",
      userId, payment.category_slug || "", payment.created_at
    ).c;
    if (viewed > 0) blocked.push(`User has already opened/viewed ${viewed} paid PDF(s).`);
  }
  if (payment.item_type === "mock_package") {
    const att = conn.get(
      "SELECT COUNT(*) AS c FROM mock_attempts WHERE user_id = ? AND category_slug = ? AND submitted_at >= ?",
      userId, payment.category_slug || "", payment.created_at
    ).c;
    if (att > 0) blocked.push(`User has already attempted ${att} Mock Test(s) under this package.`);
  }
  if (payment.item_type === "course") {
    const course = conn.get("SELECT id FROM courses WHERE slug = ?", payment.item_key);
    if (course) {
      const enr = conn.get("SELECT completed_lessons_json, certificate_earned FROM course_enrollments WHERE user_id = ? AND course_id = ?", userId, course.id);
      if (enr) {
        const done = JSON.parse(enr.completed_lessons_json || "[]");
        if (done.length > 5) blocked.push(`User has completed ${done.length} paid course videos (limit: 5).`);
        if (enr.certificate_earned) blocked.push("User has already earned the Course Certificate.");
      }
    }
  }
  return [blocked.length === 0, blocked.length ? blocked.join("; ") : "Eligible under 48-hour policy checks."];
}

function runExpiryReminders(conn) {
  const nowIso = nowUtcIso();
  const in7Days = nowUtcIso(7 * 86400 * 1000);
  const subs = conn.all(
    `SELECT s.*, u.email, u.mobile, u.full_name
     FROM subscriptions s JOIN users u ON u.id = s.user_id
     WHERE s.status = 'active' AND s.expires_at > ? AND s.expires_at <= ?`,
    nowIso, in7Days
  );
  let count = 0;
  for (const s of subs) {
    const exists = conn.get(
      "SELECT id FROM notifications WHERE user_id = ? AND event_type = 'expiry_reminder' AND subject LIKE ?",
      s.user_id, `%${s.item_title}%`
    );
    if (!exists) {
      sendNotification(
        conn, s.user_id, "email+sms", `${s.email || ""} / ${s.mobile}`, "expiry_reminder",
        `Subscription Expiring Soon — ${s.item_title}`,
        `Dear ${s.full_name}, your subscription '${s.item_title}' expires on ${String(s.expires_at).slice(0, 10)}. Renew on www.prosnobd.com to continue uninterrupted access.`
      );
      count += 1;
    }
  }
  return count;
}

function matureEligibleCommissions(conn) {
  conn.run("UPDATE affiliate_commissions SET status = 'matured' WHERE status = 'pending' AND matures_at <= ?", nowUtcIso());
}

module.exports = {
  getSettings,
  formatValidityLabel,
  getEffectiveValidityDays,
  sendNotification,
  logUserHistory,
  syncExpiredSubscriptions,
  getAllStudentsHistorySummary,
  getSingleStudentFullHistory,
  extractDocumentYearSortKey,
  sortDocumentsByLatestYear,
  getHomepageData,
  getAdminHomepageRotationCatalog,
  buildDocumentDeepLink,
  hasActiveSubscription,
  isDocumentPayable,
  userCanAccessDocument,
  userHasCourseAccess,
  calculateCheckoutQuote,
  completePaymentAndGrantAccess,
  evaluateRefundEligibility,
  runExpiryReminders,
  matureEligibleCommissions,
};
