# BDRIS Concept Redesign — Unified Sitemap & Information Architecture

**Architecture Principle:** Unify Bangladesh's three disconnected public vital-registration hosts (`bdris.gov.bd`, `everify.bdris.gov.bd`, `orgbdr.gov.bd`) plus fee payment preview (`epay`) into **one cohesive, task-first civic portal** with zero login walls for public citizen tasks and zero dead ends.

---

## 1. Global Navigation Architecture

### 1.1 Tier 1 — Official Government Strip (Top Bar)
- Deep sovereign green (`#003B2A`) strip with subtle crimson accent mark, clear **Concept Prototype** badge, and expandable *"কীভাবে নিশ্চিত হবেন / Here's how you know"* trust panel.
- Mobile (`< 768px`): Compact single-line height (`36px`) to preserve above-the-fold space.

### 1.2 Tier 2 — Utility & Accessibility Bar
- **Desktop & Tablet (`≥ 768px`):** Text Size (`অ- / অ / অ+`), High Contrast toggle (`উচ্চ কনট্রাস্ট`), Language switch (`বাংলা / English`), and contextual Account link (`লগইন` when logged out → `আমার আবেদনসমূহ` when logged in).
- **Mobile (`< 768px` — Phase 03 Compression):** Collapses `অ- / অ / অ+` and High Contrast into a single accessible **Accessibility Popover (`প্রবেশগম্যতা`)** inside the top bar alongside the Language switch, keeping mobile chrome compact (~108px total including header).

### 1.3 Tier 3 — Main Brand Header & 6-Item Primary Navigation
- **Left:** Official circular BDRIS logo (`public/brand/bdris-logo.png`) + bilingual institutional wordmark (**জন্ম ও মৃত্যু নিবন্ধন পোর্টাল / Birth & Death Registration Portal**).
- **Right:** `Ctrl+K` Command Palette search trigger (29 bilingual entries covering all services, FAQs, guides, laws & tools) + single labelled Mobile Menu Drawer (`মেনু / Menu`) on `< 1024px`.
- **Primary Navigation (Strict Maximum 6 Items):**

| # | Bangla | English | Route / Behavior |
|---|---|---|---|
| **1** | **সেবাসমূহ** | **Services** | 3-Column Mega Menu: (A) Birth Services, (B) Death Services, (C) Quick Tools + footer link to `/services` |
| **2** | **আবেদন ট্র্যাক করুন** | **Track Application** | `/track` — Public no-login milestone tracker |
| **3** | **সনদ যাচাই** | **Verify Certificate** | `/verify` — Unified Birth (UBRN) & Death (UDRN) verification |
| **4** | **নির্দেশিকা ও ফি** | **Guides** | `/guides` — Process, Documents & Fees, Searchable FAQ |
| **5** | **আইন ও বিধিমালা** | **Laws and Policies** | `/laws` — Act 2004, Rules 2018, Guidelines 2021 & Sample Statistics |
| **6** | **যোগাযোগ ও সহায়তা** | **Contact and Help** | `/help` — `16152` Helpline, Office Address, Feedback Form |

---

## 2. Complete Unified Route Map (All 35 Page Routes · 38 Build Routes)

