import { useCallback, useEffect, useRef, useState } from 'react';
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
import { LabStage } from './components/LabStage';
import { WritingStage } from './components/WritingStage';
import { StudioStage } from './components/StudioStage';
import { ContactSheet } from './components/ContactSheet';
import { RecordWrapper } from './components/RecordWrapper';
import { soundFX } from './utils/sound';

const ROUTE_LABEL_MAP: Record<RouteKey, string> = {
  home: 'CO · HOME STAGE',
  about: 'C ABOUT · DESK',
  lab: 'C MOTION · LAB',
  writing: 'C WRITING · ISSUE 01',
  studio: 'C STUDIO · PASS',
  contact: 'C CONTACT · LETTER',
};

function parseInitialRoute(): { route: RouteKey; record: boolean } {
  if (typeof window === 'undefined') return { route: 'home', record: false };
  const p = window.location.pathname.toLowerCase();
  if (p.includes('/about')) return { route: 'about', record: false };
  if (p.includes('/lab')) return { route: 'lab', record: false };
  if (p.includes('/writing')) return { route: 'writing', record: false };
  if (p.includes('/studio')) return { route: 'studio', record: false };
  if (p.includes('/contact')) return { route: 'contact', record: false };
  if (p.includes('/record')) return { route: 'home', record: true };
  return { route: 'home', record: false };
}

export function App() {
  const initial = parseInitialRoute();
  const [activeRoute, setActiveRoute] = useState<RouteKey>(initial.route);
  const [recordMode, setRecordMode] = useState<boolean>(initial.record);

  // Preloader state
  const [showPreloader, setShowPreloader] = useState(true);
  const [preloaderSeed, setPreloaderSeed] = useState(1);

  // Torn-Paper Route Curtain state
  const [curtainPhase, setCurtainPhase] = useState<TransitionPhase>('idle');
  const [targetLabel, setTargetLabel] = useState<string>('');
  const transitionLockRef = useRef(false);

  // Theme & Utility toggles
  const [themeMode, setThemeMode] = useState<ThemeMode>('light');
  const [systemDark, setSystemDark] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [particlesEnabled, setParticlesEnabled] = useState(true);
  const [denseGrid, setDenseGrid] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);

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

  // Full-Screen Torn-Paper Curtain Page Transition
  const handleNavigate = useCallback(
    (nextRoute: RouteKey) => {
      if (nextRoute === activeRoute || transitionLockRef.current) return;
      transitionLockRef.current = true;
      soundFX.paperSwipe();
      setTargetLabel(ROUTE_LABEL_MAP[nextRoute]);
      setCurtainPhase('covering');

      // 1. Cover (~560ms) -> Swap route & enter Hold
      window.setTimeout(() => {
        setActiveRoute(nextRoute);
        setCurtainPhase('holding');
        try {
          const nextPath = nextRoute === 'home' ? '/' : `/${nextRoute}`;
          window.history.replaceState(null, '', nextPath);
        } catch {
          // Ignore sandboxed history restrictions if any
        }
      }, 560);

      // 2. Hold (~360ms) -> Reveal upward with jagged bottom edge
      window.setTimeout(() => {
        soundFX.paperSwipe();
        setCurtainPhase('revealing');
      }, 920);

      // 3. Complete reveal (~620ms) -> Reset curtain to idle
      window.setTimeout(() => {
        setCurtainPhase('idle');
        transitionLockRef.current = false;
      }, 1540);
    },
    [activeRoute]
  );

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
    <RecordWrapper active={recordMode} onExit={() => setRecordMode(false)}>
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
          {activeRoute === 'home' && <HomeStage />}
          {activeRoute === 'about' && <AboutDesk />}
          {activeRoute === 'lab' && <LabStage />}
          {activeRoute === 'writing' && <WritingStage />}
          {activeRoute === 'studio' && <StudioStage />}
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
