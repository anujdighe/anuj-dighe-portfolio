// Structured portfolio content, case studies, stack tools, and experience

export const WORK_GROUPS = {
  sociolinq: [
    {
      id: 'hrms-ds',
      index: '01',
      tag: 'Design System',
      org: 'SociolinQ · 2025–2026',
      category: 'product',
      title: 'Building a shared design system for a B2B HRMS',
      desc: 'Audited scattered screens and consolidated type, semantic tokens, buttons, and Storybook documentation into one shared source of truth.',
      metric: '18+ → 6 type steps · 32 tokens',
      image: './assets/proj_hrms.webp',
      imageAlt: 'Studio photograph of a dark laptop displaying the SociolinQ B2B HRMS design system tokens and component grid',
    },
    {
      id: 'payroll',
      index: '02',
      tag: 'Enterprise UX',
      org: 'SociolinQ · 2026',
      category: 'product',
      title: 'Payroll & Shift Management',
      desc: 'Designing clear verification checkpoints, shift rosters, and inline attendance exceptions for an enterprise HR platform.',
      metric: 'Enterprise Web App',
      image: './assets/proj_payroll.webp',
      imageAlt: 'Studio photograph of an ultra-thin display showing an enterprise shift scheduling and payroll timeline dashboard',
    },
  ],
  standalone: [
    {
      id: 'frog-pond',
      index: '06',
      tag: 'Interactive Sim',
      org: 'Creative Coding · 2026',
      category: 'ai',
      title: 'Emerald Frog Pond',
      desc: 'Interactive 2.5D moonlit terrarium with a 16-frame hand-pivoted sprite sheet, draggable lily pads, fly-catching physics, and procedural Web Audio.',
      metric: 'Live Playable · Canvas + Web Audio',
      image: './assets/proj_frog_pond.webp',
      imageAlt: 'Moonlit 2.5D emerald frog perched on a floating lily pad in an interactive canvas pond terrarium',
    },
    {
      id: 'squidly',
      index: '05',
      tag: 'Mobile App',
      org: 'Personal Product · 2024',
      category: 'product',
      title: 'Squidly Expense Tracker',
      desc: 'Calm iOS & Android budgeting built around a 2-tap quick-log flow and plain-language monthly spend pacing.',
      metric: 'iOS & Android · End-to-End',
      image: './assets/proj_squidly.webp',
      imageAlt: 'Studio photograph of two dark smartphones showing the Squidly mobile budgeting and expense tracker app',
    },
    {
      id: 'ai-studio',
      index: '04',
      tag: 'AI Prototyping',
      org: 'Creative Tooling · 2026',
      category: 'ai',
      title: 'ATLIER & InkForge Studio',
      desc: 'Browser-based generative AI workspaces engineered in code with structured studio panels and spatial control.',
      metric: 'Live Coded Prototypes',
      image: './assets/proj_studio.webp',
      imageAlt: 'Studio photograph of a dark-room desktop monitor running the ATLIER and InkForge creative canvas interface',
    },
    {
      id: 'quizify',
      index: '03',
      tag: 'Web App',
      org: 'EdTech · 2024',
      category: 'product',
      title: 'Quizify Interactive Assessment',
      desc: 'Distraction-free timed quizzes with clear progress cues, instant answer feedback, and reviewable score breakdowns.',
      metric: 'Web Platform · Interactive UI',
      image: './assets/proj_quizify.webp',
      imageAlt: 'Studio photograph of a laptop showing the Quizify interactive assessment and score analytics web interface',
    },
  ],
};

