# Design System & Rulebook (`DESIGN.md`)

**Project:** Anuj D. Dighe — Portfolio (`portfolio/`)  
**Architecture:** Pure React 18 + Vite 6 + Hand-Written CSS Tokens (`tokens.css`) + Framer Motion (`<MotionConfig reducedMotion="user">`) + Procedural Web Audio (`audioEngine.js`)  
**Scope:** Covers the entire application — global foundations, atomic controls, Home tab sections, Experiments tab & fullscreen viewer, About tab & interactive portrait, Case Study & Resume slide-over sheet shell, sound matrix, motion physics, and safe extensibility.

> **Philosophy: Guardrails for Craft, Freedom for Content**  
> Foundations, navigation chrome, tactile buttons, architectural rail lines, sound routing, and responsive shells are **locked invariants** so new work never introduces visual drift. Inside `.cs-stream` case-study articles and `experiments/`, visual storytelling and bespoke interactive mockups are **creative-freedom zones** (specific legacy figure cards/mockups are intentionally excluded from rigid styling locks here because case study internals evolve per project).

---

## 1. Hard Non-Negotiable Invariants

1. **Zero Tailwind CSS.** Never introduce utility classes (`px-*`, `mt-*`, `flex`, etc.) or Tailwind preflight. All styling uses semantic class names bound to `src/styles/tokens.css`.
2. **Stylelint Gate (`npm run lint:css`):** Enforced by `portfolio/.stylelintrc.json`:
   - `color-no-hex: true` outside `src/styles/tokens.css`. Components must reference CSS variables (`var(--ink)`, `var(--nd-btn-primary-bg)`, etc.).
   - `font-size` and `z-index` literals are forbidden outside `tokens.css` (must use `var(--text-*)` / `inherit` and `var(--z-*)`).
3. **Plain Hex/RGBA on Canvas-Read Tokens:** `--bg`, `--ink`, `--accent`, and `--nd-btn-*` remain plain hex or `rgba(...)` (never `oklch()` or `color-mix()`) so JS canvas engines reading `getComputedStyle` parse cleanly. Derived surface blends may use `color-mix(in srgb, ...)`.
4. **Zero CSS Gradients on Tactile Controls:** Buttons get depth solely from multi-layer `inset` highlight/shadow + outer bevel drop shadows (`--nd-btn-shadow` / `--nd-btn-primary-shadow`), never `linear-gradient(...)`.
5. **Default Theme is `dark`:** `useTheme.js` defaults strictly to `dark` unless `localStorage.anuj_theme === 'light'`. Do not auto-switch on OS `prefers-color-scheme: light`.
6. **WCAG 2.1 AA Across Both Themes:** Text contrast `>= 4.5:1`; interactive focus rings and meaningful UI borders `>= 3.0:1` against `--bg` and `--bg-subtle` in both `dark` and `html[data-theme="light"]`.
7. **Minimal Editorial Indexing:** Never prefix section titles (`Selected Work`, `Experience`, `Stack`, `Experiments`, `About`) or `.project-kicker` labels with numeric index prefixes (`01`, `02`, `03`).
8. **Desktop Reset on Reload:** `main.jsx` & `App.jsx` enforce `history.scrollRestoration = 'manual'` and snap scroll to `(0, 0)` on boot unless the URL hash matches a valid deep link (`#about`, `#experiments`, `#resume`, `#work/<id>`, `#experiments/<id>`).
9. **Component Reuse -> Extend -> Create Gate:** Never invent a brand-new component or CSS class from scratch until you have checked whether an existing component/class already exists, or whether an existing primitive can be stretched cleanly via props or modifiers.

---

## 2. Single Source of Truth Tokens (`src/styles/tokens.css`)

**Editing Rule:** To tweak brand hue, type scale, radii, spacing, or dark/light polarity site-wide, **edit `tokens.css` only**—never override colors locally in `sections.css`, `footer.css`, or component CSS.

### 2.1 Media Query Breakpoints (Documented Constants)
CSS variables cannot live inside `@media (...)`. Use only these exact breakpoints:
- `@media (max-width: 480px)` — Compact phones
- `@media (max-width: 720px)` — Phones & portrait tablets
- `@media (max-width: 1024px)` — Wide tablet / case study sheet collapse threshold

### 2.2 Spacing, Typography, Radii & Motion Primitives

```css
:root {
  /* Spacing Scale (4px base) */
  --space-1: 4px;   --space-2: 8px;   --space-3: 12px;  --space-4: 16px;
  --space-5: 20px;  --space-6: 24px;  --space-7: 32px;  --space-8: 40px;
  --space-9: 48px;  --space-10: 64px; --space-11: 80px; --space-12: 96px;

  /* Fonts */
  --font-display: 'Bricolage Grotesque', 'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif;
  --font-sans: 'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif;
  --font-mono: 'IBM Plex Mono', ui-monospace, monospace;
  --font-code: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace;

  /* Snapped Type Scale */
  --text-root: 15px; --text-2xs: 10px; --text-xs: 11px; --text-sm: 12px;
  --text-md: 13px;   --text-base: 14px; --text-lg: 16px; --text-xl: 18px;
  --text-2xl: 22px;  --text-3xl: 28px;  --text-4xl: 36px;

  --text-display-hero: clamp(2.85rem, 6vw, 4.4rem);
  --text-display-cs: clamp(34px, 4.1vw, 52px);
  --text-display-exp: clamp(28px, 4vw, 42px);
  --text-display-card: clamp(21px, 2.2vw, 26px);
  --text-display-lead: clamp(21px, 2.5vw, 26px);
  --text-display-wordmark: clamp(6.4rem, 20.5vw, 18.5rem);
  --text-display-wordmark-sm: clamp(5.2rem, 24vw, 10rem);

  /* Architectural Grid & Radii */
  --rail-w: 960px;
  --nav-h: 58px;
  --radius-none: 0;
  --radius-xs: 4px;
  --radius-sm: 6px;
  --radius: var(--radius-sm);
  --radius-base: 8px;
  --radius-md: 10px;
  --radius-lg: 14px;
  --radius-card: 22px;
  --radius-drawer: 20px 0 0 20px;
  --radius-pill: 999px;
  --radius-round: 50%;

  /* Motion Curves & Durations */
  --ease: cubic-bezier(0.22, 1, 0.36, 1);
  --ease-out: var(--ease);
  --ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);
  --ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);
  --ease-celestial: cubic-bezier(0.42, 0, 0.22, 1);
  --dur-press: 140ms;
  --dur-fast: 180ms;
  --dur-base: 240ms;
  --dur-sheet: 360ms;
}
```

