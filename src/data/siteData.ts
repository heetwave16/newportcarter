import {
  ArticleIssue,
  AwardRecord,
  LabExperiment,
  ProjectItem,
  VinylTrack,
  WorkRecord,
} from '../types';

export const PROJECTS: ProjectItem[] = [
  {
    id: 1,
    slug: 'hackstack',
    indexLabel: 'N°01 / 07',
    title: 'HackStack',
    year: '2026',
    studioTag: 'CONSTRUCT 2.0 · 2026',
    tags: ['NEXT.JS', 'AI ROUTER', 'PRISMA'],
    isNew: true,
    accent: '#E8613C',
    secondaryAccent: '#F5B895',
    logoType: 'hackstack',
    cardDark: true,
    summary:
      'AI Hackathon Launchpad turning a 2–3 sentence idea into a 4-tab studio: schema-driven Live App Preview, validated Next.js/Prisma/Vitest code with 1-click ZIP export, 10-slide pitch deck, and 60s demo script.',
    role: 'Frontend & Shared Contract Architect',
    client: 'CoNSTruct 2.0 Hackathon',
    metrics: '4-Tab Live Studio · Multi-Model Router',
    repoUrl: 'https://github.com/heetwave16',
    liveUrl: 'https://github.com/heetwave16',
    stack: ['Next.js', 'TypeScript', 'Prisma', 'Vitest', 'Tailwind CSS'],
    architecture:
      'Single canonical TypeScript contract drives the prompt-to-schema generator, live preview renderer, validated ZIP bundler, and slide deck serializer in parallel.',
    decisions: [
      {
        title: 'Schema-driven Live Preview over raw iframe rendering',
        tradeoff:
          'Rendering arbitrary generated markup inside a raw iframe caused brittle runtime crashes and slow cold starts during live judging.',
        outcome:
          'Defined a strict typed UI schema rendered by deterministic React primitives—cutting preview failures to zero while still exporting full Next.js + Prisma source via 1-click ZIP.',
      },
      {
        title: 'Per-owner folder boundaries + shared contract',
        tradeoff:
          'Three teammates shipping simultaneously under a 36-hour hackathon clock risked constant Git merge conflicts.',
        outcome:
          'Locked the shared TypeScript contract as the sole cross-boundary interface and isolated UI tabs from backend routing, enabling conflict-free parallel shipping.',
      },
    ],
    previewStyle: 'grid-ui',
  },
  {
    id: 2,
    slug: 'slate-vision-cli',
    indexLabel: 'N°02 / 07',
    title: 'Slate Vision CLI',
    year: '2026',
    studioTag: 'CLI SYSTEMS · 2026',
    tags: ['PYTHON', 'VISION', 'CLI'],
    isNew: true,
    accent: '#3B82F6',
    secondaryAccent: '#93C5FD',
    logoType: 'slate',
    cardDark: true,
    summary:
      'Terminal-first multimodal visual inspection & structured extraction tool for developers who want fast screenshot-to-JSON triage directly from the command line.',
    role: 'Creator & Systems Engineer',
    client: 'Open Source Tooling',
    metrics: 'Streaming JSONL · Composable Pipeline',
    repoUrl: 'https://github.com/heetwave16',
    stack: ['Python', 'Typer', 'Rich', 'AsyncIO', 'Structured JSON'],
    architecture:
      'Composable command-line pipeline accepting file paths or globs, emitting clean structured JSON lines while keeping human progress indicators separated.',
    decisions: [
      {
        title: 'Strict data-stream vs progress-log separation',
        tradeoff:
          'Decorative terminal spinners corrupted downstream JSON parsing when chaining commands together.',
        outcome:
          'Separated all progress chrome onto the diagnostic stream so the primary output stays 100% machine-parseable JSONL.',
      },
      {
        title: 'Deterministic local pre-scaling before API dispatch',
        tradeoff:
          'Raw 4K Retina captures inflated token latency and payload sizes by 5x.',
        outcome:
          'Added lossless aspect-preserving downsampling and edge-contrast normalization locally before upload, cutting latency.',
      },
    ],
    previewStyle: 'terminal',
  },
  {
    id: 3,
    slug: 'snugg',
    indexLabel: 'N°03 / 07',
    title: 'Snugg',
    year: '2025',
    studioTag: 'PRODUCT UI · 2025',
    tags: ['REACT', 'INTERACTION', 'MOTION'],
    accent: '#D97736',
    secondaryAccent: '#F3D999',
    logoType: 'snugg',
    cardDark: false,
    summary:
      'Tactile, low-friction web workspace crafted around warm paper palettes, instant keyboard navigation, and zero-lag local state persistence.',
    role: 'Design & Frontend Engineer',
    client: 'Independent Build',
    metrics: 'Sub-16ms interactions · Offline-first',
    repoUrl: 'https://github.com/heetwave16',
    stack: ['React', 'TypeScript', 'Tailwind CSS', 'IndexedDB', 'Web Audio'],
    architecture:
      'Optimistic local-first state store backed by IndexedDB with custom spring-physics UI primitives and keyboard-first command dispatch.',
    decisions: [
      {
        title: 'Optimistic local-first mutations before network sync',
        tradeoff:
          'Waiting on remote round-trips made everyday note and card interactions feel sluggish.',
        outcome:
          'Committed all edits immediately to local storage with background reconciliation, achieving instant feel on slow connections.',
      },
      {
        title: 'Strict paper-vs-hardware radius tokens',
        tradeoff:
          'Uniform rounded cards made the interface look like another generic SaaS template.',
        outcome:
          'Split CSS tokens into crisp 3px paper chrome and generously curved hardware controls for unmistakable tactile hierarchy.',
      },
    ],
    previewStyle: 'editorial',
  },
  {
    id: 4,
    slug: 'wordcanvas-3d',
    indexLabel: 'N°04 / 07',
    title: 'WordCanvas3D',
    year: '2025',
    studioTag: 'WEBGL · 2025',
    tags: ['THREE.JS', 'WEBGL', 'TYPOGRAPHY'],
    accent: '#6366F1',
    secondaryAccent: '#A5B4FC',
    logoType: 'wordcanvas',
    cardDark: true,
    summary:
      'Interactive 3D spatial typography canvas built in Three.js with spring-damped camera orbits, procedural mesh extrusion, and real-time lighting presets.',
    role: 'Creative Graphics Engineer',
    client: 'Graphics R&D',
    metrics: '60fps Instanced Geometry · Custom Orbit Rig',
    repoUrl: 'https://github.com/heetwave16',
    stack: ['Three.js', 'TypeScript', 'WebGL', 'GLSL', 'Vite'],
    architecture:
      'Single-pass WebGL scene graph using instanced glyph geometries, damped spherical camera interpolation, and zero-allocation animation loops.',
    decisions: [
      {
        title: 'Instanced meshes + geometry disposal discipline',
        tradeoff:
          'Regenerating extruded text geometries on every keystroke leaked GPU buffers and dropped frame rates.',
        outcome:
          'Pooled reusable geometry buffers and explicitly disposed stale meshes on unmount, holding a flat 60fps during live typing.',
      },
      {
        title: 'Canvas texture baking for crisp micro-typography',
        tradeoff:
          'High-poly 3D font extrusion bloated bundle sizes and aliased at small scales.',
        outcome:
          'Rendered high-DPI 2D canvas textures with mipmap anisotropy onto curved 3D planes for razor-sharp edges at a fraction of the vertex cost.',
      },
    ],
    previewStyle: 'orbital',
  },
  {
    id: 5,
    slug: 'filee',
    indexLabel: 'N°05 / 07',
    title: 'Filee',
    year: '2025',
    studioTag: 'UTILITY · 2025',
    tags: ['TYPESCRIPT', 'FILESYSTEM', 'UX'],
    accent: '#10B981',
    secondaryAccent: '#6EE7B7',
    logoType: 'filee',
    cardDark: false,
    summary:
      'Fast, keyboard-driven file triage and inspection utility designed to organize messy folders with deterministic rules and instant previews.',
    role: 'Full-Stack Builder',
    client: 'Developer Productivity',
    metrics: 'Zero-mouse triage · Rule-based routing',
    repoUrl: 'https://github.com/heetwave16',
    stack: ['TypeScript', 'Node.js', 'React', 'Vite', 'Pattern Matching'],
    architecture:
      'Rule-engine pipeline pairing dry-run previews with atomic move operations and reversible undo manifests.',
    decisions: [
      {
        title: 'Mandatory dry-run diff before any folder reorganization',
        tradeoff:
          'Silent auto-sorting risks misplacing active project assets and breaking relative paths.',
        outcome:
          'Built a tabular dry-run preview with reversible move manifests so every batch rename or sort can be rolled back in one keystroke.',
      },
      {
        title: 'Extension + header signature classification',
        tradeoff:
          'Relying solely on filename extensions misclassified extensionless scripts and exported archives.',
        outcome:
          'Added lightweight header inspection for common document and archive formats alongside glob rules.',
      },
    ],
    previewStyle: 'grid-ui',
  },
  {
    id: 6,
    slug: 'py-game-vault',
    indexLabel: 'N°06 / 07',
    title: 'Py Game Vault',
    year: '2025',
    studioTag: 'PYTHON ARCADE · 2025',
    tags: ['PYTHON', 'PYGAME', 'PHYSICS'],
    accent: '#F59E0B',
    secondaryAccent: '#FDE68A',
    logoType: 'pygamevault',
    cardDark: true,
    summary:
      'Modular Python arcade vault housing classic game loops (Snake, Brick Breaker, Particle Physics) built atop a shared fixed-timestep update engine.',
    role: 'Systems & Game Loop Author',
    client: 'CS Fundamentals Project',
    metrics: 'Fixed-timestep 60Hz loop · Modular Cartridges',
    repoUrl: 'https://github.com/heetwave16',
    stack: ['Python', 'Pygame', 'Fixed-Timestep Loop', 'AABB Collision'],
    architecture:
      'Shared cartridge interface decouples game physics from frame rendering, allowing new mini-games to plug into one launcher.',
    decisions: [
      {
        title: 'Fixed-timestep accumulator over variable dt',
        tradeoff:
          'Variable frame deltas caused inconsistent snake speeds and tunneling glitches across different laptop refresh rates.',
        outcome:
          'Implemented a deterministic 60Hz physics accumulator so collision detection and movement behave identically on 60Hz and 120Hz displays.',
      },
      {
        title: 'Cartridge abstraction for shared launcher',
        tradeoff:
          'Duplicating event loops, pause menus, and high-score storage across games created maintenance bloat.',
        outcome:
          'Extracted a single host shell managing input bindings, sound mute, and JSON score persistence for every game cartridge.',
      },
    ],
    previewStyle: 'hardware',
  },
  {
    id: 7,
    slug: 'dcw-rop',
    indexLabel: 'N°07 / 07',
    title: 'DCW-ROP Ledger',
    year: '2025',
    studioTag: 'DATA AUTOMATION · 2025',
    tags: ['PYTHON', 'OPENPYXL', 'AUTOMATION'],
    accent: '#0F766E',
    secondaryAccent: '#5EEAD4',
    logoType: 'dcwrop',
    cardDark: false,
    summary:
      'Automated operational bookkeeping and inventory reconciliation pipeline generating audit-ready, formula-linked multi-sheet Excel workbooks via Python and openpyxl.',
    role: 'Automation Engineer',
    client: 'Operations & Inventory Pipeline',
    metrics: 'Zero manual formula errors · Dynamic Excel models',
    repoUrl: 'https://github.com/heetwave16',
    stack: ['Python', 'openpyxl', 'Pandas', 'Data Validation', 'Excel Formulas'],
    architecture:
      'Idempotent Python ETL pipeline ingesting raw daily transaction logs, validating SKU/date schemas, and emitting styled workbooks with live SUMIFS and INDEX-MATCH rollups.',
    decisions: [
      {
        title: 'Live Excel formulas instead of hardcoded Python totals',
        tradeoff:
          'Writing static precomputed values broke downstream sheets whenever operators adjusted a quantity manually in Excel.',
        outcome:
          'Emitted dynamic cell-referenced SUM and SUMIFS formulas via openpyxl, preserving live spreadsheet auditability.',
      },
      {
        title: 'Strict schema validation before workbook emission',
        tradeoff:
          'Malformed dates or duplicate invoice IDs silently poisoned monthly summaries.',
        outcome:
          'Added a pre-flight validation pass that flags anomalies in a dedicated exceptions sheet before generating the master ledger.',
      },
    ],
    previewStyle: 'mesh',
  },
];

