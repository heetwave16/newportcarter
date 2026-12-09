import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { RouteKey, SystemToastEvent, ThemeMode } from './types';
import { ThemeProvider } from './context/ThemeContext';
import {
  PreloaderCurtain,
  RouteTransitionCurtain,
  ROUTE_CURTAIN,
  TransitionPhase,
} from './components/TornPaperCurtain';
import { AmbientInkCanvas } from './components/AmbientCanvas';
import { GlobalChrome } from './components/GlobalChrome';
import { HomeStage } from './components/HomeStage';
import { AboutDesk } from './components/AboutDesk';
import { WritingStage } from './components/WritingStage';
import { ContactSheet } from './components/ContactSheet';
import { RecordWrapper } from './components/RecordWrapper';
import { soundFX } from './utils/sound';

const LabStage = lazy(() =>
  import('./components/LabStage').then((m) => ({ default: m.LabStage }))
);
const StudioStage = lazy(() =>
  import('./components/StudioStage').then((m) => ({ default: m.StudioStage }))
);

export interface NavigateOptions {
  workSlug?: string;
  labCode?: string;
  writingSlug?: string;
  skipCurtain?: boolean;
}

interface ParsedRoute {
  route: RouteKey;
  record: boolean;
  workSlug: string | null;
  labCode: string | null;
  writingSlug: string | null;
}

function normalizePathname(pathname: string): string {
  const trimmed = pathname.replace(/\/+$/, '');
  return trimmed || '/';
}

function safeDecode(segment: string): string {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

function parseRouteFromPath(pathname: string): ParsedRoute {
  const normalized = normalizePathname(pathname);
  const segments = normalized.split('/').filter(Boolean);

  if (segments.length === 0) {
    return { route: 'home', record: false, workSlug: null, labCode: null, writingSlug: null };
  }

  const head = segments[0].toLowerCase();
  if (head === 'record') {
    return { ...parseRouteFromPath('/' + segments.slice(1).join('/')), record: true };
  }
  const sub = segments[1] ? safeDecode(segments[1]) : null;

  switch (head) {
    case 'work':
      return { route: 'home', record: false, workSlug: sub, labCode: null, writingSlug: null };
    case 'about':
      return { route: 'about', record: false, workSlug: null, labCode: null, writingSlug: null };
    case 'lab':
      return { route: 'lab', record: false, workSlug: null, labCode: sub, writingSlug: null };
    case 'writing':
      return { route: 'writing', record: false, workSlug: null, labCode: null, writingSlug: sub };
    case 'pass':
    case 'studio':
      return { route: 'studio', record: false, workSlug: null, labCode: null, writingSlug: null };
    case 'contact':
      return { route: 'contact', record: false, workSlug: null, labCode: null, writingSlug: null };
    default:
      return { route: 'home', record: false, workSlug: null, labCode: null, writingSlug: null };
  }
}

function buildPathForRoute(
  route: RouteKey,
  opts?: {
    workSlug?: string | null;
    labCode?: string | null;
    writingSlug?: string | null;
  }
): string {
  switch (route) {
    case 'home':
      return opts?.workSlug ? `/work/${encodeURIComponent(opts.workSlug)}` : '/';
    case 'about':
      return '/about';
    case 'lab':
      return opts?.labCode ? `/lab/${encodeURIComponent(opts.labCode)}` : '/lab';
    case 'writing':
      return opts?.writingSlug ? `/writing/${encodeURIComponent(opts.writingSlug)}` : '/writing';
    case 'studio':
      return '/studio';
    case 'contact':
      return '/contact';
  }
}

function pathInRecordMode(path: string, record: boolean): string {
  return record ? '/record' + (path === '/' ? '' : path) : path;
}

const THEME_KEY = 'hm-portfolio-theme';

function readTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'light' || saved === 'dark' || saved === 'system') return saved;
  } catch {
    // Storage can be disabled on embedded pages.
  }
  return 'light';
}

function pushHistoryPath(nextPath: string): void {
  try {
    if (typeof window === 'undefined') return;
    if (normalizePathname(window.location.pathname) !== nextPath) {
      window.history.pushState(null, '', nextPath);
    }
  } catch {
    // Ignore sandboxed history restrictions
  }
}