### 2.3 Z-Index Layer Hierarchy
Always reference semantic z-index tokens so overlays cleanly eclipse floating cursors:
- `--z-base: 0`, `--z-1..9: 1..9`, `--z-overlay: 10`, `--z-star: 12`, `--z-badge: 16`
- Experiments Canvas: `--z-canvas: 20`, `--z-canvas-readout: 30`, `--z-canvas-hint: 34`, `--z-canvas-tools: 36`
- Page Chrome: `--z-rail: 40`, `--z-rail-star: 45`, `--z-nav: 50`, `--z-grain: 60`, `--z-progress: 80`
- Overlays & Cursors: `--z-cursor: 140` < `--z-sheet: 150` < `--z-fullscreen: 160` < `--z-sheet-scrim: 190` < `--z-sheet-goo: 195` < `--z-sheet-panel: 200` < `--z-sheet-arrow: 203` < `--z-sheet-edge: 205` < `--z-modal: 220` < `--z-sheets-modal: 230` < `--z-loader: 1200`

### 2.4 Theme Polarities (Dark Default vs Light)

| Semantic Token | Dark (`:root`) | Light (`html[data-theme="light"]`) | Role |
| :--- | :--- | :--- | :--- |
| `--bg` | `#07090e` | `#f6f4ef` | Canvas ground |
| `--bg-elev` | `#0c0f17` | `#fbfaf6` | Elevated panels & sheets |
| `--bg-subtle` | `#121622` | `#edeae2` | Subtle tiles & stages |
| `--ink` | `#f3efe8` | `#14171d` | Primary headings & text |
| `--ink-secondary` | `#a2a6b2` | `#4a4f5a` | Body copy & descriptions |
| `--ink-muted` | `#828898` | `#5a5f6c` | Monospace kickers, years, captions |
| `--line` | `rgba(243, 239, 232, 0.135)` | `rgba(20, 23, 29, 0.125)` | Structural rails & hairlines |
| `--line-strong` | `rgba(243, 239, 232, 0.24)` | `rgba(20, 23, 29, 0.24)` | Active UI borders |
| `--surface-hover` | `rgba(243, 239, 232, 0.028)` | `rgba(20, 23, 29, 0.025)` | Subtle surface tint |
| `--accent` | `#dfb074` | `#7e521d` | Focus rings, highlights, active cues |
| `--nd-btn-bg` / `-ink` | `#27272a` / `#f4f4f6` | `#fafafb` / `#18181b` | Secondary / Glass tactile buttons |
| `--nd-btn-primary-bg` / `-ink` | `#f4f4f6` / `#111114` | `#18181b` / `#ffffff` | Primary CTA inverted polarity |

**Sheet & Portrait Component Scopes:**
- **`.cs-layer`:** `--cs-bg-subtle` is `#131722` (dark) / `#ebe8e0` (light); `--cs-line-strong` is `rgba(243,239,232,0.16)` (dark) / `rgba(20,23,29,0.16)` (light); `--cs-pill-bg` is `rgba(243,239,232,0.06)` (dark) / `rgba(20,23,29,0.055)` (light); `--cs-pill-ink` is `#b8bcc6` (dark) / `var(--ink-secondary)` (light).
- **`.about-portrait-root`:** `--ap-specular` is `rgba(255,255,255,0.07)` (dark) / `rgba(255,255,255,0.92)` (light).

---

## 3. Smallest Atoms & Ambient Primitives

- **`.lucide` Icons:** `width: 14px; height: 14px; stroke-width: 1.75; stroke-linecap: round; stroke-linejoin: round; flex-shrink: 0`. Exceptions: `.icon-btn .lucide` is `15×15`, `.meta-loc .lucide` is `12×12` (`stroke-width: 1.8`), `.exp-chevron` chevron is `19×19` (`strokeWidth: 2.2`), `FloatingCursor` arrow is `12×12` (`strokeWidth: 1.85`).
- **`.scroll-progress`:** Fixed `1.5px` top hairline (`--z-progress`), scaled via `transform: scaleX(...)` from left (`opacity: 0.72`; hidden when `activeView === 'experiments'`).
- **`.ambient-aura` & `.film-grain`:** Fixed pointer-none background aura gradients (`--z-base`) and SVG `fractalNoise` overlay (`opacity: 0.032`, `mix-blend-mode: overlay`, `--z-grain`).
- **`.tabular-nums` Rule (`craft.css`):** `.exp-year`, `.exp-section-meta`, `.exp-coord-readout`, `.exp-zoom-label`, `.hero-top-meta` always use `font-variant-numeric: tabular-nums`.
- **`.SignatureMark` (`src/components/ui/SignatureMark.jsx`):**
  - Renders 8 vector brush strokes in `viewBox="0 0 1000 440"` (`fill: none; stroke: currentColor; stroke-linecap: round; stroke-linejoin: round`).
  - Sequential stroke draw-on runs over **`WRITE_MS = 2300`** (`0.14 * easeInOutQuad + 0.86 * linear`).
  - Navbar (`playOn="mount"`): draws `400ms` after mount; Footer (`playOn="inView"`): draws when `IntersectionObserver` hits `0.25`. Both replay on hover (`replayOnHover`), and footer click scrolls smoothly to top + replays. Respects `prefers-reduced-motion` by immediately rendering at full progress `1`.
