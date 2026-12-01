import React, { useEffect, useRef } from 'react';
import { soundFX } from '../../utils/sound';

function isDarkModeActive(): boolean {
  if (typeof document === 'undefined') return false;
  const root = document.documentElement;
  return root.classList.contains('dark') || root.classList.contains('dark-theme');
}

export const HeartDemo: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const darkRef = useRef<boolean>(isDarkModeActive());

  useEffect(() => {
    const syncDark = () => {
      darkRef.current = isDarkModeActive();
    };
    syncDark();
    const observer = new MutationObserver(syncDark);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    interface HeartNode {
      bx: number;
      by: number;
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
    }

    const nodes: HeartNode[] = [];
    const total = 340;
    for (let i = 0; i < total; i++) {
      const t = (i / total) * Math.PI * 2;
      const rScale = 0.55 + Math.sqrt(Math.random()) * 0.48;
      const hx = 16 * Math.pow(Math.sin(t), 3);
      const hy = -(
        13 * Math.cos(t) -
        5 * Math.cos(2 * t) -
        2 * Math.cos(3 * t) -
        Math.cos(4 * t)
      );
      nodes.push({
        bx: hx * rScale * 7.8,
        by: hy * rScale * 7.8,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        size: 1.7 + Math.random() * 2.2,
      });
    }

    const pointer = { x: -9999, y: -9999, down: false };

    const resize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      const w = rect ? rect.width : 700;
      const h = rect ? rect.height : 460;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);
    const ro = canvas.parentElement ? new ResizeObserver(resize) : null;
    if (ro && canvas.parentElement) ro.observe(canvas.parentElement);

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
    };
    const onLeave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
    };
    const onDown = () => {
      pointer.down = true;
      soundFX.tick(440);
    };
    const onUp = () => {
      pointer.down = false;
    };

    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerleave', onLeave);
    canvas.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);

    let raf = 0;
    const start = performance.now();
    const render = (now: number) => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);

      const elapsed = (now - start) / 1000;
      const beat =
        1 +
        0.085 * Math.pow(Math.max(0, Math.sin(elapsed * 3.6)), 6) +
        (pointer.down ? 0.22 : 0);

      const cx = w / 2;
      const cy = h / 2 + 8;
      const responsiveScale = Math.min(1, Math.min(w, h) / 360);
      const isDark = darkRef.current;

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const tx = cx + n.bx * beat * responsiveScale;
        const ty = cy + n.by * beat * responsiveScale;

        const dx = n.x - pointer.x;
        const dy = n.y - pointer.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 95 && dist > 0.1) {
          const push = ((95 - dist) / 95) * 4.2;
          n.vx += (dx / dist) * push;
          n.vy += (dy / dist) * push;
        }

        n.vx = (n.vx + (tx - n.x) * 0.09) * 0.82;
        n.vy = (n.vy + (ty - n.y) * 0.09) * 0.82;
        n.x += n.vx;
        n.y += n.vy;

        ctx.fillStyle = pointer.down
          ? isDark
            ? '#FB7185'
            : '#E11D48'
          : isDark
          ? '#ECECE8'
          : '#181818';
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.size, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      ro?.disconnect();
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
      canvas.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
    };
  }, []);

  return (
    <div className="relative w-full h-full bg-[#F7F6F2] [:is(.dark,.dark-theme)_&]:bg-[#18181B] border border-black/5 [:is(.dark,.dark-theme)_&]:border-white/10 rounded-[20px] overflow-hidden cursor-pointer touch-none transition-colors">
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
};

export default HeartDemo;
