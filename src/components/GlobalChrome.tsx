import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Command,
  Copy,
  Download,
  ExternalLink,
  Grid,
  Laptop,
  Moon,
  Radio,
  RotateCcw,
  Sparkles,
  Sun,
  Video,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { PROJECTS } from '../data/siteData';
import { ProjectItem, RouteKey, ThemeMode } from '../types';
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
}

const CONTEXT_BADGE_MAP: Record<RouteKey, string> = {
  home: 'HM',
  about: 'H About',
  lab: 'H Lab',
  writing: 'H Writing',
  studio: 'H Pass',
  contact: 'H Contact',
};

const NAV_ITEMS: Array<{ key: RouteKey; label: string }> = [
  { key: 'about', label: 'About' },
  { key: 'lab', label: 'Lab' },
  { key: 'writing', label: 'Writing' },
  { key: 'studio', label: 'Pass' },
  { key: 'contact', label: 'Contact' },
];

const CONTACT_EMAIL = 'hello@carterogunsola.com';
const GITHUB_URL = 'https://github.com';

function getProjectSlug(project: ProjectItem): string {
  return project.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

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
}) => {
  // Real client/session telemetry state
  const [istTime, setIstTime] = useState<string>(() => formatPuneIST());
  const [fps, setFps] = useState<number>(60);
  const [lcpMs, setLcpMs] = useState<number | null>(null);

  // Live Pune IST clock (Asia/Kolkata)
  useEffect(() => {
    setIstTime(formatPuneIST());
    const id = window.setInterval(() => {
      setIstTime(formatPuneIST());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  // Real FPS meter via requestAnimationFrame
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

  // Real LCP observer via PerformanceObserver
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
      // Fall back gracefully to --ms if largest-contentful-paint is unsupported
    }

    return () => {
      observer?.disconnect();
    };
  }, []);

  const badgeText = CONTEXT_BADGE_MAP[activeRoute];

  return (
    <>
      {/* 1 & 2. TOP-LEFT: Real Telemetry Strip + Architectural Monogram Badge */}
      <div className="fixed top-4 left-5 sm:left-7 z-[55] flex flex-col items-start gap-2 pointer-events-none">
        {/* Real Client/Session Micro-Telemetry Strip */}
        <div className="hidden md:flex items-center gap-2 font-mono-tech text-[9.5px] uppercase text-[var(--ink-secondary)] tracking-wider select-none">
          <span>18.52°N · 73.85°E · IST {istTime}</span>
          <span className="opacity-40">·</span>
          <span>FPS {fps}</span>
          <span className="opacity-40">·</span>
          <span>LCP {lcpMs !== null ? `${lcpMs}ms` : '--ms'}</span>
          <span className="opacity-40">·</span>
          <button
            type="button"
            onClick={() => {
              soundFX.tick(680);
              onNavigate('contact');
            }}
            className="pointer-events-auto inline-flex items-center gap-1.5 text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors cursor-pointer"
            title="Open Contact Sheet"
          >
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500" />
            </span>
            <span>OPEN TO INTERNSHIPS</span>
          </button>
        </div>

        {/* Brand / Context Hairline Rectangle */}
        <button
          type="button"
          onClick={() => {
            soundFX.tick(720);
            onNavigate('home');
          }}
          className="pointer-events-auto group inline-flex items-center gap-1.5 h-9 px-3.5 rounded-md bg-[var(--surface-elevated)] dark:bg-[#18181B] border border-[var(--border-hairline)] dark:border-[rgba(255,255,255,0.10)] shadow-[0_1px_4px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_6px_rgba(0,0,0,0.35)] hover:bg-[var(--surface-subtle)] dark:hover:bg-[#1E1E22] active:scale-[0.98] transition-all duration-200 cursor-pointer"
          title="Return to Home Stage"
        >
          <span className="font-semibold text-[13.5px] tracking-tight text-[var(--ink-primary)] transition-all duration-200">
            {badgeText}
          </span>
        </button>
      </div>

      {/* 3. TOP-CENTER: Floating Hairline Navigation Bar + ⌘K Button */}
      <nav
        aria-label="Primary Navigation"
        className="fixed top-4 sm:top-6 left-1/2 -translate-x-1/2 z-[60] flex items-center gap-2"
      >
        <div className="flex items-center gap-0.5 p-1 rounded-md bg-[var(--surface-elevated)] dark:bg-[#18181B] border border-[var(--border-hairline)] dark:border-[rgba(255,255,255,0.10)] shadow-[0_2px_10px_rgba(0,0,0,0.04)] dark:shadow-[0_2px_12px_rgba(0,0,0,0.35)]">
          {NAV_ITEMS.map((item) => {
            const isActive = activeRoute === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onMouseEnter={() => soundFX.tick(820, 0.014, 0.015)}
                onClick={() => {
                  soundFX.tick(620);
                  onNavigate(item.key);
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`relative inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-sm text-[13px] transition-colors duration-200 cursor-pointer ${
                  isActive
                    ? 'text-[var(--ink-primary)] font-semibold bg-black/[0.045] dark:bg-[#1E1E22]'
                    : 'font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-black/[0.03] dark:hover:bg-white/[0.04]'
                }`}
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="w-1.5 h-1.5 rounded-full bg-[var(--ink-primary)] shrink-0"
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
            soundFX.tick(700);
            onSetCmdOpen(!cmdOpen);
          }}
          className="hidden sm:inline-flex items-center gap-1 h-9 px-3 rounded-md bg-[var(--surface-elevated)] dark:bg-[#18181B] border border-[var(--border-hairline)] dark:border-[rgba(255,255,255,0.10)] shadow-[0_2px_10px_rgba(0,0,0,0.04)] dark:shadow-[0_2px_12px_rgba(0,0,0,0.35)] font-mono-tech text-[11px] font-medium text-[var(--ink-primary)] hover:bg-[var(--surface-subtle)] dark:hover:bg-[#1E1E22] active:scale-95 transition-all cursor-pointer"
          title="Open Command Palette (⌘K)"
        >
          <span>⌘K</span>
        </button>
      </nav>

      {/* 4. TOP-RIGHT: Compact 3-Icon Architectural Utility Bar */}
      <div className="fixed top-4 sm:top-6 right-5 sm:right-7 z-[55] flex items-center gap-0.5 p-1 rounded-md bg-[var(--surface-elevated)] dark:bg-[#18181B] border border-[var(--border-hairline)] dark:border-[rgba(255,255,255,0.10)] shadow-[0_2px_10px_rgba(0,0,0,0.04)] dark:shadow-[0_2px_12px_rgba(0,0,0,0.35)]">
        {/* Utility 1: Tactile Audio Clicks */}
        <button
          type="button"
          onClick={onToggleSound}
          title={soundEnabled ? 'Mute tactile studio audio' : 'Enable tactile studio audio'}
          className={`w-7 h-7 rounded-sm flex items-center justify-center transition-colors cursor-pointer ${
            soundEnabled
              ? 'bg-[#141414] text-[#F9F8F4] dark:bg-[#1E1E22] dark:text-[#F3F3F0] dark:border dark:border-[rgba(255,255,255,0.16)]'
              : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-black/[0.04] dark:hover:bg-white/[0.06]'
          }`}
        >
          {soundEnabled ? <Volume2 size={13.5} /> : <VolumeX size={13.5} />}
        </button>

        {/* Utility 2: Paper Grid Toggle */}
        <button
          type="button"
          onClick={() => {
            soundFX.tick(760);
            onToggleDenseGrid();
          }}
          title={denseGrid ? 'Switch to quadrant grid' : 'Switch to fine drafting grid'}
          className={`w-7 h-7 rounded-sm flex items-center justify-center transition-colors cursor-pointer ${
            denseGrid
              ? 'bg-[#141414] text-[#F9F8F4] dark:bg-[#1E1E22] dark:text-[#F3F3F0] dark:border dark:border-[rgba(255,255,255,0.16)]'
              : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-black/[0.04] dark:hover:bg-white/[0.06]'
          }`}
        >
          <Grid size={13.5} />
        </button>

        {/* Utility 3: Light / Dark Theme Toggle */}
        <button
          type="button"
          onClick={() => {
            soundFX.tick(540);
            onSetTheme(resolvedDark ? 'light' : 'dark');
          }}
          title={resolvedDark ? 'Switch to Light Paper Theme' : 'Switch to Dark Paper Theme'}
          className="w-7 h-7 rounded-sm flex items-center justify-center text-[var(--ink-primary)] hover:bg-black/[0.05] dark:hover:bg-white/[0.08] transition-colors cursor-pointer"
        >
          {resolvedDark ? <Sun size={14} /> : <Moon size={14} />}
        </button>
      </div>

      {/* 5. COMMAND PALETTE MODAL (⌘K) */}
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
}

type CmdGroup = 'PAGES' | 'CASE STUDIES' | 'ACTIONS' | 'TOOLS' | 'THEME';

interface CmdAction {
  id: string;
  group: CmdGroup;
  label: string;
  keywords?: string;
  badge?: string;
  icon: React.ReactNode;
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
    window.setTimeout(() => {
      setCopiedEmail(false);
      onClose();
    }, 450);
  }, [onClose]);

  const handleOpenGitHub = useCallback(() => {
    window.open(GITHUB_URL, '_blank', 'noopener,noreferrer');
    onClose();
  }, [onClose]);

  const handleDownloadResume = useCallback(async () => {
    const triggerBlobDownload = () => {
      const content = [
        'HM STUDIO — DESIGN & MOTION ENGINEERING',
        `Contact: ${CONTACT_EMAIL}`,
        'Location: Pune, India (18.52°N · 73.85°E · IST)',
        'Status: Open to Internships',
        '',
        'Selected Work:',
        ...PROJECTS.map((p) => `- ${p.indexLabel} ${p.title} (${p.year}) — ${p.role} @ ${p.client}`),
      ].join('\n');
      const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'HM_Resume.txt';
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
        a.download = 'Resume.pdf';
        document.body.appendChild(a);
        a.click();
        a.remove();
      } else {
        triggerBlobDownload();
      }
    } catch {
      triggerBlobDownload();
    }
    onClose();
  }, [onClose]);

  const actions: CmdAction[] = useMemo(() => {
    const pageActions: CmdAction[] = [
      {
        id: 'page-home',
        group: 'PAGES',
        label: 'Home Stage',
        badge: activeRoute === 'home' ? 'CURRENT' : '/',
        icon: <Command size={14} />,
        run: () => onNavigate('home'),
      },
      {
        id: 'page-about',
        group: 'PAGES',
        label: 'About — Desk Artifacts',
        badge: activeRoute === 'about' ? 'CURRENT' : '/about',
        icon: <Command size={14} />,
        run: () => onNavigate('about'),
      },
      {
        id: 'page-lab',
        group: 'PAGES',
        label: 'Lab — Motion & Interactive Studies',
        badge: activeRoute === 'lab' ? 'CURRENT' : '/lab',
        icon: <Command size={14} />,
        run: () => onNavigate('lab'),
      },
      {
        id: 'page-writing',
        group: 'PAGES',
        label: 'Writing — 01 / The personal starter',
        badge: activeRoute === 'writing' ? 'CURRENT' : '/writing',
        icon: <Command size={14} />,
        run: () => onNavigate('writing'),
      },
      {
        id: 'page-studio',
        group: 'PAGES',
        label: 'Pass — Physics Lanyard Pass',
        keywords: 'studio pass lanyard badge',
        badge: activeRoute === 'studio' ? 'CURRENT' : '/pass',
        icon: <Command size={14} />,
        run: () => onNavigate('studio'),
      },
      {
        id: 'page-contact',
        group: 'PAGES',
        label: 'Contact — Stationery Sheet',
        badge: activeRoute === 'contact' ? 'CURRENT' : '/contact',
        icon: <Command size={14} />,
        run: () => onNavigate('contact'),
      },
    ];

    const caseStudyActions: CmdAction[] = PROJECTS.map((project) => {
      const slug = getProjectSlug(project);
      return {
        id: `work-${project.id}`,
        group: 'CASE STUDIES',
        label: `${project.title} — ${project.client}`,
        keywords: `${project.logoType} ${project.year} ${project.tags.join(' ')} ${project.role}`,
        badge: `/work/${slug}`,
        icon: <ArrowUpRight size={14} />,
        run: () => onNavigate('home', { workSlug: slug }),
      };
    });

    const engineeringActions: CmdAction[] = [
      {
        id: 'action-copy-email',
        group: 'ACTIONS',
        label: 'Copy Email',
        keywords: CONTACT_EMAIL,
        badge: copiedEmail ? 'COPIED' : CONTACT_EMAIL,
        icon: <Copy size={14} />,
        run: handleCopyEmail,
      },
      {
        id: 'action-open-github',
        group: 'ACTIONS',
        label: 'Open GitHub',
        keywords: 'github code repositories',
        badge: 'EXTERNAL',
        icon: <ExternalLink size={14} />,
        run: handleOpenGitHub,
      },
      {
        id: 'action-download-resume',
        group: 'ACTIONS',
        label: 'Download Resume',
        keywords: 'cv pdf resume',
        badge: 'RESUME',
        icon: <Download size={14} />,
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
        icon: <Video size={14} />,
        run: onToggleRecordMode,
      },
      {
        id: 'tool-particles',
        group: 'TOOLS',
        label: particlesEnabled ? 'Disable Cursor Ink Speckle Field' : 'Enable Cursor Ink Speckle Field',
        badge: particlesEnabled ? 'ON' : 'OFF',
        icon: <Sparkles size={14} />,
        run: onToggleParticles,
      },
      {
        id: 'tool-sound',
        group: 'TOOLS',
        label: soundEnabled ? 'Mute Tactile Studio Clicks' : 'Enable Tactile Studio Clicks',
        badge: soundEnabled ? 'ON' : 'OFF',
        icon: <Radio size={14} />,
        run: onToggleSound,
      },
      {
        id: 'tool-preloader',
        group: 'TOOLS',
        label: 'Replay Torn-Paper Odometer Intro',
        badge: '0→100',
        icon: <RotateCcw size={14} />,
        run: onReplayPreloader,
      },
    ];

    const themeActions: CmdAction[] = [
      {
        id: 'theme-light',
        group: 'THEME',
        label: 'Light Paper Theme',
        badge: themeMode === 'light' ? 'ACTIVE' : undefined,
        icon: <Sun size={14} />,
        run: () => onSetTheme('light'),
      },
      {
        id: 'theme-dark',
        group: 'THEME',
        label: 'Dark Charcoal Theme',
        badge: themeMode === 'dark' ? 'ACTIVE' : undefined,
        icon: <Moon size={14} />,
        run: () => onSetTheme('dark'),
      },
      {
        id: 'theme-system',
        group: 'THEME',
        label: 'System Preference',
        badge: themeMode === 'system' ? 'ACTIVE' : undefined,
        icon: <Laptop size={14} />,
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
    inputRef.current?.focus();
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
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const item = filtered[selectedIndex];
        if (item) {
          soundFX.tick(680);
          item.run();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [filtered, onClose, selectedIndex]);

  const groups: CmdGroup[] = ['PAGES', 'CASE STUDIES', 'ACTIONS', 'TOOLS', 'THEME'];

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
        className="w-full max-w-[540px] rounded-md bg-[var(--surface-elevated)] dark:bg-[#18181B] border border-[var(--border-hairline)] dark:border-[rgba(255,255,255,0.10)] shadow-[0_20px_50px_rgba(0,0,0,0.22)] dark:shadow-[0_24px_60px_rgba(0,0,0,0.55)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Header */}
        <div className="px-4 py-3 border-b border-[var(--border-hairline)] dark:border-[rgba(255,255,255,0.10)] flex items-center gap-3">
          <span className="font-mono-tech text-[11px] px-1.5 py-0.5 rounded-sm bg-black/[0.05] dark:bg-[#1E1E22] border border-black/10 dark:border-[rgba(255,255,255,0.10)] text-[var(--ink-secondary)]">
            ⌘K
          </span>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to route, case study, or action..."
            className="w-full bg-transparent text-[13.5px] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none"
          />
        </div>

        {/* Grouped Action List */}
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
                  <div className="px-2.5 py-1 font-mono-tech text-[10px] uppercase tracking-widest text-[var(--ink-muted)]">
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
                            soundFX.tick(680);
                            item.run();
                          }}
                          className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-sm text-left text-[13px] transition-colors cursor-pointer ${
                            isSel
                              ? 'bg-[#141414] text-[#F9F8F4] dark:bg-[#1E1E22] dark:text-[#F3F3F0] dark:ring-1 dark:ring-[rgba(255,255,255,0.16)]'
                              : 'text-[var(--ink-primary)] hover:bg-black/[0.04] dark:hover:bg-[#1E1E22]/60'
                          }`}
                        >
                          <span className="flex items-center gap-2.5 font-medium min-w-0">
                            <span className={`shrink-0 ${isSel ? 'opacity-90' : 'opacity-60'}`}>
                              {item.icon}
                            </span>
                            <span className="truncate">{item.label}</span>
                          </span>
                          {item.badge && (
                            <span
                              className={`shrink-0 font-mono-tech text-[10px] uppercase px-2 py-0.5 rounded-sm ${
                                isSel
                                  ? 'bg-white/15 text-current dark:bg-white/10'
                                  : 'bg-black/[0.05] dark:bg-[#1E1E22] text-[var(--ink-secondary)] border border-transparent dark:border-[rgba(255,255,255,0.08)]'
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

        {/* Keyboard Footer Hints */}
        <div className="px-4 py-2.5 border-t border-[var(--border-hairline)] dark:border-[rgba(255,255,255,0.10)] bg-black/[0.015] dark:bg-[#1E1E22]/60 flex items-center justify-between font-mono-tech text-[10px] uppercase text-[var(--ink-secondary)]">
          <span>↑↓ Navigate · ↵ Select · esc Close</span>
          <span>HM STUDIO OS</span>
        </div>
      </div>
    </div>
  );
};