export const STACK_TOOLS = [
  { name: 'Figma', slug: 'figma', role: 'Design systems', glow: 'rgba(242, 78, 30, 0.14)' },
  { name: 'Framer', slug: 'framer', role: 'Web & motion', glow: 'rgba(0, 136, 255, 0.14)', invertLight: true },
  { name: 'Paper', slug: 'paper', role: 'paper.design', glow: 'rgba(167, 139, 250, 0.14)' },
  { name: 'OpenCode', slug: 'opencode', role: 'AI coding agent', glow: 'rgba(243, 239, 232, 0.13)', invertDark: true },
  { name: 'ChatGPT', slug: 'openai', role: 'Ideation & flows', glow: 'rgba(16, 163, 127, 0.16)', invertDark: true },
  { name: 'Notion', slug: 'notion', role: 'Design docs', glow: 'rgba(243, 239, 232, 0.12)' },
  { name: 'Claude', slug: 'claude', role: 'Claude Code & MCP', glow: 'rgba(217, 119, 87, 0.15)' },
  { name: 'Gemini', slug: 'gemini', role: 'AI prototyping', glow: 'rgba(138, 180, 248, 0.16)' },
  { name: 'GitHub', slug: 'github', role: 'Code & shipping', glow: 'rgba(243, 239, 232, 0.12)', invertDark: true },
];

export const EXPERIENCE_LIST = [
  { role: 'Product Designer', org: 'SociolinQ Technologies', year: '2025 — 2026' },
  { role: 'Web Design Intern', org: 'Olcademy', year: '2025' },
  { role: 'UX Design Intern', org: 'Ceeras IT Services', year: '2025' },
  { role: 'B.E. Computer Engineering', org: 'Dilkap Research Institute', year: '2022 — 2026' },
];

export const RESUME_CONTENT = {
  kicker: 'Resume · PDF',
  title: 'Anuj Dighe',
  pdfUrl: './assets/Anuj_Dighe_Product_Designer.pdf',
  pdfPageImg: './assets/resume_page_1.webp',
  fileName: 'Anuj_Dighe_Product_Designer.pdf',
};

