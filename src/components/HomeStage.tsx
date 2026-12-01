import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from 'lucide-react';
import { PROJECTS } from '../data/siteData';
import { ProjectItem } from '../types';
import { ReactiveTitle } from './AmbientCanvas';
import { soundFX } from '../utils/sound';

function wrapDelta(diff: number, total: number): number {
  let d = diff % total;
  if (d > total / 2) d -= total;
  if (d < -total / 2) d += total;
  return d;
}

const ProjectLogoMark: React.FC<{ type: ProjectItem['logoType']; accent: string }> = ({
  type,
  accent,
}) => {
  switch (type) {
    case 'clay':
      return (
        <svg viewBox="0 0 40 40" className="w-9 h-9">
          <circle cx="15" cy="20" r="9" fill={accent} />
          <path d="M21 11 A9 9 0 1 1 21 29 Z" fill="currentColor" />
        </svg>
      );
    case 'vana':
      return (
        <svg viewBox="0 0 40 40" className="w-9 h-9" fill="none">
          <path
            d="M9 12L20 30L31 12"
            stroke="currentColor"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="20" cy="13" r="3.5" fill={accent} />
        </svg>
      );
    case 'linear':
      return (
        <svg viewBox="0 0 40 40" className="w-9 h-9">
          <circle cx="20" cy="20" r="12" fill="none" stroke="currentColor" strokeWidth="2.6" />
          <line x1="11" y1="26" x2="26" y2="11" stroke={accent} strokeWidth="2.8" />
          <line x1="15" y1="29" x2="29" y2="15" stroke="currentColor" strokeWidth="2.2" />
        </svg>
      );
    case 'raycast':
      return (
        <svg viewBox="0 0 40 40" className="w-9 h-9">
          <rect
            x="12"
            y="12"
            width="16"
            height="16"
            rx="3"
            transform="rotate(45 20 20)"
            fill={accent}
          />
          <circle cx="20" cy="20" r="3.5" fill="#fff" />
        </svg>
      );
    case 'daylight':
      return (
        <svg viewBox="0 0 40 40" className="w-9 h-9">
          <circle cx="20" cy="20" r="8" fill={accent} />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <line
              key={deg}
              x1="20"
              y1="6"
              x2="20"
              y2="9.5"
              stroke="currentColor"
              strokeWidth="2.3"
              strokeLinecap="round"
              transform={`rotate(${deg} 20 20)`}
            />
          ))}
        </svg>
      );
    case 'vercel':
      return (
        <svg viewBox="0 0 40 40" className="w-8 h-8">
          <polygon points="20,8 33,30 7,30" fill="currentColor" />
        </svg>
      );
    case 'cosmos':
      return (
        <svg viewBox="0 0 40 40" className="w-9 h-9" fill="none">
          <ellipse
            cx="20"
            cy="20"
            rx="13"
            ry="6"
            transform="rotate(-30 20 20)"
            stroke="currentColor"
            strokeWidth="2.3"
          />
          <ellipse
            cx="20"
            cy="20"
            rx="13"
            ry="6"
            transform="rotate(30 20 20)"
            stroke={accent}
            strokeWidth="2.3"
          />
          <circle cx="20" cy="20" r="2.8" fill="currentColor" />
        </svg>
      );
    case 'chronicle':
      return (
        <svg viewBox="0 0 40 40" className="w-9 h-9">
          <rect x="9" y="10" width="14" height="20" rx="3" fill="currentColor" />
          <rect x="17" y="10" width="14" height="20" rx="3" fill={accent} opacity="0.88" />
        </svg>
      );
    case 'fey':
      return (
        <svg viewBox="0 0 40 40" className="w-9 h-9" fill="none">
          <path
            d="M9 26L16 18L22 22L31 12"
            stroke={accent}
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="31" cy="12" r="3" fill="currentColor" />
        </svg>
      );
    case 'nothing':
      return (
        <svg viewBox="0 0 40 40" className="w-9 h-9">
          {[12, 20, 28].map((x) =>
            [12, 20, 28].map((y) => (
              <circle
                key={`${x}-${y}`}
                cx={x}
                cy={y}
                r="2.3"
                fill={x === 28 && y === 12 ? accent : 'currentColor'}
              />
            ))
          )}
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 40 40" className="w-9 h-9" fill="none">
          <rect
            x="9"
            y="9"
            width="22"
            height="22"
            rx="6"
            stroke="currentColor"
            strokeWidth="2.5"
          />
          <circle cx="20" cy="20" r="5" fill={accent} />
        </svg>
      );
  }
};

