# BDRIS Competition Redesign — Design Tokens & Visual System (v2 · Phase 02)

**Design Direction:** Sovereign, calm, unmistakable Bangladeshi civic authority — engineered to outperform generic SaaS templates on both craft and accessibility  
**Benchmark DNA:** GOV.UK clarity · gov.sg task focus · eesti.ee citizen continuity · USWDS institutional structure · Bangladeshi Jamdani / Nakshi architectural heritage  
**Accessibility Target:** WCAG 2.2 AA (`≥ 4.5:1` text, `≥ 3:1` UI) across Light Theme + WCAG 2.2 AAA (`≥ 7:1`) in High-Contrast Theme

---

## 1. Visual Identity & Anti-Pattern Guardrails

### Signature Bangladeshi Civic Identity
- **Authentic Official Emblem:** User-supplied ultra-crisp circular BDRIS emblem (`public/brand/bdris-logo.png`, `256×256` transparent PNG; `src/app/icon.png`, `64×64` favicon) set inside a crisp white circular protective ring so it remains razor-sharp on both Light and High-Contrast themes — zero live `.gov.bd` requests.
- **Bangladesh Sovereign Government Green:** Primary Green (`#005844`) anchors actions, headings, and active states; Secondary Green (`#087A60`) powers highlights and success accents; Deep Forest (`#003E30`) grounds the Official Strip, sovereign hero surfaces, and Footer; Light Tint (`#EAF4F0`) frames subtle highlights.
- **Restrained National Accents:** Accent Red (`#C82035`) appears strictly as a refined civic bar, emblem reference, and high-priority alert accent; heritage gold (`#B8892B` / `#E5C77B`) is strictly decorative (certificate hairlines & Jamdani weave, never text).
- **Woven Jamdani / Nakshi Geometry:** Two ultra-light inline SVG data-URI textures (`< 600 bytes` each):
  - `.nakshi-pattern` — Light surface diamond weave (`#005844` + `#B8892B`)
  - `.nakshi-pattern-dark` — Sovereign dark-green diamond weave (`#FFFFFF` + `#E5C77B`)
  - `.civic-accent-stripe` — 3px national hairline crowning the Official Strip
- **Disciplined Badge Restraint:** Concept prototype disclosure stays authoritative in the Official Strip and Footer; semantic badges (`StatusBadge`) always pair icon + label (never color alone).

### Strictly Forbidden Anti-Patterns
- No generic AI-generated SaaS dashboard look, purple/neon gradients, or mesh blobs
- No glassmorphism (`backdrop-filter: blur`) — protects low-end Android performance and legibility
- No excessive rounded corners or centered-everything marketing layouts
- No emoji in UI chrome (use crisp `lucide-react` 1.75px line icons)
- No stock photos of people (use bespoke lightweight SVG illustrations in `civic-illustration.tsx`)
- No political slogans, leader portraits, or campaign branding

---

## 2. Colour Tokens & Verified WCAG 2.2 Contrast Matrix

### 2.1 Light Theme (`:root`, `[data-contrast="light"]`)

| Token | Hex | Contrast Proof | Role & Strict Rule |
|---|---|---|---|
| `--color-brand-primary` | `#005844` | `8.57:1` with `#FFFFFF` (AAA) | Primary CTAs, primary links, headings, active nav & step progress |
| `--color-brand-secondary` | `#087A60` | `5.16:1` with `#FFFFFF` (AA) | Secondary green accents, hover/icon highlights, success CTA |
| `--color-brand-dark` | `#003E30` | `11.82:1` with `#FFFFFF` (AAA) | Official Strip, primary hover, sovereign hero & institutional footer |
| `--color-brand-tint` | `#EAF4F0` | `7.68:1` with `#005844` (AAA) | Selected radio cards, subtle active highlights, callout wells |
| `--color-brand-tint-border` | `#B9DDD0` | — | Subtle hairline for tinted callouts & active cards |
| `--color-accent-red` | `#C82035` | `5.75:1` with `#FFFFFF` (AA) | Official Strip vertical accent, civic stripe, destructive CTA |
| `--color-accent-gold` / `-soft` | `#B8892B` / `#E5C77B` | Decorative only | Certificate border trim & Jamdani ornament (**never text**) |
| `--color-canvas` | `#F7F9F8` | `13.80:1` with `#172B24` (AAA) | Main page background |
| `--color-surface` | `#FFFFFF` | `14.56:1` with `#172B24` (AAA) | Cards, forms, modals, hero dock, print sheets |
| `--color-surface-subtle` | `#EDF3F0` | `12.60:1` with `#172B24` (AAA) | Utility bar, table headers, neutral containers |
| `--color-border-subtle` | `#DDE7E2` | — | Card outlines, dividers & crisp hairlines |
| `--color-border-strong` | `#6B7E76` | `4.30:1` on `#FFFFFF` | Form inputs, checkboxes & radios (exceeds WCAG 2.2 SC 1.4.11 `3:1`) |
| `--color-text-primary` | `#172B24` | `14.56:1` on `#FFFFFF` (AAA) | Primary body copy, labels, headings |
| `--color-text-secondary` / `-muted` | `#52645C` | `6.29:1` on `#FFFFFF` (AA+) | Secondary copy, descriptions, captions, helper hints |
| `--color-success` / `-bg` / `-border` | `#066C55` / `#ECF7F3` / `#A7DFCA` | `5.81:1` paired | Verified certificates, completed steps, valid fields |
| `--color-warning` / `-bg` / `-border` | `#9A3B0A` / `#FFFBEB` / `#FCD88A` | `6.78:1` paired | Pending status, offline notice, session warnings |
| `--color-error` / `-bg` / `-border` | `#B41D30` / `#FEF2F3` / `#FBC5CC` | `6.84:1` paired | Error summary, invalid borders, `ErrorMessage` |
| `--color-info` / `-bg` / `-border` | `#1A4B8C` / `#EFF5FC` / `#BDD6F5` | `8.20:1` paired | Legal guidance, draft resume banners |
| `--color-focus-ring` / `-halo` | `#003E30` / `#FFBF47` | Dual-layer WCAG 2.2 | Universal keyboard focus indicator (`3px` ring + `5px` gold halo) |

