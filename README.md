# prosnobd (`www.prosnobd.com`) — Node.js Edition

Complete, high-performance, mobile-first educational web portal tailored for students and job seekers in Bangladesh, built on **Node.js** + **SQLite** + **Supabase** backend persistence.

## Requirements & Quick Start

- **Node.js 22.5+ LTS** (recommended — uses built-in `node:sqlite`, zero native compilation) or **Node.js 20 LTS** (installs `better-sqlite3` via `npm install`).

```bash
# 1. Configure environment (copy .env.example -> .env and fill in Supabase keys)
cp .env.example .env

# 2. (Optional on Node 22.5+, required on Node 20) Install dependencies
npm install

# 3. Start the server (or double-click start.bat on Windows)
npm start
```

Open **http://127.0.0.1:8080** in your browser.

To run the full 16-suite end-to-end verification suite:

```bash
npm test
```

## Architecture (Node.js Modules)

| File | Purpose |
|---|---|
| `server.js` | Node.js `node:http` server, static asset serving (with strict `.pdf`/`.mp4` 403 blocking), SSR SPA shell, referral cookie tracking & hourly scheduler |
| `routes_api.js` | All public, student, auth, view-only PDF & HTTP Range video streaming, OMR Mock Test, checkout, refund, affiliate, and inquiry APIs |
| `routes_admin.js` | Role-based Main Admin & Editor CMS/management endpoints with strict Main Admin vs Editor data isolation |
| `ssr_and_svg.js` | Dynamic per-route SSR SEO/Open Graph metadata, HTML shell, and SVG art/campus/subject banner generators |
| `db.js` | SQLite layer (`node:sqlite` with `better-sqlite3` fallback), complete 30-table schema, `seed_data.json` loader & `VACUUM INTO` backups |
| `services.js` | Homepage 2×2 BST daily rotation, latest-year-first PDF sorting, paywall/subscription checks, 30% Mock Test discount & permanent student history |
| `security.js` | `node:crypto` PBKDF2-SHA256 hashing, HMAC stream tokens, Bangladeshi phone/Bangla-digit normalization & brute-force rate limiter |
| `supabase_sync.js` & `supabase_storage.js` | Native `fetch()` real-time persistence for all website forms/inquiries and private `protected-pdfs` bucket streaming |
| `config.js`, `admission_config.js`, `test_paper_config.js`, `govt_job_config.js` | Complete portal configuration & academic/admission/test-paper/govt-job taxonomies |
| `supabase/schema.sql` | Complete Supabase PostgreSQL schema, Row-Level Security (RLS) policies, and private `protected-pdfs` Storage bucket |
| `static/` | Mobile-first frontend SPA (`styles.css`, `supabaseClient.js`, `api.js`, `components.js`, `pages.js`, `admin.js`) |

## Pre-Seeded Accounts

| Role | Login Path | Email | Password |
|---|---|---|---|
| **Main Admin (Owner)** | `/admin/login` | `dattada100@gmail.com` | `D+T12072026` |
| **Main Admin (Demo)** | `/admin/login` | `admin@prosnobd.com` | `Admin@123` |
| **Editor** | `/admin/login` | `editor@prosnobd.com` | `Editor@123` |
| **Student** | `/login` | `student@prosnobd.com` | `Student@123` |
| **Affiliate** | `/affiliate/login` | `affiliate@prosnobd.com` | `Affiliate@123` |

## Key Implemented Capabilities
- **Primary Menubar & Global Search**: Scholarship (Class 5 & 8), SSC, HSC, Admission Test (24 dedicated universities + campus carousels), Test Paper (SSC 25 + HSC 41 subjects × 4 Q&A sections), all 10 Govt. Job categories (232 dedicated pages), Others (10 Editable Courses + Live OMR Mock Test).
- **Strict 2×2 Homepage Grids & Daily 12:00 AM BST (UTC+6) Rotation**: Deterministic daily subject/page rotation with Admin pin override.
- **Strict View-Only PDF & Private Video Protection**: Payable PDFs strictly blocked without active subscription (`401`/`402`), streamed via short-lived HMAC tokens into an HTML5 Canvas viewer with dynamic user watermark overlay and disabled download/print/right-click.
- **Latest-Year-First PDF Ordering**: Automatically serializes all non-Others question bank PDFs by latest year first (supporting English & Bangla digits).
- **Single-Device Lock & Permanent Student History**: Device fingerprint binding, Admin approval workflow, and permanent lifetime sign-up & post-expiry subscription records.
- **Live Supabase Backend**: Every website form & inquiry (Sign-Up, Affiliate Register, Checkout, Device Change, Refund, Affiliate Payout, Contact Inquiry) saves directly into Supabase with strict RLS.