- **`.copy-icon-slot` & `.copy-label-slot` (`HeroMeadow`, `CopyEmailButton`):**
  - Never use a floating `.toast` popup (`.toast { display: none !important; }`).
  - Icon (`14×14`) cross-morphs default icon out (`opacity: 0; scale(0.5); blur(2px)`) and `--accent` checkmark in (`cubic-bezier(0.34, 1.56, 0.64, 1)`, `240ms`).
  - Label (`display: inline-grid; overflow: hidden`) slides `.lbl-default` up `-8px` and `.lbl-copied` (`color: var(--accent)`) up from `+8px` over `200ms–240ms` for **`1850ms`** (`useClipboard`).
- **`FigmaLoader` (`src/components/ui/FigmaLoader.jsx`):**
  - Fullscreen onboarding canvas (`--z-loader: 1200`) that keeps living hero & footer meadow engines dormant (`loaderDone === false`) until its pixel-disintegration completes. Skipped immediately on valid deep links (`#about`, `#experiments`, `#resume`, `#work/<id>`, `#experiments/<id>`) or `prefers-reduced-motion`. Its top-right `.ld__publish` CTA uses exact `--nd-btn-primary-*` tokens with a `--status-live` (`6px`) glowing dot.

---

## 4. Complete Button System

### Shared Button Laws
- **Focus Ring (`:focus-visible`):** `outline: 2px solid var(--accent); outline-offset: 3px;` (never match `--nd-btn-primary-ink`, or dark outline disappears on dark backgrounds). Portrait mini controls use `1.5px solid var(--ink); outline-offset: 2px`.
- **Press Compression (`:active`):** `transform: scale(0.97)` paired with `--nd-btn-*-shadow-active`.
- **Icon Placement:**
  - **Trailing** (after text) for directional/external movement: `Work ↓`, `Open ↗`, `Next →`, `View ↗`.
  - **Leading** (before text) for utility or back actions: `[Icon] Resume`, `[Icon] Email`, `[Copy] Copy`, `← Back to Work`.
- **One Primary Per Dock:** Only **one** `.btn-primary` per `.hero-actions` or action bar; siblings use `.btn-glass` or `.btn-outline`.

### Button Variant Matrix

| Variant | Size & Radius | Surface Token | States & Behavior | Where Used |
| :--- | :--- | :--- | :--- | :--- |
| **`.btn-primary`** | `h: 36px; px: 16px; r: --nd-btn-radius (8px)` | `--nd-btn-primary-bg` / `--nd-btn-primary-ink` / `--nd-btn-primary-shadow` | Hover: `--nd-btn-primary-bg-hover` + `translateY(-0.5px)`; Active: `scale(0.97)` + `--nd-btn-primary-shadow-active`; Disabled: `opacity: 0.45`; Mobile (`<=480px`): `flex: 1 1 100%` | Hero CTA (`Work ↓`) |
| **`.btn-glass`** | `h: 36px; px: 15px; r: --nd-btn-radius (8px)` | Solid zinc `--nd-btn-bg` (NOT translucent alpha — only outer `.hero-actions` tray is frosted `blur(12px)`) | Hover: `--nd-btn-bg-hover` + `translateY(-0.5px)`; Active: `scale(0.97)` + `--nd-btn-shadow-active`; Mobile (`<=480px`): `flex: 1 1 calc(50% - 4px)` | Hero secondary actions (`Resume`, `Email`) |
| **`.btn-outline`** | `h: 35px; px: 14px; r: --nd-btn-radius (8px)` | `--nd-btn-bg` / `--nd-btn-border` / `--nd-btn-shadow` | Same bevel hover/press (`120ms ease-out`); `.ext-link:hover svg` shifts `translate(1.5px, -1.5px)` in `160ms` | Footer actions (`Email` always stays full text, never icon-only) |
| **`.social-icon-btn`** | `35×35px; p: 0` (modifier on `.btn-outline`) | `--nd-btn-bg` | Centers a `16×16px` (`15×15px` X) themed `<img>` SVG (`opacity: 0.88`, hover `opacity: 1; scale(1.08)`) | Footer LinkedIn, GitHub (dark/light), Instagram, X |
| **`.nav-resume-btn`** | `h: 30px; px: 12px` (`9px` at `<=480px`) | `--nd-btn-bg` | Explicitly suppresses `::after` nav underline; `scale(0.97)` active press | Sticky top navbar right cluster |
| **`.icon-btn`** | `30×30px; r: --radius-sm (6px)` | `--nd-btn-bg` | Seated inside `.nav-center` (`gap: 6px; padding: 3px`); `[aria-pressed="true"]` turns icon `--accent` | Navbar Sound & Theme toggles |
| **`.ap-mood-btn` & `.ap-icon-btn`** | `.ap-mood-btn`: `h: 31px; px: 12px`; `.ap-icon-btn`: `31×31px` | Rest: `--bg-subtle` + `--ap-specular`; `.is-selected`: flips to `--nd-btn-primary-*` | Hover: `--surface-hover`, `--line-strong`; Active: `scale(0.97)` / `0.95`; Focus: `1.5px solid var(--ink)` | `AboutPortrait` mood selector & shuffle/replay controls |
| **`.cs-action-btn`** | `h: 34px; px: 13px; r: --radius-base` | `--cs-bg-subtle`, `1px solid var(--cs-line-strong)` | Hover shifts border to `--cs-accent` | Case Study / Resume sheet actions |
| **`.cs-logo-back`** | `h: 30px; r: 8px` | Transparent at rest; `--cs-bg-subtle` + `--cs-line-strong` on hover/focus | Logo (`28×28`) cross-fades to left arrow & expands `[Back] [Esc]` chip (`max-width: 0 -> 96px`) | Desktop Case Study sidebar top |
| **`.cs-mobile-esc`** | `34×34px; r: 50%` | `--cs-bg-subtle`, `1px solid var(--cs-line-strong)` | Circular `<X size={16} />` icon button; NEVER a text `"Esc"` pill | Mobile Case Study header (`<=1024px`) |
| **`.exp-full-back`** | `px: 7px 14px 7px 11px; r: 999px` | `color-mix(--bg-elev 72%, transparent)` + `blur(16px)` | Fixed `top: calc(var(--nav-h) + 18px); left: 20px`; hover `--accent` border; active `scale(0.96)` | `ExperimentFullscreen` back pill |
| **`.exp-tool-mini`** | `28×28px; r: 999px` | Transparent inside `.exp-canvas-tools` pill (`blur(12px)`) | Subtle `--ink` 7% hover tint | Experiments infinite canvas zoom/recenter |

