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
  jitter: number;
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

    let width = 0;
    let height = 0;
    const handleResize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      particlesRef.current = [];
      lastPosRef.current = null;
    };

    handleResize();
    const observer = new ResizeObserver(handleResize);
    observer.observe(canvas);
    window.addEventListener('resize', handleResize);

    let raf = 0;
    let isRunning = false;

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      const list = particlesRef.current;
      const rgb = isDark ? '234, 234, 230' : '22, 22, 20';

      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        p.life += 1;
        // Organic stipple micro-drift + soft viscous damping
        p.vx = (p.vx + (Math.random() - 0.5) * p.jitter) * 0.925;
        p.vy = (p.vy + (Math.random() - 0.5) * p.jitter) * 0.925;
        p.x += p.vx;
        p.y += p.vy;

        const progress = p.life / p.maxLife;
        if (progress >= 1) {
          list.splice(i, 1);
          continue;
        }

        const fadeIn = Math.min(1, progress * 5.5);
        const fadeOut = Math.pow(1 - progress, 1.35);
        const opacity = fadeIn * fadeOut * p.alpha;
        const radius = Math.max(0.35, p.size * (1 - progress * 0.28));

        ctx.fillStyle = `rgba(${rgb}, ${opacity.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      if (list.length > 0) {
        raf = requestAnimationFrame(render);
      } else {
        isRunning = false;
        raf = 0;
      }
    };

    const ensureRunning = () => {
      if (!isRunning) {
        isRunning = true;
        raf = requestAnimationFrame(render);
      }
    };

    const isNearCenterStage = (clientX: number, clientY: number, targetEl: Element | null): boolean => {
      if (targetEl?.closest('[data-center-stage="true"], h1')) return true;
      const stageEl = document.querySelector('[data-center-stage="true"]');
      if (stageEl) {
        const rect = stageEl.getBoundingClientRect();
        const pad = 104;
        return (
          clientX >= rect.left - pad &&
          clientX <= rect.right + pad &&
          clientY >= rect.top - pad &&
          clientY <= rect.bottom + pad
        );
      }
      return false;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const x = (e.clientX - rect.left) * width / rect.width;
      const y = (e.clientY - rect.top) * height / rect.height;
      if (x < 0 || y < 0 || x > width || y > height) {
        lastPosRef.current = null;
        return;
      }
      const prev = lastPosRef.current;
      const dx = prev ? x - prev.x : 0;
      const dy = prev ? y - prev.y : 0;
      const dist = Math.hypot(dx, dy);
      lastPosRef.current = { x, y };

      if (dist < 1.5) return;

      const targetEl = e.target instanceof Element ? e.target : null;
      const nearTitle = Boolean(targetEl?.closest('h1'));
      const nearCenter = nearTitle || isNearCenterStage(e.clientX, e.clientY, targetEl);

      // Dense stippled ink-dust cloud near center stage; light trail elsewhere
      const count = nearCenter
        ? Math.min(14, Math.max(4, Math.round(dist * 0.45)))
        : Math.min(2, Math.max(1, Math.floor(dist / 18)));
      const maxPool = nearCenter ? 240 : 120;

      for (let i = 0; i < count; i++) {
        if (particlesRef.current.length >= maxPool) {
          particlesRef.current.shift();
        }
        const angle = Math.random() * Math.PI * 2;
        const speed = nearCenter
          ? 0.14 + Math.random() * 0.82
          : 0.08 + Math.random() * 0.42;
        // Center-weighted organic stipple distribution
        const spread = nearTitle ? 28 : nearCenter ? 22 : 10;
        const rx = ((Math.random() + Math.random()) * 0.5 - 0.5) * spread * 2;
        const ry = ((Math.random() + Math.random()) * 0.5 - 0.5) * spread * 2;

        // 1px–2px diameter micro-dots (radius 0.45px–1.0px)
        const radius = nearCenter
          ? 0.45 + Math.random() * 0.55
          : 0.42 + Math.random() * 0.45;

        const baseAlpha = nearCenter
          ? (isDark ? 0.24 : 0.20) + Math.random() * 0.22
          : (isDark ? 0.11 : 0.10) + Math.random() * 0.11;

        particlesRef.current.push({
          x: x + rx,
          y: y + ry,
          vx: Math.cos(angle) * speed + dx * (nearCenter ? 0.032 : 0.018),
          vy: Math.sin(angle) * speed + dy * (nearCenter ? 0.032 : 0.018) - 0.05,
          size: radius,
          alpha: baseAlpha,
          life: 0,
          maxLife: nearCenter ? 30 + Math.random() * 28 : 24 + Math.random() * 20,
          jitter: nearCenter ? 0.048 : 0.022,
        });
      }

      ensureRunning();
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });

    return () => {
      if (raf) cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [isDark, active]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 size-full z-[35] pointer-events-none"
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
    <span onMouseEnter={triggerScramble} className={`relative inline-block ${className}`}>
      <span className="invisible" aria-hidden="true">{text}</span>
      <span className="absolute inset-0 whitespace-nowrap" aria-hidden="true">{display}</span>
      <span className="sr-only">{text}</span>
    </span>
  );
};

interface GlyphSpring {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  vr: number;
}

interface ReactiveTitleProps {
  text: string;
  className?: string;
}

export const ReactiveTitle: React.FC<ReactiveTitleProps> = ({ text, className = '' }) => {
  const reducedMotion = usePrefersReducedMotion();
  const containerRef = useRef<HTMLHeadingElement | null>(null);
  const glyphRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const springsRef = useRef<GlyphSpring[]>([]);
  const pointerRef = useRef<{
    x: number;
    y: number;
    vx: number;
    vy: number;
    inside: boolean;
  }>({ x: 0, y: 0, vx: 0, vy: 0, inside: false });
  const rafRef = useRef<number>(0);

  const words = useMemo(() => text.split(/\s+/).filter(Boolean), [text]);
  const totalChars = useMemo(
    () => words.reduce((acc, w) => acc + w.length, 0),
    [words]
  );

  useEffect(() => {
    glyphRefs.current = glyphRefs.current.slice(0, totalChars);
    springsRef.current = Array.from({ length: totalChars }, () => ({
      x: 0,
      y: 0,
      r: 0,
      vx: 0,
      vy: 0,
      vr: 0,
    }));
    glyphRefs.current.forEach((el) => {
      if (el) el.style.transform = '';
    });
  }, [totalChars, text]);

  useEffect(() => {
    if (reducedMotion) return;

    const INFLUENCE_RADIUS = 92;
    const PROXIMITY_PAD = 110;
    const STIFFNESS = 0.135;
    const DAMPING = 0.76;

    const applyTransformsAndStep = () => {
      const springs = springsRef.current;
      const glyphs = glyphRefs.current;
      const ptr = pointerRef.current;
      let anyActive = false;
      const centers = ptr.inside ? glyphs.map((glyph, index) => {
        const rect = glyph?.getBoundingClientRect();
        return rect ? {
          x: rect.left + rect.width * 0.5 - springs[index].x,
          y: rect.top + rect.height * 0.5 - springs[index].y,
        } : null;
      }) : [];

      for (let i = 0; i < springs.length; i++) {
        const s = springs[i];
        const el = glyphs[i];
        if (!s || !el) continue;

        let targetX = 0;
        let targetY = 0;
        let targetR = 0;

        const center = centers[i];
        if (center) {
          const dx = center.x - ptr.x;
          const dy = center.y - ptr.y;
          const dist = Math.hypot(dx, dy);

          if (dist < INFLUENCE_RADIUS) {
            const falloff = Math.pow(1 - dist / INFLUENCE_RADIUS, 1.55);
            const nx = dist > 0.5 ? dx / dist : 0;
            const ny = dist > 0.5 ? dy / dist : -1;
            targetX = nx * falloff * 7.5;
            targetY = ny * falloff * 7.5;
            targetR = nx * falloff * 6.5;
          }
        }

        s.vx = (s.vx + (targetX - s.x) * STIFFNESS) * DAMPING;
        s.vy = (s.vy + (targetY - s.y) * STIFFNESS) * DAMPING;
        s.vr = (s.vr + (targetR - s.r) * STIFFNESS) * DAMPING;

        s.x = Math.max(-13, Math.min(13, s.x + s.vx));
        s.y = Math.max(-13, Math.min(13, s.y + s.vy));
        s.r = Math.max(-10, Math.min(10, s.r + s.vr));

        const moving =
          Math.abs(s.x) > 0.03 ||
          Math.abs(s.y) > 0.03 ||
          Math.abs(s.r) > 0.03 ||
          Math.abs(s.vx) > 0.02 ||
          Math.abs(s.vy) > 0.02 ||
          Math.abs(s.vr) > 0.02;

        if (moving) {
          anyActive = true;
          el.style.transform = `translate3d(${s.x.toFixed(2)}px, ${s.y.toFixed(2)}px, 0) rotate(${s.r.toFixed(2)}deg)`;
        } else if (el.style.transform) {
          s.x = 0;
          s.y = 0;
          s.r = 0;
          s.vx = 0;
          s.vy = 0;
          s.vr = 0;
          el.style.transform = '';
        }
      }

      if (anyActive) {
        rafRef.current = requestAnimationFrame(applyTransformsAndStep);
      } else {
        rafRef.current = 0;
      }
    };

    const ensureLoop = () => {
      if (!rafRef.current) {
        rafRef.current = requestAnimationFrame(applyTransformsAndStep);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const container = containerRef.current;
      if (!container) return;

      const cRect = container.getBoundingClientRect();
      const inside =
        e.clientX >= cRect.left - PROXIMITY_PAD &&
        e.clientX <= cRect.right + PROXIMITY_PAD &&
        e.clientY >= cRect.top - PROXIMITY_PAD &&
        e.clientY <= cRect.bottom + PROXIMITY_PAD;

      const prevX = pointerRef.current.x;
      const prevY = pointerRef.current.y;
      const pvx = pointerRef.current.inside ? e.clientX - prevX : 0;
      const pvy = pointerRef.current.inside ? e.clientY - prevY : 0;

      pointerRef.current = {
        x: e.clientX,
        y: e.clientY,
        vx: pvx,
        vy: pvy,
        inside,
      };

      if (!inside) return;

      const speed = Math.min(28, Math.hypot(pvx, pvy));
      const springs = springsRef.current;
      const glyphs = glyphRefs.current;

      for (let i = 0; i < springs.length; i++) {
        const s = springs[i];
        const el = glyphs[i];
        if (!s || !el) continue;

        const rect = el.getBoundingClientRect();
        const gx = rect.left + rect.width * 0.5 - s.x;
        const gy = rect.top + rect.height * 0.5 - s.y;
        const dx = gx - e.clientX;
        const dy = gy - e.clientY;
        const dist = Math.hypot(dx, dy);

        if (dist < INFLUENCE_RADIUS) {
          const falloff = Math.pow(1 - dist / INFLUENCE_RADIUS, 1.5);
          const nx = dist > 0.5 ? dx / dist : 0;
          const ny = dist > 0.5 ? dy / dist : -1;
          const impulse = falloff * (0.65 + speed * 0.085);

          s.vx += nx * impulse + pvx * falloff * 0.04;
          s.vy += ny * impulse + pvy * falloff * 0.04;
          s.vr += (nx * 1.15 - pvx * 0.03) * falloff;
        }
      }

      ensureLoop();
    };

    const onPointerLeaveWindow = () => {
      pointerRef.current.inside = false;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeaveWindow);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeaveWindow);
    };
  }, [reducedMotion, totalChars, text]);

  let runningIndex = 0;

  return (
    <h1
      ref={containerRef}
      aria-label={text}
      className={`relative inline-flex flex-wrap justify-center items-baseline gap-x-[0.28em] gap-y-0.5 select-none ${className}`}
    >
      {words.map((word, wIdx) => (
        <span
          key={`${text}-w-${wIdx}`}
          aria-hidden="true"
          className="inline-flex whitespace-nowrap gap-0"
        >
          {word.split('').map((char, cIdx) => {
            const globalIdx = runningIndex;
            runningIndex += 1;
            return (
              <span
                key={`${text}-${wIdx}-${cIdx}`}
                ref={(el) => {
                  glyphRefs.current[globalIdx] = el;
                }}
                className="inline-block will-change-transform"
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
