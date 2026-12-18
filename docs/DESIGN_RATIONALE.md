# BDRIS Concept Redesign — Design Rationale for Competition Judges

**Project:** Bangladesh Birth & Death Registration Information System (BDRIS) — Unified Civic Portal Redesign  
**Target Agencies (Reference Only):** Office of the Registrar General, Birth and Death Registration · Local Government Division  
**Design Standard:** WCAG 2.2 AA (with AAA High-Contrast mode) · Bangla-First Bilingual (`bn` / `en`) · Mobile-First (`360px`+)  
**Compliance Note:** Politically neutral, zero live `.gov.bd` API calls, original geometric placeholder emblems, and fictitious sample data clearly tagged throughout.

---

## 1. Executive Summary

Birth and death registration touches every Bangladeshi citizen across 19 legally mandated public services (Section 18, Act 2004) — from newborn registration and school admission to passports, NID, inheritance, and overseas consular services. Yet a direct read-only audit of the live ecosystem (`bdris.gov.bd`, `everify.bdris.gov.bd`, and `orgbdr.gov.bd`) revealed a fragmented experience: an almost blank homepage, silent staff login traps for ordinary citizens, broken Death Application printing, disabled cancellation links, two stacked mobile hamburgers, English-only verification, and a `71/100` Lighthouse accessibility baseline.

This redesign brings **all citizen journeys, instant certificate verification, application tracking, printing, fees, FAQs, and legal guidance into one calm, authoritative, Bangla-first digital public service** — achieving **100 / 100 / 100 / 100 Lighthouse scores across all 30 routes**, **sub-1.1s mobile LCP**, and **zero axe-core accessibility violations**.

---

## 2. Before / After: Verified Live Problems & Implemented Solutions

Every "Before" finding below was confirmed directly on the live sites during Phase 1 research (`docs/PLAN.md`):

