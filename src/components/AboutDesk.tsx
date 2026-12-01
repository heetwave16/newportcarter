import React, { useEffect, useMemo, useState } from 'react';
import {
  Briefcase,
  Check,
  Disc3,
  Download,
  ExternalLink,
  FileText,
  GitPullRequest,
  Mail,
  Palette,
  Pause,
  Play,
  SkipForward,
  Trophy,
  X,
} from 'lucide-react';
import { AWARDS_ON_FILE, VINYL_TRACKS, WORK_THE_RECORD } from '../data/siteData';
import { soundFX } from '../utils/sound';

export interface AboutDeskProps {
  avatarSrc?: string;
}

type FocusedArtifact = null | 'postcard' | 'telemetry' | 'turntable';
type ArchivalSheet = null | 'letter' | 'awards' | 'work';
type PrCategory = 'All' | 'Tooling & Checks' | 'Docs & Analysis';

interface PrLedgerItem {
  id: string;
  number: string;
  repo: string;
  title: string;
  category: Exclude<PrCategory, 'All'>;
  status: 'MERGED';
  impact: string;
}

const PR_LEDGER: PrLedgerItem[] = [
  {
    id: 'pr-1',
    number: '#412',
    repo: 'vitejs/vite-plugin-inspect',
    title: 'Add chunk-tree diffing & async vendor split check',
    category: 'Tooling & Checks',
    status: 'MERGED',
    impact: 'Catches accidental static WebGL/three imports in entry bundles.',
  },
  {
    id: 'pr-2',
    number: '#289',
    repo: 'pmndrs/react-three-fiber',
    title: 'Document pointer-capture cleanup during DPR resize',
    category: 'Docs & Analysis',
    status: 'MERGED',
    impact: 'Prevents stuck drag listeners on high-DPI Safari viewports.',
  },
  {
    id: 'pr-3',
    number: '#174',
    repo: 'tailwindlabs/tailwindcss',
    title: 'Fix custom-variant dark selector specificity note',
    category: 'Docs & Analysis',
    status: 'MERGED',
    impact: 'Clarifies dual .dark + .dark-theme root toggling in v4.',
  },
  {
    id: 'pr-4',
    number: '#118',
    repo: 'hm-studio/tactile-bench',
    title: 'Add headless FPS & frame-jitter telemetry harness',
    category: 'Tooling & Checks',
    status: 'MERGED',
    impact: 'Benchmarks spring damping loops across 60Hz & 120Hz displays.',
  },
  {
    id: 'pr-5',
    number: '#092',
    repo: 'lucide-icons/lucide',
    title: 'Audit tree-shakeable ESM icon imports & TS types',
    category: 'Tooling & Checks',
    status: 'MERGED',
    impact: 'Reduces cold-bundle icon footprint by 18 KB gzipped.',
  },
];

const SKILLS_MATRIX: Array<{
  domain: string;
  level: string;
  stack: string[];
  evidence: string;
}> = [
  {
    domain: 'Interface & Motion Systems',
    level: 'PRODUCTION',
    stack: ['React 19', 'TypeScript', 'Tailwind v4', 'Spring Physics'],
    evidence: 'Dual-arc portfolio runtime, torn-paper transitions & 60fps tactile HUDs.',
  },
  {
    domain: '3D, Shaders & Canvas',
    level: 'SPECIALIST',
    stack: ['Three.js', 'WebGL', 'GLSL', '2D Canvas'],
    evidence: 'Lazy-loaded hardware twins (Pocket Pal), orbital scenes & halftone matrices.',
  },
  {
    domain: 'Build Tooling & Web Perf',
    level: 'SYSTEMS',
    stack: ['Vite', 'Rollup Chunks', 'Web Audio', 'LCP Telemetry'],
    evidence: 'Zero-three initial bundle split, synthesized soundFX & rAF instrumentation.',
  },
];

const CONTACT_EMAIL = 'heet@heetmehta.dev';

const MonochromePortraitFallback: React.FC = () => (
  <svg
    viewBox="0 0 220 260"
    className="w-full h-full object-cover bg-[#E7E4DC] dark:bg-[#141417] text-[#1A1A18] dark:text-[#E5E5E0]"
    aria-label="Stylized monochrome studio portrait"
  >
    <defs>
      <pattern id="portrait-grid" width="16" height="16" patternUnits="userSpaceOnUse">
        <path
          d="M 16 0 L 0 0 0 16"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.08"
          strokeWidth="0.75"
        />
      </pattern>
      <radialGradient id="portrait-halftone" cx="50%" cy="42%" r="55%">
        <stop offset="0%" stopColor="currentColor" stopOpacity="0.16" />
        <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
      </radialGradient>
    </defs>

    <rect width="220" height="260" fill="url(#portrait-grid)" />
    <circle cx="110" cy="108" r="88" fill="url(#portrait-halftone)" />

    {/* Registration corner marks */}
    <path d="M12 22 V12 H22 M198 12 H208 V22 M12 238 V248 H22 M198 248 H208 V238" fill="none" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.2" />

    {/* Shoulders & Jacket Silhouette */}
    <path
      d="M28 260 C34 202, 68 182, 110 182 C152 182, 186 202, 192 260 Z"
      fill="currentColor"
      fillOpacity="0.9"
    />
    <path
      d="M84 184 L110 218 L136 184"
      fill="none"
      stroke="#FAF8F2"
      strokeOpacity="0.5"
      strokeWidth="1.5"
    />

    {/* Neck & Head Contour */}
    <rect x="95" y="148" width="30" height="38" rx="10" fill="currentColor" fillOpacity="0.88" />
    <ellipse cx="110" cy="108" rx="40" ry="50" fill="currentColor" />

    {/* Stylized Hair & Architectural Glasses */}
    <path
      d="M69 96 C69 58, 92 48, 112 48 C136 48, 152 62, 151 94 C143 76, 126 70, 108 71 C89 72, 77 79, 69 96 Z"
      fill="#101012"
      className="dark:fill-[#F3F3F0]"
      fillOpacity="0.92"
    />
    <g stroke="#FAF8F2" className="dark:stroke-[#18181B]" strokeWidth="2.2" fill="none">
      <rect x="78" y="99" width="26" height="17" rx="4" />
      <rect x="116" y="99" width="26" height="17" rx="4" />
      <line x1="104" y1="106" x2="116" y2="106" />
    </g>

    {/* Archive Metadata Stamp */}
    <text
      x="110"
      y="246"
      textAnchor="middle"
      fill="#FAF8F2"
      className="dark:fill-[#18181B]"
      fontSize="8.5"
      fontFamily="monospace"
      letterSpacing="2"
    >
      HM · PUNE 01
    </text>
  </svg>
);

