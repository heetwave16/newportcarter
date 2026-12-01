import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
}

interface AmbientCanvasProps {
  isDark: boolean;
  enabled?: boolean;
}

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    setReduced(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return reduced;
}

export const AmbientInkCanvas: React.FC<AmbientCanvasProps> = ({
  isDark,
  enabled = true,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const lastPosRef = useRef<{ x: number; y: number } | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  const active = enabled && !reducedMotion;

  useEffect(() => {
    if (!active) {
      particlesRef.current = [];
      return;
    }
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const handleResize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    const onPointerMove = (e: PointerEvent) => {
      const prev = lastPosRef.current;
      const dx = prev ? e.clientX - prev.x : 0;
      const dy = prev ? e.clientY - prev.y : 0;
      const dist = Math.hypot(dx, dy);
      lastPosRef.current = { x: e.clientX, y: e.clientY };

      if (dist < 2) return;

      // Subtle boost if pointer sweeps near an interactive H1 title without visual clutter
      const targetEl = e.target as HTMLElement | null;
      const nearTitle = Boolean(targetEl?.closest('h1'));

      const count = Math.min(nearTitle ? 3 : 2, Math.max(1, Math.floor(dist / 16)));
      for (let i = 0; i < count; i++) {
        if (particlesRef.current.length > 85) {
          particlesRef.current.shift();
        }
        const angle = Math.random() * Math.PI * 2;
        const speed = 0.1 + Math.random() * 0.48;
        const spread = nearTitle ? 18 : 11;
        particlesRef.current.push({
          x: e.clientX + (Math.random() - 0.5) * spread,
          y: e.clientY + (Math.random() - 0.5) * spread,
          vx: Math.cos(angle) * speed + dx * 0.02,
          vy: Math.sin(angle) * speed + dy * 0.02 - 0.08,
          size: 0.45 + Math.random() * 0.9,
          alpha: (nearTitle ? 0.18 : 0.12) + Math.random() * 0.14,
          life: 0,
          maxLife: 28 + Math.random() * 24,
        });
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let raf = 0;
    const render = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      const list = particlesRef.current;
      const rgb = isDark ? '228, 228, 224' : '24, 24, 22';

      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        p.life += 1;
        // Gentle organic micro-drift + soft viscous damping
        p.vx = (p.vx + (Math.random() - 0.5) * 0.02) * 0.91;
        p.vy = (p.vy + (Math.random() - 0.5) * 0.02) * 0.91;
        p.x += p.vx;
        p.y += p.vy;

        const progress = p.life / p.maxLife;
        if (progress >= 1) {
          list.splice(i, 1);
          continue;
        }

        const fadeIn = Math.min(1, progress * 5);
        const fadeOut = 1 - progress;
        const opacity = fadeIn * fadeOut * p.alpha;
        const radius = Math.max(0.25, p.size * (1 - progress * 0.4));

        ctx.fillStyle = `rgba(${rgb}, ${opacity.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [isDark, active]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-[35] pointer-events-none"
      aria-hidden="true"
    />
  );
};

interface ScrambleTextProps {
  text: string;
  className?: string;
}

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#*+=';

export const ScrambleText: React.FC<ScrambleTextProps> = ({ text, className = '' }) => {
  const [display, setDisplay] = useState(text);
  const timerRef = useRef<number | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    setDisplay(text);
  }, [text]);

  const triggerScramble = useCallback(() => {
    if (reducedMotion) return;
    if (timerRef.current) window.clearInterval(timerRef.current);
    let step = 0;
    const totalSteps = 8;

    timerRef.current = window.setInterval(() => {
      step += 1;
      if (step >= totalSteps) {
        setDisplay(text);
        if (timerRef.current) window.clearInterval(timerRef.current);
        return;
      }
      const resolvedCount = Math.floor((step / totalSteps) * text.length);
      const next = text
        .split('')
        .map((ch, idx) => {
          if (ch === ' ') return ' ';
          if (idx < resolvedCount) return text[idx];
          return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        })
        .join('');
      setDisplay(next);
    }, 28);
  }, [text, reducedMotion]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, []);

  return (
    <span onMouseEnter={triggerScramble} className={className}>
      {display}
    </span>
  );
};

interface ReactiveTitleProps {
  text: string;
  className?: string;
}

export const ReactiveTitle: React.FC<ReactiveTitleProps> = ({ text, className = '' }) => {
  const reducedMotion = usePrefersReducedMotion();
  const [offsets, setOffsets] = useState<Array<{ x: number; y: number; r: number }>>([]);
  const timeoutsRef = useRef<number[]>([]);

  const words = useMemo(() => text.split(/\s+/).filter(Boolean), [text]);
  const totalChars = useMemo(
    () => words.reduce((acc, w) => acc + w.length, 0),
    [words]
  );

  useEffect(() => {
    timeoutsRef.current.forEach((id) => window.clearTimeout(id));
    timeoutsRef.current = [];
    setOffsets(Array.from({ length: totalChars }, () => ({ x: 0, y: 0, r: 0 })));
    return () => {
      timeoutsRef.current.forEach((id) => window.clearTimeout(id));
      timeoutsRef.current = [];
    };
  }, [totalChars, text]);

  const perturbChar = (idx: number) => {
    if (reducedMotion) return;
    setOffsets((prev) => {
      const copy = [...prev];
      if (!copy[idx]) return prev;
      copy[idx] = {
        x: (Math.random() - 0.5) * 9,
        y: (Math.random() - 0.5) * 10 - 2,
        r: (Math.random() - 0.5) * 9,
      };
      return copy;
    });
    const timer = window.setTimeout(() => {
      setOffsets((prev) => {
        const copy = [...prev];
        if (!copy[idx]) return prev;
        copy[idx] = { x: 0, y: 0, r: 0 };
        return copy;
      });
    }, 340);
    timeoutsRef.current.push(timer);
  };

  let runningIndex = 0;

  return (
    <h1
      className={`inline-flex flex-wrap justify-center items-baseline gap-x-[0.28em] gap-y-0.5 select-none ${className}`}
    >
      {words.map((word, wIdx) => (
        <span
          key={`${text}-w-${wIdx}`}
          className="inline-flex whitespace-nowrap gap-0"
        >
          {word.split('').map((char, cIdx) => {
            const globalIdx = runningIndex;
            runningIndex += 1;
            const o = offsets[globalIdx] || { x: 0, y: 0, r: 0 };
            return (
              <span
                key={`${text}-${wIdx}-${cIdx}`}
                onMouseEnter={() => perturbChar(globalIdx)}
                className="inline-block transition-transform duration-300 ease-out will-change-transform"
                style={{
                  transform: reducedMotion
                    ? undefined
                    : `translate3d(${o.x.toFixed(1)}px, ${o.y.toFixed(1)}px, 0) rotate(${o.r.toFixed(1)}deg)`,
                }}
              >
                {char}
              </span>
            );
          })}
        </span>
      ))}
    </h1>
  );
};
