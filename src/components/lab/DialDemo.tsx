import React, { useEffect, useRef, useState } from 'react';
import {
  Boxes,
  Clock,
  Code2,
  Compass,
  Cpu,
  Disc,
  Flame,
  Globe,
  Layers,
  Minus,
  Sparkles,
  Terminal,
  Zap,
} from 'lucide-react';
import { soundFX } from '../../utils/sound';

const DIAL_ITEMS = [
  { name: 'Canvas', icon: Boxes },
  { name: 'Source', icon: Code2 },
  { name: 'Terminal', icon: Terminal },
  { name: 'Shader', icon: Sparkles },
  { name: 'Layers', icon: Layers },
  { name: 'Engine', icon: Cpu },
  { name: 'Audio', icon: Disc },
  { name: 'Network', icon: Globe },
  { name: 'Energy', icon: Zap },
  { name: 'Compass', icon: Compass },
  { name: 'Ignite', icon: Flame },
  { name: 'Chrono', icon: Clock },
];

export const DialDemo: React.FC = () => {
  const angleRef = useRef(0);
  const velRef = useRef(0);
  const [angle, setAngle] = useState(0);
  const draggingRef = useRef(false);
  const lastPointerAngleRef = useRef(0);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const lastTickStepRef = useRef(0);

  useEffect(() => {
    let raf = 0;
    const step = () => {
      if (!draggingRef.current) {
        angleRef.current += velRef.current;
        velRef.current *= 0.92;
        const stepDeg = 360 / DIAL_ITEMS.length;
        const nearest = Math.round(angleRef.current / stepDeg) * stepDeg;
        if (Math.abs(velRef.current) < 0.35) {
          angleRef.current += (nearest - angleRef.current) * 0.12;
        }
      }
      const currentDetent = Math.round(angleRef.current / (360 / DIAL_ITEMS.length));
      if (currentDetent !== lastTickStepRef.current) {
        lastTickStepRef.current = currentDetent;
        soundFX.tick(740, 0.018, 0.014);
      }
      setAngle(angleRef.current);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);

  const getPointerDeg = (clientX: number, clientY: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return 0;
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    return (Math.atan2(clientY - cy, clientX - cx) * 180) / Math.PI;
  };

  const stepDeg = 360 / DIAL_ITEMS.length;
  const activeIdx =
    ((Math.round(-angle / stepDeg) % DIAL_ITEMS.length) + DIAL_ITEMS.length) %
    DIAL_ITEMS.length;

  return (
    <div
      ref={containerRef}
      onWheel={(e) => {
        e.stopPropagation();
        velRef.current += e.deltaY * 0.032;
      }}
      onPointerDown={(e) => {
        draggingRef.current = true;
        lastPointerAngleRef.current = getPointerDeg(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => {
        if (!draggingRef.current) return;
        const cur = getPointerDeg(e.clientX, e.clientY);
        let delta = cur - lastPointerAngleRef.current;
        if (delta > 180) delta -= 360;
        if (delta < -180) delta += 360;
        angleRef.current += delta;
        velRef.current = delta * 0.45;
        lastPointerAngleRef.current = cur;
      }}
      onPointerUp={() => {
        draggingRef.current = false;
      }}
      onPointerLeave={() => {
        draggingRef.current = false;
      }}
      className="relative w-full h-full bg-[#F6F6F3] [:is(.dark,.dark-theme)_&]:bg-[#18181B] border border-black/5 [:is(.dark,.dark-theme)_&]:border-white/10 rounded-[20px] overflow-hidden flex items-center justify-center select-none cursor-grab active:cursor-grabbing touch-none transition-colors"
    >
      {/* Subtle Precision Degree Ticks */}
      <div className="relative w-[330px] h-[330px] sm:w-[380px] sm:h-[380px] scale-[0.82] sm:scale-100 rounded-full border border-neutral-200 [:is(.dark,.dark-theme)_&]:border-white/10 flex items-center justify-center">
        {Array.from({ length: 36 }).map((_, idx) => (
          <div
            key={idx}
            className="absolute w-[1.5px] h-2 bg-neutral-300 [:is(.dark,.dark-theme)_&]:bg-white/20"
            style={{
              transform: `rotate(${idx * 10}deg) translateY(-176px)`,
            }}
          />
        ))}

        {/* Top Active Indicator Notch */}
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-neutral-900 [:is(.dark,.dark-theme)_&]:bg-white" />

        {/* Rotating Circular Arc of Brand/Tool Icons */}
        {DIAL_ITEMS.map((item, idx) => {
          const Icon = item.icon;
          const itemDeg = idx * stepDeg + angle - 90;
          const rad = (itemDeg * Math.PI) / 180;
          const r = 136;
          const x = Math.cos(rad) * r;
          const y = Math.sin(rad) * r;

          const normDiff = Math.abs(
            ((((itemDeg + 90) % 360) + 540) % 360) - 180
          );
          const closeness = Math.max(0, 1 - normDiff / 135);
          const isTop = idx === activeIdx;

          return (
            <button
              key={item.name}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                soundFX.tick(640);
                const currentMod = ((angleRef.current % 360) + 360) % 360;
                const targetMod = ((-idx * stepDeg) % 360 + 360) % 360;
                let diff = targetMod - currentMod;
                if (diff > 180) diff -= 360;
                if (diff < -180) diff += 360;
                velRef.current = diff * 0.16;
              }}
              className={`absolute w-11 h-11 rounded-2xl flex items-center justify-center transition-colors cursor-pointer ${
                isTop
                  ? 'bg-[#151515] text-white [:is(.dark,.dark-theme)_&]:bg-white [:is(.dark,.dark-theme)_&]:text-[#151515] shadow-lg scale-110'
                  : 'bg-white text-neutral-500 border border-neutral-200/80 [:is(.dark,.dark-theme)_&]:bg-[#1E1E22] [:is(.dark,.dark-theme)_&]:text-neutral-400 [:is(.dark,.dark-theme)_&]:border-white/10'
              }`}
              style={{
                transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${
                  isTop ? 1.14 : (0.82 + closeness * 0.22).toFixed(2)
                })`,
                opacity: (0.28 + closeness * 0.72).toFixed(2),
              }}
            >
              <Icon size={18} />
            </button>
          );
        })}

        {/* Central Dark `-` Button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            soundFX.tick(500);
            velRef.current += 9.5;
          }}
          className="relative z-10 w-16 h-16 rounded-full bg-[#171717] [:is(.dark,.dark-theme)_&]:bg-[#242429] [:is(.dark,.dark-theme)_&]:border [:is(.dark,.dark-theme)_&]:border-white/15 text-white shadow-[0_12px_28px_rgba(0,0,0,0.25)] flex items-center justify-center hover:scale-105 active:scale-95 transition cursor-pointer"
          title="Spin Dial"
        >
          <Minus size={20} strokeWidth={2.5} />
        </button>
      </div>

      {/* Selected label pill at bottom */}
      <div className="absolute bottom-4 sm:bottom-5 left-1/2 -translate-x-1/2 px-3.5 py-1 rounded-full bg-white [:is(.dark,.dark-theme)_&]:bg-[#1E1E22] border border-neutral-200 [:is(.dark,.dark-theme)_&]:border-white/10 font-mono-tech text-[10.5px] uppercase text-neutral-800 [:is(.dark,.dark-theme)_&]:text-neutral-200 shadow-xs whitespace-nowrap">
        ACTIVE MODULE · {DIAL_ITEMS[activeIdx]?.name}
      </div>
    </div>
  );
};

export default DialDemo;
