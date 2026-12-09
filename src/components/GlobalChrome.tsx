import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PROJECTS } from '../data/siteData';
import { RouteKey, SystemToastEvent, ThemeMode } from '../types';
import { ScrambleText } from './AmbientCanvas';
import { soundFX } from '../utils/sound';

export interface NavigateOptions {
  workSlug?: string;
  labCode?: string;
  writingSlug?: string;
}

export interface GlobalChromeProps {
  activeRoute: RouteKey;
  onNavigate: (route: RouteKey, options?: NavigateOptions) => void;
  themeMode: ThemeMode;
  resolvedDark: boolean;
  onSetTheme: (mode: ThemeMode) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  particlesEnabled: boolean;
  onToggleParticles: () => void;
  denseGrid: boolean;
  onToggleDenseGrid: () => void;
  recordMode: boolean;
  onToggleRecordMode: () => void;
  onReplayPreloader: () => void;
  cmdOpen: boolean;
  onSetCmdOpen: (open: boolean) => void;
  latestToast: SystemToastEvent | null;
  onEmitToast: (message: string, detail?: string) => void;
}

const ROUTE_SECTION_LABEL: Record<Exclude<RouteKey, 'home'>, string> = {
  about: 'About',
  lab: 'Lab',
  writing: 'Writing',
  studio: 'Studio',
  contact: 'Contact',
};

const NAV_ITEMS: Array<{ key: RouteKey; label: string }> = [
  { key: 'about', label: 'About' },
  { key: 'lab', label: 'Lab' },
  { key: 'writing', label: 'Writing' },
  { key: 'studio', label: 'Studio' },
  { key: 'contact', label: 'Contact' },
];

const CONTACT_EMAIL = 'heet@heetmehta.dev';
const GITHUB_URL = 'https://github.com/heetwave16';