| # | Live Area | Confirmed Problem on Live Site (Before) | Implemented Redesign Solution (After) |
|---|---|---|---|
| **1** | **Homepage (`/`)** | Nearly blank box containing only `<h4>হোমপেজ</h4>` with no service directory, verification, fees, notices, or helpline. | Structured civic landing page: hero with 6-card **"What would you like to do?"** selector, inline Quick-Verify widget, 4-step illustrated journey, interactive Documents & Fee Finder, notices, sample stats, and FAQ + `16152` help card. |
| **2** | **3-Host Fragmentation** | Citizens bounce between `bdris.gov.bd`, `everify.bdris.gov.bd` (English-only, JS `$ is not defined` error, no return nav), and `orgbdr.gov.bd` (fees/FAQs/laws). | Unified single portal with one bilingual toggle, shared design tokens, embedded fee/document guidance inside forms, and consistent `YYYY-MM-DD` / `Intl` date handling. |
| **3** | **Navigation & Mobile UX** | Flat mixed list mixing services and statutes; two identical unlabelled hamburger menus (`≡`) stacked vertically on mobile; broken empty-`href` `হোম` link. | Max-6 primary navigation (`Services` mega menu, `Track Application`, `Verify Certificate`, `Guides`, `Laws and Policies`, `Contact and Help`), single labelled mobile drawer (`মেনু / Menu`), and `Ctrl+K` command search. |
| **4** | **Silent Staff Login Traps** | Application Status, Reprint, and Death Correction silently `302`-redirect citizens to a staff 2FA `/login` wall with a blocking `Ctrl+Shift+R` modal and no Home link. | Public no-login **Track Application (`/track`)** and **Reprint (`/services/*/reprint`)** flows; explicit *Online* vs. *Office-Assisted* chips; clean tabbed `/login` with an immediate **"Return to Home"** banner. |
| **5** | **Dead Links & Broken Death Print** | Certificate Cancellation links are disabled via `.inactiveLink`; `/application/print` only lists Birth applications, breaking Death printing. | Dedicated **Certificate Cancellation Request & Guidance (`/services/birth/cancel`)** and unified **Print Center (`/print`)** generating A4 print-styled packets for Birth, Death, Correction, and Reprint. |
| **6** | **Step Blindness & Session Loss** | Birth form has no visible step indicator; 30-minute expiry causes abrupt upload failures and total form data loss. | Reusable **Wizard Engine** with named progress stepper, remaining-time estimate, automatic `localStorage` draft autosave, **"Resume saved draft"** banner, My Applications draft cards, and an accessible Session Timeout countdown dialog. |
| **7** | **Geographic & Script Friction** | Country not defaulted to Bangladesh; City Corp wards sorted lexicographically (`০৩..০৯, ১, ১০..১৯, ২`); mixed Bangla/English digits; weak validation with broken date grids. | Domestic Bangladesh defaulted cleanly with natural numerical ward sorting, dedicated Mission Abroad branch, strict Bangla-script / Latin-script / 17-digit UBRN / 10-13-17 NID / age-gap validators, and GOV.UK-pattern **Error Summary** with focus jump links. |
| **8** | **Correction Wall of Text** | `/br/correction` dumps 4 dense `***` paragraphs and hard-coded ALL-CAPS English (`FATHER`, `MATERNALGRANDFATHER`) in Bangla mode. | Guided 5-step **Correction Wizard** with concise `01/01/2001` policy callouts, checkbox field picker, Current → Proposed diff review table, live Rules 2018 auto-fee (`BDT 100` DOB / `BDT 50` others), and approval-tier preview (`Local Registrar` vs. `UNO / DDLG`). |
| **9** | **Unexplained Death Prerequisite** | `/dr/application` demands a Birth Registration Number without explaining why or helping families without a digitized record. | Empathetic Act 2004 prerequisite banner explaining UBRN linking, 1-click demo record lookup, and office-assisted digitization guidance. |
| **10** | **Accessibility (`71/100`)** | Contrast failures (`4.24:1`), missing `<main>` landmark, static `<html lang="en">` on Bangla pages, skipped headings, and inaccessible bitmap CAPTCHAs. | **100 / 100 Accessibility across all 30 routes** — ≥ `4.5:1` contrast (plus `7:1+` High-Contrast AAA mode), dynamic `lang`, strict `h1→h2→h3` hierarchy, audio-supported plain-text verification challenge, and full keyboard operability. |

---

## 3. Core Design Principles

1. **Dignified Civic Authority (Zero SaaS Gimmicks):** Inspired by GOV.UK, gov.sg, eesti.ee, and USWDS — generous whitespace, left-aligned scannable typography, crisp hairlines, soft restrained elevation, and zero purple gradients, glassmorphism, emoji, or stock portraits.
2. **Authentic Bangladeshi Visual Identity:** Anchored in bottle green (`#006A4E`) and deep emerald (`#00452F`), punctuated sparingly by flag crimson (`#F42A41`) strictly as a subtle brand accent and gold (`#B8892B`) strictly for non-text decoration, layered over an ultra-faint Nakshi/Jamdani geometric pattern.
3. **Bangla-First Typography & Ergonomics:** Default Bangla (`bn`) experience powered by **Noto Sans Bengali** (UI/body at `17–18px`, `1.7` line-height) and **Noto Serif Bengali** (formal display headings), paired cleanly with **Inter** and **Source Serif 4** for English, with `Intl` Bengali numeral formatting while accepting both Bangla (`০–৯`) and Latin (`0–9`) digits seamlessly in every numeric input.
4. **Progressive Disclosure & Policy at Point of Need:** Citizens never have to hunt through separate PDFs to know whether registration is Free (`0–45d`), `BDT 25` (`46d–5y`), or `BDT 50` (`5+y`) — fees and required documents adapt live inside the wizard sidebar as soon as Date of Birth is entered.
5. **Lightweight for Low-End Android on Slow Data:** Static vector illustrations, zero bloated media payloads, instant SSR hero paint (`LCP 1.06s` on Home and `0.65s` on Birth Wizard under 4× mobile CPU throttling), and zero horizontal overflow down to `360px`.

---

## 4. Key Citizen User Flows

### A. 8-Step Birth Registration Flow (`/services/birth/apply`)

