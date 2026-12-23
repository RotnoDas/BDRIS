# BDRIS Competition Redesign — Master Strategy & 8-Phase Plan

**Project:** Bangladesh Birth & Death Registration Information System (BDRIS) — Existing Next.js App Competition Elevation  
**Goal:** Transform the working BDRIS prototype (`d:\bdris`) into a **1st-place national competition winner** combining GOV.UK/gov.sg/eesti.ee/USWDS service clarity with an unmistakable, dignified, politically neutral Bangladeshi visual identity.  
**Priority Competition Screens:**  
1. **Homepage Desktop** (`1280px` / `1440px`)  
2. **Homepage Mobile** (`360px` / `390px`)  
3. **Birth Registration Service Desktop** (`1280px` / `1440px`)  
4. **Birth Registration Service Mobile** (`360px` / `390px`)

---

## 1. Standing Rules (Enforced Across All 8 Phases)

1. **Frontend Redesign Only on Existing Project:** Preserve all 33 working routes, existing Next.js 16 + React 19 + TypeScript + Tailwind v4 + Radix + `next-intl` + Zod stack, and all working business logic. Do not replace the project or delete working features.
2. **Bangla-First Bilingual Interface:** Bangla (`bn`) default with live English (`en`) toggle, `Intl` Bengali digits in `bn` mode while accepting both `০–৯` and `0–9` in inputs, and **zero hard-coded visible strings** (`src/messages/bn.json` & `src/messages/en.json` 100% parity).
3. **WCAG 2.2 AA Floor (+ AAA High-Contrast Mode):** Every normal text pair `≥ 4.5:1`, UI controls `≥ 3:1`, High-Contrast mode `≥ 7:1`, `≥ 44×44px` touch targets, full keyboard operability, dynamic `<html lang>`, `prefers-reduced-motion`, and `A- / A / A+` text scaling.
4. **Mobile-First Responsive Design:** Engineered for `360px`–`390px` low-end Android phones on slow mobile data with zero horizontal overflow and rapid above-the-fold clarity.
5. **Fictitious Demo Data & Strict Isolation:** Use fictitious sample data only (clearly labelled as concept/demo), make **zero** live `.gov.bd` API calls, perform **zero** real authentication or payment processing, collect **zero** real personal data, and clearly identify the portal as a **concept redesign** in the Official Strip and Footer.

---

## 2. UX Strategy — Solving Real Usability, Hierarchy & Innovation Gaps

### 2.1 Core Strategic Shifts

| Dimension | Current State (`d:\bdris` v1) | Target State (Competition Edition v2) |
|---|---|---|
| **Visual Authority & Identity** | Clean light cards, but hero looks modest and repeated yellow `ডেমো তথ্য` chips create visual clutter. | **Sovereign Bangladeshi Civic Identity:** Deep bottle-green (`#003B2A`–`#00452F`) institutional hero surface with whisper-quiet woven **Jamdani / Nakshi** geometry, refined `#B8892B` gold trim hairlines, authentic circular **BDRIS emblem**, and disciplined badge restraint. |
| **Mobile First-Screen Efficiency (`360px`)** | 4 stacked header rows consume ~260–300px before H1; portal title truncates (`জন্ম ও মৃত্যু নি...`). | **~45% Sliver Header Compression:** Single compact Official Strip + collapsed mobile Accessibility Popover (`প্রবেশগম্যতা`) + clean brand header = **~120px reclaimed** so headline & primary CTA appear immediately on first load. |
| **Homepage Task Prioritization** | 6 equal-weight service cards; Quick-Verify sits below the fold; fragile `lg:pt-[58px]` submit alignment. | **Intent-Driven Asymmetric Layout (gov.sg + eesti.ee):** 2 flagship anchor tasks (*Register a Birth* + *Verify Certificate*) + 4 quick service tiles + **Integrated Tabbed Hero Utility Dock** (*Quick Verify* | *Track Application* | *Quick Fee Check*) reachable without scrolling. |
| **Birth Wizard Ergonomics (Desktop & Mobile)** | Sticky Back/Next bar overlaps Step 1 content (`birth-wizard-bn-1280/360.png`); 8-step labels wrap tightly; mobile fee summary buried at bottom. | **Zero-Overlap Action Architecture:** In-flow step card footer on desktop + docked safe-area mobile bar (`pb-24` clearance), refined chapter stepper, **Collapsible Mobile Live Fee/Docs Pill** at top, and **Live Bilingual Certificate Preview** in the desktop side rail. |
| **Citizen Innovation Showcase** | Static checklists & standard form fields. | **4 High-Impact Practical Innovations:** (1) **Live Bilingual Certificate Preview** updating as the citizen types (prevents spelling errors at source!), (2) **Smart `01/01/2001` Parental UBRN Adaptive Callout**, (3) **Bangla Phonetic Typing Hint (`অভ্র / বাংলা`)** on Bangla name inputs, (4) **End-to-End Local Continuity** (submit Birth/Death → immediately Track, Print A4, and view in My Applications). |

---

## 3. Blueprint for the 4 Priority Competition Screens

