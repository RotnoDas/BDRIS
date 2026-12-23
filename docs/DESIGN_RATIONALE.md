# BDRIS Competition Redesign — Design Rationale for Judges

**Project:** Bangladesh Birth & Death Registration Information System (BDRIS) — Unified Civic Portal Redesign  
**Target Agencies (Reference Only):** Office of the Registrar General, Birth and Death Registration · Local Government Division  
**Design Standard:** WCAG 2.2 AA (with AAA High-Contrast mode) · Bangla-First Bilingual (`bn` / `en`) · Mobile-First (`320px`–`1536px`)  
**Compliance Note:** Politically neutral concept redesign, zero live `.gov.bd` API calls, official circular BDRIS emblem (`public/brand/bdris-logo.png`), and fictitious sample data clearly labelled throughout.

---

## 1. Executive Summary

Birth and death registration underpins 19 legally mandated public services in Bangladesh (Section 18, Birth and Death Registration Act 2004) — from newborn registration, vaccination, and school admission to passports, NID, inheritance, and overseas consular documentation. A read-only audit of the live ecosystem (`bdris.gov.bd`, `everify.bdris.gov.bd`, and `orgbdr.gov.bd`) revealed severe citizen friction: an almost blank homepage, silent staff 2FA login traps for ordinary citizens, broken Death Application printing, disabled cancellation links, stacked unlabelled mobile hamburgers, English-only certificate verification, and a `71/100` Lighthouse accessibility baseline.

This 8-phase competition redesign unifies **all citizen registration workflows, service guidance, instant certificate verification, public application tracking, record search, A4 printing, fees, FAQs, and legal frameworks into one sovereign, trustworthy, Bangla-first digital public service**. Verified against the production build, the portal achieves **`0` axe-core violations across all 35 page routes (42 audits)** and **100 / 100 / 100 / 100 Lighthouse scores across all 8 measured desktop and mobile runs**, with `0` layout shift (`CLS = 0`) and `0.3s` desktop / `1.2–1.4s` mobile LCP.

---

## 2. Problems Identified & Implemented Design Solutions

Every "Before" finding below was directly confirmed during Phase 01 live-site and codebase audits (`docs/PROJECT_AUDIT.md`, `docs/PLAN.md`):

