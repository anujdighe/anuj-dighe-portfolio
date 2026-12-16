---
description: Mandatory Design System, Audio, Motion & Stylelint constitution for the Anuj D. Dighe portfolio workspace.
---

# Portfolio Agent Rules

Before creating or editing **any** UI component, stylesheet, case study, experiment, or animation inside `portfolio/`, read [portfolio/DESIGN.md](portfolio/DESIGN.md) as the complete specification.

> **Balance Guardrail:** Keep all foundations, rail grids, navigation chrome, tactile button bevels, sound routing, and shell layouts 100% compliant with these invariants. Inside `.cs-stream` case-study articles and new `experiments/`, exercise full creative freedom with custom figures, mockups, and interactive storytelling without copying old placeholder mockups.

## 0. Reuse Gate & Quality Benchmarks (Read First Before Adding Components)
1. **Reuse -> Extend -> Create Gate:** Before authoring any new UI component or stylesheet rule: (a) check `portfolio/src/components/` & `sections.css`/`caseStudySheet.css` to reuse an existing match (`SectionHeader`, `AccordionItem`, `CopyEmailButton`, `.btn-*`, `.cs-pill`, `.cs-spec-chip`, `.cs-nda-note`, `.cs-next-card`); (b) if none matches identically, stretch an existing primitive cleanly via props or scoped modifiers on `tokens.css` variables; (c) build from scratch only as a last resort while honoring all token, focus, press, sound, and WCAG rules, then document it in `portfolio/DESIGN.md`.
2. **Quality Reference Benchmarks:** Hold new work to our flagship production craft bars (detailed in `portfolio/DESIGN.md` §12.2):
   - **Cards (`hrms-ds` — SociolinQ Design System Card):** Crisp `0px` `.dither-stage` + high-clarity single product demo (`public/demos/hrms.html`) + minimal `Org · Year` / title / 1-line copy + generous `48px` bottom breathing room.
   - **Controls (`HeroMeadow` `.hero-actions` + `CopyEmailButton`):** Gradient-free inset/drop bevels, 1 primary per dock, inline blur-spring copy morph + `playCopyChime()`.
   - **Editorial Figures (`PayrollFigure.jsx` + `CaseStudySheet`):** Clean state-driven Before/After diagrams, borderless sticky `248px` TOC sidebar, and minimal `.cs-pager`.
   - **Living Craft (`TechStack` 3D+dither marquee, `AboutPortrait`, `emerald_frog_pond.html`, Hero/Footer meadows):** Theme-synced canvases, non-overlapping WebAudio (`data-ui-sound="custom"`), offscreen pausing, mobile native fallbacks, and reduced-motion safety.

## 1. CSS & Token Invariants (Enforced by Stylelint)
- **Zero Tailwind:** Never add Tailwind classes (`px-*`, `mt-*`, `flex`, etc.) or utility frameworks.
- **No Raw Literals Outside `tokens.css`:** Never write raw hex colors, raw numeric `z-index` values, or raw `font-size` literals inside component/section stylesheets (`color-no-hex`, token `z-index` / `font-size` rules enforced by `portfolio/.stylelintrc.json`).
- **Plain Hex/RGBA Canvas Tokens:** Keep `--bg`, `--ink`, `--accent`, and `--nd-btn-*` as plain hex/rgba in `tokens.css` (no `oklch()` / `color-mix()` there) so canvas engines can parse `getComputedStyle`.
- **Change Sources of Truth Safely:** Adjust palette, type, radii, shadows, or spacing **only** in `portfolio/src/styles/tokens.css`, keeping Dark (`:root`) and Light (`html[data-theme="light"]`) WCAG 2.1 AA contrast intact (`>= 4.5:1` text, `>= 3.0:1` UI borders/focus rings). Default theme is strictly `dark`.

## 2. Tactile Buttons & Navigation Locks
- **No Gradients on Buttons:** Tactile depth comes strictly from `--nd-btn-shadow` / `--nd-btn-primary-shadow` inset+drop shadows.
- **Universal Interaction Rules:**
  - `:focus-visible`: Always `outline: 2px solid var(--accent); outline-offset: 3px;` (portrait mini controls use `1.5px solid var(--ink); outline-offset: 2px`).
  - `:active`: Compress `transform: scale(0.97)` with `--nd-btn-*-shadow-active`.
  - Icons: `14px` Lucide (`stroke-width: 1.75`). **Trailing** arrow for direction (`Work ↓`, `Open ↗`); **leading** icon for utility/back (`[Icon] Resume`, `[Icon] Email`, `← Back`).
  - **One Primary Per Dock:** Max one `.btn-primary` in `.hero-actions` or any action cluster; siblings must use `.btn-glass` or `.btn-outline`. Note `.btn-glass` itself uses solid zinc `--nd-btn-bg` (only the outer `.hero-actions` tray is frosted glass).
