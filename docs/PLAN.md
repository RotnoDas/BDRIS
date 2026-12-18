# BDRIS Concept Redesign — Master Plan (Phase 1 of 5)

**Project:** Bangladesh Birth and Death Registration Information System (BDRIS) — High-Fidelity Front-End Concept Redesign  
**Target Standard:** GOV.UK · gov.sg · eesti.ee · USWDS service clarity with an authentic, politically neutral Bangladeshi civic identity  
**Reference Live Ecosystem Audited (Read-Only):** `bdris.gov.bd`, `everify.bdris.gov.bd`, `orgbdr.gov.bd`  
**Phase Status:** Phase 1 — Research & Architecture Plan *(No application code written yet)*

---

## (a) Unified Sitemap & Information Architecture

Today, citizens are forced to navigate three visually disconnected hosts (`bdris.gov.bd`, `everify.bdris.gov.bd`, `orgbdr.gov.bd`) plus a fourth payment host (`epay.bdris.gov.bd`). This redesign unifies all citizen services, verification, tracking, fees, guides, and legal references under **one cohesive portal architecture**, while isolating registrar/staff workflows from citizen navigation.

### 1. Official-Style Banner Strip & Utility Bar

- **Top Civic Banner Strip (Full-width, collapsible explainer):**
  - Bangla (default): `গণপ্রজাতন্ত্রী বাংলাদেশ সরকারের দাপ্তরিক সেবা কনসেপ্ট (ডেমো প্রোটোটাইপ) — জানুন এটি কীভাবে কাজ করে`
  - English: `Bangladesh Government Digital Service Concept (Demo Prototype) — Learn how this works`
  - Expanding reveals a clear disclaimer that this is an innovation competition concept using fictitious demo data and never connects to live government servers.
- **Utility Bar (4 Controls):**
  1. **Language Switch (`বাংলা | EN`):** Semantic toggle button; switches all UI copy, `<html lang>`, numeral formatting, and date/error hints immediately (`bn` default).
  2. **Text Size (`অ-` / `অ` / `অ+`):** Three discrete root scale presets (`100%`, `112.5%`, `125%`), persisted in `localStorage`.
  3. **High Contrast Toggle (`উচ্চ কনট্রাস্ট` / `High Contrast`):** Switches to WCAG AAA (≥ 7:1) high-contrast theme, persisted in `localStorage`.
  4. **Registrar / Staff Login (`নিবন্ধক লগইন` / `Registrar Login`):** Explicitly labeled as **Office/Registrar Staff Only** so ordinary citizens stop clicking into a 2FA login wall by mistake.

### 2. Primary Navigation (Strict Maximum of 6 Top-Level Items)

| # | Primary Nav (Bangla) | Primary Nav (English) | Destination / Behavior |
|---|---|---|---|
| **1** | **সেবাসমূহ** | **Services** | Structured 3-column **Mega Menu**: (1) Birth Registration Services, (2) Death Registration Services, (3) Quick Tools (Print Application, Fee & Document Calculator). Clearly tags each service as *Online Self-Service* vs. *Office-Assisted*. |
| **2** | **আবেদন ট্র্যাক করুন** | **Track Application** | `/track` — Unified Birth, Death, Correction & Reprint application status tracker + direct Application Sheet Print. |
| **3** | **সনদ যাচাই** | **Verify Certificate** | `/verify` — Unified Birth (UBRN) & Death (UDRN) certificate verification (brings `everify.bdris.gov.bd` home). |
| **4** | **নির্দেশিকা ও ফি** | **Guides** | `/guides` — Interactive Fee & Document Finder (by age/service), Step-by-Step Application Process, Overseas Mission Guide, FAQ (16+ Q&As), Registrar Office Finder. |
| **5** | **আইন ও বিধিমালা** | **Laws and Policies** | `/laws` — Birth & Death Registration Act 2004 (incl. Section 18 mandatory services), Rules 2018, Guidelines 2021, Citizens' Charter, Registration Statistics (Demo). |
| **6** | **যোগাযোগ ও সহায়তা** | **Contact and Help** | `/help` — Official Helpline `16152`, Support Emails (`help@bdris.gov.bd` / `support@bdris.gov.bd`), Transport Pool Building address, Accessibility Statement, Report Issue. |