function formatPuneIST(): string {
  try {
    return new Date().toLocaleTimeString('en-GB', {
      timeZone: 'Asia/Kolkata',
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  } catch {
    return new Date().toLocaleTimeString('en-GB', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  }
}

/* Custom Hairline SVG Icons (replacing generic rounded Lucide icons) */
const SoundIcon: React.FC<{ enabled: boolean }> = ({ enabled }) => (
  <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.35" strokeLinecap="square">
    <path d="M2.5 6.2H5.5L9.2 3.2V12.8L5.5 9.8H2.5V6.2Z" />
    {enabled ? (
      <>
        <path d="M11.6 5.6C12.5 6.4 12.5 9.6 11.6 10.4" />
        <path d="M13.5 4C15 5.6 15 10.4 13.5 12" />
      </>
    ) : (
      <path d="M11.5 6L14.5 10M14.5 6L11.5 10" />
    )}
  </svg>
);

const GridIcon: React.FC = () => (
  <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3">
    <rect x="2" y="2" width="12" height="12" />
    <path d="M6 2V14M10 2V14M2 6H14M2 10H14" />
  </svg>
);

const ThemeIcon: React.FC<{ isDark: boolean }> = ({ isDark }) =>
  isDark ? (
    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.35">
      <circle cx="8" cy="8" r="3" />
      <path d="M8 1.5V3.2M8 12.8V14.5M1.5 8H3.2M12.8 8H14.5M3.4 3.4L4.6 4.6M11.4 11.4L12.6 12.6M12.6 3.4L11.4 4.6M4.6 11.4L3.4 12.6" />
    </svg>
  ) : (
    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.35">
      <path d="M12.8 9.6A5.2 5.2 0 1 1 6.4 3.2A4.2 4.2 0 0 0 12.8 9.6Z" />
    </svg>
  );

export const GlobalChrome: React.FC<GlobalChromeProps> = ({
  activeRoute,
  onNavigate,
  themeMode,
  resolvedDark,
  onSetTheme,
  soundEnabled,
  onToggleSound,
  particlesEnabled,
  onToggleParticles,
  denseGrid,
  onToggleDenseGrid,
  recordMode,
  onToggleRecordMode,
  onReplayPreloader,
  cmdOpen,
  onSetCmdOpen,
  latestToast,
  onEmitToast,
}) => {
  const [istTime, setIstTime] = useState<string>(() => formatPuneIST());
  const [fps, setFps] = useState<number>(60);
  const [lcpMs, setLcpMs] = useState<number | null>(null);

  const gitBranch = typeof __GIT_BRANCH__ !== 'undefined' ? __GIT_BRANCH__ : 'main';
  const gitSha = typeof __GIT_SHA__ !== 'undefined' ? __GIT_SHA__ : 'dev';

  useEffect(() => {
    setIstTime(formatPuneIST());
    const id = window.setInterval(() => {
      setIstTime(formatPuneIST());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    let frames = 0;
    let last = performance.now();
    let raf = 0;

    const loop = (now: number) => {
      frames += 1;
      const elapsed = now - last;
      if (elapsed >= 1000) {
        setFps(Math.max(1, Math.round((frames * 1000) / elapsed)));
        frames = 0;
        last = now;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    if (typeof performance !== 'undefined' && performance.getEntriesByType) {
      const existing = performance.getEntriesByType('largest-contentful-paint');
      const lastExisting = existing[existing.length - 1];
      if (lastExisting && typeof lastExisting.startTime === 'number') {
        setLcpMs(Math.round(lastExisting.startTime));
      }
    }

    if (typeof PerformanceObserver === 'undefined') return;
    let observer: PerformanceObserver | null = null;
    try {
      observer = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const latest = entries[entries.length - 1];
        if (latest && typeof latest.startTime === 'number') {
          setLcpMs(Math.round(latest.startTime));
        }
      });
      observer.observe({ type: 'largest-contentful-paint', buffered: true });
    } catch {
      // Fallback to --ms
    }
    return () => observer?.disconnect();
  }, []);

  return (
    <>
      {/* 1 & 2. TOP-LEFT: Real Engineering Telemetry Strip + Editorial Route Stamp */}
      <div className="site-brand fixed top-4 left-5 sm:left-7 z-[55] flex flex-col items-start gap-2 pointer-events-none">
        {/* Verifiable Runtime Telemetry */}
        <div className="hidden lg:flex items-center gap-2 font-mono-tech text-[9.5px] uppercase text-[var(--ink-secondary)] tracking-wider select-none tabular-nums">
          <span>PUNE IST {istTime}</span>
          <span className="opacity-35">·</span>
          <span>FPS {fps}</span>
          <span className="opacity-35">·</span>
          <span>LCP {lcpMs !== null ? `${lcpMs}ms` : '--ms'}</span>
          <span className="opacity-35">·</span>
          <span>
            GIT {gitBranch}@{gitSha}
          </span>
          <span className="opacity-35">·</span>
          <span>AUDIO {soundEnabled ? 'ON' : 'OFF'}</span>
        </div>

        {/* Editorial Route Stamp: [H][M] boxed stamp on Home; circular (H) Section on inner routes */}
        <button
          type="button"
          onClick={() => {
            soundFX.detentClick(920);
            onNavigate('home');
          }}
          className="pointer-events-auto group inline-flex items-center gap-2 h-8 bg-[var(--surface-elevated)] dark:bg-[#1b1b1a] border border-[var(--border-hairline)] dark:border-white/10 rounded-[3px] shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.4)] hover:bg-[var(--surface-subtle)] dark:hover:bg-[#232321] active:scale-[0.98] transition-all duration-150 cursor-pointer overflow-hidden"
          title="Return to Home Stage"
        >
          {activeRoute === 'home' ? (
            <span className="inline-flex items-center h-full font-mono-tech text-[11px] font-semibold tracking-wider text-[var(--ink-primary)]">
              <span className="px-2.5 h-full flex items-center border-r border-[var(--border-hairline)] dark:border-white/10">
                H
              </span>
              <span className="px-2.5 h-full flex items-center">M</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-2 px-2.5 h-full">
              <span className="w-[18px] h-[18px] rounded-full border border-[var(--ink-primary)]/40 flex items-center justify-center font-mono-tech text-[9.5px] font-semibold text-[var(--ink-primary)]">
                H
              </span>
              <span className="text-[12.5px] font-semibold tracking-tight text-[var(--ink-primary)] pr-0.5">
                {ROUTE_SECTION_LABEL[activeRoute]}
              </span>
            </span>
          )}
        </button>
      </div>

      {/* 3. TOP-CENTER: Crisp Paper-Radius Navigation Bar + ⌘K */}
      <nav
        aria-label="Primary Navigation"
        className="site-nav fixed top-4 sm:top-5 left-1/2 -translate-x-1/2 z-[60] flex items-center gap-1.5"
      >
        <div className="flex items-center gap-0.5 p-1 rounded-[4px] bg-[var(--surface-elevated)] dark:bg-[#1b1b1a] border border-[var(--border-hairline)] dark:border-white/10 shadow-[0_1px_3px_rgba(0,0,0,0.06),0_6px_16px_rgba(0,0,0,0.04)] dark:shadow-[0_2px_10px_rgba(0,0,0,0.45)]">
          {NAV_ITEMS.map((item) => {
            const isActive = activeRoute === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onMouseEnter={() => soundFX.tick(820, 0.012, 0.014)}
                onClick={() => {
                  soundFX.detentClick(880);
                  onNavigate(item.key);
                }}
                aria-label={item.label}
                aria-current={isActive ? 'page' : undefined}
                className={`relative inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-[3px] text-[13px] transition-colors duration-150 cursor-pointer ${
                  isActive
                    ? 'text-[var(--ink-primary)] font-semibold bg-black/[0.055] dark:bg-white/[0.08]'
                    : 'font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-black/[0.03] dark:hover:bg-white/[0.04]'
                }`}
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0.5 left-1/2 size-[3px] -translate-x-1/2 rounded-full bg-[var(--focus-ring)]"
                  />
                )}
                <ScrambleText text={item.label} />
              </button>
            );
          })}
        </div>

        {/* Separate ⌘K Hairline Button */}
        <button
          type="button"
          onClick={() => {
            soundFX.detentClick(1040);
            onSetCmdOpen(!cmdOpen);
          }}
          className="inline-flex items-center justify-center h-[34px] px-2.5 rounded-[4px] bg-[var(--surface-elevated)] dark:bg-[#1b1b1a] border border-[var(--border-hairline)] dark:border-white/10 shadow-[0_1px_3px_rgba(0,0,0,0.06)] dark:shadow-[0_2px_10px_rgba(0,0,0,0.45)] font-mono-tech text-[10.5px] font-medium text-[var(--ink-primary)] hover:bg-[var(--surface-subtle)] dark:hover:bg-[#232321] active:scale-95 transition-all cursor-pointer"
          title="Open Command Palette (⌘K)"
        >
          ⌘K
        </button>
      </nav>

      {/* 4. TOP-RIGHT: 3 Crisp Square Hairline Utility Buttons */}
      <div className="site-utilities fixed top-4 sm:top-5 right-5 sm:right-7 z-[55] flex items-center border border-[var(--border-hairline)] dark:border-white/10 rounded-[4px] bg-[var(--surface-elevated)] dark:bg-[#1b1b1a] shadow-[0_1px_3px_rgba(0,0,0,0.06)] dark:shadow-[0_2px_10px_rgba(0,0,0,0.45)] overflow-hidden">
        <button
          type="button"
          onClick={() => {
            onToggleSound();
          }}
          aria-pressed={soundEnabled}
          title={soundEnabled ? 'Mute tactile studio audio' : 'Enable tactile studio audio'}
          className={`w-8 h-8 flex items-center justify-center border-r border-[var(--border-hairline)] dark:border-white/10 transition-colors cursor-pointer ${
            soundEnabled
              ? 'bg-[#141414] text-[#F9F8F4] dark:bg-[#e8e6e1] dark:text-[#141414]'
              : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-black/[0.04] dark:hover:bg-white/[0.06]'
          }`}
        >
          <SoundIcon enabled={soundEnabled} />
        </button>

        <button
          type="button"
          onClick={() => {
            soundFX.detentClick(960);
            onToggleDenseGrid();
          }}
          aria-pressed={denseGrid}
          title={denseGrid ? 'Switch to quadrant creases' : 'Switch to fine drafting grid'}
          className={`w-8 h-8 flex items-center justify-center border-r border-[var(--border-hairline)] dark:border-white/10 transition-colors cursor-pointer ${
            denseGrid
              ? 'bg-[#141414] text-[#F9F8F4] dark:bg-[#e8e6e1] dark:text-[#141414]'
              : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-black/[0.04] dark:hover:bg-white/[0.06]'
          }`}
        >
          <GridIcon />
        </button>

        <button
          type="button"
          onClick={() => {
            soundFX.detentClick(740);
            onSetTheme(resolvedDark ? 'light' : 'dark');
          }}
          aria-pressed={resolvedDark}
          title={resolvedDark ? 'Switch to Light Paper Theme' : 'Switch to Archival Dark Theme'}
          className="w-8 h-8 flex items-center justify-center text-[var(--ink-primary)] hover:bg-black/[0.05] dark:hover:bg-white/[0.08] transition-colors cursor-pointer"
        >
          <ThemeIcon isDark={resolvedDark} />
        </button>
      </div>

      {/* 5. BOTTOM-LEFT: Real System Action Toast (zero fake visitor counts) */}
      {latestToast && (
        <div
          key={latestToast.id}
          role="status"
          aria-live="polite"
          className="system-toast fixed bottom-5 left-5 sm:left-7 z-[55] pointer-events-none flex items-center gap-2.5 px-3 py-1.5 rounded-[4px] bg-[var(--surface-elevated)] dark:bg-[#1b1b1a] border border-[var(--border-hairline)] dark:border-white/10 shadow-[0_2px_8px_rgba(0,0,0,0.08)] dark:shadow-[0_4px_14px_rgba(0,0,0,0.5)]"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
          <span className="font-mono-tech text-[10px] uppercase tracking-wider text-[var(--ink-primary)]">
            {latestToast.message}
          </span>
          {latestToast.detail && (
            <span className="font-mono-tech text-[9.5px] uppercase text-[var(--ink-muted)]">
              · {latestToast.detail}
            </span>
          )}
        </div>
      )}

      {/* 6. COMMAND PALETTE MODAL (⌘K) */}
      {cmdOpen && (
        <CommandPaletteModal
          activeRoute={activeRoute}
          themeMode={themeMode}
          recordMode={recordMode}
          particlesEnabled={particlesEnabled}
          soundEnabled={soundEnabled}
          onClose={() => onSetCmdOpen(false)}
          onNavigate={(r, opts) => {
            onSetCmdOpen(false);
            onNavigate(r, opts);
          }}
          onSetTheme={(m) => {
            onSetTheme(m);
            onSetCmdOpen(false);
          }}
          onToggleRecordMode={() => {
            onToggleRecordMode();
            onSetCmdOpen(false);
          }}
          onToggleParticles={() => {
            onToggleParticles();
            onSetCmdOpen(false);
          }}
          onToggleSound={() => {
            onToggleSound();
            onSetCmdOpen(false);
          }}
          onReplayPreloader={() => {
            onSetCmdOpen(false);
            onReplayPreloader();
          }}
          onEmitToast={onEmitToast}
        />
      )}
    </>
  );
};

interface CmdPaletteProps {
  activeRoute: RouteKey;
  themeMode: ThemeMode;
  recordMode: boolean;
  particlesEnabled: boolean;
  soundEnabled: boolean;
  onClose: () => void;
  onNavigate: (r: RouteKey, options?: NavigateOptions) => void;
  onSetTheme: (m: ThemeMode) => void;
  onToggleRecordMode: () => void;
  onToggleParticles: () => void;
  onToggleSound: () => void;
  onReplayPreloader: () => void;
  onEmitToast: (message: string, detail?: string) => void;
}

type CmdGroup = 'PAGES' | 'ENGINEERING DOSSIERS' | 'ACTIONS' | 'TOOLS' | 'THEME';

interface CmdAction {
  id: string;
  group: CmdGroup;
  label: string;
  keywords?: string;
  badge?: string;
  run: () => void;
}

const CommandPaletteModal: React.FC<CmdPaletteProps> = ({
  activeRoute,
  themeMode,
  recordMode,
  particlesEnabled,
  soundEnabled,
  onClose,
  onNavigate,
  onSetTheme,
  onToggleRecordMode,
  onToggleParticles,
  onToggleSound,
  onReplayPreloader,
  onEmitToast,
}) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const itemRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const handleCopyEmail = useCallback(() => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(CONTACT_EMAIL).catch(() => {});
    }
    setCopiedEmail(true);
    onEmitToast('Copied email to clipboard', CONTACT_EMAIL);
    window.setTimeout(() => {
      setCopiedEmail(false);
      onClose();
    }, 350);
  }, [onClose, onEmitToast]);

  const handleOpenGitHub = useCallback(() => {
    window.open(GITHUB_URL, '_blank', 'noopener,noreferrer');
    onEmitToast('Opened GitHub profile', 'heetwave16');
    onClose();
  }, [onClose, onEmitToast]);

  const handleDownloadResume = useCallback(async () => {
    const triggerBlobDownload = () => {
      const content = [
        'HEET MEHTA — ENGINEER & BUILDER',
        `Contact: ${CONTACT_EMAIL}`,
        `GitHub: ${GITHUB_URL}`,
        'Location: Pune / Vasai-Virar, India (IST)',
        'Education: B.Tech CS & AI @ NST-ADYPU · BS Data Science @ IIT Madras',
        '',
        'Selected Builds:',
        ...PROJECTS.map((p) => `- ${p.indexLabel} ${p.title} (${p.year}) — ${p.role} (${p.repoUrl || GITHUB_URL})`),
      ].join('\n');
      const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Heet_Mehta_Resume.txt';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    };

    try {
      const res = await fetch('/resume.pdf', { method: 'HEAD' });
      const contentType = res.headers.get('content-type') || '';
      if (res.ok && contentType.includes('pdf')) {
        const a = document.createElement('a');
        a.href = '/resume.pdf';
        a.download = 'Heet_Mehta_Resume.pdf';
        document.body.appendChild(a);
        a.click();
        a.remove();
      } else {
        triggerBlobDownload();
      }
    } catch {
      triggerBlobDownload();
    }
    onEmitToast('Exported resume summary');
    onClose();
  }, [onClose, onEmitToast]);

  const actions: CmdAction[] = useMemo(() => {
    const pageActions: CmdAction[] = [
      {
        id: 'page-home',
        group: 'PAGES',
        label: 'Home Stage — Builds Arc',
        badge: activeRoute === 'home' ? 'CURRENT' : '/',
        run: () => onNavigate('home'),
      },
      {
        id: 'page-about',
        group: 'PAGES',
        label: 'About — Evidence Proof Bench',
        badge: activeRoute === 'about' ? 'CURRENT' : '/about',
        run: () => onNavigate('about'),
      },
      {
        id: 'page-lab',
        group: 'PAGES',
        label: 'Lab — Systems & Motion Sandboxes',
        badge: activeRoute === 'lab' ? 'CURRENT' : '/lab',
        run: () => onNavigate('lab'),
      },
      {
        id: 'page-writing',
        group: 'PAGES',
        label: 'Writing — Engineering Booklets (01–03)',
        badge: activeRoute === 'writing' ? 'CURRENT' : '/writing',
        run: () => onNavigate('writing'),
      },
      {
        id: 'page-studio',
        group: 'PAGES',
        label: 'Pass — 3D All-Access Engineer Pass',
        keywords: 'studio pass lanyard badge qr',
        badge: activeRoute === 'studio' ? 'CURRENT' : '/pass',
        run: () => onNavigate('studio'),
      },
      {
        id: 'page-contact',
        group: 'PAGES',
        label: 'Contact — Stationery Letter & Receipt',
        badge: activeRoute === 'contact' ? 'CURRENT' : '/contact',
        run: () => onNavigate('contact'),
      },
    ];

    const caseStudyActions: CmdAction[] = PROJECTS.map((project) => ({
      id: `work-${project.id}`,
      group: 'ENGINEERING DOSSIERS',
      label: `${project.title} — ${project.studioTag}`,
      keywords: `${project.slug} ${project.year} ${project.tags.join(' ')} ${project.stack.join(' ')}`,
      badge: `/work/${project.slug}`,
      run: () => onNavigate('home', { workSlug: project.slug }),
    }));

    const engineeringActions: CmdAction[] = [
      {
        id: 'action-copy-email',
        group: 'ACTIONS',
        label: 'Copy Email Address',
        keywords: CONTACT_EMAIL,
        badge: copiedEmail ? 'COPIED' : CONTACT_EMAIL,
        run: handleCopyEmail,
      },
      {
        id: 'action-open-github',
        group: 'ACTIONS',
        label: 'Open GitHub (heetwave16)',
        keywords: 'github code repositories heetwave16',
        badge: 'EXTERNAL',
        run: handleOpenGitHub,
      },
      {
        id: 'action-download-resume',
        group: 'ACTIONS',
        label: 'Download Resume Summary',
        keywords: 'cv pdf resume',
        badge: 'EXPORT',
        run: () => {
          void handleDownloadResume();
        },
      },
    ];

    const toolActions: CmdAction[] = [
      {
        id: 'tool-record',
        group: 'TOOLS',
        label: recordMode ? 'Exit Record Mode' : 'Record — 1440 × 900 Studio Frame',
        badge: recordMode ? 'ACTIVE' : '16:10',
        run: onToggleRecordMode,
      },
      {
        id: 'tool-particles',
        group: 'TOOLS',
        label: particlesEnabled ? 'Disable Cursor Ink Stipple' : 'Enable Cursor Ink Stipple',
        badge: particlesEnabled ? 'ON' : 'OFF',
        run: onToggleParticles,
      },
      {
        id: 'tool-sound',
        group: 'TOOLS',
        label: soundEnabled ? 'Mute Tactile Web Audio' : 'Enable Tactile Web Audio',
        badge: soundEnabled ? 'ON' : 'OFF',
        run: onToggleSound,
      },
      {
        id: 'tool-preloader',
        group: 'TOOLS',
        label: 'Replay Torn-Paper Odometer Intro',
        badge: '0→100',
        run: onReplayPreloader,
      },
    ];

    const themeActions: CmdAction[] = [
      {
        id: 'theme-light',
        group: 'THEME',
        label: 'Light Cold-Press Paper',
        badge: themeMode === 'light' ? 'ACTIVE' : undefined,
        run: () => onSetTheme('light'),
      },
      {
        id: 'theme-dark',
        group: 'THEME',
        label: 'Archival Dark Charcoal',
        badge: themeMode === 'dark' ? 'ACTIVE' : undefined,
        run: () => onSetTheme('dark'),
      },
      {
        id: 'theme-system',
        group: 'THEME',
        label: 'System Preference',
        badge: themeMode === 'system' ? 'ACTIVE' : undefined,
        run: () => onSetTheme('system'),
      },
    ];

    return [
      ...pageActions,
      ...caseStudyActions,
      ...engineeringActions,
      ...toolActions,
      ...themeActions,
    ];
  }, [
    activeRoute,
    copiedEmail,
    handleCopyEmail,
    handleDownloadResume,
    handleOpenGitHub,
    onNavigate,
    onReplayPreloader,
    onSetTheme,
    onToggleParticles,
    onToggleRecordMode,
    onToggleSound,
    particlesEnabled,
    recordMode,
    soundEnabled,
    themeMode,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      (a) =>
        a.label.toLowerCase().includes(q) ||
        a.group.toLowerCase().includes(q) ||
        (a.badge && a.badge.toLowerCase().includes(q)) ||
        (a.keywords && a.keywords.toLowerCase().includes(q))
    );
  }, [actions, query]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    const activeItem = filtered[selectedIndex];
    if (activeItem) {
      itemRefs.current[activeItem.id]?.scrollIntoView({ block: 'nearest' });
    }
  }, [filtered, selectedIndex]);

  useEffect(() => {
    const previousFocus = document.activeElement;
    inputRef.current?.focus();
    return () => {
      if (previousFocus instanceof HTMLElement) previousFocus.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((i) => (filtered.length ? (i + 1) % filtered.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((i) =>
          filtered.length ? (i - 1 + filtered.length) % filtered.length : 0
        );
      } else if (e.key === 'Enter' && e.target === inputRef.current) {
        e.preventDefault();
        const item = filtered[selectedIndex];
        if (item) {
          soundFX.detentClick(920);
          item.run();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [filtered, onClose, selectedIndex]);

  const groups: CmdGroup[] = ['PAGES', 'ENGINEERING DOSSIERS', 'ACTIONS', 'TOOLS', 'THEME'];

  return (
    <div
      className="fixed inset-0 z-[90] flex items-start justify-center pt-[12vh] px-4"
      style={{ backgroundColor: 'var(--backdrop-dim)' }}
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command Palette"
        className="command-sheet w-full max-w-[540px] rounded-[4px] bg-[var(--surface-elevated)] dark:bg-[#1b1b1a] border border-[var(--border-hairline)] dark:border-white/10 shadow-[0_2px_6px_rgba(0,0,0,0.12),0_20px_50px_rgba(0,0,0,0.22)] dark:shadow-[0_24px_60px_rgba(0,0,0,0.65)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 py-3 border-b border-[var(--border-hairline)] dark:border-white/10 flex items-center gap-3">
          <span className="font-mono-tech text-[10.5px] px-1.5 py-0.5 rounded-[2px] bg-black/[0.05] dark:bg-[#232321] border border-black/10 dark:border-white/10 text-[var(--ink-secondary)]">
            ⌘K
          </span>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to route, build dossier, or action..."
            className="w-full bg-transparent text-[13.5px] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none"
          />
        </div>

        <div className="max-h-[380px] overflow-y-auto p-2 space-y-3">
          {filtered.length === 0 ? (
            <div className="py-8 text-center font-mono-tech text-[11px] uppercase text-[var(--ink-muted)]">
              NO MATCHING COMMANDS
            </div>
          ) : (
            groups.map((grp) => {
              const items = filtered.filter((a) => a.group === grp);
              if (items.length === 0) return null;
              return (
                <div key={grp}>
                  <div className="px-2.5 py-1 font-mono-tech text-[9.5px] uppercase tracking-widest text-[var(--ink-muted)]">
                    {grp}
                  </div>
                  <div className="space-y-0.5">
                    {items.map((item) => {
                      const flatIndex = filtered.findIndex((f) => f.id === item.id);
                      const isSel = flatIndex === selectedIndex;
                      return (
                        <button
                          key={item.id}
                          ref={(el) => {
                            itemRefs.current[item.id] = el;
                          }}
                          type="button"
                          onMouseEnter={() => setSelectedIndex(flatIndex)}
                          onClick={() => {
                            soundFX.detentClick(920);
                            item.run();
                          }}
                          className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-[3px] text-left text-[12.5px] transition-colors cursor-pointer ${
                            isSel
                              ? 'bg-[#141414] text-[#F9F8F4] dark:bg-[#2a2a28] dark:text-[#e8e6e1]'
                              : 'text-[var(--ink-primary)] hover:bg-black/[0.04] dark:hover:bg-white/[0.05]'
                          }`}
                        >
                          <span className="font-medium truncate">{item.label}</span>
                          {item.badge && (
                            <span
                              className={`shrink-0 font-mono-tech text-[9.5px] uppercase px-1.5 py-0.5 rounded-[2px] ${
                                isSel
                                  ? 'bg-white/15 text-current'
                                  : 'bg-black/[0.05] dark:bg-[#232321] text-[var(--ink-secondary)]'
                              }`}
                            >
                              {item.badge}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="px-4 py-2 border-t border-[var(--border-hairline)] dark:border-white/10 bg-black/[0.015] dark:bg-[#232321]/60 flex items-center justify-between font-mono-tech text-[9.5px] uppercase text-[var(--ink-secondary)]">
          <span>↑↓ Navigate · ↵ Select · esc Close</span>
          <span>HM WORKBENCH</span>
        </div>
      </div>
    </div>
  );
};
