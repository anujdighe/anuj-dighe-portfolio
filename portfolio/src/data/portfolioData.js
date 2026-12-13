// Structured portfolio content, case studies, stack tools, and experience

// Bump when a demo file in /public/demos changes so browsers don't reuse a
// cached copy of the previous prototype at the same URL.
export const DEMO_VERSION = '2';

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
      dither: true,
      demo: 'hrms',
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
      dither: true,
      demo: 'payroll',
    },
  ],
  standalone: [
    {
      id: 'frog-pond',
      index: '07',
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
      index: '06',
      tag: 'Mobile App',
      org: 'Personal Product · 2024',
      category: 'product',
      title: 'Squidly Expense Tracker',
      desc: 'Calm iOS & Android budgeting built around a 2-tap quick-log flow and plain-language monthly spend pacing.',
      metric: 'iOS & Android · End-to-End',
      image: './assets/proj_squidly.webp',
      imageAlt: 'Studio photograph of two dark smartphones showing the Squidly mobile budgeting and expense tracker app',
      dither: true,
      mobileShot: true,
      demo: 'squidly',
    },
    {
      id: 'townsync',
      index: '05',
      tag: 'Mobile App',
      org: 'Personal Product · 2025',
      category: 'product',
      title: 'TownSync Events',
      desc: 'Local event discovery with instant RSVP and live alerts.',
      metric: 'iOS & Android · Hyperlocal discovery',
      dither: true,
      mobileShot: true,
      demo: 'townsync',
      openDemo: true,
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
  { name: 'Claude', slug: 'claude', role: 'Claude Code', glow: 'rgba(217, 119, 87, 0.15)' },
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
          company: 'SociolinQ Technologies',
          tagline: 'B2B HRMS design system',
          displayTitle: 'SociolinQ Design System',
          kicker: 'SociolinQ · 2025–2026',
          title: 'Building a shared design system for a B2B HRMS',
          domainUrl: 'https://www.sociolinq.com/',
          domainLabel: 'sociolinq.com',
          metaPills: [
            { label: 'Role', pills: ['Product designer'] },
            { label: 'Year', pills: ['2025–26'] },
            { label: 'Project type', pills: ['Design system', 'UI audit', 'Design engineering'] },
            { label: 'Tools', pills: ['Figma', 'Storybook', 'Claude Code'] }
          ],
          sections: [
            {
              id: 'sec-intro',
              tocLabel: 'Intro',
              heading: 'Building a shared design system for a B2B HRMS',
              paragraphs: [
                'Several designers had worked across payroll, attendance, shifts, and employee profiles, each for a short stint, without a shared system.',
                'Similar elements carried different type sizes, colors, spacing, and corner radii. I audited the screens and codebase, then consolidated the rules into one shared foundation.'
              ]
            },
            {
              id: 'sec-type',
              tocLabel: 'Type scale',
              heading: 'One scale instead of scattered sizes',
              image: './assets/cs_sociolinq_type.webp',
              imageAlt: 'SociolinQ HRMS typography scale consolidation from 18+ scattered sizes to 6 steps',
              caption: 'Typography scale consolidated from 18+ scattered sizes to 6 practical steps',
              paragraphs: [
                'I mapped every font size across the product to see where hierarchy broke down. Starting from a Major Third ratio (1.25), I picked practical whole-number steps and moved each legacy size to its nearest match.',
                'Type stayed decoupled from the 4px spacing grid, keeping reading rhythm clean without forcing sizes onto rigid increments.'
              ]
            },
            {
              id: 'sec-tokens',
              tocLabel: 'Color tokens',
              heading: 'Colors named by meaning',
              image: './assets/cs_sociolinq_colors.webp',
              imageAlt: 'SociolinQ HRMS semantic color token consolidation from 49 colors to 32 tokens',
              caption: '49 raw codebase colors consolidated into 32 semantic tokens',
              paragraphs: [
                'I audited every color in the codebase by frequency and intent, merging duplicates while keeping distinctions that carried real state.',
                'Foundational palettes now feed 32 semantic tokens across actions, surfaces, borders, text, and states—so color is chosen by role, never guesswork.'
              ]
            },
            {
              id: 'sec-buttons',
              tocLabel: 'Buttons',
              heading: 'Buttons that follow one rule',
              image: './assets/cs_sociolinq_buttons.webp',
              imageAlt: 'SociolinQ HRMS standardized button sizing, padding, and corner radius rules',
              caption: 'Standardized button sizing, padding, and corner radius rules',
              paragraphs: [
                'Buttons previously drifted in height, padding, and corner radius from screen to screen.',
                'Standardizing sizing and spacing on a 4px grid gave designers and engineers one shared reference instead of per-screen interpretation.'
              ]
            },
            {
              id: 'sec-code',
              tocLabel: 'Storybook',
              heading: 'The system as a working Storybook',
              videoUrl: `./demos/hrms-storybook.mp4?v=${DEMO_VERSION}`,
              paragraphs: [
                'The design system is not only documented in Figma. The type steps, semantic tokens, and button rules are built as working Storybook components, so the system exists in code as well as on the canvas.',
                'Designers and engineers inspect the same component with the same tokens and states, which keeps what ships aligned with what was designed.'
              ]
            },
            {
              id: 'sec-impact',
              tocLabel: 'Impact',
              heading: 'What changed',
              paragraphs: [
                'The audit consolidated 18+ font sizes into 6 steps, narrowed 49 scattered colors into 32 semantic tokens, and unified core interactive components.',
                'New screens were built directly from shared tokens and documented rules, making developer handoff faster and noticeably cleaner.',
                "The product remains unreleased, so wider adoption wasn't measured and older screens still carry legacy quirks. What mattered most is that the system outlived my stint—the next designer kept building with it."
              ]
            }
          ],
          nextCase: {
            id: 'payroll',
            title: 'Payroll for an enterprise HR platform',
            subtitle: 'Designing the interface for a system where one wrong number is a legal problem'
          }
        },
        'payroll': {
          editorial: true,
          kicker: 'SociolinQ · 2026',
          title: 'Payroll for an enterprise HR platform',
          lead: 'HR admins rebuilt the same picture by hand every month. I redesigned the run so one wrong number can’t slip through.',
          meta: [
            { label: 'Role', value: 'Product Designer' },
            { label: 'Scope', value: 'Payroll run flow, shift rosters, attendance exceptions, verification states' },
            { label: 'Tools', value: 'Figma, Storybook, Claude Code' },
            { label: 'Product Status', value: 'Unreleased enterprise HRMS' }
          ],
          sections: [
            {
              heading: 'Problem',
              group: 'opening',
              shortLabel: 'Problem',
              paragraphs: [
                'Payroll touched five places in the product: shift rosters, overtime approvals, attendance exceptions, onboarding documents and the payroll run itself. Each screen had its own table, its own totals and its own idea of what “confirmed” meant, so admins rebuilt the same picture by hand every month.',
                'When an exception was missed, the cost was not a bad UX metric. It was a wrong payment.'
              ]
            },
            {
              heading: 'My approach',
              group: 'opening',
              shortLabel: 'My approach',
              paragraphs: [
                'I sat with the payroll team through two end-to-end runs and mapped every place a number could change. Then I designed one verification flow that pulls those sources into a single run, ranks exceptions by what they affect, and separates draft from verified states so a run can be checked before it is committed.'
              ]
            },
            {
              heading: 'One run instead of five tabs',
              shortLabel: 'One run',
              paragraphs: [
                'The first change was structural. Instead of asking admins to visit the roster, overtime, attendance and onboarding screens and remember what they had already checked, the payroll run becomes the only place the run is assembled. Each source arrives as a checkpoint with a count and a status, so the start of a run already tells you where the work is.'
              ],
              visual: 'flow'
            },
            {
              heading: 'Exceptions you can see',
              shortLabel: 'Exceptions',
              paragraphs: [
                'Dense tables are only easy to scan when the numbers line up. I set every amount in tabular figures and right-aligned it to a shared column, moved status out of sentence text into a small chip, and grouped exceptions by the pay component they affect. Reviewers can now see what is wrong, how many there are and where they sit before reading a single row.'
              ],
              visual: 'exceptions'
            },
            {
              heading: 'Draft is not verified',
              shortLabel: 'Run states',
              paragraphs: [
                'A single “Run payroll” button treated a rough draft and a checked run as the same object. I split the run into three explicit states — draft, in review and verified — and made the totals lock once they are verified. The footer action changes copy and weight with the state, so the interface never lets a review be mistaken for a commitment.'
              ],
              visual: 'states'
            },
            {
              heading: 'A system that lives in code too',
              shortLabel: 'Living in code',
              paragraphs: [
                'Payroll was built on the shared SociolinQ design system rather than screenshots. The run states, exception chips and table tokens live in the same component library as the rest of the product, which kept the dense screens consistent and let engineering implement the states exactly as designed.'
              ],
              visual: 'system'
            },
            {
              heading: 'What changed',
              shortLabel: 'What changed',
              paragraphs: [
                'The run is assembled and verified in one place instead of across five screens. Exceptions surface at the start of the run rather than after the fact, and the draft, review and verified states are visible in both the interface and the code that builds it.',
                'Payroll is dense by nature, and the redesign does not make it smaller. It makes the order of work explicit: confirm the sources, clear the exceptions, then lock the totals. Every screen in the flow is built from the shared design system, so the next change inherits the same rules.',
                'The product is not released, so adoption and error rates were not measured. What exists is a verified flow and a component set the team can ship and extend — the part of the work that outlives the screens themselves.'
              ]
            }
          ],
          nextCase: {
            id: 'squidly',
            title: 'Squidly Expense Tracker',
            subtitle: 'Calm budgeting built around a 2-tap quick-log flow',
            image: './assets/proj_squidly.webp'
          },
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
        'townsync': {
          kicker: 'Personal Product · 2025',
          title: 'TownSync Events',
          liveEmbedUrl: `./demos/townsync.html?v=${DEMO_VERSION}`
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