---

## 5. Badges, Pills & Callout Notes

- **`.project-kicker`:** Monospace uppercase metadata strictly formatted as `Company · Year` or `Personal Project · Year` (`--text-xs`, `0.06em` tracking, `--ink-muted`). No index numbers, no `"Mobile App · iOS & Android"` clutter.
- **`.cs-pill`:** Soft inline metadata pill inside `.cs-meta-top` (`4px 9px`, `--radius-sm`, `--cs-pill-bg`, `--cs-pill-ink`, `--text-sm`, weight `450`, `white-space: nowrap`).
- **`.cs-spec-chip`:** Technical spec tag (`4px 10px`, `--cs-pill-bg`, `1px solid var(--cs-line)`, `<strong>Label</strong> Value`).
- **`.cs-nda-note`:** Full-width confidentiality disclaimer banner (`12px 14px`, `--radius-md`, `--cs-bg-subtle`, `1px solid var(--cs-line)`), with top-aligned `15×15px` `<Lock />` icon in `--cs-accent`. Required on all confidential client work (e.g., SociolinQ Design System & Payroll).

---

## 6. Layout Frame & Global Navigation

### 6.1 Architectural Rail Grid & Reactive Corner Stars
- `.rails-overlay` draws a fixed `max-width: var(--rail-w)` (`960px`) border frame over the page (`--z-rail`).
- Every section wraps content inside `<section class="grid-band"><div class="grid-cell">...</div></section>`.
- `.grid-cell::before` (left) and `.grid-cell::after` (right) render `11×11px` 4-point registration stars over bottom corners (`bottom: -6px`, `left/right: -6px`, `--z-rail-star`).
- **Proximity Spin (`useGridStarProximity.js`):** Within `R = 150px` on desktop pointer move, stars rotate smoothly (`--star-l-rot: 0..45deg`, `--star-r-rot: 0..-45deg`), scale `1 -> 1.42`, and boost drop-shadow via `.star-l-hot` / `.star-r-hot`.
- **Section Headers:** `.section-bar` (`24px 28px`, no bottom border) vs `.exp-section-head` (`28px 32px`, `border-bottom: 1px solid var(--line)`). Display heading `.section-heading` is `36px` (`--text-4xl`), weight `400`.
- **Flush Sub-Pages:** Top-level pages directly below the sticky navbar (`#aboutPage`) must use `padding-top: 0` so vertical `--rail-w` rails join the navbar bottom hairline with zero gap.

### 6.2 Sticky Top Navigation (`header.nav-band`)
- Sticky `top: 0`, `height: var(--nav-h)` (`58px`), frosted background (`color-mix(in srgb, var(--bg) 78%, transparent)` + `blur(18px) saturate(130%)`), `border-bottom: 1px solid var(--line)`.
- 3-column `.nav-inner`: `grid-template-columns: 1fr auto 1fr; padding: 0 26px` (`auto 1fr auto; padding: 0 12px` at `<=480px`).
- **Left:** `.brand` signature SVG only (`32px` height, transitions to `--accent` on hover/focus). Never place text beside it.
- **Center:** `nav.nav-links` (`Work`, `Experiments`, `About`; no filter pills). Hover/active draws a `1.5px` `--accent` pill underline at `bottom: -4px` expanding from `transform-origin: center` in `240ms var(--ease)`.
- **Right:** `.nav-actions` = `.nav-resume-btn` (`30px`) + `.nav-center` housing (`Sound` + `Theme` `.icon-btn`s).

---

## 7. Home View Sections

### 7.1 Hero Meadow (`HeroMeadow.jsx`)
- **`.hero-frame`:** `height: clamp(560px, 76vh, 680px)` (`min-height: 82svh` <= 720px), stacked parallax day/night meadow backgrounds (`inset: -18px`), solar/lunar bodies, terminator & atmosphere canvases, top/floor scrims, and two grass canvas depths bracketing **Kuro** the meadow cat.
- **`.hero-top-meta`:** `MUMBAI, IN` (`MapPin` 12px) + live `IST` clock (`tabular-nums`).
- **`.hero-center`:** Uppercase monospace `.hero-role`, `var(--font-display)` `.hero-title` (`clamp(2.85rem, 6vw, 4.4rem)`), `.hero-sub` (`max-width: 470px`), and `.hero-actions` frosted glass dock (`Work ↓`, `Resume`, `Email`).
- **Kuro Bubble Edge Clamping (`.kuro-bubble` & `meadowEngine.js`):**
  - Positioning uses `transform: translateX(calc(-50% + var(--bubble-shift-x, 0px)))`.
  - Whenever Kuro speaks or spins dizzy near left/right rails, JS measures `offsetWidth` and clamps center inside `[12px + halfW, heroW - 12px - halfW]` so speech text is **never clipped** by `.hero-frame`'s `overflow: hidden`.

