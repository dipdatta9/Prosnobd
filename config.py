import os
from datetime import timezone, timedelta

BASE_DIR = os.path.dirname(os.path.abspath(__file__))


def _load_dotenv_file(env_path: str):
    """Lightweight zero-dependency .env loader so SUPABASE_* vars work out of the box."""
    if not os.path.isfile(env_path):
        return
    try:
        with open(env_path, "r", encoding="utf-8") as f:
            for raw in f:
                line = raw.strip()
                if not line or line.startswith("#") or "=" not in line:
                    continue
                k, v = line.split("=", 1)
                k = k.strip()
                v = v.strip().strip('"').strip("'")
                if k and k not in os.environ:
                    os.environ[k] = v
    except OSError:
        pass


_load_dotenv_file(os.path.join(BASE_DIR, ".env"))

# Supabase Integration (supports standard SUPABASE_* as well as NEXT_PUBLIC_/VITE_ prefixes)
SUPABASE_URL = (
    os.environ.get("SUPABASE_URL")
    or os.environ.get("NEXT_PUBLIC_SUPABASE_URL")
    or os.environ.get("VITE_SUPABASE_URL")
    or ""
).strip().rstrip("/")

SUPABASE_ANON_KEY = (
    os.environ.get("SUPABASE_ANON_KEY")
    or os.environ.get("NEXT_PUBLIC_SUPABASE_ANON_KEY")
    or os.environ.get("VITE_SUPABASE_ANON_KEY")
    or ""
).strip()

# Server-only Service Role Key (NEVER sent to the browser)
SUPABASE_SERVICE_ROLE_KEY = (os.environ.get("SUPABASE_SERVICE_ROLE_KEY") or "").strip()
SUPABASE_PDF_BUCKET = (os.environ.get("SUPABASE_PDF_BUCKET") or "protected-pdfs").strip()

DATA_DIR = os.path.join(BASE_DIR, "data")
DB_PATH = os.path.join(DATA_DIR, "prosnobd.db")
PROTECTED_PDF_DIR = os.path.join(DATA_DIR, "protected_pdfs")
PROTECTED_VIDEO_DIR = os.path.join(DATA_DIR, "protected_videos")
UPLOAD_DIR = os.path.join(DATA_DIR, "uploads")
BACKUP_DIR = os.path.join(DATA_DIR, "backups")
STATIC_DIR = os.path.join(BASE_DIR, "static")
IMAGES_DIR = os.path.join(STATIC_DIR, "images")
CARDS_DIR = os.path.join(IMAGES_DIR, "cards")

# Bangladesh Standard Time (UTC+6)
BST = timezone(timedelta(hours=6))

SITE_NAME = "prosnobd"
SITE_DOMAIN = "www.prosnobd.com"
SITE_URL = "https://www.prosnobd.com"
DEFAULT_SUPPORT_EMAIL = "support@prosnobd.com"
DEFAULT_HELPLINE = "+880 1700-000999"

# Secret for HMAC signing of short-lived PDF/video stream tokens & cookies
APP_SECRET = os.environ.get("PROSNOBD_SECRET", "prosnobd-2026-secure-hmac-secret-key-bd-portal-v1")

# Default Server Port
DEFAULT_HOST = "127.0.0.1"
DEFAULT_PORT = int(os.environ.get("PORT", "8080"))

# Canonical Category Definitions
MAIN_CATEGORIES = [
    {"slug": "scholarship", "name": "Scholarship", "bn": "বৃত্তি পরীক্ষা", "group": "scholarship", "price": 299, "mock_price": 199},
    {"slug": "ssc-test-paper", "name": "SSC Test Paper", "bn": "এসএসসি টেস্ট পেপার", "group": "test-papers", "price": 399, "mock_price": 249},
    {"slug": "hsc-test-paper", "name": "HSC Test Paper", "bn": "এইচএসসি টেস্ট পেপার", "group": "test-papers", "price": 449, "mock_price": 299},
    {"slug": "university-admission", "name": "University Admission", "bn": "বিশ্ববিদ্যালয় ভর্তি", "group": "university-admission", "price": 599, "mock_price": 349},
    {"slug": "bcs", "name": "BCS", "bn": "বিসিএস", "group": "govt-job", "price": 699, "mock_price": 399},
    {"slug": "bank-job", "name": "Bank Job", "bn": "ব্যাংক জব", "group": "govt-job", "price": 599, "mock_price": 349},
    {"slug": "teacher", "name": "Teacher", "bn": "শিক্ষক নিবন্ধন ও প্রাইমারি", "group": "govt-job", "price": 499, "mock_price": 299},
    {"slug": "judge", "name": "Judge", "bn": "জুডিশিয়ারি (BJS)", "group": "govt-job", "price": 799, "mock_price": 399},
    {"slug": "engineer", "name": "Engineer", "bn": "ইঞ্জিনিয়ার জব", "group": "govt-job", "price": 649, "mock_price": 349},
    {"slug": "bpsc", "name": "BPSC", "bn": "বিপিএসসি নন-ক্যাডার", "group": "govt-job", "price": 549, "mock_price": 299},
    {"slug": "police-nsi", "name": "Police & NSI", "bn": "পুলিশ ও এনএসআই", "group": "govt-job", "price": 549, "mock_price": 299},
    {"slug": "nbr", "name": "NBR", "bn": "এনবিআর", "group": "govt-job", "price": 499, "mock_price": 299},
    {"slug": "power-sector", "name": "Power Sector", "bn": "পাওয়ার সেক্টর", "group": "govt-job", "price": 599, "mock_price": 349},
    {"slug": "acc", "name": "ACC", "bn": "দুদক (ACC)", "group": "govt-job", "price": 549, "mock_price": 299},
]