### Screen 1: Homepage Desktop (`1280px` / `1440px`)
1. **Top Trust & Control Chrome (Compact & Sovereign):**
   - Official Government Strip (`#003B2A`) with red vertical accent bar, clear Concept Prototype tag, and expandable *"কীভাবে নিশ্চিত হবেন / Here's how you know"*.
   - Clean Utility Bar (`A- / A / A+`, High Contrast AAA, `বাংলা / English`, Login / My Applications).
   - Main Header with authentic circular **BDRIS logo**, full bilingual wordmark, `Ctrl+K` instant search trigger, and strict 6-item primary nav + 3-column Services Mega Menu.
2. **Sovereign Split Hero (Above the Fold on `1280×800`):**
   - **Left 7 cols:** Authoritative Noto Serif Bengali display headline, plain-language citizen subtitle, Section 18 statutory trust line (19 essential services), and **2 prominent Hero CTAs** (*নতুন জন্ম নিবন্ধন আবেদন* primary + *তাৎক্ষণিক সনদ যাচাই* secondary).
   - **Right 5 cols:** Dignified **Live-Styled Bilingual Birth Certificate Visual Anchor** (authentic BDRIS seal, 17-digit segmented UBRN motif, verified checkmark, and gold double-hairline frame) grounded on a subtle woven Nakshi backdrop.
3. **Elevated Hero Utility Dock (Bridging Hero & Content):**
   - Clean elevated white card overlapping the hero edge slightly (`-mt-8`) with 3 instant tabs: **সনদ যাচাই (Quick Verify)** | **আবেদন ট্র্যাক (Quick Track)** | **ফি ও দলিল (Quick Fee Check)** — solving 80% of citizen visits in 5 seconds without navigating away.
4. **Structured Card & Tile Services Grid:**
   - 2 Featured Anchor Cards (*Birth Registration* & *Death Registration*) + 4 compact Service Tiles (*Verify*, *Track*, *Correction*, *Reprint*) with clear *Online* / *Office-Assisted* cues and estimated completion times.
5. **Restrained Civic Content Bands:**
   - 4-Step Illustrated *How Registration Works* (USWDS Process List clarity) → Interactive *Documents & Fee Finder* → *Policy Notices & Circulars* → *National Snapshot (Sample Data)* → *FAQ Accordion + `16152` Citizen Helpline Card* → Deep Bottle-Green Institutional Footer.

### Screen 2: Homepage Mobile (`360px` / `390px`)
1. **Compressed 2-Tier Mobile Chrome (~108px total):**
   - Single-line Official Strip (`গণপ্রজাতন্ত্রী বাংলাদেশ সরকার · কনসেপ্ট`) + single Brand Bar showing authentic circular BDRIS logo, readable non-truncated title, Language pill (`EN` / `বাং`), compact Accessibility popover (`অ`), Search icon, and labelled `মেনু / Menu` button.
2. **Thumb-First Hero & Primary Action Stack:**
   - Clean headline + primary full-width CTA (*নতুন জন্ম নিবন্ধন আবেদন — ০–৪৫ দিন ফ্রি*) + secondary full-width CTA (*সনদ যাচাই করুন*) immediately visible without scrolling.
3. **2×2 Compact Service Tile Grid + Inline Quick-Verify:**
   - Generous `48px+` touch targets, zero horizontal overflow, clean vertical rhythm (`16px` gutters), and collapsible accordion FAQ + prominent click-friendly `16152` helpline card.

### Screen 3: Birth Registration Service Desktop (`1280px` / `1440px`)
1. **Focused Service Header Band:**
   - Breadcrumbs (`হোম › সেবাসমূহ › নতুন জন্ম নিবন্ধন আবেদন`), formal serif page title, single calm *"আনুমানিক ১০ মিনিট · স্বয়ংক্রিয় খসড়া সংরক্ষণ"* metadata row (zero badge clutter), and an upgraded **8-Step Horizontal Progress Rail** with crisp single-word Bangla/English labels, numbered completion checkmarks, and clear active indicator.
2. **Asymmetric 8 + 4 Workspace Grid:**
   - **Left 8 Columns (Guided Step Card):**
     - Resume Draft banner (only when an actual saved draft exists), GOV.UK `ErrorSummary` when errors occur, clear Step counter (`ধাপ ১ / ৮`) + H2 heading + optional quiet *"নমুনা তথ্য বসান"* evaluator helper.
     - Step 1 includes a compact 3-item **"আবেদনের আগে জেনে নিন / Before You Start"** readiness strip + 3 rich selectable Radio Cards (Birthplace / Permanent / Mission Abroad).
     - Step 2–7 keep every input large (`48px`), spacious, paired with **Bangla typing hints** and **smart `01/01/2001` parental UBRN guidance**.
     - **Clean In-Flow Bottom Navigation Bar** anchored at the foot of the step card (permanently eliminating the sticky-overlap bug!).
   - **Right 4 Columns (Sticky Intelligent Companion Rail):**
     - **Live Bilingual Certificate Preview Card** (updates live as the user enters Bangla/English names, DOB, gender, and birthplace — showing real-time spelling verification!).
     - **Live Rules 2018 Fee & Document Checklist Card** (updates live from DOB + Office Type: Free / BDT 25 / BDT 50 / USD 1).