export const LAB_EXPERIMENTS: LabExperiment[] = [
  {
    id: 1,
    code: '01',
    slug: 'polka-dots',
    title: 'Polka Dots',
    tags: ['CANVAS', 'INTERACTION', '2026'],
    year: '2026',
    isNew: true,
    description:
      'Generative halftone dot matrix that scales up and deepens to rich carbon ink in a spring-damped radial field around pointer motion.',
    hint: 'Move cursor across the field · Click anywhere to trigger a radial ripple wave',
    inspector: {
      formula: 'r(d) = r0 + dr * exp(-(d / sigma)^2) + A*sin(k*d - w*t)',
      constants: [
        { label: 'GRID PITCH', value: '24 px' },
        { label: 'FALLOFF SIGMA', value: '130 px' },
        { label: 'RIPPLE DECAY', value: '0.94 / frame' },
        { label: 'RENDERER', value: '2D Canvas DPR' },
      ],
      sourceFile: 'src/components/lab/PolkaDotsDemo.tsx',
      repoPath: 'https://github.com/heetwave16/newportcarter',
    },
  },
  {
    id: 2,
    code: '02',
    slug: 'awk-pipeline',
    title: 'AWK Field Bench',
    tags: ['SYSTEMS', 'PARSING', 'NEW'],
    year: '2026',
    isNew: true,
    description:
      'Interactive AWK one-liner & field-splitting workbench: hover $1..$5, pattern predicates, or FS tokens to highlight live matched columns and aggregated output.',
    hint: 'Pick a preset or edit the AWK rule · Hover tokens ($1-$5) to highlight matched columns live',
    inspector: {
      formula: 'record -> split(FS) -> filter(pattern) -> action -> output',
      constants: [
        { label: 'FIELD SEP (FS)', value: 'whitespace / comma' },
        { label: 'ENGINE MODE', value: 'Deterministic AST' },
        { label: 'OSS CONTEXT', value: 'S-AI-Projects/awk' },
        { label: 'LATENCY', value: '< 1 ms / pass' },
      ],
      sourceFile: 'src/components/lab/AwkPipelineDemo.tsx',
      repoPath: 'https://github.com/heetwave16/newportcarter',
    },
  },
  {
    id: 3,
    code: '03',
    slug: 'quant-signal',
    title: 'Quant Alpha Scope',
    tags: ['QUANT', 'DATA', 'NEW'],
    year: '2026',
    isNew: true,
    description:
      'Interactive cross-sectional alpha simulator: tune decay half-life, lookback window, and market neutralization to watch the live equity curve, Sharpe, Turnover, and Fitness react.',
    hint: 'Drag Decay, Lookback, and Neutralization sliders to recompute equity curve & Sharpe in real time',
    inspector: {
      formula: 'alpha_t = rank(SMA_L(r) - r_t) * exp(-lambda) ; SR = mu / sigma * sqrt(252)',
      constants: [
        { label: 'HORIZON', value: '252 trading days' },
        { label: 'ANNUALIZATION', value: 'sqrt(252)' },
        { label: 'FITNESS', value: 'SR * sqrt(|ret| / max(to, 0.125))' },
        { label: 'ENGINE', value: 'Canvas + TypedArray' },
      ],
      sourceFile: 'src/components/lab/QuantSignalDemo.tsx',
      repoPath: 'https://github.com/heetwave16/newportcarter',
    },
  },
  {
    id: 4,
    code: '04',
    slug: 'pocket-pal',
    title: 'Pocket Pal',
    tags: ['THREE.JS', 'WEBGL', 'PLAYABLE'],
    year: '2026',
    isNew: true,
    description:
      'Tactile 3D handheld loaded with a Py Game Vault Snake cartridge — combining playable pixel arcade controls, damped 3D orbit inspection, and translucent X-Ray PCB cutaway.',
    hint: 'Switch between PLAY (Py Game Vault cartridge), ORBIT (drag to rotate), and X-RAY PCB mode',
    inspector: {
      formula: 'theta(t+1) = theta(t) + (theta_target - theta(t)) * 0.12',
      constants: [
        { label: 'CARTRIDGE', value: 'PY_GAME_VAULT v1' },
        { label: 'SHELL SHADER', value: 'Physical + X-Ray' },
        { label: 'ORBIT DAMPING', value: '0.12 lerp' },
        { label: 'ENGINE', value: 'Three.js WebGL' },
      ],
      sourceFile: 'src/components/lab/PocketPalDemo.tsx',
      repoPath: 'https://github.com/heetwave16/newportcarter',
    },
  },
  {
    id: 5,
    code: '05',
    slug: 'pid-tuning',
    title: 'PID Tuning Bench',
    tags: ['CONTROL', 'PHYSICS', 'NEW'],
    year: '2026',
    isNew: true,
    description:
      'Drag a physical spring-mass block away from setpoint while a live oscilloscope plots response curve, overshoot %, and settling time against Kp, Ki, and Kd.',
    hint: 'Drag the mass block or click Step Impulse · Tune Kp / Ki / Kd to eliminate overshoot',
    inspector: {
      formula: 'u(t) = Kp*e(t) + Ki*integral(e) + Kd*de/dt',
      constants: [
        { label: 'TIMESTEP dt', value: '1 / 60 s (fixed)' },
        { label: 'MASS m', value: '1.0 kg' },
        { label: 'TRACE BUFFER', value: '240 samples' },
        { label: 'METRICS', value: 'Overshoot % · Ts' },
      ],
      sourceFile: 'src/components/lab/PidTuningDemo.tsx',
      repoPath: 'https://github.com/heetwave16/newportcarter',
    },
  },
  {
    id: 6,
    code: '06',
    slug: 'threejs-scene',
    title: 'ThreeJs Scene',
    tags: ['WEBGL', 'LIGHTING', 'SHADERS'],
    year: '2025',
    description:
      'Real-time Three.js architectural composition balancing matte ceramic primitives, brushed chrome torus knots, and pointer-steered studio key lights.',
    hint: 'Move mouse or drag to orbit · Toggle Wireframe & Material presets below',
    inspector: {
      formula: 'I = k_a + k_d(N.L) + k_s(N.H)^alpha',
      constants: [
        { label: 'MESH', value: 'TorusKnot + Primitives' },
        { label: 'KEY LIGHT', value: 'Pointer-steered' },
        { label: 'ANTIALIAS', value: 'MSAA 4x / DPR 2' },
        { label: 'ENGINE', value: 'Three.js r187' },
      ],
      sourceFile: 'src/components/lab/ThreeJsSceneDemo.tsx',
      repoPath: 'https://github.com/heetwave16/newportcarter',
    },
  },
  {
    id: 7,
    code: '07',
    slug: 'dynamic-scrollbar',
    title: 'Dynamic Scrollbar',
    tags: ['HUD', 'MORPHING', 'UI CRAFT'],
    year: '2026',
    isNew: true,
    description:
      'Reimagines the browser scrollbar as a context-aware hardware capsule that morphs smoothly between Music Player, Precision Track, and Live Clock.',
    hint: 'Scroll inside the stage to morph the right-pinned capsule across 3 states',
    inspector: {
      formula: 'state = f(scrollProgress in [0, 1], idleMs)',
      constants: [
        { label: 'CAPSULE', value: '36 x 155 px' },
        { label: 'STATES', value: 'Track · Audio · Clock' },
        { label: 'EASING', value: 'cubic-bezier(.22,1,.36,1)' },
        { label: 'TIMEZONE', value: 'Asia/Kolkata IST' },
      ],
      sourceFile: 'src/components/lab/DynamicScrollbarDemo.tsx',
      repoPath: 'https://github.com/heetwave16/newportcarter',
    },
  },
  {
    id: 8,
    code: '08',
    slug: 'dial',
    title: 'Dial',
    tags: ['ROTARY UI', 'MOMENTUM', 'PHYSICS'],
    year: '2026',
    description:
      'Mechanical rotary selector ring with damped angular inertia, magnetic detent snapping, and optical contrast falloff along the perimeter.',
    hint: 'Scroll wheel or click & drag the ring to rotate · Click an icon to snap',
    inspector: {
      formula: 'w(t+1) = w(t)*0.92 - k_snap*(theta - theta_detent)',
      constants: [
        { label: 'DETENTS', value: '12 stops (30 deg)' },
        { label: 'ANGULAR DAMP', value: '0.92' },
        { label: 'AUDIO', value: 'WebAudio detentClick' },
        { label: 'INPUT', value: 'Wheel + Pointer Drag' },
      ],
      sourceFile: 'src/components/lab/DialDemo.tsx',
      repoPath: 'https://github.com/heetwave16/newportcarter',
    },
  },
  {
    id: 9,
    code: '09',
    slug: 'spring-dock',
    title: 'Coupled Springs',
    tags: ['PHYSICS', 'HOOKE LAW', 'UI'],
    year: '2025',
    description:
      'Neighbor-coupled harmonic oscillator bar where plucking any module propagates realistic energy waves through adjacent elements.',
    hint: 'Hover rapidly or click any pill bar to pluck the coupled spring chain',
    inspector: {
      formula: 'F_i = -k*x_i + c*(x_{i-1} + x_{i+1} - 2*x_i) - b*v_i',
      constants: [
        { label: 'STIFFNESS k', value: '0.18' },
        { label: 'COUPLING c', value: '0.24' },
        { label: 'DAMPING b', value: '0.86' },
        { label: 'NODES', value: '18 bars' },
      ],
      sourceFile: 'src/components/lab/CoupledSpringsDemo.tsx',
      repoPath: 'https://github.com/heetwave16/newportcarter',
    },
  },
  {
    id: 10,
    code: '10',
    slug: 'paper-crease',
    title: 'Origami Fold',
    tags: ['3D CSS', 'LIGHTING', 'TACTILE'],
    year: '2025',
    description:
      'Interactive multi-panel accordion sheet calculating real-time Specular & Lambertian paper crease shading from fold angle.',
    hint: 'Drag the horizontal slider or move horizontally to fold and unfold the sheet',
    inspector: {
      formula: 'L(theta) = L_ambient + L_dir * max(0, cos(theta))',
      constants: [
        { label: 'PANELS', value: '6 hinged strips' },
        { label: 'MAX FOLD', value: '+/- 72 deg' },
        { label: 'PERSPECTIVE', value: '1200 px' },
        { label: 'SHADING', value: 'Lambertian CSS' },
      ],
      sourceFile: 'src/components/lab/OrigamiFoldDemo.tsx',
      repoPath: 'https://github.com/heetwave16/newportcarter',
    },
  },
  {
    id: 11,
    code: '11',
    slug: 'tape-scrub',
    title: 'Reel Scrub',
    tags: ['AUDIO', 'TAPE', 'MECHANICAL'],
    year: '2025',
    description:
      'Dual-spool magnetic tape transport with variable tension arm physics and scrubbable waveform playhead.',
    hint: 'Drag horizontally across the waveform to scrub the twin tape reels',
    inspector: {
      formula: 'r_takeup = sqrt(r_min^2 + p*(r_max^2 - r_min^2))',
      constants: [
        { label: 'SPOOLS', value: 'Dual coupled' },
        { label: 'SCRUB RANGE', value: '0.00 -> 1.00' },
        { label: 'TENSION ARM', value: 'Velocity-coupled' },
        { label: 'WAVEFORM', value: '64-bin procedural' },
      ],
      sourceFile: 'src/components/lab/ReelScrubDemo.tsx',
      repoPath: 'https://github.com/heetwave16/newportcarter',
    },
  },
];