### 7.2 Selected Work (`SelectedWork.jsx`, `DitherCanvas.jsx`, `FloatingCursor.jsx`)
- **Card (`.project-card`):** Full-bleed inside `960px` `.grid-cell`, separated by `1px solid var(--line)` (`last-child` borderless). Radial mouse spotlight (`520px`, `--card-spotlight`) tracks `--mx` / `--my`.
- **Stage (`.dither-stage`):** **MUST keep `border-radius: 0`** and `border: none; border-bottom: 1px solid var(--line);` (`aspect-ratio: 16/10; min-height: 420px`). Optional `DitherCanvas` uses `8×8` Bayer ordered dithering on `pixelSize: 3`.
- **Single Shot Parity (Desktop & Mobile):** Render the exact same single product shot (`padding: 6.5% 8%` desktop; `padding: 5% 6%` at `<=720px`) inside `.project-shot` — never swap to a stripped-down mobile card layout. `is-demo` frames embed `demo-frame` (`pointer-events: none` click-through). **Never** put `color-scheme: only light` on `.demo-frame` or on a demo's `:root, html, body` / `<meta name="color-scheme">` — a mismatch against the dark parent forces browsers to paint an opaque dark backing box hiding `DitherCanvas`. Instead, sync each demo's `document.documentElement.style.colorScheme` to the parent `data-theme` (`'dark'` vs `'only light'`) and apply `color-scheme: only light;` only on the inner mockup card (`.sb-window`, `.pr-window`, `.iphone-screen`, `.qm-window`).
- **Meta (`.project-meta`):** `padding: 28px 28px 48px` desktop (`20px 16px 34px` <=720px) for clean breathing room below the stage. Contains only `.project-kicker` (`Org · Year`), `.project-title` (`22px` / `18px` <=720px, weight `600`), and concise 1-line `.project-desc`.
- **Floating Work Cursor (`.work-cursor`):**
  - Desktop fine-pointer only (`@media (hover: hover) and (any-pointer: fine)`; hidden on coarse/touch & whenever `.cs-layer[data-open="true"]` or `.exp-full-layer[data-open="true"]` is open).
  - Mirrors `.btn-primary` (`height: 30px; padding: 0 11px`), shows `"View"` + `<ArrowUpRight strokeWidth={1.85} />` (`12×12`).
  - `useWorkCursor.js` positions directly on pointer (`translate3d(cx, cy, 0) translate(-50%, -50%) scale(...)`), scaling `0.84` hidden, `1.0` visible, `0.92` on pointerdown.

### 7.3 Tools & Stack Marquee (`TechStack.jsx`)
- Header uses `SectionHeader` (`title="Stack"`, no index number, `.stack-sub` live readout showing active tool note on hover/touch and turning `--ink` via `.is-active`).
- `.stack-marquee-frame` (`176px` desktop / `148px` mobile <=720px) renders an endless horizontal strip of 3D tilt-shaded icons textured with a **4×4 Bayer ordered dither** (`canvas`), pausing/slowing smoothly around hovered icon + showing `.stack-tool-tooltip` + triggering `playStackTick(idx)`.

### 7.4 Experience Accordion (`ExperienceSection.jsx`, `AccordionItem.jsx`)
- **Zero Hover Effect Lock:** `.exp-item:hover`, `.exp-trigger:hover`, and `.exp-row:hover` **must stay `background: transparent !important`** and never nudge the chevron when hovered closed.
- `.exp-row.is-open` rotates `<ChevronRight size={19} strokeWidth={2.2} />` `90deg` (`340ms var(--ease)`) and expands `.exp-details` via `grid-template-rows: 0fr -> 1fr` (`380ms var(--ease)`).
- `.exp-details-inner` performs a **blur-rise** (`opacity: 0->1`, `filter: blur(4px)->0`, `translateY(6px)->0`), simplified to opacity-only under `prefers-reduced-motion`.
- `.exp-bullets li` renders `4×4px` round `--accent` (`opacity: 0.75`) bullets. First item defaults open (`useState(0)`).

### 7.5 Footer (`Footer.jsx`, `footer.css`)
- **Upper Rail (`.footer-rail`):** Bounded `960px` cell with 4 explicit `.grid-node` SVG corner stars (`tl`, `tr`, `bl`, `br`), `.footer-inner` (`46px 28px 24px`), `SignatureMark` (`58px` height), tagline, `.footer-actions` (`CopyEmailButton` full text + 4 square `35×35px` `.social-icon-btn` links using theme-switched SVGs for LinkedIn, GitHub, Instagram, X), and monospace `.footer-meta` (`© 2026 Anuj D. Dighe · Mumbai, IN`).
- **Living Meadow Stage (`.meadow-stage`):** Full-bleed interactive meadow (`clamp(320px, 44vw, 490px)` desktop / `clamp(250px, 54vw, 360px)` <=720px) with top blend veil, subtle inner `960px` rails, interactive orbiting Sun/Moon toggle buttons (`scale(1.12)` hover), giant display wordmark (`Anuj` with Moon/Sun replacing the `j` dot anchor), cursor-reactive botanical tufts, and firefly particles.

---

## 8. Experiments & About Views

### 8.1 Experiments Tab (`ExperimentsPage.jsx`, `ExperimentFullscreen.jsx`)
- **Viewport Split (`720px`):**
  - **Desktop (`> 720px`):** Fixed infinite canvas `.exp-canvas-page` anchored **below sticky navbar** (`top: calc(var(--nav-h) + 1px)`, `--z-canvas: 20`). Supports pointer drag with inertia + pinch/wheel zoom (`0.55x`–`1.65x`), fixed coordinate readout (`.exp-coord-readout`), fading `.exp-pan-hint`, and floating pill `.exp-canvas-tools` (`−`, `%`, `+`, recenter). Thumbnails are rendered onto `<canvas>` clipped inside organic feathered squircle cushion shapes (`createBlobMask`), scaling `1.045` on hover.
  - **Mobile (`<= 720px`):** Bypasses the canvas completely in favor of `.exp-mobile-page` native vertical scroll list (`.exp-mobile-card` inside `grid-band`/`grid-cell`, `16/10` sharp thumbnail with bottom hairline, kicker + `Open ↗`, display title, description).
