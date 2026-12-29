"use strict";
/**
 * SSR SEO Shell, HTML escaping, URL helpers, and Dynamic SVG Generators for prosnobd (Node.js)
 */
const path = require("node:path");
const {
  ACADEMIC_TAXONOMY,
  SITE_URL,
  SUPABASE_ANON_KEY,
  SUPABASE_PDF_BUCKET,
  SUPABASE_URL,
} = require("./config");
const { ADMISSION_ROUTE_MAP, ADMISSION_UNIVERSITIES } = require("./admission_config");
const { TEST_PAPER_LEVELS } = require("./test_paper_config");
const { GOVT_JOB_PAGES } = require("./govt_job_config");
const { getHomepageData } = require("./services");

const ROUTE_TO_CATEGORY = {
  "/scholarship": ["scholarship", ""],
  "/ssc": ["ssc-test-paper", ""],
  "/hsc": ["hsc-test-paper", ""],
  "/test-papers/ssc": ["ssc-test-paper", ""],
  "/test-papers/hsc": ["hsc-test-paper", ""],
  "/university-admission": ["university-admission", ""],
  "/govt-job/bcs": ["bcs", ""],
  "/govt-job/bank-job": ["bank-job", ""],
  "/govt-job/teacher": ["teacher", ""],
  "/govt-job/judge": ["judge", ""],
  "/govt-job/engineer": ["engineer", ""],
  "/govt-job/bpsc": ["bpsc", ""],
  "/govt-job/police-nsi": ["police-nsi", ""],
  "/govt-job/police-and-nsi": ["police-nsi", ""],
  "/govt-job/police-nsi/police": ["police-nsi", "police"],
  "/govt-job/nbr": ["nbr", ""],
  "/govt-job/power-sector": ["power-sector", ""],
  "/govt-job/acc": ["acc", ""],
};