const ProjectArtworkCard: React.FC<{ project: ProjectItem; active: boolean }> = ({
  project,
  active,
}) => {
  return (
    <div
      className="relative w-full h-full rounded-[22px] overflow-hidden border border-black/10 dark:border-white/15 shadow-[0_18px_42px_rgba(0,0,0,0.14)] select-none"
      style={{
        background: project.cardDark
          ? `radial-gradient(120% 110% at 85% 15%, ${project.accent}44 0%, #161618 62%, #0F0F10 100%)`
          : `radial-gradient(120% 110% at 85% 15%, ${project.secondaryAccent}88 0%, #F7F6F2 65%, #EAE8E1 100%)`,
        color: project.cardDark ? '#F5F5F3' : '#161616',
      }}
    >
      {/* Subtle top HUD bar inside preview card */}
      <div className="absolute top-3 left-3.5 right-3.5 flex items-center justify-between text-[9.5px] font-mono-tech uppercase opacity-70 z-10">
        <span>{project.indexLabel}</span>
        <span className="px-1.5 py-0.5 rounded bg-black/10 dark:bg-white/10">
          {project.year}
        </span>
      </div>

      {/* Generative / UI Layout per previewStyle */}
      {project.previewStyle === 'mesh' && (
        <div className="absolute inset-0 flex items-center justify-center p-5 pt-8">
          <div
            className="w-32 h-32 rounded-full blur-xl opacity-75 transition-transform duration-700"
            style={{
              background: `conic-gradient(from 45deg, ${project.accent}, ${project.secondaryAccent}, ${project.accent})`,
              transform: active ? 'scale(1.12) rotate(25deg)' : 'scale(0.92)',
            }}
          />
          <div className="absolute inset-x-4 bottom-3.5 p-3 rounded-xl backdrop-blur-md bg-black/25 text-white border border-white/15 flex items-center justify-between">
            <div>
              <div className="text-[12px] font-semibold leading-tight">{project.title}</div>
              <div className="text-[9.5px] font-mono-tech opacity-75">{project.client}</div>
            </div>
            <div
              className="w-6 h-6 rounded-full flex items-center justify-center"
              style={{ backgroundColor: project.accent }}
            >
              <ArrowUpRight size={12} />
            </div>
          </div>
        </div>
      )}

      {project.previewStyle === 'orbital' && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-36 h-36 rounded-full border border-current/15 flex items-center justify-center">
            <div className="w-24 h-24 rounded-full border border-dashed border-current/30 flex items-center justify-center">
              <div
                className="w-10 h-10 rounded-full shadow-lg"
                style={{ backgroundColor: project.accent }}
              />
            </div>
          </div>
          <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between text-[11px] font-medium">
            <span>{project.title}</span>
            <span className="font-mono-tech text-[9px] opacity-65">{project.tags[0]}</span>
          </div>
        </div>
      )}

      {project.previewStyle === 'grid-ui' && (
        <div className="absolute inset-0 pt-9 px-4 pb-3.5 flex flex-col justify-between">
          <div className="grid grid-cols-3 gap-2 flex-1">
            <div className="col-span-2 rounded-xl bg-current/8 border border-current/10 p-2.5 flex flex-col justify-between">
              <div
                className="w-6 h-1.5 rounded-full"
                style={{ backgroundColor: project.accent }}
              />
              <div className="text-[13px] font-semibold tracking-tight">{project.title}</div>
            </div>
            <div className="rounded-xl bg-current/5 border border-current/10 p-2 flex flex-col justify-end">
              <span className="font-mono-tech text-[9px] opacity-65">60FPS</span>
            </div>
          </div>
          <div className="mt-2 flex items-center justify-between text-[10px] font-mono-tech opacity-75">
            <span>{project.role}</span>
            <span>→</span>
          </div>
        </div>
      )}

      {project.previewStyle === 'terminal' && (
        <div className="absolute inset-0 pt-9 px-4 pb-3.5 flex flex-col">
          <div className="flex-1 rounded-xl bg-black/55 border border-white/10 p-3 font-mono-tech text-[9.5px] text-emerald-300 flex flex-col justify-between">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-rose-400" />
              <span className="w-2 h-2 rounded-full bg-amber-400" />
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span className="ml-1 text-white/60">{project.title.toLowerCase()}.sh</span>
            </div>
            <div className="space-y-1 text-white/85">
              <div>&gt; init shader_pipeline</div>
              <div style={{ color: project.secondaryAccent }}>&gt; {project.metrics}</div>
            </div>
          </div>
        </div>
      )}

      {project.previewStyle === 'editorial' && (
        <div className="absolute inset-0 pt-9 px-4 pb-3.5 flex flex-col justify-between">
          <div className="border-t border-b border-current/15 py-2.5">
            <div className="text-[18px] font-semibold tracking-tight leading-none">
              {project.title}
            </div>
            <div className="mt-1.5 text-[10px] opacity-70 line-clamp-2">{project.summary}</div>
          </div>
          <div className="flex items-center justify-between font-mono-tech text-[9px] uppercase opacity-70">
            <span>ARCHIVE EDITION</span>
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: project.accent }}
            />
          </div>
        </div>
      )}

      {project.previewStyle === 'hardware' && (
        <div className="absolute inset-0 pt-9 px-4 pb-3.5 flex items-center justify-between gap-3">
          <div className="flex-1 h-full rounded-xl bg-current/8 border border-current/12 p-3 flex flex-col justify-between">
            <div className="flex items-center gap-1.5">
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: project.accent }}
              />
              <span className="font-mono-tech text-[9px] opacity-70">UNIT 01</span>
            </div>
            <div className="text-[13px] font-semibold">{project.title}</div>
          </div>
          <div className="w-16 h-16 rounded-full border-4 border-current/20 flex items-center justify-center">
            <div
              className="w-6 h-6 rounded-full"
              style={{ backgroundColor: project.accent }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export const HomeStage: React.FC = () => {
  const total = PROJECTS.length; // 17
  const targetPosRef = useRef(0);
  const currentPosRef = useRef(0);
  const [renderPos, setRenderPos] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const lastSoundIndexRef = useRef(0);

  // Drag / touch tracking
  const dragStartY = useRef<number | null>(null);
  const dragStartTarget = useRef(0);

  // Smooth spring/momentum animation loop
  useEffect(() => {
    let raf = 0;
    const animate = () => {
      const diff = targetPosRef.current - currentPosRef.current;
      if (Math.abs(diff) > 0.0005) {
        currentPosRef.current += diff * 0.11;
        setRenderPos(currentPosRef.current);

        const normIdx =
          ((Math.round(currentPosRef.current) % total) + total) % total;
        if (normIdx !== lastSoundIndexRef.current) {
          lastSoundIndexRef.current = normIdx;
          setActiveIndex(normIdx);
          soundFX.tick(580, 0.018, 0.016);
        }
      } else {
        // Gently snap target toward nearest integer when idle
        const snapDiff = Math.round(targetPosRef.current) - targetPosRef.current;
        if (Math.abs(snapDiff) > 0.001 && dragStartY.current === null) {
          targetPosRef.current += snapDiff * 0.08;
        }
      }
      raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(raf);
  }, [total]);

  const stepBy = useCallback((delta: number) => {
    targetPosRef.current = Math.round(targetPosRef.current + delta);
  }, []);

  // Wheel & Arrow keys
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (selectedProject) return;
      e.preventDefault();
      const delta = e.deltaY * 0.0042;
      targetPosRef.current += Math.max(-1.35, Math.min(1.35, delta));
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (selectedProject) {
        if (e.key === 'Escape') setSelectedProject(null);
        return;
      }
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        e.preventDefault();
        stepBy(1);
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        e.preventDefault();
        stepBy(-1);
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [selectedProject, stepBy]);

  const activeProject = PROJECTS[activeIndex] || PROJECTS[0];

  return (
    <section
      className="relative w-full h-full overflow-hidden select-none flex items-center justify-center"
      onPointerDown={(e) => {
        if (selectedProject) return;
        dragStartY.current = e.clientY;
        dragStartTarget.current = targetPosRef.current;
      }}
      onPointerMove={(e) => {
        if (dragStartY.current === null || selectedProject) return;
        const dy = dragStartY.current - e.clientY;
        targetPosRef.current = dragStartTarget.current + dy / 135;
      }}
      onPointerUp={() => {
        dragStartY.current = null;
        targetPosRef.current = Math.round(targetPosRef.current);
      }}
    >
      {/* Subtle architectural center crosshair */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-30">
        <div className="w-[460px] h-[460px] rounded-full border border-dashed border-[var(--border-hairline)]" />
      </div>

      {/* LEFT ARC: Large Rounded Project Preview Cards */}
      <div className="hidden md:block absolute left-0 top-1/2 -translate-y-1/2 w-[340px] lg:w-[420px] h-full pointer-events-none">
        {PROJECTS.map((proj, idx) => {
          const rel = wrapDelta(idx - renderPos, total);
          if (Math.abs(rel) > 3.3) return null;

          // Curved left arc geometry: x bows inward at rel=0, curves left as |rel| grows
          const y = rel * 192;
          const x = 36 + (1 - Math.min(1, Math.pow(Math.abs(rel) / 2.6, 1.55))) * 56;
          const rot = rel * -6.5;
          const scale = Math.max(0.72, 1 - Math.abs(rel) * 0.095);
          const opacity = Math.max(0, 1 - Math.max(0, Math.abs(rel) - 1.6) * 0.65);
          const isCenter = Math.abs(rel) < 0.45;

          return (
            <div
              key={proj.id}
              onClick={() => {
                soundFX.tick(640);
                if (isCenter) {
                  setSelectedProject(proj);
                } else {
                  targetPosRef.current += rel;
                }
              }}
              className="pointer-events-auto absolute top-1/2 left-0 w-[225px] lg:w-[285px] xl:w-[315px] h-[156px] lg:h-[192px] xl:h-[208px] -mt-[78px] lg:-mt-[96px] xl:-mt-[104px] cursor-pointer will-change-transform transition-shadow"
              style={{
                transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(3)})`,
                opacity,
                zIndex: Math.round(20 - Math.abs(rel) * 4),
              }}
            >
              <ProjectArtworkCard project={proj} active={isCenter} />
            </div>
          );
        })}
      </div>

      {/* RIGHT ARC: Rotated Square Brand Logo Cards (rotating along opposite vertical arc!) */}
      <div className="hidden md:block absolute right-0 top-1/2 -translate-y-1/2 w-[240px] lg:w-[280px] h-full pointer-events-none">
        {PROJECTS.map((proj, idx) => {
          // Opposite vertical direction (-rel) so left and right arcs counter-rotate in sync!
          const rel = wrapDelta(idx - renderPos, total);
          if (Math.abs(rel) > 3.6) return null;

          const y = -rel * 136;
          const x = -44 - (1 - Math.min(1, Math.pow(Math.abs(rel) / 2.8, 1.5))) * 54;
          const rot = 8 + rel * 11;
          const scale = Math.max(0.68, 1 - Math.abs(rel) * 0.1);
          const opacity = Math.max(0, 1 - Math.max(0, Math.abs(rel) - 2.0) * 0.6);
          const isCenter = Math.abs(rel) < 0.45;

          return (
            <button
              key={proj.id}
              type="button"
              onClick={() => {
                soundFX.tick(680);
                targetPosRef.current += rel;
              }}
              title={proj.title}
              className={`pointer-events-auto absolute top-1/2 right-0 w-[78px] lg:w-[92px] h-[78px] lg:h-[92px] -mt-[39px] lg:-mt-[46px] rounded-[20px] lg:rounded-[22px] flex items-center justify-center border shadow-[0_12px_30px_rgba(0,0,0,0.10)] cursor-pointer will-change-transform transition-colors ${
                proj.cardDark
                  ? 'bg-[#1B1B1D] text-white border-white/12'
                  : 'bg-[var(--surface-elevated)] text-[var(--ink-primary)] border-[var(--border-hairline)]'
              } ${isCenter ? 'ring-2 ring-[var(--ink-primary)]/25' : ''}`}
              style={{
                transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(3)})`,
                opacity,
                zIndex: Math.round(20 - Math.abs(rel) * 4),
              }}
            >
              <ProjectLogoMark type={proj.logoType} accent={proj.accent} />
            </button>
          );
        })}
      </div>

      {/* CENTER STAGE: Project Index, Reactive Display Title, Metadata Pills, & View Project CTA */}
      <div className="relative z-20 max-w-[440px] px-6 flex flex-col items-center text-center">
        {/* Compact mobile preview card above title on narrow screens */}
        <div
          onClick={() => setSelectedProject(activeProject)}
          className="md:hidden w-[260px] h-[165px] mb-6 cursor-pointer"
        >
          <ProjectArtworkCard project={activeProject} active />
        </div>

        {/* Centered Index (N°01 / 17) */}
        <div className="font-mono-tech text-[11.5px] uppercase tracking-[0.16em] text-[var(--ink-secondary)] mb-3">
          {activeProject.indexLabel}
        </div>

        {/* Centered Display Title with hover character perturbation */}
        <ReactiveTitle
          text={activeProject.title}
          className="text-[42px] sm:text-[56px] font-semibold tracking-[-0.035em] leading-[1.04] text-[var(--ink-primary)]"
        />

        {/* Metadata Pills */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5">
          <span className="font-mono-tech text-[10px] uppercase px-2.5 py-1 rounded-full bg-[var(--surface-elevated)] border border-[var(--border-hairline)] text-[var(--ink-secondary)]">
            {activeProject.year}
          </span>
          {activeProject.tags.map((tag) => (
            <span
              key={tag}
              className="font-mono-tech text-[10px] uppercase px-2.5 py-1 rounded-full bg-[var(--surface-elevated)] border border-[var(--border-hairline)] text-[var(--ink-secondary)]"
            >
              {tag}
            </span>
          ))}
          {activeProject.isNew && (
            <span className="font-mono-tech text-[10px] uppercase px-2.5 py-1 rounded-full bg-[var(--ink-primary)] text-[var(--surface-elevated)] font-medium">
              NEW
            </span>
          )}
        </div>

        {/* Primary CTA: View project */}
        <div className="mt-7 flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => stepBy(-1)}
            aria-label="Previous project"
            className="w-9 h-9 rounded-full bg-[var(--surface-elevated)] border border-[var(--border-hairline)] flex items-center justify-center text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] active:scale-95 transition cursor-pointer"
          >
            <ArrowLeft size={14} />
          </button>

          <button
            type="button"
            onClick={() => {
              soundFX.tick(520);
              setSelectedProject(activeProject);
            }}
            className="group inline-flex items-center gap-2 h-10 px-5 rounded-full bg-[#191919] dark:bg-[#F3F3F0] text-white dark:text-[#141414] text-[13.5px] font-medium shadow-[0_8px_24px_rgba(0,0,0,0.16)] hover:scale-[1.03] active:scale-[0.98] transition-all cursor-pointer"
          >
            <span>View project</span>
            <ArrowUpRight
              size={14}
              className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </button>

          <button
            type="button"
            onClick={() => stepBy(1)}
            aria-label="Next project"
            className="w-9 h-9 rounded-full bg-[var(--surface-elevated)] border border-[var(--border-hairline)] flex items-center justify-center text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] active:scale-95 transition cursor-pointer"
          >
            <ArrowRight size={14} />
          </button>
        </div>

        {/* Subtle bottom scroll cue */}
        <div className="mt-8 font-mono-tech text-[9.5px] uppercase tracking-widest text-[var(--ink-muted)]">
          SCROLL OR ↑↓ TO BROWSE 17 ARCHIVE WORKS
        </div>
      </div>

      {/* INSPECTABLE PROJECT CASE STUDY MODAL */}
      {selectedProject && (
        <div
          className="fixed inset-0 z-[75] flex items-center justify-center p-4 sm:p-6"
          style={{ backgroundColor: 'var(--backdrop-dim)' }}
          onClick={() => setSelectedProject(null)}
        >
          <div
            className="relative w-full max-w-[660px] rounded-[26px] bg-[var(--surface-elevated)] border border-[var(--border-hairline)] shadow-[0_30px_90px_rgba(0,0,0,0.3)] overflow-hidden p-6 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2 font-mono-tech text-[11px] uppercase text-[var(--ink-secondary)]">
                <span>{selectedProject.indexLabel}</span>
                <span>·</span>
                <span>CASE DOSSIER</span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                className="w-8 h-8 rounded-full bg-black/5 dark:bg-white/10 flex items-center justify-center text-[var(--ink-primary)] hover:scale-105 transition cursor-pointer"
              >
                <X size={15} />
              </button>
            </div>

            <div className="h-[220px] sm:h-[250px] mb-6">
              <ProjectArtworkCard project={selectedProject} active />
            </div>

            <div className="flex flex-wrap items-baseline justify-between gap-3 mb-3">
              <h2 className="text-[28px] sm:text-[34px] font-semibold tracking-tight text-[var(--ink-primary)]">
                {selectedProject.title}
              </h2>
              <span className="font-mono-tech text-[11px] uppercase px-3 py-1 rounded-full bg-black/5 dark:bg-white/10 text-[var(--ink-secondary)]">
                {selectedProject.metrics}
              </span>
            </div>

            <p className="text-[14.5px] leading-[1.65] text-[var(--ink-secondary)] mb-6">
              {selectedProject.summary}
            </p>

            <div className="grid grid-cols-3 gap-3 py-4 border-t border-b border-[var(--border-hairline)] mb-6">
              <div>
                <div className="font-mono-tech text-[9.5px] uppercase text-[var(--ink-muted)]">
                  CLIENT
                </div>
                <div className="text-[13px] font-medium text-[var(--ink-primary)] mt-0.5">
                  {selectedProject.client}
                </div>
              </div>
              <div>
                <div className="font-mono-tech text-[9.5px] uppercase text-[var(--ink-muted)]">
                  ROLE
                </div>
                <div className="text-[13px] font-medium text-[var(--ink-primary)] mt-0.5">
                  {selectedProject.role}
                </div>
              </div>
              <div>
                <div className="font-mono-tech text-[9.5px] uppercase text-[var(--ink-muted)]">
                  YEAR
                </div>
                <div className="text-[13px] font-medium text-[var(--ink-primary)] mt-0.5">
                  {selectedProject.year}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  const prevIdx = (selectedProject.id - 2 + total) % total;
                  setSelectedProject(PROJECTS[prevIdx]);
                  targetPosRef.current = prevIdx;
                }}
                className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] uppercase text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
              >
                <ArrowLeft size={13} /> Prev Work
              </button>
              <button
                type="button"
                onClick={() => {
                  const nextIdx = selectedProject.id % total;
                  setSelectedProject(PROJECTS[nextIdx]);
                  targetPosRef.current = nextIdx;
                }}
                className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] uppercase text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
              >
                Next Work <ArrowRight size={13} />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
