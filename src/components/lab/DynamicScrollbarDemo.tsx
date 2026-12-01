import React, { useEffect, useRef, useState } from 'react';

const NARRATIVE_SENTENCES = [
  'Scroll the page :: the bar on the right wakes up',
  'Normal scrolling still works :: it just has a pulse',
  'Hover it and it blooms into a clock',
] as const;

export const DynamicScrollbarDemo: React.FC = () => {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [progress, setProgress] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');
  const clockStr = `${hours}:${minutes}:${seconds}`;

  const scrollStageIndex = progress < 0.34 ? 0 : progress < 0.68 ? 1 : 2;
  const effectiveMode: 'music' | 'track' | 'clock' = isHovered
    ? 'clock'
    : scrollStageIndex === 0
    ? 'music'
    : scrollStageIndex === 1
    ? 'track'
    : 'clock';

  const cycleScrollStage = () => {
    const el = scrollRef.current;
    if (!el) return;
    const max = Math.max(1, el.scrollHeight - el.clientHeight);
    const nextRatio = scrollStageIndex === 0 ? 0.5 : scrollStageIndex === 1 ? 0.92 : 0;
    el.scrollTo({ top: max * nextRatio, behavior: 'smooth' });
  };

  return (
    <div className="relative w-full h-full bg-[#F7F6F2] text-[#141414] [:is(.dark,.dark-theme)_&]:bg-[#161619] [:is(.dark,.dark-theme)_&]:text-[#F4F4F2] border border-black/5 [:is(.dark,.dark-theme)_&]:border-white/10 rounded-[20px] overflow-hidden transition-colors select-none">
      <style>{`
        @keyframes dsEqPulse {
          0%, 100% { transform: scaleY(0.38); opacity: 0.65; }
          50% { transform: scaleY(1); opacity: 1; }
        }
      `}</style>

      {/* Scrollable Vertical Runway */}
      <div
        ref={scrollRef}
        onScroll={(e) => {
          const el = e.currentTarget;
          const max = Math.max(1, el.scrollHeight - el.clientHeight);
          setProgress(Math.min(1, Math.max(0, el.scrollTop / max)));
        }}
        onWheel={(e) => e.stopPropagation()}
        className="w-full h-full overflow-y-auto no-scrollbar"
      >
        <div className="relative w-full h-[300%]">
          {/* Sticky Centered Viewport Stage (Zero Top Clipping) */}
          <div className="sticky top-0 w-full h-1/3 flex flex-col items-center justify-center px-6 sm:px-14 pr-14 sm:pr-20">
            <div className="relative w-full max-w-[820px] h-24 sm:h-28 flex items-center justify-center">
              {NARRATIVE_SENTENCES.map((sentence, idx) => {
                const isActive = idx === scrollStageIndex;
                const isPast = idx < scrollStageIndex;
                const [lead, tail] = sentence.split(' :: ');
                return (
                  <p
                    key={sentence}
                    aria-hidden={!isActive}
                    className={`absolute inset-x-0 text-center text-[clamp(14px,2.15vw,27px)] sm:whitespace-nowrap font-medium tracking-[-0.025em] leading-snug transition-all duration-500 ease-out ${
                      isActive
                        ? 'opacity-100 translate-y-0 scale-100'
                        : isPast
                        ? 'opacity-0 -translate-y-4 scale-[0.985] pointer-events-none'
                        : 'opacity-0 translate-y-4 scale-[0.985] pointer-events-none'
                    }`}
                  >
                    <span>{lead}</span>
                    <span className="font-mono-tech text-[0.78em] opacity-35 mx-1.5">::</span>
                    <span>{tail}</span>
                  </p>
                );
              })}
            </div>

            {/* Minimalist Hairline Step Indicator */}
            <div className="mt-4 flex items-center gap-2">
              {[0, 1, 2].map((dotIdx) => (
                <span
                  key={dotIdx}
                  className={`h-[2px] rounded-full transition-all duration-300 ${
                    dotIdx === scrollStageIndex
                      ? 'w-6 bg-[#141414] [:is(.dark,.dark-theme)_&]:bg-white'
                      : 'w-2 bg-black/15 [:is(.dark,.dark-theme)_&]:bg-white/20'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Ultra-Slim Vertical Black Capsule (~36px x 155px) Pinned Flush to Right Margin */}
      <div className="absolute right-2 sm:right-2.5 top-1/2 -translate-y-1/2 z-20 flex items-center justify-end">
        <button
          type="button"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onFocus={() => setIsHovered(true)}
          onBlur={() => setIsHovered(false)}
          onClick={cycleScrollStage}
          aria-label={`Dynamic scrollbar capsule: ${effectiveMode} mode`}
          className="relative bg-[#111113] [:is(.dark,.dark-theme)_&]:bg-[#09090B] text-white border border-black/15 [:is(.dark,.dark-theme)_&]:border-white/15 shadow-[0_14px_34px_rgba(0,0,0,0.3)] overflow-hidden transition-all duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer origin-right"
          style={{
            width: isHovered ? 112 : 36,
            height: 155,
            borderRadius: isHovered ? 24 : 999,
          }}
        >
          {/* Layer 1: Album-Art Pulse */}
          <div
            className={`absolute inset-0 flex flex-col items-center justify-between py-3 px-1 transition-all duration-300 ${
              effectiveMode === 'music'
                ? 'opacity-100 scale-100'
                : 'opacity-0 scale-90 pointer-events-none'
            }`}
          >
            <div
              className="w-6 h-6 rounded-full border border-white/20 flex items-center justify-center animate-[spin_6s_linear_infinite] shrink-0"
              style={{
                background:
                  'conic-gradient(from 40deg, #10b981, #0ea5e9, #f59e0b, #ef4444, #10b981)',
              }}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#111113]" />
            </div>

            <div className="flex items-end justify-center gap-[3px] h-7">
              {[0.55, 1, 0.72].map((peak, idx) => (
                <span
                  key={idx}
                  className="w-[2.5px] rounded-full bg-emerald-400 origin-bottom"
                  style={{
                    height: `${Math.round(peak * 24)}px`,
                    animation: 'dsEqPulse 1.1s ease-in-out infinite',
                    animationDelay: `${idx * 170}ms`,
                  }}
                />
              ))}
            </div>

            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
          </div>

          {/* Layer 2: Scroll Progress Track */}
          <div
            className={`absolute inset-0 flex flex-col items-center justify-between py-3 px-1 transition-all duration-300 ${
              effectiveMode === 'track'
                ? 'opacity-100 scale-100'
                : 'opacity-0 scale-90 pointer-events-none'
            }`}
          >
            <span className="font-mono-tech text-[8.5px] leading-none text-neutral-300 tabular-nums">
              {Math.round(progress * 100)}
            </span>

            <div className="relative w-[3px] flex-1 my-2.5 rounded-full bg-white/15 overflow-hidden">
              <div
                className="w-full rounded-full bg-white transition-all duration-100"
                style={{ height: `${Math.max(8, Math.round(progress * 100))}%` }}
              />
            </div>

            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
          </div>

          {/* Layer 3: Live Clock (Slim Stacked OR Bloomed Horizontal) */}
          <div
            className={`absolute inset-0 flex flex-col items-center justify-center transition-all duration-300 ${
              effectiveMode === 'clock'
                ? 'opacity-100 scale-100'
                : 'opacity-0 scale-90 pointer-events-none'
            }`}
          >
            {isHovered ? (
              <div className="w-full h-full px-3 py-3.5 flex flex-col items-center justify-between">
                <div className="w-full flex items-center justify-between">
                  <span className="font-mono-tech text-[8px] uppercase tracking-[0.16em] text-neutral-400">
                    CLOCK
                  </span>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                </div>
                <div className="font-mono-tech text-[14px] font-semibold tracking-wider tabular-nums text-white">
                  {clockStr}
                </div>
                <div className="w-full h-[2px] rounded-full bg-white/15 overflow-hidden">
                  <div
                    className="h-full bg-emerald-400 transition-all duration-500"
                    style={{ width: `${Math.round((now.getSeconds() / 59) * 100)}%` }}
                  />
                </div>
              </div>
            ) : (
              <div className="w-full h-full py-3 flex flex-col items-center justify-between font-mono-tech tabular-nums">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <div className="flex flex-col items-center gap-0.5 leading-none">
                  <span className="text-[11px] font-semibold text-white">{hours}</span>
                  <span className="text-[8px] text-neutral-500">:</span>
                  <span className="text-[11px] font-semibold text-white">{minutes}</span>
                  <span className="text-[8px] text-neutral-500">:</span>
                  <span className="text-[10px] text-neutral-400">{seconds}</span>
                </div>
                <span className="w-2.5 h-[1px] bg-white/25" />
              </div>
            )}
          </div>
        </button>
      </div>
    </div>
  );
};

export default DynamicScrollbarDemo;