### 3. Complete Unified Sitemap

```text
/                                   Homepage (Civic Hero, Quick Verify/Track Tabs, Service Tiles,
                                    Interactive Fee Strip, Process Overview, Notices & 16152 Support)
├── /services                       Services Overview Directory (Birth + Death Cards)
│   ├── /services/birth/apply       New Birth Registration (8-Step Guided Wizard)
│   ├── /services/birth/correction  Birth Record Correction (Policy Checker + Field Diff Wizard)
│   ├── /services/birth/reprint     Birth Certificate Reprint / Duplicate Request Guide & Demo Flow
│   ├── /services/birth/cancel      Certificate Cancellation Guidance (Transparent Office Process)
│   ├── /services/death/apply       New Death Registration (UBRN Prerequisite Explainer + Wizard)
│   ├── /services/death/correction  Death Record Correction (Guided Wizard)
│   └── /services/death/reprint     Death Certificate Reprint / Duplicate Request Guide & Demo Flow
├── /track                          Unified Application Status Tracker (Birth, Death, Correction, Reprint)
├── /print                          Unified Application Print Center (Supports BOTH Birth & Death)
├── /verify                         Unified Certificate Verification (Birth UBRN + Death UDRN Tabs)
├── /guides                         Citizen Guides Hub
│   ├── /guides/fees-documents      Interactive Fee & Required Document Finder (Domestic + Abroad)
│   ├── /guides/process             End-to-End Application & Office Collection Process
│   ├── /guides/faq                 Searchable Citizen FAQ (Twins, 5-Phone Cap, Pre-2001, Overseas)
│   └── /guides/offices             Registrar Office & Bangladesh Mission Directory (Demo)
├── /laws                           Laws, Policies & National Data
│   ├── /laws/act-2004              Act 2004 Summary & 19 Mandatory Services (Section 18)
│   ├── /laws/rules-2018            Rules 2018 & Fee Schedule Summary
│   ├── /laws/guidelines-2021       Guidelines 2021 & Approval Hierarchy (Registrar -> UNO -> DDLG -> RG)
│   └── /laws/statistics            National Vital Registration Overview (Clearly Labelled Demo Data)
├── /help                           Contact, 16152 Helpline, Feedback & Accessibility Statement
└── /staff                          Isolated Registrar / Staff Area (Linked from Utility Bar Only)
    ├── /staff/login                Registrar 2FA Login (Demo Concept — Clean Return Link to Home)
    └── /staff/create-user          Authorized User Onboarding After OTP (Moved Out of Citizen Nav)
```

---

## (b) Confirmed Live UX Problems & Proposed Fixes

Every finding below was directly verified in a live read-only Chrome audit of `bdris.gov.bd`, `everify.bdris.gov.bd`, and `orgbdr.gov.bd` (December 2026). Note how two initial hypotheses differed slightly from reality—both are recorded accurately below.