function escapeHtml(str) {
  return String(str == null ? "" : str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function safeJsonParse(raw, fallback) {
  try {
    return JSON.parse(raw || "");
  } catch (_) {
    return fallback;
  }
}

function sanitizeFilename(name, allowedExts) {
  let base = path.basename(String(name || "file"));
  base = base.replace(/[^a-zA-Z0-9._-]/g, "_");
  let ext = path.extname(base).toLowerCase();
  if (!allowedExts.includes(ext)) {
    ext = allowedExts[0];
    base = path.basename(base, path.extname(base)) + ext;
  }
  return `${Math.floor(Date.now() / 1000)}_${base}`;
}

function normalizeVideoEmbedUrl(rawUrl) {
  const u = String(rawUrl || "").trim();
  if (!u) return "";
  const mYt = u.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
  if (mYt) return `https://www.youtube.com/embed/${mYt[1]}?rel=0&modestbranding=1`;
  const mVm = u.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (mVm) return `https://player.vimeo.com/video/${mVm[1]}`;
  const mGd = u.match(/drive\.google\.com\/file\/d\/([A-Za-z0-9_-]+)/);
  if (mGd) return `https://drive.google.com/file/d/${mGd[1]}/preview`;
  return u;
}

function buildSeoMeta(conn, reqPath) {
  const meta = {
    title: "prosnobd — Bangladesh's Smart Exam, Question Bank & Career Portal",
    description:
      "Access view-only question banks, SSC/HSC test papers, University Admission, BCS, Bank Job, Teacher, Police & NSI, Courses & live OMR Mock Tests in Bangladesh.",
    image: "/static/images/prosnobd-ad-banner.png",
    url: `${SITE_URL}${reqPath}`,
    noindex: false,
  };

  if (reqPath === "/" || reqPath === "") {
    const hp = getHomepageData(conn);
    const govtCards = hp.sections.govt_job || [];
    if (govtCards.length) {
      meta.image = govtCards[0].photocard_image;
      const titles = govtCards.slice(0, 2).map((c) => c.title).join(", ");
      meta.description = `Today's Featured (${hp.bst_date}): ${titles} — plus Scholarship, SSC/HSC Test Papers, University Admission, Career Courses & OMR Mock Tests on prosnobd.`;
    }
    return meta;
  }

  if (ROUTE_TO_CATEGORY[reqPath]) {
    const [catSlug, sub] = ROUTE_TO_CATEGORY[reqPath];
    const cat = conn.get("SELECT * FROM categories WHERE slug = ?", catSlug);
    if (cat) {
      const label = sub === "police" ? "Police (Police & NSI)" : cat.name;
      meta.title = `${label} Question Bank, PDFs & Mock Tests — prosnobd`;
      meta.description = cat.description || meta.description;
      if (["bcs", "bank-job", "teacher", "police-nsi"].includes(catSlug)) {
        const hp = getHomepageData(conn);
        for (const gc of hp.sections.govt_job || []) {
          if (gc.category_slug === catSlug && (!sub || gc.sub_category === sub)) {
            meta.image = gc.photocard_image;
            meta.title = `${gc.title} | ${label} — prosnobd`;
            break;
          }
        }
      } else {
        meta.image = cat.hero_image || meta.image;
      }
    }
    return meta;
  }

  if (reqPath.startsWith("/others/courses/")) {
    const slug = reqPath.slice("/others/courses/".length).replace(/^\/+|\/+$/g, "");
    const course = conn.get("SELECT * FROM courses WHERE slug = ?", slug);
    if (course) {
      meta.title = `${course.title} — Online Career Course | prosnobd`;
      meta.description = course.subtitle;
      meta.image = course.photocard_image;
    }
    return meta;
  }

  if (reqPath === "/scholarship/class-5" || reqPath === "/scholarship/class-8") {
    const clsKey = reqPath.split("/").pop();
    const clsInfo = ACADEMIC_TAXONOMY.scholarship.classes[clsKey];
    meta.title = `${clsInfo.title} — prosnobd`;
    meta.description = `${clsInfo.title} organized by Bangla, English, Math, Science & BGS.`;
    meta.image = clsKey === "class-5" ? "/static/images/cards/sch-class5.png" : "/static/images/cards/sch-class8.png";
    return meta;
  }

  const mBoard = reqPath.match(/^\/(ssc|hsc)\/(common-subjects|science|commerce|arts)(?:\/(\d{4}))?$/);
  if (mBoard) {
    const [, lvl, grp, yr = "2026"] = mBoard;
    const gInfo = ACADEMIC_TAXONOMY[lvl].groups[grp];
    meta.title = `${lvl.toUpperCase()} ${yr} ${gInfo.name} Question Bank & PDFs — prosnobd`;
    meta.description = `All Education Boards ${lvl.toUpperCase()} ${yr} ${gInfo.name} subject-wise question papers & view-only PDFs on prosnobd.`;
    meta.image = lvl === "ssc" ? "/static/images/cards/tp-ssc-sci.png" : "/static/images/cards/tp-hsc-sci.png";
    return meta;
  }

  if (ADMISSION_ROUTE_MAP[reqPath]) {
    const uniSlug = ADMISSION_ROUTE_MAP[reqPath];
    const uInfo = ADMISSION_UNIVERSITIES[uniSlug];
    meta.title = `${uInfo.name} Admission Question Bank & Units — prosnobd`;
    meta.description = `${uInfo.name} (${uInfo.bn}) admission test unit-wise question papers, view-only PDFs & iconic campus showcase on prosnobd.`;
    meta.image = uInfo.default_card;
    return meta;
  }

  if (
    reqPath.startsWith("/test-paper/") ||
    reqPath.startsWith("/ssc-test-paper/") ||
    reqPath.startsWith("/hsc-test-paper/")
  ) {
    const stripped = reqPath.startsWith("/test-paper/")
      ? reqPath.slice("/test-paper/".length)
      : reqPath.replace(/^\/+|\/+$/g, "");
    const parts = stripped.split("/").filter(Boolean);
    if (parts.length && TEST_PAPER_LEVELS[parts[0]]) {
      const lvl = TEST_PAPER_LEVELS[parts[0]];
      if (parts.length === 1) {
        meta.title = `${lvl.name} — All Groups & Top School/College Papers | prosnobd`;
      } else if (parts.length === 2 && lvl.groups[parts[1]]) {
        const grp = lvl.groups[parts[1]];
        meta.title = `${lvl.name} — ${grp.name} | prosnobd`;
      } else if (parts.length >= 3 && lvl.groups[parts[1]]) {
        const grp = lvl.groups[parts[1]];
        const subj = grp.subjects.find((s) => s.slug === parts[2]);
        if (subj) meta.title = `${subj.name} | ${lvl.name} — ${grp.name} | prosnobd`;
      }
      meta.image =
        parts[0] === "ssc-test-paper" ? "/static/images/cards/tp-ssc-sci.png" : "/static/images/cards/tp-hsc-sci.png";
      return meta;
    }
  }

  if (GOVT_JOB_PAGES[reqPath]) {
    const pg = GOVT_JOB_PAGES[reqPath];
    meta.title = `${pg.title} | Govt. Job — prosnobd`;
    meta.description = `${pg.title} — ${pg.section_title} on prosnobd.`;
    meta.image =
      pg.category_slug === "bcs"
        ? "/static/images/cards/bcs-46.png"
        : pg.category_slug === "bank-job"
        ? "/static/images/cards/bank-bb.png"
        : "/static/images/cards/teacher-primary.png";
    return meta;
  }

  if (reqPath === "/others/courses") {
    meta.title = "Career Courses (Web Dev with AI, Cyber Security, Python, MS Office) — prosnobd";
    meta.image = "/static/images/cards/course-web-ai.png";
  } else if (reqPath === "/others/mock-test" || reqPath === "/others/mock-test/search") {
    meta.title = "Live OMR Mock Test Search & Engine (30% Subscriber Discount) — prosnobd";
    meta.image = "/static/images/cards/bcs-46.png";
  } else if (reqPath === "/affiliate/login") {
    meta.title = "Affiliate Login — prosnobd Affiliate Program";
    meta.description =
      "Sign in to your prosnobd Affiliate Dashboard to view referral links, custom coupons, live analytics, and bKash/Nagad payouts.";
  } else if (reqPath === "/affiliate/register") {
    meta.title = "Affiliate Register — Earn 15% Commission | prosnobd";
    meta.description =
      "Apply to become a prosnobd Affiliate Partner and earn 15% commission via bKash or Nagad (BDT 500 minimum payout).";
  } else if (reqPath === "/affiliate/verify") {
    meta.title = "Affiliate Verification Portal — Prosnobd";
  } else if (reqPath === "/verify-certificate") {
    meta.title = "Verify Certificate — Prosnobd";
  } else if (reqPath.startsWith("/affiliate")) {
    meta.title = "prosnobd Affiliate Program — Earn 15% Commission via bKash & Nagad";
    meta.description =
      "Join the prosnobd Affiliate Program. Share referral links & custom coupons to earn 15% commission paid directly via bKash or Nagad.";
  } else if (reqPath === "/terms-and-conditions") {
    meta.title = "Terms & Conditions — prosnobd";
  } else if (reqPath === "/refund-policy") {
    meta.title = "Cancellation & Refund Policy — prosnobd";
  } else if (reqPath === "/privacy-policy") {
    meta.title = "Privacy Policy — prosnobd";
  } else if (reqPath === "/about") {
    meta.title = "About & Contact Us — prosnobd";
  } else if (reqPath === "/contact") {
    meta.title = "Contact & Support Inquiry — prosnobd";
    meta.description =
      "Send your inquiry about Scholarship, SSC/HSC, University Admission, Govt. Job subscriptions, Courses, or Mock Tests to prosnobd.";
  } else if (reqPath === "/login") {
    meta.title = "Student Login — prosnobd";
    meta.description = "Sign in to your prosnobd student account with your Bangladeshi mobile number or email.";
  } else if (reqPath === "/register") {
    meta.title = "Student Sign Up — prosnobd";
    meta.description =
      "Create your free prosnobd student account for Scholarship, SSC, HSC, Admission Test & Govt. Job prep.";
  } else if (reqPath === "/forgot-password") {
    meta.title = "Reset Password — prosnobd";
  } else if (reqPath === "/dashboard") {
    meta.title = "Student Dashboard — prosnobd";
  } else if (reqPath === "/admin" || reqPath === "/admin/login") {
    meta.title = "Admin Sign In — prosnobd";
    meta.noindex = true;
  }

  return meta;
}

function renderSpaShell(meta) {
  const t = escapeHtml(meta.title);
  const d = escapeHtml(meta.description);
  const img = escapeHtml(meta.image);
  const url = escapeHtml(meta.url);
  const robotsTag = meta.noindex ? '\n  <meta name="robots" content="noindex, nofollow, noarchive" />' : "";
  const publicEnv = JSON.stringify({
    SUPABASE_URL,
    SUPABASE_ANON_KEY,
    SUPABASE_PDF_BUCKET,
  });

  const page = `<!DOCTYPE html>
<html lang="bn">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0" />
  <title>${t}</title>${robotsTag}
  <link rel="icon" type="image/jpeg" href="/static/images/prosnobd-icon.jpg" />
  <link rel="apple-touch-icon" href="/static/images/prosnobd-icon.jpg" />
  <meta name="description" content="${d}" />
  <meta property="og:site_name" content="prosnobd" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="${t}" />
  <meta property="og:description" content="${d}" />
  <meta property="og:image" content="${img}" />
  <meta property="og:url" content="${url}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${t}" />
  <meta name="twitter:description" content="${d}" />
  <meta name="twitter:image" content="${img}" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Bengali:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="/static/css/styles.css?v=20261228b" />
  <!-- PDF.js for secure HTML5 Canvas view-only rendering (with built-in offline canvas fallback) -->
  <script src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js" defer></script>
  <!-- Public Supabase Client Config -->
  <script>window.__PROSNOBD_ENV__ = ${publicEnv};</script>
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
</html>`;
  return Buffer.from(page, "utf8");
}

function renderHomeCardArtSvg(bucket, subjSlug) {
  const palettes = [
    ["#022c22", "#047857", "#f59e0b"],
    ["#0f172a", "#1d4ed8", "#38bdf8"],
    ["#1e1b4b", "#6d28d9", "#fbbf24"],
    ["#3b0764", "#be185d", "#34d399"],
    ["#14532d", "#15803d", "#facc15"],
    ["#172554", "#0369a1", "#fb923c"],
    ["#451a03", "#b45309", "#fde047"],
  ];
  const key = `${bucket}:${subjSlug}`;
  let sum = 0;
  for (let i = 0; i < key.length; i++) sum += key.charCodeAt(i);
  const [c0, c1, c2] = palettes[sum % palettes.length];

  const badgeMap = {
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
  };
  const badgeTxt = badgeMap[bucket] || bucket.replace(/-/g, " ").toUpperCase();
  let subjName = subjSlug
    .replace(/-/g, " ")
    .replace(/\b\w/g, (ch) => ch.toUpperCase());

  if (bucket === "scholarship-c5") {
    const m = ACADEMIC_TAXONOMY.scholarship.classes["class-5"].subjects.find((s) => s.slug === subjSlug);
    if (m) subjName = m.name;
  } else if (bucket === "scholarship-c8") {
    const m = ACADEMIC_TAXONOMY.scholarship.classes["class-8"].subjects.find((s) => s.slug === subjSlug);
    if (m) subjName = m.name;
  } else if (bucket.startsWith("ssc-")) {
    const grp = bucket.slice(4);
    if (ACADEMIC_TAXONOMY.ssc.groups[grp]) {
      const m = ACADEMIC_TAXONOMY.ssc.groups[grp].subjects.find((s) => s.slug === subjSlug);
      if (m) subjName = m.name;
    }
  } else if (bucket.startsWith("hsc-")) {
    const grp = bucket.slice(4);
    if (ACADEMIC_TAXONOMY.hsc.groups[grp]) {
      const m = ACADEMIC_TAXONOMY.hsc.groups[grp].subjects.find((s) => s.slug === subjSlug);
      if (m) subjName = m.name;
    }
  }

  const sEsc = escapeHtml(subjName.slice(0, 38));
  const bEsc = escapeHtml(badgeTxt.slice(0, 34));
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 420" width="600" height="420">
  <defs>
    <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${c0}"/><stop offset="60%" stop-color="${c1}"/><stop offset="100%" stop-color="#020617"/>
    </linearGradient>
  </defs>
  <rect width="600" height="420" fill="url(#g)"/>
  <circle cx="510" cy="86" r="115" fill="${c2}" opacity="0.22"/>
  <circle cx="95" cy="365" r="95" fill="#ffffff" opacity="0.08"/>
  <rect x="34" y="34" width="320" height="36" rx="18" fill="rgba(255,255,255,0.16)"/>
  <text x="52" y="58" fill="#fef08a" font-family="Plus Jakarta Sans,Segoe UI,sans-serif" font-size="15" font-weight="800">${bEsc}</text>
  <text x="34" y="185" fill="#ffffff" font-family="Noto Sans Bengali,Plus Jakarta Sans,Segoe UI,sans-serif" font-size="34" font-weight="900">${sEsc}</text>
  <rect x="34" y="210" width="110" height="7" rx="3.5" fill="${c2}"/>
  <text x="34" y="264" fill="#e2e8f0" font-family="Plus Jakarta Sans,Segoe UI,sans-serif" font-size="18" font-weight="600">Updated Questions &amp; View-Only PDFs</text>
  <rect x="34" y="330" width="175" height="40" rx="20" fill="rgba(255,255,255,0.14)"/>
  <text x="56" y="356" fill="#ffffff" font-family="Plus Jakarta Sans,Segoe UI,sans-serif" font-size="16" font-weight="800">prosnobd.com</text>
</svg>`,
    "utf8"
  );
}

function renderStoryPosterSvg(conn, sid) {
  const row = conn.get("SELECT * FROM success_stories WHERE id = ?", sid);
  if (!row) return null;
  const palettes = [
    ["#1c1917", "#7c2d12", "#f59e0b"],
    ["#0f172a", "#065f46", "#34d399"],
    ["#1e1b4b", "#6d28d9", "#fbbf24"],
    ["#1f2937", "#9a3412", "#38bdf8"],
    ["#0c4a6e", "#1e3a8a", "#facc15"],
    ["#3b0764", "#9d174d", "#fb7185"],
  ];
  const [c0, c1, c2] = palettes[Math.abs(sid - 1) % palettes.length];
  const initials =
    String(row.student_name || "PS")
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0].toUpperCase())
      .join("") || "PS";
  const badge = escapeHtml(String(row.badge || "HIGH ACHIEVER").slice(0, 26));
  const quoteShort = escapeHtml(String(row.achievement_quote || "").slice(0, 36));
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 600" width="360" height="600">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${c0}"/><stop offset="55%" stop-color="${c1}"/><stop offset="100%" stop-color="#050505"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="35%" r="55%">
      <stop offset="0%" stop-color="${c2}" stop-opacity="0.32"/><stop offset="100%" stop-color="${c2}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="360" height="600" fill="url(#bg)"/>
  <rect width="360" height="600" fill="url(#glow)"/>
  <circle cx="180" cy="215" r="88" fill="rgba(255,255,255,0.12)" stroke="${c2}" stroke-width="3"/>
  <circle cx="180" cy="188" r="36" fill="rgba(255,255,255,0.22)"/>
  <path d="M114 282 C122 242 238 242 246 282" fill="rgba(255,255,255,0.18)"/>
  <text x="180" y="200" text-anchor="middle" fill="#ffffff" font-family="Plus Jakarta Sans,Segoe UI,sans-serif" font-size="28" font-weight="900">${escapeHtml(initials)}</text>
  <rect x="75" y="34" width="210" height="32" rx="16" fill="rgba(0,0,0,0.45)" stroke="${c2}" stroke-opacity="0.6"/>
  <text x="180" y="55" text-anchor="middle" fill="#fef08a" font-family="Plus Jakarta Sans,Segoe UI,sans-serif" font-size="13" font-weight="800">★ ${badge}</text>
  <text x="180" y="388" text-anchor="middle" fill="#fde047" font-family="Noto Sans Bengali,Plus Jakarta Sans,sans-serif" font-size="15" font-weight="700">${quoteShort}</text>
  <text x="180" y="420" text-anchor="middle" fill="rgba(255,255,255,0.55)" font-family="Plus Jakarta Sans,Segoe UI,sans-serif" font-size="12" font-weight="700">prosnobd Student Story</text>
</svg>`,
    "utf8"
  );
}

function renderCampusBannerSvg(uniSlug, idx) {
  const uni = ADMISSION_UNIVERSITIES[uniSlug];
  if (!uni) return null;
  const sl = uni.slides[idx % uni.slides.length];
  const [c1, c2, c3] = sl.colors;
  const uniLbl = escapeHtml(uni.name);
  const lmTitle = escapeHtml(sl.title.slice(0, 48));
  const lmCap = escapeHtml(sl.caption.slice(0, 72));
  const badgeTxt = escapeHtml(`${uni.short_name} • SLIDE ${idx + 1} OF ${uni.slides.length}`);
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 460" width="1200" height="460">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${c1}"/><stop offset="55%" stop-color="${c2}"/><stop offset="100%" stop-color="#020617"/>
    </linearGradient>
    <radialGradient id="glow" cx="82%" cy="22%" r="48%">
      <stop offset="0%" stop-color="${c3}" stop-opacity="0.45"/><stop offset="100%" stop-color="${c3}" stop-opacity="0"/>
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
  <text x="74" y="72" fill="#fef08a" font-family="Plus Jakarta Sans,Segoe UI,sans-serif" font-size="16" font-weight="800" letter-spacing="1">${badgeTxt}</text>
  <text x="54" y="134" fill="#cbd5e1" font-family="Plus Jakarta Sans,Segoe UI,sans-serif" font-size="22" font-weight="700">${uniLbl}</text>
  <text x="54" y="198" fill="#ffffff" font-family="Plus Jakarta Sans,Segoe UI,sans-serif" font-size="40" font-weight="900">${lmTitle}</text>
  <rect x="54" y="220" width="140" height="6" rx="3" fill="${c3}"/>
  <text x="54" y="264" fill="#e2e8f0" font-family="Plus Jakarta Sans,Segoe UI,sans-serif" font-size="22" font-weight="500">${lmCap}</text>
</svg>`,
    "utf8"
  );
}

function renderTestPaperBannerSvg(lvlSlug, grpSlug, subjSlug) {
  const lvl = TEST_PAPER_LEVELS[lvlSlug];
  if (!lvl) return null;
  const grp = lvl.groups[grpSlug];
  if (!grp) return null;
  const subj = grp.subjects.find((s) => s.slug === subjSlug);
  if (!subj) return null;
  const [c1, c2, c3] =
    lvlSlug === "ssc-test-paper" ? ["#064e3b", "#0f766e", "#f59e0b"] : ["#312e81", "#4f46e5", "#38bdf8"];
  const crumb = escapeHtml(`${lvl.name} • ${grp.name}`);
  const stitle = escapeHtml(subj.name);
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 320" width="1200" height="320">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${c1}"/><stop offset="60%" stop-color="${c2}"/><stop offset="100%" stop-color="#020617"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="320" fill="url(#bg)"/>
  <circle cx="1040" cy="80" r="140" fill="${c3}" opacity="0.22"/>
  <circle cx="960" cy="260" r="110" fill="#ffffff" opacity="0.08"/>
  <rect x="52" y="42" width="380" height="34" rx="17" fill="rgba(255,255,255,0.16)"/>
  <text x="72" y="65" fill="#fef08a" font-family="Plus Jakarta Sans,Segoe UI,sans-serif" font-size="15" font-weight="800">${crumb}</text>
  <text x="52" y="148" fill="#ffffff" font-family="Plus Jakarta Sans,Segoe UI,sans-serif" font-size="44" font-weight="900">${stitle}</text>
  <rect x="52" y="168" width="130" height="6" rx="3" fill="${c3}"/>
  <text x="52" y="216" fill="#e2e8f0" font-family="Plus Jakarta Sans,Segoe UI,sans-serif" font-size="20" font-weight="600">Creative Questions • MCQ • Creative Questions(Answer) • MCQ(Answer)</text>
</svg>`,
    "utf8"
  );
}

