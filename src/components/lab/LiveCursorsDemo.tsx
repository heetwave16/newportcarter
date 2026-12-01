import React, { useEffect, useRef, useState } from 'react';
import { soundFX } from '../../utils/sound';

interface PeerCursor {
  id: string;
  name: string;
  color: string;
  status: string;
  phase: number;
  speed: number;
}

const PEERS: PeerCursor[] = [
  { id: 'p1', name: 'Maya', color: '#E85D3F', status: 'adjusting easing', phase: 0.4, speed: 0.85 },
  { id: 'p2', name: 'Kenji', color: '#2563EB', status: 'testing shader', phase: 2.1, speed: 0.68 },
  { id: 'p3', name: 'Sora', color: '#16A34A', status: 'reviewing grid', phase: 4.0, speed: 0.95 },
  { id: 'p4', name: 'Theo', color: '#7C3AED', status: '60fps check', phase: 5.3, speed: 0.75 },
];

function isDarkModeActive(): boolean {
  if (typeof document === 'undefined') return false;
  const root = document.documentElement;
  return root.classList.contains('dark') || root.classList.contains('dark-theme');
}

export const LiveCursorsDemo: React.FC = () => {
  const [tick, setTick] = useState(0);
  const [isDark, setIsDark] = useState<boolean>(isDarkModeActive);
  const [stamps, setStamps] = useState<Array<{ id: number; x: number; y: number; glyph: string }>>(
    []
  );
  const boardRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const syncDark = () => setIsDark(isDarkModeActive());
    syncDark();
    const observer = new MutationObserver(syncDark);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const loop = (now: number) => {
      setTick((now - start) / 1000);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div
      ref={boardRef}
      onClick={(e) => {
        const rect = boardRef.current?.getBoundingClientRect();
        if (!rect) return;
        soundFX.tick(760);
        const glyphs = ['✦', '✺', '●', '▲', '100%'];
        const id = Date.now() + Math.random();
        setStamps((prev) => [
          ...prev.slice(-10),
          {
            id,
            x: e.clientX - rect.left,
            y: e.clientY - rect.top,
            glyph: glyphs[Math.floor(Math.random() * glyphs.length)],
          },
        ]);
      }}
      className="relative w-full h-full bg-[#F7F7F4] [:is(.dark,.dark-theme)_&]:bg-[#18181B] border border-black/5 [:is(.dark,.dark-theme)_&]:border-white/10 rounded-[20px] overflow-hidden cursor-pointer select-none transition-colors"
      style={{
        backgroundImage: isDark
          ? 'radial-gradient(rgba(255,255,255,0.10) 1px, transparent 1px)'
          : 'radial-gradient(rgba(0,0,0,0.12) 1px, transparent 1px)',
        backgroundSize: '22px 22px',
      }}
    >
      {/* Center shared wireframe card being collaborated on */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none px-4">
        <div className="w-[260px] sm:w-[340px] rounded-2xl bg-white [:is(.dark,.dark-theme)_&]:bg-[#1E1E22] border border-neutral-200 [:is(.dark,.dark-theme)_&]:border-white/10 shadow-sm p-4 sm:p-5">
          <div className="flex items-center justify-between mb-3 gap-2">
            <span className="font-mono-tech text-[10px] uppercase text-neutral-400 [:is(.dark,.dark-theme)_&]:text-neutral-500 truncate">
              SHARED ARTBOARD · ROOM #04
            </span>
            <span className="font-mono-tech text-[10px] text-emerald-600 [:is(.dark,.dark-theme)_&]:text-emerald-400 shrink-0">
              5 PRESENT
            </span>
          </div>
          <div className="h-24 rounded-xl bg-neutral-100 [:is(.dark,.dark-theme)_&]:bg-white/[0.04] border border-dashed border-neutral-300 [:is(.dark,.dark-theme)_&]:border-white/15 flex items-center justify-center font-mono-tech text-[11px] text-neutral-500 [:is(.dark,.dark-theme)_&]:text-neutral-400 text-center px-3">
            CLICK ANYWHERE TO DROP STAMP
          </div>
        </div>
      </div>

      {/* Dropped Stamps */}
      {stamps.map((s) => (
        <div
          key={s.id}
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 px-2.5 py-1 rounded-full bg-neutral-900 [:is(.dark,.dark-theme)_&]:bg-white text-white [:is(.dark,.dark-theme)_&]:text-neutral-900 font-mono-tech text-[11px] shadow-md animate-bounce"
          style={{ left: s.x, top: s.y }}
        >
          {s.glyph}
        </div>
      ))}

      {/* Autonomous Smooth Lissajous/Spline Peer Cursors */}
      {PEERS.map((peer, idx) => {
        const t = tick * peer.speed + peer.phase;
        const xPct = 50 + Math.sin(t * 1.1 + idx) * 32 + Math.cos(t * 0.6) * 8;
        const yPct = 50 + Math.cos(t * 0.85 + idx * 1.4) * 28 + Math.sin(t * 1.5) * 6;

        return (
          <div
            key={peer.id}
            className="pointer-events-none absolute will-change-transform"
            style={{
              left: `${xPct.toFixed(2)}%`,
              top: `${yPct.toFixed(2)}%`,
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill={peer.color}>
              <path d="M4 2L20 10.5L12.5 13L9.5 20.5L4 2Z" stroke="#fff" strokeWidth="1.5" />
            </svg>
            <div
              className="ml-3 -mt-1 px-2.5 py-0.5 rounded-full text-white text-[11px] font-medium shadow-sm whitespace-nowrap flex items-center gap-1.5"
              style={{ backgroundColor: peer.color }}
            >
              <span>{peer.name}</span>
              <span className="opacity-75 text-[9.5px] font-mono-tech hidden sm:inline">
                · {peer.status}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default LiveCursorsDemo;