```text
/                                   ★ COMPETITION SCREEN #1 & #2 — Homepage (Desktop & Mobile)
│                                     Sovereign Civic Hero, Intelligent Autocomplete Search, Live Certificate
│                                     Visual, 6 Quick Actions, Quick-Verify, 4×4 All Services, 3-Step Journey,
│                                     Notices, Sample Stats, Documents & Fee Finder, FAQ + 16152 Helpline
│
├── /services                       Services Overview Directory (All Birth, Death & Quick Tools)
│   ├── /services/birth             ★ COMPETITION SCREEN #3 & #4 — Birth Registration Service Landing
│   │                                 6-Topic Overview (Grid + Mobile Accordion), Interactive Smart Eligibility
│   │                                 & Document Guide, 5-Step Process, Related Services, FAQ, Sticky Rail & Dock
│   ├── /services/birth/apply       New Birth Registration (8-Step Wizard + Live Bilingual Certificate Preview)
│   ├── /services/birth/correction  Birth Record Correction (5-Step Diff Wizard + Auto Fee & Tier)
│   ├── /services/birth/reprint     Birth Certificate Reprint (Lookup + Challenge + Preview + Request)
│   ├── /services/birth/search      Birth Registration Record Search (17-digit Number or Name + Date + District)
│   ├── /services/birth/cancel      Birth Certificate Cancellation Guidance & Demo Request Form
│   ├── /services/death             Death Registration Service Landing (Act 2004 UBRN Prereq & Checklist)
│   ├── /services/death/apply       New Death Registration (7-Step Wizard + Act 2004 UBRN Prereq)
│   ├── /services/death/correction  Death Record Correction (5-Step Diff Wizard)
│   ├── /services/death/reprint     Death Certificate Reprint (Lookup + Preview + Request)
│   ├── /services/death/search      Death Registration Record Search
│   └── /services/death/cancel      Death Certificate Cancellation Guidance & Demo Request Form
│
├── /verify                         Unified Birth (UBRN) & Death (UDRN) Verification (Replaces everify)
├── /track                          Public Application Status Tracker (No Login Required)
├── /print                          Unified A4 Print Center (Birth, Death, Correction & Reprint)
├── /pay                            Simulated Online Fee Payment (Demo ePay Receipt)
│
├── /guides                         Citizen Guides Hub
│   ├── /guides/process             How to Apply (Illustrated 4 Steps · Domestic vs. Mission Abroad)
│   ├── /guides/fees-documents      Interactive Fee & Document Finder + Rules 2018 Scenario Table
│   └── /guides/faq                 Searchable 12-Item Bilingual FAQ (Category Filter + Anchors)
│
├── /laws                           Laws, Rules & Guidelines (Act 2004, Rules 2018, Guidelines 2021 + PDF Previews)
│   └── /laws/statistics            Registration Information & 3 Localized Sample-Data Recharts Views
│
├── /help                           Contact, 16152 Helpline, Office Address & Citizen Feedback Form
│
├── /login                          Unified Portal Login (Citizen & Registrar Staff Tabs + Return to Home)
├── /staff/login                    Direct Registrar Staff Login Tab (Demo 2FA)
├── /user/create                    Create Citizen Account After OTP (Demo OTP 123456)
├── /staff/create-user              Registrar User Onboarding Alias
├── /forgot-password                OTP-Verified Password Reset (Demo OTP 123456)
├── /dashboard                      My Applications Dashboard (Live Browser Drafts + Statuses + System Previews)
│
├── /sitemap                        Full Portal HTML Sitemap
├── /privacy                        Concept Prototype Privacy Disclosure
├── /accessibility                  WCAG 2.2 AA Accessibility Statement
├── /design-system                  Interactive Design System & Component Showcase
└── System States                   not-found.tsx (404), error.tsx (500), loading.tsx, OfflineNotice, SessionTimeoutDialog
```

---

## 3. Navigation & Wayfinding Rules

1. **Zero Login Traps:** Every citizen lookup (`/verify`, `/track`, `/print`, `/guides/*`, `/laws/*`) and transactional wizard (`/services/*/apply`, `/services/*/correction`, `/services/*/reprint`) works cleanly without authentication.
2. **Deep-Link Safe:** Every single route above supports direct URL visits, browser refresh, and bookmarking (eliminating live `bdris.gov.bd`'s HTTP 403 Referer lock).
3. **Consistent Breadcrumbs:** Every inner page begins with semantic breadcrumbs (`হোম › বিভাগ › বর্তমান পাতা`) with `aria-current="page"`.
4. **Always-Available Escape Hatch:** Clicking the BDRIS emblem/wordmark always returns cleanly to `/`; Login pages include an explicit *"Return to Home"* banner.
