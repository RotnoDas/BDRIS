# Bangladesh Birth & Death Registration Portal (BDRIS) — Competition Concept Redesign

> **Concept Redesign Prototype · Fictitious Sample Data Only**  
> An accessible, Bangla-first, mobile-first national-competition frontend redesign of the Bangladesh Birth and Death Registration Information System (`bdris.gov.bd`), unifying citizen registration services, instant certificate verification (`everify.bdris.gov.bd`), and public guides, fees, and legal references (`orgbdr.gov.bd`) into one calm, authoritative civic portal.  
> **Zero live `.gov.bd` APIs are called. No real authentication, SMS, payment processing, or personal data collection occurs. All records, statistics, and sample fees are clearly labelled demo data.**

---

## Key Highlights & Verified Benchmarks

- **Complete 35-Page Portal (`38` Next.js App Router build routes):** Unified Homepage, dedicated Birth & Death Service Landing Pages, 8-step Birth & 7-step Death Wizards, 5-step Record Correction Wizards, Certificate Verification, Public Application Tracking, Record Search, Certificate Reprint, Cancellation Request, A4 Print Center, Simulated Fee Payment, Citizen & Registrar Demo Auth, Citizen Dashboard, Guides/Fees/FAQ, Laws/Statistics, Help, Legal pages, and System States (`404`, `500`, Offline, Session Timeout, Loading Skeletons).
- **Sovereign Bangladeshi Civic Design System:** Deep institutional bottle green (`#005844`, `#087A60`, `#003E30`), restrained flag crimson (`#C82035`), decorative heritage gold (`#B8892B`), light & dark woven Jamdani/Nakshi SVG textures (`< 600 bytes`), authentic circular BDRIS emblem (`public/brand/bdris-logo.png`), and WCAG AAA High-Contrast mode.
- **Bangla-First Bilingual (`bn` default, `en` toggle):** `2,062` keys in `src/messages/bn.json` and `2,062` keys in `src/messages/en.json` (**100% parity, zero hard-coded UI strings**), `Intl` Bengali numeral formatting (`০–৯`) while accepting both Bangla and Latin digits in every numeric field.
- **Zero `axe-core` Violations Across All 35 Routes:** Audited `42` views (`35` desktop `1440px` + `5` mobile `390px` + `2` High Contrast) with `axe-core 4.10.3` (`wcag2a/aa/21a/21aa/22aa/best-practice`) — **`0` total violations, `0` serious/critical issues**.
- **Lighthouse 100 / 100 / 100 / 100 (Production Build):** Measured across `8` desktop and mobile audits (`Home`, `Birth Service`, `Birth Wizard`, `Death Service`, `Verify`, `Track`) — **Performance `100`, Accessibility `100`, Best Practices `100`, SEO `100`**, `CLS = 0`, Desktop LCP `0.3 s`, Mobile LCP `1.2–1.4 s`, Mobile TBT `20–50 ms`.
- **10-Viewport Responsive Stress-Tested:** Verified from `320px` ultra-narrow Android phones through `1536px` wide monitors (`320, 360, 375, 390, 414, 768, 1024, 1280, 1440, 1536px`) plus `125%` (`অ+`) text zoom and High Contrast mode with zero horizontal overflow.

---

## Tech Stack

