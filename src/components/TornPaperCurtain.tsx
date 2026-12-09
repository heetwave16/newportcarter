import React, { useEffect, useMemo, useRef, useState } from 'react';

export const ROUTE_CURTAIN = { cover: 680, hold: 430, reveal: 700 };
const PRELOADER_COUNT_MS = 3000;
const PRELOADER_HOLD_MS = 400;
const PRELOADER_REVEAL_MS = 700;

interface TornEdgePaths {
  main: string;
  backing: string;
  fiber: string;
  edgeStroke: string;
}

function seededNoise(index: number, seed: number): number {
  const x = Math.sin(index * 12.9898 + seed * 78.233) * 43758.5453;
  return (x - Math.floor(x)) * 2 - 1;
}

function buildJaggedDeckleSegments(pts: Array<[number, number]>): string {
  if (pts.length === 0) return '';
  return pts
    .slice(1)
    .map(([x, y]) => `L ${x.toFixed(1)} ${y.toFixed(1)}`)
    .join(' ');
}

/**
 * Generates a dual-layer organic jagged deckle-edge tear (darker backing sheet +
 * lighter torn paper edge) so transitions read like thick torn heavy-stock paper
 * rather than a smooth sine wave.
 */
function generateTornPath(seed: number, edge: 'top' | 'bottom'): TornEdgePaths {
  const width = 1440;
  const height = 78;
  const steps = 160;

  const mainPoints: Array<[number, number]> = [];
  const backingPoints: Array<[number, number]> = [];
  const fiberPoints: Array<[number, number]> = [];

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const u = t * Math.PI * 2;
    const x = t * width;

    // Asymmetric jagged deckle profile (macro drift + sharp micro-fiber tears)
    const macro =
      Math.sin(u * 1.4 + seed) * 6.5 +
      Math.cos(u * 2.9 + seed * 1.37) * 4.2;
    const jag =
      seededNoise(i, seed) * 4.4 +
      seededNoise(i * 2 + 13, seed * 1.71) * 2.3 +
      (Math.abs(seededNoise(i + 5, seed * 3.1)) > 0.78 ? seededNoise(i + 19, seed) * 4.8 : 0);

    const y = 38 + macro + jag;
    mainPoints.push([x, y]);

    // Offset backing sheet creates real dual-layer paper thickness
    const backOffset = 6.5 + Math.abs(seededNoise(i + 41, seed * 2.13)) * 5.2;
    const backingY = edge === 'bottom' ? y + backOffset : y - backOffset;
    backingPoints.push([x, backingY]);

    // Fine cotton pulp bevel between main sheet and backing
    const pulpOffset = 2.1 + Math.abs(seededNoise(i + 97, seed * 1.43)) * 2.8;
    const fiberY = edge === 'bottom' ? y + pulpOffset : y - pulpOffset;
    fiberPoints.push([x, fiberY]);
  }

  const edgeStroke =
    `M ${mainPoints[0][0].toFixed(1)} ${mainPoints[0][1].toFixed(1)} ` +
    buildJaggedDeckleSegments(mainPoints);

  if (edge === 'bottom') {
    const revMain = mainPoints.slice().reverse();
    const revBack = backingPoints.slice().reverse();
    const revFiber = fiberPoints.slice().reverse();

    const main =
      `M 0 0 L ${width} 0 L ${revMain[0][0].toFixed(1)} ${revMain[0][1].toFixed(1)} ` +
      buildJaggedDeckleSegments(revMain) +
      ' Z';

    const backing =
      `M 0 0 L ${width} 0 L ${revBack[0][0].toFixed(1)} ${revBack[0][1].toFixed(1)} ` +
      buildJaggedDeckleSegments(revBack) +
      ' Z';

    const fiber =
      `M 0 0 L ${width} 0 L ${revFiber[0][0].toFixed(1)} ${revFiber[0][1].toFixed(1)} ` +
      buildJaggedDeckleSegments(revFiber) +
      ' Z';

    return { main, backing, fiber, edgeStroke };
  }

  const main =
    `M 0 ${height} L 0 ${mainPoints[0][1].toFixed(1)} ` +
    buildJaggedDeckleSegments(mainPoints) +
    ` L ${width} ${height} Z`;

  const backing =
    `M 0 ${height} L 0 ${backingPoints[0][1].toFixed(1)} ` +
    buildJaggedDeckleSegments(backingPoints) +
    ` L ${width} ${height} Z`;

  const fiber =
    `M 0 ${height} L 0 ${fiberPoints[0][1].toFixed(1)} ` +
    buildJaggedDeckleSegments(fiberPoints) +
    ` L ${width} ${height} Z`;

  return { main, backing, fiber, edgeStroke };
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
  position: number;
  length: number;
}

