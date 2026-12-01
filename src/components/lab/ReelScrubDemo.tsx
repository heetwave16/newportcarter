import React, { useState } from 'react';
import { soundFX } from '../../utils/sound';

export const ReelScrubDemo: React.FC = () => {
  const [scrub, setScrub] = useState(42);
  return (
    <div className="w-full h-full bg-[#18181A] [:is(.dark,.dark-theme)_&]:bg-[#18181B] border border-white/10 text-white rounded-[20px] flex flex-col items-center justify-center p-6 sm:p-8 gap-6 sm:gap-8 select-none overflow-hidden">
      <div className="flex items-center gap-6 sm:gap-12">
        {[0, 1].map((spool) => (
          <div
            key={spool}
            className="w-24 h-24 sm:w-28 sm:h-28 rounded-full border-4 border-neutral-600 bg-neutral-900 flex items-center justify-center"
            style={{ transform: `rotate(${scrub * (spool === 0 ? 8 : -8)}deg)` }}
          >
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border-2 border-dashed border-amber-400" />
          </div>
        ))}
      </div>
      <div className="w-full max-w-md">
        <input
          type="range"
          min={0}
          max={100}
          value={scrub}
          onChange={(e) => {
            soundFX.tick(620, 0.012, 0.012);
            setScrub(Number(e.target.value));
          }}
          className="w-full accent-amber-400 cursor-ew-resize"
          aria-label="Tape transport scrub"
        />
        <div className="mt-2 flex justify-between font-mono-tech text-[10px] text-neutral-400">
          <span>TAPE TRANSPORT</span>
          <span>00:{String(scrub).padStart(2, '0')}.14</span>
        </div>
      </div>
    </div>
  );
};

export default ReelScrubDemo;