CATEGORY_BY_SLUG = {c["slug"]: c for c in MAIN_CATEGORIES}
GOVT_JOB_SLUGS = [c["slug"] for c in MAIN_CATEGORIES if c["group"] == "govt-job"]

EDUCATION_BOARDS = [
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
    "Madrasah Board",
]

DEFAULT_EXAM_YEARS = ["2024", "2025", "2026"]

# Canonical Multi-Page Taxonomy (Single Source of Truth for SSR, API, UI & Admin/Editor Uploads)
SCHOLARSHIP_SUBJECTS = [
    {"slug": "bangla", "name": "Bangla (বাংলা)"},
    {"slug": "english", "name": "English (ইংরেজি)"},
    {"slug": "math", "name": "Math (গণিত)"},
    {"slug": "science", "name": "Science (বিজ্ঞান)"},
    {"slug": "bgs", "name": "BGS — Bangladesh and Global Studies (বাংলাদেশ ও বিশ্বপরিচয়)"},
]

ACADEMIC_TAXONOMY = {
    "scholarship": {
        "title": "Scholarship Exam (Class 5 & 8)",
        "classes": {
            "class-5": {
                "slug": "class-5",
                "name": "Class 5",
                "title": "Class 5 Scholarship Exam Question Bank",
                "bn": "৫ম শ্রেণির বৃত্তি পরীক্ষা",
                "subjects": SCHOLARSHIP_SUBJECTS,
            },
            "class-8": {
                "slug": "class-8",
                "name": "Class 8",
                "title": "Class 8 Scholarship Exam Question Bank",
                "bn": "৮ম শ্রেণির জুনিয়র বৃত্তি পরীক্ষা",
                "subjects": SCHOLARSHIP_SUBJECTS,
            },
        },
    },
    "ssc": {
        "level": "SSC",
        "category_slug": "ssc-test-paper",
        "years": DEFAULT_EXAM_YEARS,
        "groups": {
            "common-subjects": {
                "slug": "common-subjects",
                "name": "Common Subjects",
                "bn": "সকল বিভাগের আবশ্যিক বিষয়",
                "subjects": [
                    {"slug": "bangla-1st-paper", "name": "Bangla 1st Paper"},
                    {"slug": "bangla-2nd-paper", "name": "Bangla 2nd Paper"},
                    {"slug": "english-1st-paper", "name": "English 1st Paper"},
                    {"slug": "english-2nd-paper", "name": "English 2nd Paper"},
                    {"slug": "general-math", "name": "General Math"},
                    {"slug": "ict", "name": "ICT"},
                    {"slug": "religion-islam", "name": "Religion (Islam)"},
                    {"slug": "religion-hindu", "name": "Religion (Hindu)"},
                    {"slug": "religion-buddhist", "name": "Religion (Buddhist)"},
                    {"slug": "religion-christian", "name": "Religion (Christian)"},
                    {"slug": "general-science", "name": "General Science"},
                    {"slug": "agriculture-studies", "name": "Agriculture Studies"},
                    {"slug": "home-science", "name": "Home Science"},
                ],
            },
            "science": {
                "slug": "science",
                "name": "Science",
                "bn": "বিজ্ঞান বিভাগ",
                "subjects": [
                    {"slug": "physics", "name": "Physics"},
                    {"slug": "chemistry", "name": "Chemistry"},
                    {"slug": "biology", "name": "Biology"},
                    {"slug": "higher-math", "name": "Higher Math"},
                    {"slug": "bgs", "name": "BGS (Bangladesh and Global Studies)"},
                ],
            },
            "commerce": {
                "slug": "commerce",
                "name": "Commerce (Business Studies)",
                "bn": "ব্যবসায় শিক্ষা বিভাগ",
                "subjects": [
                    {"slug": "accounting", "name": "Accounting"},
                    {"slug": "finance", "name": "Finance (Finance & Banking)"},
                    {"slug": "business-entrepreneurship", "name": "Business Entrepreneurship"},
                ],
            },
            "arts": {
                "slug": "arts",
                "name": "Arts (Humanities)",
                "bn": "মানবিক বিভাগ",
                "subjects": [
                    {"slug": "history", "name": "History (History of Bangladesh and World Civilization)"},
                    {"slug": "civics", "name": "Civics (Civics & Citizenship)"},
                    {"slug": "economics", "name": "Economics"},
                    {"slug": "geography", "name": "Geography (Geography & Environment)"},
                ],
            },
        },
    },
    "hsc": {
        "level": "HSC",
        "category_slug": "hsc-test-paper",
        "years": DEFAULT_EXAM_YEARS,
        "groups": {
            "common-subjects": {
                "slug": "common-subjects",
                "name": "Common Subjects",
                "bn": "সকল বিভাগের আবশ্যিক বিষয়",
                "subjects": [
                    {"slug": "bangla-1st-paper", "name": "Bangla 1st Paper"},
                    {"slug": "bangla-2nd-paper", "name": "Bangla 2nd Paper"},
                    {"slug": "english-1st-paper", "name": "English 1st Paper"},
                    {"slug": "english-2nd-paper", "name": "English 2nd Paper"},
                    {"slug": "ict", "name": "ICT"},
                ],
            },
            "science": {
                "slug": "science",
                "name": "Science",
                "bn": "বিজ্ঞান বিভাগ",
                "subjects": [
                    {"slug": "physics-1st-paper", "name": "Physics 1st Paper"},
                    {"slug": "physics-2nd-paper", "name": "Physics 2nd Paper"},
                    {"slug": "chemistry-1st-paper", "name": "Chemistry 1st Paper"},
                    {"slug": "chemistry-2nd-paper", "name": "Chemistry 2nd Paper"},
                    {"slug": "biology-1st-paper", "name": "Biology 1st Paper"},
                    {"slug": "biology-2nd-paper", "name": "Biology 2nd Paper"},
                    {"slug": "higher-math-1st-paper", "name": "Higher Math 1st Paper"},
                    {"slug": "higher-math-2nd-paper", "name": "Higher Math 2nd Paper"},
                ],
            },
            "commerce": {
                "slug": "commerce",
                "name": "Commerce (Business Studies)",
                "bn": "ব্যবসায় শিক্ষা বিভাগ",
                "subjects": [
                    {"slug": "accounting-1st-paper", "name": "Accounting 1st Paper"},
                    {"slug": "accounting-2nd-paper", "name": "Accounting 2nd Paper"},
                    {"slug": "management-1st-paper", "name": "Management 1st Paper (Business Organization & Management 1st Paper)"},
                    {"slug": "management-2nd-paper", "name": "Management 2nd Paper (Business Organization & Management 2nd Paper)"},
                    {"slug": "finance-1st-paper", "name": "Finance 1st Paper (Finance, Banking & Insurance 1st Paper)"},
                    {"slug": "finance-2nd-paper", "name": "Finance 2nd Paper (Finance, Banking & Insurance 2nd Paper)"},
                    {"slug": "marketing-1st-paper", "name": "Marketing 1st Paper (Production Management & Marketing 1st Paper)"},
                    {"slug": "marketing-2nd-paper", "name": "Marketing 2nd Paper (Production Management & Marketing 2nd Paper)"},
                ],
            },
            "arts": {
                "slug": "arts",
                "name": "Arts (Humanities)",
                "bn": "মানবিক বিভাগ",
                "subjects": [
                    {"slug": "history-1st-paper", "name": "History 1st Paper"},
                    {"slug": "history-2nd-paper", "name": "History 2nd Paper"},
                    {"slug": "civics-1st-paper", "name": "Civics 1st Paper"},
                    {"slug": "civics-2nd-paper", "name": "Civics 2nd Paper"},
                    {"slug": "economics-1st-paper", "name": "Economics 1st Paper"},
                    {"slug": "economics-2nd-paper", "name": "Economics 2nd Paper"},
                    {"slug": "geography-1st-paper", "name": "Geography 1st Paper"},
                    {"slug": "geography-2nd-paper", "name": "Geography 2nd Paper"},
                    {"slug": "statistics-1st-paper", "name": "Statistics 1st Paper"},
                    {"slug": "statistics-2nd-paper", "name": "Statistics 2nd Paper"},
                    {"slug": "logic-1st-paper", "name": "Logic 1st Paper"},
                    {"slug": "logic-2nd-paper", "name": "Logic 2nd Paper"},
                    {"slug": "social-work-1st-paper", "name": "Social Work 1st Paper"},
                    {"slug": "social-work-2nd-paper", "name": "Social Work 2nd Paper"},
                    {"slug": "sociology-1st-paper", "name": "Sociology 1st Paper"},
                    {"slug": "sociology-2nd-paper", "name": "Sociology 2nd Paper"},
                    {"slug": "psychology-1st-paper", "name": "Psychology 1st Paper"},
                    {"slug": "psychology-2nd-paper", "name": "Psychology 2nd Paper"},
                    {"slug": "home-science-1st-paper", "name": "Home Science 1st Paper"},
                    {"slug": "home-science-2nd-paper", "name": "Home Science 2nd Paper"},
                ],
            },
        },
    },
}

for d in (DATA_DIR, PROTECTED_PDF_DIR, UPLOAD_DIR, BACKUP_DIR, IMAGES_DIR, CARDS_DIR):
    os.makedirs(d, exist_ok=True)
