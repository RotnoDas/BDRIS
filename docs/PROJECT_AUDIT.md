# BDRIS Existing Project Audit (Phase 01 of 08)

**Audited Repository:** `d:\bdris` (`bdris-redesign`, commit `7801851`)  
**Audit Date:** December 2026  
**Audit Mode:** Read-Only Deep Inspection *(zero application code modified during Phase 01)*  
**Purpose:** Establish a rigorous baseline of what already works cleanly in our Next.js BDRIS prototype and pinpoint every visual, structural, mobile, ergonomic, and accessibility improvement required to win 1st place in a national-level government redesign competition.

---

## 1. Existing Technology Stack & Architecture Inventory

The existing project is built on a modern, lightweight, accessible React/Next.js stack that **must be preserved** (no framework churn):

| Layer | Installed Packages & Versions | Current Health |
|---|---|---|
| **Framework & Runtime** | `next@^16.5.3` (App Router, Turbopack), `react@^19.3.1`, `typescript@^5.8.3` (`strict: true`) | **Healthy** — compiles 33 routes in `< 1s`, zero TS errors |
| **Styling & Design System** | `tailwindcss@^4.3.5`, `@tailwindcss/postcss`, CSS Custom Properties (`src/app/globals.css`), `class-variance-authority`, `clsx`, `tailwind-merge` | **Healthy** — Light + WCAG AAA High-Contrast themes + `A-/A/A+` root scaling |
| **Accessible UI Primitives** | `@radix-ui/react-{accordion,checkbox,dialog,label,popover,radio-group,select,tabs,toast,slot}` | **Healthy** — keyboard & ARIA semantics verified |
| **Forms & Validation** | `react-hook-form@^7.93.0`, `@hookform/resolvers`, `zod@^4.6.7`, custom `useWizard<TData>` + `WizardShell` | **Healthy logic, layout bug in sticky footer** (see §4.1) |
| **Bilingual i18n** | `next-intl@^4.17.4` (`src/messages/bn.json` & `src/messages/en.json` — **1,507 keys each**, 100% parity), `Intl` Bengali numeral/date formatters | **Healthy** — Bangla default (`bn`), live English toggle (`en`) |
| **Visuals, Charts & Motion** | `lucide-react@^1.94.0`, `recharts@^3.11.3`, `motion@^15.0.3`, custom SVG illustrations (`civic-illustration.tsx`), official local logo (`public/brand/bdris-logo.png`, `src/app/icon.png`) | **Functional, needs visual craft elevation** (see §4.4) |
| **Tooling & QA** | `eslint@^9.26.0`, `eslint-config-next`, `prettier@^3.5.3`, `prettier-plugin-tailwindcss`, `axe-core@^4.10.3` | **Healthy** — 0 lint errors, 30/30 routes at 100 Lighthouse Accessibility |

---

## 2. Existing Route, Feature & Component Inventory

### 2.1 Existing Routes (`src/app/` — 33 Built Routes)
- **Core Public Hub (5):** `/` (Home), `/services` (Directory), `/verify` (Unified Birth/Death Verification), `/track` (Public Status Tracker), `/print` (Standalone A4 Print Center)
- **Transactional Flows (8):** `/services/birth/apply` (8-step Birth Wizard), `/services/birth/correction` (5-step Correction Wizard), `/services/birth/reprint` (Birth Reprint), `/services/birth/cancel` (Cancellation Request), `/services/death/apply` (7-step Death Wizard), `/services/death/correction` (Death Correction), `/services/death/reprint` (Death Reprint), `/pay` (Simulated ePay)
- **Auth & Citizen Workspace (6):** `/login`, `/staff/login`, `/user/create`, `/staff/create-user`, `/forgot-password`, `/dashboard` (My Applications + Saved Browser Drafts)
- **Guides, Laws & Support (9):** `/guides`, `/guides/process`, `/guides/fees-documents`, `/guides/faq`, `/laws`, `/laws/statistics` (3 Recharts charts + accessible data table), `/help`, `/sitemap`, `/privacy`, `/accessibility`
- **Reference & System States (5):** `/design-system`, `not-found.tsx` (404), `error.tsx` (500), `loading.tsx`, `icon.png`

