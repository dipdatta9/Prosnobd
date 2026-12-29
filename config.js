"use strict";
const fs = require("node:fs");
const path = require("node:path");

const BASE_DIR = __dirname;

function loadDotenvFile(envPath) {
  if (!fs.existsSync(envPath)) return;
  try {
    const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
    for (const raw of lines) {
      const line = raw.trim();
      if (!line || line.startsWith("#") || !line.includes("=")) continue;
      const idx = line.indexOf("=");
      const k = line.slice(0, idx).trim();
      const v = line.slice(idx + 1).trim().replace(/^["']|["']$/g, "");
      if (k && process.env[k] === undefined) process.env[k] = v;
    }
  } catch (_) {}
}

loadDotenvFile(path.join(BASE_DIR, ".env"));

const SUPABASE_URL = (
  process.env.SUPABASE_URL ||
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  process.env.VITE_SUPABASE_URL ||
  ""
).trim().replace(/\/+$/, "");

const SUPABASE_ANON_KEY = (
  process.env.SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.VITE_SUPABASE_ANON_KEY ||
  ""
).trim();

const SUPABASE_SERVICE_ROLE_KEY = (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
const SUPABASE_PDF_BUCKET = (process.env.SUPABASE_PDF_BUCKET || "protected-pdfs").trim();

const DATA_DIR = path.join(BASE_DIR, "data");
const DB_PATH = path.join(DATA_DIR, "posnobd.db");
const PROTECTED_PDF_DIR = path.join(DATA_DIR, "protected_pdfs");
const PROTECTED_VIDEO_DIR = path.join(DATA_DIR, "protected_videos");
const UPLOAD_DIR = path.join(DATA_DIR, "uploads");
const BACKUP_DIR = path.join(DATA_DIR, "backups");
const STATIC_DIR = path.join(BASE_DIR, "static");
const IMAGES_DIR = path.join(STATIC_DIR, "images");
const CARDS_DIR = path.join(IMAGES_DIR, "cards");

const SITE_NAME = "posnobd";
const SITE_DOMAIN = "www.posnobd.com";
const SITE_URL = "https://www.posnobd.com";
const DEFAULT_SUPPORT_EMAIL = "support@posnobd.com";
const DEFAULT_HELPLINE = "+880 1700-000999";
const APP_SECRET = process.env.POSNOBD_SECRET || process.env.PROSNOBD_SECRET || "posnobd-2026-secure-hmac-secret-key-bd-portal-v1";
const DEFAULT_HOST = process.env.HOST || "0.0.0.0";
const DEFAULT_PORT = Number(process.env.PORT || 3000);

const MAIN_CATEGORIES = [
  {
    "slug": "scholarship",
    "name": "Scholarship",
    "bn": "বৃত্তি পরীক্ষা",
    "group": "scholarship",
    "price": 299,
    "mock_price": 199
  },
  {
    "slug": "ssc-test-paper",
    "name": "SSC Test Paper",
    "bn": "এসএসসি টেস্ট পেপার",
    "group": "test-papers",
    "price": 399,
    "mock_price": 249
  },
  {
    "slug": "hsc-test-paper",
    "name": "HSC Test Paper",
    "bn": "এইচএসসি টেস্ট পেপার",
    "group": "test-papers",
    "price": 449,
    "mock_price": 299
  },
  {
    "slug": "university-admission",
    "name": "University Admission",
    "bn": "বিশ্ববিদ্যালয় ভর্তি",
    "group": "university-admission",
    "price": 599,
    "mock_price": 349
  },
  {
    "slug": "bcs",
    "name": "BCS",
    "bn": "বিসিএস",
    "group": "govt-job",
    "price": 699,
    "mock_price": 399
  },
  {
    "slug": "bank-job",
    "name": "Bank Job",
    "bn": "ব্যাংক জব",
    "group": "govt-job",
    "price": 599,
    "mock_price": 349
  },
  {
    "slug": "teacher",
    "name": "Teacher",
    "bn": "শিক্ষক নিবন্ধন ও প্রাইমারি",
    "group": "govt-job",
    "price": 499,
    "mock_price": 299
  },
  {
    "slug": "judge",
    "name": "Judge",
    "bn": "জুডিশিয়ারি (BJS)",
    "group": "govt-job",
    "price": 799,
    "mock_price": 399
  },
  {
    "slug": "engineer",
    "name": "Engineer",
    "bn": "ইঞ্জিনিয়ার জব",
    "group": "govt-job",
    "price": 649,
    "mock_price": 349
  },
  {
    "slug": "bpsc",
    "name": "BPSC",
    "bn": "বিপিএসসি নন-ক্যাডার",
    "group": "govt-job",
    "price": 549,
    "mock_price": 299
  },
  {
    "slug": "police-nsi",
    "name": "Police & NSI",
    "bn": "পুলিশ ও এনএসআই",
    "group": "govt-job",
    "price": 549,
    "mock_price": 299
  },
  {
    "slug": "nbr",
    "name": "NBR",
    "bn": "এনবিআর",
    "group": "govt-job",
    "price": 499,
    "mock_price": 299
  },
  {
    "slug": "power-sector",
    "name": "Power Sector",
    "bn": "পাওয়ার সেক্টর",
    "group": "govt-job",
    "price": 599,
    "mock_price": 349
  },
  {
    "slug": "acc",
    "name": "ACC",
    "bn": "দুদক (ACC)",
    "group": "govt-job",
    "price": 549,
    "mock_price": 299
  }
];

const CATEGORY_BY_SLUG = Object.fromEntries(MAIN_CATEGORIES.map((c) => [c.slug, c]));
const GOVT_JOB_SLUGS = MAIN_CATEGORIES.filter((c) => c.group === "govt-job").map((c) => c.slug);

const EDUCATION_BOARDS = [
  "All Boards",
  "Dhaka Board",
  "Rajshahi Board",
  "Chattogram Board",
  "Cumilla Board",
  "Sylhet Board",
  "Jashore Board",
  "Dinajpur Board",
  "Barishal Board",
  "Mymensingh Board",
  "Madrasah Board"
];

const DEFAULT_EXAM_YEARS = ["2024", "2025", "2026"];

const SCHOLARSHIP_SUBJECTS = [
  {
    "slug": "bangla",
    "name": "Bangla (বাংলা)"
  },
  {
    "slug": "english",
    "name": "English (ইংরেজি)"
  },
  {
    "slug": "math",
    "name": "Math (গণিত)"
  },
  {
    "slug": "science",
    "name": "Science (বিজ্ঞান)"
  },
  {
    "slug": "bgs",
    "name": "BGS — Bangladesh and Global Studies (বাংলাদেশ ও বিশ্বপরিচয়)"
  }
];

const ACADEMIC_TAXONOMY = {
  "scholarship": {
    "title": "Scholarship Exam (Class 5 & 8)",
    "classes": {
      "class-5": {
        "slug": "class-5",
        "name": "Class 5",
        "title": "Class 5 Scholarship Exam Question Bank",
        "bn": "৫ম শ্রেণির বৃত্তি পরীক্ষা",
        "subjects": [
          {
            "slug": "bangla",
            "name": "Bangla (বাংলা)"
          },
          {
            "slug": "english",
            "name": "English (ইংরেজি)"
          },
          {
            "slug": "math",
            "name": "Math (গণিত)"
          },
          {
            "slug": "science",
            "name": "Science (বিজ্ঞান)"
          },
          {
            "slug": "bgs",
            "name": "BGS — Bangladesh and Global Studies (বাংলাদেশ ও বিশ্বপরিচয়)"
          }
        ]
      },
      "class-8": {
        "slug": "class-8",
        "name": "Class 8",
        "title": "Class 8 Scholarship Exam Question Bank",
        "bn": "৮ম শ্রেণির জুনিয়র বৃত্তি পরীক্ষা",
        "subjects": [
          {
            "slug": "bangla",
            "name": "Bangla (বাংলা)"
          },
          {
            "slug": "english",
            "name": "English (ইংরেজি)"
          },
          {
            "slug": "math",
            "name": "Math (গণিত)"
          },
          {
            "slug": "science",
            "name": "Science (বিজ্ঞান)"
          },
          {
            "slug": "bgs",
            "name": "BGS — Bangladesh and Global Studies (বাংলাদেশ ও বিশ্বপরিচয়)"
          }
        ]
      }
    }
  },
  "ssc": {
    "level": "SSC",
    "category_slug": "ssc-test-paper",
    "years": [
      "2024",
      "2025",
      "2026"
    ],
    "groups": {
      "common-subjects": {
        "slug": "common-subjects",
        "name": "Common Subjects",
        "bn": "সকল বিভাগের আবশ্যিক বিষয়",
        "subjects": [
          {
            "slug": "bangla-1st-paper",
            "name": "Bangla 1st Paper"
          },
          {
            "slug": "bangla-2nd-paper",
            "name": "Bangla 2nd Paper"
          },
          {
            "slug": "english-1st-paper",
            "name": "English 1st Paper"
          },
          {
            "slug": "english-2nd-paper",
            "name": "English 2nd Paper"
          },
          {
            "slug": "general-math",
            "name": "General Math"
          },
          {
            "slug": "ict",
            "name": "ICT"
          },
          {
            "slug": "religion-islam",
            "name": "Religion (Islam)"
          },
          {
            "slug": "religion-hindu",
            "name": "Religion (Hindu)"
          },
          {
            "slug": "religion-buddhist",
            "name": "Religion (Buddhist)"
          },
          {
            "slug": "religion-christian",
            "name": "Religion (Christian)"
          },
          {
            "slug": "general-science",
            "name": "General Science"
          },
          {
            "slug": "agriculture-studies",
            "name": "Agriculture Studies"
          },
          {
            "slug": "home-science",
            "name": "Home Science"
          }
        ]
      },
      "science": {
        "slug": "science",
        "name": "Science",
        "bn": "বিজ্ঞান বিভাগ",
        "subjects": [
          {
            "slug": "physics",
            "name": "Physics"
          },
          {
            "slug": "chemistry",
            "name": "Chemistry"
          },
          {
            "slug": "biology",
            "name": "Biology"
          },
          {
            "slug": "higher-math",
            "name": "Higher Math"
          },
          {
            "slug": "bgs",
            "name": "BGS (Bangladesh and Global Studies)"
          }
        ]
      },
      "commerce": {
        "slug": "commerce",
        "name": "Commerce (Business Studies)",
        "bn": "ব্যবসায় শিক্ষা বিভাগ",
        "subjects": [
          {
            "slug": "accounting",
            "name": "Accounting"
          },
          {
            "slug": "finance",
            "name": "Finance (Finance & Banking)"
          },
          {
            "slug": "business-entrepreneurship",
            "name": "Business Entrepreneurship"
          }
        ]
      },
      "arts": {
        "slug": "arts",
        "name": "Arts (Humanities)",
        "bn": "মানবিক বিভাগ",
        "subjects": [
          {
            "slug": "history",
            "name": "History (History of Bangladesh and World Civilization)"
          },
          {
            "slug": "civics",
            "name": "Civics (Civics & Citizenship)"
          },
          {
            "slug": "economics",
            "name": "Economics"
          },
          {
            "slug": "geography",
            "name": "Geography (Geography & Environment)"
          }
        ]
      }
    }
  },
  "hsc": {
    "level": "HSC",
    "category_slug": "hsc-test-paper",
    "years": [
      "2024",
      "2025",
      "2026"
    ],
    "groups": {
      "common-subjects": {
        "slug": "common-subjects",
        "name": "Common Subjects",
        "bn": "সকল বিভাগের আবশ্যিক বিষয়",
        "subjects": [
          {
            "slug": "bangla-1st-paper",
            "name": "Bangla 1st Paper"
          },
          {
            "slug": "bangla-2nd-paper",
            "name": "Bangla 2nd Paper"
          },
          {
            "slug": "english-1st-paper",
            "name": "English 1st Paper"
          },
          {
            "slug": "english-2nd-paper",
            "name": "English 2nd Paper"
          },
          {
            "slug": "ict",
            "name": "ICT"
          }
        ]
      },
      "science": {
        "slug": "science",
        "name": "Science",
        "bn": "বিজ্ঞান বিভাগ",
        "subjects": [
          {
            "slug": "physics-1st-paper",
            "name": "Physics 1st Paper"
          },
          {
            "slug": "physics-2nd-paper",
            "name": "Physics 2nd Paper"
          },
          {
            "slug": "chemistry-1st-paper",
            "name": "Chemistry 1st Paper"
          },
          {
            "slug": "chemistry-2nd-paper",
            "name": "Chemistry 2nd Paper"
          },
          {
            "slug": "biology-1st-paper",
            "name": "Biology 1st Paper"
          },
          {
            "slug": "biology-2nd-paper",
            "name": "Biology 2nd Paper"
          },
          {
            "slug": "higher-math-1st-paper",
            "name": "Higher Math 1st Paper"
          },
          {
            "slug": "higher-math-2nd-paper",
            "name": "Higher Math 2nd Paper"
          }
        ]
      },
      "commerce": {
        "slug": "commerce",
        "name": "Commerce (Business Studies)",
        "bn": "ব্যবসায় শিক্ষা বিভাগ",
        "subjects": [
          {
            "slug": "accounting-1st-paper",
            "name": "Accounting 1st Paper"
          },
          {
            "slug": "accounting-2nd-paper",
            "name": "Accounting 2nd Paper"
          },
          {
            "slug": "management-1st-paper",
            "name": "Management 1st Paper (Business Organization & Management 1st Paper)"
          },
          {
            "slug": "management-2nd-paper",
            "name": "Management 2nd Paper (Business Organization & Management 2nd Paper)"
          },
          {
            "slug": "finance-1st-paper",
            "name": "Finance 1st Paper (Finance, Banking & Insurance 1st Paper)"
          },
          {
            "slug": "finance-2nd-paper",
            "name": "Finance 2nd Paper (Finance, Banking & Insurance 2nd Paper)"
          },
          {
            "slug": "marketing-1st-paper",
            "name": "Marketing 1st Paper (Production Management & Marketing 1st Paper)"
          },
          {
            "slug": "marketing-2nd-paper",
            "name": "Marketing 2nd Paper (Production Management & Marketing 2nd Paper)"
          }
        ]
      },
      "arts": {
        "slug": "arts",
        "name": "Arts (Humanities)",
        "bn": "মানবিক বিভাগ",
        "subjects": [
          {
            "slug": "history-1st-paper",
            "name": "History 1st Paper"
          },
          {
            "slug": "history-2nd-paper",
            "name": "History 2nd Paper"
          },
          {
            "slug": "civics-1st-paper",
            "name": "Civics 1st Paper"
          },
          {
            "slug": "civics-2nd-paper",
            "name": "Civics 2nd Paper"
          },
          {
            "slug": "economics-1st-paper",
            "name": "Economics 1st Paper"
          },
          {
            "slug": "economics-2nd-paper",
            "name": "Economics 2nd Paper"
          },
          {
            "slug": "geography-1st-paper",
            "name": "Geography 1st Paper"
          },
          {
            "slug": "geography-2nd-paper",
            "name": "Geography 2nd Paper"
          },
          {
            "slug": "statistics-1st-paper",
            "name": "Statistics 1st Paper"
          },
          {
            "slug": "statistics-2nd-paper",
            "name": "Statistics 2nd Paper"
          },
          {
            "slug": "logic-1st-paper",
            "name": "Logic 1st Paper"
          },
          {
            "slug": "logic-2nd-paper",
            "name": "Logic 2nd Paper"
          },
          {
            "slug": "social-work-1st-paper",
            "name": "Social Work 1st Paper"
          },
          {
            "slug": "social-work-2nd-paper",
            "name": "Social Work 2nd Paper"
          },
          {
            "slug": "sociology-1st-paper",
            "name": "Sociology 1st Paper"
          },
          {
            "slug": "sociology-2nd-paper",
            "name": "Sociology 2nd Paper"
          },
          {
            "slug": "psychology-1st-paper",
            "name": "Psychology 1st Paper"
          },
          {
            "slug": "psychology-2nd-paper",
            "name": "Psychology 2nd Paper"
          },
          {
            "slug": "home-science-1st-paper",
            "name": "Home Science 1st Paper"
          },
          {
            "slug": "home-science-2nd-paper",
            "name": "Home Science 2nd Paper"
          }
        ]
      }
    }
  }
};

module.exports = {
  BASE_DIR, DATA_DIR, DB_PATH, PROTECTED_PDF_DIR, PROTECTED_VIDEO_DIR,
  UPLOAD_DIR, BACKUP_DIR, STATIC_DIR, IMAGES_DIR, CARDS_DIR,
  SITE_NAME, SITE_DOMAIN, SITE_URL, DEFAULT_SUPPORT_EMAIL, DEFAULT_HELPLINE,
  APP_SECRET, DEFAULT_HOST, DEFAULT_PORT,
  SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_PDF_BUCKET,
  MAIN_CATEGORIES, CATEGORY_BY_SLUG, GOVT_JOB_SLUGS,
  EDUCATION_BOARDS, DEFAULT_EXAM_YEARS, SCHOLARSHIP_SUBJECTS, ACADEMIC_TAXONOMY,
};