- **Framework:** Next.js `16.5.3` (App Router, Turbopack), React `19.3.1`, TypeScript `5.8.3` (`strict: true`)
- **Styling & Tokens:** Tailwind CSS v4 mapped to CSS Custom Properties (`src/app/globals.css`), Light (`AA/AAA`) & High-Contrast (`AAA`) themes, persistent `অ- / অ / অ+` (`100% / 112% / 125%`) text scaling, pure `180–220ms` CSS transitions respecting `prefers-reduced-motion` (zero runtime `motion/react` overhead in `src/`)
- **UI Primitives:** Radix UI (`accordion`, `checkbox`, `dialog`, `label`, `popover`, `radio-group`, `select`, `slot`, `tabs`, `toast`), `lucide-react`, custom lightweight SVG civic illustrations
- **Forms & Validation:** `react-hook-form` + `zod` + custom reusable Wizard Engine (`src/components/ui/wizard-engine.tsx`) with `localStorage` draft autosave, resume banner, clear-draft button, and `ErrorSummary`
- **Internationalization:** `next-intl` (`bn` default, `en` live toggle)
- **Charts & Print:** Recharts (with accessible data table toggles) and dedicated `@page { size: A4 portrait }` print stylesheet
- **Quality Tooling:** ESLint (`eslint-config-next`), Prettier (`prettier-plugin-tailwindcss`), strict `tsc --noEmit`, `axe-core 4.10.3`

---

## Local Installation & Run Commands

### Prerequisites
- **Node.js** `20+` (verified on Node `v26.13.1` / npm `11.20.0`)

### Setup & Development
```bash
# 1. Clone and enter the project
git clone https://github.com/RotnoDas/BDRIS.git
cd BDRIS

# 2. Install dependencies
npm install

# 3. Start local development server (http://localhost:3000)
npm run dev
```

### Verification & Production Run
```bash
# TypeScript strict type check
npm run typecheck

# ESLint check
npm run lint

# Prettier formatting check
npm run format:check

# Build optimized production bundle
npm run build

# Serve production build locally (http://localhost:3000)
npm run start
```

---

## Project Structure

```text
d:\bdris
├── docs/
│   ├── competition/              # 4 final full-page Bangla competition screens (1440px & 390px)
│   │   ├── 01_Homepage_Desktop.png
│   │   ├── 02_Homepage_Mobile.png
│   │   ├── 03_Birth_Service_Desktop.png
│   │   └── 04_Birth_Service_Mobile.png
│   ├── screenshots/              # Phase-by-phase QA visual archive (phase-03 through phase-07 before/after)
│   ├── PLAN.md                   # Master 8-phase redesign strategy
│   ├── PROJECT_AUDIT.md          # Phase 01 baseline codebase & live-site audit
│   ├── DESIGN_TOKENS.md          # Sovereign color, typography, Jamdani motif & contrast spec
│   ├── SITEMAP.md                # Unified 35-page information architecture
│   ├── DESIGN_RATIONALE.md       # Competition judges' brief (before/after, UX, innovations, WCAG)
│   ├── FINAL_QA_REPORT.md        # Actual measured technical, functional, Axe & Lighthouse QA report
│   ├── COMPETITION_CHECKLIST.md  # Competition submission & standing-rules checklist
│   ├── BANGLA_REVIEW.md          # Bangla copy proofreading inventory
│   └── PROGRESS.md               # Complete 8-phase execution log
├── public/brand/
│   └── bdris-logo.png            # Official circular BDRIS emblem (256x256 PNG)
└── src/
    ├── app/                      # 35 App Router pages + icon.png + error/not-found/loading boundaries
    ├── components/ui/            # 25+ accessible typed primitives, PageHeader, WizardEngine, Civic Illustrations
    ├── features/                 # Feature modules (home, birth-service, death-service, birth-wizard, death-wizard,
    │                             #   correction, reprint, cancel, record-search, verify, track, print, pay,
    │                             #   auth, dashboard, guides, laws, help, legal, layout, accessibility, design-system)
    ├── i18n/                     # next-intl locale configuration (bn default, en toggle)
    ├── lib/                      # Validators, BD geo dataset, Intl formatters, demo localStorage persistence
    └── messages/                 # bn.json & en.json (2,062 keys each, 100% parity)
```

---

## Demo Data & Demo Codes Cheatsheet (For Judges & Evaluators)

Every interactive flow provides **one-click sample fill buttons** and predictable local demo rules:

