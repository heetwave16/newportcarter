import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { RouteKey, ThemeMode } from './types';
import {
  PreloaderCurtain,
  RouteTransitionCurtain,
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

const ROUTE_LABEL_MAP: Record<RouteKey, string> = {
  home: 'HM · HOME STAGE',
  about: 'H ABOUT · DESK',
  lab: 'H LAB · MOTION',
  writing: 'H WRITING · ISSUE 01',
  studio: 'H PASS · STUDIO',
  contact: 'H CONTACT · LETTER',
};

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
    case 'record':
      return { route: 'home', record: true, workSlug: null, labCode: null, writingSlug: null };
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
      return '/pass';
    case 'contact':
      return '/contact';
  }
}

function pushHistoryPath(nextPath: string): void {
  try {
    if (typeof window === 'undefined') return;
    if (normalizePathname(window.location.pathname) !== nextPath) {
      window.history.pushState(null, '', nextPath);
    }
  } catch {
    // Ignore sandboxed history restrictions if any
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
  const [targetLabel, setTargetLabel] = useState<string>('');
  const transitionLockRef = useRef(false);
  const curtainTimersRef = useRef<number[]>([]);

  // Theme & Utility toggles
  const [themeMode, setThemeMode] = useState<ThemeMode>('light');
  const [systemDark, setSystemDark] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [particlesEnabled, setParticlesEnabled] = useState(true);
  const [denseGrid, setDenseGrid] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);

  const clearCurtainTimers = useCallback(() => {
    for (const id of curtainTimersRef.current) {
      window.clearTimeout(id);
    }
    curtainTimersRef.current = [];
  }, []);

  useEffect(() => {
    return () => clearCurtainTimers();
  }, [clearCurtainTimers]);

  // Detect OS dark mode preference when themeMode === 'system'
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

  // Sync with browser Back / Forward navigation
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

  // Global ⌘K / Ctrl+K listener
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        soundFX.tick(700);
        setCmdOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Full-Screen Torn-Paper Curtain Page Transition + Deep-Link PushState Routing
  const handleNavigate = useCallback(
    (nextRoute: RouteKey, options?: NavigateOptions) => {
      const nextWorkSlug = nextRoute === 'home' ? options?.workSlug ?? null : null;
      const nextLabCode = nextRoute === 'lab' ? options?.labCode ?? null : null;
      const nextWritingSlug = nextRoute === 'writing' ? options?.writingSlug ?? null : null;
      const nextPath = buildPathForRoute(nextRoute, {
        workSlug: nextWorkSlug,
        labCode: nextLabCode,
        writingSlug: nextWritingSlug,
      });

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

      if (sameRoute || options?.skipCurtain) {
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
      setTargetLabel(ROUTE_LABEL_MAP[nextRoute]);
      setCurtainPhase('covering');

      // 1. Cover (~560ms) -> Swap route & enter Hold
      const t1 = window.setTimeout(() => {
        setActiveRoute(nextRoute);
        setWorkSlug(nextWorkSlug);
        setLabCode(nextLabCode);
        setWritingSlug(nextWritingSlug);
        setCurtainPhase('holding');
        pushHistoryPath(nextPath);
      }, 560);

      // 2. Hold (~360ms) -> Reveal upward with jagged/deckle bottom edge
      const t2 = window.setTimeout(() => {
        soundFX.paperSwipe();
        setCurtainPhase('revealing');
      }, 920);

      // 3. Complete reveal (~620ms) -> Reset curtain to idle
      const t3 = window.setTimeout(() => {
        setCurtainPhase('idle');
        transitionLockRef.current = false;
      }, 1540);

      curtainTimersRef.current = [t1, t2, t3];
    },
    [activeRoute, clearCurtainTimers, labCode, workSlug, writingSlug]
  );

  const handleWorkSlugChange = useCallback((slug: string | null) => {
    setWorkSlug(slug);
    pushHistoryPath(buildPathForRoute('home', { workSlug: slug }));
  }, []);

  const handleLabCodeChange = useCallback((code: string | null) => {
    setLabCode(code);
    pushHistoryPath(buildPathForRoute('lab', { labCode: code }));
  }, []);

  const handleWritingSlugChange = useCallback((slug: string | null) => {
    setWritingSlug(slug);
    pushHistoryPath(buildPathForRoute('writing', { writingSlug: slug }));
  }, []);

  const handleExitRecordMode = useCallback(() => {
    setRecordMode(false);
    if (normalizePathname(window.location.pathname) === '/record') {
      pushHistoryPath(
        buildPathForRoute(activeRoute, { workSlug, labCode, writingSlug })
      );
    }
  }, [activeRoute, labCode, workSlug, writingSlug]);

  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      soundFX.enabled = next;
      if (next) soundFX.tick(760);
      return next;
    });
  }, []);

  const handleReplayPreloader = useCallback(() => {
    setPreloaderSeed((s) => s + 1);
    setShowPreloader(true);
  }, []);

  return (
    <RecordWrapper active={recordMode} onExit={handleExitRecordMode}>
      <div
        className={`relative w-full h-full overflow-hidden paper-canvas ${
          denseGrid ? 'paper-canvas-dense' : ''
        } ${resolvedDark ? 'dark-theme' : ''}`}
      >
        {/* Subtle Paper Grain Texture */}
        <div className="paper-grain fixed inset-0 pointer-events-none z-[5]" />

        {/* Ambient Pointer Ink/Dust Speckle Trail */}
        <AmbientInkCanvas isDark={resolvedDark} enabled={particlesEnabled} />

        {/* Global Persistent Floating Chrome (Nav bar stays visible above curtain!) */}
        <GlobalChrome
          activeRoute={activeRoute}
          onNavigate={handleNavigate}
          themeMode={themeMode}
          resolvedDark={resolvedDark}
          onSetTheme={setThemeMode}
          soundEnabled={soundEnabled}
          onToggleSound={handleToggleSound}
          particlesEnabled={particlesEnabled}
          onToggleParticles={() => setParticlesEnabled((p) => !p)}
          denseGrid={denseGrid}
          onToggleDenseGrid={() => setDenseGrid((g) => !g)}
          recordMode={recordMode}
          onToggleRecordMode={() => setRecordMode((r) => !r)}
          onReplayPreloader={handleReplayPreloader}
          cmdOpen={cmdOpen}
          onSetCmdOpen={setCmdOpen}
        />

        {/* Active Route Stage */}
        <main className="relative z-10 w-full h-full">
          {activeRoute === 'home' && (
            <HomeStage
              initialProjectSlug={workSlug}
              onProjectSlugChange={handleWorkSlugChange}
            />
          )}
          {activeRoute === 'about' && <AboutDesk />}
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
        <RouteTransitionCurtain phase={curtainPhase} targetLabel={targetLabel} />

        {/* Initial Page-Load Odometer Preloader (`9 → 100` + Torn-Paper Upward Wipe) */}
        {showPreloader && (
          <PreloaderCurtain
            replayTrigger={preloaderSeed}
            onComplete={() => setShowPreloader(false)}
          />
        )}
      </div>
    </RecordWrapper>
  );
}

export default App;