### 2.2 Existing Reusable UI Library (`src/components/ui/` — 30 Files)
`accessible-challenge`, `accessible-date-input`, `accordion`, `address-cascade`, `alert` (`Alert` + `ErrorSummary`), `barcode-placeholder`, `breadcrumb`, `button`, `card`, `checkbox`, `civic-illustration`, `combobox`, `count-up-stat`, `date-picker`, `dialog`, `empty-state`, `fee-document-finder`, `file-upload`, `help-tooltip` (`HelpTooltip` + `PrivacyReassurance`), `input`, `radio`, `segmented-number-input`, `select`, `skeleton`, `status-chip`, `stepper`, `system-states` (`OfflineNotice`, `SessionTimeoutDialog`, `PageLoadingSkeleton`), `table`, `tabs`, `textarea`, `timeline`, `toast`, `wizard-engine` (`useWizard` + `WizardShell`).

### 2.3 Existing Domain Logic & Validation (`src/lib/` & Schemas)
- **Validation (`src/lib/validation.ts`):** Bangla-only script check (`BANGLA_NAME_RE`, blocking Bengali & Latin digits in names), Latin-only check (`LATIN_NAME_RE`), 17-digit UBRN/UDRN accepting both `০–৯` and `0–9`, 10/13/17-digit NID, Bangladesh mobile `01[3-9]\d{8}`, no future dates, parent ≥ 12 years older than child, death date ≥ birth date, automatic Rules 2018 age bracket (`0–45d` Free / `46d–5y` BDT 25 / `5+y` BDT 50 / Mission USD 1).
- **Conditional Form Logic:**
  - Birth Step 1 switches between domestic (`birthplace` / `permanent`) and overseas (`mission`, revealing Country & Embassy selector + making email mandatory in Step 7).
  - Birth Step 4 cascades `Country → Division → District → Upazila/City Corp → Union/Ward` (natural numerical ward sort) and collapses Permanent/Present blocks via `"same as"` checkboxes; switching Country away from `BD` swaps domestic cascade for a foreign city input.
  - Birth Step 5 conditionally reveals relation/name/NID inputs only when `applicantType === 'other'` (clearing stale errors when switched back).
  - Birth Step 6 dynamically computes the required document checklist from Step 2's Date of Birth + Step 1's Mission choice.
  - Correction Step 2 dynamically mounts Current → Proposed inputs per checked field and escalates sample fee (`BDT 100`) + approval tier (`UNO / DDLG`) whenever Date of Birth is edited.
- **Local Demo Continuity (`src/lib/demo-auth.ts`, `demo-submissions.ts`):** `useSyncExternalStore`-backed `localStorage` stores for demo citizen/registrar session, payment receipts, active wizard drafts (`bdris.draft.birth.v1`, `bdris.draft.death.v1`, `bdris.wizard.correction.v1`, `bdris.wizard.deathCorrection.v1`), and submitted demo applications.

---

## 3. Live Reference Analysis (Government Sites & Global Benchmarks)

### 3.1 Live Bangladesh Government References Audited (Read-Only)

| Site | Accessibility Status | Verified Findings & Gaps |
|---|---|---|
| **`https://bdris.gov.bd/`** | **Accessible in real Chrome** *(blocks raw curl/HTTP clients via F5 TSPD bot protection; direct deep links to `/br/application` or `/images/logo/logo.png` return HTTP 403 Referer lock)* | Homepage is an almost empty box (`<h4>হোমপেজ</h4>`); 2 stacked unlabelled mobile hamburgers; broken empty-`href` Home link; 5 citizen links silently 302-redirect to staff 2FA `/login`; `.inactiveLink` disables Cancellation; `/application/print` omits Death applications; no visible stepper on `/br/application`; country not defaulted to Bangladesh; lexicographically broken ward sorting (`০৩..০৯, ১, ১০..১৯, ২`); `71/100` Lighthouse Accessibility (`4.24:1` contrast failure). |
| **`https://everify.bdris.gov.bd/`** | **Accessible in Chrome** | Visually disconnected from `bdris.gov.bd`; English-only UI; different `YYYY-MM-dd` date format; broken page title `"- Birth and Death Verification"`; runtime JS error `$ is not defined`; inaccessible bitmap math CAPTCHA with no audio/refresh; no navigation back to main portal. |
| **`https://orgbdr.gov.bd/`** | **Accessible in Chrome** *(hosted on separate Bangladesh National Portal template)* | Holds all essential citizen policy info (Rules 2018 fees, Act 2004 Section 18, Guidelines 2021, FAQs, `16152` helpline) completely divorced from the transactional forms on `bdris.gov.bd`. |

