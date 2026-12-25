# BDRIS Homepage Audit — Phase 01/10

> **Audit Date:** December 24, 2026  
> **Scope:** Homepage (`/`) only — existing header, hero banner, dark emerald `#003F32` Jamdani background, transparent WebP hero certificate illustration, technology stack, and all 38 non-homepage routes are preserved intact.  
> **Sources Audited:** Local workspace (`d:\bdris`, commit `3ded373`) + live deployment (`https://bdris-murex.vercel.app/`).  
> **Baseline Screenshots:**
> - [01-desktop-1440-bn-before.png](./screenshots/homepage-before/01-desktop-1440-bn-before.png) (`1440 × 6195px`)
> - [02-desktop-1440-en-before.png](./screenshots/homepage-before/02-desktop-1440-en-before.png) (`1440 × 6532px`)
> - [03-mobile-390-bn-before.png](./screenshots/homepage-before/03-mobile-390-bn-before.png) (`390 × 9575px`)
> - [04-mobile-390-en-before.png](./screenshots/homepage-before/04-mobile-390-en-before.png) (`390 × 9882px`)

---

## 1. Local & Deployed Parity Check

A live read-only inspection of `https://bdris-murex.vercel.app/` confirmed **100% parity** with the local codebase at commit `3ded373`:
- **Network & Console Health:** `0` console errors, `0` uncaught exceptions, `0` failed network requests (`200`/`304` across all chunks, fonts, and WebP/PNG assets).
- **Approved Elements Verified Intact:** Dark emerald Jamdani hero banner, seamlessly blended transparent `hero-civic-illustration.webp`, animated sliding `বাংলা | English` switcher, sticky scroll-condensing navigation bar with mini BDRIS crest and reading-progress hairline, and interactive `সেবাসমূহ` mega menu.
- **No Unintended Stack Drift:** Next.js `16.5.3` (App Router, Turbopack), React `19.3.1`, TypeScript `5.8.3`, Tailwind CSS v4 (`@tailwindcss/postcss` `4.3.5`), Radix UI primitives, `next-intl` `4.17.4`, `lucide-react` `1.94.0`, `gsap` `3.15.1` + `@gsap/react` `2.1.2`, and `lenis` `1.3.32`. *(Note: `motion` `15.0.3` remains installed in `package.json` but is unused in code; we keep dependencies untouched per scope.)*

---

## 2. Complete Technical Inventory (Homepage)

### 2.1 Homepage Component Hierarchy
```text
src/app/layout.tsx (Noto Sans Bengali, Noto Serif Bengali, Inter, Source Serif 4, JetBrains Mono)
└── PreferencesProvider (bn/en locale, textScale 90–125%, visualColorMode, a11y toggles)
    └── AppShell (src/features/layout/app-shell.tsx)
        ├── SovereignMotionProvider (Lenis + GSAP ticker + ScrollTrigger sync)
        ├── SkipLink
        ├── MastheadUpperVeil
        │   ├── OfficialStrip (BD seal + govt title + GSAP sliding bn/en switcher)  [APPROVED — LOCKED]
        │   ├── OfflineNotice
        │   └── UtilityBar (A- A A+, Accessibility ribbon trigger, Login)           [APPROVED — LOCKED]
        ├── SiteHeader (Brand bar + 333 helpline + Sticky desktop nav + Mega menu)  [APPROVED — LOCKED]
        ├── AccessibilitySuite (Slide-down ribbon + Offline Bangla MP3 TTS + Mini bar)
        ├── <main id="main-content">
        │   └── RouteTransition
        │       └── src/app/page.tsx → HomeLanding (src/features/home/home-landing.tsx, 880 lines)
        │           ├── Section 1: Hero Banner + HeroServiceSearch                  [APPROVED — LOCKED]
        │           ├── Section 2: Quick Service Actions (6 cards)
        │           ├── Section 3: QuickVerifyWidget (src/features/home/quick-verify-widget.tsx)
        │           ├── Section 4: All Registration Services (4×4 nested directory + mobile accordion)
        │           ├── Section 5: How It Works (3 steps + CivicIllustration)
        │           ├── Section 6: Important Notices & Circulars (4 filters + 4 cards)
        │           ├── Section 7: Information & National Registration Snapshot (4 CountUpStat + bar card)
        │           └── Section 8: Help, Guidelines & Support (FeeDocumentFinder + 6 FAQs + Resources + 333 Card)
        ├── SiteFooter (src/features/layout/site-footer.tsx — 4 cols + legal/concept bar)
        ├── CommandPalette (Ctrl+K global search modal, 29 indexed entries)
        └── SessionTimeoutDialog
```