- **Navbar (`header.nav-band`):**
  - Left: `.brand` SVG `SignatureMark` only (`32px`, draws over `2300ms` on mount/hover) — no text label next to it.
  - Center: `Work`, `Experiments`, `About` only (no filter pills; `1.5px` `--accent` underline at `bottom: -4px` scaling from `center` over `240ms`).
  - Right: `.nav-resume-btn` (`30px`, no underline) + `.nav-center` housing with two `30×30px` `.icon-btn` controls.
- **Footer Actions:** Email stays full text (`CopyEmailButton` with `.copy-icon-slot` + `.copy-label-slot` morph, `.toast` stays disabled). LinkedIn, GitHub (dark/light), Instagram, and X stay `35×35px` icon-only `.social-icon-btn` controls.

## 3. Architectural Grid & Page Layout Locks
- **960px Rail Frame & Corner Stars:** Wrap bands in `.grid-band > .grid-cell` with `11×11px` 4-point corner stars rotating/glowing within `150px` pointer proximity (`useGridStarProximity`).
- **Flush Sub-Pages:** Top-level routes under sticky nav (`#aboutPage`) start at `padding-top: 0` so vertical rails connect seamlessly with the nav hairline.
- **No Section Numbers:** Never place `01`, `02`, `03` before section headings or card kickers. `.project-kicker` shows strictly `Company · Year` or `Personal Project · Year`.
- **Selected Work Card (`.project-card`):**
  - `.dither-stage` always has `border-radius: 0` and only a `border-bottom: 1px solid var(--line)`.
  - Render the exact same single product shot on mobile (`<= 720px`) and desktop — never swap to a stripped mobile card layout.
  - Keep `.project-meta` bottom padding spacious (`48px` desktop, `34px` mobile).
  - `.work-cursor` (`"View"` + `12px` `ArrowUpRight`, pointer-centered) only runs on desktop fine pointers and hides automatically (`--z-cursor` < `--z-sheet`) whenever any sheet, fullscreen view, or modal opens.
- **Experience Accordion (`.exp-row`):** Keep zero hover background (`background: transparent !important`) and rotate `19px` `ChevronRight` `90deg` with blur-rise bullets (`prefers-reduced-motion` strips blur/translate).

## 4. Tab, Sheet, Sound & Motion Locks
- **Experiments Tab:** Desktop (`> 720px`) renders `.exp-canvas-page` below sticky nav with organic blob masks and floating zoom pill; mobile (`<= 720px`) renders `.exp-mobile-page` native vertical list. `ExperimentFullscreen` starts at `top: calc(var(--nav-h) + 1px)` with hard edges (no edge blurs) and `.exp-full-back` pill + `Escape` dismiss.
- **Case Study Sheet (`CaseStudySheet.jsx`):**
  - Desktop uses `44px` `.cs-dismiss-edge` + SVG metaball goo back orb, `248px` sticky sidebar (zero center divider), and centered `840px` stream.
  - Mobile (`<= 1024px`) stacks `.cs-brand-copy` beside the `38×38px` logo and uses the top-right `34×34px` circular `×` `.cs-mobile-esc` button (never an `"Esc"` text badge).
  - Include `.cs-nda-note` on NDA client case studies, keep `.cs-lightbox` click-to-zoom working on `.cs-media-full`, and preserve bottom minimal hover-arrow `.cs-pager` (`Previous` / `Next`) across all projects.
- **Audio & Motion Routing:** `useUiSounds()` owns global `playHoverTick()` (`32ms` throttle, desktop fine pointer) and `playTapClick()`. Any button/card with a dedicated sound (`playTileOpen` using `BAO_PENTA`, `playCopyChime`, `playPortraitClick`, `playMeow`, `playSunriseSound`, `playNightfallSound`, etc.) **must set `data-ui-sound="custom"`** to avoid double-firing. Hero speech bubbles (`.kuro-bubble`) must remain viewport-clamped via `--bubble-shift-x`.

## 5. Required Verification Before Finishing Any UI Task
From `portfolio/`:
1. `npm run lint:css` — must pass cleanly with zero hex / font-size / z-index violations.
2. `npm run build` — must succeed with zero build errors.
3. Visually verify Dark & Light themes plus desktop (`1280×800`) and mobile (`390×844`) layouts for any edited view.