| # | Live Area | Confirmed Problem on Live Site | Proposed Redesign Fix |
|---|---|---|---|
| **1** | **Homepage (`/`)** | *Hypothesis check:* The homepage is **not** even the birth form—it is an **almost completely blank box** containing only `<h4>হোমপেজ</h4>` (while `<link rel="canonical">` mistakenly points to `/br/application`). Zero service cards, fees, notices, verification, or helpline. | Build a clear, calm **National Vital Registry Landing Page** with an instant Verify/Track hero widget, card/tile service directory, transparent fee summary, step-by-step overview, and visible `16152` helpline. |
| **2** | **Mobile Navigation** | On 390px viewports, **two identical unlabeled hamburger icons (`≡`)** stack vertically—one for top nav, one for the left law/info sidebar—above an empty `"হোমপেজ"` box. | Single, labeled mobile menu drawer (`মেনু / Menu`) combining the 6 primary links + compact sticky bottom quick actions for Verify, Apply, and Track. |
| **3** | **Broken `হোম` Link & Deep-Link 403** | Top nav `হোম` has an empty `href=""`, causing inner pages to reload themselves instead of going home. Direct links to inner URLs (e.g., `/br/application`) from bookmarks or search engines return **HTTP 403** (`Please type on browser: https://bdris.gov.bd`). | Proper semantic SPA/client routing where Home always resolves to `/` and every deep link (`/services/birth/apply`, `/verify`, `/track`) works cleanly on first load and refresh. |
| **4** | **Silent Staff Login Traps (`302 -> /login`)** | Five citizen dropdown items (`/br/application/status`, `/br/reprint/add`, `/dr/reprint/add`, `/dr/correction`, and Death Status sharing `/br/application/status`) silently redirect citizens to a staff 2FA `/login` wall (which displays a blocking `Ctrl+Shift+R` modal and has **no link back to Home**). | Make Application Tracking (`/track`) public with Application ID + DOB; clearly distinguish Online Citizen Services from Office-Assisted or Registrar-Only flows with explicit badges; move `/staff/login` and `/staff/create-user` out of citizen nav. |
| **5** | **Dead Links & Broken Death Print** | `সার্টিফিকেট বাতিলের আবেদন` is disabled via `.inactiveLink` (`pointer-events: none`) in both Birth and Death dropdowns. `/application/print` only lists `"জন্ম নিবন্ধনের জন্য আবেদন"` in its dropdown—breaking Death Application Print. | Replace dead links with a helpful **Certificate Cancellation Guidance** page explaining lawful office steps. Make `/print` support **both** Birth and Death applications (plus Correction/Reprint receipts). |
| **6** | **3-Host Fragmentation** | Citizens jump between `bdris.gov.bd` (Bootstrap 3, `DD/MM/YYYY`), `everify.bdris.gov.bd` (National Emblem, English-only, `YYYY-MM-dd`, title bug `"- Birth and Death Verification"`, JS error `$ is not defined`, no return nav), and `orgbdr.gov.bd` (where all fees, FAQs, rules, and `16152` helpline live). | Unify all three experiences under one consistent design system, single bilingual toggle, uniform `DD/MM/YYYY` date handling, and embedded fees/FAQs right at the point of need. *(Note: no duplicate "Application process" link was observed in the live 7-item left sidebar, though all 7 links jump off-site to `orgbdr.gov.bd` or insecure `http://bdlaws.minlaw.gov.bd`.)* |
| **7** | **Birth Form Navigation & Step Blindness** | New Birth Application is buried 5th in the dropdown. Although `.steps-tab` CSS exists, **no step progress indicator is rendered**; 30-minute session expiry causes sudden 403 upload failures with total data loss. | Surface "New Birth Registration" as the #1 primary hero/tile CTA; add a persistent **8-step progress tracker** (compact dropdown stepper on mobile), automatic `localStorage` draft saving, and explicit "Save & Continue Later" feedback. |
| **8** | **Geographic Cascade, Sorting & Language Bugs** | Country is not defaulted to Bangladesh; 59 countries sort by English alphabet even in Bangla; Division is selectable before Country; City Corp wards sort lexicographically (`০৩..০৯, ১, ১০..১৯, ২`); `ওয়ার্ড - 1` mixes Bangla + English digits; English tooltips appear on Bangla pages; built-in Avro phonetic typing (`avro.min.js`) is invisible. | Default domestic country to Bangladesh (`বাংলাদেশ`) with clean domestic vs. embassy tabs; natural numerical ward sorting (`ওয়ার্ড ১, ২, ৩...`); strictly localized labels/tooltips per language; visible **"Bangla Phonetic Typing Hint"** toggle on Bangla name inputs. |
| **9** | **Weak Validation & Broken Grid** | Empty submit renders generic red text with no red input border, no top error summary, no focus management, and breaks the Date of Birth `.input-group` icon alignment; dynamically added geo dropdowns break the 2-column layout. | Implement GOV.UK-pattern **Top Error Summary** with anchor links focusing each invalid input, high-contrast `#B42318` borders + icons + `aria-describedby` field-specific messages, and stable responsive CSS Grid. |
| **10** | **Correction Wall of Text & Hardcoded English** | `/br/correction` dumps **4 dense `***` paragraphs** explaining `01/01/2001` & parent-UBRN rules; applicant relation dropdown is hardcoded ALL-CAPS English (`FATHER`, `MATERNALGRANDFATHER`); empty 6-column table always shows. | Replace the legal wall with an interactive **3-Question Correction Eligibility Checker** that routes citizens directly to the right path, localized relationship labels, clean Diff Editor, and conditional results UI. |
| **11** | **Unexplained Death Registration Prerequisite** | `/dr/application` immediately demands a **Birth Registration Number** with zero explanation for grieving citizens whose relative had no online UBRN. | Add an empathetic, clear pre-application banner explaining the Act 2004 prerequisite and a direct guided option if the deceased's birth was never digitized. |
| **12** | **Accessibility Failures (Lighthouse `71/100`)** | `#337ab7` on `#F0F8FF` fails WCAG AA (`4.24:1`); `<html lang="en">` stays English on Bangla pages; no `<main>` landmark; missing logo `alt`; heading hierarchy jumps to `<h4>`; bitmap & math CAPTCHAs lack alt text, refresh, and audio. | Enforce WCAG 2.2 AA (`≥ 4.5:1` text, `≥ 3:1` UI, high-contrast AAA mode), proper semantic landmarks (`<header>`, `<nav>`, `<main>`, `<footer>`), dynamic `lang`, H1–H4 hierarchy, and accessible keyboard/audio-friendly human verification. |
| **13** | **Buried Fees, Documents & Edge-Case Rules** | Citizens don't know whether registration is Free (`0–45d`), `25 BDT` (`46d–5y`), or `50 BDT` (`5+y`), which documents match their age bracket, the 5-member phone cap, twins rule, or UNO/DDLG approval tiers until they hit an error or search `orgbdr.gov.bd`. | Auto-calculate the applicable **demo fee and required document checklist live from Date of Birth** inside the application wizard, and provide a standalone interactive **Fee & Document Finder** under Guides. |

