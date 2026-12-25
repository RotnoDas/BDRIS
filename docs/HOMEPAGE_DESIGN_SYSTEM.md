# BDRIS Homepage Design System — Phase 01/10

> **Scope:** Authoritative visual tokens, typography hierarchy, card/tile rules, section cadence, and accessibility contract for the **Homepage (`/`) redesign (Phases 02–10)**.  
> **Preservation Lock:** The existing Header (`OfficialStrip`, `UtilityBar`, `SiteHeader`), Hero Banner (dark emerald Jamdani canvas, transparent `hero-civic-illustration.webp`, search/CTA composition), and all 38 non-homepage routes are **locked and must not be altered**. Shared tokens in `src/app/globals.css` must only be extended safely via homepage-scoped utilities (`hp-*`) or backward-compatible refinements that never cause visual regressions on other routes.

---

## 1. Color Token Architecture (Bangladesh Sovereign Palette)

Every color respects the approved BDRIS identity while aligning cleanly with the Phase 01 reference tokens and WCAG 2.2 AA contrast thresholds (`>= 4.5:1` for normal text, `>= 3:1` for large text & UI boundaries).

| Role | Reference Hex | Existing CSS Variable (`globals.css`) | Contrast on `#FFFFFF` / `#F7F9F8` | Usage Rules |
| --- | --- | --- | --- | --- |
| **Primary Dark Emerald** | `#003F32` | `--color-brand-dark` (`#003E30`) | `12.6:1` | Hero banner (locked), Footer, high-emphasis hover states, dark civic strips |
| **Primary Green** | `#005844` | `--color-brand-primary` (`#005844`) | `8.5:1` / `8.1:1` | Primary CTA buttons, active tabs, primary links, section eyebrows, active step badges |
| **Secondary Green** | `#087A60` | `--color-brand-secondary` (`#087A60`) | `5.3:1` / `5.0:1` | Hover states, secondary accents, metadata tags, progress fills |
| **Light Mint Tint** | `#EAF5F0` | `--color-brand-tint` (`#EAF4F0`) | Surface tint | Icon tiles, subtle highlight panels, Smart Assistant fee callout, active soft pills |
| **Page Background** | `#F7F9F8` | `--color-canvas` (`#F7F9F8`) | Base canvas | Primary alternating page canvas between white surface bands |
| **White Surface** | `#FFFFFF` | `--color-surface` (`#FFFFFF`) | Card surface | Interactive tiles, Verification/Tracking hub, FAQ accordion, band backgrounds |
| **Heading Text** | `#142D25` | `--color-text-primary` (`#172B24`) | `14.6:1` | H2 section titles, H3 card headings, KPI numerals, primary labels |
| **Body Text** | `#40564F` | `--color-text-secondary` (`#52645C`) | `7.8:1` (`#40564F`) / `6.1:1` (`#52645C`) | Card descriptions, supporting explanations, metadata, captions |
| **Subtle Border** | `#DCE7E2` | `--color-border-subtle` (`#DDE7E2`) | Structural divider | 1px card edges, list hairlines, section dividers |
| **Golden Accent** | `#E5BE68` | `--color-accent-gold-soft` (`#E5C77B`) / `--color-accent-gold` (`#B8892B`) | Decorative / dark-bg only | Hero borders, top hairline highlights, subtle step/badge accents — **NEVER used as body text on white** |
| **National Red Accent** | `#C82035` | `--color-accent-red` (`#C82035`) | `5.5:1` | Official emblem accents, concept/demo dot, critical alerts — **used sparingly (<2% visual area)** |