- **Fullscreen Detail Layer (`ExperimentFullscreen.jsx`):**
  - Fixed below the navbar (`top: calc(var(--nav-h) + 1px)`) with **hard screen edges** (no internal vignette/edge blurs) so the navbar hairline border stays visible above it.
  - Fixed top-left `.exp-full-back` pill (`← Back`) + `Escape` key closes immediately. Syncs `postMessage({ type: 'portfolio-theme', theme })` and audio unlock to live HTML5 iframe demos (`emerald_frog_pond.html`, `botanical_tree_studio.html`).

### 8.2 About Tab (`AboutPage.jsx`, `AboutPortrait.tsx`, `portrait.css`)
- **Flush Alignment:** `.about-page` uses `padding-top: 0` right under sticky navbar. Header cell (`28px 32px`) displays `<h1>About</h1>` and `← Back to Work` (`.about-back-link`).
- **`AboutPortrait`:** Interactive dot-matrix portrait canvas (`--ap-stage`, `clamp(500px, 66vh, 620px)` desktop / `460px` <=720px). Uses `IntersectionObserver` (`threshold: 0.01`) to pause draw loops offscreen and `MutationObserver` to track theme switches cleanly. Controls band below renders `PRIMARY_MOOD_IDS` `.ap-mood-btn` buttons + `Show more` toggle revealing `.ap-row-collapse` (`grid-template-rows: 0fr -> 1fr`) secondary moods + vertical `.ap-divider` + two `31×31px` `.ap-icon-btn` (`Shuffle`, `Replay`).
- **Bio & Facts:** Centered lead (`max-width: 34ch`), prose (`max-width: 65ch`, body line height `1.76`, `font-weight: 300` with `500` `strong`), `.about-aside-line` link to Experiments, and a 3-column hairline `.about-meta-strip` (Education, Certificate, Location — stacking single-column at `<=720px`) followed by shared `Footer`.

---

## 9. Case Study & Resume Sheet Shell (`CaseStudySheet.jsx`, `caseStudySheet.css`)

**Sacred Shell vs Creative Freedom:** Never break the fixed slide-over frame, scrim, sidebar anatomy, mobile header stacking, NDA callout, lightbox, Resume viewer toolbar, or bottom prev/next pager. Everything **inside** `.cs-section` (bespoke diagrams, mockups, product figures) is customizable per project.

- **Dismissal Edge & Liquid Goo:** On desktop (`>900px` fine pointer), hovering the left `44px` `.cs-dismiss-edge` nudges `.cs-sheet` `translate: 10px 0` and detaches an SVG `#csBackGoo` orb (`feGaussianBlur 8.5` + alpha matrix `26 -11`) carrying a crisp back arrow (`--z-sheet-arrow`).
- **Drawer Frame (`.cs-sheet`):** `top: 0; right: 0; bottom: 0; left: 44px; border-radius: var(--radius-drawer) (20px 0 0 20px)`, `border-left: 1px solid var(--cs-line-strong)`, `background: var(--cs-bg-elev)`. Slides in/out (`x: '104%' <-> 0`) over `360ms` `[0.32, 0.72, 0, 1]`. Desktop grid: `248px minmax(0, 1fr)` with **zero vertical border/crease** between sidebar and `.cs-main`.
- **Sticky Left Sidebar (`.cs-sidebar`):** Top `.cs-brand` (`.cs-logo-back` + `.cs-company` + `.cs-tagline`), center scroll-tracked `.cs-nav` TOC (`scrollToSection` + `J`/`K` keyboard shortcuts), bottom `.cs-sidebar-foot` domain link.
- **Mobile Sheet Collapse (`<= 1024px`):**
  - `.cs-sheet` goes fullscreen (`left: 0; border-radius: 0; grid-template-columns: 1fr; grid-template-rows: auto 1fr`). Hides `.cs-nav`, `.cs-sidebar-foot`, `.cs-dismiss-edge`, and goo layers.
  - `.cs-sidebar` becomes a horizontal top bar: enlarged `38×38px` logo left + stacked `.cs-company` / `.cs-tagline` copy + `.cs-mobile-esc` `34×34px` circular `×` close button on the right (preventing any overlap with titles).
- **Editorial Stream (`.cs-stream`):** Centered `max-width: 840px` (`gap: 56px` desktop / `44px` mobile), left-aligned copy (`max-width: 580px`). Includes `.cs-hero-header` (`.cs-page-title`, `.cs-meta-top` groups with `.cs-pill` tags, optional `.cs-nda-note`), section blocks (`.cs-media-full` zoomed on click into `.cs-lightbox` `--z-modal`, `aspect-ratio`/fluid embeds), `.cs-copy` typography, and bottom `.cs-pager`.
- **Minimal Prev / Next Pager (`.cs-pager` & `.cs-next-card`):** Shown at bottom of every case study (`.is-single` on first item without `prevCase`). Copy is always left-aligned; `20px` directional arrow sits on the right (`opacity: 0` at rest -> `opacity: 1` and glides outward `±2px` on hover/focus).
- **Resume Mode (`activeId === 'resume'`):** Displays `<h1>Resume</h1>`, `.cs-resume-actions` toolbar (`Download PDF` + `Open in new tab ↗` via `.cs-action-btn`), and zoomable full-page `.cs-media-full` sheet.

---

## 10. WebAudio Sound Engine (`useUiSounds.js` & `audioEngine.js`)

**Global Sound Rule:** `useUiSounds()` attaches document-level hover (`pointerover`, desktop fine pointer only, `32ms` throttle, skips `:disabled`/`[aria-disabled="true"]`) and click (`click`) listeners automatically. Any element playing a richer/domain sound **MUST carry `data-ui-sound="custom"`** so it never double-fires `playTapClick()`. Every sound checks `soundEnabled` before playing.

