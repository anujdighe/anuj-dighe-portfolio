# Anuj D. Dighe — Portfolio (React + Vite)

Scalable, token-driven React + Vite portfolio engineered with Emil Kowalski's motion and UI craft principles.

## Architecture

```
src/
├── theme/
│   └── motion.js            # Custom ease-out / drawer curves, fast UI durations, springs
├── styles/
│   ├── tokens.css           # Semantic dark/light palette, typography, radii, z-index scale
│   ├── sections.css         # Section & canvas playground layout styles
│   ├── craft.css            # Tactile press states, tabular-nums, pointer/reduced-motion guards
│   └── index.css            # Clean stylesheet manifest
├── hooks/
│   ├── useTheme.js          # Theme state + circular View Transitions sunrise/nightfall sweep
│   ├── useSound.js          # Web Audio micro-sounds toggle
│   ├── useClipboard.js      # Copy-to-clipboard with fallback & timed morph reset
│   ├── useScrollProgress.js # Top reading progress hairline
│   ├── useGridStarProximity.js # Proximity-reactive 4-point grid stars
│   └── useWorkCursor.js     # Overlay-aware floating View cursor (never stuck over fullscreen/iframes)
├── components/
│   ├── ui/                  # Reusable primitives (SectionHeader, CopyEmailButton, AccordionItem, FloatingCursor, PortraitFrame)
│   ├── layout/              # Navbar, Footer
│   └── sections/            # HeroMeadow, SelectedWork, TechStack, ExperienceSection, AboutPage, ThousandSunnyPlayground, CaseStudySheet, ExperimentFullscreen
├── data/                    # Domain-split data modules (portfolioData, experienceData, crewData)
└── engines/                 # Imperative canvas & Web Audio engines (meadowEngine, audioEngine)
```

## Quick Start

```bash
npm install
npm run dev
npm run build
```