const OdometerDigit: React.FC<OdometerDigitProps> = ({ position, length }) => (
  <span className="odometer-window" aria-hidden="true">
    <span className="odometer-strip" style={{ transform: `translateY(-${100 * position / length}%)` }}>
      {Array.from({ length }, (_, step) => (
        <span className="odometer-number" key={step}>{step % 10}</span>
      ))}
    </span>
  </span>
);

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
    let rafId = 0;

    const step = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / PRELOADER_COUNT_MS);
      const eased = t + Math.sin(Math.PI * t) * 0.15;
      const currentVal = 9 + Math.floor(eased * 91);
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
      const holdMs = reducedMotion ? 90 : PRELOADER_HOLD_MS;
      const t1 = window.setTimeout(() => {
        setPhase('wiping');
      }, holdMs);
      return () => window.clearTimeout(t1);
    }
    if (phase === 'wiping') {
      const wipeMs = reducedMotion ? 220 : PRELOADER_REVEAL_MS;
      const t2 = window.setTimeout(() => {
        setPhase('done');
        onCompleteRef.current();
      }, wipeMs);
      return () => window.clearTimeout(t2);
    }
  }, [phase, reducedMotion]);

  if (phase === 'done') return null;

  const hundreds = Math.floor(count / 100);
  const tens = Math.floor(count / 10);

  const containerStyle: React.CSSProperties = reducedMotion
    ? {
        opacity: phase === 'wiping' ? 0 : 1,
        transition: phase === 'wiping' ? 'opacity 0.22s ease-out' : 'none',
      }
    : {
        transform: phase === 'wiping' ? 'translateY(-110%)' : 'translateY(0%)',
        transition:
          phase === 'wiping'
            ? `transform ${PRELOADER_REVEAL_MS}ms cubic-bezier(0.22, 1, 0.36, 1)`
            : 'none',
      };

  return (
    <div
      className="fixed inset-0 z-[80] pointer-events-auto will-change-transform"
      style={containerStyle}
    >
      {/* Main Textured Paper Sheet */}
      <div
        className="relative w-full h-full flex flex-col justify-end p-6 sm:p-8 paper-canvas"
        style={{ backgroundColor: 'var(--paper-curtain)' }}
      >
        <div className="paper-grain absolute inset-0 pointer-events-none" />

        {/* Bottom row: crisp [H][M] boxed stamp (bottom-left) + bold right-pinned odometer */}
        <div className="relative z-10 flex items-end justify-between gap-4">
          <div
            className="inline-flex items-center border border-[var(--border-hairline)] bg-[var(--surface-elevated)] rounded-[3px] shadow-[0_1px_2px_rgba(0,0,0,0.06)] overflow-hidden"
            aria-label="Heet Mehta"
          >
            <span className="px-2 py-1 font-mono-tech text-[10.5px] font-semibold tracking-wider text-[var(--ink-primary)] border-r border-[var(--border-hairline)]">
              H
            </span>
            <span className="px-2 py-1 font-mono-tech text-[10.5px] font-semibold tracking-wider text-[var(--ink-primary)]">
              M
            </span>
          </div>

          <div className="flex flex-col items-end">
            <div
              className="flex items-center text-[var(--ink-primary)] tabular-nums"
              aria-label={`${count}`}
            >
              {hundreds > 0 && <OdometerDigit position={hundreds} length={2} />}
              {(hundreds > 0 || tens > 0) && (
                <OdometerDigit position={tens} length={11} />
              )}
              <OdometerDigit position={count} length={101} />
            </div>
            <div
              className="w-full h-[1px] mt-1.5 opacity-60"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(to right, var(--ink-secondary) 0 5px, transparent 5px 10px)',
              }}
              aria-hidden="true"
            />
          </div>
        </div>
      </div>

      {/* Dual-Layer Jagged Deckle Torn-Paper Bottom Edge */}
      {!reducedMotion && (
        <svg
          viewBox="0 0 1440 78"
          preserveAspectRatio="none"
          className="w-full h-[52px] block -mt-[1px]"
          style={{ filter: 'drop-shadow(0 10px 16px var(--paper-tear-shadow))' }}
          aria-hidden="true"
        >
          {/* Darker backing sheet offset for paper thickness */}
          <path d={bottomTear.backing} fill="var(--paper-tear-shadow)" opacity="0.58" />
          {/* Pale cotton-pulp bevel */}
          <path d={bottomTear.fiber} fill="var(--paper-fiber)" opacity="0.94" />
          {/* Main textured curtain sheet */}
          <path d={bottomTear.main} fill="var(--paper-curtain)" />
          {/* Crisp deckle rim highlight */}
          <path
            d={bottomTear.edgeStroke}
            fill="none"
            stroke="var(--paper-edge-line)"
            strokeWidth="1"
            opacity="0.7"
          />
        </svg>
      )}
    </div>
  );
};

