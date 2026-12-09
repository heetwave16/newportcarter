import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, RotateCcw, SlidersHorizontal, X } from './icons/StudioIcons';
import { LAB_EXPERIMENTS } from '../data/siteData';
import { LabExperiment } from '../types';
import { soundFX } from '../utils/sound';

type LabIndexMode = 'WHEEL' | 'LIST' | 'GRID';

export interface LabStageProps {
  initialCode?: string | null;
  onCodeChange?: (code: string | null) => void;
}

const LazyPolkaDotsDemo = lazy(() =>
  import('./lab/PolkaDotsDemo').then((m) => ({ default: m.PolkaDotsDemo }))
);
const LazyAwkPipelineDemo = lazy(() =>
  import('./lab/AwkPipelineDemo').then((m) => ({ default: m.AwkPipelineDemo }))
);
const LazyQuantSignalDemo = lazy(() =>
  import('./lab/QuantSignalDemo').then((m) => ({ default: m.QuantSignalDemo }))
);
const LazyPocketPalDemo = lazy(() =>
  import('./lab/PocketPalDemo').then((m) => ({ default: m.PocketPalDemo }))
);
const LazyPidTuningDemo = lazy(() =>
  import('./lab/PidTuningDemo').then((m) => ({ default: m.PidTuningDemo }))
);
const LazyThreeJsSceneDemo = lazy(() =>
  import('./lab/ThreeJsSceneDemo').then((m) => ({ default: m.ThreeJsSceneDemo }))
);
const LazyDynamicScrollbarDemo = lazy(() =>
  import('./lab/DynamicScrollbarDemo').then((m) => ({ default: m.DynamicScrollbarDemo }))
);
const LazyDialDemo = lazy(() =>
  import('./lab/DialDemo').then((m) => ({ default: m.DialDemo }))
);
const LazyCoupledSpringsDemo = lazy(() =>
  import('./lab/CoupledSpringsDemo').then((m) => ({ default: m.CoupledSpringsDemo }))
);
const LazyOrigamiFoldDemo = lazy(() =>
  import('./lab/OrigamiFoldDemo').then((m) => ({ default: m.OrigamiFoldDemo }))
);
const LazyReelScrubDemo = lazy(() =>
  import('./lab/ReelScrubDemo').then((m) => ({ default: m.ReelScrubDemo }))
);

function renderLazyExperimentByCode(code: string): React.ReactNode {
  switch (code) {
    case '01':
      return <LazyPolkaDotsDemo />;
    case '02':
      return <LazyAwkPipelineDemo />;
    case '03':
      return <LazyQuantSignalDemo />;
    case '04':
      return <LazyPocketPalDemo />;
    case '05':
      return <LazyPidTuningDemo />;
    case '06':
      return <LazyThreeJsSceneDemo />;
    case '07':
      return <LazyDynamicScrollbarDemo />;
    case '08':
      return <LazyDialDemo />;
    case '09':
      return <LazyCoupledSpringsDemo />;
    case '10':
      return <LazyOrigamiFoldDemo />;
    case '11':
    default:
      return <LazyReelScrubDemo />;
  }
}

function resolveExperiment(codeOrSlug?: string | null): LabExperiment | null {
  if (!codeOrSlug) return null;
  const normalized = codeOrSlug.trim().toLowerCase();
  if (!normalized) return null;
  const padded = /^\d+$/.test(normalized) ? normalized.padStart(2, '0') : normalized;
  return (
    LAB_EXPERIMENTS.find(
      (exp) =>
        exp.code.toLowerCase() === padded ||
        exp.slug.toLowerCase() === normalized
    ) ?? null
  );
}

function wrapDiff(diff: number, total: number): number {
  let d = diff % total;
  if (d > total / 2) d -= total;
  if (d < -total / 2) d += total;
  return d;
}