| Control / Trigger | Opt-out Flag | Audio Function | Synthesis Recipe / Notes |
| :--- | :--- | :--- | :--- |
| Any interactive hover (`pointerover`, desktop) | *Automatic (skips disabled)* | `playHoverTick()` | ~12ms white-noise bandpass micro-tick (`2600Hz ±120Hz` detune, `Q: 2.2`, `gain: 0.07`, `32ms` cooldown) |
| Default buttons, links, accordions (`<a>`, `<button>`, `.exp-trigger`) | None | `playTapClick()` | `baoTapBase(1)`: LP noise (`1500Hz`, `22ms`, `gain: 0.295`) + sine pitch drop (`196Hz→120Hz`, `70ms`) |
| Selected Work cards & Experiments items | `data-ui-sound="custom"` | `playTileOpen(variant)` | `playSelectChime`: `baoTapBase(0.85)` + **`BAO_PENTA` `[392, 440, 523.25, 587.33, 698.46]` Hz** (`G4..F5` by `(index - 1) % 5`), `dur: 0.13s`, `cutoff: 2200` |
| Prev / Next `.cs-next-card` pager | `data-ui-sound="custom"` | `playTileOpen(2)` / `playTileOpen(4)` | `523.25Hz` (Previous) / `698.46Hz` (Next) |
| Resume nav/hero CTA + Sheet open/close | `data-ui-sound="custom"` | `playTileOpen()` + `playSheetSlide(open)` | Open: bandpass pink noise sweeping `480Hz → 1120Hz` (`140ms`); Close: `960Hz → 380Hz` |
| Escape / Backdrop / Lightbox dismiss | `data-ui-sound="custom"` | `playEscKeySound()` + `playSheetSlide(false)` | Mechanical triangle tap (`520Hz → 190Hz` in `55ms`, `gain: 0.07`) |
| Copy Email button (`Hero` & `Footer`) | `data-ui-sound="custom"` | `playCopyChime()` | Dual sine bell (`659.25Hz` E5 then `987.77Hz` B5 staggered `+55ms`, `220ms` decay) |
| Nav Sound Toggle (`#soundToggle`) | `data-ui-sound="custom"` | Unmute: `playMeow(1.0)` | Formant-filtered sawtooth meow (`490→760→430Hz` over `0.42s`) + Kuro `"meow"` / `"quiet mode"` |
| Nav / Footer Theme Toggle (`#themeToggle`, Moon/Sun) | `data-ui-sound="custom"` | `playSunriseSound()` / `playNightfallSound()` | Light: C4+G4 warm fifth swell + morning harp arpeggio; Dark: B3+F#4 twilight pad + E6→B5→F#5 star bells |
| Tech Stack icon hover (`TechStack.jsx`) | Inside canvas | `playStackTick(idx)` | Pitch-stepped triangle woody tick across `[460, 515, 570, 630, 690, 750, 815, 880, 950]` Hz |
| About Portrait moods & buttons (`AboutPortrait.tsx`) | `data-ui-sound="custom"` on root | `playPortraitClick(idx)` / `playPortraitBurst()` | `[560, 620, 680, 740, ...]` triangle + harmonic tick (`1` replay, `3` show-more, `5` random); stage click triggers `playPortraitBurst()` |

---

## 11. Motion & Viewport Physics (`theme/motion.js`, `craft.css`)

- **Standard Curves:** CSS `--ease: cubic-bezier(0.22, 1, 0.36, 1)` (`--dur-press: 140ms`, `--dur-fast: 180ms`, `--dur-base: 240ms`, `--dur-sheet: 360ms`); Framer Motion `EASE.out = [0.23, 1, 0.32, 1]`, `EASE.drawer = [0.32, 0.72, 0, 1]`, `DURATION.reveal = 0.44`.
- **Scroll Reveals:** `REVEAL_VARIANTS` (`y: 12 -> 0`, `opacity: 0 -> 1`) using `VIEWPORT_ONCE = { once: true, amount: 0.14 }`.
- **Global Theme Sweep (`useTheme.js`):** Uses `document.startViewTransition` circular radial clip expansion originating from `(window.innerWidth, window.innerHeight)` over **`1850ms`**, syncing hero & footer celestial animations cleanly. Skipped under `prefers-reduced-motion: reduce`.
- **Reduced Motion Contract:** Wrap app in `<MotionConfig reducedMotion="user">`; strip spatial travel (`filter`, `transform`, view transitions, ambient pulses) while retaining opacity feedback.

---

## 12. Component Decision Gate, Quality Benchmarks & How to Extend

