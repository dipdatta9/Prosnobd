"use strict";
/**
 * SQLite Database Layer for prosnobd (Node.js)
 * - Zero-compile built-in `node:sqlite` (Node 22.5+ / 24 LTS) with automatic `better-sqlite3` fallback (Node 20)
 * - Complete relational schema + canonical seed loader from seed_data.json
 * - Crash-safe online SQLite backups via VACUUM INTO
 */
const fs = require("node:fs");
const path = require("node:path");
const { DB_PATH, BACKUP_DIR, DATA_DIR } = require("./config");
const { hashPassword, nowUtcIso, nowBstParts, generateTrxId } = require("./security");

let _DatabaseCtor = null;
let _driverName = "";

function loadSqliteDriver() {
  if (_DatabaseCtor) return _DatabaseCtor;
  try {
    const mod = require("node:sqlite");
    if (mod && mod.DatabaseSync) {
      _DatabaseCtor = mod.DatabaseSync;
      _driverName = "node:sqlite";
      return _DatabaseCtor;
    }
  } catch (_) {}
  try {
    _DatabaseCtor = require("better-sqlite3");
    _driverName = "better-sqlite3";
    return _DatabaseCtor;
  } catch (_) {
    throw new Error(
      "SQLite driver unavailable. Use Node.js 22.5+ (built-in node:sqlite) or run `npm install better-sqlite3` on Node 20."
    );
  }
}

class DbConn {
  constructor(dbPath = DB_PATH) {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
    const Ctor = loadSqliteDriver();
    this._raw = new Ctor(dbPath);
    this._raw.exec("PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 30000; PRAGMA journal_mode = WAL;");
  }

  exec(sql) {
    return this._raw.exec(sql);
  }

  get(sql, ...params) {
    const flat = params.length === 1 && Array.isArray(params[0]) ? params[0] : params;
    const row = this._raw.prepare(sql).get(...flat);
    return row ? Object.assign({}, row) : null;
  }

  all(sql, ...params) {
    const flat = params.length === 1 && Array.isArray(params[0]) ? params[0] : params;
    return this._raw.prepare(sql).all(...flat).map((r) => Object.assign({}, r));
  }

  run(sql, ...params) {
    const flat = params.length === 1 && Array.isArray(params[0]) ? params[0] : params;
    const res = this._raw.prepare(sql).run(...flat);
    return {
      changes: Number(res.changes || 0),
      lastInsertRowid: Number(res.lastInsertRowid || 0),
    };
  }

  close() {
    try {
      this._raw.close();
    } catch (_) {}
  }
}

let _dbPathOverride = null;

function setDbPath(p) {
  _dbPathOverride = p;
}

function getDbPath() {
  return _dbPathOverride || DB_PATH;
}

function getConn() {
  return new DbConn(getDbPath());
}

function computeDefaultExamRules(categorySlug, subjectPost = "") {
  const cat = String(categorySlug || "").toLowerCase();
  const sp = String(subjectPost || "").toLowerCase();
  const sciKeys = ["physics", "chemistry", "biology", "higher math", "higher-math", "science", "বিজ্ঞান", "পদার্থ", "রসায়ন", "জীববিজ্ঞান"];
  if (["scholarship", "ssc-test-paper", "hsc-test-paper"].includes(cat)) {
    const isSci = sciKeys.some((k) => sp.includes(k));
    return { duration_minutes: isSci ? 25 : 30, marks_per_question: 1.0, negative_marking: 0.0, pass_threshold_percent: 40.0, exam_mode: "100% MCQ" };
  }
  if (cat === "university-admission") {
    return { duration_minutes: 60, marks_per_question: 1.0, negative_marking: 0.25, pass_threshold_percent: 60.0, exam_mode: "100% MCQ" };
  }
  const dur = cat === "bcs" ? 120 : (["power-sector", "police-nsi"].includes(cat) ? 90 : 60);
  const neg = ["bcs", "bpsc"].includes(cat) ? 0.5 : 0.25;
  return { duration_minutes: dur, marks_per_question: 1.0, negative_marking: neg, pass_threshold_percent: 50.0, exam_mode: "100% MCQ" };
}