export function App() {
  const initialRef = useRef<ParsedRoute | null>(null);
  if (initialRef.current === null) {
    initialRef.current =
      typeof window === 'undefined'
        ? { route: 'home', record: false, workSlug: null, labCode: null, writingSlug: null }
        : parseRouteFromPath(window.location.pathname);
  }
  const initial = initialRef.current;

  const [activeRoute, setActiveRoute] = useState<RouteKey>(initial.route);
  const [recordMode, setRecordMode] = useState<boolean>(initial.record);
  const [workSlug, setWorkSlug] = useState<string | null>(initial.workSlug);
  const [labCode, setLabCode] = useState<string | null>(initial.labCode);
  const [writingSlug, setWritingSlug] = useState<string | null>(initial.writingSlug);

  // Preloader state
  const [showPreloader, setShowPreloader] = useState(true);
  const [preloaderSeed, setPreloaderSeed] = useState(1);

  // Torn-Paper Route Curtain state
  const [curtainPhase, setCurtainPhase] = useState<TransitionPhase>('idle');
  const transitionLockRef = useRef(false);
  const curtainTimersRef = useRef<number[]>([]);

  // Theme & Utility toggles
  const [themeMode, setThemeMode] = useState<ThemeMode>(readTheme);
  const [systemDark, setSystemDark] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [particlesEnabled, setParticlesEnabled] = useState(true);
  const [denseGrid, setDenseGrid] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);

  // Real system toast (opt-in micro-feedback on user actions)
  const [latestToast, setLatestToast] = useState<SystemToastEvent | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const toastSeqRef = useRef(1);

  const emitToast = useCallback((message: string, detail?: string) => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    const id = toastSeqRef.current++;
    setLatestToast({
      id,
      message,
      detail,
      timestamp: new Date().toLocaleTimeString('en-GB', { hour12: false }),
    });
    toastTimerRef.current = window.setTimeout(() => {
      setLatestToast(null);
    }, 2600);
  }, []);

  const clearCurtainTimers = useCallback(() => {
    for (const id of curtainTimersRef.current) {
      window.clearTimeout(id);
    }
    curtainTimersRef.current = [];
  }, []);

  useEffect(() => {
    return () => {
      clearCurtainTimers();
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, [clearCurtainTimers]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    setSystemDark(mq.matches);
    const listener = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener('change', listener);
    return () => mq.removeEventListener('change', listener);
  }, []);

  const resolvedDark = themeMode === 'dark' || (themeMode === 'system' && systemDark);

  useEffect(() => {
    const root = document.documentElement;
    if (resolvedDark) {
      root.classList.add('dark-theme');
      root.classList.add('dark');
    } else {
      root.classList.remove('dark-theme');
      root.classList.remove('dark');
    }
  }, [resolvedDark]);

  useEffect(() => {
    const onPopState = () => {
      clearCurtainTimers();
      transitionLockRef.current = false;
      setCurtainPhase('idle');
      const parsed = parseRouteFromPath(window.location.pathname);
      setActiveRoute(parsed.route);
      setRecordMode(parsed.record);
      setWorkSlug(parsed.workSlug);
      setLabCode(parsed.labCode);
      setWritingSlug(parsed.writingSlug);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [clearCurtainTimers]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        soundFX.detentClick(1040);
        setCmdOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleSetTheme = useCallback(
    (mode: ThemeMode) => {
      setThemeMode(mode);
      try {
        localStorage.setItem(THEME_KEY, mode);
      } catch {
        // The selected theme still applies during this visit.
      }
      const label =
        mode === 'dark' ? 'Archival Dark' : mode === 'light' ? 'Cold-Press Light' : 'System Theme';
      emitToast(`Switched theme → ${label}`);
    },
    [emitToast]
  );

  const handleNavigate = useCallback(
    (nextRoute: RouteKey, options?: NavigateOptions) => {
      const nextWorkSlug = nextRoute === 'home' ? options?.workSlug ?? null : null;
      const nextLabCode = nextRoute === 'lab' ? options?.labCode ?? null : null;
      const nextWritingSlug = nextRoute === 'writing' ? options?.writingSlug ?? null : null;
      const nextPath = pathInRecordMode(buildPathForRoute(nextRoute, {
        workSlug: nextWorkSlug,
        labCode: nextLabCode,
        writingSlug: nextWritingSlug,
      }), recordMode);

      const sameRoute = nextRoute === activeRoute;
      const sameSubTarget =
        nextWorkSlug === workSlug &&
        nextLabCode === labCode &&
        nextWritingSlug === writingSlug;

      if (sameRoute && sameSubTarget) {
        if (normalizePathname(window.location.pathname) !== nextPath) {
          pushHistoryPath(nextPath);
        }
        return;
      }

      if (transitionLockRef.current) return;

      if (sameRoute || options?.skipCurtain || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        setActiveRoute(nextRoute);
        setWorkSlug(nextWorkSlug);
        setLabCode(nextLabCode);
        setWritingSlug(nextWritingSlug);
        pushHistoryPath(nextPath);
        return;
      }

      clearCurtainTimers();
      transitionLockRef.current = true;
      soundFX.paperSwipe();
      setCurtainPhase('covering');

      const t1 = window.setTimeout(() => {
        setActiveRoute(nextRoute);
        setWorkSlug(nextWorkSlug);
        setLabCode(nextLabCode);
        setWritingSlug(nextWritingSlug);
        setCurtainPhase('holding');
        pushHistoryPath(nextPath);
      }, ROUTE_CURTAIN.cover + 34);

      const t2 = window.setTimeout(() => {
        soundFX.paperSwipe();
        setCurtainPhase('revealing');
      }, ROUTE_CURTAIN.cover + 34 + ROUTE_CURTAIN.hold);

      const t3 = window.setTimeout(() => {
        setCurtainPhase('idle');
        transitionLockRef.current = false;
      }, ROUTE_CURTAIN.cover + 34 + ROUTE_CURTAIN.hold + ROUTE_CURTAIN.reveal);

      curtainTimersRef.current = [t1, t2, t3];
    },
    [activeRoute, clearCurtainTimers, labCode, recordMode, workSlug, writingSlug]
  );

  const handleWorkSlugChange = useCallback((slug: string | null) => {
    setWorkSlug(slug);
    pushHistoryPath(pathInRecordMode(buildPathForRoute('home', { workSlug: slug }), recordMode));
  }, [recordMode]);

  const handleLabCodeChange = useCallback((code: string | null) => {
    setLabCode(code);
    pushHistoryPath(pathInRecordMode(buildPathForRoute('lab', { labCode: code }), recordMode));
  }, [recordMode]);

  const handleWritingSlugChange = useCallback((slug: string | null) => {
    setWritingSlug(slug);
    pushHistoryPath(pathInRecordMode(buildPathForRoute('writing', { writingSlug: slug }), recordMode));
  }, [recordMode]);

  const currentPagePath = buildPathForRoute(activeRoute, { workSlug, labCode, writingSlug });

  const setRecording = (record: boolean) => {
    setRecordMode(record);
    pushHistoryPath(pathInRecordMode(currentPagePath, record));
  };

  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      soundFX.enabled = next;
      if (next) soundFX.detentClick(960);
      emitToast(next ? 'Web Audio engine enabled' : 'Web Audio muted');
      return next;
    });
  }, [emitToast]);

  const handleReplayPreloader = useCallback(() => {
    setPreloaderSeed((s) => s + 1);
    setShowPreloader(true);
  }, []);

  return (
    <ThemeProvider themeMode={themeMode} isDark={resolvedDark} setThemeMode={handleSetTheme}>
      <RecordWrapper active={recordMode} onExit={() => setRecording(false)}>
        <div
          className={`relative w-full h-full overflow-hidden paper-canvas ${
            denseGrid ? 'paper-canvas-dense' : ''
          } ${resolvedDark ? 'dark-theme' : ''}`}
        >
          {/* Subtle Paper Grain Texture */}
          <div className="paper-grain fixed inset-0 pointer-events-none z-[5]" />

          {/* Ambient Pointer Ink/Dust Speckle Trail */}
          <AmbientInkCanvas isDark={resolvedDark} enabled={particlesEnabled} />

          {/* Global Persistent Floating Chrome */}
          <GlobalChrome
            activeRoute={activeRoute}
            onNavigate={handleNavigate}
            themeMode={themeMode}
            resolvedDark={resolvedDark}
            onSetTheme={handleSetTheme}
            soundEnabled={soundEnabled}
            onToggleSound={handleToggleSound}
            particlesEnabled={particlesEnabled}
            onToggleParticles={() => {
              setParticlesEnabled((p) => {
                emitToast(!p ? 'Cursor ink stipple enabled' : 'Cursor ink stipple disabled');
                return !p;
              });
            }}
            denseGrid={denseGrid}
            onToggleDenseGrid={() => {
              setDenseGrid((g) => {
                emitToast(!g ? 'Grid → Fine drafting' : 'Grid → Quadrant creases');
                return !g;
              });
            }}
            recordMode={recordMode}
            onToggleRecordMode={() => setRecording(!recordMode)}
            onReplayPreloader={handleReplayPreloader}
            cmdOpen={cmdOpen}
            onSetCmdOpen={setCmdOpen}
            latestToast={latestToast}
            onEmitToast={emitToast}
          />

          {/* Active Route Stage */}
          <main className="relative z-10 w-full h-full" inert={showPreloader || curtainPhase !== 'idle'}>
            {activeRoute === 'home' && (
              <HomeStage
                initialProjectSlug={workSlug}
                onProjectSlugChange={handleWorkSlugChange}
              />
            )}
            {activeRoute === 'about' && <AboutDesk onNavigate={handleNavigate} />}
            {activeRoute === 'lab' && (
              <Suspense fallback={null}>
                <LabStage
                  initialCode={labCode}
                  onCodeChange={handleLabCodeChange}
                />
              </Suspense>
            )}
            {activeRoute === 'writing' && (
              <WritingStage
                initialSlug={writingSlug}
                onSlugChange={handleWritingSlugChange}
              />
            )}
            {activeRoute === 'studio' && (
              <Suspense fallback={null}>
                <StudioStage />
              </Suspense>
            )}
            {activeRoute === 'contact' && <ContactSheet />}
          </main>

          {/* Torn-Paper Curtain Wipe for Route Transitions */}
          <RouteTransitionCurtain phase={curtainPhase} />

          {/* Initial Page-Load Odometer Preloader */}
          {showPreloader && (
            <PreloaderCurtain
              key={preloaderSeed}
              replayTrigger={preloaderSeed}
              onComplete={() => setShowPreloader(false)}
            />
          )}
        </div>
      </RecordWrapper>
    </ThemeProvider>
  );
}

export default App;
