import React, { useEffect, useState } from 'react';
import { Eye, EyeOff, Maximize2, Square, X } from './icons/StudioIcons';
import { soundFX } from '../utils/sound';

interface RecordWrapperProps {
  active: boolean;
  onExit: () => void;
  children: React.ReactNode;
}

export const RecordWrapper: React.FC<RecordWrapperProps> = ({
  active,
  onExit,
  children,
}) => {
  const [fit, setFit] = useState(true);
  const [bare, setBare] = useState(false);
  const [hideUi, setHideUi] = useState(false);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    if (!active) return;
    const calcScale = () => {
      const isMobile = window.innerWidth <= 768;
      const padX = bare ? (isMobile ? 12 : 24) : isMobile ? 24 : 72;
      const padY = hideUi ? 32 : isMobile ? 104 : 112;
      const availW = Math.max(280, window.innerWidth - padX);
      const availH = Math.max(200, window.innerHeight - padY);
      const next = Math.min(1, availW / 1440, availH / 900);
      setScale(next);
    };
    calcScale();
    window.addEventListener('resize', calcScale);
    return () => window.removeEventListener('resize', calcScale);
  }, [active, bare, hideUi]);

  const appliedScale = fit ? scale : 1;

  return (
    <div
      className={active ? `fixed inset-0 z-[10] bg-[#0C0C0E] flex items-center justify-center select-none ${
        fit ? 'overflow-hidden' : 'overflow-auto justify-center-safe items-center-safe'
      }` : 'relative size-full'}
      style={active ? {
        backgroundImage:
          'linear-gradient(to right, rgba(255,255,255,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.045) 1px, transparent 1px)',
        backgroundSize: '36px 36px',
      } : undefined}
    >
      {/* Top Studio Resolution Readout (hidden when HIDE UI is active) */}
      {active && !hideUi && (
        <div className="fixed top-3.5 left-1/2 -translate-x-1/2 z-[95] max-w-[calc(100vw-1.5rem)] flex items-center gap-2 sm:gap-2.5 px-3 sm:px-3.5 py-1 rounded-full bg-[#18181B]/90 border border-white/10 font-mono-tech text-[9.5px] sm:text-[10px] uppercase text-neutral-400 whitespace-nowrap">
          <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse shrink-0" />
          <span className="truncate">
            RECORD STUDIO · 1440 × 900 <span className="hidden sm:inline">(16:10)</span>
          </span>
          <span className="text-neutral-600">|</span>
          <span>{Math.round(appliedScale * 100)}%</span>
        </div>
      )}

      {/* 1440 × 900 Framed Viewport Stage (transform creates containing block for fixed children!) */}
      <div
        className={active ? `record-frame relative shrink-0 overflow-hidden transition-[scale,border-radius] duration-350 ease-out ${
          bare
            ? ''
            : 'rounded-[20px] ring-1 ring-white/15 shadow-[0_40px_120px_rgba(0,0,0,0.75)]'
        }` : 'relative size-full'}
        style={active ? {
          width: 1440,
          height: 900,
          scale: appliedScale.toFixed(4),
          transformOrigin: 'center center',
        } : undefined}
      >
        {children}
      </div>

      {/* Bottom Framing Controls Toolbar: FIT | BARE | HIDE UI | Exit */}
      {active && (!hideUi ? (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[95] max-w-[calc(100vw-1.25rem)] flex items-center gap-1 sm:gap-1.5 p-1 sm:p-1.5 rounded-full bg-[#18181B]/95 border border-white/10 shadow-2xl backdrop-blur-md">
          <button
            type="button"
            onClick={() => {
              soundFX.tick(680);
              setFit((f) => !f);
            }}
            aria-pressed={fit}
            className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-full font-mono-tech text-[10px] sm:text-[10.5px] uppercase transition cursor-pointer whitespace-nowrap ${
              fit
                ? 'bg-[#E4E4E7] text-[#141414] font-semibold [:is(.dark,.dark-theme)_&]:bg-[#27272A] [:is(.dark,.dark-theme)_&]:text-[#F4F4F5] [:is(.dark,.dark-theme)_&]:border [:is(.dark,.dark-theme)_&]:border-white/15'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Maximize2 size={12} />
            <span>FIT</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundFX.tick(680);
              setBare((b) => !b);
            }}
            aria-pressed={bare}
            className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-full font-mono-tech text-[10px] sm:text-[10.5px] uppercase transition cursor-pointer whitespace-nowrap ${
              bare
                ? 'bg-[#E4E4E7] text-[#141414] font-semibold [:is(.dark,.dark-theme)_&]:bg-[#27272A] [:is(.dark,.dark-theme)_&]:text-[#F4F4F5] [:is(.dark,.dark-theme)_&]:border [:is(.dark,.dark-theme)_&]:border-white/15'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Square size={12} />
            <span>BARE</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundFX.tick(680);
              setHideUi(true);
            }}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-full font-mono-tech text-[10px] sm:text-[10.5px] uppercase text-neutral-300 hover:text-white hover:bg-white/10 transition cursor-pointer whitespace-nowrap"
          >
            <EyeOff size={12} />
            <span>HIDE UI</span>
          </button>

          <div className="w-[1px] h-4 bg-white/15 mx-0.5 sm:mx-1" />

          <button
            type="button"
            onClick={() => {
              soundFX.tick(520);
              onExit();
            }}
            className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-full font-mono-tech text-[10px] sm:text-[10.5px] uppercase text-rose-400 hover:bg-rose-500/15 transition cursor-pointer whitespace-nowrap"
            title="Exit Record Mode"
          >
            <X size={12} />
            <span>EXIT</span>
          </button>
        </div>
      ) : (
        /* Subtle corner button to restore studio UI when HIDE UI is active */
        <button
          type="button"
          onClick={() => setHideUi(false)}
          className="fixed bottom-3 right-3 z-[95] opacity-25 hover:opacity-100 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#18181B]/90 border border-white/10 font-mono-tech text-[9.5px] uppercase text-white transition cursor-pointer"
        >
          <Eye size={11} />
          <span>SHOW UI</span>
        </button>
      ))}
    </div>
  );
};