### Screen 4: Birth Registration Service Mobile (`360px` / `390px`)
1. **Distraction-Free Mobile Form Header:**
   - Compressed mobile chrome + compact single-bar **Step Progress Card** (`ধাপ ১ / ৮ · কার্যালয়` + accessible progress bar + tap to view all 8 steps).
2. **Collapsible Live Fee & Docs Summary Bar (Top of Form):**
   - One-line expandable pill (`নমুনা ফি: বিনা ফিসে · ০–৪৫ দিন ▾`) directly above the form so mobile citizens immediately see applicable fees & required documents without scrolling past the form!
3. **Single-Column Thumb-Friendly Cards + Safe Fixed Bottom Action Bar:**
   - Full-width `48px` inputs, large touchable radio cards, zero horizontal overflow, and a clean docked bottom `[← পূর্ববর্তী | পরবর্তী ধাপ →]` bar with `pb-24` bottom padding so it NEVER overlaps fields or headings.

---

## 4. Eight-Phase Implementation Roadmap

| Phase | Focus & Scope | Key Files / Targets | Review Gate & Exit Criteria |
|---|---|---|---|
| **Phase 01 (Current)** | **Existing Project Audit & Redesign Strategy** *(Docs only — zero app code changes)* | `docs/PLAN.md`, `docs/PROJECT_AUDIT.md`, `docs/DESIGN_TOKENS.md`, `docs/SITEMAP.md`, `docs/PROGRESS.md` | User reviews and approves findings, visual direction, and 8-phase roadmap. |
| **Phase 02** | **Design Token Elevation & Visual System Polish** | `src/app/globals.css`, `src/components/ui/card.tsx`, `status-chip.tsx`, `button.tsx`, `civic-illustration.tsx`, `public/brand/` | Refined sovereign bottle-green/ivory/gold tokens, bespoke Jamdani borders, zero badge clutter, Light + AAA High-Contrast verified, build passes. |
| **Phase 03** | **Header, Mobile Chrome Compression & Navigation Upgrade** | `official-strip.tsx`, `utility-bar.tsx`, `site-header.tsx`, `site-footer.tsx`, `search-index.ts`, `command-palette.tsx` | Mobile chrome reduced by ~120px on `360px` via accessible A11y popover; zero truncated brand title; 24+ item `Ctrl+K` search index; 0 axe issues. |
| **Phase 04** | **Homepage Desktop & Mobile Remaster (Competition Screens #1 & #2)** | `home-landing.tsx`, `quick-verify-widget.tsx`, new `hero-certificate-visual.tsx` & `hero-utility-dock.tsx`, `fee-document-finder.tsx` | Sovereign civic hero, asymmetric 2+4 service grid, tabbed Hero Utility Dock (Verify/Track/Fee), `A+`-safe alignment, 100 Lighthouse + Mobile LCP `< 1.2s`. |
| **Phase 05** | **Birth Registration Service Desktop & Mobile Remaster (Competition Screens #3 & #4)** | `wizard-engine.tsx`, `stepper.tsx`, `birth-wizard.tsx`, `birth-schema.ts`, new `live-certificate-preview.tsx` | Sticky overlap bug 100% eliminated; Live Bilingual Certificate Preview in desktop rail; collapsible mobile fee/doc pill; smart post-2001 rule helper; `recordDemoApplication` wired; keyboard-only verified. |
| **Phase 06** | **Transactional Parity Across Death, Correction, Reprint, Cancel, Verify, Track & Print** | `death-wizard.tsx`, `correction-wizard.tsx`, `reprint-flow.tsx`, `cancel-request.tsx`, `verify-certificate.tsx`, `track-application.tsx`, `print-center.tsx`, `mock-payment.tsx` | All secondary transactional flows inherit zero-overlap wizard chrome, clean badge hierarchy, and live dashboard persistence (`recordDemoApplication`). |
| **Phase 07** | **Citizen Dashboard, Content Hubs, Charts & System States Polish** | `my-applications-dashboard.tsx`, `guides/*`, `laws/*`, `registration-info-page.tsx`, `contact-help-page.tsx`, `legal-views.tsx`, `design-system-showcase.tsx`, `system-states.tsx` | Visual harmony across all 33 routes, refined eesti.ee-style dashboard summary KPIs, clean High-Contrast AAA parity, zero dead links or visual glitches. |
| **Phase 08** | **Final Competition QA, Lighthouse/Axe Sign-Off, Screenshots & Jury Deliverables** | `docs/screenshots/*` (360/768/1280/1536 BN & EN), `docs/BANGLA_REVIEW.md`, `docs/DESIGN_RATIONALE.md`, `README.md`, `docs/PROGRESS.md` | 30/30 routes at 100/100/100/100 Lighthouse, keyboard-only test pass on all wizards, fresh flagship screenshots with official BDRIS logo, clean production build & git commit. |