### 2.2 Styling, Tokens & Breakpoints
- **Styling Architecture:** Tailwind CSS v4 via `@theme inline` + CSS variables in `src/app/globals.css` (`711` lines). Supports `[data-contrast='light']`, `[data-contrast='high']`, `[data-a11y-monochrome='true']`, `[data-a11y-invert='true']`, and 4 text scales (`sm: 90%`, `md: 100%`, `lg: 112.5%`, `xl: 125%`).
- **Responsive Breakpoints:** Tailwind defaults (`sm: 640px`, `md: 768px`, `lg: 1024px`, `xl: 1280px`) with `.bdris-container` capped at `--container-max: 80rem` (`1280px`).
- **Current Section Typography vs Phase 01 Targets:**
  - `.heading-section` currently computes to **`29px`** (`1.8125rem`) on desktop — slightly below the `30–34px` target (`32px` / `2rem` recommended for homepage sections).
  - `.heading-card` computes to `20px` (`1.25rem`) on desktop — matches `19–21px`.
  - Bangla body text computes to `18px` (`1.125rem`, line-height `1.72` / `30.96px`) on desktop and `17px` on mobile; English computes to `16px` (line-height `1.58` / `25.28px`).

### 2.3 Translation, Data & Interactive Systems
- **i18n (`src/messages/bn.json` & `src/messages/en.json`):** `2,244` keys in both files (100% parity), Bangla default (`bn`), live switch to English (`en`), Bangla digit formatting via `formatNumber` / `formatDigits` in `src/lib/format.ts`.
- **Search (`src/features/home/hero-service-search.tsx`, `src/features/search/command-palette.tsx`, `src/features/search/search-index.ts`):** `29` structured entries across `services` (17), `guides` (6), `faq` (3), and `account` (3). Detects 10–17 digit registration numbers (instant verify link) in Hero & Command Palette, and `BDR-`/`APP-` IDs in Command Palette. **Gap:** Hero search does not yet detect Application IDs (`BDR-`/`APP-`) or provide a dedicated smart intent discovery strip/quick-matcher; search lacks fuzzy/Banglish transliteration aliases (e.g., `"jonmo"`, `"mrittu"`, `"sonod"`, `"shongshodhon"`, `"fee"`).
- **Certificate Verification (`src/features/home/quick-verify-widget.tsx` & `/verify`):** Inline Birth (`UBRN`) / Death (`UDRN`) toggle, 17-digit input (supports Bangla & English numerals), `AccessibleDateInput`, demo autofill, deterministic rule (`endsWith('1')` → verified sample record; otherwise not found).
- **Application Tracking (`src/features/track/track-application.tsx`):** Full 5-stage visual status timeline (`Submitted` → `Under review` → `Fee paid` → `Approved` → `Certificate ready`) with deterministic demo rules (`1` = Ready, `2` = Under Review, `3` = Awaiting Fee, other = Not Found). **Gap:** Exists only on `/track` — **NOT accessible inline on the Homepage** alongside Certificate Verification!
- **Document & Eligibility Logic:**
  - Homepage currently embeds `FeeDocumentFinder` (`src/components/ui/fee-document-finder.tsx`), a static 4-tab age/abroad viewer buried at the very bottom inside Section 8 (`~5,000px` down the page!).
  - Meanwhile, `/services/birth` already has a far smarter pure-logic module `src/features/birth-service/eligibility-data.ts` (`computeEligibilityPlan` by age bracket, birthplace, applicant relation, and registration office) — ideal inspiration for an elevated, interactive **Smart Service Assistant** right near the top of the homepage (Phase 03)!