export const CASE_STUDIES = {
  'frog-pond': {
    kicker: 'Creative Coding · 2026',
    title: 'Emerald Frog Pond — Interactive 2.5D Terrarium',
    lead: 'A single-file 2.5D moonlit pond simulation combining a 16-frame hand-pivoted sprite sheet, draggable lily pads, fly-catching physics, and procedural Web Audio.',
    liveEmbedUrl: './experiments/emerald_frog_pond.html',
    liveHint: 'Click water to drop flies · Drag lily pads · Space to hop · E to catch',
    meta: [
      { label: 'Sprite Sheet', value: '16 frames (4×4 · 256px)' },
      { label: 'Audio', value: 'Procedural Web Audio API' },
      { label: 'Physics', value: 'Draggable pads + parabolic leaps' },
      { label: 'Build', value: 'Single-file HTML5 Canvas' },
    ],
    summary: 'Built as a tactile creative-coding experiment to see how alive a single-file 2.5D micro-world can feel—combining a 16-frame hand-pivoted emerald frog sprite sheet with reactive water ripples, draggable lily pads, and an autonomous state machine.',
    highlights: [
      'Anchored all 16 sprite frames to an exact foot-pivot (128.0, 118.1) so crouch, takeoff push, mid-air leap, and landing tuck flow seamlessly without jitter.',
      'Made every lily pad draggable—yanking a pad mid-jump drops the frog into the pond with splash shock, kick-swim recovery, and water bubbles.',
      'Synthesized the entire night soundscape in pure Web Audio API (distant crickets, two-syllable formant croaks, pad taps, tongue strikes, and underwater bubbles) with zero external audio assets.',
      'Included a built-in 16-frame Sprite Inspector drawer so anyone can inspect individual animation states and pivot geometry live.',
    ],
    link: './experiments/emerald_frog_pond.html',
    linkText: 'Open Fullscreen Terrarium',
  },
        'hrms-ds': {
          editorial: true,
          kicker: 'SociolinQ · 2025–2026',
          title: 'Building a shared design system for a B2B HRMS',
          lead: 'Every screen looked different because no one had written down the rules. I audited the product and wrote them.',
          meta: [
            { label: 'Role', value: 'Product Designer' },
            { label: 'Scope', value: 'UI audit, type scale, color tokens, components, documentation, design-to-code alignment' },
            { label: 'Tools', value: 'Figma, Storybook, Claude Code, Figma MCP' },
            { label: 'Product Status', value: 'Unreleased B2B HRMS' }
          ],
          sections: [
            {
              heading: 'Problem',
              paragraphs: [
                'Several designers had worked on the HRMS across payroll, attendance, shifts and employee profiles, each for a short period, and there was no shared design system. Similar elements used different typography, colors, spacing and corner radii, so no two screens felt alike. Developers built from whatever values each design gave them, which made consistency hard to maintain.'
              ]
            },
            {
              heading: 'My approach',
              paragraphs: [
                'I started by auditing the existing screens and the codebase. I consolidated recurring patterns into shared foundations, usage-based color tokens and standardized component rules, and documented them in Figma with supporting guidance for designers and developers.'
              ]
            },
            {
              heading: 'One scale instead of scattered sizes',
              paragraphs: [
                'I collected the font sizes used across the screens and mapped where the hierarchy broke down. I used a Major Third ratio (1.25) as a starting point, then chose practical whole-number sizes and moved each existing size to its nearest step. I kept type separate from the 4px spacing grid, so every font size didn’t have to be forced onto the grid.'
              ],
              image: './assets/cs_sociolinq_type.webp',
              imageAlt: 'SociolinQ HRMS typography scale consolidation from 18+ scattered sizes to 6 steps'
            },
            {
              heading: 'Colors named by meaning',
              paragraphs: [
                'I audited the colors in the codebase, looking at how often each was used and what it was for. Where similar colors served the same role, I consolidated the duplicates and kept the distinctions that carried meaning. The result is foundational colors and semantic tokens for actions, surfaces, borders, text and component states, so a color is chosen by its role.'
              ],
              image: './assets/cs_sociolinq_colors.webp',
              imageAlt: 'SociolinQ HRMS semantic color token consolidation from 49 colors to 32 tokens'
            },
            {
              heading: 'Buttons that follow one rule',
              paragraphs: [
                'Buttons had different padding and corner radii across screens. I standardized the recurring properties, including spacing and sizing on a 4px grid, and documented how to apply them. Designers and developers now share one reference instead of interpreting each screen on their own.'
              ],
              image: './assets/cs_sociolinq_buttons.webp',
              imageAlt: 'SociolinQ HRMS standardized button sizing, padding, and corner radius rules'
            },
            {
              heading: 'A system that lives in code too',
              paragraphs: [
                'I built the Figma design library and documented the rules behind it. I used Claude Code and Figma MCP to support the audit and keep the library aligned with an internal Storybook reference, so components can be inspected in the codebase as well as in Figma.'
              ],
              image: './assets/cs_sociolinq_code.webp',
              imageAlt: 'SociolinQ HRMS Storybook and Figma design library alignment'
            },
            {
              heading: 'What changed',
              paragraphs: [
                'New screens were built from shared tokens and components instead of one-off values, and developers worked from documented rules instead of reading values off each design. Handoff became cleaner as a result. The designer who may take over after me can continue to work from the system.',
                'The audit consolidated 18+ font sizes into 6 steps, and 49 text, status, background and stroke colors into 32 semantic tokens, and standardized the components.',
                'The product has not launched, so wider adoption, usability and business impact were not measured, and screens built before the system still carry legacy inconsistencies. But the system outlived the designer who built it — the next designer kept working from it, which is the outcome I care about most.'
              ]
            }
          ],
          nextCase: {
            id: 'payroll',
            title: 'Payroll for an enterprise HR platform',
            subtitle: 'Designing the interface for a system where one wrong number is a legal problem'
          },
          linkText: 'View Original on Framer',
          linkHref: 'https://anujdighe.framer.website/sociolinq_design_system_casestudy'
        },
        'payroll': {
          kicker: 'SociolinQ Technologies · 2026',
          title: 'Payroll & Shift Management',
          cover: './assets/proj_payroll.webp',
          stats: [
            { label: 'Role', value: 'Product Designer' },
            { label: 'Platform', value: 'Enterprise Web App' },
            { label: 'Focus', value: 'Dense Data & Exceptions' }
          ],
          problem: 'HR admins had to cross-check shift rosters, overtime exceptions, and pending onboarding documents across disconnected tables before running monthly payroll—leading to missed exceptions and tedious manual checks.',
          decisions: [
            'Surfaced attendance and shift anomalies inline with clear status markers and tabular numeric alignment so reviewers scan exceptions in seconds.',
            'Broke multi-step payroll finalization into verifiable checkpoints with explicit draft vs. verified states.',
            'Kept dense enterprise tables calm by relying on 1px hairlines and clear typographic hierarchy instead of heavy nested cards.'
          ],
          outcome: 'Streamlined end-of-month payroll verification and unified shift configuration with the new HRMS component library.',
          linkText: 'Discuss This Project',
          linkHref: 'mailto:anuj.d.dighe@gmail.com?subject=Payroll%20%26%20Shift%20UX%20Case%20Study'
        },
        'squidly': {
          kicker: 'Product Case Study · 2024',
          title: 'Squidly Expense Tracker',
          cover: './assets/proj_squidly.webp',
          stats: [
            { label: 'Role', value: 'UI/UX Designer' },
            { label: 'Platform', value: 'iOS & Android' },
            { label: 'Deliverable', value: 'End-to-End Case Study' }
          ],
          problem: 'Most personal finance apps overwhelm students and early-career earners with complex accounting categories, causing users to abandon expense logging within the first week.',
          decisions: [
            'Designed a 2-tap quick-log flow with smart category defaults so logging a coffee or transit fare takes under 4 seconds.',
            'Paired a calm monthly spend chart with plain-language budget pacing instead of intimidating spreadsheets.',
            'Crafted full light and dark mode palettes with verified contrast on numeric readouts.'
          ],
          outcome: 'Delivered a complete end-to-end mobile design system and interactive Figma prototype covering onboarding, daily logging, and analytics.',
          linkText: 'Open Figma Case Study',
          linkHref: 'https://www.figma.com/design/HCZJBJCgYDjp2loBT69Ext/Case-study-expense-tracker?node-id=527-12295'
        },
        'ai-studio': {
          kicker: 'AI Prototyping · 2026',
          title: 'ATLIER & InkForge Studio',
          cover: './assets/proj_studio.webp',
          stats: [
            { label: 'Role', value: 'Designer & Prototyper' },
            { label: 'Stack', value: 'HTML/CSS, JS, AI APIs' },
            { label: 'Focus', value: 'Creative Tooling UX' }
          ],
          problem: 'Browser-based generative AI tools often expose raw prompt textareas with zero spatial control, making multi-step creative work unpredictable and frustrating.',
          decisions: [
            'Designed structured dark-room studio workspaces with clear panel sequencing, preset management, and visual hierarchy that keeps the artwork central.',
            'Built live interactive prototypes directly in code to test motion timing, layout density, and keyboard ergonomics.',
            'Kept controls progressive—simple defaults up front with power-user parameters tucked cleanly into drawers.'
          ],
          outcome: 'Demonstrates end-to-end ability to design and ship working AI product interfaces beyond static Figma frames.',
          linkText: 'Explore GitHub',
          linkHref: 'https://github.com/plunkerrao21'
        },
        'quizify': {
          kicker: 'Ceeras IT Services · 2025',
          title: 'Quizify Interactive Assessment',
          cover: './assets/proj_quizify.webp',
          stats: [
            { label: 'Role', value: 'UX Design Intern' },
            { label: 'Duration', value: '6 Months (Feb–Jun 2025)' },
            { label: 'Focus', value: 'Flows & Prototypes' }
          ],
          problem: 'Learners taking timed online assessments faced cluttered question screens, unclear progress indicators, and jarring transitions between questions and review states.',
          decisions: [
            'Simplified the active test screen to one focused prompt, clear tabular countdown timer, and unmistakable selected states.',
            'Conducted quick usability reviews on prototype flows to catch ambiguous navigation before engineering handoff.',
            'Designed responsive layouts that hold up cleanly on narrow mobile viewports without cramped tap targets.'
          ],
          outcome: 'Shipped high-fidelity interactive prototypes for client review during a 6-month UX internship at Ceeras IT Services.',
          linkText: 'Open Figma Prototype',
          linkHref: 'https://www.figma.com/design/Og3hfsUcIZBQTmeHcPp1Ty/Quiz_Prototype?node-id=0-1&p=f&t=Ku0xLuwBKztX8sQJ-0'
        }
      };