| Flow / Route | Demo Input / Code | Expected Result |
|---|---|---|
| **Demo OTP (All Wizards & Auth)** | `123456` | Verifies mobile OTP on Birth Wizard, Death Wizard, Correction Wizard, Register (`/user/create`), Forgot Password (`/forgot-password`), and Staff 2FA Login (`/staff/login`). |
| **Verify Certificate (`/verify` & Home widget)** | Any 17-digit number **ending in `1`** (e.g., `20012691043201181` + `2001-05-14`) | Returns **Verified** bilingual sample Birth or Death certificate with official BDRIS seal. Any other last digit returns **Not found**. |
| **Track Application (`/track`)** | ID **ending in `1`** (e.g., `BDRIS-2026-10421`) | Returns **Certificate ready** (all 5 timeline stages completed). |
| **Track Application (`/track`)** | ID **ending in `2`** (e.g., `BDRIS-2026-10422`) | Returns **Under review at local registrar**. |
| **Track Application (`/track`)** | ID **ending in `3`** (e.g., `BDRIS-2026-10423`) | Returns **Awaiting fee payment** with direct **Pay fee online** CTA (`/pay?...&fee=25`). |
| **Track Application (`/track`)** | Any other ending digit (e.g., `...9`) | Returns **Not found** with troubleshooting hints. |
| **Birth Service Page (`/services/birth`)** | Select Age / Birth Place / Relationship / Location | Dynamically builds a personalized document checklist & Rules 2018 sample fee; checkbox progress persists in `localStorage`. |
| **Birth Wizard (`/services/birth/apply`)** | Click **"Fill step with sample data"** on each step (OTP `123456`) | Demonstrates all 8 steps, real-time **Live Bilingual Certificate Preview**, cascading BD addresses, `01/01/2001` parental UBRN helper, draft autosave/resume, A4 Print, `/pay`, and `/dashboard` persistence. |
| **Death Wizard (`/services/death/apply`)** | Click **"Load sample birth record"** on Step 1 + sample fill (OTP `123456`) | Demonstrates Act 2004 UBRN prerequisite lookup, 7-step flow, OTP verification, A4 Print, and `/dashboard` persistence. |
| **Record Search (`/services/birth/search`, `/services/death/search`)** | 1-click sample fill or search by 17-digit number / Name + Date + District | Filters sample bilingual records with direct Verify, Reprint, and Correction links. |
| **Reprint & Correction (`/services/*/reprint`, `/services/*/correction`)** | 17-digit number ending in `1` / sample fill (OTP `123456`) | Demonstrates bilingual Reprint preview and 5-step Current → Proposed diff Correction wizard with Rules 2018 auto-fee (`BDT 100` DOB / `BDT 50` others). |
| **Citizen Login & Dashboard (`/login` → `/dashboard`)** | Mobile `01712345678` / Password `demo1234` *(or 1-click Demo Citizen fill)* | Opens **My Applications (`/dashboard`)** displaying KPI summary, locally submitted applications, live saved drafts, Print/Track actions, and live Session Timeout / Offline / Skeleton previews. |
| **Registrar Staff Login (`/staff/login`)** | User `registrar.dhaka` / Password `demo1234` / 2FA OTP `123456` | Signs in as sample Registrar account with clear Return-to-Home link. |

---

## Competition Documentation Index

- **Final QA & Measured Scores:** [docs/FINAL_QA_REPORT.md](docs/FINAL_QA_REPORT.md)
- **Judges' Design Rationale:** [docs/DESIGN_RATIONALE.md](docs/DESIGN_RATIONALE.md)
- **Competition Deliverables Checklist:** [docs/COMPETITION_CHECKLIST.md](docs/COMPETITION_CHECKLIST.md)
- **Design Tokens & Contrast Matrix:** [docs/DESIGN_TOKENS.md](docs/DESIGN_TOKENS.md)
- **Unified 35-Page Sitemap:** [docs/SITEMAP.md](docs/SITEMAP.md)
- **8-Phase Progress Log:** [docs/PROGRESS.md](docs/PROGRESS.md)
