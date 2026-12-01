import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from 'lucide-react';
import { PROJECTS } from '../data/siteData';
import { ProjectItem } from '../types';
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
  return slugifyProjectTitle(p.title) || p.logoType;
}

function findProjectBySlug(slug: string | null | undefined): ProjectItem | null {
  if (!slug) return null;
  const normalized = slug.trim().toLowerCase();
  if (!normalized) return null;
  return (
    PROJECTS.find(
      (p) =>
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

function useIsDarkTheme(): boolean {
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof document === 'undefined') return false;
    const root = document.documentElement;
    return root.classList.contains('dark-theme') || root.classList.contains('dark');
  });

  useEffect(() => {
    const root = document.documentElement;
    const sync = () => {
      setIsDark(root.classList.contains('dark-theme') || root.classList.contains('dark'));
    };
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(root, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  return isDark;
}

function useViewportSize(): { width: number; height: number } {
  const [size, setSize] = useState<{ width: number; height: number }>(() => ({
    width: typeof window !== 'undefined' ? window.innerWidth : 1280,
    height: typeof window !== 'undefined' ? window.innerHeight : 800,
  }));

  useEffect(() => {
    const onResize = () => {
      setSize({ width: window.innerWidth, height: window.innerHeight });
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return size;
}

const ProjectLogoMark: React.FC<{
  type: ProjectItem['logoType'];
  accent: string;
  secondaryAccent?: string;
  onDarkSurface?: boolean;
}> = ({ type, accent, secondaryAccent, onDarkSurface = false }) => {
  // Ensure dark-ink accents (e.g. #171717, #1E293B, #18181B) remain legible on dark surfaces
  const isVeryDarkAccent =
    accent.toLowerCase() === '#171717' ||
    accent.toLowerCase() === '#1e293b' ||
    accent.toLowerCase() === '#18181b';
  const markAccent = onDarkSurface && isVeryDarkAccent && secondaryAccent ? secondaryAccent : accent;

  switch (type) {
    case 'clay':
      return (
        <svg viewBox="0 0 40 40" className="w-11 h-11 lg:w-12 lg:h-12">
          <circle cx="15" cy="20" r="9" fill={markAccent} />
          <path d="M21 11 A9 9 0 1 1 21 29 Z" fill="currentColor" />
        </svg>
      );
    case 'vana':
      return (
        <svg viewBox="0 0 40 40" className="w-11 h-11 lg:w-12 lg:h-12" fill="none">
          <path
            d="M9 12L20 30L31 12"
            stroke="currentColor"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="20" cy="13" r="3.5" fill={markAccent} />
        </svg>
      );
    case 'linear':
      return (
        <svg viewBox="0 0 40 40" className="w-11 h-11 lg:w-12 lg:h-12">
          <circle cx="20" cy="20" r="12" fill="none" stroke="currentColor" strokeWidth="2.4" />
          <line x1="11" y1="26" x2="26" y2="11" stroke={markAccent} strokeWidth="2.8" />
          <line x1="15" y1="29" x2="29" y2="15" stroke="currentColor" strokeWidth="2.1" />
        </svg>
      );
    case 'raycast':
      return (
        <svg viewBox="0 0 40 40" className="w-11 h-11 lg:w-12 lg:h-12">
          <rect
            x="12"
            y="12"
            width="16"
            height="16"
            rx="3"
            transform="rotate(45 20 20)"
            fill={markAccent}
          />
          <circle cx="20" cy="20" r="3.5" fill="#F4F4F5" />
        </svg>
      );
    case 'daylight':
      return (
        <svg viewBox="0 0 40 40" className="w-11 h-11 lg:w-12 lg:h-12">
          <circle cx="20" cy="20" r="8" fill={markAccent} />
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
        <svg viewBox="0 0 40 40" className="w-10 h-10 lg:w-11 lg:h-11">
          <polygon points="20,8 33,30 7,30" fill="currentColor" />
        </svg>
      );
    case 'cosmos':
      return (
        <svg viewBox="0 0 40 40" className="w-11 h-11 lg:w-12 lg:h-12" fill="none">
          <ellipse
            cx="20"
            cy="20"
            rx="13"
            ry="6"
            transform="rotate(-30 20 20)"
            stroke="currentColor"
            strokeWidth="2.2"
          />
          <ellipse
            cx="20"
            cy="20"
            rx="13"
            ry="6"
            transform="rotate(30 20 20)"
            stroke={markAccent}
            strokeWidth="2.2"
          />
          <circle cx="20" cy="20" r="2.8" fill="currentColor" />
        </svg>
      );
    case 'chronicle':
      return (
        <svg viewBox="0 0 40 40" className="w-11 h-11 lg:w-12 lg:h-12">
          <rect x="9" y="10" width="14" height="20" rx="3" fill="currentColor" />
          <rect x="17" y="10" width="14" height="20" rx="3" fill={markAccent} opacity="0.88" />
        </svg>
      );
    case 'fey':
      return (
        <svg viewBox="0 0 40 40" className="w-11 h-11 lg:w-12 lg:h-12" fill="none">
          <path
            d="M9 26L16 18L22 22L31 12"
            stroke={markAccent}
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="31" cy="12" r="3" fill="currentColor" />
        </svg>
      );
    case 'nothing':
      return (
        <svg viewBox="0 0 40 40" className="w-11 h-11 lg:w-12 lg:h-12">
          {[12, 20, 28].map((x) =>
            [12, 20, 28].map((y) => (
              <circle
                key={`${x}-${y}`}
                cx={x}
                cy={y}
                r="2.3"
                fill={x === 28 && y === 12 ? markAccent : 'currentColor'}
              />
            ))
          )}
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 40 40" className="w-11 h-11 lg:w-12 lg:h-12" fill="none">
          <rect
            x="9"
            y="9"
            width="22"
            height="22"
            rx="6"
            stroke="currentColor"
            strokeWidth="2.4"
          />
          <circle cx="20" cy="20" r="5" fill={markAccent} />
        </svg>
      );
  }
};

const ProjectArtworkCard: React.FC<{
  project: ProjectItem;
  active: boolean;
  isDarkTheme: boolean;
}> = ({ project, active, isDarkTheme }) => {
  const darkSurface = Boolean(project.cardDark) || isDarkTheme;
  const surfaceBg = project.cardDark
    ? `radial-gradient(120% 110% at 85% 15%, ${project.accent}40 0%, #18181B 62%, #111114 100%)`
    : isDarkTheme
      ? `radial-gradient(120% 110% at 85% 15%, ${project.accent}2E 0%, #1E1E22 62%, #18181B 100%)`
      : `radial-gradient(120% 110% at 85% 15%, ${project.secondaryAccent}88 0%, #F7F6F2 65%, #EAE8E1 100%)`;

  return (
    <div
      className="relative w-full h-full rounded-[20px] overflow-hidden select-none"
      style={{
        background: surfaceBg,
        color: darkSurface ? '#F4F4F5' : '#161616',
        border: darkSurface
          ? '1px solid rgba(255, 255, 255, 0.10)'
          : '1px solid rgba(20, 20, 20, 0.10)',
        boxShadow: darkSurface
          ? '0 22px 48px rgba(0, 0, 0, 0.45)'
          : '0 18px 42px rgba(0, 0, 0, 0.12)',
      }}
    >
      {/* Subtle top HUD bar inside preview card */}
      <div className="absolute top-3.5 left-4 right-4 flex items-center justify-between text-[9.5px] font-mono-tech uppercase opacity-75 z-10">
        <span>{project.indexLabel}</span>
        <span
          className={`px-1.5 py-0.5 rounded-sm ${
            darkSurface ? 'bg-white/10 text-white/90' : 'bg-black/8 text-black/80'
          }`}
        >
          {project.year}
        </span>
      </div>

      {/* Generative / UI Layout per previewStyle */}
      {project.previewStyle === 'mesh' && (
        <div className="absolute inset-0 flex items-center justify-center p-5 pt-9">
          <div
            className="w-36 h-36 rounded-full blur-xl opacity-75 transition-transform duration-700"
            style={{
              background: `conic-gradient(from 45deg, ${project.accent}, ${project.secondaryAccent}, ${project.accent})`,
              transform: active ? 'scale(1.12) rotate(25deg)' : 'scale(0.92)',
            }}
          />
          <div className="absolute inset-x-4 bottom-4 p-3 rounded-xl backdrop-blur-md bg-black/35 text-white border border-white/12 flex items-center justify-between">
            <div className="min-w-0 pr-2">
              <div className="text-[12.5px] font-semibold leading-tight truncate">
                {project.title}
              </div>
              <div className="text-[9.5px] font-mono-tech opacity-75 truncate">
                {project.client}
              </div>
            </div>
            <div
              className="w-6 h-6 shrink-0 rounded-sm flex items-center justify-center"
              style={{ backgroundColor: project.accent }}
            >
              <ArrowUpRight size={12} />
            </div>
          </div>
        </div>
      )}

      {project.previewStyle === 'orbital' && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-40 h-40 rounded-full border border-current/15 flex items-center justify-center">
            <div className="w-26 h-26 rounded-full border border-dashed border-current/30 flex items-center justify-center">
              <div
                className="w-10 h-10 rounded-full shadow-lg"
                style={{ backgroundColor: project.accent }}
              />
            </div>
          </div>
          <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-[11px] font-medium">
            <span>{project.title}</span>
            <span className="font-mono-tech text-[9px] opacity-65">{project.tags[0]}</span>
          </div>
        </div>
      )}

      {project.previewStyle === 'grid-ui' && (
        <div className="absolute inset-0 pt-10 px-4 pb-4 flex flex-col justify-between">
          <div className="grid grid-cols-3 gap-2.5 flex-1">
            <div className="col-span-2 rounded-xl bg-current/8 border border-current/10 p-3 flex flex-col justify-between">
              <div
                className="w-7 h-1.5 rounded-full"
                style={{ backgroundColor: project.accent }}
              />
              <div className="text-[14px] font-semibold tracking-tight">{project.title}</div>
            </div>
            <div className="rounded-xl bg-current/5 border border-current/10 p-2.5 flex flex-col justify-end">
              <span className="font-mono-tech text-[9px] opacity-65">60FPS</span>
            </div>
          </div>
          <div className="mt-2.5 flex items-center justify-between text-[10px] font-mono-tech opacity-75">
            <span>{project.role}</span>
            <span>→</span>
          </div>
        </div>
      )}

      {project.previewStyle === 'terminal' && (
        <div className="absolute inset-0 pt-10 px-4 pb-4 flex flex-col">
          <div className="flex-1 rounded-xl bg-[#111114]/90 border border-white/10 p-3.5 font-mono-tech text-[9.5px] text-emerald-300 flex flex-col justify-between">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-rose-400" />
              <span className="w-2 h-2 rounded-full bg-amber-400" />
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span className="ml-1 text-white/60">{slugifyProjectTitle(project.title)}.sh</span>
            </div>
            <div className="space-y-1 text-white/85">
              <div>&gt; init shader_pipeline</div>
              <div style={{ color: project.secondaryAccent }}>&gt; {project.metrics}</div>
            </div>
          </div>
        </div>
      )}

      {project.previewStyle === 'editorial' && (
        <div className="absolute inset-0 pt-10 px-4 pb-4 flex flex-col justify-between">
          <div className="border-t border-b border-current/15 py-3">
            <div className="text-[19px] font-semibold tracking-tight leading-none">
              {project.title}
            </div>
            <div className="mt-2 text-[10.5px] opacity-70 line-clamp-2">{project.summary}</div>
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
        <div className="absolute inset-0 pt-10 px-4 pb-4 flex items-center justify-between gap-3">
          <div className="flex-1 h-full rounded-xl bg-current/8 border border-current/12 p-3 flex flex-col justify-between">
            <div className="flex items-center gap-1.5">
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: project.accent }}
              />
              <span className="font-mono-tech text-[9px] opacity-70">UNIT 01</span>
            </div>
            <div className="text-[14px] font-semibold">{project.title}</div>
          </div>
          <div className="w-16 h-16 shrink-0 rounded-full border-4 border-current/20 flex items-center justify-center">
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

export const HomeStage: React.FC<HomeStageProps> = ({
  initialProjectSlug = null,
  onProjectSlugChange,
}) => {
  const total = PROJECTS.length;
  const isDarkTheme = useIsDarkTheme();
  const viewport = useViewportSize();
  const isMobile = viewport.width <= 768;

  const initialMatched = findProjectBySlug(initialProjectSlug);
  const initialIndex = initialMatched
    ? PROJECTS.findIndex((p) => p.id === initialMatched.id)
    : 0;

  const targetPosRef = useRef(initialIndex >= 0 ? initialIndex : 0);
  const currentPosRef = useRef(initialIndex >= 0 ? initialIndex : 0);
  const [renderPos, setRenderPos] = useState(initialIndex >= 0 ? initialIndex : 0);
  const [activeIndex, setActiveIndex] = useState(initialIndex >= 0 ? initialIndex : 0);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(initialMatched);
  const lastSoundIndexRef = useRef(initialIndex >= 0 ? initialIndex : 0);

  // Drag / touch tracking for desktop arc
  const dragStartY = useRef<number | null>(null);
  const dragStartTarget = useRef(0);
  const didDragRef = useRef(false);

  const openCaseStudy = useCallback(
    (project: ProjectItem) => {
      setSelectedProject(project);
      onProjectSlugChange?.(getProjectSlug(project));
    },
    [onProjectSlugChange]
  );

  const closeCaseStudy = useCallback(() => {
    setSelectedProject(null);
    onProjectSlugChange?.(null);
  }, [onProjectSlugChange]);

  // Sync external deep-link / popstate changes cleanly without triggering loops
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

  // Smooth spring/momentum animation loop for dual-arc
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
      if (selectedProject || isMobile) return;
      e.preventDefault();
      const delta = e.deltaY * 0.0038;
      targetPosRef.current += Math.max(-1.2, Math.min(1.2, delta));
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (selectedProject) {
        if (e.key === 'Escape') {
          e.preventDefault();
          closeCaseStudy();
        }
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
  }, [selectedProject, isMobile, stepBy, closeCaseStudy]);

  const activeProject = PROJECTS[activeIndex] || PROJECTS[0];
  const formattedIndex =
    activeProject.indexLabel ||
    `N°${String(activeIndex + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;

  // Expanded Dual-Arc Geometry
  const angleStepRad = (34 * Math.PI) / 180;
  const leftRadiusY = Math.max(480, Math.min(720, viewport.height * 0.78));
  const leftRadiusX = viewport.width >= 1280 ? 520 : viewport.width >= 1024 ? 420 : 300;
  const leftBaseX = viewport.width >= 1280 ? 56 : viewport.width >= 1024 ? 36 : 20;

  const rightRadiusY = Math.max(390, Math.min(580, viewport.height * 0.60));
  const rightRadiusX = viewport.width >= 1280 ? 320 : viewport.width >= 1024 ? 250 : 180;
  const rightBaseX = viewport.width >= 1280 ? 64 : viewport.width >= 1024 ? 42 : 22;

  return (
    <section
      className="relative w-full h-full overflow-hidden select-none flex items-center justify-center"
      onPointerDown={(e) => {
        if (selectedProject || isMobile) return;
        dragStartY.current = e.clientY;
        dragStartTarget.current = targetPosRef.current;
        didDragRef.current = false;
      }}
      onPointerMove={(e) => {
        if (dragStartY.current === null || selectedProject || isMobile) return;
        const dy = dragStartY.current - e.clientY;
        if (Math.abs(dy) > 6) didDragRef.current = true;
        targetPosRef.current = dragStartTarget.current + dy / 145;
      }}
      onPointerUp={() => {
        if (dragStartY.current === null) return;
        dragStartY.current = null;
        targetPosRef.current = Math.round(targetPosRef.current);
      }}
      onPointerCancel={() => {
        dragStartY.current = null;
      }}
    >
      {/* Subtle architectural center crosshair (desktop) */}
      <div className="pointer-events-none hidden min-[769px]:flex absolute inset-0 items-center justify-center opacity-20">
        <div className="w-[460px] h-[460px] rounded-full border border-dashed border-[var(--border-hairline)]" />
      </div>

      {/* DESKTOP (> 768px): LEFT ARC — 1 centered hero card + steeply tilted prev/next at viewport edges */}
      <div className="hidden min-[769px]:block absolute left-0 top-1/2 -translate-y-1/2 w-[380px] lg:w-[440px] h-full pointer-events-none">
        {PROJECTS.map((proj, idx) => {
          const rel = wrapDelta(idx - renderPos, total);
          if (Math.abs(rel) > 1.85) return null;

          const angle = rel * angleStepRad;
          const y = Math.sin(angle) * leftRadiusY;
          const x = leftBaseX - (1 - Math.cos(angle)) * leftRadiusX;
          const rot = rel * -22;
          const scale = Math.max(0.76, 1 - Math.abs(rel) * 0.14);
          const opacity = Math.max(
            0,
            Math.min(1, 1 - Math.max(0, Math.abs(rel) - 0.95) * 1.15)
          );
          const isCenter = Math.abs(rel) < 0.45;

          return (
            <div
              key={proj.id}
              onClick={() => {
                if (didDragRef.current) return;
                soundFX.tick(640);
                if (isCenter) {
                  openCaseStudy(proj);
                } else {
                  targetPosRef.current += rel;
                }
              }}
              className="pointer-events-auto absolute top-1/2 left-0 w-[205px] lg:w-[275px] xl:w-[348px] h-[142px] lg:h-[188px] xl:h-[234px] -mt-[71px] lg:-mt-[94px] xl:-mt-[117px] cursor-pointer will-change-transform"
              style={{
                transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(3)})`,
                opacity,
                zIndex: Math.round(20 - Math.abs(rel) * 4),
              }}
            >
              <ProjectArtworkCard
                project={proj}
                active={isCenter}
                isDarkTheme={isDarkTheme}
              />
            </div>
          );
        })}
      </div>

      {/* DESKTOP (> 768px): RIGHT ARC — Larger clean square logo tiles spaced far apart */}
      <div className="hidden min-[769px]:block absolute right-0 top-1/2 -translate-y-1/2 w-[220px] lg:w-[280px] h-full pointer-events-none">
        {PROJECTS.map((proj, idx) => {
          const rel = wrapDelta(idx - renderPos, total);
          if (Math.abs(rel) > 1.85) return null;

          const angle = rel * angleStepRad;
          const y = -Math.sin(angle) * rightRadiusY;
          const x = -rightBaseX + (1 - Math.cos(angle)) * rightRadiusX;
          const rot = rel * -20;
          const scale = Math.max(0.76, 1 - Math.abs(rel) * 0.14);
          const opacity = Math.max(
            0,
            Math.min(1, 1 - Math.max(0, Math.abs(rel) - 0.95) * 1.15)
          );
          const isCenter = Math.abs(rel) < 0.45;
          const tileOnDark = Boolean(proj.cardDark) || isDarkTheme;

          return (
            <button
              key={proj.id}
              type="button"
              onClick={() => {
                if (didDragRef.current) return;
                soundFX.tick(680);
                if (isCenter) {
                  openCaseStudy(proj);
                } else {
                  targetPosRef.current += rel;
                }
              }}
              title={proj.title}
              aria-label={`Select ${proj.title}`}
              className="pointer-events-auto absolute top-1/2 right-0 w-[84px] lg:w-[108px] xl:w-[126px] h-[84px] lg:h-[108px] xl:h-[126px] -mt-[42px] lg:-mt-[54px] xl:-mt-[63px] rounded-[20px] lg:rounded-[24px] xl:rounded-[28px] flex items-center justify-center cursor-pointer will-change-transform transition-shadow"
              style={{
                backgroundColor: tileOnDark
                  ? isCenter
                    ? '#1E1E22'
                    : '#18181B'
                  : '#FFFFFF',
                color: tileOnDark ? '#F4F4F5' : '#141414',
                border: tileOnDark
                  ? isCenter
                    ? '1px solid rgba(255, 255, 255, 0.24)'
                    : '1px solid rgba(255, 255, 255, 0.10)'
                  : isCenter
                    ? '1px solid rgba(20, 20, 20, 0.24)'
                    : '1px solid rgba(20, 20, 20, 0.10)',
                boxShadow: tileOnDark
                  ? '0 16px 36px rgba(0, 0, 0, 0.40)'
                  : '0 14px 32px rgba(0, 0, 0, 0.08)',
                transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(3)})`,
                opacity,
                zIndex: Math.round(20 - Math.abs(rel) * 4),
              }}
            >
              <ProjectLogoMark
                type={proj.logoType}
                accent={proj.accent}
                secondaryAccent={proj.secondaryAccent}
                onDarkSurface={tileOnDark}
              />
            </button>
          );
        })}
      </div>

      {/* DESKTOP (> 768px): DECLUTTERED CENTER STAGE */}
      <div className="hidden min-[769px]:flex relative z-20 max-w-[360px] lg:max-w-[430px] px-6 flex-col items-center text-center">
        {/* Index Indicator */}
        <div className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[var(--ink-secondary)] mb-3.5">
          {formattedIndex}
        </div>

        {/* Display Title with hover character perturbation */}
        <ReactiveTitle
          text={activeProject.title}
          className="text-[44px] lg:text-[56px] xl:text-[62px] font-semibold tracking-[-0.035em] leading-[1.04] text-[var(--ink-primary)]"
        />

        {/* At most 2 compact mono metadata pills (ROLE / STACK and YEAR) */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
          <span
            className="font-mono-tech text-[10px] uppercase tracking-[0.12em] px-2.5 py-1 rounded-sm border"
            style={{
              backgroundColor: isDarkTheme ? '#18181B' : 'rgba(255, 255, 255, 0.78)',
              borderColor: isDarkTheme
                ? 'rgba(255, 255, 255, 0.10)'
                : 'rgba(20, 20, 20, 0.11)',
              color: 'var(--ink-secondary)',
            }}
          >
            {activeProject.role}
          </span>
          <span
            className="font-mono-tech text-[10px] uppercase tracking-[0.12em] px-2.5 py-1 rounded-sm border"
            style={{
              backgroundColor: isDarkTheme ? '#18181B' : 'rgba(255, 255, 255, 0.78)',
              borderColor: isDarkTheme
                ? 'rgba(255, 255, 255, 0.10)'
                : 'rgba(20, 20, 20, 0.11)',
              color: 'var(--ink-secondary)',
            }}
          >
            {activeProject.year}
          </span>
        </div>

        {/* Crisp rectangular hairline View case study CTA */}
        <div className="mt-7">
          <button
            type="button"
            onClick={() => {
              soundFX.tick(520);
              openCaseStudy(activeProject);
            }}
            className="group inline-flex items-center gap-2 h-10 px-5 rounded-sm text-[13px] font-medium tracking-[-0.01em] transition-all cursor-pointer active:scale-[0.98]"
            style={{
              backgroundColor: isDarkTheme ? '#1E1E22' : '#FFFFFF',
              color: isDarkTheme ? '#F4F4F5' : '#141414',
              border: isDarkTheme
                ? '1px solid rgba(255, 255, 255, 0.16)'
                : '1px solid rgba(20, 20, 20, 0.18)',
            }}
          >
            <span>View case study</span>
            <ArrowUpRight
              size={14}
              className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </button>
        </div>
      </div>

      {/* MOBILE (<= 768px): Vertical touch-friendly project cards with clean top clearance */}
      <div className="min-[769px]:hidden relative w-full h-full overflow-y-auto overflow-x-hidden no-scrollbar">
        {/* Subtle top fade mask under floating navbar */}
        <div
          className="pointer-events-none sticky top-0 left-0 right-0 h-20 z-10 -mb-20"
          style={{
            background:
              'linear-gradient(to bottom, var(--paper-bg) 45%, rgba(0, 0, 0, 0) 100%)',
          }}
        />

        <div className="relative z-0 max-w-[540px] mx-auto px-4 pt-24 pb-12 flex flex-col gap-5">
          <div className="flex items-center justify-between px-1 font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[var(--ink-secondary)]">
            <span>SELECTED WORKS</span>
            <span>{String(total).padStart(2, '0')} ARCHIVE</span>
          </div>

          {PROJECTS.map((proj) => (
            <article
              key={proj.id}
              onClick={() => {
                soundFX.tick(620);
                openCaseStudy(proj);
              }}
              className="rounded-xl p-3.5 transition-transform active:scale-[0.99] cursor-pointer"
              style={{
                backgroundColor: isDarkTheme ? '#18181B' : 'rgba(255, 255, 255, 0.85)',
                border: isDarkTheme
                  ? '1px solid rgba(255, 255, 255, 0.10)'
                  : '1px solid rgba(20, 20, 20, 0.10)',
              }}
            >
              <div className="w-full h-[184px] sm:h-[210px] mb-3.5">
                <ProjectArtworkCard
                  project={proj}
                  active={false}
                  isDarkTheme={isDarkTheme}
                />
              </div>

              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
                    {proj.indexLabel}
                  </div>
                  <h2 className="mt-1 text-[20px] font-semibold tracking-tight text-[var(--ink-primary)] leading-tight">
                    {proj.title}
                  </h2>
                </div>

                <div
                  className="w-10 h-10 shrink-0 rounded-lg flex items-center justify-center"
                  style={{
                    backgroundColor:
                      Boolean(proj.cardDark) || isDarkTheme ? '#1E1E22' : '#F7F6F2',
                    color: Boolean(proj.cardDark) || isDarkTheme ? '#F4F4F5' : '#141414',
                    border:
                      Boolean(proj.cardDark) || isDarkTheme
                        ? '1px solid rgba(255, 255, 255, 0.10)'
                        : '1px solid rgba(20, 20, 20, 0.10)',
                  }}
                >
                  <div className="scale-75">
                    <ProjectLogoMark
                      type={proj.logoType}
                      accent={proj.accent}
                      secondaryAccent={proj.secondaryAccent}
                      onDarkSurface={Boolean(proj.cardDark) || isDarkTheme}
                    />
                  </div>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className="font-mono-tech text-[9.5px] uppercase tracking-[0.1em] px-2 py-0.5 rounded-sm border"
                    style={{
                      backgroundColor: isDarkTheme ? '#1E1E22' : 'rgba(0, 0, 0, 0.03)',
                      borderColor: isDarkTheme
                        ? 'rgba(255, 255, 255, 0.10)'
                        : 'rgba(20, 20, 20, 0.10)',
                      color: 'var(--ink-secondary)',
                    }}
                  >
                    {proj.role}
                  </span>
                  <span
                    className="font-mono-tech text-[9.5px] uppercase tracking-[0.1em] px-2 py-0.5 rounded-sm border"
                    style={{
                      backgroundColor: isDarkTheme ? '#1E1E22' : 'rgba(0, 0, 0, 0.03)',
                      borderColor: isDarkTheme
                        ? 'rgba(255, 255, 255, 0.10)'
                        : 'rgba(20, 20, 20, 0.10)',
                      color: 'var(--ink-secondary)',
                    }}
                  >
                    {proj.year}
                  </span>
                </div>

                <span className="inline-flex items-center gap-1 font-mono-tech text-[10px] uppercase tracking-[0.1em] text-[var(--ink-primary)]">
                  View case study <ArrowUpRight size={12} />
                </span>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* INSPECTABLE PROJECT CASE STUDY MODAL */}
      {selectedProject && (
        <div
          className="fixed inset-0 z-[75] flex items-center justify-center p-4 sm:p-6"
          style={{ backgroundColor: 'var(--backdrop-dim)' }}
          onClick={closeCaseStudy}
        >
          <div
            className="relative w-full max-w-[660px] max-h-[90vh] overflow-y-auto no-scrollbar rounded-[20px] p-5 sm:p-8"
            style={{
              backgroundColor: isDarkTheme ? '#18181B' : '#FFFFFF',
              color: isDarkTheme ? '#F4F4F5' : '#141414',
              border: isDarkTheme
                ? '1px solid rgba(255, 255, 255, 0.10)'
                : '1px solid rgba(20, 20, 20, 0.10)',
              boxShadow: '0 30px 90px rgba(0, 0, 0, 0.35)',
            }}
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
                onClick={closeCaseStudy}
                aria-label="Close case study"
                className="w-8 h-8 rounded-sm flex items-center justify-center text-[var(--ink-primary)] hover:opacity-80 transition cursor-pointer"
                style={{
                  backgroundColor: isDarkTheme ? '#1E1E22' : 'rgba(20, 20, 20, 0.05)',
                  border: isDarkTheme
                    ? '1px solid rgba(255, 255, 255, 0.10)'
                    : '1px solid rgba(20, 20, 20, 0.08)',
                }}
              >
                <X size={15} />
              </button>
            </div>

            <div className="h-[200px] sm:h-[250px] mb-6">
              <ProjectArtworkCard
                project={selectedProject}
                active
                isDarkTheme={isDarkTheme}
              />
            </div>

            <div className="flex flex-wrap items-baseline justify-between gap-3 mb-3">
              <h2 className="text-[26px] sm:text-[34px] font-semibold tracking-tight text-[var(--ink-primary)]">
                {selectedProject.title}
              </h2>
              <span
                className="font-mono-tech text-[10.5px] uppercase px-2.5 py-1 rounded-sm text-[var(--ink-secondary)]"
                style={{
                  backgroundColor: isDarkTheme ? '#1E1E22' : 'rgba(20, 20, 20, 0.05)',
                  border: isDarkTheme
                    ? '1px solid rgba(255, 255, 255, 0.10)'
                    : '1px solid rgba(20, 20, 20, 0.08)',
                }}
              >
                {selectedProject.metrics}
              </span>
            </div>

            <p className="text-[14.5px] leading-[1.65] text-[var(--ink-secondary)] mb-6">
              {selectedProject.summary}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 py-4 border-t border-b border-[var(--border-hairline)] mb-6">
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
                  const prevProj = PROJECTS[prevIdx];
                  targetPosRef.current = prevIdx;
                  currentPosRef.current = prevIdx;
                  lastSoundIndexRef.current = prevIdx;
                  setRenderPos(prevIdx);
                  setActiveIndex(prevIdx);
                  openCaseStudy(prevProj);
                }}
                className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] uppercase text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
              >
                <ArrowLeft size={13} /> Prev Work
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