export const AWARDS_ON_FILE: AwardRecord[] = [
  {
    id: 'aw-01',
    year: '2026',
    organization: 'CoNSTruct 2.0 · NST-ADYPU',
    recognition: 'Built & Shipped HackStack',
    project: 'AI Hackathon Launchpad · 4-Tab Studio',
    tags: ['HACKATHON', 'NEXT.JS', 'AI'],
    url: 'https://github.com/heetwave16',
  },
  {
    id: 'aw-02',
    year: '2026',
    organization: 'Open Source · S-AI-Projects/awk',
    recognition: 'Merged Pull Requests — Field Parsing & Edge Cases',
    project: 'POSIX / Extended AWK Implementation',
    tags: ['OPEN SOURCE', 'SYSTEMS', 'PR'],
    url: 'https://github.com/S-AI-Projects/awk',
  },
  {
    id: 'aw-03',
    year: '2025',
    organization: 'IIT Madras BS Degree',
    recognition: 'Data Science & Applications Track',
    project: 'Statistics, Computational Thinking & Python',
    tags: ['DATA SCIENCE', 'COURSEWORK'],
  },
  {
    id: 'aw-04',
    year: '2025',
    organization: 'Newton School of Technology (NST-ADYPU)',
    recognition: 'B.Tech CS & AI Undergraduate',
    project: 'Algorithms, Web Systems & Applied Engineering',
    tags: ['PUNE', 'CS & AI'],
  },
  {
    id: 'aw-05',
    year: '2025',
    organization: 'GitHub · heetwave16',
    recognition: 'Shipped 7+ Public Systems & UI Projects',
    project: 'HackStack, Slate Vision CLI, WordCanvas3D, Py Game Vault, DCW-ROP',
    tags: ['PORTFOLIO', 'SHIPPED'],
    url: 'https://github.com/heetwave16',
  },
];