export type TransitionPhase = 'idle' | 'covering' | 'holding' | 'revealing';

interface RouteCurtainProps {
  phase: TransitionPhase;
}

export const RouteTransitionCurtain: React.FC<RouteCurtainProps> = ({ phase }) => {
  const reducedMotion = usePrefersReducedMotion();
  const topTear = useMemo(() => generateTornPath(7.9, 'top'), []);
  const bottomTear = useMemo(() => generateTornPath(23.4, 'bottom'), []);

  if (phase === 'idle') return null;

  return (
    <div className="fixed inset-0 z-[45] pointer-events-auto" aria-hidden="true">
      <CurtainAnimator
        phase={phase}
        topTear={topTear}
        bottomTear={bottomTear}
        reducedMotion={reducedMotion}
      />
    </div>
  );
};

const CurtainAnimator: React.FC<{
  phase: Exclude<TransitionPhase, 'idle'>;
  topTear: TornEdgePaths;
  bottomTear: TornEdgePaths;
  reducedMotion: boolean;
}> = ({ phase, topTear, bottomTear, reducedMotion }) => {
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    if (phase === 'covering') {
      setEntered(false);
      let frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => setEntered(true));
      });
      return () => cancelAnimationFrame(frame);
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
        transform: `translateY(${entered ? '0%' : '108%'})`,
        transition: `transform ${ROUTE_CURTAIN.cover}ms cubic-bezier(0.65, 0, 0.24, 1)`,
      };
    }
    if (phase === 'holding') {
      return {
        transform: 'translateY(0%)',
        transition: 'none',
      };
    }
    return {
      transform: 'translateY(-110%)',
      transition: `transform ${ROUTE_CURTAIN.reveal}ms cubic-bezier(0.22, 1, 0.36, 1)`,
    };
  }, [phase, entered, reducedMotion]);

  return (
    <div className="relative w-full h-full will-change-transform" style={wrapperStyle}>
      {/* Top Dual-Layer Jagged Deckle Edge */}
      {!reducedMotion && (
        <svg
          viewBox="0 0 1440 78"
          preserveAspectRatio="none"
          className="w-full h-[50px] block -mt-[49px]"
          style={{ filter: 'drop-shadow(0 -8px 14px var(--paper-tear-shadow))' }}
        >
          <path d={topTear.backing} fill="var(--paper-tear-shadow)" opacity="0.52" />
          <path d={topTear.fiber} fill="var(--paper-fiber)" opacity="0.94" />
          <path d={topTear.main} fill="var(--paper-curtain)" />
          <path
            d={topTear.edgeStroke}
            fill="none"
            stroke="var(--paper-edge-line)"
            strokeWidth="1"
            opacity="0.65"
          />
        </svg>
      )}

      {/* Center Paper Body */}
      <div
        className="relative w-full h-full flex items-center justify-center paper-canvas"
        style={{ backgroundColor: 'var(--paper-curtain)' }}
      >
        <div className="paper-grain absolute inset-0 pointer-events-none" />
      </div>

      {/* Bottom Dual-Layer Jagged Deckle Edge */}
      {!reducedMotion && (
        <svg
          viewBox="0 0 1440 78"
          preserveAspectRatio="none"
          className="w-full h-[50px] block -mt-[1px]"
          style={{ filter: 'drop-shadow(0 12px 18px var(--paper-tear-shadow))' }}
        >
          <path d={bottomTear.backing} fill="var(--paper-tear-shadow)" opacity="0.58" />
          <path d={bottomTear.fiber} fill="var(--paper-fiber)" opacity="0.94" />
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
