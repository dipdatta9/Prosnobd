# prosnobd (`www.prosnobd.com`)

Complete, high-performance, mobile-first educational web portal tailored for students and job seekers in Bangladesh.

## Quick Start

Double-click `start.bat` or run:

```powershell
& "$env:LOCALAPPDATA\Python\pythoncore-3.14-64\python.exe" app.py
```

Then open **http://127.0.0.1:8080** in your browser.

> Zero external dependencies required — runs natively on Python 3.14 standard library + SQLite3.

## Pre-Seeded Demo Accounts

| Role | Email | Password | Highlights |
|---|---|---|---|
| **Admin** | `admin@prosnobd.com` | `Admin@123` | Full control panel: Validity, Device Locks, Refunds, Affiliates, Ad Slots, Legal CMS, Backups |
| **Editor** | `editor@prosnobd.com` | `Editor@123` | Manage PDFs, Photocards, Daily Rotation Pins & Mock Tests (including Unpublished Drafts) |
| **Student** | `student@prosnobd.com` | `Student@123` | Active BCS Subscription (gets automatic 30% OFF BCS Mock Test Package + single-device lock demo) |
| **Affiliate** | `affiliate@prosnobd.com` | `Affiliate@123` | Approved Affiliate (`?ref=FARHANA15`, Coupon `PROSNO10`, live analytics & bKash payout) |

## Key Implemented Capabilities
- **Primary Menubar & Global Search**: Scholarship, SSC & HSC Test Papers, University Admission, all 10 Govt. Job categories (BCS, Bank Job, Teacher, Judge, Engineer, BPSC, Police & NSI + Police sub-category, NBR, Power Sector, ACC), Others (4 Fixed Courses + Live OMR Mock Test), NO language toggle (`Noto Sans Bengali`).
- **Strict 2×2 Homepage Grids & Daily 12:00 AM BST (UTC+6) Rotation**: Deterministic daily index rotating BCS, Bank Job, Teacher, and Police cards + Admin pin override.
- **Reusable Animated `<AdSlot />`**: Placed after every content section (never inside modals, checkouts, or active timed Mock Test OMR sheets), using dedicated animated `prosnobd` brand PNG with one-click Admin swap to custom banner or ad network script.
- **Strict View-Only PDF & Private Video Protection**: Protected PDFs stored in `data/protected_pdfs/` (never publicly served), streamed via short-lived HMAC tokens into an HTML5 Canvas viewer with dynamic user watermark overlay and disabled download/print/right-click/Ctrl+S/Ctrl+P.
- **Single-Device Lock & Platform-Permission Workflow**: Device fingerprint binding, exact blocked-device message + "Request New Device Access" workflow, one-click Admin Approve (immediately terminates old sessions & logs switch) / Reject with automated Email/SMS notifications.
- **Mock Test Engine**: Interactive OMR sheet, countdown timer, `localStorage` auto-save, anti-cheating tab-switch counter, automatic 30% subscriber discount on matching category, Merit Rankings, and "My Wrong Answers" mistake bank.
- **Affiliate Program (`/affiliate`, `/affiliate/register`, `/affiliate/dashboard`)**: 15% commission on net paid amount, configurable buyer discount & stacking rule, bKash/Nagad only payouts (Min BDT 500), 30-day cookie, 7–10 day hold, anti-self-referral, automatic refund commission reversal.
- **Editable Legal CMS (`/terms-and-conditions`, `/refund-policy`, `/privacy-policy`)**: Bangladesh jurisdiction (no Dhaka restriction), dynamic support email & helpline interpolation, required Terms & Privacy acceptance checkboxes on Sign Up and all payment flows.
