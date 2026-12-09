import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from './icons/StudioIcons';
import { PROJECTS } from '../data/siteData';
import { ProjectItem } from '../types';
import { useResolvedTheme } from '../context/ThemeContext';
import { ReactiveTitle } from './AmbientCanvas';
import { soundFX } from '../utils/sound';

export interface HomeStageProps {
  initialProjectSlug?: string | null;
  onProjectSlugChange?: (slug: string | null) => void;
}

export function slugifyProjectTitle(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export function getProjectSlug(p: ProjectItem): string {
  return p.slug || slugifyProjectTitle(p.title) || p.logoType;
}

function findProjectBySlug(slug: string | null | undefined): ProjectItem | null {
  if (!slug) return null;
  const normalized = slug.trim().toLowerCase();
  if (!normalized) return null;
  return (
    PROJECTS.find(
      (p) =>
        p.slug.toLowerCase() === normalized ||
        p.logoType.toLowerCase() === normalized ||
        slugifyProjectTitle(p.title) === normalized
    ) ?? null
  );
}

function wrapDelta(diff: number, total: number): number {
  let d = diff % total;
  if (d > total / 2) d -= total;
  if (d < -total / 2) d += total;
  return d;
}

function useStageSize(ref: React.RefObject<HTMLElement | null>) {
  const [size, setSize] = useState({ width: window.innerWidth, height: window.innerHeight });

  useEffect(() => {
    const stage = ref.current;
    if (!stage) return;
    const update = () => setSize({ width: stage.clientWidth, height: stage.clientHeight });
    const observer = new ResizeObserver(update);
    observer.observe(stage);
    update();
    return () => observer.disconnect();
  }, [ref]);

  return size;
}

/* Custom Geometric Project Marks for Matte Coasters */
const ProjectLogoMark: React.FC<{
  type: ProjectItem['logoType'];
  accent: string;
  secondaryAccent?: string;
  onDarkSurface?: boolean;
}> = ({ type, accent, secondaryAccent, onDarkSurface = false }) => {
  const isVeryDarkAccent =
    accent.toLowerCase() === '#171717' ||
    accent.toLowerCase() === '#1e293b' ||
    accent.toLowerCase() === '#18181b';
  const markAccent = onDarkSurface && isVeryDarkAccent && secondaryAccent ? secondaryAccent : accent;

  switch (type) {
    case 'hackstack':
      return (
        <svg viewBox="0 0 40 40" className="w-11 h-11 lg:w-12 lg:h-12" fill="none">
          <path d="M9 14L20 8L31 14L20 20L9 14Z" fill={markAccent} />
          <path d="M9 21L20 27L31 21" stroke="currentColor" strokeWidth="2.4" strokeLinecap="square" />
          <path d="M9 27.5L20 33.5L31 27.5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="square" opacity="0.55" />
        </svg>
      );
    case 'slate':
      return (
        <svg viewBox="0 0 40 40" className="w-11 h-11 lg:w-12 lg:h-12" fill="none">
          <rect x="7" y="9" width="26" height="22" rx="2.5" stroke="currentColor" strokeWidth="2.3" />
          <path d="M13 17L17.5 20.5L13 24" stroke={markAccent} strokeWidth="2.6" strokeLinecap="square" />
          <line x1="20.5" y1="24" x2="27" y2="24" stroke="currentColor" strokeWidth="2.3" />
        </svg>
      );
    case 'snugg':
      return (
        <svg viewBox="0 0 40 40" className="w-11 h-11 lg:w-12 lg:h-12" fill="none">
          <rect x="9" y="10" width="14" height="20" rx="3" fill="currentColor" />
          <rect x="17" y="10" width="14" height="20" rx="3" fill={markAccent} opacity="0.9" />
        </svg>
      );
    case 'wordcanvas':
      return (
        <svg viewBox="0 0 40 40" className="w-11 h-11 lg:w-12 lg:h-12" fill="none">
          <ellipse cx="20" cy="20" rx="13" ry="6" transform="rotate(-28 20 20)" stroke="currentColor" strokeWidth="2.1" />
          <ellipse cx="20" cy="20" rx="13" ry="6" transform="rotate(28 20 20)" stroke={markAccent} strokeWidth="2.1" />
          <circle cx="20" cy="20" r="3" fill="currentColor" />
        </svg>
      );
    case 'filee':
      return (
        <svg viewBox="0 0 40 40" className="w-11 h-11 lg:w-12 lg:h-12" fill="none">
          <path d="M8 12H17L20 15.5H32V29H8V12Z" stroke="currentColor" strokeWidth="2.3" />
          <line x1="13" y1="22" x2="27" y2="22" stroke={markAccent} strokeWidth="2.6" />
        </svg>
      );
    case 'pygamevault':
      return (
        <svg viewBox="0 0 40 40" className="w-11 h-11 lg:w-12 lg:h-12" fill="none">
          {[12, 20, 28].map((x) =>
            [12, 20, 28].map((y) => (
              <rect
                key={`${x}-${y}`}
                x={x - 2.3}
                y={y - 2.3}
                width="4.6"
                height="4.6"
                rx="0.8"
                fill={
                  (x === 12 && y === 20) || (x === 20 && y === 20) || (x === 20 && y === 12)
                    ? markAccent
                    : 'currentColor'
                }
                opacity={(x === 28 && y === 28) ? 0.3 : 1}
              />
            ))
          )}
        </svg>
      );
    case 'dcwrop':
      return (
        <svg viewBox="0 0 40 40" className="w-11 h-11 lg:w-12 lg:h-12" fill="none">
          <rect x="8" y="9" width="24" height="22" stroke="currentColor" strokeWidth="2.2" />
          <line x1="8" y1="16" x2="32" y2="16" stroke="currentColor" strokeWidth="1.8" />
          <line x1="18" y1="9" x2="18" y2="31" stroke="currentColor" strokeWidth="1.8" />
          <rect x="20.5" y="19" width="9" height="9" fill={markAccent} />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 40 40" className="w-11 h-11 lg:w-12 lg:h-12" fill="none">
          <rect x="9" y="9" width="22" height="22" rx="4" stroke="currentColor" strokeWidth="2.4" />
          <circle cx="20" cy="20" r="5" fill={markAccent} />
        </svg>
      );
  }
};

const BARREL_CLIP_ID = 'hero-card-barrel-clip';
const BARREL_CLIP_PATH_NORM =
  'M 0.062,0.022 Q 0.5,-0.016 0.938,0.022 C 0.974,0.024 1,0.058 1,0.108 L 1,0.892 C 1,0.942 0.974,0.976 0.938,0.978 Q 0.5,1.016 0.062,0.978 C 0.026,0.976 0,0.942 0,0.892 L 0,0.108 C 0,0.058 0.026,0.024 0.062,0.022 Z';
const PROJECT_SCREENSHOTS: Record<string, string> = {
  hackstack: '/projects/hackstack.webp',
  'slate-vision-cli': '/projects/slate-vision-cli.webp',
  snugg: '/projects/snugg.webp',
  'py-game-vault': '/projects/py-game-vault.webp',
};

function ProjectCover({ project }: { project: ProjectItem }) {
  return (
    <img
      className="project-cover"
      src={`/projects/covers/${project.logoType}.jpg`}
      alt=""
      width="900"
      height="520"
      draggable={false}
    />
  );
}

export const HomeStage: React.FC<HomeStageProps> = ({
  initialProjectSlug = null,
  onProjectSlugChange,
}) => {
  const total = PROJECTS.length;
  const isDarkTheme = useResolvedTheme();
  const stageRef = useRef<HTMLElement>(null);
  const viewport = useStageSize(stageRef);
  const isMobile = viewport.width <= 768;

  const initialMatched = findProjectBySlug(initialProjectSlug);
  const initialIndex = initialMatched
    ? PROJECTS.findIndex((p) => p.id === initialMatched.id)
    : 0;

  const targetPosRef = useRef(initialIndex >= 0 ? initialIndex : 0);
  const currentPosRef = useRef(initialIndex >= 0 ? initialIndex : 0);
  const velocityRef = useRef(0);
  const [renderPos, setRenderPos] = useState(initialIndex >= 0 ? initialIndex : 0);
  const [renderVel, setRenderVel] = useState(0);
  const [activeIndex, setActiveIndex] = useState(initialIndex >= 0 ? initialIndex : 0);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(initialMatched);
  const lastSoundIndexRef = useRef(initialIndex >= 0 ? initialIndex : 0);

  const dragStartY = useRef<number | null>(null);
  const dragStartTarget = useRef(0);
  const didDragRef = useRef(false);
  const lastWheelAt = useRef(-Infinity);
  const wheelOrigin = useRef<number | null>(null);

  const openCaseStudy = useCallback(
    (project: ProjectItem) => {
      soundFX.paperThud();
      setSelectedProject(project);
      onProjectSlugChange?.(getProjectSlug(project));
    },
    [onProjectSlugChange]
  );

  const closeCaseStudy = useCallback(() => {
    soundFX.detentClick(720);
    setSelectedProject(null);
    onProjectSlugChange?.(null);
  }, [onProjectSlugChange]);

  useEffect(() => {
    if (!initialProjectSlug) {
      setSelectedProject(null);
      return;
    }
    const matched = findProjectBySlug(initialProjectSlug);
    if (matched) {
      setSelectedProject(matched);
      const idx = PROJECTS.findIndex((p) => p.id === matched.id);
      if (idx >= 0) {
        targetPosRef.current = idx;
        currentPosRef.current = idx;
        lastSoundIndexRef.current = idx;
        setRenderPos(idx);
        setActiveIndex(idx);
      }
    }
  }, [initialProjectSlug]);

  useEffect(() => {
    let raf = 0;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let lastFrame = performance.now();
    const animate = (now: number) => {
      const elapsed = Math.min(64, now - lastFrame);
      lastFrame = now;
      if (dragStartY.current === null && now - lastWheelAt.current > 120) {
        const travel = targetPosRef.current - (wheelOrigin.current ?? targetPosRef.current);
        if (wheelOrigin.current !== null && Math.abs(travel) >= 0.18 && Math.abs(travel) < 0.5) {
          targetPosRef.current = wheelOrigin.current + Math.sign(travel);
        }
        targetPosRef.current = Math.round(targetPosRef.current);
        wheelOrigin.current = null;
      }
      const diff = targetPosRef.current - currentPosRef.current;
      if (diff !== 0) {
        const glide = 1 - Math.exp(-elapsed / (dragStartY.current === null ? 115 : 48));
        const step = reducedMotion.matches || Math.abs(diff) < 0.001 ? diff : diff * glide;
        currentPosRef.current += step;
        setRenderPos(currentPosRef.current);

        const normIdx = ((Math.round(currentPosRef.current) % total) + total) % total;
        if (normIdx !== lastSoundIndexRef.current) {
          lastSoundIndexRef.current = normIdx;
          setActiveIndex(normIdx);
          soundFX.tick(580, 0.016, 0.015);
        }
      }
      const targetVelocity = reducedMotion.matches ? 0 : diff * 0.1;
      if (targetVelocity !== 0 || velocityRef.current !== 0) {
        const blend = 1 - Math.exp(-elapsed / 72);
        velocityRef.current += (targetVelocity - velocityRef.current) * blend;
        if (Math.abs(velocityRef.current) < 0.0003) velocityRef.current = 0;
        setRenderVel(velocityRef.current);
      }
      raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(raf);
  }, [total]);

  const stepBy = useCallback((delta: number) => {
    targetPosRef.current = Math.round(targetPosRef.current + delta);
  }, []);

  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (selectedProject || isMobile || e.ctrlKey || e.defaultPrevented) return;
      if (document.querySelector('[aria-modal="true"]')) return;
      e.preventDefault();
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1;
      const primaryDelta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      const delta = primaryDelta * unit * 0.0036;
      if (wheelOrigin.current === null) wheelOrigin.current = Math.round(targetPosRef.current);
      lastWheelAt.current = performance.now();
      targetPosRef.current += Math.max(-1.2, Math.min(1.2, delta));
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
      if (selectedProject) {
        if (e.key === 'Escape') {
          e.preventDefault();
          closeCaseStudy();
        }
        return;
      }
      if (isMobile || document.querySelector('[aria-modal="true"]')) return;
      if (e.target instanceof Element && e.target.closest('input, textarea, [contenteditable]')) return;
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
  }, [selectedProject, isMobile, stepBy, closeCaseStudy]);

  const activeProject = PROJECTS[activeIndex] || PROJECTS[0];
  const formattedIndex =
    activeProject.indexLabel ||
    `N°${String(activeIndex + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;

  const angleStepRad = Math.PI * 0.24;
  const leftRadiusY = viewport.height * 0.64;
  const leftRadiusX = viewport.width * 0.27;
  const leftBaseX = viewport.width * 0.047;
  const rightRadiusY = viewport.height * 0.56;
  const rightRadiusX = viewport.width * 0.84;
  const rightBaseX = viewport.width * 0.26;
  const velNorm = Math.max(-1, Math.min(1, renderVel * 9.5));

  return (
    <section
      ref={stageRef}
      className={`relative w-full h-full overflow-hidden select-none flex items-center justify-center ${isMobile ? 'is-compact' : ''}`}
      onPointerDown={(e) => {
        if (selectedProject || isMobile || !e.isPrimary || e.button !== 0) return;
        dragStartY.current = e.clientY;
        dragStartTarget.current = targetPosRef.current;
        didDragRef.current = false;
      }}
      onPointerMove={(e) => {
        if (dragStartY.current === null || selectedProject || isMobile) return;
        const dy = dragStartY.current - e.clientY;
        if (!didDragRef.current && Math.abs(dy) > 6) {
          didDragRef.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
        }
        if (didDragRef.current) targetPosRef.current = dragStartTarget.current + dy / 145;
      }}
      onPointerUp={() => {
        if (dragStartY.current === null) return;
        dragStartY.current = null;
        targetPosRef.current = Math.round(targetPosRef.current);
      }}
      onPointerLeave={() => {
        if (!didDragRef.current) dragStartY.current = null;
      }}
      onLostPointerCapture={() => {
        dragStartY.current = null;
      }}
      onPointerCancel={() => {
        dragStartY.current = null;
      }}
    >
      <svg width="0" height="0" className="absolute pointer-events-none" aria-hidden="true">
        <defs>
          <clipPath id={BARREL_CLIP_ID} clipPathUnits="objectBoundingBox">
            <path d={BARREL_CLIP_PATH_NORM} />
          </clipPath>
        </defs>
      </svg>

      {/* DESKTOP (> 768px): LEFT ARC — 1 primary barrel-curved hero card + 2 peeking edge cards */}
      <div
        className="project-arc absolute left-0 top-1/2 -translate-y-1/2 w-[380px] lg:w-[440px] h-full pointer-events-none"
        style={{ perspective: '1100px' }}
      >
        {PROJECTS.map((proj, idx) => {
          const rel = wrapDelta(idx - renderPos, total);
          if (Math.abs(rel) > 1.55) return null;

          const angle = rel * angleStepRad;
          const y = Math.sin(angle) * leftRadiusY;
          const x = leftBaseX - (1 - Math.cos(angle)) * leftRadiusX;
          const rot = rel * 25 - 2;
          const scale = Math.max(0.76, 1 - Math.abs(rel) * 0.14);
          const opacity = Math.max(0, Math.min(1, 1 - Math.max(0, Math.abs(rel) - 0.85) * 1.25));
          const isCenter = Math.abs(rel) < 0.45;
          const tiltX = rel * -6.5 + velNorm * 6.8;
          const tiltY = 4 + Math.abs(rel) * 2;
          const skewY = velNorm * 2.4;
          const zOffset = isCenter ? 16 : -Math.abs(rel) * 20;
          const cardDarkSurface = Boolean(proj.cardDark) || isDarkTheme;

          return (
            <button
              key={proj.id}
              type="button"
              aria-label={isCenter ? `Open ${proj.title}` : `Bring ${proj.title} into view`}
              onClick={(event) => {
                if (event.detail > 0 && didDragRef.current) return;
                if (isCenter) {
                  openCaseStudy(proj);
                } else {
                  soundFX.tick(640);
                  targetPosRef.current = Math.round(currentPosRef.current + rel);
                }
              }}
              className="pointer-events-auto absolute top-1/2 left-0 w-[28vw] max-w-[520px] aspect-[1.76] -translate-y-1/2 cursor-pointer will-change-transform"
              style={{
                width: Math.min(520, viewport.width * 0.31),
                transform: `perspective(1100px) translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${zOffset.toFixed(1)}px) rotate(${rot.toFixed(2)}deg) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg) skewY(${skewY.toFixed(2)}deg) scale(${scale.toFixed(3)})`,
                opacity,
                zIndex: Math.round(20 - Math.abs(rel) * 4),
              }}
            >
              <div
                className="project-print relative w-full h-full"
                style={{
                  filter: cardDarkSurface
                    ? `drop-shadow(0 ${isCenter ? 16 : 10}px ${isCenter ? 24 : 16}px rgba(0, 0, 0, ${isDarkTheme ? 0.62 : 0.26})) drop-shadow(0 2px 4px rgba(0, 0, 0, 0.22))`
                    : `drop-shadow(0 ${isCenter ? 14 : 9}px ${isCenter ? 22 : 14}px rgba(18, 17, 14, 0.14)) drop-shadow(0 2px 4px rgba(18, 17, 14, 0.08))`,
                }}
              >
                <ProjectCover project={proj} />
              </div>
            </button>
          );
        })}
      </div>

      {/* DESKTOP (> 768px): RIGHT ARC — Matte White Coasters (Light) / Crisp Matte Charcoal Coasters (Dark) */}
      <div className="project-arc absolute right-0 top-1/2 -translate-y-1/2 w-[220px] lg:w-[280px] h-full pointer-events-none">
        {PROJECTS.map((proj, idx) => {
          const rel = wrapDelta(idx - renderPos, total);
          if (Math.abs(rel) > 1.55) return null;

          const angle = rel * angleStepRad;
          const y = -Math.sin(angle) * rightRadiusY;
          const x = -rightBaseX + (1 - Math.cos(angle)) * rightRadiusX;
          const rot = rel * 31 + 4;
          const scale = Math.max(0.78, 1 - Math.abs(rel) * 0.14);
          const opacity = Math.max(0, Math.min(1, 1 - Math.max(0, Math.abs(rel) - 0.85) * 1.25));
          const isCenter = Math.abs(rel) < 0.45;

          const tileBackground = isDarkTheme
            ? 'linear-gradient(145deg, #272725 0%, #1d1d1b 100%)'
            : 'linear-gradient(145deg, #FFFFFF 0%, #F4F3EE 100%)';

          const tileBoxShadow = isDarkTheme
            ? `0 2px 5px rgba(0,0,0,0.55), 4px 12px 26px rgba(0,0,0,${isCenter ? 0.65 : 0.45})`
            : `0 1px 3px rgba(18,17,14,0.12), 4px 12px 24px rgba(18,17,14,${isCenter ? 0.13 : 0.08})`;

          return (
            <button
              key={proj.id}
              type="button"
              onClick={(event) => {
                if (event.detail > 0 && didDragRef.current) return;
                if (isCenter) {
                  openCaseStudy(proj);
                } else {
                  soundFX.tick(680);
                  targetPosRef.current = Math.round(currentPosRef.current + rel);
                }
              }}
              title={proj.title}
              aria-label={`Select ${proj.title}`}
              className="pointer-events-auto absolute top-1/2 right-0 size-[clamp(60px,9vw,145px)] -translate-y-1/2 rounded-[4px] flex items-center justify-center cursor-pointer will-change-transform"
              style={{
                width: Math.max(60, Math.min(145, viewport.width * 0.1)),
                height: Math.max(60, Math.min(145, viewport.width * 0.1)),
                background: tileBackground,
                color: isDarkTheme ? '#e8e6e1' : '#161614',
                border: isDarkTheme
                  ? `1px solid rgba(232, 230, 225, ${isCenter ? 0.24 : 0.13})`
                  : `1px solid rgba(20, 20, 18, ${isCenter ? 0.16 : 0.09})`,
                boxShadow: tileBoxShadow,
                transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(3)})`,
                opacity,
                zIndex: Math.round(20 - Math.abs(rel) * 4),
              }}
            >
              <ProjectLogoMark
                type={proj.logoType}
                accent={proj.accent}
                secondaryAccent={proj.secondaryAccent}
                onDarkSurface={isDarkTheme}
              />
            </button>
          );
        })}
      </div>

      {/* DESKTOP (> 768px): ULTRA-MINIMAL 4-ELEMENT CENTER HERO */}
      <div
        data-center-stage="true"
        className="project-center flex relative z-20 max-w-[440px] px-6 py-4 flex-col items-center text-center"
      >
        <div key={activeProject.id} className="project-caption flex flex-col items-center">
          <div className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[var(--ink-secondary)] mb-3 tabular-nums">
            {formattedIndex}
          </div>
          <ReactiveTitle
            text={activeProject.title}
            className="text-[clamp(29px,3.25vw,54px)] font-semibold tracking-[-0.045em] leading-[1.04] text-[var(--ink-primary)] whitespace-nowrap"
          />
          <div className="project-tag mt-3 rounded-full border border-[var(--border-hairline)] px-2.5 py-1 font-mono-tech text-[10px] uppercase tracking-[0.1em] text-[var(--ink-secondary)]">
            {activeProject.studioTag}
          </div>
        </div>

        {/* 4. Bare View project Button */}
        <div className="mt-6">
          <button
            type="button"
            onClick={() => openCaseStudy(activeProject)}
            className="group inline-flex items-center gap-2 h-9 px-4 rounded-[3px] text-[12.5px] font-medium tracking-[-0.01em] transition-all cursor-pointer active:scale-[0.98]"
            style={{
              backgroundColor: isDarkTheme ? '#1b1b1a' : '#FFFFFF',
              color: isDarkTheme ? '#e8e6e1' : '#141414',
              border: isDarkTheme
                ? '1px solid rgba(232, 230, 225, 0.18)'
                : '1px solid rgba(20, 20, 20, 0.18)',
              boxShadow: '0 1px 2px rgba(0, 0, 0, 0.06)',
            }}
          >
            <span>View project</span>
            <ArrowUpRight
              size={13.5}
              className="transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </button>
        </div>
      </div>

      {!isMobile && (
        <nav className="project-selector" aria-label="Choose project">
          <button type="button" aria-label="Previous project" onClick={() => stepBy(-1)}><ArrowLeft /></button>
          {PROJECTS.map((project, index) => (
            <button key={project.id} type="button" className="project-stop"
              aria-label={`Show ${project.title}`} aria-current={index === activeIndex ? 'true' : undefined}
              onClick={() => { targetPosRef.current = currentPosRef.current + wrapDelta(index - currentPosRef.current, total); }}
            ><span /></button>
          ))}
          <button type="button" aria-label="Next project" onClick={() => stepBy(1)}><ArrowRight /></button>
        </nav>
      )}

      {/* MOBILE (<= 768px): Touch-friendly project stack */}
      <div className="project-stack relative w-full h-full overflow-y-auto overflow-x-hidden no-scrollbar">
        <div className="relative z-0 max-w-[540px] mx-auto px-4 pt-[114px] pb-12 flex flex-col gap-5">
          <div className="flex items-center justify-between px-1 font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[var(--ink-secondary)]">
            <span>SELECTED BUILDS</span>
            <span>{String(total).padStart(2, '0')} ARCHIVE</span>
          </div>

          {PROJECTS.map((proj) => (
            <button
              type="button"
              key={proj.id}
              onClick={() => openCaseStudy(proj)}
              className="rounded-[4px] p-3.5 text-left transition-transform active:scale-[0.99] cursor-pointer"
              style={{
                backgroundColor: isDarkTheme ? '#1b1b1a' : 'rgba(255, 255, 255, 0.88)',
                border: isDarkTheme
                  ? '1px solid rgba(232, 230, 225, 0.10)'
                  : '1px solid rgba(20, 20, 20, 0.10)',
              }}
            >
              <div className="w-full h-[184px] sm:h-[210px] mb-3.5">
                <ProjectCover project={proj} />
              </div>

              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
                    {proj.indexLabel} · {proj.studioTag}
                  </div>
                  <h2 className="mt-1 text-[20px] font-semibold tracking-tight text-[var(--ink-primary)] leading-tight">
                    {proj.title}
                  </h2>
                </div>
                <span className="inline-flex items-center gap-1 font-mono-tech text-[10px] uppercase text-[var(--ink-primary)] shrink-0 mt-1">
                  Dossier <ArrowUpRight size={12} />
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* ENGINEERING DOSSIER MODAL (/work/:slug) */}
      {selectedProject && (
        <div
          className="fixed inset-0 z-[75] flex items-center justify-center p-4 sm:p-6"
          style={{ backgroundColor: 'var(--backdrop-dim)' }}
          onClick={closeCaseStudy}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={selectedProject.title}
            className="artifact-sheet relative w-full max-w-[700px] max-h-[88vh] overflow-y-auto no-scrollbar rounded-[4px] p-5 sm:p-8"
            style={{
              backgroundColor: isDarkTheme ? '#1b1b1a' : '#f9f8f4',
              color: isDarkTheme ? '#e8e6e1' : '#141414',
              border: isDarkTheme
                ? '1px solid rgba(232, 230, 225, 0.12)'
                : '1px solid rgba(20, 20, 20, 0.12)',
              boxShadow: '0 2px 6px rgba(0,0,0,0.16), 0 28px 80px rgba(0, 0, 0, 0.35)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Dossier Header */}
            <div className="flex items-center justify-between mb-5 pb-3 border-b border-[var(--border-hairline)]">
              <div className="flex items-center gap-2 font-mono-tech text-[10.5px] uppercase text-[var(--ink-secondary)]">
                <span>{selectedProject.indexLabel}</span>
                <span>·</span>
                <span>ENGINEERING DOSSIER</span>
                <span>·</span>
                <span>{selectedProject.studioTag}</span>
              </div>
              <button
                type="button"
                onClick={closeCaseStudy}
                aria-label="Close dossier"
                className="w-7 h-7 rounded-[3px] flex items-center justify-center text-[var(--ink-primary)] hover:opacity-80 transition cursor-pointer border border-[var(--border-hairline)]"
              >
                <X size={14} />
              </button>
            </div>

            <img className="dossier-visual" src={PROJECT_SCREENSHOTS[selectedProject.slug] ?? `/projects/covers/${selectedProject.logoType}.jpg`}
              alt={PROJECT_SCREENSHOTS[selectedProject.slug] ? `${selectedProject.title} interface` : ''} />
            {/* Title + Repo / Live Actions */}
            <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
              <div>
                <h2 className="text-[28px] sm:text-[34px] font-semibold tracking-tight text-[var(--ink-primary)] leading-tight">
                  {selectedProject.title}
                </h2>
                <div className="font-mono-tech text-[10px] uppercase text-[var(--ink-secondary)] mt-1">
                  {selectedProject.role} · {selectedProject.client}
                </div>
              </div>
              <div className="flex items-center gap-2">
                {selectedProject.liveUrl && (
                  <a
                    href={selectedProject.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[3px] font-mono-tech text-[10px] uppercase bg-[#141414] text-[#f9f8f4] dark:bg-[#e8e6e1] dark:text-[#141414] hover:opacity-90 transition"
                  >
                    <span>Live Preview</span>
                    <ArrowUpRight size={12} />
                  </a>
                )}
                {selectedProject.repoUrl && (
                  <a
                    href={selectedProject.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[3px] font-mono-tech text-[10px] uppercase border border-[var(--border-hairline)] text-[var(--ink-primary)] hover:bg-black/5 dark:hover:bg-white/5 transition"
                  >
                    <span>GitHub Repo</span>
                    <ArrowUpRight size={12} />
                  </a>
                )}
              </div>
            </div>

            <p className="text-[14px] leading-[1.65] text-[var(--ink-secondary)] mb-5">
              {selectedProject.summary}
            </p>

            {/* System Architecture & Stack Spec */}
            <div className="p-4 rounded-[3px] border border-[var(--border-hairline)] bg-black/[0.025] dark:bg-[#232321] mb-5">
              <div className="font-mono-tech text-[9.5px] uppercase tracking-wider text-[var(--ink-muted)] mb-1.5">
                SYSTEM ARCHITECTURE &amp; STACK SPEC
              </div>
              <p className="text-[13px] leading-relaxed text-[var(--ink-primary)] mb-3">
                {selectedProject.architecture}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {selectedProject.stack.map((tech) => (
                  <span
                    key={tech}
                    className="font-mono-tech text-[9.5px] uppercase px-2 py-0.5 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--ink-secondary)]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            {/* Two Decisions That Mattered */}
            <div className="mb-6">
              <div className="font-mono-tech text-[9.5px] uppercase tracking-wider text-[var(--ink-muted)] mb-2.5">
                TWO DECISIONS THAT MATTERED
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {selectedProject.decisions.map((d, idx) => (
                  <div
                    key={d.title}
                    className="p-3.5 rounded-[3px] border border-[var(--border-hairline)] bg-[var(--surface-elevated)]"
                  >
                    <div className="font-mono-tech text-[9px] uppercase text-[var(--ink-muted)] mb-1">
                      DECISION 0{idx + 1}
                    </div>
                    <div className="text-[13.5px] font-semibold text-[var(--ink-primary)] leading-snug mb-2">
                      {d.title}
                    </div>
                    <p className="text-[12px] leading-relaxed text-[var(--ink-secondary)] mb-1.5">
                      <strong className="text-[var(--ink-primary)]">Trade-off:</strong> {d.tradeoff}
                    </p>
                    <p className="text-[12px] leading-relaxed text-[var(--ink-secondary)]">
                      <strong className="text-[var(--ink-primary)]">Outcome:</strong> {d.outcome}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Dossier Prev / Next Footer */}
            <div className="pt-4 border-t border-[var(--border-hairline)] flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  const prevIdx = (selectedProject.id - 2 + total) % total;
                  const prevProj = PROJECTS[prevIdx];
                  targetPosRef.current = prevIdx;
                  currentPosRef.current = prevIdx;
                  lastSoundIndexRef.current = prevIdx;
                  setRenderPos(prevIdx);
                  setActiveIndex(prevIdx);
                  openCaseStudy(prevProj);
                }}
                className="inline-flex items-center gap-1.5 font-mono-tech text-[10.5px] uppercase text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
              >
                <ArrowLeft size={13} /> Prev Build
              </button>
              <button
                type="button"
                onClick={() => {
                  const nextIdx = selectedProject.id % total;
                  const nextProj = PROJECTS[nextIdx];
                  targetPosRef.current = nextIdx;
                  currentPosRef.current = nextIdx;
                  lastSoundIndexRef.current = nextIdx;
                  setRenderPos(nextIdx);
                  setActiveIndex(nextIdx);
                  openCaseStudy(nextProj);
                }}
                className="inline-flex items-center gap-1.5 font-mono-tech text-[10.5px] uppercase text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
              >
                Next Build <ArrowRight size={13} />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
