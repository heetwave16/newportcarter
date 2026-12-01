import React, { useEffect, useMemo, useRef, useState } from 'react';

interface TornEdgePaths {
  main: string;
  fiber: string;
  edgeStroke: string;
}

function seededNoise(index: number, seed: number): number {
  const x = Math.sin(index * 12.9898 + seed * 78.233) * 43758.5453;
  return (x - Math.floor(x)) * 2 - 1;
}

function buildSmoothCurveSegments(pts: Array<[number, number]>, tension = 0.52): string {
  if (pts.length === 0) return '';
  if (pts.length === 1) return `L ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;

  const segments: string[] = [];
  const scale = tension / 3;

  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];

    const cp1x = p1[0] + (p2[0] - p0[0]) * scale;
    const cp1y = p1[1] + (p2[1] - p0[1]) * scale;
    const cp2x = p2[0] - (p3[0] - p1[0]) * scale;
    const cp2y = p2[1] - (p3[1] - p1[1]) * scale;

    segments.push(
      `C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`
    );
  }

  return segments.join(' ');
}

/**
 * Generates an organic, multi-frequency cold-press deckle-edge curve with
 * smooth cubic Bezier transitions and natural cotton micro-fiber variance.
 */
function generateTornPath(seed: number, edge: 'top' | 'bottom'): TornEdgePaths {
  const width = 1440;
  const height = 72;
  const steps = 128;

  const mainPoints: Array<[number, number]> = [];
  const fiberPoints: Array<[number, number]> = [];

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const u = t * Math.PI * 2;
    const x = t * width;

    // Multi-harmonic organic deckle waves + subtle micro-fiber variation
    const macro =
      Math.sin(u * 1.85 + seed) * 7.2 +
      Math.cos(u * 3.15 + seed * 1.41) * 4.6;
    const meso =
      Math.sin(u * 6.7 + seed * 2.13) * 2.9 +
      Math.cos(u * 11.4 + seed * 0.77) * 1.75;
    const micro =
      Math.sin(u * 23.0 + seed * 3.25) * 0.85 +
      seededNoise(i, seed) * 1.1;

    const y = 34 + macro + meso + micro;
    mainPoints.push([x, y]);

    // Bevelled cotton pulp thickness varies organically along the tear
    const pulpBase =
      3.5 +
      Math.sin(u * 3.4 + seed * 1.9) * 1.55 +
      Math.cos(u * 8.1 + seed * 0.62) * 0.95;
    const pulpMicro = seededNoise(i + 97, seed * 1.37) * 0.85;
    const pulpOffset = Math.max(1.4, Math.min(7.2, pulpBase + pulpMicro));

    const fiberY = edge === 'bottom' ? y + pulpOffset : y - pulpOffset;
    fiberPoints.push([x, fiberY]);
  }

  const edgeStroke =
    `M ${mainPoints[0][0].toFixed(1)} ${mainPoints[0][1].toFixed(1)} ` +
    buildSmoothCurveSegments(mainPoints);

  if (edge === 'bottom') {
    const revMain = mainPoints.slice().reverse();
    const revFiber = fiberPoints.slice().reverse();

    const main =
      `M 0 0 L ${width} 0 L ${revMain[0][0].toFixed(1)} ${revMain[0][1].toFixed(1)} ` +
      buildSmoothCurveSegments(revMain) +
      ' Z';

    const fiber =
      `M 0 0 L ${width} 0 L ${revFiber[0][0].toFixed(1)} ${revFiber[0][1].toFixed(1)} ` +
      buildSmoothCurveSegments(revFiber) +
      ' Z';

    return { main, fiber, edgeStroke };
  }

  const main =
    `M 0 ${height} L 0 ${mainPoints[0][1].toFixed(1)} ` +
    buildSmoothCurveSegments(mainPoints) +
    ` L ${width} ${height} Z`;

  const fiber =
    `M 0 ${height} L 0 ${fiberPoints[0][1].toFixed(1)} ` +
    buildSmoothCurveSegments(fiberPoints) +
    ` L ${width} ${height} Z`;

  return { main, fiber, edgeStroke };
}

function usePrefersReducedMotion(): boolean {
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return reducedMotion;
}

interface OdometerDigitProps {
  digit: number;
  reducedMotion: boolean;
}

const OdometerDigit: React.FC<OdometerDigitProps> = ({ digit, reducedMotion }) => {
  return (
    <div className="relative h-[76px] sm:h-[96px] w-[46px] sm:w-[60px] overflow-hidden inline-block">
      <div
        className={
          reducedMotion
            ? ''
            : 'transition-transform duration-200 ease-out will-change-transform'
        }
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
  const reducedMotion = usePrefersReducedMotion();
  const [count, setCount] = useState(() => (reducedMotion ? 100 : 9));
  const [phase, setPhase] = useState<'counting' | 'holding' | 'wiping' | 'done'>(() =>
    reducedMotion ? 'holding' : 'counting'
  );
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const bottomTear = useMemo(() => generateTornPath(14.2, 'bottom'), []);

  useEffect(() => {
    if (reducedMotion) {
      setCount(100);
      setPhase('holding');
      return;
    }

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
  }, [replayTrigger, reducedMotion]);

  useEffect(() => {
    if (phase === 'holding') {
      const holdMs = reducedMotion ? 90 : 360;
      const t1 = window.setTimeout(() => {
        setPhase('wiping');
      }, holdMs);
      return () => window.clearTimeout(t1);
    }
    if (phase === 'wiping') {
      const wipeMs = reducedMotion ? 220 : 720;
      const t2 = window.setTimeout(() => {
        setPhase('done');
        onCompleteRef.current();
      }, wipeMs);
      return () => window.clearTimeout(t2);
    }
  }, [phase, reducedMotion]);

  if (phase === 'done') return null;

  const hundreds = Math.floor(count / 100);
  const tens = Math.floor((count % 100) / 10);
  const ones = count % 10;

  const containerStyle: React.CSSProperties = reducedMotion
    ? {
        opacity: phase === 'wiping' ? 0 : 1,
        transition: phase === 'wiping' ? 'opacity 0.22s ease-out' : 'none',
      }
    : {
        transform: phase === 'wiping' ? 'translateY(-108%)' : 'translateY(0%)',
        transition:
          phase === 'wiping'
            ? 'transform 0.72s cubic-bezier(0.22, 1, 0.36, 1)'
            : 'none',
      };

  return (
    <div
      className="fixed inset-0 z-[80] pointer-events-auto will-change-transform"
      style={containerStyle}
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
          <span>CALIBRATING PAPER STAGE</span>
        </div>

        {/* Center Vertical Odometer Counter */}
        <div className="relative z-10 flex flex-col items-center justify-center my-auto">
          <div className="flex items-center text-[var(--ink-primary)] tabular-nums">
            {hundreds > 0 && <OdometerDigit digit={hundreds} reducedMotion={reducedMotion} />}
            {(hundreds > 0 || tens > 0) && (
              <OdometerDigit digit={tens} reducedMotion={reducedMotion} />
            )}
            <OdometerDigit digit={ones} reducedMotion={reducedMotion} />
          </div>
          <div className="mt-3 flex items-center gap-2 font-mono-tech text-[10px] uppercase text-[var(--ink-secondary)]">
            <span
              className={`w-1.5 h-1.5 rounded-full bg-[var(--ink-primary)] ${
                reducedMotion ? '' : 'animate-pulse'
              }`}
            />
            <span>LOADING STUDIO ASSETS · {count}%</span>
          </div>
        </div>

        {/* Bottom-left CO badge */}
        <div className="relative z-10 flex items-end justify-between">
          <div className="inline-flex items-center justify-center px-3.5 py-1.5 rounded-full bg-[var(--surface-elevated)] border border-[var(--border-hairline)] shadow-xs font-semibold text-sm tracking-tight text-[var(--ink-primary)]">
            CO
          </div>
          <span className="font-mono-tech text-[10px] uppercase text-[var(--ink-secondary)]">
            N° 2026 / WEBGL + PAPER
          </span>
        </div>
      </div>

      {/* Organic Deckle Torn-Paper Bottom Edge hanging below the sheet */}
      {!reducedMotion && (
        <svg
          viewBox="0 0 1440 72"
          preserveAspectRatio="none"
          className="w-full h-[48px] block -mt-[1px]"
          style={{ filter: 'drop-shadow(0 12px 18px var(--paper-tear-shadow))' }}
          aria-hidden="true"
        >
          {/* Pale fibrous paper-pulp bevel edge */}
          <path d={bottomTear.fiber} fill="var(--paper-fiber)" opacity="0.92" />
          {/* Main textured curtain sheet */}
          <path d={bottomTear.main} fill="var(--paper-curtain)" />
          {/* Subtle deckle rim highlight along torn curve */}
          <path
            d={bottomTear.edgeStroke}
            fill="none"
            stroke="var(--paper-edge-line)"
            strokeWidth="1"
            opacity="0.65"
          />
        </svg>
      )}
    </div>
  );
};

export type TransitionPhase = 'idle' | 'covering' | 'holding' | 'revealing';

interface RouteCurtainProps {
  phase: TransitionPhase;
  targetLabel?: string;
}

export const RouteTransitionCurtain: React.FC<RouteCurtainProps> = ({ phase, targetLabel }) => {
  const reducedMotion = usePrefersReducedMotion();
  const topTear = useMemo(() => generateTornPath(7.9, 'top'), []);
  const bottomTear = useMemo(() => generateTornPath(23.4, 'bottom'), []);

  if (phase === 'idle') return null;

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
        reducedMotion={reducedMotion}
      />
    </div>
  );
};

const CurtainAnimator: React.FC<{
  phase: Exclude<TransitionPhase, 'idle'>;
  topTear: TornEdgePaths;
  bottomTear: TornEdgePaths;
  targetLabel?: string;
  reducedMotion: boolean;
}> = ({ phase, topTear, bottomTear, targetLabel, reducedMotion }) => {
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

  const wrapperStyle: React.CSSProperties = useMemo(() => {
    if (reducedMotion) {
      if (phase === 'covering') {
        return {
          transform: 'translateY(0%)',
          opacity: entered ? 0.96 : 0,
          transition: 'opacity 0.18s ease-out',
        };
      }
      if (phase === 'holding') {
        return {
          transform: 'translateY(0%)',
          opacity: 0.96,
          transition: 'none',
        };
      }
      return {
        transform: 'translateY(0%)',
        opacity: 0,
        transition: 'opacity 0.2s ease-out',
      };
    }

    if (phase === 'covering') {
      return {
        transform: `translateY(${entered ? '0%' : '106%'})`,
        transition: 'transform 0.56s cubic-bezier(0.33, 1, 0.68, 1)',
      };
    }
    if (phase === 'holding') {
      return {
        transform: 'translateY(0%)',
        transition: 'none',
      };
    }
    return {
      transform: 'translateY(-108%)',
      transition: 'transform 0.62s cubic-bezier(0.22, 1, 0.36, 1)',
    };
  }, [phase, entered, reducedMotion]);

  return (
    <div
      className="relative w-full h-full will-change-transform"
      style={wrapperStyle}
    >
      {/* Top Organic Deckle Torn-Paper Edge */}
      {!reducedMotion && (
        <svg
          viewBox="0 0 1440 72"
          preserveAspectRatio="none"
          className="w-full h-[46px] block -mt-[45px]"
          style={{ filter: 'drop-shadow(0 -8px 14px var(--paper-tear-shadow))' }}
        >
          <path d={topTear.fiber} fill="var(--paper-fiber)" opacity="0.92" />
          <path d={topTear.main} fill="var(--paper-curtain)" />
          <path
            d={topTear.edgeStroke}
            fill="none"
            stroke="var(--paper-edge-line)"
            strokeWidth="1"
            opacity="0.6"
          />
        </svg>
      )}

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

      {/* Bottom Organic Deckle Torn-Paper Edge */}
      {!reducedMotion && (
        <svg
          viewBox="0 0 1440 72"
          preserveAspectRatio="none"
          className="w-full h-[46px] block -mt-[1px]"
          style={{ filter: 'drop-shadow(0 12px 18px var(--paper-tear-shadow))' }}
        >
          <path d={bottomTear.fiber} fill="var(--paper-fiber)" opacity="0.92" />
          <path d={bottomTear.main} fill="var(--paper-curtain)" />
          <path
            d={bottomTear.edgeStroke}
            fill="none"
            stroke="var(--paper-edge-line)"
            strokeWidth="1"
            opacity="0.65"
          />
        </svg>
      )}
    </div>
  );
};