```mermaid
flowchart LR
    S1["1. Office / Mission"] --> S2["2. Person Details"]
    S2 --> S3["3. Parents' UBRN"]
    S3 --> S4["4. Cascading Addresses"]
    S4 --> S5["5. Applicant Info"]
    S5 --> S6["6. Age-Based Docs"]
    S6 --> S7["7. Review + 6-Digit OTP"]
    S7 --> S8["8. Confirmation + A4 Print / ePay"]
```

- **Autosave & Continuity:** Every edit persists locally in `localStorage`, surfacing both an in-wizard **Resume saved draft** banner and a live draft card inside **My Applications (`/dashboard`)**.
- **Strict Validation:** Enforces Bangla-only script in Bangla names, Latin-only in English names, 17-digit UBRNs, 10/13/17-digit NIDs, `01XXXXXXXXX` mobile numbers, no future dates, and parents ≥ 12 years older than child.

### B. 7-Step Death Registration Flow (`/services/death/apply`)

```mermaid
flowchart LR
    D1["1. UBRN Prereq & Deceased"] --> D2["2. Death Date, Place & Cause"]
    D2 --> D3["3. Addresses"]
    D3 --> D4["4. Informant NID"]
    D4 --> D5["5. Medical / Burial Proof"]
    D5 --> D6["6. Review + OTP"]
    D6 --> D7["7. Confirmation + A4 Print"]
```

### C. Unified Verification (`/verify`), Public Tracking (`/track`), Correction & Print (`/print`)

- **Verify Certificate (`/verify`):** Single page with Birth (UBRN) | Death (UDRN) tabs, 4-4-4-5 segmented 17-digit input with live digit counter, `YYYY-MM-DD` date input, and screen-reader/audio-supported plain-text verification challenge.
- **Track Application (`/track`):** Login-free status lookup rendering a 5-stage visual timeline (*Submitted → Local Registrar Review → Fee Paid → Approved → Certificate Ready*) with contextual next actions.
- **Record Correction (`/services/*/correction`):** 5-step wizard reusing the exact wizard engine with side-by-side Current vs. Proposed diff table and Rules 2018 auto-fee & approval authority preview.
- **Standalone Print Center (`/print`):** Supports Birth, Death, Correction, and Reprint packets with dedicated `@page { size: A4 portrait }` print CSS.

---

## 5. Accessibility Statement & QA Verification Summary (WCAG 2.2 AA)

| Verification Area | Standard / Target | Verified Result |
|---|---|---|
| **Color Contrast (Standard Light Theme)** | WCAG 2.2 AA (`≥ 4.5:1` text, `≥ 3:1` UI) | **Pass** — `#1F2933` on `#FFFFFF` (`14.7:1`), `#006A4E` on `#FFFFFF` (`6.5:1`), `#00452F` on `#E8F3EE` (`10.2:1`), `#B42318` error (`6.3:1`). |
| **High-Contrast Mode (`উচ্চ কনট্রাস্ট`)** | WCAG 2.2 AAA (`≥ 7:1`) | **Pass** — persistent dark surface (`#0B0F14`) with pure white (`#FFFFFF`, `19.1:1`) and mint accent (`#7CFFB2`, `14.2:1`). |
| **Text Resizing (`অ- / অ / অ+`)** | 100% / 112.5% / 125% without clipping | **Pass** — persisted across visits in `localStorage`. |
| **Axe-Core / Lighthouse Accessibility** | 0 serious/critical issues on every route | **30 / 30 routes score 100 Accessibility** (0 failed audits, 0 `heading-order`, 0 `aria-progressbar-name`, 0 `target-size` issues). |
| **Mobile Performance (4× CPU Throttling)** | Mobile Lighthouse ≥ 90 | **Home:** LCP `1058 ms`, CLS `0.00`, TBT `~0 ms`; **Birth Wizard:** LCP `647 ms`, CLS `0.00`, TBT `~0 ms`; **100 / 100 / 100 / 100** across all 4 Lighthouse categories. |
| **Keyboard-Only Navigation** | Full operation without mouse, 0 traps | **Pass** — Skip link, dual-layer focus rings, Radix menus/dialogs, step-transition focus management, and full Birth & Death wizard keyboard traversal verified. |
| **Motion & Reduced Motion** | `150–250ms` transitions + reduced motion | **Pass** — `<MotionConfig reducedMotion="user">` + CSS `@media (prefers-reduced-motion: reduce)` disables animations globally. |
| **Bilingual Proofreading** | Zero hard-coded UI strings | **1,507 keys** exported cleanly with 100% `bn`/`en` parity in [docs/BANGLA_REVIEW.md](BANGLA_REVIEW.md). |