---

## (c) Detailed Citizen User Flows

### Flow 1: New Birth Registration Application (`/services/birth/apply`)

```mermaid
flowchart TD
    S0["Step 0: Registration Office Type (Birthplace / Permanent Address / BD Mission Abroad)"] --> S1["Step 1: Person Details (BN & EN Names, DOB, Gender, Sibling Ordinal) + Live Auto Fee & Doc Preview"]
    S1 --> S2["Step 2: Birthplace Address (5-Tier BD Geo Cascade or Foreign Country)"]
    S2 --> S3["Step 3: Parents Details (Father & Mother 17-Digit UBRN Lookup + Pre/Post-2001 Rule Helper + Nationality)"]
    S3 --> S4["Step 4: Permanent & Present Address (Same-as Checkboxes + Geo Cascade)"]
    S4 --> S5["Step 5: Applicant Details (Self/Parent/Guardian + Mobile & Email + 5-Member Phone Cap Notice)"]
    S5 --> S6["Step 6: Dynamic Document Upload (Age-Matched Checklist, JPG/PNG/PDF <= 2MB Simulation)"]
    S6 --> S7["Step 7: Full Bilingual Review + Accessible 6-Digit Demo OTP Verification"]
    S7 --> S8["Step 8: Confirmation (Demo App ID, Demo Fee Payment, Printable Application Sheet & Office Checklist)"]
```