export const WORK_THE_RECORD: WorkRecord[] = [
  {
    id: 'wk-01',
    period: '2025 — PRESENT',
    company: 'Newton School of Technology (NST-ADYPU)',
    role: 'B.Tech CS & AI · Builder & Systems Student',
    location: 'Pune, India',
    summary:
      'Building full-stack web apps, WebGL interfaces, and developer CLIs while collaborating in rapid hackathon teams (CoNSTruct 2.0 · HackStack) and contributing to open-source tooling.',
    tags: ['CS & AI', 'FULL-STACK', 'WEBGL'],
    url: 'https://github.com/heetwave16',
  },
  {
    id: 'wk-02',
    period: '2025 — PRESENT',
    company: 'IIT Madras BS in Data Science',
    role: 'Dual-Track Data Science Student',
    location: 'Remote / India',
    summary:
      'Studying mathematical foundations, probability, statistics, and quantitative modeling alongside systems programming and Python data pipelines.',
    tags: ['DATA SCIENCE', 'QUANT', 'PYTHON'],
  },
  {
    id: 'wk-03',
    period: '2025 — 2026',
    company: 'Open Source — S-AI-Projects/awk',
    role: 'Open-Source Contributor',
    location: 'GitHub',
    summary:
      'Authored and merged pull requests targeting AWK field-splitting behavior, test coverage, and parser edge cases with clean, minimal diffs.',
    tags: ['AWK', 'PARSERS', 'TESTING'],
    url: 'https://github.com/S-AI-Projects/awk',
  },
  {
    id: 'wk-04',
    period: '2024 — PRESENT',
    company: 'Independent Automation & Tooling (DCW-ROP)',
    role: 'Python & Workflow Automation Builder',
    location: 'Vasai-Virar / Pune',
    summary:
      'Designed automated Excel ledger generation pipelines (openpyxl), daily inventory reconciliation scripts, and local-first productivity tools used in real operations.',
    tags: ['PYTHON', 'OPENPYXL', 'ETL'],
  },
];

