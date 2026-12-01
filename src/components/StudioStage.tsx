import React, { useEffect, useRef, useState } from 'react';
import { RotateCw } from 'lucide-react';
import { soundFX } from '../utils/sound';

export const StudioStage: React.FC = () => {
  // Physics state:
  // x, y: displacement of badge from equilibrium anchor
  // rotZ: pendulum tilt angle
  // rotY: 3D twist angle (snaps toward 0 or 180 or multiples of 180!)
  const physRef = useRef({
    x: 26, // initial gentle entrance swing!
    y: 0,
    vx: 0,
    vy: 0,
    rotY: 0,
    vRotY: 3.5,
    targetFlip: 0, // 0 or 180, 360...
    dragging: false,
    lastX: 0,
    lastY: 0,
  });

  const [renderState, setRenderState] = useState({
    x: 0,
    y: 0,
    rotZ: 0,
    rotX: 0,
    rotY: 0,
  });

  useEffect(() => {
    let raf = 0;
    const loop = () => {
      const p = physRef.current;

      if (!p.dragging) {
        // Spring-pendulum restoring forces (~2.5-3.5s natural damping)
        const kx = 0.048;
        const ky = 0.085;
        p.vx = (p.vx - p.x * kx) * 0.945;
        p.vy = (p.vy - p.y * ky) * 0.92;
        p.x += p.vx;
        p.y += p.vy;

        // Twist Y rotational spring toward nearest 180deg face (`targetFlip`)
        const diffY = p.targetFlip - p.rotY;
        p.vRotY = (p.vRotY + diffY * 0.055) * 0.91;
        p.rotY += p.vRotY;
      }

      const rotZ = -p.x * 0.14;
      const rotX = Math.max(-22, Math.min(22, p.y * 0.12));

      setRenderState({
        x: p.x,
        y: p.y,
        rotZ,
        rotX,
        rotY: p.rotY,
      });

      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const flipBadge = () => {
    soundFX.paperSwipe();
    const p = physRef.current;
    p.targetFlip = Math.round(p.targetFlip / 180) * 180 + 180;
    p.vx += (Math.random() - 0.5) * 8;
  };

  // Dynamic SVG lanyard strap coordinates from top center anchor (50%, 0) down to badge clasp
  const strapEndX = 500 + renderState.x;
  const strapEndY = 215 + renderState.y;

  const isShowingBack =
    Math.abs((((renderState.rotY % 360) + 360) % 360) - 180) < 90;

  return (
    <section
      className="relative w-full h-full overflow-hidden flex flex-col items-center justify-center select-none"
      onPointerMove={(e) => {
        const p = physRef.current;
        if (!p.dragging) return;
        const dx = e.clientX - p.lastX;
        const dy = e.clientY - p.lastY;
        p.lastX = e.clientX;
        p.lastY = e.clientY;

        p.x = Math.max(-280, Math.min(280, p.x + dx * 0.88));
        p.y = Math.max(-80, Math.min(180, p.y + dy * 0.72));
        p.vx = dx * 0.55;
        p.vy = dy * 0.45;

        // Horizontal drag also imparts natural 3D Y twist so user can spin/flip it!
        p.rotY += dx * 0.75;
        p.vRotY = dx * 0.48;
      }}
      onPointerUp={() => {
        const p = physRef.current;
        if (!p.dragging) return;
        p.dragging = false;
        // Snap targetFlip to nearest 180° face accounting for momentum!
        const projected = p.rotY + p.vRotY * 7;
        p.targetFlip = Math.round(projected / 180) * 180;
        soundFX.tick(520);
      }}
    >
      {/* ===================================================================
          SUSPENDED WOVEN LANYARD STRAP SVG (Anchored at Top-Center of Viewport)
      =================================================================== */}
      <svg
        viewBox="0 0 1000 500"
        preserveAspectRatio="xMidYMin slice"
        className="pointer-events-none fixed top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] z-20"
      >
        {/* Left & Right Ribbon Strands converging at metallic clasp */}
        <path
          d={`M 476 -10 Q ${(488 + strapEndX * 0.5) / 1} ${strapEndY * 0.52}, ${strapEndX - 6} ${strapEndY}`}
          fill="none"
          stroke="#191919"
          strokeWidth="15"
          strokeLinecap="round"
        />
        <path
          d={`M 524 -10 Q ${(512 + strapEndX * 0.5) / 1} ${strapEndY * 0.52}, ${strapEndX + 6} ${strapEndY}`}
          fill="none"
          stroke="#262626"
          strokeWidth="15"
          strokeLinecap="round"
        />
        {/* Subtle white stitch highlight */}
        <path
          d={`M 524 -10 Q ${(512 + strapEndX * 0.5) / 1} ${strapEndY * 0.52}, ${strapEndX + 6} ${strapEndY}`}
          fill="none"
          stroke="rgba(255,255,255,0.16)"
          strokeWidth="1.2"
          strokeDasharray="4 4"
        />

        {/* Metallic Crimp + Swivel Lobster Clasp */}
        <rect
          x={strapEndX - 15}
          y={strapEndY - 6}
          width="30"
          height="14"
          rx="3"
          fill="#A3A3A3"
          stroke="#404040"
          strokeWidth="1.5"
        />
        <circle
          cx={strapEndX}
          cy={strapEndY + 15}
          r="7"
          fill="none"
          stroke="#8A8A8A"
          strokeWidth="3.2"
        />
      </svg>

      {/* ===================================================================
          3D INTERACTIVE BLACK-AND-WHITE STUDIO ID BADGE
      =================================================================== */}
      <div
        className="perspective-1200 fixed top-[222px] left-1/2 z-30"
        style={{
          transform: `translate3d(calc(-50% + ${renderState.x.toFixed(1)}px), ${renderState.y.toFixed(1)}px, 0) rotateZ(${renderState.rotZ.toFixed(2)}deg)`,
        }}
      >
        <div
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            const p = physRef.current;
            p.dragging = true;
            p.lastX = e.clientX;
            p.lastY = e.clientY;
            soundFX.tick(620);
          }}
          onDoubleClick={flipBadge}
          className="relative w-[275px] sm:w-[295px] h-[415px] sm:h-[435px] preserve-3d cursor-grab active:cursor-grabbing"
          style={{
            transform: `rotateX(${renderState.rotX.toFixed(2)}deg) rotateY(${renderState.rotY.toFixed(2)}deg)`,
          }}
        >
          {/* ================= FRONT FACE OF STUDIO BADGE ================= */}
          <div className="absolute inset-0 backface-hidden rounded-[22px] bg-[#141414] text-[#F5F5F2] border border-white/15 shadow-[0_32px_70px_rgba(0,0,0,0.38)] p-6 flex flex-col justify-between overflow-hidden">
            {/* Die-cut Lanyard Slot Hole at Top Center */}
            <div className="mx-auto w-14 h-3 rounded-full bg-[var(--paper-bg)] border border-white/20 shadow-inner" />

            {/* Header Row */}
            <div className="mt-4 flex items-center justify-between font-mono-tech text-[10px] uppercase text-neutral-400">
              <span>CO · STUDIO</span>
              <span className="px-2 py-0.5 rounded bg-white text-black font-semibold">
                PASS 01
              </span>
            </div>

            {/* Bold Monochrome Center Emblem */}
            <div className="my-auto py-4 flex flex-col items-start">
              <div className="w-16 h-16 rounded-2xl bg-white text-black flex items-center justify-center font-bold text-[26px] tracking-tighter mb-5 shadow-md">
                CO
              </div>
              <h2 className="text-[26px] font-semibold tracking-[-0.03em] leading-[1.08] text-white">
                Carter Ogunsola Studio
              </h2>
              <p className="mt-2 font-mono-tech text-[10px] uppercase tracking-wider text-neutral-400">
                INDEPENDENT DESIGN & MOTION PRACTICE
              </p>
            </div>

            {/* Holographic Security Strip + Metadata */}
            <div className="space-y-3">
              <div className="h-2.5 w-full rounded-full holographic-strip opacity-90" />
              <div className="pt-2 border-t border-white/12 flex items-center justify-between font-mono-tech text-[9.5px] uppercase text-neutral-400">
                <span>NY · LDN · REMOTE</span>
                <span className="text-white">DRAG / FLIP ↻</span>
              </div>
            </div>
          </div>

          {/* ================= BACK FACE OF STUDIO BADGE (180° FLIPPED) ================= */}
          <div
            className="absolute inset-0 backface-hidden rounded-[22px] bg-[#FAF9F5] text-[#141414] border border-black/15 shadow-[0_32px_70px_rgba(0,0,0,0.34)] p-6 flex flex-col justify-between overflow-hidden"
            style={{
              transform: 'rotateY(180deg)',
            }}
          >
            {/* Matching Die-cut Lanyard Slot Hole */}
            <div className="mx-auto w-14 h-3 rounded-full bg-[var(--paper-bg)] border border-black/15 shadow-inner" />

            <div className="mt-4 flex items-center justify-between font-mono-tech text-[9.5px] uppercase text-neutral-400">
              <span>REVERSE · MANIFESTO</span>
              <span>EST. MMXXIV</span>
            </div>

            {/* Signature Back Copy from Reference Analysis */}
            <div className="my-auto py-4">
              <p className="text-[30px] sm:text-[33px] font-semibold tracking-[-0.035em] leading-[1.08] text-neutral-900">
                We make the web fun again.
              </p>
              <p className="mt-3 text-[12.5px] leading-[1.55] text-neutral-500">
                Flagship launches, interactive hardware twins, and playful software engineered with real weight.
              </p>
            </div>

            {/* Crisp Scannable Vector Barcode */}
            <div className="pt-4 border-t border-neutral-200">
              <svg
                viewBox="0 0 240 46"
                className="w-full h-11 text-neutral-900"
                fill="currentColor"
              >
                {[
                  2, 6, 12, 15, 22, 26, 34, 39, 44, 52, 56, 61, 68, 75, 80, 88, 92, 99, 105,
                  112, 118, 124, 132, 136, 143, 150, 156, 164, 169, 176, 182, 190, 196, 204,
                  210, 217, 224, 231, 236,
                ].map((x, idx) => (
                  <rect
                    key={x}
                    x={x}
                    y="2"
                    width={idx % 3 === 0 ? '3.4' : idx % 2 === 0 ? '1.6' : '2.4'}
                    height="42"
                  />
                ))}
              </svg>
              <div className="mt-1.5 flex items-center justify-between font-mono-tech text-[9px] tracking-[0.22em] text-neutral-500">
                <span>*CO-STUDIO-2026*</span>
                <span>0001-NY</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Interactive Controls & Status */}
      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-30 flex items-center gap-3">
        <button
          type="button"
          onClick={flipBadge}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--surface-elevated)] border border-[var(--border-hairline)] shadow-sm font-mono-tech text-[10.5px] uppercase text-[var(--ink-primary)] hover:scale-105 active:scale-95 transition cursor-pointer"
        >
          <RotateCw size={12.5} />
          <span>{isShowingBack ? 'Show Front Pass' : 'Flip Badge (Back)'}</span>
        </button>
      </div>
    </section>
  );
};