- **Key UX Enhancements:**
  - **Smart Context Sidebar (Desktop) / Collapsible Summary Pill (Mobile):** Updates live as soon as the user enters DOB and Office Type—showing exact applicable fee (`Free` / `25 BDT` / `50 BDT` / `US $1` — labelled as demo schedule) and exact required documents.
  - **Built-In Edge-Case Safeguards:** Contextual callouts for **Twins registration** (submit both before first approval), **5-member mobile cap**, and **Possible Duplicate check** preview before final submission.
  - **Real End-to-End Demo Continuity:** Submitting saves the fictitious application into browser `localStorage` so the user can immediately **Track** it on `/track` and **Print** it on `/print`!

### Flow 2: New Death Registration Application (`/services/death/apply`)

1. **Pre-Flight Empathetic Guide & UBRN Lookup:** Clearly explains that under Act 2004, death registration links to the deceased's 17-digit Birth Registration Number (UBRN). Provides:
   - *Path A (Has 17-digit UBRN):* Enter Demo UBRN + DOB → auto-fills deceased's verified profile (name, parents, birthplace) to eliminate re-typing errors.
   - *Path B (No Online UBRN):* Clear step-by-step guidance to register/digitize birth record first via local Registrar Office, plus a demo bypass option so judges can still test the full death wizard.
2. **Death Event Details:** Date of Death (auto-calculates registration fee bracket: `0–45d Free`, `46d–5y 25 BDT`, `5+y 50 BDT`), Place of Death (Home / Hospital / Abroad + Geo Cascade), Cause of Death (coded category + notes).
3. **Informant / Applicant Details:** Relationship to deceased, mobile/email, present address.
4. **Supporting Documents Upload:** Hospital death certificate / doctor's certificate / graveyard or crematorium receipt / Ward Councilor or Chairman attestation (simulated upload with type/size validation).
5. **Review, Accessible 6-Digit Demo OTP & Confirmation:** Generates Demo Death Application ID, demo fee receipt, and **working Printable Death Application Sheet** (fixing the live portal bug!).

### Flow 3: Unified Application Tracking & Print (`/track` & `/print`)

1. **Zero Login Wall:** Citizen chooses Application Type (`Birth`, `Death`, `Correction`, `Reprint`) or enters their Application ID + Date of Birth (with clickable **Sample Demo IDs** right below the form so judges can test all states in 1 click!).
2. **Visual Milestone Timeline:**
   - `1. Online Application Submitted` → `2. Fee Verified` → `3. Documents Submitted at Registrar Office` → `4. Local Registrar / UNO / DDLG Review` → `5. Approved & Certificate Ready`.
3. **Contextual Next-Action Card:** Tells the citizen *exactly* what to do next (e.g., *"Submit printed copy + original EPI card at Dhaka North City Corp Zone-3 within 15 days"*, or *"Forwarded to UNO for DOB verification — expected 5–7 working days"*).
4. **One-Click Print (`/print`):** Generates a clean, print-CSS-styled bilingual official-concept application sheet (`@media print`) supporting **both Birth and Death** applications.

### Flow 4: Unified Certificate Verification (`/verify`)

1. **Single Page, Two Clear Tabs:** `জন্ম সনদ যাচাই (Birth Certificate)` | `মৃত্যু সনদ যাচাই (Death Certificate)` — replacing the disconnected `everify.bdris.gov.bd` host.
2. **Standardized Inputs:** Formatted 17-digit UBRN/UDRN input with live digit counter (`0/17`), consistent `DD/MM/YYYY` date input (with segmented Day/Month/Year helpers + calendar picker), and an **accessible human verification widget** (keyboard-navigable text + audio-readout cue + refresh button, never a noisy unlabelled bitmap).
3. **Sample Demo Certificates Strip:** One-click fill pills for valid Birth Record, valid Death Record, and Not-Found state so judges can verify instantly.
4. **Verification Result Card:** Displays authentic bilingual record fields (UBRN/UDRN, Registration Date, Issuance Date, Name BN/EN, DOB, Gender, Father & Mother Names + Nationalities, Birthplace, Issuing Office, Verified Status Badge, clearly marked `DEMO VERIFICATION RECORD`) with a clean Print Receipt button.

