import React, { useEffect, useMemo, useState } from 'react';

/**
 * Generates an organic multi-frequency jagged torn paper SVG polygon path.
 */
function generateTornPath(seed: number, edge: 'top' | 'bottom'): { main: string; fiber: string } {
  const steps = 68;
  const points: Array<[number, number]> = [];
  for (let i = 0; i <= steps; i++) {
    const x = (i / steps) * 1440;
    const n1 = Math.sin(i * 0.73 + seed) * 11;
    const n2 = Math.cos(i * 1.91 + seed * 1.7) * 6.5;
    const n3 = Math.sin(i * 4.3 + seed * 0.5) * 3.5;
    const rawOffset = n1 + n2 + n3; // roughly -21..+21
    const y = 32 + rawOffset;
    points.push([x, y]);
  }

  if (edge === 'bottom') {
    // Filled top (y=0) down to jagged edge (y ~ 32)
    const dMain =
      `M 0 0 L 1440 0 ` +
      points
        .slice()
        .reverse()
        .map(([x, y]) => `L ${x.toFixed(1)} ${y.toFixed(1)}`)
        .join(' ') +
      ' Z';
    const dFiber =
      `M 0 0 L 1440 0 ` +
      points
        .slice()
        .reverse()
        .map(([x, y], idx) => `L ${x.toFixed(1)} ${(y + 5.5 + (idx % 3) * 1.8).toFixed(1)}`)
        .join(' ') +
      ' Z';
    return { main: dMain, fiber: dFiber };
  } else {
    // Jagged top edge (y ~ 32) down to bottom (y=68)
    const dMain =
      `M 0 68 ` +
      points.map(([x, y]) => `L ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ') +
      ` L 1440 68 Z`;
    const dFiber =
      `M 0 68 ` +
      points
        .map(([x, y], idx) => `L ${x.toFixed(1)} ${(y - 5.5 - (idx % 3) * 1.8).toFixed(1)}`)
        .join(' ') +
      ` L 1440 68 Z`;
    return { main: dMain, fiber: dFiber };
  }
}

interface OdometerDigitProps {
  digit: number;
}

const OdometerDigit: React.FC<OdometerDigitProps> = ({ digit }) => {
  return (
    <div className="relative h-[76px] sm:h-[96px] w-[46px] sm:w-[60px] overflow-hidden inline-block">
      <div
        className="transition-transform duration-200 ease-out will-change-transform"
        style={{
          transform: `translateY(-${digit * 10}%)`,
        }}
      >
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
          <div
            key={n}
            className="h-[76px] sm:h-[96px] flex items-center justify-center font-semibold tracking-tight text-[64px] sm:text-[84px] leading-none"
          >
            {n}
          </div>
        ))}
      </div>
    </div>
  );
};

interface PreloaderProps {
  onComplete: () => void;
  replayTrigger?: number;
}

export const PreloaderCurtain: React.FC<PreloaderProps> = ({ onComplete, replayTrigger = 0 }) => {
  const [count, setCount] = useState(9);
  const [phase, setPhase] = useState<'counting' | 'holding' | 'wiping' | 'done'>('counting');

  const bottomTear = useMemo(() => generateTornPath(14.2, 'bottom'), []);

  useEffect(() => {
    setCount(9);
    setPhase('counting');

    const startTime = performance.now();
    const duration = 2350; // smooth ~2.35s count from 9 -> 100
    let rafId = 0;

    const step = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      // Ease-in-out cubic with slight authentic cadence
      const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      const currentVal = Math.min(100, Math.max(9, Math.round(9 + eased * 91)));
      setCount(currentVal);

      if (t < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        setCount(100);
        setPhase('holding');
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [replayTrigger]);

  useEffect(() => {
    if (phase === 'holding') {
      const t1 = setTimeout(() => {
        setPhase('wiping');
      }, 360);
      return () => clearTimeout(t1);
    }
    if (phase === 'wiping') {
      const t2 = setTimeout(() => {
        setPhase('done');
        onComplete();
      }, 720);
      return () => clearTimeout(t2);
    }
  }, [phase, onComplete]);

  if (phase === 'done') return null;

  const hundreds = Math.floor(count / 100);
  const tens = Math.floor((count % 100) / 10);
  const ones = count % 10;

  return (
    <div
      className="fixed inset-0 z-[80] pointer-events-auto will-change-transform"
      style={{
        transform: phase === 'wiping' ? 'translateY(-108%)' : 'translateY(0%)',
        transition:
          phase === 'wiping'
            ? 'transform 0.72s cubic-bezier(0.22, 1, 0.36, 1)'
            : 'none',
      }}
    >
      {/* Main Textured Paper Sheet */}
      <div
        className="relative w-full h-full flex flex-col justify-between p-6 sm:p-8 paper-canvas"
        style={{ backgroundColor: 'var(--paper-curtain)' }}
      >
        <div className="paper-grain absolute inset-0 pointer-events-none" />

        {/* Top subtle studio stamp */}
        <div className="relative z-10 flex items-center justify-between font-mono-tech text-[10px] uppercase text-[var(--ink-secondary)]">
          <span>CARTER OGUNSOLA · ARCHIVE EDITION</span>
          <span> CALIBRATING PAPER STAGE </span>
        </div>

        {/* Center Vertical Odometer Counter */}
        <div className="relative z-10 flex flex-col items-center justify-center my-auto">
          <div className="flex items-center text-[var(--ink-primary)] tabular-nums">
            {hundreds > 0 && <OdometerDigit digit={hundreds} />}
            {(hundreds > 0 || tens > 0) && <OdometerDigit digit={tens} />}
            <OdometerDigit digit={ones} />
          </div>
          <div className="mt-3 flex items-center gap-2 font-mono-tech text-[10px] uppercase text-[var(--ink-secondary)]">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--ink-primary)] animate-pulse" />
            <span>LOADING STUDIO ASSETS · {count}%</span>
          </div>
        </div>

        {/* Bottom-left CO badge as specified in Page Map */}
        <div className="relative z-10 flex items-end justify-between">
          <div className="inline-flex items-center justify-center px-3.5 py-1.5 rounded-full bg-[var(--surface-elevated)] border border-[var(--border-hairline)] shadow-xs font-semibold text-sm tracking-tight text-[var(--ink-primary)]">
            CO
          </div>
          <span className="font-mono-tech text-[10px] uppercase text-[var(--ink-secondary)]">
            N° 2026 / WEBGL + PAPER
          </span>
        </div>
      </div>

      {/* Jagged Torn-Paper Bottom Edge hanging below the sheet */}
      <svg
        viewBox="0 0 1440 68"
        preserveAspectRatio="none"
        className="w-full h-[46px] block -mt-[1px] drop-shadow-[0_12px_18px_rgba(0,0,0,0.18)]"
      >
        {/* White fibrous paper inner core */}
        <path d={bottomTear.fiber} fill="#F4F3EE" opacity="0.92" />
        {/* Outer matching paper layer */}
        <path d={bottomTear.main} fill="var(--paper-curtain)" />
      </svg>
    </div>
  );
};

export type TransitionPhase = 'idle' | 'covering' | 'holding' | 'revealing';

interface RouteCurtainProps {
  phase: TransitionPhase;
  targetLabel?: string;
}

export const RouteTransitionCurtain: React.FC<RouteCurtainProps> = ({ phase, targetLabel }) => {
  const topTear = useMemo(() => generateTornPath(7.9, 'top'), []);
  const bottomTear = useMemo(() => generateTornPath(23.4, 'bottom'), []);

  if (phase === 'idle') return null;

  // Position logic:
  // 'covering': animate from translateY(105%) -> translateY(0%)
  // 'holding': stays at translateY(0%)
  // 'revealing': animate from translateY(0%) -> translateY(-108%)
  return (
    <div
      className="fixed inset-0 z-[45] pointer-events-auto"
      aria-hidden="true"
    >
      <CurtainAnimator
        phase={phase}
        topTear={topTear}
        bottomTear={bottomTear}
        targetLabel={targetLabel}
      />
    </div>
  );
};

const CurtainAnimator: React.FC<{
  phase: Exclude<TransitionPhase, 'idle'>;
  topTear: { main: string; fiber: string };
  bottomTear: { main: string; fiber: string };
  targetLabel?: string;
}> = ({ phase, topTear, bottomTear, targetLabel }) => {
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    if (phase === 'covering') {
      setEntered(false);
      const id = requestAnimationFrame(() => {
        requestAnimationFrame(() => setEntered(true));
      });
      return () => cancelAnimationFrame(id);
    } else {
      setEntered(true);
    }
  }, [phase]);

  let translateY = '0%';
  let transition = 'transform 0.58s cubic-bezier(0.65, 0, 0.35, 1)';

  if (phase === 'covering') {
    translateY = entered ? '0%' : '106%';
    transition = 'transform 0.56s cubic-bezier(0.33, 1, 0.68, 1)';
  } else if (phase === 'holding') {
    translateY = '0%';
    transition = 'none';
  } else if (phase === 'revealing') {
    translateY = '-108%';
    transition = 'transform 0.62s cubic-bezier(0.22, 1, 0.36, 1)';
  }

  return (
    <div
      className="relative w-full h-full will-change-transform"
      style={{ transform: `translateY(${translateY})`, transition }}
    >
      {/* Top Jagged Torn-Paper Edge */}
      <svg
        viewBox="0 0 1440 68"
        preserveAspectRatio="none"
        className="w-full h-[44px] block -mt-[43px] drop-shadow-[0_-8px_14px_rgba(0,0,0,0.12)]"
      >
        <path d={topTear.fiber} fill="#F4F3EE" opacity="0.9" />
        <path d={topTear.main} fill="var(--paper-curtain)" />
      </svg>

      {/* Center Paper Body */}
      <div
        className="relative w-full h-full flex items-center justify-center paper-canvas"
        style={{ backgroundColor: 'var(--paper-curtain)' }}
      >
        <div className="paper-grain absolute inset-0 pointer-events-none" />
        {targetLabel && (
          <div className="relative z-10 flex items-center gap-2.5 px-4 py-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--surface-subtle)] backdrop-blur-xs">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--ink-primary)]" />
            <span className="font-mono-tech text-[11px] uppercase text-[var(--ink-primary)]">
              {targetLabel}
            </span>
          </div>
        )}
      </div>

      {/* Bottom Jagged Torn-Paper Edge */}
      <svg
        viewBox="0 0 1440 68"
        preserveAspectRatio="none"
        className="w-full h-[44px] block -mt-[1px] drop-shadow-[0_12px_18px_rgba(0,0,0,0.16)]"
      >
        <path d={bottomTear.fiber} fill="#F4F3EE" opacity="0.9" />
        <path d={bottomTear.main} fill="var(--paper-curtain)" />
      </svg>
    </div>
  );
};