### 12.1 Before Creating Any New Component (Strict 3-Step Gate)
Whenever adding a UI element, card, control, callout, or section:
1. **Check Existing Inventory First:** Search `src/components/ui/`, `src/components/sections/`, `sections.css`, `caseStudySheet.css`, and `tokens.css` before writing anything new. Reuse direct matches first (`SectionHeader`, `AccordionItem`, `CopyEmailButton`, `SignatureMark`, `FloatingCursor`, `DitherCanvas`, `.btn-primary`, `.btn-glass`, `.btn-outline`, `.cs-pill`, `.cs-spec-chip`, `.cs-nda-note`, `.cs-next-card`, `.cs-action-btn`).
2. **Stretch / Compose an Existing Primitive Next:** If no exact component matches, extend a close sibling via props, slots (e.g., `SectionHeader`'s `rightSlot`), or scoped CSS modifiers (like `.btn-outline.social-icon-btn` or `.cs-media-full.has-phone-stage`) built strictly on existing semantic tokens (`--bg-*`, `--nd-btn-*`, `--line`, `--ease`).
3. **Create From Scratch Only as Last Resort:** Only author a net-new component when neither reuse nor extending fits cleanly without hacks. Every new component MUST source all colors/radii/type/z-index from `tokens.css`, follow `:focus-visible` (`2px solid var(--accent)`), `scale(0.97)` press physics, `useUiSounds()` / `data-ui-sound="custom"` audio rules, WCAG 2.1 AA in Dark + Light, and get added to `DESIGN.md`.

### 12.2 Quality Reference Benchmarks (Our Production Gold Standard)
New cards, interactive widgets, figures, and tabs must match the craft bar set by these production benchmarks (treat them as reference standards for polish and restraint, while exercising creative freedom on content and custom visuals):

- **Project Showcase Cards (`hrms-ds` — SociolinQ Design System Card):**  
  Reference: `SelectedWork.jsx`, `DitherCanvas.jsx`, `public/demos/hrms.html`.  
  **Why it sets the bar:** Sharp `0px` Bayer-8 dither backdrop spanning edge-to-edge between the `960px` rails; crisp, focused interactive product artifact (`--ss-shadow-hero` depth, smooth cursor-glide choreography `--ease-travel` / `--ease-arrive`, disciplined hierarchy, zero fake collage clutter); ultra-minimal metadata below (`SociolinQ · 2025–2026`, concise title, 1-line outcome copy, `48px` bottom breathing room); same single shot across desktop and mobile (`<=720px`).
- **Tactile Controls & Feedback (`HeroMeadow.jsx` & `CopyEmailButton.jsx`):**  
  Reference: `.hero-actions`, `.btn-primary`, `.btn-glass`, `.copy-icon-slot` + `.copy-label-slot`.  
  **Why it sets the bar:** Multi-layer inset + outer drop shadows (`--nd-btn-*`) without CSS gradients, clear primary polarity against solid-zinc secondary controls inside a frosted tray, blur-spring inline copy confirmation instead of disruptive toast banners, and paired `playCopyChime()` audio.
- **Editorial Case Study Flow & Figures (`CaseStudySheet.jsx` & `PayrollFigure.jsx`):**  
  Reference: `.cs-sheet`, `.cs-sidebar`, `.cs-stream`, `.cs-pager`, `PayrollFigure.jsx`.  
  **Why it sets the bar:** Seamless SVG goo back orb, borderless sticky `248px` sidebar, `580px` editorial reading measure, NDA callout clarity, lightweight "Before / After" structural diagrams illustrating actual UX state decisions (not heavyweight screenshots), click-to-zoom `.cs-lightbox`, and quiet minimal `.cs-pager` hover-arrow navigation.
- **Canvas Craft, Sound & Motion (`TechStack.jsx`, `AboutPortrait.tsx`, `ExperimentsPage.jsx`, `emerald_frog_pond.html`, & Hero/Footer Meadows):**  
  **Why it sets the bar:** Theme-reactive visuals wired to `tokens.css`, tactile Web Audio micro-feedback (`playStackTick`, `BAO_PENTA` tile notes, `playPortraitClick`) that never double-fires (`data-ui-sound="custom"`), offscreen `IntersectionObserver` pausing so mobile stays fast, smart edge-clamping (`.kuro-bubble`, `--star-l-scale` proximity), organic desktop infinite canvas swapping cleanly to a crisp mobile vertical list (`<=720px`), and full `prefers-reduced-motion` support.

### 12.3 Adding a New Project Case Study
1. **Card Entry (`portfolio/src/data/portfolioData.js` -> `WORK_ITEMS`):**
   - Add `{ id, index, org: 'Company · 2026', category: 'product', title, desc, image, imageAlt, dither: true }` (or `demo`). Match the `hrms-ds` SociolinQ Design System quality bar.
   - Keep `org` strictly `'Company · Year'` or `'Personal Project · Year'` and `desc` concise (1 line). Do not add extra tags or numbers to the card UI.
   - Any new `public/demos/*.html` demo **must** sync `document.documentElement.style.colorScheme` to the parent `data-theme` (`'dark'` in dark mode, `'only light'` in light mode) so the `<iframe>` remains transparent over `DitherCanvas`, apply `color-scheme: only light;` only on the inner mockup card container (preventing Auto Dark Mode inversion inside the card), and bump `DEMO_VERSION` when modifying existing demo files.
2. **Dither Backdrop (`portfolio/src/components/ui/DitherCanvas.jsx`):**
   - Add a hex pastel/ink pair `[id]: { bg, fg, sx, sy, cx, cy }` to `DITHER_CONFIG` (or leave omitted to fall back to `.dither-stage.is-plain` gracefully).
3. **Case Study Data (`portfolioData.js` -> `CASE_STUDIES[id]`):**
   - Provide `editorial: true`, `company`, `tagline`, `displayTitle`, `metaPills`, optional `ndaNote` (required if client work is under NDA), and `sections[]`.
   - **Previous / Next Pager:** Case studies automatically link sequentially using `WORK_ITEMS` order inside `CaseStudySheet.jsx`—verify `prevCase` / `nextCase` navigation after adding!
   - **Creative Freedom:** Inside `sections[]`, add prose, bullets, `specChips`, zoomable `image` shots, video, `liveEmbedUrl`, or custom interactive React figures freely—keep them wrapped cleanly inside `.cs-section` / `.cs-media-full` so zoom lightbox and mobile stacking stay intact.

### Adding a New Experiment
1. Add `{ id, tag, org, year, title, desc, image, imageAlt, launchLabel, x, y, w, h }` to `EXPERIMENTS_ITEMS` in `portfolioData.js` at non-overlapping `(x, y)` desktop canvas coordinates.
2. Add matching `CASE_STUDIES[id]` metadata (with `liveEmbedUrl` for interactive embeds in `./experiments/*.html` listening for `portfolio-theme` messages, or standard sections for fullscreen articles). Mobile (`<= 720px`) renders it automatically in `.exp-mobile-list`.

### Mandatory Verification Before Commit
Run inside `portfolio/`:
```bash
npm run lint:css
npm run build
```
Then visually verify: Dark + Light modes, `1280×800` desktop + `390×844` mobile, Sticky Nav alignment on Work/Experiments/About tabs, `.dither-stage` `0px` sharp corners, Kuro speech clamping, Case Study sheet mobile `×` header & bottom Pager, and WebAudio no-double-fire (`data-ui-sound="custom"`).
