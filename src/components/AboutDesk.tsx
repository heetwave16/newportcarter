import React, { useEffect, useMemo, useState } from 'react';
import {
  Briefcase,
  Disc3,
  FileText,
  Palette,
  Pause,
  Play,
  SkipForward,
  Trophy,
  X,
} from 'lucide-react';
import { AWARDS_ON_FILE, VINYL_TRACKS, WORK_THE_RECORD } from '../data/siteData';
import { soundFX } from '../utils/sound';

type FocusedArtifact = null | 'telemetry' | 'postcard' | 'turntable';
type ArchivalSheet = null | 'letter' | 'awards' | 'work';

export const AboutDesk: React.FC = () => {
  const [focused, setFocused] = useState<FocusedArtifact>(null);
  const [sheet, setSheet] = useState<ArchivalSheet>(null);

  // Telemetry state
  const [heatmapGreen, setHeatmapGreen] = useState(false);
  const [hoveredCell, setHoveredCell] = useState<{ commits: number; week: number } | null>(
    null
  );

  // Turntable state
  const [trackIndex, setTrackIndex] = useState(0);
  const [isSpinning, setIsSpinning] = useState(true);
  const [rpm, setRpm] = useState<33 | 45>(33);

  // Deterministic 18x7 contribution heatmap cells
  const heatmapGrid = useMemo(() => {
    const cols = 20;
    const rows = 7;
    const cells: Array<{ level: number; commits: number; week: number }> = [];
    for (let c = 0; c < cols; c++) {
      for (let r = 0; r < rows; r++) {
        const hash = Math.abs(Math.sin((c + 1) * 12.9898 + (r + 1) * 78.233) * 43758.5453);
        const frac = hash - Math.floor(hash);
        const level = frac < 0.2 ? 0 : frac < 0.48 ? 1 : frac < 0.75 ? 2 : frac < 0.9 ? 3 : 4;
        cells.push({
          level,
          commits: level === 0 ? 0 : level * 3 + ((c + r) % 4),
          week: c + 1,
        });
      }
    }
    return cells;
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (sheet) setSheet(null);
        else if (focused) setFocused(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [focused, sheet]);

  const currentTrack = VINYL_TRACKS[trackIndex] || VINYL_TRACKS[0];

  const getCellColor = (level: number) => {
    if (heatmapGreen) {
      const greens = ['#262626', '#14532d', '#166534', '#16a34a', '#22c55e'];
      return greens[level];
    }
    const greys = ['#252525', '#404040', '#666666', '#9e9e9e', '#e5e5e5'];
    return greys[level];
  };

  return (
    <section className="relative w-full h-full overflow-y-auto min-[769px]:overflow-hidden overflow-x-hidden flex flex-col min-[769px]:flex-row items-center min-[769px]:justify-center pt-28 pb-16 px-4 min-[769px]:p-0 select-none">
      {/* Top-Edge Gradient Fade Mask for Mobile/Scrollable Viewports */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 right-0 h-28 z-30 min-[769px]:hidden bg-gradient-to-b from-[var(--paper-bg)] via-[var(--paper-bg)]/85 to-transparent"
      />

      {/* Subtle Desk Cutting-Mat Corner Marks */}
      <div className="pointer-events-none hidden min-[769px]:block absolute inset-10 lg:inset-16 border border-dashed border-[var(--border-hairline)] rounded-[32px] opacity-60" />
      <div className="pointer-events-none mb-5 min-[769px]:mb-0 min-[769px]:absolute min-[769px]:top-24 min-[769px]:left-1/2 min-[769px]:-translate-x-1/2 font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[var(--ink-muted)] text-center">
        STUDIO WORKBENCH · CLICK ANY ARTIFACT TO INSPECT
      </div>

      {/* Responsive Stack Wrapper on <=768px; transparent pass-through on desktop */}
      <div className="w-full max-w-[440px] min-[769px]:max-w-none min-[769px]:w-auto flex flex-col min-[769px]:contents items-center gap-5">
        {/* ===================================================================
            ARTIFACT 1: BIO POSTCARD (CENTER OF DESK)
        =================================================================== */}
        <div
          onClick={() => {
            if (focused !== 'postcard') {
              soundFX.paperSwipe();
              setFocused('postcard');
            }
          }}
          className={`relative w-full min-[769px]:w-[420px] lg:w-[450px] rounded-[18px] p-6 sm:p-7 bg-[#FAF8F2] text-[#171715] border border-black/12 shadow-[0_22px_50px_rgba(0,0,0,0.14)] [:is(.dark,.dark-theme)_&]:bg-[#18181B] [:is(.dark,.dark-theme)_&]:text-[#F3F3F0] [:is(.dark,.dark-theme)_&]:border-white/10 [:is(.dark,.dark-theme)_&]:shadow-[0_24px_60px_rgba(0,0,0,0.55)] transition-all duration-400 ease-out ${
            focused === 'postcard'
              ? 'z-[68] scale-[1.02] min-[769px]:scale-105 rotate-0 cursor-default'
              : 'z-20 rotate-0 min-[769px]:rotate-[1.6deg] hover:rotate-0 hover:scale-[1.01] min-[769px]:hover:scale-[1.02] cursor-pointer'
          }`}
        >
          {/* Postcard Top Row: Stamp & Postmark */}
          <div className="flex items-start justify-between pb-4 border-b border-black/10 [:is(.dark,.dark-theme)_&]:border-white/10">
            <div>
              <div className="font-mono-tech text-[9.5px] uppercase tracking-widest text-neutral-500 [:is(.dark,.dark-theme)_&]:text-neutral-400">
                POSTCARD · SERIES III
              </div>
              <h2 className="mt-1 text-[22px] sm:text-[26px] font-semibold tracking-tight text-neutral-900 [:is(.dark,.dark-theme)_&]:text-[#F5F5F2]">
                Carter Ogunsola
              </h2>
              <p className="font-mono-tech text-[10.5px] uppercase text-neutral-500 [:is(.dark,.dark-theme)_&]:text-neutral-400">
                Design & Motion Engineer · NY
              </p>
            </div>

            {/* Perforated Postage Stamp */}
            <div className="relative flex items-center gap-2 shrink-0">
              {/* Wavy postmark SVG */}
              <svg
                viewBox="0 0 68 28"
                className="w-14 h-6 text-neutral-400 [:is(.dark,.dark-theme)_&]:text-neutral-500 opacity-70 hidden sm:block"
                fill="none"
              >
                <path
                  d="M2 7 Q 12 2, 22 7 T 42 7 T 64 7 M2 14 Q 12 9, 22 14 T 42 14 T 64 14 M2 21 Q 12 16, 22 21 T 42 21 T 64 21"
                  stroke="currentColor"
                  strokeWidth="1.2"
                />
              </svg>
              <div className="w-12 h-14 rounded-[4px] border-2 border-dashed border-neutral-400 [:is(.dark,.dark-theme)_&]:border-white/25 bg-neutral-900 [:is(.dark,.dark-theme)_&]:bg-[#101012] text-white flex flex-col items-center justify-between p-1.5">
                <span className="font-mono-tech text-[7.5px] opacity-70">2026</span>
                <span className="font-bold text-[12px] tracking-tighter">CO</span>
                <span className="font-mono-tech text-[7px] opacity-70">1ST</span>
              </div>
            </div>
          </div>

          {/* Postcard Body */}
          <div className="py-4 text-[13.5px] leading-[1.6] text-neutral-700 [:is(.dark,.dark-theme)_&]:text-neutral-300">
            Building tactile software, WebGL interfaces, and unconventional brand stages where engineering precision meets physical warmth.
          </div>

          {/* Postcard Action Controls: "About me" + Trophy (On File) + Briefcase (The Record) */}
          <div className="pt-3 border-t border-black/10 [:is(.dark,.dark-theme)_&]:border-white/10 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                soundFX.paperSwipe();
                setFocused('postcard');
                setSheet('letter');
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#181818] text-white hover:bg-neutral-800 [:is(.dark,.dark-theme)_&]:bg-[#F3F3F0] [:is(.dark,.dark-theme)_&]:text-[#141414] [:is(.dark,.dark-theme)_&]:hover:bg-white text-[12.5px] font-medium active:scale-95 transition cursor-pointer"
            >
              <FileText size={13.5} />
              <span>About me</span>
            </button>

            <div className="flex items-center gap-2">
              {/* Trophy -> Opens ON FILE : awards */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  soundFX.paperSwipe();
                  setFocused('postcard');
                  setSheet('awards');
                }}
                title="On File — Recognition & Awards"
                className="group inline-flex items-center gap-1.5 h-9 px-3 rounded-full bg-black/6 hover:bg-black/12 text-neutral-800 [:is(.dark,.dark-theme)_&]:bg-white/8 [:is(.dark,.dark-theme)_&]:hover:bg-white/14 [:is(.dark,.dark-theme)_&]:text-neutral-200 [:is(.dark,.dark-theme)_&]:border [:is(.dark,.dark-theme)_&]:border-white/10 text-[12px] font-medium transition cursor-pointer"
              >
                <Trophy size={14} className="text-amber-600 [:is(.dark,.dark-theme)_&]:text-amber-400" />
                <span className="hidden sm:inline font-mono-tech text-[10px] uppercase">
                  On File
                </span>
              </button>

              {/* Briefcase -> Opens THE RECORD : work history */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  soundFX.paperSwipe();
                  setFocused('postcard');
                  setSheet('work');
                }}
                title="The Record — Work History"
                className="group inline-flex items-center gap-1.5 h-9 px-3 rounded-full bg-black/6 hover:bg-black/12 text-neutral-800 [:is(.dark,.dark-theme)_&]:bg-white/8 [:is(.dark,.dark-theme)_&]:hover:bg-white/14 [:is(.dark,.dark-theme)_&]:text-neutral-200 [:is(.dark,.dark-theme)_&]:border [:is(.dark,.dark-theme)_&]:border-white/10 text-[12px] font-medium transition cursor-pointer"
              >
                <Briefcase size={14} className="text-neutral-700 [:is(.dark,.dark-theme)_&]:text-neutral-300" />
                <span className="hidden sm:inline font-mono-tech text-[10px] uppercase">
                  Record
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* ===================================================================
            ARTIFACT 2: TELEMETRY CARD (STACKED ON MOBILE, BOTTOM-LEFT ON DESKTOP)
        =================================================================== */}
        <div
          onClick={() => {
            if (focused !== 'telemetry') {
              soundFX.tick(620);
              setFocused('telemetry');
            }
          }}
          className={`transition-all duration-400 ease-out rounded-[22px] bg-[#18181B] text-[#F3F3F0] border border-white/10 shadow-[0_24px_60px_rgba(0,0,0,0.34)] ${
            focused === 'telemetry'
              ? 'fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[calc(100vw-2rem)] max-w-[440px] p-5 sm:p-6 rotate-0 scale-100 z-[68] cursor-default'
              : 'relative w-full p-5 min-[769px]:fixed min-[769px]:bottom-12 lg:bottom-16 min-[769px]:left-6 lg:left-12 min-[769px]:w-[250px] lg:w-[270px] min-[769px]:p-4 min-[769px]:-rotate-[6deg] min-[769px]:hover:-rotate-[2deg] min-[769px]:hover:scale-[1.03] z-[25] cursor-pointer'
          }`}
        >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-mono-tech text-[10px] uppercase tracking-wider text-neutral-300">
              TELEMETRY · COMMITS
            </span>
          </div>

          {/* Color Toggle (switches monochrome <-> GitHub green!) */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              soundFX.tick(780);
              setHeatmapGreen((g) => !g);
            }}
            title="Toggle monochrome / GitHub green heatmap"
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-mono-tech text-[9.5px] uppercase transition cursor-pointer ${
              heatmapGreen
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                : 'bg-white/10 text-neutral-300 border border-white/10 hover:bg-white/15'
            }`}
          >
            <Palette size={11} />
            <span>{heatmapGreen ? 'GREEN' : 'MONO'}</span>
          </button>
        </div>

        {/* Contribution Heatmap Matrix */}
        <div
          className="grid gap-[3px]"
          style={{ gridTemplateColumns: 'repeat(20, minmax(0, 1fr))' }}
        >
          {heatmapGrid.map((cell, idx) => (
            <div
              key={idx}
              onMouseEnter={() => setHoveredCell(cell)}
              onMouseLeave={() => setHoveredCell(null)}
              className="aspect-square rounded-[2.5px] transition-colors duration-200"
              style={{ backgroundColor: getCellColor(cell.level) }}
            />
          ))}
        </div>

        {/* Bottom stats readout */}
        <div className="mt-3.5 pt-3 border-t border-white/10 flex items-center justify-between font-mono-tech text-[10px] text-neutral-400">
          <span>
            {hoveredCell
              ? `${hoveredCell.commits} COMMITS · WK ${hoveredCell.week}`
              : '1,482 CONTRIBUTIONS / YR'}
          </span>
          <span className="text-neutral-200">99.94% UP</span>
        </div>

        {focused === 'telemetry' && (
          <div className="mt-4 grid grid-cols-3 gap-2 pt-3 border-t border-white/10 text-left">
            <div className="p-2.5 rounded-xl bg-white/5">
              <div className="font-mono-tech text-[9px] text-neutral-400">STREAK</div>
              <div className="text-[14px] font-semibold mt-0.5">48 Days</div>
            </div>
            <div className="p-2.5 rounded-xl bg-white/5">
              <div className="font-mono-tech text-[9px] text-neutral-400">STACK</div>
              <div className="text-[14px] font-semibold mt-0.5">TS / GLSL</div>
            </div>
            <div className="p-2.5 rounded-xl bg-white/5">
              <div className="font-mono-tech text-[9px] text-neutral-400">LATENCY</div>
              <div className="text-[14px] font-semibold mt-0.5">14 ms</div>
            </div>
          </div>
        )}
      </div>

      {/* ===================================================================
          ARTIFACT 3: VINYL TURNTABLE (STACKED ON MOBILE, BOTTOM-RIGHT ON DESKTOP)
      =================================================================== */}
      <div
        onClick={() => {
          if (focused !== 'turntable') {
            soundFX.tick(520);
            setFocused('turntable');
          }
        }}
        className={`transition-all duration-400 ease-out rounded-[24px] bg-[#1E1E22] text-[#F4F4F0] border border-white/10 shadow-[0_24px_60px_rgba(0,0,0,0.36)] ${
          focused === 'turntable'
            ? 'fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[calc(100vw-2rem)] max-w-[440px] p-5 sm:p-6 rotate-0 scale-100 z-[68] cursor-default'
            : 'relative w-full p-5 min-[769px]:fixed min-[769px]:bottom-6 min-[769px]:right-5 lg:right-10 min-[769px]:w-[245px] lg:w-[265px] min-[769px]:p-4 min-[769px]:rotate-[5deg] min-[769px]:hover:rotate-[1deg] min-[769px]:hover:scale-[1.03] z-[25] cursor-pointer'
        }`}
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2 font-mono-tech text-[10px] uppercase text-neutral-400">
            <Disc3
              size={13}
              className={isSpinning ? 'text-amber-400 animate-spin' : 'text-neutral-500'}
            />
            <span>STUDIO DECK · {rpm} RPM</span>
          </div>
          {focused === 'turntable' && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                soundFX.tick(700);
                setRpm((r) => (r === 33 ? 45 : 33));
              }}
              className="px-2 py-0.5 rounded-full bg-white/10 font-mono-tech text-[9.5px] text-neutral-200 hover:bg-white/20 cursor-pointer"
            >
              {rpm === 33 ? '33⅓' : '45'} RPM
            </button>
          )}
        </div>

        {/* Platter + Grooved Spinning Vinyl + Tonearm */}
        <div className="relative flex items-center justify-center py-2">
          <div
            className={`relative rounded-full bg-[#0D0D0D] border-4 border-[#2A2A2A] shadow-inner flex items-center justify-center ${
              focused === 'turntable' ? 'w-44 h-44 sm:w-48 sm:h-48' : 'w-28 h-28'
            } ${
              isSpinning
                ? rpm === 45
                  ? 'animate-vinyl-spin-fast'
                  : 'animate-vinyl-spin'
                : ''
            }`}
          >
            {/* Vinyl grooves */}
            <div className="absolute inset-2 rounded-full border border-white/10" />
            <div className="absolute inset-5 rounded-full border border-white/8" />
            <div className="absolute inset-8 rounded-full border border-white/10" />
            {/* Vinyl sheen highlight */}
            <div
              className="absolute inset-0 rounded-full opacity-20"
              style={{
                background:
                  'conic-gradient(from 20deg, transparent 0deg, white 35deg, transparent 70deg, transparent 180deg, white 215deg, transparent 250deg)',
              }}
            />
            {/* Center Record Label */}
            <div
              className={`relative rounded-full flex flex-col items-center justify-center text-white font-mono-tech shadow-md ${
                focused === 'turntable' ? 'w-16 h-16 text-[8px]' : 'w-10 h-10 text-[6px]'
              }`}
              style={{ backgroundColor: currentTrack.labelColor }}
            >
              <span className="opacity-80">SIDE A</span>
              <div className="w-2 h-2 rounded-full bg-[#121212] my-0.5" />
              <span className="opacity-80">{rpm}</span>
            </div>
          </div>

          {/* Tonearm */}
          <div
            className="pointer-events-none absolute top-2 right-5 origin-top-right transition-transform duration-500"
            style={{
              transform: isSpinning ? 'rotate(22deg)' : 'rotate(2deg)',
            }}
          >
            <div className="w-3.5 h-3.5 rounded-full bg-neutral-400 border-2 border-neutral-700" />
            <div
              className={`w-[2.5px] bg-neutral-400 ml-[6px] rounded-full ${
                focused === 'turntable' ? 'h-28' : 'h-16'
              }`}
            />
          </div>
        </div>

        {/* Track Metadata & Controls */}
        <div className="mt-2 pt-2.5 border-t border-white/10 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-[12.5px] font-medium text-white truncate">
              {currentTrack.title}
            </div>
            <div className="font-mono-tech text-[9.5px] text-neutral-400 truncate">
              {currentTrack.artist}
            </div>
          </div>

          {focused === 'turntable' && (
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  soundFX.tick(600);
                  setIsSpinning((s) => !s);
                }}
                className="w-8 h-8 rounded-full bg-[#F3F3F0] text-[#141414] flex items-center justify-center hover:scale-105 transition cursor-pointer"
                title={isSpinning ? 'Lift tonearm' : 'Drop tonearm'}
              >
                {isSpinning ? <Pause size={13} /> : <Play size={13} />}
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  soundFX.tick(680);
                  setTrackIndex((i) => (i + 1) % VINYL_TRACKS.length);
                  setRpm(VINYL_TRACKS[(trackIndex + 1) % VINYL_TRACKS.length].rpm);
                }}
                className="w-8 h-8 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20 transition cursor-pointer"
                title="Swap record"
              >
                <SkipForward size={13} />
              </button>
            </div>
          )}
        </div>
      </div>
      </div>

      {/* ===================================================================
          DIMMED BACKDROP + CENTERED × CLOSE BUTTON WHEN AN ARTIFACT IS FOCUSED
      =================================================================== */}
      {focused && !sheet && (
        <>
          <div
            className="fixed inset-0 z-[62] transition-opacity duration-300"
            style={{ backgroundColor: 'var(--backdrop-dim)' }}
            onClick={() => setFocused(null)}
          />
          <button
            type="button"
            onClick={() => {
              soundFX.tick(500);
              setFocused(null);
            }}
            aria-label="Close inspected artifact"
            className="fixed bottom-10 left-1/2 -translate-x-1/2 z-[70] w-11 h-11 rounded-full bg-[var(--surface-elevated)] text-[var(--ink-primary)] border border-[var(--border-hairline)] shadow-[0_10px_30px_rgba(0,0,0,0.25)] flex items-center justify-center hover:scale-110 active:scale-95 transition cursor-pointer"
          >
            <X size={17} />
          </button>
        </>
      )}

      {/* ===================================================================
          ARCHIVAL DOCUMENT MODALS FROM POSTCARD:
          1. THE LETTER : (About me)
          2. ON FILE : (Awards)
          3. THE RECORD : (Where I've worked.)
      =================================================================== */}
      {sheet && (
        <div
          className="fixed inset-0 z-[78] flex items-center justify-center p-4 sm:p-6"
          style={{ backgroundColor: 'var(--backdrop-dim)' }}
          onClick={() => setSheet(null)}
        >
          <div
            className="relative w-full max-w-[650px] max-h-[82vh] overflow-y-auto overflow-x-hidden rounded-[24px] bg-[#FAF9F5] text-[#151515] border border-black/10 shadow-[0_30px_90px_rgba(0,0,0,0.32)] [:is(.dark,.dark-theme)_&]:bg-[#18181B] [:is(.dark,.dark-theme)_&]:text-[#F3F3F0] [:is(.dark,.dark-theme)_&]:border-white/10 [:is(.dark,.dark-theme)_&]:shadow-[0_30px_90px_rgba(0,0,0,0.7)] p-6 sm:p-10"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top-right × Close Button */}
            <button
              type="button"
              onClick={() => {
                soundFX.tick(500);
                setSheet(null);
              }}
              className="sticky top-0 float-right w-9 h-9 rounded-full bg-neutral-200/80 hover:bg-neutral-300/80 text-neutral-800 [:is(.dark,.dark-theme)_&]:bg-white/10 [:is(.dark,.dark-theme)_&]:hover:bg-white/18 [:is(.dark,.dark-theme)_&]:text-neutral-200 flex items-center justify-center transition cursor-pointer"
              aria-label="Close document"
            >
              <X size={16} />
            </button>

            {/* 1. THE LETTER : */}
            {sheet === 'letter' && (
              <div>
                <div className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-neutral-500 [:is(.dark,.dark-theme)_&]:text-neutral-400 mb-2">
                  THE LETTER :
                </div>
                <h2 className="text-[28px] sm:text-[38px] font-semibold tracking-tight text-neutral-900 [:is(.dark,.dark-theme)_&]:text-[#F5F5F2] mb-6">
                  Making software you can almost feel.
                </h2>
                <div className="space-y-4 text-[15px] leading-[1.7] text-neutral-700 [:is(.dark,.dark-theme)_&]:text-neutral-300">
                  <p>Hey — I’m Carter Ogunsola, a design engineer and creative technologist splitting time between New York and wherever interesting teams are building.</p>
                  <p>
                    I grew up taking apart handheld consoles, tape decks, and paper zines. Somewhere along the way, web software got extraordinarily capable yet strangely weightless. My work sits right at the seam between industrial design intuition and low-level browser rendering — GLSL shaders, spring physics, WebGL hardware twins, and interfaces that reward curiosity.
                  </p>
                  <p>
                    Whether I’m partnering with an early-stage founder on their flagship launch or prototyping strange new UI controls in the Lab, the goal never changes: leave behind something unmistakably human.
                  </p>
                </div>

                <div className="mt-8 pt-6 border-t border-neutral-200 [:is(.dark,.dark-theme)_&]:border-white/10 flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <div className="font-handwriting text-[34px] text-neutral-900 [:is(.dark,.dark-theme)_&]:text-[#F5F5F2] leading-none">
                      Carter Ogunsola
                    </div>
                    <div className="font-mono-tech text-[10px] uppercase text-neutral-400 [:is(.dark,.dark-theme)_&]:text-neutral-500 mt-1">
                      FILED IN NEW YORK · 2026
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setSheet('work')}
                      className="px-3.5 py-1.5 rounded-full bg-neutral-200/80 hover:bg-neutral-300/80 text-neutral-700 [:is(.dark,.dark-theme)_&]:bg-white/10 [:is(.dark,.dark-theme)_&]:hover:bg-white/18 [:is(.dark,.dark-theme)_&]:text-neutral-200 font-mono-tech text-[10px] uppercase cursor-pointer"
                    >
                      THE RECORD →
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* 2. ON FILE : (Awards) */}
            {sheet === 'awards' && (
              <div>
                <div className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-neutral-500 [:is(.dark,.dark-theme)_&]:text-neutral-400 mb-2">
                  ON FILE :
                </div>
                <h2 className="text-[28px] sm:text-[38px] font-semibold tracking-tight text-neutral-900 [:is(.dark,.dark-theme)_&]:text-[#F5F5F2] mb-6">
                  Selected honors & index.
                </h2>

                <div className="divide-y divide-neutral-200 border-t border-b border-neutral-200 [:is(.dark,.dark-theme)_&]:divide-white/10 [:is(.dark,.dark-theme)_&]:border-white/10">
                  {AWARDS_ON_FILE.map((item) => (
                    <div
                      key={item.id}
                      className="group py-3.5 px-2 sm:px-3 -mx-2 sm:-mx-3 rounded-xl hover:bg-neutral-200/60 [:is(.dark,.dark-theme)_&]:hover:bg-white/6 transition-colors duration-150 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                          <span className="font-mono-tech text-[11px] text-neutral-400 [:is(.dark,.dark-theme)_&]:text-neutral-500">
                            {item.year}
                          </span>
                          <span className="font-semibold text-[14.5px] text-neutral-900 [:is(.dark,.dark-theme)_&]:text-[#F5F5F2]">
                            {item.organization}
                          </span>
                          <span className="text-neutral-400 [:is(.dark,.dark-theme)_&]:text-neutral-600">·</span>
                          <span className="text-[13.5px] text-neutral-600 [:is(.dark,.dark-theme)_&]:text-neutral-300">
                            {item.recognition}
                          </span>
                        </div>
                        <div className="text-[12.5px] text-neutral-500 [:is(.dark,.dark-theme)_&]:text-neutral-400 sm:pl-11 mt-0.5">
                          Project: {item.project}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 sm:pl-0">
                        {item.tags.map((t) => (
                          <span
                            key={t}
                            className="font-mono-tech text-[9.5px] uppercase px-2.5 py-0.5 rounded-full bg-neutral-200/80 group-hover:bg-neutral-900 group-hover:text-white text-neutral-600 [:is(.dark,.dark-theme)_&]:bg-white/8 [:is(.dark,.dark-theme)_&]:text-neutral-300 [:is(.dark,.dark-theme)_&]:group-hover:bg-[#F3F3F0] [:is(.dark,.dark-theme)_&]:group-hover:text-[#141414] transition-colors duration-150"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 3. THE RECORD : (Work History) */}
            {sheet === 'work' && (
              <div>
                <div className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-neutral-500 [:is(.dark,.dark-theme)_&]:text-neutral-400 mb-2">
                  THE RECORD :
                </div>
                <h2 className="text-[28px] sm:text-[40px] font-semibold tracking-tight text-neutral-900 [:is(.dark,.dark-theme)_&]:text-[#F5F5F2] mb-6">
                  Where I&apos;ve worked.
                </h2>

                <div className="divide-y divide-neutral-200 border-t border-b border-neutral-200 [:is(.dark,.dark-theme)_&]:divide-white/10 [:is(.dark,.dark-theme)_&]:border-white/10">
                  {WORK_THE_RECORD.map((wk) => (
                    <div
                      key={wk.id}
                      className="group py-5 px-2.5 sm:px-3.5 -mx-2.5 sm:-mx-3.5 rounded-2xl hover:bg-neutral-200/60 [:is(.dark,.dark-theme)_&]:hover:bg-white/6 transition-colors duration-150"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1.5">
                        <div>
                          <span className="text-[16px] font-semibold text-neutral-900 [:is(.dark,.dark-theme)_&]:text-[#F5F5F2]">
                            {wk.company}
                          </span>
                          <span className="mx-2 text-neutral-300 [:is(.dark,.dark-theme)_&]:text-neutral-600">/</span>
                          <span className="text-[14px] font-medium text-neutral-700 [:is(.dark,.dark-theme)_&]:text-neutral-300">
                            {wk.role}
                          </span>
                        </div>
                        <span className="font-mono-tech text-[10.5px] uppercase text-neutral-500 [:is(.dark,.dark-theme)_&]:text-neutral-400">
                          {wk.period}
                        </span>
                      </div>

                      <p className="text-[13.5px] leading-[1.6] text-neutral-600 [:is(.dark,.dark-theme)_&]:text-neutral-300 mb-3">
                        {wk.summary}
                      </p>

                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono-tech text-[10px] uppercase text-neutral-400 [:is(.dark,.dark-theme)_&]:text-neutral-500">
                          {wk.location}
                        </span>
                        <div className="flex flex-wrap items-center gap-1.5">
                          {wk.tags.map((tag) => (
                            <span
                              key={tag}
                              className="font-mono-tech text-[9.5px] uppercase px-2.5 py-0.5 rounded-full bg-neutral-200/80 group-hover:bg-neutral-900 group-hover:text-white text-neutral-600 [:is(.dark,.dark-theme)_&]:bg-white/8 [:is(.dark,.dark-theme)_&]:text-neutral-300 [:is(.dark,.dark-theme)_&]:group-hover:bg-[#F3F3F0] [:is(.dark,.dark-theme)_&]:group-hover:text-[#141414] transition-colors duration-150"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