export const VINYL_TRACKS: VinylTrack[] = [
  {
    id: 'tr-1',
    title: 'Luv(sic) Part 3 (Instrumental)',
    artist: 'Nujabes',
    album: 'Modal Soul · Hydeout Productions',
    duration: '05:36',
    rpm: 33,
    labelColor: '#D97736',
  },
  {
    id: 'tr-2',
    title: 'Promises — Movement 6',
    artist: 'Floating Points & Pharoah Sanders',
    album: 'Luaka Bop Pressing',
    duration: '08:50',
    rpm: 33,
    labelColor: '#3B6E8C',
  },
  {
    id: 'tr-3',
    title: 'Blink (1986 Remaster)',
    artist: 'Hiroshi Yoshimura',
    album: 'Surround · Light In The Attic',
    duration: '04:42',
    rpm: 45,
    labelColor: '#4E7A5B',
  },
];

export const ARTICLE_ISSUES: ArticleIssue[] = [
  {
    slug: 'designing-a-tactile-engineer-portfolio',
    number: '01',
    title: 'Designing a Tactile Engineer Portfolio',
    subtitle:
      'Why an engineering portfolio should feel like an inspected workbench — real telemetry, real physics, and zero fake social proof.',
    date: 'NOVEMBER 2026',
    readTime: '5 MIN READ',
    author: 'Heet Mehta',
    sections: [
      {
        id: 'surface-restraint',
        number: '01',
        heading: 'Surface restraint over SaaS templates',
        paragraphs: [
          'Most developer portfolios converge on the same dark bento grid with generic glow cards and skill percentage bars that mean nothing. A percentage bar saying "TypeScript 88%" does not prove you can debug a race condition or structure a clean state machine.',
          'Rebuilding my site as a physical desk changed the rule: every surface obeys a material contract. Paper and UI chrome stay crisp with tight 2px–6px corners, subtle cold-press grain, and paired folded creases. Generous curvature is reserved strictly for physical hardware objects like the turntable platter, the handheld console, and the molded studio badge.',
        ],
        pullQuote:
          'Evidence beats self-ratings. Link every skill claim directly to a shipped repo, a merged PR, or a live interactive benchmark.',
      },
      {
        id: 'real-telemetry',
        number: '02',
        heading: 'Killing fake presence for real telemetry',
        paragraphs: [
          'One of the fastest ways to lose credibility with technical reviewers is fake social proof—hardcoded "94 people online" counters or simulated join toasts. Interviewers open DevTools in ten seconds and immediately spot a Math.random() interval.',
          'Instead, the top-left strip reports verifiable runtime telemetry: my live Pune IST clock, real requestAnimationFrame FPS, Largest Contentful Paint from PerformanceObserver, and the exact build-time Git commit SHA injected by Vite.',
        ],
      },
      {
        id: 'single-source-theme',
        number: '03',
        heading: 'Consolidating observers and state',
        paragraphs: [
          'Early iterations of this site had eight separate MutationObservers watching documentElement class changes across canvas stages and WebGL demos. Moving to a single ThemeContext and useResolvedTheme() hook eliminated redundant DOM watchers and guaranteed synchronized Light/Dark transitions across every shader and 2D canvas.',
          'Tactile polish only holds up when the architecture underneath is equally disciplined.',
        ],
      },
    ],
  },
  {
    slug: 'shipping-hackstack-under-a-clock',
    number: '02',
    title: 'Shipping HackStack Under a Clock',
    subtitle:
      'How we built a 4-tab AI Hackathon Launchpad for CoNSTruct 2.0 without drowning in merge conflicts or broken live previews.',
    date: 'OCTOBER 2026',
    readTime: '4 MIN READ',
    author: 'Heet Mehta',
    sections: [
      {
        id: 'contract-first',
        number: '01',
        heading: 'Lock the data contract in hour one',
        paragraphs: [
          'Hackathons fail in the final four hours when frontend components expect one JSON shape and the backend router returns another. For HackStack at CoNSTruct 2.0, our first real commit was locking the shared TypeScript contract as the single source of truth.',
          'With strict per-owner folder boundaries, I owned the studio shell and 4-tab UI while teammates wired the multi-model router and ZIP export pipeline independently. We merged cleanly right up to demo freeze.',
        ],
        pullQuote:
          'A 60-line TypeScript contract written in hour one saves six hours of integration panic at 3 AM.',
      },
      {
        id: 'schema-preview',
        number: '02',
        heading: 'Deterministic previews over fragile dynamic code',
        paragraphs: [
          'Letting an LLM emit raw React code directly into an iframe looks magical until a missing import crashes the stage in front of judges. We split the problem: the live preview renders a validated declarative schema using deterministic components, while the 1-click ZIP export emits the full Next.js + Prisma + Vitest codebase.',
          'The result was zero broken demos and a deployable repository judges could inspect immediately.',
        ],
      },
    ],
  },
  {
    slug: 'contributing-to-open-source-awk',
    number: '03',
    title: 'Contributing to Open-Source AWK',
    subtitle:
      'Lessons from reading parser code, reproducing subtle field-splitting edge cases, and writing small PRs maintainers actually enjoy reviewing.',
    date: 'SEPTEMBER 2026',
    readTime: '4 MIN READ',
    author: 'Heet Mehta',
    sections: [
      {
        id: 'why-awk',
        number: '01',
        heading: 'Why classic Unix tools teach real systems thinking',
        paragraphs: [
          'AWK is deceptively small: pattern, action, field separator, record separator. Yet implementing it faithfully exposes dozens of subtle boundary conditions—whitespace trimming when FS=" ", regex separators, empty records, and numeric coercion.',
          'Contributing to S-AI-Projects/awk forced me to read existing parser tests thoroughly before touching a single line of implementation code.',
        ],
      },
      {
        id: 'minimal-diffs',
        number: '02',
        heading: 'Small, test-backed diffs win',
        paragraphs: [
          'Every pull request followed one rule: start with a failing regression test that isolates the exact edge case, fix the behavior with the smallest possible diff, and keep unrelated formatting untouched.',
          'You can even explore the mental model directly in Lab 02 (AWK Field Bench), where hovering $1–$5 tokens highlights live column extraction across sample tabular logs.',
        ],
        pullQuote:
          'Maintainers trust contributors who shrink complexity and prove every edge case with a regression test.',
      },
    ],
  },
];

export const PERSONAL_STARTER_ARTICLE = ARTICLE_ISSUES[0];