function initDb() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(BACKUP_DIR, { recursive: true });
  const conn = getConn();

  conn.exec(`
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
      role TEXT NOT NULL DEFAULT 'student',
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
      purpose TEXT NOT NULL,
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
      status TEXT NOT NULL DEFAULT 'pending',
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
      group_key TEXT NOT NULL,
      description TEXT,
      subscription_price REAL NOT NULL DEFAULT 499,
      mock_test_price REAL NOT NULL DEFAULT 299,
      validity_days_override INTEGER,
      hero_image TEXT
    );

    CREATE TABLE IF NOT EXISTS documents (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      category_slug TEXT NOT NULL,
      sub_category TEXT DEFAULT '',
      subject TEXT DEFAULT '',
      paper_section TEXT DEFAULT '',
      board TEXT DEFAULT 'All Boards',
      title TEXT NOT NULL,
      subtitle TEXT,
      year TEXT DEFAULT '2026',
      institution TEXT DEFAULT '',
      pdf_filename TEXT NOT NULL,
      photocard_image TEXT NOT NULL,
      is_paid INTEGER NOT NULL DEFAULT 1,
      price REAL NOT NULL DEFAULT 149,
      is_daily_rotation_item INTEGER NOT NULL DEFAULT 0,
      rotation_order INTEGER NOT NULL DEFAULT 0,
      is_pinned INTEGER NOT NULL DEFAULT 0,
      homepage_section TEXT DEFAULT '',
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
      badge TEXT DEFAULT 'Online Batch',
      features_json TEXT DEFAULT '[]',
      rating REAL DEFAULT 4.9,
      review_count INTEGER DEFAULT 128,
      enrolled_count INTEGER DEFAULT 420,
      video_count INTEGER DEFAULT 30,
      quiz_count INTEGER DEFAULT 15,
      live_classes INTEGER DEFAULT 12,
      instructor_role TEXT DEFAULT 'Senior Instructor',
      instructor_org TEXT DEFAULT 'prosnobd Academy',
      outcomes_json TEXT DEFAULT '[]',
      faqs_json TEXT DEFAULT '[]',
      requirements_json TEXT DEFAULT '[]',
      display_order INTEGER DEFAULT 1,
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
      status TEXT NOT NULL DEFAULT 'active',
      enrolled_at TEXT NOT NULL,
      UNIQUE(user_id, course_id),
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (course_id) REFERENCES courses(id)
    );

    CREATE TABLE IF NOT EXISTS mock_packages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category_slug TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      num_tests INTEGER NOT NULL DEFAULT 0,
      price REAL NOT NULL DEFAULT 0,
      display_order INTEGER NOT NULL DEFAULT 1,
      is_active INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS mock_tests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      category_slug TEXT NOT NULL,
      title TEXT NOT NULL,
      subtitle TEXT,
      subject_post TEXT DEFAULT 'General',
      exam_no TEXT DEFAULT '1',
      page_context TEXT DEFAULT '',
      duration_minutes INTEGER NOT NULL DEFAULT 20,
      total_marks REAL NOT NULL DEFAULT 10,
      marks_per_question REAL DEFAULT 1.0,
      negative_marking REAL NOT NULL DEFAULT 0.25,
      pass_threshold_percent REAL DEFAULT 40.0,
      exam_mode TEXT DEFAULT '100% MCQ',
      test_type TEXT DEFAULT 'past_paper',
      is_published INTEGER NOT NULL DEFAULT 1,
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
      item_type TEXT NOT NULL,
      item_key TEXT NOT NULL,
      item_title TEXT NOT NULL,
      category_slug TEXT,
      status TEXT NOT NULL DEFAULT 'active',
      started_at TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      payment_id INTEGER,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS payments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      trx_id TEXT UNIQUE NOT NULL,
      user_id INTEGER NOT NULL,
      item_type TEXT NOT NULL,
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
      status TEXT NOT NULL DEFAULT 'paid',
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
      reason_type TEXT NOT NULL,
      reason_details TEXT,
      preferred_resolution TEXT NOT NULL DEFAULT 'original_method',
      status TEXT NOT NULL DEFAULT 'pending',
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
      payout_method TEXT NOT NULL,
      payout_account_type TEXT NOT NULL DEFAULT 'Personal',
      payout_mobile TEXT NOT NULL,
      application_ref_id TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'pending',
      commission_rate_override REAL,
      buyer_discount_type_override TEXT,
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
      status TEXT NOT NULL DEFAULT 'pending',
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
      status TEXT NOT NULL DEFAULT 'pending',
      trx_id TEXT,
      admin_note TEXT,
      requested_at TEXT NOT NULL,
      paid_at TEXT,
      FOREIGN KEY (affiliate_id) REFERENCES affiliates(id)
    );

    CREATE TABLE IF NOT EXISTS ad_slots (
      slot_id TEXT PRIMARY KEY,
      label TEXT NOT NULL,
      mode TEXT NOT NULL DEFAULT 'default_brand',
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
      channel TEXT NOT NULL,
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
      trigger_type TEXT NOT NULL DEFAULT 'manual',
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

    CREATE TABLE IF NOT EXISTS subject_banners (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      banner_key TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      image_url TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS homepage_card_overrides (
      override_key TEXT PRIMARY KEY,
      pinned_item_key TEXT DEFAULT '',
      custom_title TEXT DEFAULT '',
      custom_image_url TEXT DEFAULT '',
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS success_stories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_name TEXT NOT NULL,
      institution TEXT NOT NULL,
      achievement_quote TEXT DEFAULT '',
      badge TEXT DEFAULT 'High Achiever',
      thumbnail_url TEXT DEFAULT '',
      video_url TEXT DEFAULT '',
      display_order INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS user_history_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      event_type TEXT NOT NULL,
      summary TEXT NOT NULL,
      details_json TEXT DEFAULT '{}',
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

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
    );
  `);

  seedFromCanonicalSnapshot(conn);
  conn.close();
}

