import React, { useEffect, useRef, useState } from 'react';

export const KineticMatrixDemo: React.FC = () => {
  const [pos, setPos] = useState({ x: -500, y: -500 });
  const [size, setSize] = useState({ w: 702, h: 380 });
  const ref = useRef<HTMLDivElement | null>(null);
  const chars = 'CARTEROGUNSOLAMOTIONLAB2026STUDIO+++'.split('');

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        setSize({ w: r.width, h: r.height });
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  const padX = size.w < 500 ? 16 : 32;
  const padY = size.w < 500 ? 16 : 32;
  const innerW = Math.max(1, size.w - padX * 2);
  const innerH = Math.max(1, size.h - padY * 2);

  return (
    <div
      ref={ref}
      onPointerMove={(e) => {
        const r = ref.current?.getBoundingClientRect();
        if (r) setPos({ x: e.clientX - r.left, y: e.clientY - r.top });
      }}
      onPointerLeave={() => setPos({ x: -500, y: -500 })}
      className="w-full h-full bg-[#F6F6F2] [:is(.dark,.dark-theme)_&]:bg-[#18181B] border border-black/5 [:is(.dark,.dark-theme)_&]:border-white/10 rounded-[20px] p-4 sm:p-8 grid grid-cols-9 grid-rows-4 items-center justify-items-center select-none touch-none transition-colors"
    >
      {chars.map((ch, idx) => {
        const col = idx % 9;
        const row = Math.floor(idx / 9);
        const cx = padX + ((col + 0.5) / 9) * innerW;
        const cy = padY + ((row + 0.5) / 4) * innerH;
        const dist = Math.hypot(pos.x - cx, pos.y - cy);
        const radius = size.w < 500 ? 130 : 190;
        const prox = Math.max(0, 1 - dist / radius);
        return (
          <span
            key={idx}
            className="text-[20px] sm:text-[34px] text-neutral-900 [:is(.dark,.dark-theme)_&]:text-[#F4F4F2] transition-transform duration-150"
            style={{
              fontWeight: Math.round(400 + prox * 400),
              transform: `scale(${(1 + prox * 0.65).toFixed(2)}) rotate(${(prox * 18).toFixed(1)}deg)`,
              opacity: 0.3 + prox * 0.7,
            }}
          >
            {ch}
          </span>
        );
      })}
    </div>
  );
};

export default KineticMatrixDemo;
