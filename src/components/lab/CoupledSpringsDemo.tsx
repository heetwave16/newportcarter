import React, { useEffect, useRef, useState } from 'react';
import { soundFX } from '../../utils/sound';

export const CoupledSpringsDemo: React.FC = () => {
  const [heights, setHeights] = useState<number[]>(Array(17).fill(0));
  const velRef = useRef<number[]>(Array(17).fill(0));
  const valRef = useRef<number[]>(Array(17).fill(0));

  useEffect(() => {
    let raf = 0;
    const step = () => {
      const v = valRef.current;
      const vel = velRef.current;
      const next = [...v];
      for (let i = 0; i < v.length; i++) {
        const left = i > 0 ? v[i - 1] : 0;
        const right = i < v.length - 1 ? v[i + 1] : 0;
        const force = -0.14 * v[i] + 0.08 * (left + right - 2 * v[i]);
        vel[i] = (vel[i] + force) * 0.91;
        next[i] += vel[i];
      }
      valRef.current = next;
      setHeights([...next]);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);

  const pluck = (idx: number, impulse = 68) => {
    soundFX.tick(460 + idx * 28);
    velRef.current[idx] += impulse;
  };

  return (
    <div className="w-full h-full bg-[#161618] [:is(.dark,.dark-theme)_&]:bg-[#18181B] border border-white/10 rounded-[20px] flex items-center justify-center gap-1.5 sm:gap-3 px-4 sm:px-8 overflow-hidden">
      {heights.map((h, i) => (
        <div
          key={i}
          onMouseEnter={() => pluck(i, 36)}
          onClick={() => pluck(i, 85)}
          className="w-3 sm:w-6 rounded-full bg-white cursor-pointer transition-colors hover:bg-emerald-400 shrink-0"
          style={{
            height: `${Math.max(28, 110 + h)}px`,
            transform: `translateY(${(-h * 0.35).toFixed(1)}px)`,
          }}
        />
      ))}
    </div>
  );
};

export default CoupledSpringsDemo;