### 3.2 Global Digital-Government Benchmarks Studied
- **GOV.UK Design System (`design-system.service.gov.uk`):** *"One thing per page"* cognitive restraint, scannable left-aligned typography, high-visibility yellow+black focus rings (`#FFBF47`), top-of-page `ErrorSummary` with direct anchor jumps, *"Before you start"* readiness summaries, and **Step-by-Step Navigation** connecting policy guidance directly to transactions.
- **Singapore Government Design System (`gov.sg` / SGDS):** Official masthead trust bar at absolute top, intent-driven **"Popular Services"** asymmetric prioritization (high-frequency tasks promoted visually above secondary tasks), clear *"Estimated time to complete"* metadata, and crisp card elevation without visual clutter.
- **Estonia (`eesti.ee` / Veera):** Unified life-event framing (*Birth of a child*, *Loss of a family member*), proactive personalized citizen workspace showing live application states and drafts, and seamless visual continuity across every state service.
- **U.S. Web Design System (`USWDS`):** Standardized official government banner + expandable *"Here's how you know"* explainer, strict **Step Indicator** guidelines (explicit step counter adjacent to active heading, short single-word labels, distinct completed/current/upcoming states), and numbered **Process List** for real-world offline steps.

---

## 4. Honest Critique of Our Existing `d:\bdris` Project (What Must Be Elevated to Win 1st Place)

Inspecting our own compiled screenshots (`home-bn-1280.png`, `home-bn-360.png`, `birth-wizard-bn-1280.png`, `birth-wizard-bn-360.png`, `verify-bn-1280.png`, `track-bn-1280.png`) reveals **10 concrete issues and competition-level upgrade opportunities**:

### 4.1 Critical Layout Bug — Sticky Wizard Footer Overlapping Content (`P0`)
- **Location:** `src/components/ui/wizard-engine.tsx` (line 502: `sticky bottom-0 z-30`).
- **Measured Defect:** Visible directly in `docs/screenshots/birth-wizard-bn-1280.png` and `docs/screenshots/birth-wizard-bn-360.png`. When near the top of Step 1 or during full-page rendering, the sticky `[← পূর্ববর্তী ধাপ | পরবর্তী ধাপ →]` card floats directly **over** the step heading, step description, and the *"Fill step with sample data"* button!
- **Fix (Phase 05):** Render Back/Next as a crisp **in-flow bottom bar** on desktop (`≥ 768px`) anchored cleanly inside the form column below the active card, and a **fixed bottom mobile dock** (`< 768px`) with explicit `pb-24` bottom clearance so it never covers any text or button.

### 4.2 Mobile Header Chrome Bloat (`360px` Above-the-Fold Loss) (`P0`)
- **Location:** `official-strip.tsx`, `utility-bar.tsx`, `site-header.tsx`.
- **Measured Defect:** On `360×800` mobile (`home-bn-360.png`, `birth-wizard-bn-360.png`), 4 stacked header elements consume **~260–300px** before the page H1 starts:
  - Official strip wraps onto 2 lines (`~58px`).
  - Utility bar wraps onto **2 full button rows** (`~92px` for `অ- / অ / অ+ / উচ্চ কনট্রাস্ট` + `English / লগইন`).
  - Brand header truncates the portal title to `"জন্ম ও মৃত্যু নি..."` (`~68px`).
- **Fix (Phase 03):** Keep Official Strip ultra-compact on mobile; consolidate `A-/A/A+` and High Contrast into a single accessible mobile **"প্রবেশগম্যতা / A11y"** trigger popover (while keeping all controls 1-click visible on `≥ 768px`), saving **~110–130px** above the fold and giving the portal name clean breathing room on `360px`.

### 4.3 Visual Noise from Repetitive Badges ("Badge Soup") (`P1`)
- **Location:** `home-landing.tsx`, `quick-verify-widget.tsx`, `fee-document-finder.tsx`, `wizard-engine.tsx`, `verify-certificate.tsx`, `track-application.tsx`.
- **Measured Defect:** The amber `ডেমো তথ্য` chip repeats **6 to 9 times** on a single page, and all 6 hero cards display identical `অনলাইন সেবা` pills. This crowds the layout and undermines the calm, sovereign authority of GOV.UK / gov.sg.
- **Fix (Phases 02–06):** Rely on **one authoritative concept tag** in the Official Strip + Footer + quiet muted text captions (`নমুনা তথ্য`) where sample numbers appear. Reserve colored pills strictly for meaningful semantic states (*বিনা ফিসে / Free*, *যাচাইকৃত / Verified*, *কার্যালয় সহায়তা / Office-Assisted*).