export const AboutDesk: React.FC<AboutDeskProps> = ({ avatarSrc = '/avatar.jpg' }) => {
  const [focused, setFocused] = useState<FocusedArtifact>(null);
  const [sheet, setSheet] = useState<ArchivalSheet>(null);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [copiedMail, setCopiedMail] = useState(false);

  // Telemetry & PR Ledger state
  const [heatmapGreen, setHeatmapGreen] = useState(false);
  const [hoveredCell, setHoveredCell] = useState<{ commits: number; week: number } | null>(null);
  const [prFilter, setPrFilter] = useState<PrCategory>('All');

  // Turntable state
  const [trackIndex, setTrackIndex] = useState(0);
  const [isSpinning, setIsSpinning] = useState(true);
  const [rpm, setRpm] = useState<33 | 45>(33);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Deterministic 20x7 contribution heatmap cells
  const heatmapGrid = useMemo(() => {
    const cols = 20;
    const rows = 7;
    const cells: Array<{ level: number; commits: number; week: number }> = [];
    for (let c = 0; c < cols; c++) {
      for (let r = 0; r < rows; r++) {
        const hash = Math.abs(Math.sin((c + 1) * 12.9898 + (r + 1) * 78.233) * 43758.5453);
        const frac = hash - Math.floor(hash);
        const level = frac < 0.2 ? 0 : frac < 0.48 ? 1 : frac < 0.75 ? 2 : frac < 0.9 ? 3 : 4;
        cells.push({
          level,
          commits: level === 0 ? 0 : level * 3 + ((c + r) % 4),
          week: c + 1,
        });
      }
    }
    return cells;
  }, []);

  const filteredPrs = useMemo(() => {
    if (prFilter === 'All') return PR_LEDGER;
    return PR_LEDGER.filter((pr) => pr.category === prFilter);
  }, [prFilter]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (sheet) setSheet(null);
        else if (focused) setFocused(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [focused, sheet]);

  const currentTrack = VINYL_TRACKS[trackIndex] || VINYL_TRACKS[0];
  const shouldSpin = isSpinning && !prefersReducedMotion;

  const getCellColor = (level: number) => {
    if (heatmapGreen) {
      const greens = ['#1f2421', '#14532d', '#166534', '#16a34a', '#22c55e'];
      return greens[level];
    }
    const greys = ['#222226', '#3a3a40', '#5e5e66', '#9a9aa2', '#e4e4e7'];
    return greys[level];
  };

  const handleCopyMail = (e: React.MouseEvent) => {
    e.stopPropagation();
    soundFX.tick(760);
    navigator.clipboard?.writeText(CONTACT_EMAIL).catch(() => {});
    setCopiedMail(true);
    window.setTimeout(() => setCopiedMail(false), 1800);
  };

  const handleDownloadResume = async (e: React.MouseEvent) => {
    e.stopPropagation();
    soundFX.tick(720);
    try {
      const res = await fetch('/resume.pdf', { method: 'HEAD' });
      const contentType = res.headers.get('content-type') || '';
      if (res.ok && contentType.includes('pdf')) {
        const a = document.createElement('a');
        a.href = '/resume.pdf';
        a.download = 'Resume.pdf';
        document.body.appendChild(a);
        a.click();
        a.remove();
        return;
      }
    } catch {
      // Fallback to generated text summary
    }
    const blob = new Blob(
      [
        [
          'HM STUDIO — DESIGN & MOTION ENGINEERING',
          'Route: PUNE <-> VASAI (18.52°N · 73.85°E)',
          `Email: ${CONTACT_EMAIL}`,
          '',
          'Experience:',
          ...WORK_THE_RECORD.map((w) => `- ${w.company} · ${w.role} (${w.period})`),
        ].join('\n'),
      ],
      { type: 'text/plain;charset=utf-8' }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'HM_Resume.txt';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="relative w-full h-full overflow-y-auto min-[769px]:overflow-hidden overflow-x-hidden flex flex-col min-[769px]:flex-row items-center min-[769px]:justify-center pt-28 pb-16 px-4 min-[769px]:p-0 select-none">
      {/* Top-Edge Gradient Fade Mask for Mobile/Scrollable Viewports */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 right-0 h-28 z-30 min-[769px]:hidden bg-gradient-to-b from-[var(--paper-bg)] via-[var(--paper-bg)]/85 to-transparent"
      />

      {/* Subtle Desk Cutting-Mat Corner Marks */}
      <div className="pointer-events-none hidden min-[769px]:block absolute inset-10 lg:inset-14 border border-dashed border-[var(--border-hairline)] rounded-[28px] opacity-55" />
      <div className="pointer-events-none mb-5 min-[769px]:mb-0 min-[769px]:absolute min-[769px]:top-22 min-[769px]:left-1/2 min-[769px]:-translate-x-1/2 font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[var(--ink-muted)] text-center">
        STUDIO WORKBENCH · CLICK ANY ARTIFACT TO INSPECT
      </div>

      {/* Responsive Stack Wrapper on <=768px; transparent pass-through on desktop */}
      <div className="w-full max-w-[460px] min-[769px]:max-w-none min-[769px]:w-auto flex flex-col min-[769px]:contents items-center gap-6">
        {/* ===================================================================
            ARTIFACT 1: ~2:1 VINTAGE BIO POSTCARD (CENTER OF DESK)
        =================================================================== */}
        <div
          onClick={() => {
            if (focused !== 'postcard') {
              soundFX.paperSwipe();
              setFocused('postcard');
            }
          }}
          className={`relative w-full min-[769px]:w-[min(780px,calc(100vw-6rem))] min-[769px]:max-w-[780px] min-[769px]:aspect-[2/1] rounded-[16px] p-5 sm:p-6 min-[769px]:p-7 bg-[#FAF8F2] text-[#171715] border border-black/12 shadow-[0_24px_60px_rgba(0,0,0,0.14)] dark:bg-[#18181B] dark:text-[#F3F3F0] dark:border-white/10 dark:shadow-[0_28px_70px_rgba(0,0,0,0.6)] transition-all duration-400 ease-out min-[769px]:-translate-y-7 ${
            focused === 'postcard'
              ? 'z-[68] scale-[1.015] min-[769px]:scale-[1.03] rotate-0 cursor-default'
              : 'z-20 rotate-0 min-[769px]:rotate-[1.1deg] hover:rotate-0 hover:scale-[1.01] cursor-pointer'
          }`}
        >
          {/* Realistic SVG Metallic Paperclip gripping top-left edge */}
          <svg
            viewBox="0 0 38 78"
            className="pointer-events-none absolute -top-6 left-5 sm:left-7 w-7 h-14 z-30 drop-shadow-sm"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M11 24 V58 C11 66 27 66 27 58 V14 C27 5 7 5 7 14 V50"
              stroke="#52525B"
              strokeWidth="3.4"
              strokeLinecap="round"
            />
            <path
              d="M11 24 V58 C11 66 27 66 27 58 V14 C27 5 7 5 7 14"
              stroke="#D4D4D8"
              strokeWidth="1.15"
              strokeLinecap="round"
            />
          </svg>

          {/* Two-column vintage postcard grid (stacked on <=768px, 2-col on desktop) */}
          <div className="h-full grid grid-cols-1 min-[769px]:grid-cols-[36%_1fr] gap-5 min-[769px]:gap-7">
            {/* LEFT SIDE: High-contrast B&W Portrait Frame */}
            <div className="flex flex-col justify-between">
              <div className="relative w-full aspect-[4/3] min-[769px]:aspect-auto min-[769px]:h-full rounded-[10px] p-1.5 bg-[#EAE7DF] dark:bg-[#1E1E22] border border-black/12 dark:border-white/10 shadow-inner overflow-hidden">
                <div className="relative w-full h-full rounded-[6px] overflow-hidden bg-neutral-200 dark:bg-[#121215]">
                  {!avatarFailed ? (
                    <img
                      src={avatarSrc}
                      alt="Studio Portrait"
                      onError={() => setAvatarFailed(true)}
                      className="w-full h-full object-cover grayscale contrast-125"
                    />
                  ) : (
                    <MonochromePortraitFallback />
                  )}
                  <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-black/10 dark:ring-white/10" />
                </div>
              </div>
            </div>

            {/* RIGHT SIDE: Postmark, Bio, Social Icon Links, Route & Rectangular CTAs */}
            <div className="flex flex-col justify-between min-w-0 min-[769px]:pl-6 min-[769px]:border-l min-[769px]:border-dashed min-[769px]:border-black/15 dark:min-[769px]:border-white/12">
              {/* Top Row: Postal Cancellation + Circular Postmark + Perforated Stamp */}
              <div className="flex items-start justify-between gap-3 pb-3 border-b border-black/10 dark:border-white/10">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono-tech text-[9.5px] uppercase tracking-widest text-neutral-500 dark:text-neutral-400">
                      POSTCARD · SERIES III
                    </span>
                    <span className="font-mono-tech text-[9px] uppercase px-1.5 py-0.5 rounded-[3px] bg-black/6 dark:bg-white/8 text-neutral-700 dark:text-neutral-300 border border-black/8 dark:border-white/10">
                      PUNE ↔ VASAI
                    </span>
                  </div>
                  <h2 className="mt-1.5 text-[21px] sm:text-[24px] font-semibold tracking-tight text-neutral-900 dark:text-[#F5F5F2] leading-tight">
                    Heet Mehta
                  </h2>
                  <p className="font-mono-tech text-[10px] uppercase text-neutral-500 dark:text-neutral-400 mt-0.5">
                    Design &amp; Systems Engineer · NST Turing + IITM BS
                  </p>
                </div>

                {/* Wavy Cancellation + Circular Postmark Stamp + Dashed Postage Stamp */}
                <div className="relative flex items-center gap-2 shrink-0">
                  {/* Wavy Cancellation Lines */}
                  <svg
                    viewBox="0 0 64 32"
                    className="w-12 h-7 text-neutral-400 dark:text-neutral-500 opacity-75 hidden sm:block"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M2 7 Q 12 2, 22 7 T 42 7 T 62 7 M2 15 Q 12 10, 22 15 T 42 15 T 62 15 M2 23 Q 12 18, 22 23 T 42 23 T 62 23"
                      stroke="currentColor"
                      strokeWidth="1.2"
                    />
                  </svg>

                  {/* Circular Postmark Stamp */}
                  <div
                    className="hidden sm:flex w-13 h-13 rounded-full border border-neutral-500/60 dark:border-white/25 flex-col items-center justify-center text-center -rotate-6 text-neutral-600 dark:text-neutral-300 px-1"
                    title="Pune, India · 18.52°N 73.85°E"
                  >
                    <span className="font-mono-tech text-[7px] font-semibold leading-none tracking-wider">
                      PUNE · IN
                    </span>
                    <span className="w-8 h-[1px] bg-neutral-400/60 dark:bg-white/20 my-0.5" />
                    <span className="font-mono-tech text-[5.5px] leading-tight opacity-85">
                      18.52°N
                      <br />
                      73.85°E
                    </span>
                  </div>

                  {/* Dashed Postage Stamp */}
                  <div className="w-11 h-13 rounded-[3px] border-2 border-dashed border-neutral-400 dark:border-white/25 bg-neutral-900 dark:bg-[#1E1E22] text-[#F5F5F2] flex flex-col items-center justify-between p-1.5">
                    <span className="font-mono-tech text-[7px] opacity-70">2026</span>
                    <span className="font-bold text-[11px] tracking-tighter">HM</span>
                    <span className="font-mono-tech text-[6.5px] opacity-70">1ST</span>
                  </div>
                </div>
              </div>

              {/* Bio + Icon Links Row */}
              <div className="py-3 space-y-3">
                <p className="text-[13px] sm:text-[13.5px] leading-[1.58] text-neutral-700 dark:text-neutral-300">
                  Building tactile software, WebGL interfaces, and unconventional brand stages where engineering precision meets physical warmth.
                </p>

                {/* Clean Icon Links: GitHub, LinkedIn, X/Mail, Resume */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <a
                    href="https://github.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => {
                      e.stopPropagation();
                      soundFX.tick(680);
                    }}
                    title="GitHub"
                    aria-label="GitHub"
                    className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-[4px] border border-black/12 dark:border-white/10 bg-black/[0.03] dark:bg-white/[0.04] hover:bg-black/8 dark:hover:bg-white/10 text-neutral-800 dark:text-neutral-200 font-mono-tech text-[9.5px] uppercase transition cursor-pointer"
                  >
                    <svg viewBox="0 0 24 24" className="w-3 h-3 fill-current" aria-hidden="true">
                      <path d="M12 1.5C6.2 1.5 1.5 6.2 1.5 12c0 4.65 3.01 8.58 7.19 9.97.52.1.71-.23.71-.5 0-.25-.01-1.08-.01-1.95-2.92.64-3.54-1.24-3.54-1.24-.48-1.21-1.17-1.53-1.17-1.53-.96-.65.07-.64.07-.64 1.06.08 1.62 1.09 1.62 1.09.94 1.61 2.47 1.15 3.07.88.1-.68.37-1.15.67-1.41-2.33-.27-4.79-1.17-4.79-5.19 0-1.15.41-2.09 1.09-2.82-.11-.27-.47-1.34.1-2.79 0 0 .89-.28 2.91 1.08A10.1 10.1 0 0 1 12 6.84c.9 0 1.81.12 2.66.36 2.02-1.36 2.91-1.08 2.91-1.08.57 1.45.21 2.52.1 2.79.68.73 1.09 1.67 1.09 2.82 0 4.03-2.46 4.92-4.8 5.18.38.33.72.97.72 1.96 0 1.41-.01 2.55-.01 2.9 0 .28.19.61.72.5A10.52 10.52 0 0 0 22.5 12c0-5.8-4.7-10.5-10.5-10.5Z" />
                    </svg>
                    <span>GitHub</span>
                  </a>

                  <a
                    href="https://linkedin.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => {
                      e.stopPropagation();
                      soundFX.tick(680);
                    }}
                    title="LinkedIn"
                    aria-label="LinkedIn"
                    className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-[4px] border border-black/12 dark:border-white/10 bg-black/[0.03] dark:bg-white/[0.04] hover:bg-black/8 dark:hover:bg-white/10 text-neutral-800 dark:text-neutral-200 font-mono-tech text-[9.5px] uppercase transition cursor-pointer"
                  >
                    <svg viewBox="0 0 24 24" className="w-3 h-3 fill-current" aria-hidden="true">
                      <path d="M4.98 3.5a2.15 2.15 0 1 1 0 4.3 2.15 2.15 0 0 1 0-4.3ZM3.1 9.5h3.76V21H3.1V9.5Zm6.12 0h3.6v1.57h.05c.5-.95 1.73-1.95 3.56-1.95 3.81 0 4.51 2.5 4.51 5.76V21h-3.76v-5.41c0-1.29-.02-2.95-1.8-2.95-1.8 0-2.08 1.4-2.08 2.86V21H9.22V9.5Z" />
                    </svg>
                    <span>LinkedIn</span>
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyMail}
                    title={`Copy ${CONTACT_EMAIL}`}
                    aria-label="Copy Email"
                    className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-[4px] border border-black/12 dark:border-white/10 bg-black/[0.03] dark:bg-white/[0.04] hover:bg-black/8 dark:hover:bg-white/10 text-neutral-800 dark:text-neutral-200 font-mono-tech text-[9.5px] uppercase transition cursor-pointer"
                  >
                    {copiedMail ? (
                      <Check size={12} className="text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <Mail size={12} />
                    )}
                    <span>{copiedMail ? 'Copied' : 'X / Mail'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadResume}
                    title="Download Resume"
                    aria-label="Download Resume"
                    className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-[4px] border border-black/12 dark:border-white/10 bg-black/[0.03] dark:bg-white/[0.04] hover:bg-black/8 dark:hover:bg-white/10 text-neutral-800 dark:text-neutral-200 font-mono-tech text-[9.5px] uppercase transition cursor-pointer"
                  >
                    <Download size={12} />
                    <span>Resume</span>
                  </button>
                </div>
              </div>

              {/* Postcard Action Controls: Sharp Rectangular `About me` + `ON FILE` + `THE RECORD` */}
              <div className="pt-3 border-t border-black/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    soundFX.paperSwipe();
                    setFocused('postcard');
                    setSheet('letter');
                  }}
                  className="inline-flex items-center gap-2 h-9 px-4 rounded-[4px] bg-[#141414] text-[#FAF8F2] hover:bg-neutral-800 dark:bg-[#F3F3F0] dark:text-[#141414] dark:hover:bg-[#E4E4E7] text-[12px] font-medium active:scale-95 transition cursor-pointer"
                >
                  <FileText size={13.5} />
                  <span>About me</span>
                </button>

                <div className="flex items-center gap-2">
                  {/* ON FILE — Verified Achievements */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      soundFX.paperSwipe();
                      setFocused('postcard');
                      setSheet('awards');
                    }}
                    title="On File — Verified Achievements"
                    className="inline-flex items-center gap-1.5 h-9 px-3 rounded-[4px] border border-black/14 dark:border-white/10 bg-black/[0.04] hover:bg-black/10 dark:bg-[#1E1E22] dark:hover:bg-white/10 text-neutral-800 dark:text-neutral-200 font-mono-tech text-[10px] uppercase transition cursor-pointer"
                  >
                    <Trophy size={13} className="text-amber-600 dark:text-amber-400" />
                    <span>ON FILE</span>
                  </button>

                  {/* THE RECORD — Evidence-Backed Skills Matrix */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      soundFX.paperSwipe();
                      setFocused('postcard');
                      setSheet('work');
                    }}
                    title="The Record — Evidence-Backed Skills Matrix"
                    className="inline-flex items-center gap-1.5 h-9 px-3 rounded-[4px] border border-black/14 dark:border-white/10 bg-black/[0.04] hover:bg-black/10 dark:bg-[#1E1E22] dark:hover:bg-white/10 text-neutral-800 dark:text-neutral-200 font-mono-tech text-[10px] uppercase transition cursor-pointer"
                  >
                    <Briefcase size={13} className="text-neutral-700 dark:text-neutral-300" />
                    <span>THE RECORD</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ===================================================================
            ARTIFACT 2: MATTE-BLACK TELEMETRY HARDWARE CARD (BOTTOM-LEFT)
        =================================================================== */}
        <div
          onClick={() => {
            soundFX.tick(620);
            setFocused('telemetry');
          }}
          className="relative w-full min-[769px]:fixed min-[769px]:bottom-6 lg:bottom-8 min-[769px]:left-6 lg:left-10 min-[769px]:w-[252px] lg:w-[272px] p-4 rounded-[18px] bg-[#161619] dark:bg-[#18181B] text-[#F3F3F0] border border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_22px_54px_rgba(0,0,0,0.42)] min-[769px]:-rotate-[4.5deg] min-[769px]:hover:-rotate-[1.5deg] min-[769px]:hover:scale-[1.02] transition-all duration-300 z-[25] cursor-pointer"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="font-mono-tech text-[9.5px] uppercase tracking-wider text-neutral-300">
                TELEMETRY · COMMITS
              </span>
            </div>

            {/* Color Toggle (monochrome <-> GitHub green) */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                soundFX.tick(780);
                setHeatmapGreen((g) => !g);
              }}
              title="Toggle monochrome / GitHub green heatmap"
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-[4px] font-mono-tech text-[9px] uppercase transition cursor-pointer ${
                heatmapGreen
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : 'bg-white/8 text-neutral-300 border border-white/10 hover:bg-white/14'
              }`}
            >
              <Palette size={10.5} />
              <span>{heatmapGreen ? 'GREEN' : 'MONO'}</span>
            </button>
          </div>

          {/* Recessed dark bevel container for Contribution Heatmap Matrix */}
          <div className="p-2 rounded-[10px] bg-[#0E0E11] border border-white/6 shadow-inner">
            <div
              className="grid gap-[3px]"
              style={{ gridTemplateColumns: 'repeat(20, minmax(0, 1fr))' }}
            >
              {heatmapGrid.map((cell, idx) => (
                <div
                  key={idx}
                  onMouseEnter={() => setHoveredCell(cell)}
                  onMouseLeave={() => setHoveredCell(null)}
                  className="aspect-square rounded-[2px] transition-colors duration-200"
                  style={{ backgroundColor: getCellColor(cell.level) }}
                />
              ))}
            </div>
          </div>

          {/* Bottom stats readout + PR Ledger cue */}
          <div className="mt-3 pt-2.5 border-t border-white/10 flex items-center justify-between font-mono-tech text-[9.5px] text-neutral-400">
            <span className="truncate">
              {hoveredCell
                ? `${hoveredCell.commits} COMMITS · WK ${hoveredCell.week}`
                : '1,482 COMMITS · 5 PRS'}
            </span>
            <span className="text-neutral-200 shrink-0">INSPECT →</span>
          </div>
        </div>

        {/* ===================================================================
            ARTIFACT 3: HARDWARE VINYL TURNTABLE WIDGET (BOTTOM-RIGHT)
        =================================================================== */}
        <div
          onClick={() => {
            soundFX.tick(520);
            setFocused('turntable');
          }}
          className="relative w-full min-[769px]:fixed min-[769px]:bottom-6 lg:bottom-8 min-[769px]:right-6 lg:right-10 min-[769px]:w-[252px] lg:w-[272px] p-4 rounded-[18px] bg-[#161619] dark:bg-[#1E1E22] text-[#F4F4F0] border border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_22px_54px_rgba(0,0,0,0.44)] min-[769px]:rotate-[4deg] min-[769px]:hover:rotate-[1deg] min-[769px]:hover:scale-[1.02] transition-all duration-300 z-[25] cursor-pointer"
        >
          <div className="flex items-center justify-between mb-2.5">
            <div className="flex items-center gap-2 font-mono-tech text-[9.5px] uppercase text-neutral-300">
              <Disc3
                size={12.5}
                className={shouldSpin ? 'text-amber-400 animate-spin' : 'text-neutral-500'}
              />
              <span>NOW SPINNING</span>
            </div>
            <span className="font-mono-tech text-[9px] text-neutral-400">{rpm} RPM</span>
          </div>

          {/* Platter + Concentric Micro-Grooves + Specular Sheen + Metallic Tonearm */}
          <div className="relative flex items-center justify-center py-2">
            {/* Recessed Matte Platter Well */}
            <div className="relative w-30 h-30 rounded-full bg-[#0A0A0C] border border-white/10 shadow-[inset_0_2px_10px_rgba(0,0,0,0.9)] flex items-center justify-center">
              <div
                className={`relative w-28 h-28 rounded-full bg-[#0E0E10] border border-[#27272B] flex items-center justify-center ${
                  shouldSpin
                    ? rpm === 45
                      ? 'animate-vinyl-spin-fast'
                      : 'animate-vinyl-spin'
                    : ''
                }`}
              >
                {/* Concentric Micro-Grooves */}
                <div className="absolute inset-1.5 rounded-full border border-white/[0.07]" />
                <div className="absolute inset-3 rounded-full border border-white/[0.05]" />
                <div className="absolute inset-4.5 rounded-full border border-white/[0.08]" />
                <div className="absolute inset-6 rounded-full border border-white/[0.05]" />
                <div className="absolute inset-7.5 rounded-full border border-white/[0.08]" />
                <div className="absolute inset-9 rounded-full border border-white/[0.05]" />
                {/* Radial Specular Sheen */}
                <div
                  className="absolute inset-0 rounded-full opacity-25 pointer-events-none"
                  style={{
                    background:
                      'conic-gradient(from 28deg, transparent 0deg, rgba(255,255,255,0.65) 28deg, transparent 62deg, transparent 180deg, rgba(255,255,255,0.5) 208deg, transparent 242deg)',
                  }}
                />
                {/* Center Record Label */}
                <div
                  className="relative w-10 h-10 rounded-full flex flex-col items-center justify-center text-white font-mono-tech shadow-md ring-1 ring-black/40"
                  style={{ backgroundColor: currentTrack.labelColor }}
                >
                  <span className="text-[5.5px] opacity-85">SIDE A</span>
                  <div className="w-2 h-2 rounded-full bg-[#101012] border border-white/25 my-0.5" />
                  <span className="text-[5.5px] opacity-85">{rpm}</span>
                </div>
              </div>
            </div>

            {/* Metallic Tonearm with Pivot Assembly, Counterweight & Headshell */}
            <div
              className="pointer-events-none absolute top-1.5 right-4 origin-[14px_18px] transition-transform duration-500"
              style={{
                transform: isSpinning ? 'rotate(21deg)' : 'rotate(2deg)',
              }}
            >
              {/* Counterweight stub */}
              <div className="w-3 h-2.5 rounded-[2px] bg-gradient-to-b from-neutral-300 to-neutral-600 mx-auto mb-0.5 border border-black/40" />
              {/* Pivot gimbal housing */}
              <div className="w-5 h-5 rounded-full bg-gradient-to-br from-neutral-300 via-neutral-500 to-neutral-700 border border-neutral-800 shadow-md flex items-center justify-center mx-auto">
                <div className="w-1.5 h-1.5 rounded-full bg-neutral-900" />
              </div>
              {/* Arm tube */}
              <div className="w-[2.5px] h-14 bg-gradient-to-r from-neutral-300 to-neutral-500 mx-auto rounded-full shadow-xs" />
              {/* Angled Headshell & Cartridge */}
              <div className="w-2.5 h-4 -mt-0.5 mx-auto rotate-12 rounded-[2px] bg-neutral-300 border border-neutral-700 flex flex-col items-center justify-end pb-0.5">
                <div className="w-1 h-1 rounded-full bg-amber-400" />
              </div>
            </div>
          </div>

          {/* Track Metadata & Mono Telemetry */}
          <div className="mt-2 pt-2.5 border-t border-white/10 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-[12px] font-medium text-[#F5F5F2] truncate">
                  {currentTrack.title}
                </div>
                <div className="font-mono-tech text-[9px] text-neutral-400 truncate">
                  {currentTrack.artist}
                </div>
              </div>
              <span className="font-mono-tech text-[9px] text-neutral-400 shrink-0">
                {currentTrack.duration}
              </span>
            </div>
            <div className="pt-1.5 border-t border-white/6 font-mono-tech text-[8.5px] uppercase tracking-wider text-emerald-400/90 truncate">
              CURRENTLY: BUILDING · LEARNING · SEEKING
            </div>
          </div>
        </div>
      </div>

      {/* ===================================================================
          INSPECT MODAL: POSTCARD FOCUS CLOSE BUTTON
      =================================================================== */}
      {focused === 'postcard' && !sheet && (
        <>
          <div
            className="fixed inset-0 z-[62] transition-opacity duration-300"
            style={{ backgroundColor: 'var(--backdrop-dim)' }}
            onClick={() => setFocused(null)}
          />
          <button
            type="button"
            onClick={() => {
              soundFX.tick(500);
              setFocused(null);
            }}
            aria-label="Close inspected postcard"
            className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[70] w-11 h-11 rounded-full bg-[var(--surface-elevated)] text-[var(--ink-primary)] border border-[var(--border-hairline)] shadow-[0_10px_30px_rgba(0,0,0,0.25)] flex items-center justify-center hover:scale-110 active:scale-95 transition cursor-pointer"
          >
            <X size={17} />
          </button>
        </>
      )}

      {/* ===================================================================
          INSPECT MODAL: TELEMETRY + FILTERABLE OPEN SOURCE PR LEDGER
      =================================================================== */}
      {focused === 'telemetry' && !sheet && (
        <div
          className="fixed inset-0 z-[78] flex items-center justify-center p-4 sm:p-6"
          style={{ backgroundColor: 'var(--backdrop-dim)' }}
          onClick={() => setFocused(null)}
        >
          <div
            className="relative w-full max-w-[660px] max-h-[84vh] overflow-y-auto overflow-x-hidden rounded-[20px] bg-[#18181B] text-[#F3F3F0] border border-white/10 shadow-[0_32px_90px_rgba(0,0,0,0.68)] p-6 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-white/10">
              <div>
                <div className="flex items-center gap-2 font-mono-tech text-[10px] uppercase tracking-[0.16em] text-neutral-400">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span>TELEMETRY &amp; OPEN SOURCE LEDGER</span>
                </div>
                <h3 className="mt-1.5 text-[22px] sm:text-[26px] font-semibold tracking-tight text-[#F5F5F2]">
                  Commit Activity &amp; Upstream PRs
                </h3>
              </div>

              <button
                type="button"
                onClick={() => {
                  soundFX.tick(500);
                  setFocused(null);
                }}
                aria-label="Close telemetry modal"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/18 text-neutral-200 flex items-center justify-center transition cursor-pointer shrink-0"
              >
                <X size={16} />
              </button>
            </div>

            {/* Contribution Heatmap Section */}
            <div className="mt-5 p-4 rounded-[14px] bg-[#121215] border border-white/10">
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="font-mono-tech text-[10px] uppercase text-neutral-400">
                  {hoveredCell
                    ? `${hoveredCell.commits} COMMITS · WEEK ${hoveredCell.week}`
                    : '1,482 CONTRIBUTIONS · LAST 20 WEEKS'}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    soundFX.tick(780);
                    setHeatmapGreen((g) => !g);
                  }}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] font-mono-tech text-[9.5px] uppercase transition cursor-pointer ${
                    heatmapGreen
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : 'bg-white/10 text-neutral-300 border border-white/10 hover:bg-white/15'
                  }`}
                >
                  <Palette size={11} />
                  <span>{heatmapGreen ? 'GREEN' : 'MONO'}</span>
                </button>
              </div>

              <div
                className="grid gap-1"
                style={{ gridTemplateColumns: 'repeat(20, minmax(0, 1fr))' }}
              >
                {heatmapGrid.map((cell, idx) => (
                  <div
                    key={idx}
                    onMouseEnter={() => setHoveredCell(cell)}
                    onMouseLeave={() => setHoveredCell(null)}
                    className="aspect-square rounded-[3px] transition-colors duration-200"
                    style={{ backgroundColor: getCellColor(cell.level) }}
                  />
                ))}
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2.5 pt-3 border-t border-white/10">
                <div className="p-2.5 rounded-[10px] bg-white/[0.04] border border-white/8">
                  <div className="font-mono-tech text-[9px] text-neutral-400">STREAK</div>
                  <div className="text-[14px] font-semibold mt-0.5">48 Days</div>
                </div>
                <div className="p-2.5 rounded-[10px] bg-white/[0.04] border border-white/8">
                  <div className="font-mono-tech text-[9px] text-neutral-400">STACK</div>
                  <div className="text-[14px] font-semibold mt-0.5">TS / GLSL</div>
                </div>
                <div className="p-2.5 rounded-[10px] bg-white/[0.04] border border-white/8">
                  <div className="font-mono-tech text-[9px] text-neutral-400">UPTIME</div>
                  <div className="text-[14px] font-semibold mt-0.5">99.94%</div>
                </div>
              </div>
            </div>

            {/* Filterable Open Source PR Ledger */}
            <div className="mt-6">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-3.5">
                <div className="flex items-center gap-2 font-mono-tech text-[10px] uppercase tracking-wider text-neutral-300">
                  <GitPullRequest size={13} className="text-emerald-400" />
                  <span>OPEN SOURCE PR LEDGER</span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {(['All', 'Tooling & Checks', 'Docs & Analysis'] as PrCategory[]).map(
                    (cat) => {
                      const active = prFilter === cat;
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => {
                            soundFX.tick(680);
                            setPrFilter(cat);
                          }}
                          className={`px-2.5 py-1 rounded-[4px] font-mono-tech text-[9.5px] uppercase transition cursor-pointer ${
                            active
                              ? 'bg-[#F3F3F0] text-[#141414] font-semibold'
                              : 'bg-[#1E1E22] text-neutral-300 border border-white/10 hover:bg-white/10'
                          }`}
                        >
                          {cat}
                        </button>
                      );
                    }
                  )}
                </div>
              </div>

              <div className="divide-y divide-white/10 border border-white/10 rounded-[12px] bg-[#1E1E22] overflow-hidden">
                {filteredPrs.map((pr) => (
                  <div
                    key={pr.id}
                    className="p-3.5 hover:bg-white/[0.04] transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono-tech text-[10px] text-emerald-400">
                          {pr.number}
                        </span>
                        <span className="font-mono-tech text-[10px] text-neutral-400">
                          {pr.repo}
                        </span>
                        <span className="font-mono-tech text-[8.5px] px-1.5 py-0.5 rounded-[3px] bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                          {pr.status}
                        </span>
                      </div>
                      <div className="mt-1 text-[13.5px] font-medium text-[#F5F5F2]">
                        {pr.title}
                      </div>
                      <div className="mt-0.5 text-[12px] text-neutral-400">{pr.impact}</div>
                    </div>

                    <span className="self-start sm:self-center shrink-0 font-mono-tech text-[9px] uppercase px-2 py-1 rounded-[4px] bg-white/[0.06] border border-white/10 text-neutral-300">
                      {pr.category}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================
          INSPECT MODAL: HARDWARE TURNTABLE DECK
      =================================================================== */}
      {focused === 'turntable' && !sheet && (
        <div
          className="fixed inset-0 z-[78] flex items-center justify-center p-4 sm:p-6"
          style={{ backgroundColor: 'var(--backdrop-dim)' }}
          onClick={() => setFocused(null)}
        >
          <div
            className="relative w-full max-w-[460px] rounded-[22px] bg-[#18181B] text-[#F4F4F0] border border-white/10 shadow-[0_32px_90px_rgba(0,0,0,0.7)] p-6 sm:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 font-mono-tech text-[10px] uppercase text-neutral-300">
                <Disc3
                  size={14}
                  className={shouldSpin ? 'text-amber-400 animate-spin' : 'text-neutral-500'}
                />
                <span>NOW SPINNING · {rpm === 33 ? '33⅓' : '45'} RPM</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    soundFX.tick(700);
                    setRpm((r) => (r === 33 ? 45 : 33));
                  }}
                  className="px-2.5 py-1 rounded-[4px] bg-[#1E1E22] border border-white/10 font-mono-tech text-[9.5px] text-neutral-200 hover:bg-white/12 cursor-pointer"
                >
                  {rpm === 33 ? '33⅓' : '45'} RPM
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundFX.tick(500);
                    setFocused(null);
                  }}
                  aria-label="Close turntable modal"
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/18 text-neutral-200 flex items-center justify-center transition cursor-pointer"
                >
                  <X size={15} />
                </button>
              </div>
            </div>

            {/* Large Platter + Concentric Micro-Grooves + Specular Sheen + Tonearm */}
            <div className="relative flex items-center justify-center py-4 rounded-[16px] bg-[#111114] border border-white/8">
              <div className="relative w-52 h-52 rounded-full bg-[#09090B] border border-white/10 shadow-[inset_0_4px_16px_rgba(0,0,0,0.9)] flex items-center justify-center">
                <div
                  className={`relative w-48 h-48 rounded-full bg-[#0D0D0F] border-2 border-[#27272B] flex items-center justify-center ${
                    shouldSpin
                      ? rpm === 45
                        ? 'animate-vinyl-spin-fast'
                        : 'animate-vinyl-spin'
                      : ''
                  }`}
                >
                  <div className="absolute inset-2 rounded-full border border-white/[0.08]" />
                  <div className="absolute inset-4 rounded-full border border-white/[0.05]" />
                  <div className="absolute inset-6 rounded-full border border-white/[0.08]" />
                  <div className="absolute inset-8 rounded-full border border-white/[0.05]" />
                  <div className="absolute inset-10 rounded-full border border-white/[0.08]" />
                  <div className="absolute inset-12 rounded-full border border-white/[0.05]" />
                  <div className="absolute inset-14 rounded-full border border-white/[0.07]" />
                  <div
                    className="absolute inset-0 rounded-full opacity-25 pointer-events-none"
                    style={{
                      background:
                        'conic-gradient(from 25deg, transparent 0deg, rgba(255,255,255,0.7) 30deg, transparent 65deg, transparent 180deg, rgba(255,255,255,0.55) 210deg, transparent 245deg)',
                    }}
                  />
                  <div
                    className="relative w-16 h-16 rounded-full flex flex-col items-center justify-center text-white font-mono-tech shadow-md ring-1 ring-black/40"
                    style={{ backgroundColor: currentTrack.labelColor }}
                  >
                    <span className="text-[7.5px] opacity-85">SIDE A</span>
                    <div className="w-2.5 h-2.5 rounded-full bg-[#101012] border border-white/25 my-0.5" />
                    <span className="text-[7.5px] opacity-85">{rpm}</span>
                  </div>
                </div>
              </div>

              {/* Metallic Tonearm Assembly */}
              <div
                className="pointer-events-none absolute top-4 right-7 origin-[16px_22px] transition-transform duration-500"
                style={{
                  transform: isSpinning ? 'rotate(22deg)' : 'rotate(2deg)',
                }}
              >
                <div className="w-3.5 h-3 rounded-[2px] bg-gradient-to-b from-neutral-300 to-neutral-600 mx-auto mb-0.5 border border-black/40" />
                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-neutral-300 via-neutral-500 to-neutral-700 border border-neutral-800 shadow-md flex items-center justify-center mx-auto">
                  <div className="w-2 h-2 rounded-full bg-neutral-900" />
                </div>
                <div className="w-[3px] h-28 bg-gradient-to-r from-neutral-300 to-neutral-500 mx-auto rounded-full" />
                <div className="w-3 h-5 -mt-0.5 mx-auto rotate-12 rounded-[2px] bg-neutral-300 border border-neutral-700 flex flex-col items-center justify-end pb-0.5">
                  <div className="w-1 h-1 rounded-full bg-amber-400" />
                </div>
              </div>
            </div>

            {/* Track Details + Controls */}
            <div className="mt-4 pt-3.5 border-t border-white/10 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-[14px] font-medium text-[#F5F5F2] truncate">
                  {currentTrack.title}
                </div>
                <div className="font-mono-tech text-[10px] text-neutral-400 truncate">
                  {currentTrack.artist} · {currentTrack.album}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    soundFX.tick(600);
                    setIsSpinning((s) => !s);
                  }}
                  className="w-9 h-9 rounded-[6px] bg-[#F3F3F0] text-[#141414] flex items-center justify-center hover:scale-105 transition cursor-pointer"
                  title={isSpinning ? 'Lift tonearm' : 'Drop tonearm'}
                >
                  {isSpinning ? <Pause size={14} /> : <Play size={14} />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundFX.tick(680);
                    const nextIdx = (trackIndex + 1) % VINYL_TRACKS.length;
                    setTrackIndex(nextIdx);
                    setRpm(VINYL_TRACKS[nextIdx].rpm);
                  }}
                  className="w-9 h-9 rounded-[6px] bg-[#1E1E22] border border-white/10 text-[#F3F3F0] flex items-center justify-center hover:bg-white/12 transition cursor-pointer"
                  title="Swap record"
                >
                  <SkipForward size={14} />
                </button>
              </div>
            </div>

            <div className="mt-3 pt-2.5 border-t border-white/8 flex items-center justify-between font-mono-tech text-[9.5px] uppercase tracking-wider text-emerald-400">
              <span>CURRENTLY: BUILDING · LEARNING · SEEKING</span>
              <span className="text-neutral-400">{currentTrack.duration}</span>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================
          ARCHIVAL DOCUMENT MODALS FROM POSTCARD:
          1. THE LETTER : (About me)
          2. ON FILE : (Verified Achievements)
          3. THE RECORD : (Evidence-Backed Skills Matrix + Experience)
      =================================================================== */}
      {sheet && (
        <div
          className="fixed inset-0 z-[78] flex items-center justify-center p-4 sm:p-6"
          style={{ backgroundColor: 'var(--backdrop-dim)' }}
          onClick={() => setSheet(null)}
        >
          <div
            className="relative w-full max-w-[660px] max-h-[82vh] overflow-y-auto overflow-x-hidden rounded-[22px] bg-[#FAF9F5] text-[#151515] border border-black/10 shadow-[0_30px_90px_rgba(0,0,0,0.32)] dark:bg-[#18181B] dark:text-[#F3F3F0] dark:border-white/10 dark:shadow-[0_30px_90px_rgba(0,0,0,0.7)] p-6 sm:p-10"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top-right × Close Button */}
            <button
              type="button"
              onClick={() => {
                soundFX.tick(500);
                setSheet(null);
              }}
              className="sticky top-0 float-right w-9 h-9 rounded-full bg-neutral-200/80 hover:bg-neutral-300/80 text-neutral-800 dark:bg-white/10 dark:hover:bg-white/18 dark:text-neutral-200 flex items-center justify-center transition cursor-pointer"
              aria-label="Close document"
            >
              <X size={16} />
            </button>

            {/* 1. THE LETTER : */}
            {sheet === 'letter' && (
              <div>
                <div className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-neutral-500 dark:text-neutral-400 mb-2">
                  THE LETTER :
                </div>
                <h2 className="text-[28px] sm:text-[38px] font-semibold tracking-tight text-neutral-900 dark:text-[#F5F5F2] mb-6">
                  Making software you can almost feel.
                </h2>
                <div className="space-y-4 text-[15px] leading-[1.7] text-neutral-700 dark:text-neutral-300">
                  <p>
                    Hey — I&apos;m Heet Mehta, a design &amp; systems engineer splitting time between Pune and Vasai (NST Turing + IITM BS), building tactile software and fast developer tooling.
                  </p>
                  <p>
                    I grew up taking apart handheld consoles, tape decks, and paper zines. Somewhere along the way, web software got extraordinarily capable yet strangely weightless. My work sits right at the seam between industrial design intuition and low-level browser rendering — GLSL shaders, spring physics, WebGL hardware twins, and interfaces that reward curiosity.
                  </p>
                  <p>
                    Whether I&apos;m shipping open-source tooling checks, polishing an interactive stage in the Lab, or collaborating on an internship team, the goal never changes: leave behind something unmistakably human.
                  </p>
                </div>

                <div className="mt-8 pt-6 border-t border-neutral-200 dark:border-white/10 flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <div className="font-handwriting text-[34px] text-neutral-900 dark:text-[#F5F5F2] leading-none">
                      Heet Mehta
                    </div>
                    <div className="font-mono-tech text-[10px] uppercase text-neutral-400 dark:text-neutral-500 mt-1">
                      FILED IN PUNE · 2026
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        soundFX.tick(640);
                        setSheet('work');
                      }}
                      className="px-3.5 py-1.5 rounded-[4px] bg-neutral-200/80 hover:bg-neutral-300/80 text-neutral-700 dark:bg-[#1E1E22] dark:hover:bg-white/12 dark:text-neutral-200 dark:border dark:border-white/10 font-mono-tech text-[10px] uppercase cursor-pointer"
                    >
                      THE RECORD →
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* 2. ON FILE : (Verified Achievements) */}
            {sheet === 'awards' && (
              <div>
                <div className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-neutral-500 dark:text-neutral-400 mb-2">
                  ON FILE · VERIFIED ACHIEVEMENTS
                </div>
                <h2 className="text-[28px] sm:text-[38px] font-semibold tracking-tight text-neutral-900 dark:text-[#F5F5F2] mb-6">
                  Selected honors &amp; index.
                </h2>

                <div className="divide-y divide-neutral-200 border-t border-b border-neutral-200 dark:divide-white/10 dark:border-white/10">
                  {AWARDS_ON_FILE.map((item) => (
                    <div
                      key={item.id}
                      className="group py-3.5 px-2 sm:px-3 -mx-2 sm:-mx-3 rounded-xl hover:bg-neutral-200/60 dark:hover:bg-white/6 transition-colors duration-150 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                          <span className="font-mono-tech text-[11px] text-neutral-400 dark:text-neutral-500">
                            {item.year}
                          </span>
                          <span className="font-semibold text-[14.5px] text-neutral-900 dark:text-[#F5F5F2]">
                            {item.organization}
                          </span>
                          <span className="text-neutral-400 dark:text-neutral-600">·</span>
                          <span className="text-[13.5px] text-neutral-600 dark:text-neutral-300">
                            {item.recognition}
                          </span>
                        </div>
                        <div className="text-[12.5px] text-neutral-500 dark:text-neutral-400 sm:pl-11 mt-0.5">
                          Project: {item.project}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        {item.tags.map((t) => (
                          <span
                            key={t}
                            className="font-mono-tech text-[9.5px] uppercase px-2.5 py-0.5 rounded-[4px] bg-neutral-200/80 group-hover:bg-neutral-900 group-hover:text-white text-neutral-600 dark:bg-[#1E1E22] dark:border dark:border-white/10 dark:text-neutral-300 dark:group-hover:bg-[#F3F3F0] dark:group-hover:text-[#141414] transition-colors duration-150"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 3. THE RECORD : (Evidence-Backed Skills Matrix + Work History) */}
            {sheet === 'work' && (
              <div>
                <div className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-neutral-500 dark:text-neutral-400 mb-2">
                  THE RECORD · EVIDENCE-BACKED SKILLS MATRIX
                </div>
                <h2 className="text-[28px] sm:text-[38px] font-semibold tracking-tight text-neutral-900 dark:text-[#F5F5F2] mb-6">
                  Capabilities &amp; work history.
                </h2>

                {/* Evidence-Backed Skills Matrix */}
                <div className="grid grid-cols-1 gap-3 mb-7">
                  {SKILLS_MATRIX.map((skill) => (
                    <div
                      key={skill.domain}
                      className="p-4 rounded-[12px] bg-black/[0.03] border border-black/10 dark:bg-[#1E1E22] dark:border-white/10"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[14.5px] font-semibold text-neutral-900 dark:text-[#F5F5F2]">
                          {skill.domain}
                        </span>
                        <span className="font-mono-tech text-[9px] uppercase px-2 py-0.5 rounded-[3px] bg-emerald-600/12 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300 border border-emerald-600/20 dark:border-emerald-500/30">
                          {skill.level}
                        </span>
                      </div>
                      <p className="mt-1.5 text-[12.5px] leading-relaxed text-neutral-600 dark:text-neutral-300">
                        {skill.evidence}
                      </p>
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {skill.stack.map((tech) => (
                          <span
                            key={tech}
                            className="font-mono-tech text-[9px] uppercase px-2 py-0.5 rounded-[3px] bg-black/[0.05] text-neutral-700 dark:bg-white/[0.06] dark:text-neutral-300"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Experience Timeline */}
                <div className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-neutral-500 dark:text-neutral-400 mb-3 flex items-center gap-1.5">
                  <ExternalLink size={11} />
                  <span>EXPERIENCE LEDGER</span>
                </div>
                <div className="divide-y divide-neutral-200 border-t border-b border-neutral-200 dark:divide-white/10 dark:border-white/10">
                  {WORK_THE_RECORD.map((wk) => (
                    <div
                      key={wk.id}
                      className="group py-4 px-2.5 sm:px-3.5 -mx-2.5 sm:-mx-3.5 rounded-2xl hover:bg-neutral-200/60 dark:hover:bg-white/6 transition-colors duration-150"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1.5">
                        <div>
                          <span className="text-[15.5px] font-semibold text-neutral-900 dark:text-[#F5F5F2]">
                            {wk.company}
                          </span>
                          <span className="mx-2 text-neutral-300 dark:text-neutral-600">/</span>
                          <span className="text-[13.5px] font-medium text-neutral-700 dark:text-neutral-300">
                            {wk.role}
                          </span>
                        </div>
                        <span className="font-mono-tech text-[10.5px] uppercase text-neutral-500 dark:text-neutral-400">
                          {wk.period}
                        </span>
                      </div>

                      <p className="text-[13.5px] leading-[1.6] text-neutral-600 dark:text-neutral-300 mb-3">
                        {wk.summary}
                      </p>

                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono-tech text-[10px] uppercase text-neutral-400 dark:text-neutral-500">
                          {wk.location}
                        </span>
                        <div className="flex flex-wrap items-center gap-1.5">
                          {wk.tags.map((tag) => (
                            <span
                              key={tag}
                              className="font-mono-tech text-[9.5px] uppercase px-2.5 py-0.5 rounded-[4px] bg-neutral-200/80 group-hover:bg-neutral-900 group-hover:text-white text-neutral-600 dark:bg-[#1E1E22] dark:border dark:border-white/10 dark:text-neutral-300 dark:group-hover:bg-[#F3F3F0] dark:group-hover:text-[#141414] transition-colors duration-150"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