### 2.2 High-Contrast AAA Theme (`[data-contrast="high"]`)
- Canvas `#080D0B`, Surface `#101916`, Subtle `#192622`, Sovereign `#080D0B` with crisp white borders
- Primary text `#FFFFFF` (`19.5:1`), Primary interactive `#7CFFB2` (`15.8:1` on dark; `#080D0B` text on `#7CFFB2` buttons)
- Secondary interactive `#5EEAD4`, Focus ring `#FFEB3B`, Error `#FF8A96`, Warning `#FFE082`, Info `#93C5FD`
- All box shadows flattened to crisp high-contrast outlines (`0 0 0 2px #FFFFFF`).

---

## 3. Typography System (Bangla-First Bilingual)

| Token / Class | Font Family | Mobile (`<768px`) | Desktop (`≥768px`) | Line Height (BN / EN) | Weight | Usage |
|---|---|---:|---:|---:|---:|---|
| `.heading-hero` | `--font-serif` (`Noto Serif Bengali`, `Source Serif 4`) | `1.875rem` (30px) | `2.625rem` (42px) | `1.36` / `1.18` | `700` | Homepage flagship H1 |
| `.heading-display` | `--font-serif` | `1.75rem` (28px) | `2.375rem` (38px) | `1.38` / `1.20` | `700` | Inner page H1 titles |
| `.heading-section` | `--font-serif` | `1.4375rem` (23px) | `1.8125rem` (29px) | `1.42` / `1.26` | `700` | Major section H2 headings |
| `.heading-card` | `--font-sans` (`Noto Sans Bengali`, `Inter`) | `1.125rem` (18px) | `1.25rem` (20px) | `1.46` / `1.35` | `600` | Card & tile titles (H3) |
| Body Bangla (`html[lang="bn"]`) | `Noto Sans Bengali`, `Inter` | `1.0625rem` (17px) | `1.125rem` (18px) | `1.72` | `400` | Bangla prose & form instructions |
| Body English (`html[lang="en"]`) | `Inter`, `Noto Sans Bengali` | `1rem` (16px) | `1rem` (16px) | `1.58` | `400` | English prose & form instructions |
| Monospace Identifiers | `JetBrains Mono` | `0.9375rem`–`1.25rem` | `1rem`–`1.5rem` | `1.35` | `600` | 17-digit UBRN/UDRN, Application IDs, OTPs (`tabular-nums`) |

- **Bengali Glyph Protection:** Editorial headings carry generous line height (`1.36`–`1.46`) and vertical block breathing room (`padding-block: 0.04em`, no `overflow-hidden`) so Bengali vowel marks (*ঈ-কার, ঊ-কার, ঋ-কার, রেফ, চন্দ্রবিন্দু*) and conjuncts never clip.
- **Root Text Scaling (`html[data-text-scale]`):** `md = 100%` · `lg = 112.5%` · `xl = 125%` persisted across visits.

---

## 4. Grid, 8px Spacing Scale, Radii, Elevation & Motion

- **Grid & Container:** Max width `1280px` (`80rem`), `16px` mobile / `24px` tablet / `32px` desktop outer padding.
- **Spacing Scale (`8px` grid):** `4px` (`--space-1`), `8px` (`--space-2`), `16px` (`--space-3`), `24px` (`--space-4`), `32px` (`--space-5`), `40px` (`--space-6`), `48px` (`--space-7`), `64px` (`--space-8`), `80px` (`--space-10`).
- **Radii:** `--radius-sm: 8px` · `--radius-md: 10px` · `--radius-lg: 12px` · `--radius-xl: 16px`.
- **Shadows:** Soft forest-tinted civic depth (`rgba(0, 56, 43, 0.05–0.12)`).
- **Touch Targets:** Minimum `44×44px` on all interactive controls; `48px` height on form inputs, selects, and primary CTAs.
- **Motion:** `150ms` fast / `200ms` base / `250ms` slow (`cubic-bezier(0.2, 0, 0, 1)`), strictly gated by `<MotionConfig reducedMotion="user">` and `@media (prefers-reduced-motion: reduce)`.