### 4.4 Homepage Visual Hierarchy & Hero Impact (`P1 — Competition Screens #1 & #2`)
- **Location:** `home-landing.tsx`, `quick-verify-widget.tsx`, `civic-illustration.tsx`.
- **Measured Defect:**
  - All 6 service cards share identical visual weight — *Register a Birth* (the #1 national service) looks visually identical to *Reprint a Certificate*.
  - The Quick-Verify widget sits completely below the fold on `1280×800` desktop.
  - `hero-registry` SVG reads as a generic wireframe rectangle rather than a signature Bangladeshi civic visual.
  - `QuickVerifyWidget` relies on a brittle `lg:pt-[58px]` spacer (line 196) to align the Submit button with inputs, which misaligns under `A+` (`125%`) text scaling.
- **Fix (Phase 04):**
  - Elevate the Hero into a **signature Sovereign Bangladeshi Civic Band** (deep architectural bottle-green `#003B2A` → `#004D36` subtle woven Jamdani backdrop with fine gold `#B8892B` trim + authentic BDRIS emblem + a **bespoke interactive Bilingual Certificate Preview visual**) OR crisp editorial two-tone composition.
  - Introduce **Asymmetric Priority Architecture**: 2 flagship primary cards (*Register a Birth* + *Verify Certificate*) + 4 compact secondary task tiles + an **integrated Hero Quick-Action Dock** (*Verify Certificate* | *Track Application* | *Fee Estimator* tabs) accessible right at the fold!
  - Replace `lg:pt-[58px]` with clean `items-end` / aligned field rows that stay locked at `100%`, `112.5%`, and `125%` text scale.

### 4.5 Birth Registration Service UX & Innovation Gaps (`P1 — Competition Screens #3 & #4`)
- **Location:** `birth-wizard.tsx`, `birth-schema.ts`, `wizard-engine.tsx`, `stepper.tsx`.
- **Measured Defect:**
  - Desktop 8-step stepper squeezes Bangla labels tightly (`পর্যালোচনা ও ওটিপি` wraps) and takes high vertical header space before the user reaches Step 1.
  - On `360px` mobile, the live Fee & Document summary sits way down at the bottom of the page below the form — citizens don't see fee/document updates live while filling Step 1–2.
  - Missing **high-impact competition innovations** that directly solve real Bangladeshi citizen pain points:
    1. **Live Bilingual Certificate Preview** in the desktop side rail (updates live as the user types child's Bangla/English names, DOB, and birthplace — preventing spelling errors that currently trigger millions of costly correction requests!).
    2. **Smart `01/01/2001` Conditional Awareness** in Step 3 dynamically reacting to Step 2's DOB (clearly explaining parental UBRN requirements vs. pre-2001 / deceased-parent exceptions).
    3. **Bangla Typing Guidance Pill (`অভ্র / বাংলা`)** right on Bangla name inputs.
    4. **Interactive Readiness Bar** on Step 1 (*45 days free*, *Autosaves locally*, *No login required*).

### 4.6 Continuity, Search & Minor Code Hygiene Findings (`P2`)
1. **Birth & Death Wizard Submissions → Dashboard Continuity:** `correction-wizard.tsx` and `reprint-flow.tsx` call `recordDemoApplication(...)` on final submit, but `birth-wizard.tsx` and `death-wizard.tsx` do not yet record submitted demo applications to `bdris.demoApplications.v1` — wiring `onSubmitFinal` ensures a newly submitted Birth/Death application immediately appears in `/dashboard` and `/print`!
2. **Incomplete `Ctrl+K` Search Index (`src/features/search/search-index.ts`):** Indexes only 12 entries (omitting Death Reprint, Death Correction, Cancellation, Login, Create Account, My Applications, How to Apply, Registration Statistics, Help, Privacy, Accessibility). Expand to 24+ bilingual entries.
3. **Leftover `prefetch={false}` (`src/components/ui/fee-document-finder.tsx:134,140`):** Remove stale Phase-3 guards now that all 33 routes exist.
4. **Unused Legacy Placeholder Brand SVGs (`public/brand/emblem.svg`, `public/brand/bdris-logo.svg`):** Still remain alongside the new official `public/brand/bdris-logo.png`; clean up or document clearly so only the authentic logo is referenced.
5. **Outdated Competition Screenshots (`docs/screenshots/`):** Currently show the old placeholder emblem and the sticky-footer overlap bug; regenerate full 24+ screenshot suite in Phase 08 after all visual upgrades.
6. **Subtle High-Contrast Consistency:** Verify every newly introduced dark-green civic hero or certificate preview adapts cleanly to `[data-contrast="high"]` (`≥ 7:1` AAA).