| # | Area | Confirmed Live Problem (Before) | Implemented Competition Solution (After) |
|---|---|---|---|
| **1** | **Homepage (`/`)** | Nearly blank page containing only `<h4>হোমপেজ</h4>` with no service overview, search, verification, fees, notices, or helpline. | Sovereign bottle-green Jamdani Hero (`জন্ম ও মৃত্যু নিবন্ধন সেবা`) with intelligent autocomplete search, primary Birth CTA + Verify CTA, bespoke Bangladesh civic illustration & sample certificate visual, 6 Quick Service Actions, inline Quick-Verify widget, balanced 4×4 All Services directory, 3-step How It Works, filterable Notices, sample Statistics, Documents & Fee Finder, and FAQ + `16152` Helpline. |
| **2** | **No Birth/Death Service Preparation** | Citizens are dropped straight into complex forms without knowing required documents, age-based fees, or office jurisdiction beforehand. | Dedicated **Birth Registration Service Page (`/services/birth`)** and **Death Registration Service Page (`/services/death`)** featuring plain-language 6-topic overviews (2×3 desktop grid + mobile accordion), interactive **Smart Eligibility & Document Guide**, 5-step visual timelines, related services, FAQs, and live sticky Service Summary panels. |
| **3** | **3-Host Fragmentation** | Citizens juggle `bdris.gov.bd`, `everify.bdris.gov.bd` (English-only, JS errors, no return nav), and `orgbdr.gov.bd` (fees/FAQs/laws). | Single unified portal with consistent bilingual switching (`bn`/`en`), shared sovereign design tokens, embedded fee/document checklists inside both service guides and application wizards, and consistent `YYYY-MM-DD` / `Intl` date formatting. |
| **4** | **Navigation & Mobile Ergonomics** | Flat cluttered bar mixing services and legal acts; two stacked unlabelled mobile hamburgers (`≡`); broken empty-`href` `হোম` link; cramped mobile chrome. | Strict max-6 primary navigation (`Services` 3-column mega menu, `Track Application`, `Verify Certificate`, `Guides`, `Laws and Policies`, `Contact and Help`), global `Ctrl+K` command palette (`29` bilingual entries), single labelled mobile `মেনু / Menu` drawer, and compressed mobile `প্রবেশগম্যতা` popover preserving above-the-fold hero space. |
| **5** | **Silent Staff Login Traps** | Application Status, Reprint, and Death Correction silently `302`-redirect ordinary citizens to a staff 2FA `/login` screen with no Home escape. | Public, zero-login **Track Application (`/track`)**, **Verify (`/verify`)**, **Record Search (`/services/*/search`)**, **Reprint (`/services/*/reprint`)**, and **Print Center (`/print`)**; explicit *Online* vs. *Office-Assisted* badges; clean tabbed Citizen/Registrar `/login` with immediate Return-to-Home access. |
| **6** | **Dead Links & Broken Death Print** | Certificate Cancellation links are disabled via `.inactiveLink`; `/application/print` only supports Birth applications, breaking Death printing. | Complete **Birth & Death Cancellation flows (`/services/birth/cancel`, `/services/death/cancel`)** and unified **A4 Print Center (`/print`)** supporting Birth, Death, Correction, and Reprint packets with `?appId=&type=` deep-linking and dedicated `@page { size: A4 portrait }` CSS. |
| **7** | **Step Blindness & Form Data Loss** | Live Birth form lacks a clear progress stepper; 30-minute session timeouts wipe entered data mid-upload. | Reusable **Wizard Engine** (`src/components/ui/wizard-engine.tsx`) with named step progress, remaining-time estimate, automatic `localStorage` draft autosave, **"Resume saved draft"** banner, explicit **Clear draft** control, `/dashboard` draft cards, and an accessible Session Timeout countdown dialog. |
| **8** | **Validation, Script & Geo Friction** | Country not defaulted to Bangladesh; City Corp wards sorted lexicographically (`০৩..০৯, ১, ১০..১৯`); weak validation and inaccessible bitmap CAPTCHAs. | Bangladesh defaulted cleanly with natural numerical ward sorting, dedicated Mission Abroad branch, Bangla-only & Latin-only name validators, 17-digit UBRN & 10/13/17-digit NID validators, parent-child age gap checks, GOV.UK-pattern **Error Summary** with focus links, and audio-supported plain-text verification challenges. |
| **9** | **Correction Wall of Text & Unexplained Death Prerequisite** | `/br/correction` dumps dense paragraphs with ALL-CAPS English constants (`FATHER`, `MATERNALGRANDFATHER`); `/dr/application` demands a UBRN without explaining why. | Guided 5-step **Correction Wizard** with Current → Proposed diff table, Rules 2018 auto-fee (`BDT 100` DOB / `BDT 50` others), and approval-tier preview; empathetic Act 2004 UBRN prerequisite callout and 1-click lookup on Death Registration. |
| **10** | **Accessibility (`71/100`) & Heavy Runtime** | Contrast failures (`4.24:1`), missing landmarks, static `<html lang="en">` on Bangla pages, skipped heading levels, and clunky layouts on small phones. | **`0` axe-core violations across all 35 routes (`42` audits)**, **100/100 Lighthouse Accessibility & Performance** on desktop & mobile, WCAG AAA High-Contrast mode (`≥ 7:1`), `100% / 112% / 125%` Bangla-localized text scaling, and pure CSS `180–220ms` micro-interactions (`0` `motion/react` bundle overhead). |

---

## 3. Sovereign Visual Identity & Design Principles

