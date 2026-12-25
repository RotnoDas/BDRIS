# BDRIS Homepage Redesign — 10-Phase Progress Tracker

> **Target:** Competition-winning, citizen-centric Bangladesh BDRIS Homepage (`/`) redesign.  
> **Desktop Height Target (`1440px`):** `~3,500–4,200px` (Baseline: `6,195px` BN / `6,532px` EN).  
> **Preserved / Locked:** Approved Header (`OfficialStrip`, `UtilityBar`, `SiteHeader`), Hero Banner (`home-landing.tsx` Section 1 + `hero-civic-illustration.webp` + Jamdani emerald canvas), and all 38 non-homepage routes.

---

## Baseline Reference (Phase 01 Snapshot)

| Viewport & Language | Baseline Height | Horizontal Overflow | Initial `axe` | Post-Scroll `axe` | Baseline Screenshot |
| --- | ---: | ---: | ---: | ---: | --- |
| Desktop `1440px` (`bn`) | `6,195px` | `0px` | `0` | `1` (scrub opacity) | [01-desktop-1440-bn-before.png](./screenshots/homepage-before/01-desktop-1440-bn-before.png) |
| Desktop `1440px` (`en`) | `6,532px` | `0px` | `0` | `1` (scrub opacity) | [02-desktop-1440-en-before.png](./screenshots/homepage-before/02-desktop-1440-en-before.png) |
| Tablet `768px` (`bn`) | `7,973px` | `0px` | — | — | — |
| Mobile `390px` (`bn`) | `9,575px` | `0px` | `0` | `1` (scrub opacity) | [03-mobile-390-bn-before.png](./screenshots/homepage-before/03-mobile-390-bn-before.png) |
| Mobile `390px` (`en`) | `9,882px` | `0px` | `0` | `1` (scrub opacity) | [04-mobile-390-en-before.png](./screenshots/homepage-before/04-mobile-390-en-before.png) |

---

## 10-Phase Implementation Roadmap

| Phase | Title | Status | Scope & Key Deliverables | Target Height Budget (`1440px` `bn`) |
| :---: | --- | :---: | --- | ---: |
| **01** | **Audit and foundation** | **Completed (Awaiting Review)** | Local & live (`bdris-murex.vercel.app`) audit, section height/repetition/axe measurements, 4 full-page before-screenshots, `HOMEPAGE_AUDIT.md`, `HOMEPAGE_DESIGN_SYSTEM.md`, `HOMEPAGE_PROGRESS.md`. Zero application code modified. | Baseline `6,195px` documented |
| **02** | **Quick citizen services** | Pending | Redesign the 6-tile Quick Citizen Services section with uniform, competition-grade card proportions, consistent icon/badge grammar, crisp `30–32px` heading scale, clean 2-col mobile / 3×2 desktop rhythm, and clear non-redundant descriptions. | `~360px` (down from `460px`) |
| **03** | **Smart service assistant** | Pending | Build a high-impact interactive **Smart Service Assistant** tile band (promoting & upgrading the buried document/fee finder using `eligibility-data.ts` rules): pick service/age/location → instant personalized checkable document list, sample fee badge (labelled demo), processing guidance, and direct Apply CTA. | `~380px` (removes buried `FeeDocumentFinder` from Support) |
| **04** | **Intelligent search** | Pending | Upgrade homepage & global intelligent search experience (preserving approved Hero banner visual layout): add Bangla/English/Banglish synonym matching (`jonmo`, `mrittu`, `sonod`, `shongshodhon`, `fee`, `track`), instant Application ID (`BDR-`/`APP-`) + 17-digit UBRN/UDRN detection in Hero search, keyboard navigation polish, and instant intent routing. | `0px` added (in-place UX boost) |
| **05** | **Verification and tracking** | Pending | Upgrade `QuickVerifyWidget` into a unified, sleek **Certificate Verification & Application Tracking Hub** with smooth tabs (`Certificate Verify` \| `Application Track`), 17-digit UBRN/UDRN check (`...1` demo rule), inline Application ID status tracker (`...1` Ready, `...2` Review, `...3` Fee, other Not Found) with compact inline timeline, demo autofill chips, and clear demo labels. | `~390px` (down from `438px`, adds full Tracking!) |
| **06** | **All services directory** | Pending | Replace the bloated `829px` box-inside-box 4×4 All Services wall with a sleek, un-nested **Tabbed Service Tile Directory** (`Birth`, `Death`, `Certificates`, `Management`) + direct "View Full Directory" link; removes duplicate mega-menu clutter and cuts `~430px` desktop height. | `~390px` (down from `829px`) |
| **07** | **Illustrated application process** | Pending | Redesign **How It Works** on a soft mint civic surface (`#EAF5F0`/55) with refined horizontal connected step cards, clean single step badges (removing redundant `১ ধাপ ১`), custom-sized civic SVG illustrations without oversized empty boxes, and fix the mobile fast-scroll invisible-card reveal bug. | `~330px` (down from `506px`) |
| **08** | **Notices and statistics cleanup** | Pending | Combine `Important Notices` (`607px`) and `National Registration Statistics` (`611px`) into one cohesive **12-column Notices & Sample Statistics** editorial band (Left 7 cols: clean scannable notices with concise filter pills; Right 5 cols: 2×2 sample KPI tiles + compact age-bracket bar, clearly labelled as illustrative demo data). | `~440px` (down from `1,218px` combined!) |
| **09** | **FAQ, citizen support and footer** | Pending | Redesign **FAQ & Citizen Support** into a balanced, equal-height 12-column section (Left 7 cols: 5 sharp FAQs; Right 5 cols: deduplicated guides + concise Helpline `333` card), remove the `112px` dead gap between Support and Footer, and refine Footer vertical rhythm without altering non-homepage pages. | `~460px` Support + `~440px` Footer (down from `1,901px` combined!) |
| **10** | **Responsive refinement and final QA** | Pending | Full viewport sweep (`320px`, `360px`, `390px`, `768px`, `1024px`, `1280px`, `1440px`, `1536px`) in Bangla & English, fix mid-scrub contrast edge case (`0` axe violations in every scroll/theme state), verify `~3,500–4,200px` desktop height target, run Lighthouse on production build, capture after-screenshots, and complete final before/after QA comparison. | Target **`~3,850–4,150px`** total (`1440px` `bn`) |

---

## Standing Rules Verified Every Phase

- [x] Homepage-only scope; zero unintended regressions to the other 38 routes
- [x] Approved Header, Hero Banner, Jamdani pattern, and transparent WebP hero illustration preserved intact
- [x] Bangla-first bilingual (`bn` default, `en` complete parity, zero hard-coded UI strings)
- [x] WCAG 2.2 AA (`0` axe violations across light & high-contrast themes)
- [x] Fictitious demo data only, visibly labelled as concept/demo; zero live government API calls
- [x] `npm run typecheck`, `npm run lint`, and `npm run build` clean before marking any implementation phase complete