const DarkPreviewArtwork: React.FC<{
  exp: LabExperiment;
  className?: string;
}> = ({ exp, className = 'w-full h-40 sm:h-44 rounded-[6px]' }) => {
  return (
    <div
      className={`relative bg-[#111110] dark:bg-[#141413] overflow-hidden flex items-center justify-center ${className}`}
      style={{
        backgroundImage: 'radial-gradient(rgba(255,255,255,0.085) 1px, transparent 1px)',
        backgroundSize: '14px 14px',
      }}
    >
      <style>{`
        @keyframes labFloat {
          0%, 100% { transform: translateY(0px) rotate(-2deg); }
          50% { transform: translateY(-6px) rotate(2deg); }
        }
        @keyframes labSpring {
          0%, 100% { transform: scaleY(0.45); }
          50% { transform: scaleY(1); }
        }
        @keyframes labFold {
          0%, 100% { transform: perspective(300px) rotateY(-22deg); }
          50% { transform: perspective(300px) rotateY(22deg); }
        }
      `}</style>

      {exp.code === '01' && (
        <div className="grid grid-cols-9 gap-2.5 opacity-95">
          {Array.from({ length: 45 }).map((_, i) => {
            const c = i % 9;
            const r = Math.floor(i / 9);
            const dist = Math.hypot(c - 4, r - 2);
            const big = Math.max(0.42, 1.75 - dist * 0.34);
            return (
              <span
                key={i}
                className="w-2 h-2 rounded-full bg-white animate-pulse"
                style={{
                  transform: `scale(${big.toFixed(2)})`,
                  opacity: Math.max(0.18, 1 - dist * 0.17),
                  animationDelay: `${Math.round(dist * 140)}ms`,
                  animationDuration: '2.2s',
                }}
              />
            );
          })}
        </div>
      )}

      {exp.code === '02' && (
        <div className="w-[78%] font-mono-tech text-[10px] space-y-2 text-emerald-300">
          <div className="px-2.5 py-1.5 rounded-[3px] bg-white/5 border border-emerald-400/30 flex items-center justify-between">
            <span>$ awk &apos;$4&gt;120 &#123;print $1,$2&#125;&apos;</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          </div>
          <div className="grid grid-cols-4 gap-1.5 opacity-85">
            {['$1', '$2', '$3', '$4'].map((tok, i) => (
              <div
                key={tok}
                className={`py-1.5 text-center rounded-[2px] border ${
                  i === 0 || i === 3
                    ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200'
                    : 'bg-white/[0.03] border-white/10 text-neutral-500'
                }`}
              >
                {tok}
              </div>
            ))}
          </div>
        </div>
      )}

      {exp.code === '03' && (
        <svg viewBox="0 0 260 120" className="w-[82%] h-[68%]">
          <line x1="10" y1="88" x2="250" y2="88" stroke="rgba(255,255,255,0.18)" strokeDasharray="4 4" />
          <path
            d="M10 88 L35 82 L60 85 L88 68 L112 72 L144 48 L175 54 L208 32 L250 22"
            fill="none"
            stroke="#10b981"
            strokeWidth="2.4"
          />
          <circle cx="250" cy="22" r="3.5" fill="#10b981" />
        </svg>
      )}

      {exp.code === '04' && (
        <div
          className="relative flex flex-col items-center"
          style={{ animation: 'labFloat 3.6s ease-in-out infinite' }}
        >
          <div className="w-12 h-3.5 -mb-1 rounded-t-[4px] bg-[#2D2D34] border border-white/20 flex flex-col justify-center gap-[2px] px-1.5">
            <span className="h-[1px] w-full bg-white/25" />
            <span className="h-[1px] w-full bg-white/20" />
          </div>
          <div className="w-22 h-30 rounded-xl bg-[#E8E6DF] border border-white/40 p-2 flex flex-col justify-between shadow-lg">
            <div className="h-12 rounded-[5px] bg-[#18181B] p-1 flex items-center justify-center">
              <div className="w-full h-full rounded-[3px] bg-[#9BBC0F] flex items-center justify-center">
                <span className="w-2.5 h-2.5 rounded-[2px] bg-[#0F380F] animate-pulse" />
              </div>
            </div>
            <div className="flex justify-between items-center px-1 pb-0.5">
              <div className="relative w-5 h-5 flex items-center justify-center">
                <span className="absolute w-4.5 h-1.5 rounded-[1px] bg-neutral-800" />
                <span className="absolute w-1.5 h-4.5 rounded-[1px] bg-neutral-800" />
              </div>
              <div className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-[#E85D3F] translate-y-0.5" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#E85D3F] -translate-y-0.5" />
              </div>
            </div>
          </div>
        </div>
      )}

      {exp.code === '05' && (
        <svg viewBox="0 0 260 120" className="w-[82%] h-[68%]">
          <line x1="10" y1="60" x2="250" y2="60" stroke="rgba(255,255,255,0.2)" strokeDasharray="3 4" />
          <path
            d="M10 100 C35 100, 42 18, 65 26 C88 34, 92 78, 118 72 C142 66, 152 54, 178 59 C205 62, 224 60, 250 60"
            fill="none"
            stroke="#f59e0b"
            strokeWidth="2.4"
          />
          <circle cx="65" cy="26" r="3" fill="#f59e0b" />
        </svg>
      )}

      {exp.code === '06' && (
        <div className="relative w-28 h-28 flex items-center justify-center">
          <div className="w-24 h-24 rounded-full border-2 border-indigo-400/70 animate-[spin_10s_linear_infinite] flex items-center justify-center">
            <span className="w-2 h-2 rounded-full bg-indigo-300 -translate-y-12" />
          </div>
          <div className="absolute w-14 h-14 rotate-45 border-2 border-amber-300/80 animate-[spin_7s_linear_infinite_reverse]" />
        </div>
      )}

      {exp.code === '07' && (
        <div className="w-[30px] h-[112px] rounded-full bg-[#09090B] border border-white/20 py-3 px-1.5 flex flex-col items-center justify-between shadow-lg">
          <span className="w-4 h-4 rounded-full bg-gradient-to-tr from-emerald-400 to-teal-200 animate-[spin_5s_linear_infinite]" />
          <div className="w-[2.5px] flex-1 my-2 rounded-full bg-white/15 overflow-hidden flex flex-col justify-start">
            <span className="w-full h-1/2 rounded-full bg-white animate-pulse" />
          </div>
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
        </div>
      )}

      {exp.code === '08' && (
        <div className="relative w-32 h-32 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full border border-dashed border-white/30 animate-[spin_14s_linear_infinite]" />
          <div className="w-20 h-20 rounded-full border border-white/15 flex items-center justify-center animate-[spin_9s_linear_infinite_reverse]">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 -translate-y-10" />
          </div>
          <div className="absolute w-9 h-9 rounded-full bg-white text-[#111113] flex items-center justify-center shadow-md">
            <span className="w-2.5 h-0.5 rounded-full bg-[#111113]" />
          </div>
        </div>
      )}

      {exp.code === '09' && (
        <div className="flex items-center gap-2 h-24">
          {Array.from({ length: 11 }).map((_, i) => (
            <span
              key={i}
              className="w-2 h-20 rounded-full bg-white/85 origin-center"
              style={{
                animation: 'labSpring 1.4s ease-in-out infinite',
                animationDelay: `${i * 85}ms`,
              }}
            />
          ))}
        </div>
      )}

      {exp.code === '10' && (
        <div className="flex items-center">
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="w-7 h-20 border border-white/15"
              style={{
                backgroundColor: idx % 2 === 0 ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.08)',
                animation: 'labFold 3.2s ease-in-out infinite',
                animationDelay: `${idx * 140}ms`,
              }}
            />
          ))}
        </div>
      )}

      {exp.code === '11' && (
        <div className="flex items-center gap-5">
          {[0, 1].map((spool) => (
            <div
              key={spool}
              className="w-16 h-16 rounded-full border-2 border-white/35 bg-white/5 flex items-center justify-center animate-[spin_6s_linear_infinite]"
              style={{ animationDirection: spool === 1 ? 'reverse' : 'normal' }}
            >
              <div className="w-5 h-5 rounded-full border border-dashed border-amber-300" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const ExperimentChunkFallback: React.FC<{ title: string }> = ({ title }) => (
  <div className="w-full h-full bg-[#F5F5F2] dark:bg-[#181817] flex flex-col items-center justify-center gap-2">
    <div className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[var(--ink-secondary)]">
      INITIALIZING MODULE
    </div>
    <div className="text-[20px] sm:text-[24px] font-semibold tracking-tight text-[var(--ink-primary)]">
      {title}
    </div>
  </div>
);

interface VeilState {
  exp: LabExperiment;
  visible: boolean;
  progress: number;
}

export const LabStage: React.FC<LabStageProps> = ({ initialCode, onCodeChange }) => {
  const total = LAB_EXPERIMENTS.length;
  const initialMatched = resolveExperiment(initialCode);
  const [viewMode, setViewMode] = useState<LabIndexMode>('WHEEL');
  const [activeExp, setActiveExp] = useState<LabExperiment | null>(initialMatched);
  const [veilState, setVeilState] = useState<VeilState | null>(null);
  const [resetNonce, setResetNonce] = useState(0);
  const [inspectorOpen, setInspectorOpen] = useState(false);

  const activeExpRef = useRef<LabExperiment | null>(activeExp);
  activeExpRef.current = activeExp;
  const pendingOpenCodeRef = useRef<string | null>(null);
  const veilTimersRef = useRef<number[]>([]);

  const initialIdx = initialMatched
    ? LAB_EXPERIMENTS.findIndex((e) => e.id === initialMatched.id)
    : 0;
  const targetWheelRef = useRef(initialIdx);
  const currentWheelRef = useRef(initialIdx);
  const [wheelPos, setWheelPos] = useState(initialIdx);
  const [wheelIndex, setWheelIndex] = useState(initialIdx);
  const lastWheelTick = useRef(initialIdx);
  const lastWheelAt = useRef(-Infinity);

  const clearVeilTimers = () => {
    veilTimersRef.current.forEach((id) => window.clearTimeout(id));
    veilTimersRef.current = [];
  };

  useEffect(() => clearVeilTimers, []);

  useEffect(() => {
    const matched = resolveExperiment(initialCode);
    const curCode = activeExpRef.current?.code ?? null;
    const nextCode = matched?.code ?? null;
    if (nextCode && pendingOpenCodeRef.current === nextCode) return;
    if (curCode === nextCode) return;

    pendingOpenCodeRef.current = null;
    clearVeilTimers();
    setVeilState(null);
    setResetNonce(0);
    setActiveExp(matched);
    if (matched) {
      const idx = LAB_EXPERIMENTS.findIndex((e) => e.id === matched.id);
      if (idx >= 0) {
        targetWheelRef.current = idx;
        currentWheelRef.current = idx;
        lastWheelTick.current = idx;
        setWheelPos(idx);
        setWheelIndex(idx);
      }
    }
  }, [initialCode]);

  useEffect(() => {
    let raf = 0;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let previousFrame = performance.now();
    const loop = (now: number) => {
      const elapsed = Math.min(64, now - previousFrame);
      previousFrame = now;
      if (now - lastWheelAt.current > 120) {
        targetWheelRef.current = Math.round(targetWheelRef.current);
      }
      const diff = targetWheelRef.current - currentWheelRef.current;
      if (diff !== 0) {
        currentWheelRef.current += reducedMotion.matches || Math.abs(diff) < 0.001
          ? diff
          : diff * (1 - Math.exp(-elapsed / 100));
        setWheelPos(currentWheelRef.current);
        const idx = ((Math.round(currentWheelRef.current) % total) + total) % total;
        if (idx !== lastWheelTick.current) {
          lastWheelTick.current = idx;
          setWheelIndex(idx);
          soundFX.tick(690, 0.014, 0.014);
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [total]);

  useEffect(() => {
    if (activeExp || viewMode !== 'WHEEL') return;
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.defaultPrevented || document.querySelector('[aria-modal="true"]')) return;
      if (window.innerWidth < 1024) return;
      e.preventDefault();
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1;
      const primaryDelta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      lastWheelAt.current = performance.now();
      targetWheelRef.current += Math.max(-1.2, Math.min(1.2, primaryDelta * unit * 0.0048));
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.altKey || event.metaKey || event.ctrlKey) return;
      if (document.querySelector('[aria-modal="true"]')) return;
      if (event.target instanceof Element && event.target.closest('input, textarea, [contenteditable]')) return;
      if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
      event.preventDefault();
      targetWheelRef.current = Math.round(targetWheelRef.current) + (event.key === 'ArrowDown' ? 1 : -1);
    };
    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeExp, viewMode]);

  const openWithVeil = (exp: LabExperiment) => {
    clearVeilTimers();
    const isAlreadyInStage = Boolean(activeExpRef.current);
    pendingOpenCodeRef.current = exp.code;
    soundFX.shutterSnap();
    setVeilState({ exp, visible: true, progress: 12 });
    onCodeChange?.(exp.code);

    if (!isAlreadyInStage) {
      pendingOpenCodeRef.current = null;
      setResetNonce(0);
      setActiveExp(exp);
    }

    const tProgress = window.setTimeout(() => {
      setVeilState((prev) => (prev ? { ...prev, progress: 100 } : null));
    }, 28);

    const tSwap = window.setTimeout(() => {
      pendingOpenCodeRef.current = null;
      if (isAlreadyInStage) {
        setResetNonce(0);
        setActiveExp(exp);
      }
    }, 170);

    const tDissolve = window.setTimeout(() => {
      setVeilState((prev) => (prev ? { ...prev, visible: false } : null));
    }, 400);

    const tClear = window.setTimeout(() => {
      setVeilState(null);
    }, 700);

    veilTimersRef.current = [tProgress, tSwap, tDissolve, tClear];
  };

  const closeExperiment = () => {
    clearVeilTimers();
    pendingOpenCodeRef.current = null;
    setVeilState(null);
    setInspectorOpen(false);
    setResetNonce(0);
    soundFX.detentClick(740);
    setActiveExp(null);
    onCodeChange?.(null);
  };

  const paginateExperiment = (dir: -1 | 1) => {
    if (!activeExp) return;
    const curIdx = LAB_EXPERIMENTS.findIndex((e) => e.id === activeExp.id);
    const nextIdx = (curIdx + dir + total) % total;
    openWithVeil(LAB_EXPERIMENTS[nextIdx]);
  };

  /* ==========================================================================
     NEAR-FRAMELESS INDIVIDUAL EXPERIMENT STAGE + LIVE INSPECTOR DRAWER
  ========================================================================== */
  if (activeExp) {
    return (
      <section className="lab-stage relative w-full h-full pt-16 pb-14 px-2 sm:px-6 flex flex-col items-center justify-between select-none">
        {/* Clean Near-Frameless Experiment Canvas */}
        <div className="relative w-full max-w-[1220px] flex-1 min-h-[320px] rounded-[6px] bg-[var(--surface-elevated)]/40 dark:bg-[#181817]/60 border border-[var(--border-hairline)] overflow-hidden">
          <div key={`${activeExp.code}-${resetNonce}`} className="w-full h-full">
            <Suspense fallback={<ExperimentChunkFallback title={activeExp.title} />}>
              {renderLazyExperimentByCode(activeExp.code)}
            </Suspense>
          </div>

          {/* Top-Left Tiny Back Corner Icon */}
          <button
            type="button"
            onClick={closeExperiment}
            aria-label="Back to Lab Index"
            title="Back to Lab Index"
            className="absolute top-3.5 left-3.5 z-20 w-8 h-8 rounded-[4px] flex items-center justify-center bg-[var(--surface-elevated)]/92 dark:bg-[#1b1b1a]/92 backdrop-blur-md border border-[var(--border-hairline)] text-[var(--ink-primary)] shadow-xs hover:bg-[var(--surface-elevated)] active:scale-95 transition cursor-pointer"
          >
            <ArrowLeft size={14} />
          </button>

          {/* Top-Right Tiny Controls: Reset + Under-the-Hood Inspector Drawer Toggle */}
          <div className="absolute top-3.5 right-3.5 z-20 flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                soundFX.detentClick(860);
                setResetNonce((n) => n + 1);
              }}
              aria-label="Reset experiment"
              title="Reset experiment"
              className="w-8 h-8 rounded-[4px] flex items-center justify-center bg-[var(--surface-elevated)]/92 dark:bg-[#1b1b1a]/92 backdrop-blur-md border border-[var(--border-hairline)] text-[var(--ink-primary)] shadow-xs hover:bg-[var(--surface-elevated)] active:scale-95 transition cursor-pointer"
            >
              <RotateCcw size={13.5} />
            </button>
            <button
              type="button"
              onClick={() => {
                soundFX.detentClick(980);
                setInspectorOpen((v) => !v);
              }}
              aria-label="Under the Hood Inspector"
              title="Under the Hood Inspector"
              className={`h-8 px-2.5 rounded-[4px] inline-flex items-center gap-1.5 font-mono-tech text-[10px] uppercase backdrop-blur-md border transition cursor-pointer ${
                inspectorOpen
                  ? 'bg-[#141414] text-[#f9f8f4] dark:bg-[#e8e6e1] dark:text-[#141414] border-transparent'
                  : 'bg-[var(--surface-elevated)]/92 dark:bg-[#1b1b1a]/92 border-[var(--border-hairline)] text-[var(--ink-primary)]'
              }`}
            >
              <SlidersHorizontal size={12.5} />
              <span className="hidden sm:inline">INSPECT</span>
            </button>
          </div>

          {/* Slide-Out "Under the Hood" Live Inspector Drawer */}
          {inspectorOpen && (
            <aside className="absolute top-14 right-3.5 bottom-3.5 z-25 w-[290px] sm:w-[320px] rounded-[4px] bg-[var(--surface-elevated)]/96 dark:bg-[#1b1b1a]/96 backdrop-blur-md border border-[var(--border-hairline)] shadow-[0_12px_36px_rgba(0,0,0,0.22)] p-4 flex flex-col justify-between overflow-y-auto">
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-2.5">
                  <div>
                    <div className="font-mono-tech text-[9px] uppercase text-[var(--ink-muted)]">
                      UNDER THE HOOD · LAB {activeExp.code}
                    </div>
                    <div className="text-[14px] font-semibold text-[var(--ink-primary)]">
                      {activeExp.title}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setInspectorOpen(false)}
                    className="w-6 h-6 rounded-[3px] flex items-center justify-center text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
                    aria-label="Close inspector"
                  >
                    <X size={13} />
                  </button>
                </div>

                <div>
                  <div className="font-mono-tech text-[9px] uppercase text-[var(--ink-muted)] mb-1">
                    GOVERNING EQUATION / MODEL
                  </div>
                  <div className="p-2.5 rounded-[3px] bg-black/[0.04] dark:bg-[#111110] border border-[var(--border-hairline)] font-mono-tech text-[10.5px] text-[var(--ink-primary)] break-words">
                    {activeExp.inspector.formula}
                  </div>
                </div>

                <div>
                  <div className="font-mono-tech text-[9px] uppercase text-[var(--ink-muted)] mb-1.5">
                    RUNTIME CONSTANTS
                  </div>
                  <div className="divide-y divide-[var(--border-hairline)] border border-[var(--border-hairline)] rounded-[3px]">
                    {activeExp.inspector.constants.map((c) => (
                      <div
                        key={c.label}
                        className="px-2.5 py-1.5 flex items-center justify-between font-mono-tech text-[10px]"
                      >
                        <span className="text-[var(--ink-secondary)]">{c.label}</span>
                        <span className="text-[var(--ink-primary)] font-medium">{c.value}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <p className="text-[11.5px] leading-relaxed text-[var(--ink-secondary)]">
                  {activeExp.description}
                </p>
              </div>

              <div className="pt-3 mt-3 border-t border-[var(--border-hairline)] flex items-center justify-between font-mono-tech text-[9.5px]">
                <span className="text-[var(--ink-muted)] truncate pr-2">
                  {activeExp.inspector.sourceFile}
                </span>
                <a
                  href={activeExp.inspector.repoPath}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[var(--ink-primary)] hover:underline shrink-0"
                >
                  <span>SOURCE</span>
                  <ArrowUpRight size={11} />
                </a>
              </div>
            </aside>
          )}

          {/* Frosted-Glass Experiment Transition Veil */}
          {veilState && (
            <div
              className={`absolute inset-0 z-30 bg-white/75 dark:bg-[#181817]/80 flex flex-col items-center justify-center px-6 text-center transition-opacity duration-300 ease-out ${
                veilState.visible
                  ? 'opacity-100 pointer-events-auto'
                  : 'opacity-0 pointer-events-none'
              }`}
              style={{
                backdropFilter: 'blur(18px)',
                WebkitBackdropFilter: 'blur(18px)',
              }}
            >
              <span className="font-mono-tech text-[9.5px] uppercase tracking-[0.16em] px-2 py-0.5 rounded-[3px] bg-black/[0.045] dark:bg-white/[0.08] border border-[var(--border-hairline)] text-[var(--ink-secondary)] mb-3">
                {veilState.exp.tags[0]}
              </span>
              <div className="text-[26px] sm:text-[36px] font-semibold tracking-tight text-[var(--ink-primary)]">
                {veilState.exp.title}
              </div>
              <div className="mt-4 w-44 sm:w-56">
                <div className="h-[2px] w-full bg-black/10 dark:bg-white/15 overflow-hidden">
                  <div
                    className="h-full bg-[var(--ink-primary)] transition-all duration-300 ease-out"
                    style={{ width: `${veilState.progress}%` }}
                  />
                </div>
                <div className="mt-2 font-mono-tech text-[9.5px] uppercase tracking-[0.22em] text-[var(--ink-secondary)]">
                  LOADING EXPERIMENT
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Clean Bottom Pager: ← XX/11 → */}
        <div className="mt-2.5 flex items-center gap-2 p-1 rounded-[4px] bg-[var(--surface-elevated)] dark:bg-[#1b1b1a] border border-[var(--border-hairline)] shadow-xs">
          <button
            type="button"
            onClick={() => paginateExperiment(-1)}
            className="w-7 h-7 rounded-[3px] flex items-center justify-center text-[var(--ink-primary)] hover:bg-black/5 dark:hover:bg-white/10 transition cursor-pointer"
            aria-label="Previous experiment"
          >
            <ArrowLeft size={13.5} />
          </button>
          <span className="px-3 font-mono-tech text-[11px] font-medium text-[var(--ink-primary)] tabular-nums">
            {activeExp.code} / 11
          </span>
          <button
            type="button"
            onClick={() => paginateExperiment(1)}
            className="w-7 h-7 rounded-[3px] flex items-center justify-center text-[var(--ink-primary)] hover:bg-black/5 dark:hover:bg-white/10 transition cursor-pointer"
            aria-label="Next experiment"
          >
            <ArrowRight size={13.5} />
          </button>
        </div>
      </section>
    );
  }

  /* ==========================================================================
     LAB INDEX VIEW (WHEEL | LIST | GRID)
  ========================================================================== */
  const previewExp = LAB_EXPERIMENTS[wheelIndex] || LAB_EXPERIMENTS[0];

  return (
    <section className="lab-stage relative w-full h-full overflow-y-auto lg:overflow-hidden no-scrollbar flex flex-col justify-between pt-20 pb-8 sm:pb-10 px-4 sm:px-10 select-none">
      {/* WHEEL MODE: Oversized Tight-Tracked Radial Wheel + Pure Visual Dark Preview */}
      {viewMode === 'WHEEL' && (
        <div className="lab-wheel-layout flex-1 max-w-[1260px] w-full mx-auto grid grid-cols-1 lg:grid-cols-12 items-center gap-6 lg:gap-8">
          {/* Left Oversized Radial Wheel (top/bottom bleed cleanly off edge) */}
          <div className="relative lg:col-span-7 h-[300px] sm:h-[370px] lg:h-[520px] flex items-center overflow-hidden lg:overflow-visible">
            {LAB_EXPERIMENTS.map((exp, idx) => {
              const rel = wrapDiff(idx - wheelPos, total);
              if (Math.abs(rel) > 4.2) return null;

              const angle = rel * 0.205;
              const y = Math.sin(angle) * 328;
              const x = 28 - (1 - Math.cos(angle)) * 254;
              const rot = rel * 7.2;
              const isCenter = Math.abs(rel) < 0.45;
              const opacity = Math.max(0.44, 1 - Math.abs(rel) * 0.13);

              return (
                <button
                  key={exp.id}
                  type="button"
                  aria-pressed={isCenter}
                  onClick={() => {
                    if (isCenter) openWithVeil(exp);
                    else targetWheelRef.current = Math.round(currentWheelRef.current + rel);
                  }}
                  className="absolute left-0 sm:left-4 flex items-center gap-3 cursor-pointer will-change-transform"
                  style={{
                    transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg)`,
                    opacity,
                  }}
                >
                  <span className="sr-only">
                    {exp.code}
                  </span>
                  <span
                    className={`tracking-[-0.04em] transition-all duration-150 whitespace-nowrap ${
                      isCenter
                        ? 'text-[clamp(28px,3.8vw,60px)] font-semibold text-[var(--ink-primary)]'
                        : 'text-[clamp(25px,3.65vw,58px)] font-medium text-[var(--ink-secondary)]'
                    }`}
                  >
                    {exp.title}
                  </span>

                  {isCenter && (
                    <div className="hidden sm:flex items-center gap-1.5 ml-2">
                      {exp.tags.slice(0, 2).map((tag) => (
                        <span
                          key={tag}
                          className="font-mono-tech text-[9px] uppercase px-2 py-0.5 rounded-[3px] bg-[var(--surface-elevated)] dark:bg-[#232321] border border-[var(--border-hairline)] text-[var(--ink-secondary)]"
                        >
                          {tag}
                        </span>
                      ))}
                      {exp.isNew && (
                        <span className="font-mono-tech text-[9px] uppercase px-1.5 py-0.5 rounded-[3px] bg-[var(--ink-primary)] text-[var(--surface-elevated)]">
                          NEW
                        </span>
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Right 100% Pure Visual Media Dark Preview Card */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <button
              type="button"
              onClick={() => openWithVeil(previewExp)}
              aria-label={`Open ${previewExp.title}`}
              className="group relative w-full max-w-[365px] aspect-[1.32] rounded-[5px] bg-[#111110] ring-1 ring-black/15 dark:ring-white/12 shadow-[0_2px_6px_rgba(0,0,0,0.16),0_14px_40px_rgba(0,0,0,0.17)] overflow-hidden flex items-center justify-center hover:scale-[1.015] transition-transform duration-200 cursor-pointer"
            >
              <DarkPreviewArtwork key={previewExp.id} exp={previewExp} className="lab-preview w-full h-full" />
            </button>
          </div>
        </div>
      )}

      {/* LIST MODE */}
      {viewMode === 'LIST' && (
        <div
          onWheel={(e) => e.stopPropagation()}
          className="flex-1 max-w-[880px] w-full mx-auto overflow-y-auto no-scrollbar py-2 sm:py-4"
        >
          <div className="rounded-[4px] bg-[var(--surface-elevated)] dark:bg-[#1b1b1a] border border-[var(--border-hairline)] divide-y divide-[var(--border-hairline)] overflow-hidden shadow-xs">
            {LAB_EXPERIMENTS.map((exp) => (
              <button
                key={exp.id}
                type="button"
                onClick={() => openWithVeil(exp)}
                className="w-full px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3 hover:bg-black/4 dark:hover:bg-white/5 transition text-left cursor-pointer"
              >
                <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                  <span className="font-mono-tech text-[11px] text-[var(--ink-muted)] shrink-0">
                    {exp.code}
                  </span>
                  <span className="text-[15.5px] sm:text-[17px] font-semibold text-[var(--ink-primary)] truncate">
                    {exp.title}
                  </span>
                  {exp.isNew && (
                    <span className="font-mono-tech text-[9px] uppercase px-1.5 py-0.5 rounded-[2px] bg-[var(--ink-primary)] text-[var(--surface-elevated)] shrink-0">
                      NEW
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {exp.tags.slice(0, 2).map((t) => (
                    <span
                      key={t}
                      className="hidden sm:inline-block font-mono-tech text-[9.5px] uppercase px-2 py-0.5 rounded-[3px] border border-[var(--border-hairline)] text-[var(--ink-secondary)]"
                    >
                      {t}
                    </span>
                  ))}
                  <ArrowUpRight size={14} className="text-[var(--ink-secondary)] ml-1" />
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* GRID MODE */}
      {viewMode === 'GRID' && (
        <div
          onWheel={(e) => e.stopPropagation()}
          className="flex-1 max-w-[1140px] w-full mx-auto overflow-y-auto no-scrollbar py-2 sm:py-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
        >
          {LAB_EXPERIMENTS.map((exp) => (
            <div
              key={exp.id}
              onClick={() => openWithVeil(exp)}
              className="rounded-[6px] bg-[#181817] text-[#e8e6e1] p-3.5 border border-white/10 hover:scale-[1.015] transition cursor-pointer flex flex-col justify-between"
            >
              <DarkPreviewArtwork exp={exp} />
              <div className="mt-3 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <span className="font-mono-tech text-[9.5px] text-neutral-400">
                    {exp.code} · {exp.tags[0]}
                  </span>
                  <h4 className="text-[16px] font-semibold truncate">{exp.title}</h4>
                </div>
                <ArrowUpRight size={15} className="text-neutral-400 shrink-0" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Bottom-Center Crisp Paper-Radius LIST | WHEEL | GRID Switcher */}
      <div className="mx-auto mt-4 flex items-center p-1 rounded-[4px] bg-[var(--surface-elevated)] dark:bg-[#1b1b1a] border border-[var(--border-hairline)] shadow-xs z-30 shrink-0">
        {(['LIST', 'WHEEL', 'GRID'] as const).map((id) => {
          const active = viewMode === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => {
                soundFX.detentClick(860);
                setViewMode(id);
              }}
              className={`px-3.5 py-1.5 rounded-[3px] font-mono-tech text-[10px] uppercase tracking-wider transition cursor-pointer ${
                active
                  ? 'bg-[#141414] text-[#f9f8f4] dark:bg-[#e8e6e1] dark:text-[#141414] font-semibold'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              {id}
            </button>
          );
        })}
      </div>
    </section>
  );
};

export default LabStage;