### High-Contrast Theme Compatibility
Every homepage component **MUST** include `[html[data-contrast=high]_&]:` overrides where hardcoded emerald/gold tones appear (preserving `>= 7:1` AAA contrast under the Accessibility Ribbon's High Contrast mode).

---

## 2. Typography Hierarchy (Bilingual Bangla-First)

- **Bangla UI & Body:** `Noto Sans Bengali` (`--font-noto-sans-bengali`), fallback `Inter`, `system-ui`.
- **English UI & Body:** `Inter` (`--font-inter`), fallback `Noto Sans Bengali`, `system-ui`.
- **Editorial Section Headings:** `Noto Serif Bengali` (Bangla) and `Source Serif 4` (English) via `--font-serif` (`html[lang='en']` automatically prioritizes `Source Serif 4`).
- **Tabular Numerals:** `.tabular-nums` (`font-variant-numeric: tabular-nums`) mandatory on all 17-digit UBRN/UDRN fields, fees, KPI counters, dates, and step badges.

| Level | Desktop Target (`1440px`) | Mobile (`390px`) | Weight | Bangla Line-Height | English Line-Height |
| --- | --- | --- | --- | --- | --- |
| **Hero H1 (Locked)** | `44–49px` | `31–32px` | `700` Serif | `1.30` | `1.15` |
| **Section Heading (`H2`)** | **`30–32px`** (`1.875rem–2rem`) | `23–25px` | `700` Serif | `1.42–1.50` | `1.25` |
| **Card / Tile Heading (`H3`)** | **`19–20px`** (`1.1875rem–1.25rem`) | `16–18px` | `700` Sans | `1.48–1.55` | `1.32` |
| **Body Text** | **`16–18px`** (`bn: 18px`, `en: 16px`) | `16–17px` | `400` Sans | `1.65–1.70` | `1.55` |
| **Supporting / Meta Text** | **`14–15px`** (`0.875rem–0.9375rem`) | `13–14px` | `400–500` Sans | `1.55–1.65` | `1.45` |
| **Buttons & Tabs** | **`15–16px`** (`0.9375rem–1rem`) | `14–15px` | `600–700` Sans | `1.35` | `1.25` |

> **Bangla Script Protection Rule:** Never apply `line-height < 1.45` or `overflow: hidden` tightly around Bengali headings containing vowel marks (*akar*, *ikar*, *ukar*, *ref*, *jophola*); always allow `0.03em` vertical clearance so glyphs never clip.

---

## 3. Layout, Spacing & Elevation Geometry

| Token / Rule | Desktop (`>= 1024px`) | Mobile (`390px`) | Rationale |
| --- | --- | --- | --- |
| **Max Content Width** | `1240px–1280px` (`bdris-container`) | `100%` (`px-4`) | Crisp alignment with Header, Hero, and Footer |
| **Section Vertical Padding** | **`48px–56px`** (`py-12` to `py-14`) | `32px–40px` (`py-8` to `py-10`) | Comfortable breathing room while staying within `3,500–4,200px` total desktop height |
| **Card / Tile Radius** | **`12px–16px`** (`rounded-[12px]` to `rounded-[16px]`) | `12px` | Modern civic card geometry — refined, never pill-bloated |
| **Card Grid Gap** | **`16px–20px`** (`gap-4` to `gap-5`) | `12px–14px` (`gap-3` to `gap-3.5`) | Balanced density across 2-, 3-, and 4-column tile grids |
| **Primary Button Height** | **`48px–52px`** (`min-h-[48px]`) | `48px` (`min-h-[48px]`) | Exceeds WCAG 2.2 AA `44×44px` touch target minimum |
| **Secondary / Pill Controls** | `40px–44px` | `44px` | Consistent touch ergonomics on low-end Android devices |
| **Elevation / Shadow** | Flat `1px solid #DCE7E2` + subtle `--shadow-xs`; hover lifts to `--shadow-sm` + `#005844` border | Flat `1px` border + `--shadow-xs` | Dignified, authoritative government aesthetic — zero SaaS drop-shadow bloat |

---

## 4. Card & Tile Design Rules (Anti-Clutter Contract)

1. **Zero Box-Inside-Box Nesting:** Do not wrap bordered white cards inside bordered grey outer cards (eliminates the Phase 01 audit's `All Services` and `How It Works` nesting bloat). Use clean hairlines, surface shifts (`#F7F9F8` vs `#FFFFFF` vs `#EAF5F0`), or soft accent rules instead.
2. **Consistent Section Header Grammar:** Every homepage section shares ONE disciplined header pattern:
   - Left: compact uppercase emerald eyebrow (optional, with 14px Lucide icon) + `30–32px` serif `H2` + concise 1-line `#40564F` subtitle (`max-w-[68ch]`, zero single-word orphans).
   - Right: uniform secondary outline pill/button OR clean inline action link — standardized consistently across all sections.
3. **Meaningful Visual Variation Across Bands (Breaking Monotony):**

| Band # | Section | Surface & Visual Signature | Desktop Target Height |
| --- | --- | --- | ---: |
| 0 | Header Stack (Locked) | White + Dark Emerald Strip | `218px` |
| 1 | Hero Banner (Locked) | Dark Emerald `#003E30` + Jamdani + Illustration | `608px` |
| 2 | **Quick Citizen Services** (Phase 02) | `#F7F9F8` canvas · **6-Tile Modern Bento Grid** (uniform clean icons, crisp emerald hover accent, subtle service badges) | `~360px` |
| 3 | **Smart Service Assistant** (Phase 03) | `#FFFFFF` band · **Interactive Mint-Tinted Guided Selector** (Age/Situation pills → instant tailored checklist, sample fee badge & Start CTA) | `~380px` |
| 4 | **Verification & Tracking Hub** (Phase 05) | `#F7F9F8` canvas · **Elevated 2-Tab Command Surface** (`Certificate Verify` \| `Application Track`) with top emerald accent bar & instant inline results | `~390px` |
| 5 | **All Services Directory** (Phase 06) | `#FFFFFF` band · **Compact Tabbed/Flat 4-Category Tile Directory** (no nested boxes; category filter tabs + scannable service tiles) | `~390px` |
| 6 | **Illustrated Application Process** (Phase 07) | Soft `#EAF5F0`/55 civic band · **3-Step Horizontal Connected Flow** with refined inline civic illustrations (no empty frame boxes) & guaranteed visibility | `~330px` |
| 7 | **Notices & Sample Statistics** (Phase 08) | `#FFFFFF` band · **12-Col Editorial Split** (Left 7 cols: compact scannable Notices feed; Right 5 cols: 2×2 sample KPI tiles + compact age-bracket bar) | `~440px` |
| 8 | **FAQ & Citizen Support** (Phase 09) | `#F7F9F8` canvas · **Balanced 12-Col Split** (Left 7 cols: 5 concise FAQs; Right 5 cols: non-duplicated guide links + concise 333 support card matching left height) | `~460px` |
| 9 | **Site Footer** (Phase 09 seam fix) | Dark Emerald `#003E30` Jamdani · **Zero dead spacer gap** above footer (`mt-0` on homepage seam) | `~440px` |
| **∑** | **Projected Total (`1440px` Bangla)** | **Cohesive, varied, high-trust civic rhythm** | **`~4,016px`** |

> **Target Fit:** `~4,016px` lands comfortably inside the **`3,500–4,200px`** competition target at `1440px` while adding **two brand-new interactive capabilities** (Smart Service Assistant + Inline Application Tracking) and cutting `~2,180px` of repetitive clutter!

---

## 5. Motion, Accessibility & Demo Governance

- **Restrained Formal Motion:** Use existing `GSAP` (`power3.out`, `150–300ms`) + `Lenis` (`SovereignMotionProvider`). Never leave elements hidden at `opacity: 0` if scroll reveal does not fire — use safe `ScrollTrigger` start points (`top 98%`) with fast-scroll fallback or subtle `opacity: 0.92 → 1` entrances for critical content. Respect both OS `prefers-reduced-motion` and the Accessibility Ribbon's `"অ্যানিমেশন বন্ধ"` toggle.
- **WCAG 2.2 AA Mandatory Gate:** Every phase must pass `axe-core` with **`0` violations** in both Bangla and English, light and high-contrast modes, and across initial load AND scrolled states.
- **No Anti-Patterns:** No glassmorphism cards, no purple/neon SaaS gradients, no decorative floating blobs, no stock photography, no emojis.
- **Visible Concept & Demo Identification:** Clearly label all sample fees, demo numbers (`...1`, `...2`, `...3`), sample notices, and sample statistics as demo/concept data. Keep the footer's explicit concept disclaimer intact and never collect real personal data or call live `.gov.bd` endpoints.