### Flow 5: Birth & Death Record Correction (`/services/birth/correction` & `/services/death/correction`)

1. **Interactive Eligibility & Policy Check (Replaces 4 Dense `***` Paragraphs):**
   - Step A: *Is a mobile number (or email for missions abroad) linked to this 17-digit record?* → If **No**, shows exact UNO (Union Parishad) vs. DDLG/DC Office (City Corp/Municipality/Cantonment) instruction card.
   - Step B: *Are you correcting Father's or Mother's Name?* → Evaluates **Parent has UBRN?** + **Applicant DOB before/after `01/01/2001`?** + **Parents Deceased?** and outputs the exact lawful route (Correct parent UBRN first → map → reprint vs. direct correction without death proof vs. direct correction with death proof).
2. **Record Lookup:** Enter 17-digit UBRN + DOB + accessible check → loads current registered fields (Demo records).
3. **Field-by-Field Diff Editor:** Select field(s) to change (Name BN/EN, DOB, Father/Mother Name, Address, Gender), enter new value, pick correction reason. Displays a clear **Current Value → Proposed Value** comparison table and a **Correction Attempt Limit Advisory**.
4. **Auto-Fee & Approval Tier Preview:** Automatically calculates fee (`100 BDT` if Date of Birth is edited, `50 BDT` for other fields; `US $2` / `US $1` abroad — demo schedule) and informs the citizen which tier reviews it (`Local Registrar` vs. `UNO` for ≤ 5-year academic DOB shift vs. `DDLG/DC` vs. `Registrar General`).
5. **Document Upload, Applicant Info, OTP & Confirmation:** Generates Demo Correction Application ID, fee summary, and printable submission packet.

---

## (d) Page & Component Inventory + 5-Phase Build Order

### 1. Page Inventory (18 Distinct Views, Shared Chrome)

| Group | Routes / Views |
|---|---|
| **Landing & Core Hub (4)** | Homepage (`/`), Services Directory (`/services`), Track Application (`/track`), Verify Certificate (`/verify`) |
| **Transactional Wizards (6)** | New Birth Application (`/services/birth/apply`), Birth Correction (`/services/birth/correction`), Birth Reprint (`/services/birth/reprint`), New Death Application (`/services/death/apply`), Death Correction (`/services/death/correction`), Death Reprint (`/services/death/reprint`) |
| **Print & Guidance (2)** | Unified Application Print (`/print`), Certificate Cancellation Guidance (`/services/birth/cancel`) |
| **Guides, Laws & Help (4)** | Guides Hub + Interactive Fee/Document Finder & FAQ (`/guides/*`), Laws & Policies + Demo Stats (`/laws/*`), Contact & Accessibility Statement (`/help`), 404 / Fallback Page |
| **Isolated Staff Demo (2)** | Registrar Login Concept (`/staff/login`), Authorized User Creation Concept (`/staff/create-user`) |

### 2. Core Component Inventory