- **Existing Visual & Illustration Assets:**
  - `public/brand/hero-civic-illustration.webp` (`1360×680`, `267.3 KB`, transparent WebP — **LOCKED**)
  - `public/brand/bdris-logo.png` (official BDRIS emblem — **LOCKED**)
  - `public/brand/bd-gov-seal.webp` (official Bangladesh Govt seal — **LOCKED**)
  - `src/components/ui/civic-illustration.tsx` (5 theme-adaptive inline SVG civic illustrations: `how-apply`, `how-otp`, `how-office`, `how-collect`, `hero-registry`)
  - `src/features/home/hero-bangladesh-illustration.tsx` (legacy unused SVG component left from an earlier phase — harmless, can stay untouched or be deprecated later).

---

## 3. Baseline Measurements (Live Chrome)

Measured on `http://localhost:3000/` with full-page scroll capture at `1440px` (Desktop), `768px` (Tablet), and `390px` (Mobile):

| Metric | Desktop `1440px` (`bn`) | Desktop `1440px` (`en`) | Tablet `768px` (`bn`) | Mobile `390px` (`bn`) | Mobile `390px` (`en`) | Target (`1440px` `bn`) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **Total Page Height** | **`6,195px`** | **`6,532px`** | `7,973px` | **`9,575px`** | **`9,882px`** | **`~3,500–4,200px`** |
| Excess over `4,200px` ceiling | **`+1,995px`** | **`+2,332px`** | — | — | — | `0px` |
| Horizontal Overflow (`overflowX`) | `0px` | `0px` | `0px` | `0px` | `0px` | `0px` |
| Total `<main>` Links | `51` | `51` | `51` | `51` | `51` | `~28–34` |
| Initial-Load `axe` Violations | `0` | `0` | — | `0` | `0` | `0` |
| Mid-Scrub / Post-Scroll `axe` Violations | `1` (`color-contrast`) | `1` (`color-contrast`) | — | `1` (`color-contrast`) | `1` (`color-contrast`) | `0` |
| Console Errors | `0` | `0` | `0` | `0` | `0` | `0` |

### Per-Section Height Breakdown (Current Baseline)

| # | Section (`aria-labelledby`) | Desktop `1440px` (`bn`) | Desktop `1440px` (`en`) | Mobile `390px` (`bn`) | Links | Rounded Boxes | Audit Assessment |
| --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| — | Header Stack (Official + Utility + Brand + Nav) | `218px` | `218px` | `150px` | — | — | **Approved (Locked)** |
| 1 | Hero Banner (`hero-banner`) | `608px` | `698px` | `923px` | `7` | `5` | **Approved (Locked)** |
| 2 | Quick Service Actions (`quick-actions-heading`) | `460px` | `478px` | `603px` | `6` | `12` | High overlap; uneven card accents |
| 3 | Instant Certificate Verify (`quick-verify-heading`) | `438px` | `404px` | `690px` | `1` | `9` | Missing Tracking tab; subtitle orphan |
| 4 | All Registration Services (`all-services-heading`) | **`829px`** | **`884px`** | `712px` | `21` | `19` | **Oversized + nested box clutter + duplicates Mega Menu** |
| 5 | How It Works (`how-it-works-heading`) | `506px` | `546px` | `685px` | `1` | `6` | Sparse inner icon box; **mobile invisible-on-fast-scroll bug** |
| 6 | Important Notices (`notices-heading`) | `607px` | `647px` | **`1,114px`** | `5` | `13` | Over-engineered 4 tabs for 4 notices; too tall on mobile |
| 7 | Information & Statistics (`stats-heading`) | `611px` | `622px` | `878px` | `1` | `6` | Split across KPI grid + giant full-width chart box |
| 8 | Help, Fees, FAQ & Support (`support-heading`) | **`1,315px`** | **`1,393px`** | **`2,477px`** | `9` | `20` | **Massive bloat (21–26% of entire page); 230px empty left void** |
| — | Dead Gap (`pb-12` + Footer `mt-16`) | **`112px`** | **`112px`** | **`112px`** | `0` | `0` | **Unintended empty band above footer** |
| — | Site Footer (`footer`) | `474px` | `513px` | `1,214px` | — | — | Solid; can tighten spacing slightly |
| **∑** | **Total** | **`6,195px`** | **`6,532px`** | **`9,575px`** | **`51`** | **`90`** | **Needs ~2,100px structural compression** |