1. **Unmistakably Bangladeshi Civic Authority (Zero SaaS Clichés):** Grounded in institutional bottle green (`#005844`), secondary emerald (`#087A60`), and deep sovereign forest (`#003E30`), accented sparingly with flag crimson (`#C82035`) and decorative heritage gold (`#B8892B`, never text), layered over whisper-quiet inline SVG **Jamdani / Nakshi** diamond patterns (`< 600 bytes`). Zero purple gradients, glassmorphism, emoji chrome, or stock portraits.
2. **Bangla-First Typography Without Glyph Clipping:** Default Bangla (`bn`) powered by **Noto Sans Bengali** (`17–18px` body, generous `1.7` line-height protecting vowel signs *matra/kar/fola*) and **Noto Serif Bengali** (formal institutional headings), paired seamlessly with **Inter** and **Source Serif 4** for English, with `tabular-nums` for UBRNs, dates, and fees.
3. **Dedicated Desktop & Mobile Ergonomics:** Mobile layouts are never shrunk desktop grids — e.g., `/services/birth` uses a 2×3 Overview grid + sticky `8+4` Service Summary rail on desktop, while switching on mobile to a compact Quick-Metrics Strip, collapsible Overview Accordion, full-width checklist cards, and a dual-`IntersectionObserver` + `scrollY > 360` scroll-triggered mobile CTA dock that never obscures the Hero or Footer.
4. **Restrained, Purposeful Motion (`150–300ms`):** Hardware-accelerated pure CSS keyframes for accordions, mega menu, mobile drawer, dialogs, and wizard step transitions, plus subtle press feedback and card elevation — automatically disabled under `prefers-reduced-motion: reduce`.

---

## 4. Practical Citizen Innovations

1. **Smart Eligibility & Document Guide (`/services/birth`):** Citizens answer 4 plain-language questions (*Age group: `০–৪৫ দিন` / `৪৬ দিন–৫ বছর` / `৫ বছরের বেশি`*, *Place of birth*, *Applicant relationship*, *Registration location*) to generate a personalized, locally persisted document checklist (`আবশ্যক` / `সহায়ক` / `অনলাইনের পর` / `প্রস্তুত`) and Rules 2018 sample fee estimate before ever starting the form.
2. **Real-Time Live Bilingual Certificate Preview (`/services/birth/apply`):** As citizens enter Bangla and English names, date of birth, parents, and registration office, an official-styled certificate specimen bearing the circular BDRIS emblem updates live beside the form — catching spelling discrepancies before submission instead of requiring costly post-issuance corrections.
3. **Adaptive `01/01/2001` Policy Guidance & Bangla Typing Hint:** Entering a birth date on or after `01/01/2001` dynamically surfaces the statutory parental 17-digit UBRN requirement right at the relevant step, alongside gentle Bangla/English script reminders.
4. **End-to-End Local Citizen Continuity:** Submitting a demo Birth or Death application persists locally so citizens can immediately view it in **My Applications (`/dashboard`)**, track it on **`/track`**, and open a pre-populated A4 packet in **`/print`**.

---

## 5. Accessibility & Performance Summary (Actual Measured Results)

All measurements were executed against the optimized Next.js production build (`next build && next start`) during Phase 08 (full breakdown in [FINAL_QA_REPORT.md](FINAL_QA_REPORT.md)):

