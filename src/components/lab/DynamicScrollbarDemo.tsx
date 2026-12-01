import React, { useEffect, useRef, useState } from 'react';
import { Music } from 'lucide-react';

export const DynamicScrollbarDemo: React.FC = () => {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [progress, setProgress] = useState(0);
  const [clockStr, setClockStr] = useState('14:32');

  useEffect(() => {
    const update = () => {
      const d = new Date();
      setClockStr(
        d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      );
    };
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, []);

  const stage: 'music' | 'track' | 'clock' =
    progress < 0.34 ? 'music' : progress < 0.68 ? 'track' : 'clock';

  return (
    <div className="relative w-full h-full bg-[#F7F6F2] text-[#151515] [:is(.dark,.dark-theme)_&]:bg-[#18181B] [:is(.dark,.dark-theme)_&]:text-[#F4F4F2] border border-black/5 [:is(.dark,.dark-theme)_&]:border-white/10 rounded-[20px] overflow-hidden transition-colors">
      {/* Scrollable inner document */}
      <div
        ref={scrollRef}
        onScroll={(e) => {
          const el = e.currentTarget;
          const max = Math.max(1, el.scrollHeight - el.clientHeight);
          setProgress(el.scrollTop / max);
        }}
        onWheel={(e) => e.stopPropagation()}
        className="w-full h-full overflow-y-auto no-scrollbar px-5 sm:px-14 py-10 sm:py-12 pr-24 sm:pr-44 space-y-24 sm:space-y-28"
      >
        <div className="min-h-[240px] sm:min-h-[260px] flex flex-col justify-center">
          <span className="font-mono-tech text-[10.5px] uppercase text-neutral-400 [:is(.dark,.dark-theme)_&]:text-neutral-500">
            THRESHOLD 01 / 03 · 0%–33%
          </span>
          <h3 className="mt-2 text-[24px] sm:text-[36px] font-semibold tracking-tight">
            Ambient Audio Capsule.
          </h3>
          <p className="mt-3 max-w-md text-[13.5px] sm:text-[14.5px] leading-relaxed text-neutral-600 [:is(.dark,.dark-theme)_&]:text-neutral-400">
            At the top of the page, the right-pinned scrollbar rests as a compact matte-black audio pill displaying live waveform bars. Scroll downward inside this frame to watch it morph.
          </p>
        </div>

        <div className="min-h-[240px] sm:min-h-[260px] flex flex-col justify-center">
          <span className="font-mono-tech text-[10.5px] uppercase text-neutral-400 [:is(.dark,.dark-theme)_&]:text-neutral-500">
            THRESHOLD 02 / 03 · 34%–67%
          </span>
          <h3 className="mt-2 text-[24px] sm:text-[36px] font-semibold tracking-tight">
            Precision Reading Track.
          </h3>
          <p className="mt-3 max-w-md text-[13.5px] sm:text-[14.5px] leading-relaxed text-neutral-600 [:is(.dark,.dark-theme)_&]:text-neutral-400">
            Mid-flight through long-form reading, the capsule elongates into a calibrated vertical progress gauge with exact percentage telemetry and optical tick marks.
          </p>
        </div>

        <div className="min-h-[240px] sm:min-h-[260px] flex flex-col justify-center">
          <span className="font-mono-tech text-[10.5px] uppercase text-neutral-400 [:is(.dark,.dark-theme)_&]:text-neutral-500">
            THRESHOLD 03 / 03 · 68%–100%
          </span>
          <h3 className="mt-2 text-[24px] sm:text-[36px] font-semibold tracking-tight">
            Live Studio Timepiece.
          </h3>
          <p className="mt-3 max-w-md text-[13.5px] sm:text-[14.5px] leading-relaxed text-neutral-600 [:is(.dark,.dark-theme)_&]:text-neutral-400">
            Reaching the colophon settles the capsule into a crisp studio chronometer — turning passive browser chrome into a context-aware instrument.
          </p>
        </div>
      </div>

      {/* RIGHT-PINNED MORPHING BLACK CAPSULE */}
      <div className="pointer-events-none absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 z-20 flex items-center justify-end">
        <div
          className="bg-[#161616] [:is(.dark,.dark-theme)_&]:bg-[#1E1E22] text-white rounded-[26px] shadow-[0_16px_38px_rgba(0,0,0,0.28)] border border-white/10 transition-all duration-350 ease-out overflow-hidden flex flex-col items-center justify-between p-3 sm:p-3.5"
          style={{
            width: stage === 'music' ? 140 : stage === 'track' ? 54 : 126,
            height: stage === 'music' ? 64 : stage === 'track' ? 200 : 70,
          }}
        >
          {stage === 'music' && (
            <div className="w-full h-full flex items-center justify-between gap-2">
              <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                <Music size={14} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-medium truncate">Modal Soul</div>
                <div className="font-mono-tech text-[8.5px] text-neutral-400">PLAYING</div>
              </div>
              <div className="flex items-end gap-[2px] h-4">
                {[0.6, 1, 0.45, 0.85].map((h, idx) => (
                  <span
                    key={idx}
                    className="w-[2.5px] bg-emerald-400 rounded-full animate-pulse"
                    style={{ height: `${h * 100}%` }}
                  />
                ))}
              </div>
            </div>
          )}

          {stage === 'track' && (
            <div className="w-full h-full flex flex-col items-center justify-between py-1">
              <span className="font-mono-tech text-[9.5px] text-neutral-400">
                {Math.round(progress * 100)}%
              </span>
              <div className="relative w-1.5 flex-1 my-2 rounded-full bg-white/15 overflow-hidden">
                <div
                  className="w-full bg-white rounded-full transition-all duration-100"
                  style={{ height: `${Math.round(progress * 100)}%` }}
                />
              </div>
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
            </div>
          )}

          {stage === 'clock' && (
            <div className="w-full h-full flex flex-col items-center justify-center">
              <span className="font-mono-tech text-[8.5px] uppercase text-neutral-400">
                LOCAL STUDIO
              </span>
              <span className="font-mono-tech text-[13px] font-semibold tracking-wider text-white mt-0.5">
                {clockStr}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DynamicScrollbarDemo;
