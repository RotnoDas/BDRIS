# BDRIS Concept Redesign — Design Tokens & Visual System

**Design Direction:** Calm, authoritative, modern, human civic service  
**Benchmark Patterns:** GOV.UK · gov.sg · eesti.ee · USWDS — anchored in an unmistakable, politically neutral Bangladeshi identity  
**Accessibility Floor:** WCAG 2.2 Level AA (`≥ 4.5:1` normal text, `≥ 3.0:1` large text & non-text UI), plus dedicated **WCAG AAA High-Contrast Mode (`≥ 7.0:1`)**

---

## 1. Visual Philosophy & Guardrails

### What This System Embraces
- **Restrained civic confidence:** Crisp white surfaces (`#FFFFFF`) over a calm cool-slate canvas (`#F8FAFC`), disciplined typography, generous `8px`-grid whitespace, and clear left-aligned reading rhythm.
- **Unmistakable task hierarchy:** Every page answers *"What can I do here?"* in under 3 seconds via structured **card and tile grids**, plain-language headings, and clear primary vs. secondary actions.
- **Bangladeshi cultural grounding without clutter:** Bottle green (`#006A4E`) leadership, restrained flag-red (`#F42A41`) micro-accents, decorative gold (`#B8892B`) hairlines, and an ultra-faint geometric **Nakshi / Jamdani** lattice in hero and print headers.

### Explicit Anti-Patterns (Strictly Forbidden)
- **No purple/neon gradients** or dark SaaS hero blobs.
- **No glassmorphism** (`backdrop-filter: blur()` translucency harms low-end Android GPUs and degrades text contrast).
- **No centred-everything marketing layouts** — default to left-aligned scanning for forms, cards, guides, and tables.
- **No emoji** anywhere in UI chrome, labels, or buttons (use crisp `lucide` line icons).
- **No stock photography of people** (use custom lightweight civic SVG illustrations).
- **No political slogans, leader portraits, campaign marks, or forged official government seals.**

---

## 2. Colour System & Verified WCAG 2.2 Contrast Matrix

### 2.1 Brand, Neutral & Semantic Palette

| Token Name | Hex | Role & Strict Usage Rule |
|---|---|---|
| `--color-brand-primary` | `#006A4E` | Primary bottle green — primary buttons, active tabs, key links, icons, step indicators |
| `--color-brand-dark` | `#00452F` | Deep bottle green — hover states, official banner strip, high-emphasis headers, footer |
| `--color-brand-tint` | `#E8F3EE` | Soft green tint — active card fills, info highlights, step badges, subtle banners |
| `--color-brand-tint-border` | `#B7DFC9` | Soft green hairline border for tinted callouts and active tiles |
| `--color-accent-red` | `#F42A41` | **Flag red — tiny non-text accents ONLY** (e.g. 3px civic divider bar, micro-dot, placeholder emblem accent). **Never body text** (`4.00:1` on white fails AA text). |
| `--color-accent-gold` | `#B8892B` | **Gold — decorative rules/borders ONLY** (e.g. certificate border trim, official section hairline). **Never text** (`3.16:1` on white fails AA text). |
| `--color-canvas` | `#F8FAFC` | Page background canvas |
| `--color-surface` | `#FFFFFF` | Card, tile, input, modal, and print sheet surface |
| `--color-surface-subtle` | `#F1F5F9` | Table headers, secondary card wells, disabled fills |
| `--color-border-subtle` | `#D9E2EC` | Structural dividers, card outlines |
| `--color-border-strong` | `#7B8794` | Form input borders, checkboxes, radios (`3.66:1` on `#FFFFFF` — passes WCAG 2.2 Non-Text Contrast ≥ `3:1`) |
| `--color-text-primary` | `#1F2933` | Primary body copy, form labels, headings (`14.76:1` on `#FFFFFF`) |
| `--color-text-secondary` | `#3E4C59` | Lead summaries, subheadings, secondary descriptions (`8.81:1` on `#FFFFFF`) |
| `--color-text-muted` | `#52606D` | Captions, helper text, metadata, timestamps (`6.46:1` on `#FFFFFF`; never use lighter slate for readable copy) |
| `--color-error` | `#B42318` | Error text, error borders, error icons |
| `--color-error-bg` | `#FEF3F2` | Error summary & inline alert background |
| `--color-error-border` | `#FECDCA` | Error alert border |
| `--color-success` | `#067647` | Approved / verified status text & icons |
| `--color-success-bg` | `#ECFDF3` | Success callout & badge background |
| `--color-warning` | `#93370D` | Warning callout text & pending status |
| `--color-warning-bg` | `#FFFAEB` | Warning / Demo Data banner background |
| `--color-warning-border` | `#FEDF89` | Warning banner border |
| `--color-info` | `#1E40AF` | Informational callout text & neutral tips |
| `--color-info-bg` | `#EFF6FF` | Info callout background |
| `--color-focus-ring` | `#00452F` | Inner crisp focus outline |
| `--color-focus-halo` | `#FFBF47` | Outer GOV.UK-inspired high-visibility focus halo |