---

## 6. Design Token Reference

Full specification lives in [docs/DESIGN_TOKENS.md](DESIGN_TOKENS.md) and `src/app/globals.css`:

| Token Category | Token / CSS Variable | Value (Light Theme) | Usage Rule |
|---|---|---|---|
| **Primary Brand** | `--color-brand-primary` | `#006A4E` | Primary actions, active nav borders, step indicators (`6.5:1` on white) |
| **Dark Brand** | `--color-brand-dark` | `#00452F` | Hero headings, hover states, footer band (`11.2:1` on white) |
| **Brand Tint** | `--color-brand-tint` | `#E8F3EE` | Callout panels, active badges, live fee summary surface |
| **Flag Red Accent** | `--color-accent-red` | `#F42A41` | Tiny official-strip accent bar only — never large fills or body text |
| **Decorative Gold** | `--color-accent-gold` | `#B8892B` | Subtle emblem/decorative ornament only — never used for text |
| **Neutral Text** | `--color-text-primary` / `--color-text-secondary` | `#1F2933` / `#4A5568` | Body copy and secondary descriptions (`≥ 7:1` / `≥ 6.4:1`) |
| **Surfaces & Borders** | `--color-canvas` / `--color-surface` / `--color-border-subtle` | `#F8FAFC` / `#FFFFFF` / `#D9E2EC` | Calm page canvas, crisp cards, accessible `1.5px` input borders (`#7B8794`) |
| **Semantic Status** | `--color-error` / `--color-success` / `--color-warning` / `--color-info` | `#B42318` / `#067647` / `#9A5B00` / `#1D4ED8` | Always paired with icons and explicit text labels (never color alone) |
| **Typography** | `--font-sans` / `--font-serif` / `--font-mono` | Noto Sans Bengali + Inter / Noto Serif Bengali + Source Serif 4 / JetBrains Mono | `16–18px` body, `1.7` Bangla line-height, `tabular-nums` for UBRNs & fees |
| **Layout & Radii** | Container / Scale / Radii | `1280px` max, `8px` spacing scale, `8px / 10px / 12px` radii | 12-column responsive grid, `44–48px` minimum touch targets |

---

## 7. Multi-Viewport Screenshot Gallery (`docs/screenshots/`)

Full-page screenshots captured on the production build across all 4 breakpoints (`360px`, `768px`, `1280px`, `1536px`) in both Bangla (`bn`) and English (`en`):

- **Home (`/`):** `home-bn-360.png`, `home-bn-768.png`, `home-bn-1280.png`, `home-bn-1536.png` · `home-en-360.png`, `home-en-768.png`, `home-en-1280.png`, `home-en-1536.png`
- **Birth Registration Wizard (`/services/birth/apply`):** `birth-wizard-bn-360.png`, `birth-wizard-bn-768.png`, `birth-wizard-bn-1280.png`, `birth-wizard-bn-1536.png` · `birth-wizard-en-360.png`, `birth-wizard-en-768.png`, `birth-wizard-en-1280.png`, `birth-wizard-en-1536.png`
- **Verify, Track, Dashboard & Statistics (`1280px`):** `verify-bn-1280.png`, `verify-en-1280.png`, `track-bn-1280.png`, `track-en-1280.png`, `dashboard-bn-1280.png`, `dashboard-en-1280.png`, `statistics-bn-1280.png`, `statistics-en-1280.png`
