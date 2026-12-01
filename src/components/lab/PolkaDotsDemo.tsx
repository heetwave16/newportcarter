import React, { useEffect, useRef } from 'react';
import { soundFX } from '../../utils/sound';

function isDarkModeActive(): boolean {
  if (typeof document === 'undefined') return false;
  const root = document.documentElement;
  return root.classList.contains('dark') || root.classList.contains('dark-theme');
}

export const PolkaDotsDemo: React.FC = () => {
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

    const pointer = { x: -9999, y: -9999 };
    const shockwaves: Array<{ x: number; y: number; r: number; alpha: number }> = [];

    interface Dot {
      x: number;
      y: number;
      scale: number;
      vScale: number;
      shade: number;
    }
    let dots: Dot[] = [];

    const buildGrid = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      const w = rect ? rect.width : 800;
      const h = rect ? rect.height : 500;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      dots = [];
      const spacing = w < 500 ? 22 : 26;
      const cols = Math.floor(w / spacing);
      const rows = Math.floor(h / spacing);
      const offsetX = (w - (cols - 1) * spacing) / 2;
      const offsetY = (h - (rows - 1) * spacing) / 2;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          dots.push({
            x: offsetX + c * spacing,
            y: offsetY + r * spacing,
            scale: 1,
            vScale: 0,
            shade: 0,
          });
        }
      }
    };

    buildGrid();
    window.addEventListener('resize', buildGrid);
    const ro = canvas.parentElement ? new ResizeObserver(buildGrid) : null;
    if (ro && canvas.parentElement) ro.observe(canvas.parentElement);

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
    };
    const onLeave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
    };
    const onClick = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      soundFX.tick(520);
      shockwaves.push({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        r: 0,
        alpha: 1,
      });
    };

    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerleave', onLeave);
    canvas.addEventListener('click', onClick);

    let raf = 0;
    const render = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);

      for (let i = shockwaves.length - 1; i >= 0; i--) {
        shockwaves[i].r += 8.5;
        shockwaves[i].alpha *= 0.94;
        if (shockwaves[i].alpha < 0.03) shockwaves.splice(i, 1);
      }

      const isDark = darkRef.current;
      const radius = 135;
      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        const dx = d.x - pointer.x;
        const dy = d.y - pointer.y;
        const dist = Math.hypot(dx, dy);

        let targetScale = 1;
        let targetShade = 0;

        if (dist < radius) {
          const factor = 1 - dist / radius;
          const smooth = factor * factor * (3 - 2 * factor);
          targetScale += smooth * 2.55;
          targetShade = Math.max(targetShade, smooth);
        }

        for (let s = 0; s < shockwaves.length; s++) {
          const sw = shockwaves[s];
          const sDist = Math.abs(Math.hypot(d.x - sw.x, d.y - sw.y) - sw.r);
          if (sDist < 36) {
            const band = (1 - sDist / 36) * sw.alpha;
            targetScale += band * 2.1;
            targetShade = Math.max(targetShade, band);
          }
        }

        const force = (targetScale - d.scale) * 0.24;
        d.vScale = (d.vScale + force) * 0.72;
        d.scale += d.vScale;
        d.shade += (targetShade - d.shade) * 0.22;

        const baseGrey = isDark
          ? Math.round(72 + d.shade * 172) // 72 -> 244 on dark graphite
          : Math.round(196 - d.shade * 176); // 196 -> 20 on light paper
        ctx.fillStyle = `rgb(${baseGrey}, ${baseGrey}, ${baseGrey})`;
        ctx.beginPath();
        ctx.arc(d.x, d.y, Math.max(1.5, 2.8 * d.scale), 0, Math.PI * 2);
        ctx.fill();
      }

      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', buildGrid);
      ro?.disconnect();
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
      canvas.removeEventListener('click', onClick);
    };
  }, []);

  return (
    <div className="relative w-full h-full bg-[#F5F5F2] [:is(.dark,.dark-theme)_&]:bg-[#18181B] border border-black/5 [:is(.dark,.dark-theme)_&]:border-white/10 rounded-[20px] overflow-hidden cursor-crosshair transition-colors">
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
};

export default PolkaDotsDemo;