function seedFromCanonicalSnapshot(conn) {
  const now = nowUtcIso();
  const seedPath = path.join(__dirname, "seed_data.json");
  const snap = fs.existsSync(seedPath) ? JSON.parse(fs.readFileSync(seedPath, "utf8")) : {};

  // 1. Settings
  const setCnt = conn.get("SELECT COUNT(*) AS c FROM settings").c;
  if (setCnt === 0 && snap.settings) {
    for (const r of snap.settings) {
      conn.run("INSERT OR REPLACE INTO settings (key, value, updated_at) VALUES (?, ?, ?)", r.key, r.value, now);
    }
  }

  // 2. Users (Demo Admin, Editor, Student, Approved Affiliate + Owner Main Admin)
  const uCnt = conn.get("SELECT COUNT(*) AS c FROM users").c;
  if (uCnt === 0) {
    const seedUsers = [
      ["Tanvir Rahman (Admin)", "admin@prosnobd.com", "01711000001", hashPassword("Admin@123"), "admin", "Chattogram", "bcs", null, null],
      ["Nusrat Jahan (Editor)", "editor@prosnobd.com", "01711000002", hashPassword("Editor@123"), "editor", "Sylhet", "bank-job", null, null],
      ["Mahmudul Hasan (Student)", "student@prosnobd.com", "01711000003", hashPassword("Student@123"), "student", "Rajshahi", "bcs", null, null],
      ["Farhana Akter (Affiliate)", "affiliate@prosnobd.com", "01711000004", hashPassword("Affiliate@123"), "affiliate", "Khulna", "university-admission", null, null],
    ];
    for (const [fn, em, mob, ph, role, dist, cat, fp, lbl] of seedUsers) {
      conn.run(
        `INSERT INTO users (full_name, email, mobile, password_hash, role, district, academic_category, is_verified, bound_device_fp, bound_device_label, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?)`,
        fn, em, mob, ph, role, dist, cat, fp, lbl, now
      );
    }

    // Seed Demo Student active BCS subscription (enables instant testing of 30% Mock Test discount & Single-Device Lock)
    const exp1Yr = nowUtcIso(365 * 86400 * 1000);
    const payTrx = generateTrxId("SEED");
    const payRes = conn.run(
      `INSERT INTO payments (trx_id, user_id, item_type, item_key, item_title, category_slug, base_amount, net_amount, currency, gateway, status, terms_accepted, created_at)
       VALUES (?, 3, 'category_sub', 'bcs', 'BCS Subscription (1 year)', 'bcs', 699, 699, 'BDT', 'bKash', 'paid', 1, ?)`,
      payTrx, now
    );
    conn.run(
      `INSERT INTO subscriptions (user_id, item_type, item_key, item_title, category_slug, status, started_at, expires_at, payment_id)
       VALUES (3, 'category_sub', 'bcs', 'BCS Subscription (1 year)', 'bcs', 'active', ?, ?, ?)`,
      now, exp1Yr, payRes.lastInsertRowid
    );

    // Seed Demo Approved Affiliate (Ref: FARHANA15, Coupon: PROSNO10)
    conn.run(
      `INSERT INTO affiliates (user_id, ref_code, coupon_code, payout_holder_name, mobile, email, district,
        channels_json, channel_url, target_categories_json, payout_method, payout_account_type, payout_mobile,
        application_ref_id, status, clicks, created_at, approved_at)
       VALUES (4, 'FARHANA15', 'PROSNO10', 'Farhana Akter', '01711000004', 'affiliate@prosnobd.com', 'Khulna',
        ?, 'https://facebook.com/prosnobdstudyhub', ?, 'bKash', 'Personal', '01711000004',
        'AFF-000001', 'approved', 142, ?, ?)`,
      JSON.stringify(["Facebook Page/Group", "YouTube Channel", "Telegram/WhatsApp Group"]),
      JSON.stringify(["BCS", "Bank Job", "University Admission", "Courses"]),
      now, now
    );
  }

  // Always ensure Owner Main Admin account exists (dattada100@gmail.com / D+T12072026)
  const ownerRow = conn.get("SELECT id FROM users WHERE LOWER(email) = 'dattada100@gmail.com'");
  if (!ownerRow) {
    conn.run(
      `INSERT INTO users (full_name, email, mobile, password_hash, role, district, address, institution_name, academic_category, is_verified, is_active, created_at)
       VALUES ('Main Admin (prosnobd)', 'dattada100@gmail.com', '01700000100', ?, 'admin', 'Bangladesh', 'Bangladesh', 'prosnobd', 'Admin', 1, 1, ?)`,
      hashPassword("D+T12072026"), now
    );
  }

  // 3. Categories
  if (conn.get("SELECT COUNT(*) AS c FROM categories").c === 0 && snap.categories) {
    for (const c of snap.categories) {
      conn.run(
        `INSERT OR IGNORE INTO categories (slug, name, bn_name, group_key, description, subscription_price, mock_test_price, validity_days_override, hero_image)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        c.slug, c.name, c.bn_name, c.group_key, c.description, c.subscription_price, c.mock_test_price, c.validity_days_override ?? null, c.hero_image
      );
    }
  }

  // 4. Documents (all 150 locked payable question bank & test paper PDFs)
  if (conn.get("SELECT COUNT(*) AS c FROM documents").c === 0 && snap.documents) {
    for (const d of snap.documents) {
      conn.run(
        `INSERT OR IGNORE INTO documents (
          slug, category_slug, sub_category, subject, paper_section, board, title, subtitle, year, institution,
          pdf_filename, photocard_image, is_paid, price, is_daily_rotation_item, rotation_order, is_pinned,
          homepage_section, homepage_slot, preview_questions_json, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        d.slug, d.category_slug, d.sub_category || "", d.subject || "", d.paper_section || "", d.board || "All Boards",
        d.title, d.subtitle || "", d.year || "2026", d.institution || "", d.pdf_filename, d.photocard_image,
        d.is_paid ?? 1, d.price ?? 149, d.is_daily_rotation_item || 0, d.rotation_order || 0, d.is_pinned || 0,
        d.homepage_section || "", d.homepage_slot || 0, d.preview_questions_json || "[]", d.created_at || now
      );
    }
  }

  // 5. Courses (all 10 editable courses)
  if (conn.get("SELECT COUNT(*) AS c FROM courses").c === 0 && snap.courses) {
    for (const c of snap.courses) {
      conn.run(
        `INSERT OR IGNORE INTO courses (
          slug, title, subtitle, instructor, duration, level, price, photocard_image, description,
          syllabus_json, pdf_filename, badge, features_json, rating, review_count, enrolled_count,
          video_count, quiz_count, live_classes, instructor_role, instructor_org, outcomes_json,
          faqs_json, requirements_json, display_order, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        c.slug, c.title, c.subtitle, c.instructor, c.duration, c.level, c.price, c.photocard_image, c.description,
        c.syllabus_json, c.pdf_filename, c.badge || "Online Batch", c.features_json || "[]",
        c.rating ?? 4.9, c.review_count ?? 128, c.enrolled_count ?? 420, c.video_count ?? 30,
        c.quiz_count ?? 15, c.live_classes ?? 12, c.instructor_role || "Senior Instructor",
        c.instructor_org || "prosnobd Academy", c.outcomes_json || "[]", c.faqs_json || "[]",
        c.requirements_json || "[]", c.display_order || 1, c.created_at || now
      );
    }
  }

  // 6. Mock Packages (all 14 categories, initial 0/0 defaults)
  if (conn.get("SELECT COUNT(*) AS c FROM mock_packages").c === 0 && snap.mock_packages) {
    for (const p of snap.mock_packages) {
      conn.run(
        `INSERT OR IGNORE INTO mock_packages (category_slug, name, num_tests, price, display_order, is_active, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        p.category_slug, p.name, p.num_tests ?? 0, p.price ?? 0, p.display_order || 1, p.is_active ?? 1, now
      );
    }
  }

  // 7. Mock Tests (all 16 tests including unpublished staff drafts)
  if (conn.get("SELECT COUNT(*) AS c FROM mock_tests").c === 0 && snap.mock_tests) {
    for (const m of snap.mock_tests) {
      conn.run(
        `INSERT OR IGNORE INTO mock_tests (
          slug, category_slug, title, subtitle, subject_post, exam_no, page_context,
          duration_minutes, total_marks, marks_per_question, negative_marking, pass_threshold_percent,
          exam_mode, test_type, is_published, is_free_demo, questions_json, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        m.slug, m.category_slug, m.title, m.subtitle || "", m.subject_post || "General", m.exam_no || "1",
        m.page_context || "", m.duration_minutes, m.total_marks, m.marks_per_question ?? 1.0,
        m.negative_marking, m.pass_threshold_percent ?? 40.0, m.exam_mode || "100% MCQ",
        m.test_type || "past_paper", m.is_published ?? 1, m.is_free_demo || 0, m.questions_json || "[]", m.created_at || now
      );
    }
  }

  // 8. Ad Slots, Legal Pages, Success Stories
  if (conn.get("SELECT COUNT(*) AS c FROM ad_slots").c === 0 && snap.ad_slots) {
    for (const a of snap.ad_slots) {
      conn.run(
        `INSERT OR IGNORE INTO ad_slots (slot_id, label, mode, image_url, link_url, script_html, is_enabled, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        a.slot_id, a.label, a.mode || "default_brand", a.image_url, a.link_url, a.script_html || "", a.is_enabled ?? 1, now
      );
    }
  }
  if (conn.get("SELECT COUNT(*) AS c FROM legal_pages").c === 0 && snap.legal_pages) {
    for (const l of snap.legal_pages) {
      conn.run("INSERT OR IGNORE INTO legal_pages (slug, title, content_html, updated_at) VALUES (?, ?, ?, ?)", l.slug, l.title, l.content_html, now);
    }
  }
  if (conn.get("SELECT COUNT(*) AS c FROM success_stories").c === 0 && snap.success_stories) {
    for (const s of snap.success_stories) {
      conn.run(
        `INSERT INTO success_stories (student_name, institution, achievement_quote, badge, thumbnail_url, video_url, display_order, is_active, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        s.student_name, s.institution, s.achievement_quote || "", s.badge || "High Achiever",
        s.thumbnail_url || "", s.video_url || "", s.display_order || 0, s.is_active ?? 1, now
      );
    }
  }

  // 9. Backfill permanent signup history for all student/affiliate accounts
  const existingUsers = conn.all("SELECT id, full_name, mobile, email, academic_category, address, institution_name, created_at FROM users WHERE role IN ('student', 'affiliate')");
  for (const u of existingUsers) {
    const hasLog = conn.get("SELECT id FROM user_history_logs WHERE user_id = ? AND event_type = 'signup' LIMIT 1", u.id);
    if (!hasLog) {
      conn.run(
        "INSERT INTO user_history_logs (user_id, event_type, summary, details_json, created_at) VALUES (?, 'signup', ?, ?, ?)",
        u.id,
        `Signed up as ${u.full_name} (${u.academic_category || "Student"})`,
        JSON.stringify({ mobile: u.mobile, email: u.email || "", address: u.address || "", institution_name: u.institution_name || "" }),
        u.created_at
      );
    }
  }
}

function createDatabaseBackup(triggerType = "manual", createdBy = "system", existingConn = null) {
  fs.mkdirSync(BACKUP_DIR, { recursive: true });
  const ts = nowBstParts().backupTs;
  const filename = `prosnobd_backup_${ts}.db`;
  const dest = path.join(BACKUP_DIR, filename);
  const conn = existingConn || getConn();
  try {
    const safeDest = dest.replace(/'/g, "''");
    conn.exec(`VACUUM INTO '${safeDest}'`);
    const sizeBytes = fs.statSync(dest).size;
    const now = nowUtcIso();
    conn.run(
      "INSERT INTO backups (filename, size_bytes, trigger_type, created_by, created_at) VALUES (?, ?, ?, ?, ?)",
      filename, sizeBytes, triggerType, createdBy, now
    );
    return { filename, size_bytes: sizeBytes, trigger_type: triggerType, created_at: now };
  } finally {
    if (!existingConn) conn.close();
  }
}

module.exports = {
  getConn,
  initDb,
  setDbPath,
  getDbPath,
  computeDefaultExamRules,
  createDatabaseBackup,
  getDriverName: () => { loadSqliteDriver(); return _driverName; },
};