function renderGovtJobBannerSvg(pkey) {
  const pg = GOVT_JOB_PAGES[`/govt-job/${pkey}`];
  if (!pg) return null;
  const c1 = pg.accent || "#047857";
  const crumb = escapeHtml(pg.breadcrumbs.slice(0, -1).map((b) => b.label).join(" › ").slice(0, 68));
  const ptitle = escapeHtml(pg.title.slice(0, 52));
  const stitle = escapeHtml(pg.section_title);
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 300" width="1200" height="300">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#020617"/><stop offset="55%" stop-color="${c1}"/><stop offset="100%" stop-color="#0f172a"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="300" fill="url(#bg)"/>
  <circle cx="1050" cy="80" r="145" fill="#f59e0b" opacity="0.20"/>
  <circle cx="940" cy="250" r="105" fill="#ffffff" opacity="0.08"/>
  <rect x="50" y="38" width="520" height="32" rx="16" fill="rgba(255,255,255,0.14)"/>
  <text x="68" y="60" fill="#fef08a" font-family="Plus Jakarta Sans,Segoe UI,sans-serif" font-size="14" font-weight="800">${crumb}</text>
  <text x="50" y="138" fill="#ffffff" font-family="Plus Jakarta Sans,Segoe UI,sans-serif" font-size="38" font-weight="900">${ptitle}</text>
  <rect x="50" y="158" width="125" height="6" rx="3" fill="#f59e0b"/>
  <text x="50" y="204" fill="#e2e8f0" font-family="Plus Jakarta Sans,Segoe UI,sans-serif" font-size="19" font-weight="600">${stitle} • View-Only Protected PDFs &amp; Solutions</text>
</svg>`,
    "utf8"
  );
}

module.exports = {
  ROUTE_TO_CATEGORY,
  escapeHtml,
  safeJsonParse,
  sanitizeFilename,
  normalizeVideoEmbedUrl,
  buildSeoMeta,
  renderSpaShell,
  renderHomeCardArtSvg,
  renderStoryPosterSvg,
  renderCampusBannerSvg,
  renderTestPaperBannerSvg,
  renderGovtJobBannerSvg,
};