| Verification Dimension | Target | Measured Production Result |
|---|---|---|
| **Axe-Core (`4.10.3`, WCAG 2.2 AA + Best Practices)** | `0` serious/critical violations | **`0` total violations, `0` serious/critical** across **`42` audits** (all `35` desktop routes + `5` mobile + `2` High Contrast) |
| **Lighthouse — Performance** | `90+` | **`100`** on all `8/8` measured runs (`Desktop LCP 0.3s`, `Mobile LCP 1.2–1.4s`, `CLS 0`, `Mobile TBT 20–50ms`) |
| **Lighthouse — Accessibility** | `95+` | **`100`** on all `8/8` measured runs |
| **Lighthouse — Best Practices** | `95+` | **`100`** on all `8/8` measured runs |
| **Lighthouse — SEO** | `90+` | **`100`** on all `8/8` measured runs |
| **Contrast (Light Theme / High Contrast AAA)** | `≥ 4.5:1` AA / `≥ 7:1` AAA | Verified: `#172B24` on `#FFFFFF` (`14.56:1`), `#005844` on `#FFFFFF` (`8.57:1`), `#52645C` on `#FFFFFF` (`6.29:1`); High Contrast `#FFFFFF` on `#080D0B` (`19.5:1`) & `#7CFFB2` (`15.8:1`) |
| **Bilingual Completeness** | `0` hard-coded strings | **`2,062` `bn` / `2,062` `en` keys (`100%` parity)** |
| **10-Viewport Responsiveness** | `0px` horizontal overflow | Verified across `320, 360, 375, 390, 414, 768, 1024, 1280, 1440, 1536px` + `125%` zoom |

---

## 6. Design Token Reference (v2 Sovereign System)

Full specification lives in [DESIGN_TOKENS.md](DESIGN_TOKENS.md) and [src/app/globals.css](../src/app/globals.css):

| Token Category | CSS Variable | Light Value | High-Contrast Value | Usage Rule |
|---|---|---|---|---|
| **Primary Green** | `--color-brand-primary` | `#005844` (`8.57:1`) | `#7CFFB2` (`15.8:1`) | Primary CTAs, headings, active nav & step progress |
| **Secondary Green** | `--color-brand-secondary` | `#087A60` (`5.16:1`) | `#5EEAD4` | Secondary highlights, eyebrow accents, active icons |
| **Sovereign Forest** | `--color-brand-dark` | `#003E30` (`11.82:1`) | `#080D0B` | Official strip, hero surface, institutional footer |
| **Brand Tint** | `--color-brand-tint` | `#EAF4F0` | `#122B21` | Selected pills, callout wells, subtle badges |
| **Accent Red** | `--color-accent-red` | `#C82035` (`5.75:1`) | `#FF8A96` | Civic bar, emblem accent, destructive states |
| **Heritage Gold** | `--color-accent-gold` | `#B8892B` | `#E5C77B` | Decorative trim & Jamdani weave only (**never text**) |
| **Canvas / Surface** | `--color-canvas` / `--color-surface` | `#F7F9F8` / `#FFFFFF` | `#080D0B` / `#101916` | Page background and elevated cards |
| **Text Neutrals** | `--color-text-primary` / `-secondary` | `#172B24` / `#52645C` | `#FFFFFF` / `#E2ECE7` | Body copy, labels, captions, helper hints |
| **Borders** | `--color-border-subtle` / `-strong` | `#DDE7E2` / `#6B7E76` | `#FFFFFF` / `#FFFFFF` | Dividers (`1px`) and `≥ 3:1` input outlines (`1.5px`) |
| **Semantic Status** | `--color-success` / `-warning` / `-error` / `-info` | `#066C55` / `#9A3B0A` / `#B41D30` / `#1A4B8C` | `#7CFFB2` / `#FFE082` / `#FF8A96` / `#7DD3FC` | Always paired with icons and explicit text labels |
| **Typography** | `--font-sans` / `--font-serif` / `--font-mono` | Noto Sans Bengali + Inter / Noto Serif Bengali + Source Serif 4 / JetBrains Mono | Same | `17–18px` Bangla body, `1.7` line-height, `tabular-nums` |

---

## 7. Four Final Competition Reference Screens (`docs/competition/`)

1. **`docs/competition/01_Homepage_Desktop.png`** — Homepage Desktop (`1440px`, Bangla default)
2. **`docs/competition/02_Homepage_Mobile.png`** — Homepage Mobile (`390px`, Bangla default)
3. **`docs/competition/03_Birth_Service_Desktop.png`** — Birth Registration Service Desktop (`1440px`, Bangla default)
4. **`docs/competition/04_Birth_Service_Mobile.png`** — Birth Registration Service Mobile (`390px`, Bangla default)
