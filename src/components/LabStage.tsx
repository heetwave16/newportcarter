import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, LayoutGrid, List, Disc } from 'lucide-react';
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

const DarkPreviewArtwork: React.FC<{ exp: LabExperiment }> = ({ exp }) => {
  return (
    <div className="relative w-full h-40 sm:h-44 rounded-2xl bg-[#111113] border border-white/10 overflow-hidden flex items-center justify-center">
      {exp.code === '01' && (
        <div className="grid grid-cols-9 gap-2.5 opacity-90">
          {Array.from({ length: 45 }).map((_, i) => {
            const c = i % 9;
            const r = Math.floor(i / 9);
            const dist = Math.hypot(c - 4, r - 2);
            const big = Math.max(0.4, 1.8 - dist * 0.35);
            return (
              <span
                key={i}
                className="w-2 h-2 rounded-full bg-white transition-transform"
                style={{
                  transform: `scale(${big.toFixed(2)})`,
                  opacity: Math.max(0.2, 1 - dist * 0.18),
                }}
              />
            );
          })}
        </div>
      )}
      {exp.code === '02' && (
        <div className="w-28 h-28 rounded-full border border-dashed border-white/30 flex items-center justify-center animate-[spin_14s_linear_infinite]">
          <div className="w-10 h-10 rounded-full bg-white text-black flex items-center justify-center font-bold">
            −
          </div>
        </div>
      )}
      {exp.code === '03' && (
        <div className="relative w-full h-full flex items-center justify-center">
          <div className="px-3 py-1 rounded-full bg-emerald-500 text-black font-mono-tech text-[10px] -translate-x-8 -translate-y-4">
            Maya · 60fps
          </div>
          <div className="px-3 py-1 rounded-full bg-blue-500 text-white font-mono-tech text-[10px] translate-x-8 translate-y-5">
            Kenji · live
          </div>
        </div>
      )}
      {exp.code === '04' && (
        <div className="w-20 h-28 rounded-xl bg-neutral-200 border-2 border-white/30 p-2 flex flex-col justify-between">
          <div className="h-12 rounded bg-[#9BBC0F] flex items-center justify-center text-[#0F380F] font-mono-tech text-[9px] font-bold">
            PLAY
          </div>
          <div className="flex justify-between items-center px-1">
            <span className="w-4 h-4 rounded-xs bg-neutral-800" />
            <span className="w-3.5 h-3.5 rounded-full bg-[#E85D3F]" />
          </div>
        </div>
      )}
      {exp.code === '05' && (
        <div className="text-[46px] text-rose-500 animate-pulse select-none">♥</div>
      )}
      {exp.code === '06' && (
        <div className="w-24 h-24 rounded-full border-2 border-indigo-400/70 flex items-center justify-center">
          <div className="w-14 h-14 rotate-45 border-2 border-amber-300/80" />
        </div>
      )}
      {exp.code === '07' && (
        <div className="flex items-center gap-4">
          <div className="space-y-1.5 text-left font-mono-tech text-[9px] text-neutral-400">
            <div>01 MUSIC</div>
            <div>02 TRACK</div>
            <div>03 CLOCK</div>
          </div>
          <div className="w-9 h-24 rounded-full bg-white/12 border border-white/20 p-1.5 flex flex-col justify-between items-center">
            <span className="text-[8px] font-mono-tech text-white">48%</span>
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
          </div>
        </div>
      )}
      {Number(exp.code) >= 8 && (
        <div className="font-mono-tech text-[26px] font-semibold tracking-widest text-white/85">
          EXP/{exp.code}
        </div>
      )}

      <span className="absolute top-3 left-3.5 font-mono-tech text-[10px] text-neutral-400">
        {exp.code} / 11
      </span>
      {exp.isNew && (
        <span className="absolute top-3 right-3.5 px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-mono-tech text-[9px]">
          NEW
        </span>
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

export const LabStage: React.FC<LabStageProps> = ({ initialCode, onCodeChange }) => {
  const total = LAB_EXPERIMENTS.length;
  const initialMatched = resolveExperiment(initialCode);
  const [viewMode, setViewMode] = useState<LabIndexMode>('WHEEL');
  const [activeExp, setActiveExp] = useState<LabExperiment | null>(initialMatched);
  const [loadingVeil, setLoadingVeil] = useState<string | null>(null);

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
    setLoadingVeil(null);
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
    pendingOpenCodeRef.current = exp.code;
    soundFX.tick(580);
    setLoadingVeil(exp.title);
    onCodeChange?.(exp.code);
    const t1 = window.setTimeout(() => {
      pendingOpenCodeRef.current = null;
      setActiveExp(exp);
    }, 180);
    const t2 = window.setTimeout(() => {
      setLoadingVeil(null);
    }, 430);
    veilTimersRef.current = [t1, t2];
  };

  const closeExperiment = () => {
    clearVeilTimers();
    pendingOpenCodeRef.current = null;
    setLoadingVeil(null);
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
          <Suspense fallback={<ExperimentChunkFallback title={activeExp.title} />}>
            {renderLazyExperimentByCode(activeExp.code)}
          </Suspense>

          {/* LOADING EXPERIMENT Translucent Veil */}
          {loadingVeil && (
            <div className="absolute inset-0 z-30 rounded-[22px] sm:rounded-[24px] bg-[var(--surface-elevated)]/88 [:is(.dark,.dark-theme)_&]:bg-[#18181B]/90 backdrop-blur-md flex flex-col items-center justify-center px-6 text-center transition-opacity duration-200">
              <div className="font-mono-tech text-[10.5px] uppercase tracking-[0.2em] text-[var(--ink-secondary)] mb-2">
                LOADING EXPERIMENT
              </div>
              <div className="text-[26px] sm:text-[36px] font-semibold tracking-tight text-[var(--ink-primary)]">
                {loadingVeil}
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

          {/* Right Live Dark Preview Card */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <div
              onClick={() => openWithVeil(previewExp)}
              className="group w-full max-w-[400px] rounded-[24px] sm:rounded-[26px] bg-[#18181A] [:is(.dark,.dark-theme)_&]:bg-[#18181B] text-[#F4F4F2] p-4 sm:p-5 border border-white/10 shadow-[0_26px_65px_rgba(0,0,0,0.26)] hover:scale-[1.015] transition-all duration-200 cursor-pointer"
            >
              <DarkPreviewArtwork exp={previewExp} />

              <div className="mt-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-mono-tech text-[10px] uppercase text-neutral-400">
                    EXPERIMENT {previewExp.code} / 11
                  </div>
                  <h3 className="text-[20px] sm:text-[22px] font-semibold tracking-tight text-white mt-0.5 truncate">
                    {previewExp.title}
                  </h3>
                </div>
                <div className="w-10 h-10 rounded-full bg-[#242429] border border-white/15 text-white flex items-center justify-center shrink-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition">
                  <ArrowUpRight size={17} />
                </div>
              </div>

              <p className="mt-2.5 text-[12.5px] sm:text-[13px] leading-[1.55] text-neutral-400">
                {previewExp.description}
              </p>

              <div className="mt-4 pt-3.5 border-t border-white/10 flex items-center justify-between font-mono-tech text-[10px] uppercase text-neutral-400">
                <span>INTERACTIVE PROTOTYPE</span>
                <span className="text-white">CLICK TO OPEN →</span>
              </div>
            </div>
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

      {/* Loading Veil if triggered directly from Index */}
      {loadingVeil && (
        <div className="fixed inset-0 z-[70] bg-[var(--paper-bg)]/85 [:is(.dark,.dark-theme)_&]:bg-[#141414]/90 backdrop-blur-md flex flex-col items-center justify-center px-6 text-center">
          <div className="font-mono-tech text-[10.5px] uppercase tracking-[0.2em] text-[var(--ink-secondary)] mb-2">
            LOADING EXPERIMENT
          </div>
          <div className="text-[28px] sm:text-[32px] font-semibold text-[var(--ink-primary)]">
            {loadingVeil}
          </div>
        </div>
      )}
    </section>
  );
};

export default LabStage;