### 2.2 High-Contrast Mode Palette (`[data-contrast="high"]`)

Triggered via the Utility Bar `উচ্চ কনট্রাস্ট / High Contrast` button for low-vision citizens:

| Token | Value | Purpose |
|---|---|---|
| `--color-canvas` | `#0B0F14` | Deep black-slate canvas |
| `--color-surface` | `#111827` | Card & form surfaces with `2px solid #FFFFFF` boundaries |
| `--color-text-primary` | `#FFFFFF` | Primary text (`19.22:1` on `#0B0F14`) |
| `--color-brand-primary` | `#7CFFB2` | Primary links & interactive strokes (`15.38:1` on `#0B0F14`; buttons use `#7CFFB2` bg with `#0B0F14` text) |
| `--color-focus-halo` | `#FFEB3B` | High-contrast yellow focus ring (`15.74:1` on `#0B0F14`) |
| `--color-error` | `#FF8A80` | High-contrast error text & borders (`8.42:1` on `#0B0F14`) |

### 2.3 Mathematically Verified WCAG 2.2 Contrast Audit

| Foreground | Background | Ratio | WCAG 2.2 Result | Usage |
|---|---|---:|---|---|
| `#1F2933` | `#FFFFFF` | **14.76:1** | AAA Pass | Body text & labels on cards |
| `#1F2933` | `#F8FAFC` | **14.10:1** | AAA Pass | Body text on page canvas |
| `#1F2933` | `#E8F3EE` | **12.99:1** | AAA Pass | Text inside green tint callouts |
| `#00452F` | `#FFFFFF` | **11.10:1** | AAA Pass | Dark green headings & hovered links |
| `#FFFFFF` | `#00452F` | **11.10:1** | AAA Pass | Banner strip, dark buttons, footer |
| `#00452F` | `#E8F3EE` | **9.77:1** | AAA Pass | Active pill/badge text on light tint |
| `#3E4C59` | `#FFFFFF` | **8.81:1** | AAA Pass | Subheadings & lead copy |
| `#1E40AF` | `#EFF6FF` | **8.01:1** | AAA Pass | Info alert text |
| `#93370D` | `#FFFAEB` | **7.21:1** | AAA Pass | Warning & Demo banner text |
| `#006A4E` | `#FFFFFF` | **6.62:1** | AA Pass | Primary links & green headings |
| `#FFFFFF` | `#006A4E` | **6.62:1** | AA Pass | Primary button labels |
| `#B42318` | `#FFFFFF` | **6.57:1** | AA Pass | Field validation errors |
| `#52606D` | `#FFFFFF` | **6.46:1** | AA Pass | Helper text & metadata |
| `#52606D` | `#F8FAFC` | **6.17:1** | AA Pass | Muted text on canvas |
| `#B42318` | `#FEF3F2` | **6.05:1** | AA Pass | Error summary box text |
| `#006A4E` | `#E8F3EE` | **5.83:1** | AA Pass | Icon/accent text on light green tint |
| `#067647` | `#ECFDF3` | **5.40:1** | AA Pass | Verified / Approved badges |
| `#7B8794` | `#FFFFFF` | **3.66:1** | AA UI Pass (≥ 3:1) | Input, checkbox, radio borders |
| `#F42A41` | `#FFFFFF` | **4.00:1** | Non-Text Accent Only | Micro civic accent line (never text) |
| `#B8892B` | `#FFFFFF` | **3.16:1** | Decoration Only | Decorative trim/border (never text) |

