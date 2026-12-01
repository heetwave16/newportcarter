import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  LayoutGrid,
  List,
  Disc,
  RotateCcw,
} from 'lucide-react';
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
const LazyDialDemo = lazy(() =>
  import('./lab/DialDemo').then((m) => ({ default: m.DialDemo }))
);
const LazyLiveCursorsDemo = lazy(() =>
  import('./lab/LiveCursorsDemo').then((m) => ({ default: m.LiveCursorsDemo }))
);
const LazyPocketPalDemo = lazy(() =>
  import('./lab/PocketPalDemo').then((m) => ({ default: m.PocketPalDemo }))
);
const LazyHeartDemo = lazy(() =>
  import('./lab/HeartDemo').then((m) => ({ default: m.HeartDemo }))
);
const LazyThreeJsSceneDemo = lazy(() =>
  import('./lab/ThreeJsSceneDemo').then((m) => ({ default: m.ThreeJsSceneDemo }))
);
const LazyDynamicScrollbarDemo = lazy(() =>
  import('./lab/DynamicScrollbarDemo').then((m) => ({ default: m.DynamicScrollbarDemo }))
);
const LazyKineticMatrixDemo = lazy(() =>
  import('./lab/KineticMatrixDemo').then((m) => ({ default: m.KineticMatrixDemo }))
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
      return <LazyDialDemo />;
    case '03':
      return <LazyLiveCursorsDemo />;
    case '04':
      return <LazyPocketPalDemo />;
    case '05':
      return <LazyHeartDemo />;
    case '06':
      return <LazyThreeJsSceneDemo />;
    case '07':
      return <LazyDynamicScrollbarDemo />;
    case '08':
      return <LazyKineticMatrixDemo />;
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
}> = ({ exp, className = 'w-full h-40 sm:h-44 rounded-2xl' }) => {
  return (
    <div
      className={`relative bg-[#111113] [:is(.dark,.dark-theme)_&]:bg-[#141417] overflow-hidden flex items-center justify-center ${className}`}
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
        @keyframes labCursorA {
          0%, 100% { transform: translate(-34px, -16px); }
          50% { transform: translate(18px, -28px); }
        }
        @keyframes labCursorB {
          0%, 100% { transform: translate(32px, 20px); }
          50% { transform: translate(-18px, 12px); }
        }
        @keyframes labSpring {
          0%, 100% { transform: scaleY(0.45); }
          50% { transform: scaleY(1); }
        }
        @keyframes labBeat {
          0%, 100% { transform: scale(0.92); }
          18% { transform: scale(1.1); }
          34% { transform: scale(0.96); }
          50% { transform: scale(1.06); }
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

      {exp.code === '03' && (
        <div className="relative w-full h-full flex items-center justify-center">
          <div
            className="absolute flex items-center gap-1.5"
            style={{ animation: 'labCursorA 3.8s ease-in-out infinite' }}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path
                d="M2 1.5L13.5 7.5L8 9L5.5 14L2 1.5Z"
                fill="#10B981"
                stroke="#052E16"
                strokeWidth="1"
              />
            </svg>
            <span className="w-8 h-2.5 rounded-full bg-emerald-500/80" />
          </div>
          <div
            className="absolute flex items-center gap-1.5"
            style={{ animation: 'labCursorB 4.2s ease-in-out infinite' }}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path
                d="M2 1.5L13.5 7.5L8 9L5.5 14L2 1.5Z"
                fill="#3B82F6"
                stroke="#172554"
                strokeWidth="1"
              />
            </svg>
            <span className="w-10 h-2.5 rounded-full bg-blue-500/80" />
          </div>
        </div>
      )}

      {exp.code === '04' && (
        <div
          className="relative flex flex-col items-center"
          style={{ animation: 'labFloat 3.6s ease-in-out infinite' }}
        >
          {/* Protruding top cartridge */}
          <div className="w-12 h-3.5 -mb-1 rounded-t-[4px] bg-[#2D2D34] border border-white/20 flex flex-col justify-center gap-[2px] px-1.5">
            <span className="h-[1px] w-full bg-white/25" />
            <span className="h-[1px] w-full bg-white/20" />
          </div>
          {/* Handheld body */}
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
        <div
          className="flex items-center justify-center"
          style={{ animation: 'labBeat 1.5s ease-in-out infinite' }}
        >
          <svg width="74" height="68" viewBox="0 0 74 68" fill="none">
            <path
              d="M37 61C37 61 9 43.2 9 23.5C9 14.4 16.2 7.5 24.8 7.5C30.1 7.5 34.7 10.2 37 14.3C39.3 10.2 43.9 7.5 49.2 7.5C57.8 7.5 65 14.4 65 23.5C65 43.2 37 61 37 61Z"
              stroke="#FB7185"
              strokeWidth="2.2"
              strokeDasharray="3 4"
              fill="rgba(251,113,133,0.14)"
            />
          </svg>
        </div>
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
        <div className="grid grid-cols-7 gap-2">
          {Array.from({ length: 28 }).map((_, i) => {
            const col = i % 7;
            const row = Math.floor(i / 7);
            return (
              <span
                key={i}
                className="w-2.5 h-4 rounded-[2px] bg-white/80"
                style={{
                  animation: 'labSpring 1.6s ease-in-out infinite',
                  animationDelay: `${(col + row) * 90}ms`,
                }}
              />
            );
          })}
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
  <div className="w-full h-full rounded-[20px] bg-[#F5F5F2] [:is(.dark,.dark-theme)_&]:bg-[#18181B] border border-black/5 [:is(.dark,.dark-theme)_&]:border-white/10 flex flex-col items-center justify-center gap-2">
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

  const activeExpRef = useRef<LabExperiment | null>(activeExp);
  activeExpRef.current = activeExp;
  const pendingOpenCodeRef = useRef<string | null>(null);
  const veilTimersRef = useRef<number[]>([]);

  // Curved wheel physics state
  const initialIdx = initialMatched
    ? LAB_EXPERIMENTS.findIndex((e) => e.id === initialMatched.id)
    : 0;
  const targetWheelRef = useRef(initialIdx);
  const currentWheelRef = useRef(initialIdx);
  const [wheelPos, setWheelPos] = useState(initialIdx);
  const [wheelIndex, setWheelIndex] = useState(initialIdx);
  const lastWheelTick = useRef(initialIdx);

  const clearVeilTimers = () => {
    veilTimersRef.current.forEach((id) => window.clearTimeout(id));
    veilTimersRef.current = [];
  };

  useEffect(() => clearVeilTimers, []);

  // Sync deep-link initialCode changes (e.g. initial load / popstate / command palette)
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
    const loop = () => {
      const diff = targetWheelRef.current - currentWheelRef.current;
      if (Math.abs(diff) > 0.0005) {
        currentWheelRef.current += diff * 0.13;
        setWheelPos(currentWheelRef.current);
        const idx = ((Math.round(currentWheelRef.current) % total) + total) % total;
        if (idx !== lastWheelTick.current) {
          lastWheelTick.current = idx;
          setWheelIndex(idx);
          soundFX.tick(690, 0.015, 0.015);
        }
      } else {
        const snap = Math.round(targetWheelRef.current) - targetWheelRef.current;
        if (Math.abs(snap) > 0.001) {
          targetWheelRef.current += snap * 0.1;
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [total]);

  // Wheel handler on Lab index when in WHEEL mode
  useEffect(() => {
    if (activeExp || viewMode !== 'WHEEL') return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      targetWheelRef.current += Math.max(-1.2, Math.min(1.2, e.deltaY * 0.0048));
    };
    window.addEventListener('wheel', onWheel, { passive: false });
    return () => window.removeEventListener('wheel', onWheel);
  }, [activeExp, viewMode]);

  const openWithVeil = (exp: LabExperiment) => {
    clearVeilTimers();
    const isAlreadyInStage = Boolean(activeExpRef.current);
    pendingOpenCodeRef.current = exp.code;
    soundFX.tick(580);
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
    }, 420);

    const tClear = window.setTimeout(() => {
      setVeilState(null);
    }, 740);

    veilTimersRef.current = [tProgress, tSwap, tDissolve, tClear];
  };

  const closeExperiment = () => {
    clearVeilTimers();
    pendingOpenCodeRef.current = null;
    setVeilState(null);
    setResetNonce(0);
    soundFX.tick(520);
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
     FRAMED INDIVIDUAL EXPERIMENT VIEW (01/11 .. 11/11)
  ========================================================================== */
  if (activeExp) {
    return (
      <section className="relative w-full h-full pt-24 pb-8 sm:pb-12 px-4 sm:px-10 flex flex-col items-center justify-between select-none">
        {/* Top Experiment Context Bar */}
        <div className="w-full max-w-[1080px] flex flex-wrap items-center justify-between gap-2.5 sm:gap-3 mb-3">
          <button
            type="button"
            onClick={closeExperiment}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--surface-elevated)] [:is(.dark,.dark-theme)_&]:bg-[#1E1E22] border border-[var(--border-hairline)] [:is(.dark,.dark-theme)_&]:border-white/10 text-[12.5px] font-medium text-[var(--ink-primary)] hover:scale-103 transition cursor-pointer"
          >
            <ArrowLeft size={13.5} />
            <span>Lab Index</span>
          </button>

          <div className="flex items-center gap-2">
            <span className="font-semibold text-[14px] sm:text-[15px] text-[var(--ink-primary)]">
              {activeExp.title}
            </span>
            {activeExp.tags.map((t) => (
              <span
                key={t}
                className="hidden sm:inline-block font-mono-tech text-[9.5px] uppercase px-2.5 py-0.5 rounded-full bg-[var(--surface-elevated)] [:is(.dark,.dark-theme)_&]:bg-[#1E1E22] border border-[var(--border-hairline)] [:is(.dark,.dark-theme)_&]:border-white/10 text-[var(--ink-secondary)]"
              >
                {t}
              </span>
            ))}
          </div>

          <div className="hidden lg:block font-mono-tech text-[10px] uppercase text-[var(--ink-secondary)]">
            {activeExp.hint}
          </div>
        </div>

        {/* Framed Interactive Canvas Stage */}
        <div className="relative w-full max-w-[1080px] flex-1 min-h-[300px] rounded-[24px] sm:rounded-[26px] p-2 sm:p-2.5 bg-[var(--surface-elevated)] [:is(.dark,.dark-theme)_&]:bg-[#18181B] border border-[var(--border-hairline)] [:is(.dark,.dark-theme)_&]:border-white/10 shadow-[0_20px_60px_rgba(0,0,0,0.10)] overflow-hidden">
          <div key={`${activeExp.code}-${resetNonce}`} className="w-full h-full">
            <Suspense fallback={<ExperimentChunkFallback title={activeExp.title} />}>
              {renderLazyExperimentByCode(activeExp.code)}
            </Suspense>
          </div>

          {/* Crisp Square Corner Utility Buttons */}
          <button
            type="button"
            onClick={closeExperiment}
            aria-label="Back to Lab Index"
            title="Back to Lab Index"
            className="absolute top-4 left-4 z-20 w-8 h-8 rounded-[8px] flex items-center justify-center bg-white/90 [:is(.dark,.dark-theme)_&]:bg-[#1E1E22]/90 backdrop-blur-md border border-black/12 [:is(.dark,.dark-theme)_&]:border-white/15 text-[#141414] [:is(.dark,.dark-theme)_&]:text-[#F3F3F0] shadow-sm hover:scale-105 active:scale-95 transition cursor-pointer"
          >
            <ArrowLeft size={14} />
          </button>

          <button
            type="button"
            onClick={() => {
              soundFX.tick(620);
              setResetNonce((n) => n + 1);
            }}
            aria-label="Reset experiment"
            title="Reset experiment"
            className="absolute top-4 right-4 z-20 w-8 h-8 rounded-[8px] flex items-center justify-center bg-white/90 [:is(.dark,.dark-theme)_&]:bg-[#1E1E22]/90 backdrop-blur-md border border-black/12 [:is(.dark,.dark-theme)_&]:border-white/15 text-[#141414] [:is(.dark,.dark-theme)_&]:text-[#F3F3F0] shadow-sm hover:scale-105 active:scale-95 transition cursor-pointer"
          >
            <RotateCcw size={13.5} />
          </button>

          {/* Frosted-Glass Experiment Transition Veil */}
          {veilState && (
            <div
              className={`absolute inset-0 z-30 rounded-[22px] sm:rounded-[24px] bg-white/75 [:is(.dark,.dark-theme)_&]:bg-[#18181B]/78 flex flex-col items-center justify-center px-6 text-center transition-opacity duration-300 ease-out ${
                veilState.visible
                  ? 'opacity-100 pointer-events-auto'
                  : 'opacity-0 pointer-events-none'
              }`}
              style={{
                backdropFilter: 'blur(18px)',
                WebkitBackdropFilter: 'blur(18px)',
              }}
            >
              <span className="font-mono-tech text-[9.5px] uppercase tracking-[0.16em] px-2.5 py-0.5 rounded-full bg-black/[0.045] [:is(.dark,.dark-theme)_&]:bg-white/[0.08] border border-black/10 [:is(.dark,.dark-theme)_&]:border-white/15 text-[var(--ink-secondary)] mb-3">
                {veilState.exp.tags[0]}
              </span>
              <div className="text-[26px] sm:text-[36px] font-semibold tracking-tight text-[var(--ink-primary)]">
                {veilState.exp.title}
              </div>
              <div className="mt-4 w-44 sm:w-56">
                <div className="h-[2px] w-full rounded-full bg-black/10 [:is(.dark,.dark-theme)_&]:bg-white/15 overflow-hidden">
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

        {/* Bottom Pagination Pill: ← XX/11 → */}
        <div className="mt-3 sm:mt-4 flex items-center gap-2 p-1 rounded-full bg-[var(--surface-elevated)] [:is(.dark,.dark-theme)_&]:bg-[#1E1E22] border border-[var(--border-hairline)] [:is(.dark,.dark-theme)_&]:border-white/10 shadow-sm">
          <button
            type="button"
            onClick={() => paginateExperiment(-1)}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--ink-primary)] hover:bg-black/5 [:is(.dark,.dark-theme)_&]:hover:bg-white/10 transition cursor-pointer"
            aria-label="Previous experiment"
          >
            <ArrowLeft size={14} />
          </button>
          <span className="px-3 font-mono-tech text-[11.5px] font-medium text-[var(--ink-primary)]">
            {activeExp.code} / 11
          </span>
          <button
            type="button"
            onClick={() => paginateExperiment(1)}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--ink-primary)] hover:bg-black/5 [:is(.dark,.dark-theme)_&]:hover:bg-white/10 transition cursor-pointer"
            aria-label="Next experiment"
          >
            <ArrowRight size={14} />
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
    <section className="relative w-full h-full overflow-y-auto lg:overflow-hidden no-scrollbar flex flex-col justify-between pt-24 pb-8 sm:pb-12 px-4 sm:px-12 select-none">
      {/* WHEEL MODE: Left Curved Typographic Wheel + Right Live Dark Preview Card */}
      {viewMode === 'WHEEL' && (
        <div className="flex-1 max-w-[1180px] w-full mx-auto grid grid-cols-1 lg:grid-cols-12 items-center gap-6 lg:gap-8">
          {/* Left Curved Typographic Wheel */}
          <div className="relative lg:col-span-7 h-[290px] sm:h-[360px] lg:h-[420px] flex items-center overflow-hidden">
            {LAB_EXPERIMENTS.map((exp, idx) => {
              const rel = wrapDiff(idx - wheelPos, total);
              if (Math.abs(rel) > 4.2) return null;

              const y = rel * 54;
              const x = Math.pow(Math.abs(rel), 1.65) * 16;
              const rot = rel * 2.6;
              const isCenter = Math.abs(rel) < 0.45;
              const opacity = Math.max(0.14, 1 - Math.abs(rel) * 0.24);

              return (
                <div
                  key={exp.id}
                  onClick={() => {
                    if (isCenter) openWithVeil(exp);
                    else targetWheelRef.current += rel;
                  }}
                  className="absolute left-1 sm:left-6 flex items-center gap-2.5 sm:gap-3.5 cursor-pointer will-change-transform"
                  style={{
                    transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg)`,
                    opacity,
                  }}
                >
                  <span className="font-mono-tech text-[11px] text-[var(--ink-muted)] w-6 shrink-0">
                    {exp.code}
                  </span>
                  <span
                    className={`tracking-[-0.03em] transition-all duration-150 whitespace-nowrap ${
                      isCenter
                        ? 'text-[28px] sm:text-[46px] font-semibold text-[var(--ink-primary)]'
                        : 'text-[20px] sm:text-[32px] font-medium text-[var(--ink-secondary)]'
                    }`}
                  >
                    {exp.title}
                  </span>

                  {isCenter && (
                    <div className="hidden sm:flex items-center gap-1.5 ml-2">
                      {exp.tags.slice(0, 2).map((tag) => (
                        <span
                          key={tag}
                          className="font-mono-tech text-[9.5px] uppercase px-2.5 py-0.5 rounded-full bg-[var(--surface-elevated)] [:is(.dark,.dark-theme)_&]:bg-[#1E1E22] border border-[var(--border-hairline)] [:is(.dark,.dark-theme)_&]:border-white/10 text-[var(--ink-secondary)]"
                        >
                          {tag}
                        </span>
                      ))}
                      {exp.isNew && (
                        <span className="font-mono-tech text-[9.5px] uppercase px-2 py-0.5 rounded-full bg-[var(--ink-primary)] text-[var(--surface-elevated)]">
                          NEW
                        </span>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Right Frameless Live Dark Preview */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <button
              type="button"
              onClick={() => openWithVeil(previewExp)}
              aria-label={`Open ${previewExp.title}`}
              className="group relative w-full max-w-[400px] h-[240px] sm:h-[280px] rounded-[24px] sm:rounded-[28px] bg-[#111113] [:is(.dark,.dark-theme)_&]:bg-[#141417] ring-1 ring-black/10 [:is(.dark,.dark-theme)_&]:ring-white/10 shadow-[0_26px_65px_rgba(0,0,0,0.26)] overflow-hidden flex items-center justify-center hover:scale-[1.015] transition-transform duration-200 cursor-pointer"
            >
              <DarkPreviewArtwork exp={previewExp} className="w-full h-full" />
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
          <div className="rounded-[22px] sm:rounded-[24px] bg-[var(--surface-elevated)] [:is(.dark,.dark-theme)_&]:bg-[#18181B] border border-[var(--border-hairline)] [:is(.dark,.dark-theme)_&]:border-white/10 divide-y divide-[var(--border-hairline)] [:is(.dark,.dark-theme)_&]:divide-white/10 overflow-hidden shadow-sm">
            {LAB_EXPERIMENTS.map((exp) => (
              <button
                key={exp.id}
                type="button"
                onClick={() => openWithVeil(exp)}
                className="w-full px-4 sm:px-6 py-3.5 sm:py-4 flex items-center justify-between gap-3 hover:bg-black/4 [:is(.dark,.dark-theme)_&]:hover:bg-white/5 transition text-left cursor-pointer"
              >
                <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                  <span className="font-mono-tech text-[11px] text-[var(--ink-muted)] shrink-0">
                    {exp.code}
                  </span>
                  <span className="text-[15.5px] sm:text-[17px] font-semibold text-[var(--ink-primary)] truncate">
                    {exp.title}
                  </span>
                  {exp.isNew && (
                    <span className="font-mono-tech text-[9px] uppercase px-2 py-0.5 rounded-full bg-[var(--ink-primary)] text-[var(--surface-elevated)] shrink-0">
                      NEW
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {exp.tags.slice(0, 2).map((t) => (
                    <span
                      key={t}
                      className="hidden sm:inline-block font-mono-tech text-[9.5px] uppercase px-2.5 py-0.5 rounded-full border border-[var(--border-hairline)] [:is(.dark,.dark-theme)_&]:border-white/10 text-[var(--ink-secondary)]"
                    >
                      {t}
                    </span>
                  ))}
                  <ArrowUpRight size={15} className="text-[var(--ink-secondary)] ml-1 sm:ml-2" />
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
              className="rounded-[22px] bg-[#18181A] [:is(.dark,.dark-theme)_&]:bg-[#18181B] text-white p-4 border border-white/10 hover:scale-[1.02] transition cursor-pointer flex flex-col justify-between"
            >
              <DarkPreviewArtwork exp={exp} />
              <div className="mt-3 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <span className="font-mono-tech text-[10px] text-neutral-400">
                    {exp.code} · {exp.tags[0]}
                  </span>
                  <h4 className="text-[17px] font-semibold truncate">{exp.title}</h4>
                </div>
                <ArrowUpRight size={16} className="text-neutral-400 shrink-0" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Bottom-Center LIST | WHEEL | GRID Switcher */}
      <div className="mx-auto mt-4 flex items-center p-1 rounded-full bg-[var(--surface-elevated)] [:is(.dark,.dark-theme)_&]:bg-[#1E1E22] border border-[var(--border-hairline)] [:is(.dark,.dark-theme)_&]:border-white/10 shadow-sm z-30 shrink-0">
        {(
          [
            { id: 'LIST', icon: List },
            { id: 'WHEEL', icon: Disc },
            { id: 'GRID', icon: LayoutGrid },
          ] as const
        ).map((m) => {
          const Icon = m.icon;
          const active = viewMode === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                soundFX.tick(660);
                setViewMode(m.id);
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-mono-tech text-[10.5px] uppercase transition cursor-pointer ${
                active
                  ? 'bg-[var(--ink-primary)] text-[var(--surface-elevated)] [:is(.dark,.dark-theme)_&]:bg-white [:is(.dark,.dark-theme)_&]:text-[#141414]'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <Icon size={12.5} />
              <span>{m.id}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
};

export default LabStage;