---

## 4. Key Usability, Repetition & Visual Problems Identified

### Priority 1 — Critical Structural & UX Issues
1. **Severe Vertical Bloat (`6,195px` desktop / `9,575px` mobile):** Citizens must scroll nearly 7 full desktop viewports (~11 mobile viewports) to reach Help, Required Documents, and FAQs. Four sections alone (`All Services`, `Notices`, `Statistics`, `Support`) consume **`3,362px`** on desktop (`54%` of the page) and **`5,181px`** on mobile (`54%`).
2. **Heavy Link & Content Repetition (`51` links inside `<main>`):**
   - `/guides/fees-documents` is linked **7 times** inside `<main>` alone (including **two consecutive rows** inside `Support Resources` pointing to the exact same URL!).
   - `/services/birth/apply` is linked **5 times** inside `<main>` (`8+` times counting header/footer).
   - `/services/birth/correction`, `/track`, and `/laws` each appear **4 times**.
   - **Helpline `333`** is displayed **4 times** on the homepage (Header card, Hero pillar #4, Support Helpline card, Footer).
3. **Mobile Scroll-Reveal Visibility Bug (`How It Works`):** In `03-mobile-390-bn-before.png`, scrolling briskly down mobile leaves the 3 `How It Works` step cards stuck at `opacity: 0` (blank white space) because `FormalStagger` (`ScrollTrigger` `start: 'top 96%'`) can be skipped during rapid scroll/Lenis momentum. All homepage scroll reveals must use safe visibility thresholds or fallback intersection triggers so content can **never** stay invisible.
4. **Dead `112px` Empty Band Above Footer:** `HomeLanding` wraps the page in `pb-12` (`48px`) AND `SiteFooter` applies `mt-16` (`64px`), producing an awkward **`112px` blank `#F7F9F8` strip** directly between the white Support section and the dark-emerald Footer.
5. **Missing Inline Application Tracking on Homepage:** Citizens can verify certificates inline (`QuickVerifyWidget`), but tracking an application (`TrackApplication`) forces a separate page navigation even though tracking is one of the top 3 citizen tasks. Unifying **Certificate Verification + Application Tracking** into a sleek tabbed hub (Phase 05) immediately boosts utility while saving vertical space.

### Priority 2 — Layout, Hierarchy & Visual Polish Issues
6. **Nested Card-Inside-Card Clutter (`90` rounded boxes on Homepage):**
   - `All Registration Services` (`829px`) puts 16 bordered white cards inside 4 grey outer cards (`20` boxes) — visually heavy and largely redundant with the `সেবাসমূহ` mega menu.
   - `How It Works` (`506px`) puts a `~100px`-tall bordered grey rectangle inside each white card just to frame a small line icon, plus duplicates numbering (`১` circle + `ধাপ ১` text).
   - `Help & Support` (`1,315px`) stacks `FeeDocumentFinder` (already buried too low — eligibility belongs near the top as a **Smart Service Assistant**!) above an imbalanced 2-column grid where the right stack (`~740px`) leaves a **`~230px` white void** under the left FAQ accordion (`~510px`), and misaligned headings (`FAQ` outside its card vs `Resources` inside its card).
7. **Section Visual Monotony & Inconsistent Controls:**
   - Every section below the hero alternates the exact same `#F7F9F8` / `#FFFFFF` band + left H2 + right CTA + white rounded card grid.
   - Top-right section CTAs switch arbitrarily between plain text links (`QuickVerify`, `How It Works`, `FAQ`) and outlined `<Button>` boxes (`All Services`, `Notices`, `Statistics`).
   - Quick Service Actions cards #1 and #3 have solid emerald icons + `3px` top borders while cards #2, #4, #5, #6 have pale-mint icons and plain borders, creating an uneven top row.
8. **Over-Engineered Notices & Oversized Statistics:**
   - 4 filter buttons for only 4 notice cards wastes vertical height (`607px` desktop / `1,114px` mobile).
   - Statistics takes `611px` (`878px` mobile) for 4 KPI cards plus a full-width distribution bar card. Merging **Notices & Key Registration Snapshot** into a cohesive side-by-side editorial split (or compact unified civic intelligence band in Phase 08) saves **`~650–750px`** on desktop and **`~900px`** on mobile!
9. **Transient Mid-Scrub Contrast Warning (`axe-core`):** At initial load (`scrollY = 0`), `axe` reports **`0` violations** across all viewports. However, during or right after scrolling back up, `MastheadUpperVeil`'s scrubbed `opacity: 1 → 0.28` briefly drops `.text-text-secondary` in `UtilityBar` to `3.22:1` contrast if sampled mid-scrub. We will harden this in Phase 10 without touching the approved header visuals (e.g., keeping `UtilityBar` text contrast `>= 4.5:1` or using crisp translate/clip instead of low opacity on text).
10. **Desktop Section Heading Scale & Concept Notice Clarity:**
    - Section headings compute to `29px` on desktop; upgrading homepage section headings to `30–32px` (`1.875rem–2rem`) aligns with the competition hierarchy target (`30–34px`).
    - Concept/demo identification is very clear in the Footer and inline widgets, and should remain clearly visible on every data-driven homepage module (Smart Assistant, Verify/Track Hub, Notices/Statistics) without cluttering the locked header or hero.

---

## 5. Strategic Redesign Recommendations (Phases 02–10)

| Problem Area | Concrete Homepage Solution | Target Phase | Estimated Desktop Height Saved |
| --- | --- | --- | ---: |
| Repetitive Quick Actions + asymmetric cards | Uniform, elevated **6-tile Quick Citizen Services** bento grid with clear badge taxonomy, crisp iconography, and zero wasted vertical height | Phase 02 | `-80px` |
| Buried `FeeDocumentFinder` (`~5,000px` down) | Promote & elevate into an interactive **Smart Service Assistant** (age/birthplace/goal → personalized checklist, sample fee, and direct CTA) right below Quick Actions | Phase 03 | Moves out of Support (`-460px` net vs old Support + replaces static finder) |
| Limited Hero search intent matching | Upgrade intelligent search index & homepage matching with **Banglish + Bangla/English synonym matching**, instant `UBRN`/`UDRN` & `BDR-`/`APP-` Application ID routing, and quick task chips (without redesigning Hero visual layout) | Phase 04 | `0px` (in-place upgrade) |
| Verify-only widget, missing inline Track | Unified **Verification & Tracking Command Hub** with seamless `Certificate Verify` + `Application Track` tabs, instant demo chips, and inline timeline/verified card | Phase 05 | `+20px` (adds full Tracking in same compact footprint!) |
| Heavy `829px` 4×4 nested All Services wall | Compact, tabbed/scannable **All Services Directory** tile strip (4 category tabs or clean 4-column un-nested tiles — zero box-in-box clutter) | Phase 06 | **`-430px`** |
| Sparse `506px` How It Works + mobile opacity bug | Sleek **Illustrated 3–4 Step Horizontal Process Strip** with custom-sized civic SVG badges (no oversized empty boxes), clean step numbers, and guaranteed-visible scroll reveal | Phase 07 | **`-170px`** |
| Separate `607px` Notices + `611px` Statistics | Unified **Notices & Sample Statistics** 12-column editorial split (Left 7 cols: scannable Notices list with compact category pills; Right 5 cols: 2×2 sample KPI tiles + compact progress snapshot) | Phase 08 | **`-680px`** |
| Bloated `1,315px` Support + `112px` dead footer gap | Balanced **FAQ & Citizen Support** 12-column band (Left 7 cols: top 5 concise FAQs; Right 5 cols: non-duplicated guide links + concise 333 helpline card matching exact left height) + remove dead `pb-12`/`mt-16` seam gap | Phase 09 | **`-720px`** |
| Responsive edge cases, mobile scroll reveal, QA | Full multi-viewport pass (`320px`–`1536px`), `0` axe violations in all states, Lighthouse 90+, before/after visual verification | Phase 10 | Polish & lock |

**Projected Total Desktop Height (`1440px`, Bangla):** **`~3,850–4,100px`** (down from `6,195px` — a **`~35%` reduction** with **MORE** capability via the Smart Service Assistant + Inline Application Tracking!).