---

## 3. Typography System (Bangla-First Bilingual)

Bengali script (`বাংলা`) carries horizontal top *matra* strokes and vertical *kar*/*fala* vowel diacritics that render visually denser and slightly smaller than Latin letters at identical pixel sizes. This scale compensates intentionally for crisp Bangla readability on low-end Android screens.

### 3.1 Font Families

| Role | Token | Font Stack | Usage Rule |
|---|---|---|---|
| **UI & Body** | `--font-sans` | `'Noto Sans Bengali', 'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif` | All body prose, navigation, buttons, forms, tables, labels |
| **Formal Serif Headings** | `--font-serif` | `'Noto Serif Bengali', 'Source Serif 4', Georgia, serif` | **Hero `H1` and major page/section titles (`H2`) ONLY** — imparts formal state authority without hurting form scannability |
| **Monospace / Identifiers** | `--font-mono` | `'JetBrains Mono', ui-monospace, 'Cascadia Mono', Consolas, monospace` | 17-digit UBRN/UDRN, Application IDs, 6-digit OTPs, fee totals (`font-variant-numeric: tabular-nums`) |

- **Loading Strategy (Slow Data Friendly):** Load subsets with `display=swap` (Google Fonts `Noto Sans Bengali:400,500,600,700`, `Noto Serif Bengali:600,700`, `Inter:400,500,600,700`, `Source Serif 4:600,700`) and crisp system fallbacks so text is immediately readable on 3G connections.

### 3.2 Type Scale & Line Height

| Scale Step | Token | Mobile (`<768px`) | Desktop (`≥768px`) | Line Height (BN / EN) | Weight | Font Family |
|---|---|---:|---:|---:|---:|---|
| **Hero Title (`H1`)** | `--text-display` | `1.875rem` (30px) | `2.5rem` (40px) | `1.35` / `1.2` | `700` | `--font-serif` |
| **Section Heading (`H2`)** | `--text-h2` | `1.5rem` (24px) | `1.875rem` (30px) | `1.4` / `1.25` | `700` | `--font-serif` |
| **Card / Group (`H3`)** | `--text-h3` | `1.25rem` (20px) | `1.375rem` (22px) | `1.45` / `1.35` | `600` | `--font-sans` |
| **Sub-Heading (`H4`)** | `--text-h4` | `1.0625rem` (17px) | `1.125rem` (18px) | `1.5` / `1.4` | `600` | `--font-sans` |
| **Body (Bangla default)** | `--text-body-bn` | `1.0625rem` (17px) | `1.125rem` (18px) | `1.7` | `400` | `--font-sans` |
| **Body (English)** | `--text-body-en` | `1rem` (16px) | `1rem` (16px) | `1.55` | `400` | `--font-sans` |
| **UI Label / Button** | `--text-ui` | `1rem` (16px) | `1rem` (16px) | `1.45` | `600` | `--font-sans` |
| **Helper / Caption** | `--text-sm` | `0.875rem` (14px) | `0.9375rem` (15px) | `1.6` / `1.5` | `400` | `--font-sans` |

- **Line Length Cap:** Prose paragraphs and legal guidance max out at **`65ch`–`72ch`** for effortless reading.
- **Text-Size Utility Scaling (`html[data-text-scale]`):**
  - `md` (Default): `font-size: 100%` (16px root)
  - `lg`: `font-size: 112.5%` (18px root)
  - `xl`: `font-size: 125%` (20px root)
  - All spacing and typography use `rem` so containers expand cleanly without horizontal overflow.

---

## 4. Layout, 8px Spacing Scale, Radius & Elevation

### 4.1 Responsive 12-Column Grid
- **Max Container Width:** `1280px` (`--container-max: 80rem`)
- **Reading / Form Container Width:** `768px` (`48rem`) for single-column wizard forms + `360px` contextual fee/document sidebar on desktop (`≥ 1024px`)
- **Grid Columns:** `12` columns on desktop (`≥ 1024px`, `24px` gutter), `8` columns on tablet (`768px–1023px`, `20px` gutter), `4` columns on mobile (`< 768px`, `16px` gutter)
- **Container Horizontal Padding:** `16px` mobile · `24px` tablet · `32px` desktop

### 4.2 Strict 8px Spacing Scale

| Token | Value | Primary Usage |
|---|---:|---|
| `--space-1` | `4px` | Micro gap only (icon-to-label nudge, inline badge padding) |
| `--space-2` | `8px` | Tight stack (label → input, compact badge gaps) |
| `--space-3` | `16px` | Standard internal element gap, mobile container gutter |
| `--space-4` | `24px` | Card internal padding, grid gutters, form field vertical gap |
| `--space-5` | `32px` | Section sub-group separation, desktop card padding |
| `--space-6` | `40px` | Form section divider spacing |
| `--space-7` | `48px` | Mobile section vertical rhythm |
| `--space-8` | `64px` | Desktop section vertical rhythm |
| `--space-10` | `80px` | Hero vertical breathing room |

### 4.3 Corner Radius & Elevation Shadows

| Token | Value | Usage |
|---|---|---|
| `--radius-sm` | `8px` | Buttons, inputs, selects, badges, small chips |
| `--radius-md` | `10px` | Callout alerts, dropdown panels, search bars |
| `--radius-lg` | `12px` | Service tiles, form cards, verification result panels, modals |
| `--radius-full` | `9999px` | Status pills, step number circles |
| `--shadow-xs` | `0 1px 2px rgba(16, 42, 67, 0.06)` | Resting cards & inputs |
| `--shadow-sm` | `0 2px 8px rgba(16, 42, 67, 0.07), 0 1px 2px rgba(16, 42, 67, 0.04)` | Interactive service tiles on hover |
| `--shadow-md` | `0 8px 24px rgba(16, 42, 67, 0.10), 0 2px 6px rgba(16, 42, 67, 0.05)` | Mega menu, mobile drawer, confirmation modal |

### 4.4 Touch Targets & Form Control Sizing (WCAG 2.2 SC 2.5.8)
- Minimum interactive target across all viewports: **`44px × 44px`**
- Standard text inputs, selects, and primary CTA buttons: **`48px` height** (`--control-height: 3rem`) with `16px` horizontal padding and `1.5px solid var(--color-border-strong)` borders.

---

## 5. Civic Identity, Pattern, Iconography & Illustration Rules

### 5.1 Official-Style Site Strip & Civic Accent
- Top utility strip (`36px` min height) in `--color-brand-dark` (`#00452F`) with white text (`11.10:1` contrast) and a subtle `3px` `--color-accent-red` (`#F42A41`) vertical accent bar next to the concept indicator.
- Header bottom divider: crisp `1px solid var(--color-border-subtle)` accented with a restrained `3px` bottle-green + gold decorative trim on primary institutional bands.

### 5.2 Placeholder Emblem & Wordmark (Zero Forged Seals)
- **Emblem:** Clean 44×44px original geometric circular SVG placeholder featuring stylized concentric civic rings in `#006A4E`, a small centered `#F42A41` sun disc, and `#B8892B` decorative outer hairline — visually dignified yet unambiguously **not** a reproduction of the official National Emblem or ORG-BDR seal. Tagged with `aria-hidden="true"` beside semantic text + `Concept Prototype` sub-label.
- **Wordmark:**
  - Bangla: **জন্ম ও মৃত্যু নিবন্ধন পোর্টাল (BDRIS)** · Sub-line: `রেজিস্ট্রার জেনারেলের কার্যালয় · স্থানীয় সরকার বিভাগ (কনসেপ্ট)`
  - English: **Birth & Death Registration Portal (BDRIS)** · Sub-line: `Office of the Registrar General · Local Government Division (Concept)`

### 5.3 Subtle Nakshi / Jamdani Geometric Pattern
- An inline SVG repeating diamond-and-petal motif inspired by traditional Bangladeshi **Jamdani / Nakshi Kantha** geometric weaving (`48×48px` tile, `< 600 bytes`, `stroke="#006A4E"` at `opacity="0.04"` on light mode / `opacity="0.07"` on dark green hero accents).
- Applied **exclusively** as a quiet background texture on the Homepage Hero band and the Certificate/Application Print header—never behind dense form fields or tables where it could interfere with visual clarity.

### 5.4 Icons & Custom SVG Illustrations
- **Icons:** `lucide-react` exclusively (`1.75px` stroke width, `20px` standard, `24px` tile icons), always paired with visible text labels or explicit `aria-label`.
- **Illustrations:** Custom minimal geometric line-and-tint SVGs (`#006A4E`, `#E8F3EE`, `#1F2933`, tiny `#B8892B` or `#F42A41` accent) depicting: (1) Birth Certificate & Family Tree, (2) Instant QR/Number Verification, (3) Step-by-Step Tracking, (4) Overseas Mission Service. Every SVG `< 4 KB`, inline, zero external image requests.

---

## 6. Motion & Interaction System

- **Standard Transitions:**
  - `--motion-fast: 150ms cubic-bezier(0.2, 0, 0, 1)` — button hover, border highlight, tab underline, focus states
  - `--motion-base: 200ms cubic-bezier(0.2, 0, 0, 1)` — accordion expand, dropdown open, alert entry
  - `--motion-slow: 250ms cubic-bezier(0.2, 0, 0, 1)` — mega menu, mobile drawer, wizard step transition
- **Reduced Motion Mandate:**
  ```css
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
      scroll-behavior: auto !important;
    }
  }
  ```

---

## 7. Focus Ring & Print Styles

- **Universal Keyboard Focus (`:focus-visible`):**
  ```css
  :focus-visible {
    outline: 3px solid var(--color-focus-ring);
    outline-offset: 2px;
    box-shadow: 0 0 0 5px var(--color-focus-halo);
  }
  ```
  Guarantees crisp visibility across white cards, tinted callouts, and dark green headers (WCAG 2.2 SC 2.4.11 & 2.4.13).
- **Print Stylesheet (`@media print`):** Hides banner, utility bar, navigation, and interactive controls; renders `#000000` ink on `#FFFFFF` paper with `1px solid #333` structured tables and a clear `DEMO APPLICATION — NOT FOR OFFICIAL SUBMISSION` watermark header so citizens and judges can test A4 printing cleanly.

---

## 8. Implementation-Ready CSS Custom Properties (`tokens.css` Reference)

```css
:root {
  /* Brand & Civic Accents */
  --color-brand-primary: #006A4E;
  --color-brand-dark: #00452F;
  --color-brand-tint: #E8F3EE;
  --color-brand-tint-border: #B7DFC9;
  --color-accent-red: #F42A41;       /* tiny graphic accent only */
  --color-accent-gold: #B8892B;      /* decorative rules only — never text */

  /* Neutrals */
  --color-canvas: #F8FAFC;
  --color-surface: #FFFFFF;
  --color-surface-subtle: #F1F5F9;
  --color-border-subtle: #D9E2EC;
  --color-border-strong: #7B8794;
  --color-text-primary: #1F2933;
  --color-text-secondary: #3E4C59;
  --color-text-muted: #52606D;

  /* Semantic */
  --color-error: #B42318;
  --color-error-bg: #FEF3F2;
  --color-error-border: #FECDCA;
  --color-success: #067647;
  --color-success-bg: #ECFDF3;
  --color-warning: #93370D;
  --color-warning-bg: #FFFAEB;
  --color-warning-border: #FEDF89;
  --color-info: #1E40AF;
  --color-info-bg: #EFF6FF;

  /* Focus */
  --color-focus-ring: #00452F;
  --color-focus-halo: #FFBF47;

  /* Typography */
  --font-sans: 'Noto Sans Bengali', 'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif;
  --font-serif: 'Noto Serif Bengali', 'Source Serif 4', Georgia, serif;
  --font-mono: 'JetBrains Mono', ui-monospace, Consolas, monospace;

  /* Layout & Spacing (8px base) */
  --container-max: 80rem;            /* 1280px */
  --space-1: 0.25rem;                /* 4px */
  --space-2: 0.5rem;                 /* 8px */
  --space-3: 1rem;                   /* 16px */
  --space-4: 1.5rem;                 /* 24px */
  --space-5: 2rem;                   /* 32px */
  --space-6: 2.5rem;                 /* 40px */
  --space-7: 3rem;                   /* 48px */
  --space-8: 4rem;                   /* 64px */
  --space-10: 5rem;                  /* 80px */

  /* Radii & Shadows */
  --radius-sm: 0.5rem;               /* 8px */
  --radius-md: 0.625rem;             /* 10px */
  --radius-lg: 0.75rem;              /* 12px */
  --shadow-xs: 0 1px 2px rgba(16, 42, 67, 0.06);
  --shadow-sm: 0 2px 8px rgba(16, 42, 67, 0.07), 0 1px 2px rgba(16, 42, 67, 0.04);
  --shadow-md: 0 8px 24px rgba(16, 42, 67, 0.10), 0 2px 6px rgba(16, 42, 67, 0.05);

  /* Motion */
  --motion-fast: 150ms cubic-bezier(0.2, 0, 0, 1);
  --motion-base: 200ms cubic-bezier(0.2, 0, 0, 1);
  --motion-slow: 250ms cubic-bezier(0.2, 0, 0, 1);
}

[data-contrast="high"] {
  --color-brand-primary: #7CFFB2;
  --color-brand-dark: #0B0F14;
  --color-brand-tint: #172A22;
  --color-brand-tint-border: #7CFFB2;
  --color-canvas: #0B0F14;
  --color-surface: #111827;
  --color-surface-subtle: #1F2937;
  --color-border-subtle: #9CA3AF;
  --color-border-strong: #FFFFFF;
  --color-text-primary: #FFFFFF;
  --color-text-secondary: #F3F4F6;
  --color-text-muted: #E5E7EB;
  --color-error: #FF8A80;
  --color-error-bg: #2B0D0E;
  --color-error-border: #FF8A80;
  --color-success: #7CFFB2;
  --color-success-bg: #0D291C;
  --color-warning: #FFE082;
  --color-warning-bg: #2C2108;
  --color-warning-border: #FFE082;
  --color-info: #93C5FD;
  --color-info-bg: #0F1E3A;
  --color-focus-ring: #FFEB3B;
  --color-focus-halo: #0B0F14;
}

html[data-text-scale="md"] { font-size: 100%; }
html[data-text-scale="lg"] { font-size: 112.5%; }
html[data-text-scale="xl"] { font-size: 125%; }
```