- **Layout & Chrome:** `GovBannerStrip`, `UtilityBar` (Language, Text Scale, High Contrast, Staff Login), `SiteHeader` (Placeholder Emblem + Wordmark + 6-item Nav), `ServicesMegaMenu`, `MobileNavDrawer`, `MobileBottomQuickBar`, `Breadcrumbs`, `SiteFooter` (with `16152` Helpline, National Helplines `333`/`999`/`102`, Demo Disclaimer), `SkipToContentLink`.
- **Identity & Visuals:** `PlaceholderEmblemSvg`, `NakshiPatternLayer` (ultra-faint geometric SVG backdrop), `CivicIllustration` (custom lightweight SVG spot illustrations for Birth, Death, Verification, Tracking, Missions Abroad).
- **Cards, Tiles & Feedback:** `ServiceTileCard`, `FeeSummaryCard`, `DemoDataBanner`, `StatusBadge`, `CalloutAlert` (Info, Warning, Success, Error), `StatMetricCard`, `ApprovalTierStepper`.
- **Smart Government Form System:** `StepProgressBar` (Desktop horizontal + Mobile compact), `ErrorSummaryBox` (GOV.UK focus-linked list), `FormField` (label, Bangla/English hint, accessible error), `BanglaInputWithAvroHint`, `DateInputStandard` (`DD/MM/YYYY` segmented + picker), `UbrnInput` (17-digit counter + format), `BangladeshGeoCascade` (Country → Division → District → City Corp/Cantonment/Upazila → Zone/Union/Pourashava → naturally sorted Ward), `DocumentUploadSlot` (drag/click, type/2MB check, preview), `AccessibleVerifyWidget` (keyboard + audio-cued demo check), `OtpInputSixDigit`, `PrintableApplicationSheet` (`@media print`).
- **Domain Engines (Client-Side Demo Only):** `i18n` dictionary (`bn.ts` + `en.ts`, zero hard-coded strings), `feeAndDocCalculator.ts` (Rules 2018 logic), `correctionPolicyEngine.ts` (`01/01/2001` & UBRN logic), `demoGeoData.ts` (representative Bangladesh divisions/districts/upazilas/city corps + 59 missions), `demoStore.ts` (`localStorage`-backed fictitious records & submitted demo applications).

### 3. Five-Phase Build Order

| Phase | Scope & Deliverables | Review Gate |
|---|---|---|
| **Phase 1 (Current)** | Live-site audit, `docs/PLAN.md`, `docs/DESIGN_TOKENS.md`. No application code. | User approves architecture, flows & visual system. |
| **Phase 2** | Project scaffold (Vite + React + TypeScript + CSS tokens/Tailwind), `bn`/`en` i18n engine, accessibility utility controls (Text Scale + High Contrast), layout chrome (Banner, Mega Menu, Mobile Drawer, Footer), custom placeholder emblem & subtle Nakshi pattern, **complete Homepage (`/`)** + Services Directory. | Review visual craft, Bangla typography, mobile-first layout, and contrast. |
| **Phase 3** | **New Birth Registration 8-Step Wizard (`/services/birth/apply`)** with live Bangladesh Geo Cascade, Auto Fee/Doc sidebar, Draft Auto-Save, Review, Demo OTP, Confirmation + **New Death Registration Wizard (`/services/death/apply`)** + **Unified Printable Sheet (`/print`)**. | Review form ergonomics, domain logic accuracy, and error handling. |
| **Phase 4** | **Verify Certificate (`/verify`)**, **Track Application (`/track`)**, **Birth & Death Correction Wizards** (with `01/01/2001` Interactive Policy Checker & Field Diff), Reprint & Cancellation Guides, **Interactive Fee/Document Finder**, **Guides/FAQ**, **Laws/Policies/Demo Stats**, **Contact/Help**, and isolated **Staff Login/Create User** concepts. | Review end-to-end citizen journeys and demo continuity. |
| **Phase 5** | Full **WCAG 2.2 AA audit** (keyboard nav, focus rings, screen-reader landmarks, contrast, `prefers-reduced-motion`), low-end Android / slow-data bundle & Lighthouse optimization, responsive verification (`360px` to `1440px`), Bangla/English zero-hardcoded-string check, and competition presentation polish. | Final sign-off & submission readiness. |

---

## (e) Standing Rules Enforced Across All 5 Phases

1. **Bangla-First Bilingual i18n:** Default locale is Bangla (`bn`), full English (`en`) toggle at all times. **Zero hard-coded visible strings** in components; all labels, placeholders, tooltips, validation messages, aria-labels, and print headings come from typed translation dictionaries. `<html lang>` dynamically updates between `bn` and `en`.
2. **WCAG 2.2 AA Mandatory Floor:** Every normal text pair ≥ `4.5:1` contrast (≥ `3:1` for large text and non-text UI borders/icons); High-Contrast mode ≥ `7:1` (AAA). Full keyboard navigability, skip links, visible dual-layer focus rings, semantic landmarks, `aria-live` status updates, ≥ `44×44px` touch targets, and full `prefers-reduced-motion` support.
3. **Mobile-First & Low-End Device Lightweight:** Designed for 360px–390px Android screens on 3G/slow mobile data first. Lean bundle, no bloated UI frameworks, optimized SVG illustrations, `font-display: swap` with clean Bengali system fallbacks, no heavy hero videos or unoptimized raster assets.
4. **Fictitious Demo Data Only & Explicit Labelling:** Every sample 17-digit UBRN/UDRN, name, address, phone number, OTP code, national statistic, and fee schedule is fictitious/illustrative and clearly tagged with a **`ডেমো তথ্য / Demo Data`** indicator.
5. **Placeholder Emblems Only:** Use a clean, dignified, original geometric SVG placeholder emblem + wordmark explicitly labelled as a concept placeholder. **Never** copy, trace, or fabricate an official seal of the People's Republic of Bangladesh.
6. **Strict Isolation from Live Government Systems:** Zero network calls to `bdris.gov.bd`, `everify.bdris.gov.bd`, `orgbdr.gov.bd`, `epay.bdris.gov.bd`, or any `.gov.bd` endpoint. Zero copied code, stylesheets, or assets from the live site.
7. **Politically Neutral & Anti-SaaS Restraint:** No party slogans, leader portraits, campaign banners, purple gradients, glassmorphism, centered-everything marketing templates, emoji, or stock photos of people.

---

## (f) Assumptions & Open Questions

### Assumptions
1. **Front-End Stack:** **Vite + React 19 + TypeScript + Tailwind CSS (mapped directly to CSS Custom Properties from `DESIGN_TOKENS.md`) + `lucide-react` + React Router** — delivers ultra-fast cold builds, tiny client bundles for low-end Android phones, zero SSR server dependency for easy competition judging/hosting, and clean static deployment.
2. **Client-Side Demo Persistence:** Submitted Birth, Death, and Correction applications will persist in browser `localStorage` (alongside pre-seeded fictitious demo records) so judges can submit a new application and immediately verify/track/print it end-to-end without a backend.
3. **Bangla Numerals:** In `bn` mode, UI copy, fees, dates, and steps display in Bangla numerals (`০–৯`) while accepting **both** Bangla (`০–৯`) and ASCII (`0–9`) digits seamlessly in all numeric inputs (UBRN, DOB, Mobile, OTP) so citizens never hit frustrating input rejections.
4. **Representative Geo Dataset:** Full Bangladesh 8 Divisions + 64 Districts will be included, with rich realistic sub-trees (City Corporations, Cantonment Boards, Upazilas, Unions/Pourashavas, Wards) for major districts (Dhaka, Chattogram, Rajshahi, Khulna, Sylhet, Barishal, Rangpur, Mymensingh) plus the 59 overseas missions list for realistic end-to-end form testing without bloating the JS bundle.

### Open Questions for Your Approval Before Phase 2
1. **Tech Stack Confirmation:** Are you happy with **Vite + React + TypeScript + Tailwind CSS** (lightweight static SPA ideal for low-end Android and instant deployment), or would you prefer **Next.js App Router**?
2. **Competition Figma Alignment:** Since the a2i UI Design Challenge (`challenge.gov.bd`, due Dec 31, 2026) requires **4 editable Figma screens + 4-page PDF** (Desktop & Mobile of Homepage + 1 Inner Page), should we also keep our Desktop (`1280px`/`1440px`) and Mobile (`390px`) layouts cleanly structured so we can export/port the Homepage + New Birth Application directly into Figma after Phase 3/5?
3. **Demo OTP Behavior:** For smooth judge testing on OTP steps, should we display an unobtrusive **"Demo OTP: 123456"** helper banner with a 1-click auto-fill button (clearly marked as demo mode)?
