import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, X } from 'lucide-react';
import { PERSONAL_STARTER_ARTICLE } from '../data/siteData';
import { ArticleSection } from '../types';
import { soundFX } from '../utils/sound';

export interface WritingBooklet {
  slug: string;
  aliases: string[];
  category: string;
  author: string;
  number: string;
  title: string;
  shortLabel: string;
  subtitle: string;
  date: string;
  readTime: string;
  sections: ArticleSection[];
}

const BOOKLETS: WritingBooklet[] = [
  {
    slug: 'the-personal-starter',
    aliases: ['personal-starter', '01', '1'],
    category: 'MONOGRAPH ZINE',
    author: 'Carter Ogunsola',
    ...PERSONAL_STARTER_ARTICLE,
    shortLabel: 'Personal starter',
  },
  {
    slug: 'zero-copy-ui-pipelines',
    aliases: ['zero-copy', 'pipelines', '02', '2'],
    category: 'SYSTEMS NOTE',
    author: 'Heet Mehta',
    number: '02',
    title: 'Zero-copy UI pipelines',
    shortLabel: 'Zero-copy UI',
    subtitle:
      'Keeping interactive WebGL and DOM stages locked at 120Hz by eliminating per-frame allocations on the hot path.',
    date: 'MARCH 2026',
    readTime: '7 MIN READ',
    sections: [
      {
        id: 'hot-path-allocations',
        number: '01',
        heading: 'Where frame budgets actually vanish',
        paragraphs: [
          'Most sluggish interfaces are not bottlenecked by arithmetic — they are bottlenecked by garbage collection pauses caused by allocating fresh objects, arrays, and closures sixty to one hundred twenty times every second.',
          'When a pointer move handler constructs a new vector object or triggers a React state setter on every raw sensor tick, the browser spends more time sweeping nursery heaps than rasterizing pixels.',
        ],
        pullQuote:
          'Frame time is a strict real-time deadline; any allocation inside requestAnimationFrame is a gamble with the collector.',
      },
      {
        id: 'typed-array-scratchpads',
        number: '02',
        heading: 'Typed-array scratchpads & refs',
        paragraphs: [
          'By keeping physics coordinates, spring velocities, and particle buffers inside pre-allocated Float32Array slabs or mutable ref structs, an entire simulation loop can run without producing a single heap object.',
          'React stays responsible for structural transitions — mounting routes, opening case studies, switching themes — while imperative refs drive the continuous 60/120fps motion layer.',
        ],
      },
      {
        id: 'raf-scheduling',
        number: '03',
        heading: 'Coalescing input & lazy boundaries',
        paragraphs: [
          'Heavy runtimes like Three.js should never sit on the critical initial path of a landing view. Splitting WebGL stages behind dynamic import() boundaries keeps the root bundle lean and Time-to-Interactive predictable.',
          'Once mounted, coalescing wheel and pointer events into a single animation frame guarantees deterministic spring integration regardless of display refresh rate.',
        ],
        pullQuote:
          'The fastest code is the bundle you defer until the visitor actually asks for that room.',
      },
      {
        id: 'measuring-before-caching',
        number: '04',
        heading: 'Measure before caching',
        paragraphs: [
          'Every optimization starts with a real trace: PerformanceObserver LCP entries, frame-delta histograms, and bundle chunk maps. Guessing bottlenecks invites accidental complexity; instrumentation keeps the architecture honest.',
        ],
      },
    ],
  },
  {
    slug: 'deterministic-state-machines',
    aliases: ['state-machines', 'fsm', '03', '3'],
    category: 'ARCHITECTURE',
    author: 'Heet Mehta',
    number: '03',
    title: 'Deterministic state machines',
    shortLabel: 'State machines',
    subtitle:
      'Why URL-synchronized finite state charts beat boolean soup in multi-stage creative interfaces.',
    date: 'APRIL 2026',
    readTime: '5 MIN READ',
    sections: [
      {
        id: 'boolean-soup-failure',
        number: '01',
        heading: 'The hidden cost of boolean soup',
        paragraphs: [
          'Three independent booleans — isCovering, isHolding, isRevealing — quietly allow eight states when only four are physically valid. Under rapid clicks or browser back navigation, impossible combinations inevitably surface.',
          'Encoding transitions as an explicit enum phase paired with a single lock guard and tracked timer handles turns race conditions into unreachable states.',
        ],
      },
      {
        id: 'url-as-state',
        number: '02',
        heading: 'Treating the URL as first-class state',
        paragraphs: [
          'Deep-linking a modal, an active Lab experiment, or an essay section means the browser location bar is part of the state machine, not an afterthought.',
          'Synchronizing pushState and popstate cleanly — and checking whether the path already matches before pushing — prevents duplicate history stacks and keeps Back/Forward navigation lossless.',
        ],
        pullQuote:
          'If refreshing the page or hitting the Back button loses your place, the router is incomplete.',
      },
      {
        id: 'cancellation-and-timers',
        number: '03',
        heading: 'Cancellation & timer hygiene',
        paragraphs: [
          'Every scheduled transition callback must be cancellable. Storing timeout IDs in a ref and sweeping them inside popstate and unmount effects guarantees stale transitions never overwrite newer user intent.',
        ],
      },
      {
        id: 'testing-transitions',
        number: '04',
        heading: 'Invariants over snapshots',
        paragraphs: [
          'When routes, curtains, and deep-linked overlays obey clear invariants — idle before lock, clean timer teardown, idempotent URL sync — the interface feels effortless precisely because edge cases cannot compound.',
        ],
      },
    ],
  },
];

export interface WritingStageProps {
  initialSlug?: string | null;
  onSlugChange?: (slug: string | null) => void;
}

interface SlugMatch {
  bookletIndex: number;
  sectionId: string | null;
}

function resolveSlugMatch(slug: string | null | undefined): SlugMatch | null {
  if (!slug) return null;
  const normalized = slug.trim().toLowerCase();

  for (let i = 0; i < BOOKLETS.length; i += 1) {
    const b = BOOKLETS[i];
    if (
      b.slug.toLowerCase() === normalized ||
      b.number.toLowerCase() === normalized ||
      b.aliases.some((alias) => alias.toLowerCase() === normalized)
    ) {
      return { bookletIndex: i, sectionId: null };
    }
    const matchedSection = b.sections.find(
      (sec) => sec.id.toLowerCase() === normalized
    );
    if (matchedSection) {
      return { bookletIndex: i, sectionId: matchedSection.id };
    }
  }

  return null;
}

export const WritingStage: React.FC<WritingStageProps> = ({
  initialSlug,
  onSlugChange,
}) => {
  const initialMatch = useMemo(() => resolveSlugMatch(initialSlug), [initialSlug]);

  const [activeBookletIndex, setActiveBookletIndex] = useState<number>(
    () => initialMatch?.bookletIndex ?? 0
  );
  const [isOpen, setIsOpen] = useState<boolean>(() => Boolean(initialSlug));
  const [hovered, setHovered] = useState(false);
  const [activeSectionId, setActiveSectionId] = useState<string>(
    () =>
      initialMatch?.sectionId ??
      BOOKLETS[initialMatch?.bookletIndex ?? 0].sections[0].id
  );
  const [highlightedSectionId, setHighlightedSectionId] = useState<string | null>(
    () => initialMatch?.sectionId ?? null
  );
  const scrollSheetRef = useRef<HTMLDivElement | null>(null);

  const activeBooklet = BOOKLETS[activeBookletIndex] ?? BOOKLETS[0];

  const selectBooklet = useCallback((index: number) => {
    const safeIdx = ((index % BOOKLETS.length) + BOOKLETS.length) % BOOKLETS.length;
    soundFX.tick(680);
    setActiveBookletIndex(safeIdx);
    setActiveSectionId(BOOKLETS[safeIdx].sections[0].id);
    setHighlightedSectionId(null);
  }, []);

  const openArticle = useCallback(
    (indexOverride?: number) => {
      const targetIndex =
        typeof indexOverride === 'number' ? indexOverride : activeBookletIndex;
      const booklet = BOOKLETS[targetIndex] ?? BOOKLETS[0];
      soundFX.paperSwipe();
      setActiveBookletIndex(targetIndex);
      setActiveSectionId(booklet.sections[0].id);
      setHighlightedSectionId(null);
      setIsOpen(true);
      onSlugChange?.(booklet.slug);
      window.setTimeout(() => {
        scrollSheetRef.current?.scrollTo({ top: 0, behavior: 'auto' });
      }, 20);
    },
    [activeBookletIndex, onSlugChange]
  );

  const closeArticle = useCallback(() => {
    soundFX.paperSwipe();
    setIsOpen(false);
    setHighlightedSectionId(null);
    onSlugChange?.(null);
  }, [onSlugChange]);

  // Sync open/booklet/section state when initialSlug changes from deep links or popstate
  useEffect(() => {
    if (!initialSlug) {
      setIsOpen(false);
      setHighlightedSectionId(null);
      return;
    }

    const match = resolveSlugMatch(initialSlug);
    const targetIdx = match?.bookletIndex ?? 0;
    const booklet = BOOKLETS[targetIdx] ?? BOOKLETS[0];

    setActiveBookletIndex(targetIdx);
    setIsOpen(true);

      if (match?.sectionId) {
      setActiveSectionId(match.sectionId);
      setHighlightedSectionId(match.sectionId);
      const timer = window.setTimeout(() => {
        const container = scrollSheetRef.current;
        const el = container?.querySelector(
          `#sec-${match.sectionId}`
        ) as HTMLElement | null;
        if (container && el) {
          const top =
            el.getBoundingClientRect().top -
            container.getBoundingClientRect().top +
            container.scrollTop;
          container.scrollTo({
            top: Math.max(0, top - 64),
            behavior: 'smooth',
          });
        }
      }, 95);
      return () => window.clearTimeout(timer);
    }

    setActiveSectionId(booklet.sections[0].id);
    setHighlightedSectionId(null);
    const timer = window.setTimeout(() => {
      scrollSheetRef.current?.scrollTo({ top: 0, behavior: 'auto' });
    }, 40);
    return () => window.clearTimeout(timer);
  }, [initialSlug]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        closeArticle();
      } else if (!isOpen && e.key === 'ArrowRight') {
        selectBooklet(activeBookletIndex + 1);
      } else if (!isOpen && e.key === 'ArrowLeft') {
        selectBooklet(activeBookletIndex - 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeBookletIndex, closeArticle, isOpen, selectBooklet]);

  const handleSheetScroll = () => {
    const container = scrollSheetRef.current;
    if (!container) return;
    const containerTop = container.getBoundingClientRect().top;
    let current = activeBooklet.sections[0].id;
    for (const sec of activeBooklet.sections) {
      const el = container.querySelector(`#sec-${sec.id}`) as HTMLElement | null;
      if (el && el.getBoundingClientRect().top - containerTop <= 150) {
        current = sec.id;
      }
    }
    setActiveSectionId(current);
  };

  const scrollToSection = (id: string) => {
    const container = scrollSheetRef.current;
    if (!container) return;
    const el = container.querySelector(`#sec-${id}`) as HTMLElement | null;
    if (el) {
      soundFX.tick(640);
      const top =
        el.getBoundingClientRect().top -
        container.getBoundingClientRect().top +
        container.scrollTop;
      container.scrollTo({ top: Math.max(0, top - 64), behavior: 'smooth' });
      setActiveSectionId(id);
      setHighlightedSectionId(id);
      onSlugChange?.(id);
    }
  };

  const prevBooklet = BOOKLETS[(activeBookletIndex - 1 + BOOKLETS.length) % BOOKLETS.length];
  const nextBooklet = BOOKLETS[(activeBookletIndex + 1) % BOOKLETS.length];

  return (
    <section className="relative w-full h-full overflow-y-auto overflow-x-hidden flex flex-col items-center justify-center pt-24 pb-16 px-4 select-none">
      {/* ===================================================================
          ISSUE SWITCHER BAR (01 / 02 / 03)
      =================================================================== */}
      <div className="mb-6 flex flex-wrap items-center justify-center gap-1.5">
        {BOOKLETS.map((b, idx) => {
          const active = idx === activeBookletIndex;
          return (
            <button
              key={b.slug}
              type="button"
              onClick={() => selectBooklet(idx)}
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-sm border font-mono-tech text-[10px] uppercase tracking-wider transition-colors cursor-pointer ${
                active
                  ? 'bg-[#141414] dark:bg-[#F3F3F0] text-white dark:text-[#141414] border-transparent'
                  : 'bg-[var(--surface-elevated)] dark:bg-[#18181B] text-[var(--ink-secondary)] border-[var(--border-hairline)] dark:border-white/10 hover:text-[var(--ink-primary)]'
              }`}
            >
              <span className={active ? 'opacity-70' : 'opacity-50'}>{b.number}</span>
              <span>{b.shortLabel}</span>
            </button>
          );
        })}
      </div>

      {/* ===================================================================
          CENTERED MULTI-PAGE 3D BOOKLET CARD
      =================================================================== */}
      <div className="perspective-1200 flex flex-col items-center">
        <div
          onMouseEnter={() => {
            soundFX.paperSwipe();
            setHovered(true);
          }}
          onMouseLeave={() => setHovered(false)}
          onClick={() => openArticle()}
          className="relative w-[285px] sm:w-[330px] h-[390px] sm:h-[435px] cursor-pointer preserve-3d transition-transform duration-350 ease-out"
          style={{
            transform: hovered
              ? 'rotateY(-18deg) rotateX(5deg) translateY(-6px)'
              : 'rotateY(-4deg) rotateX(2deg)',
          }}
        >
          {/* Sheet 3 (Deepest layered paper page) */}
          <div
            className="absolute inset-y-2.5 right-0 w-full rounded-r-[18px] rounded-l-[6px] bg-[#ECEAE2] dark:bg-[#141417] border border-black/10 dark:border-white/10 shadow-[0_14px_28px_rgba(0,0,0,0.12)] dark:shadow-[0_14px_28px_rgba(0,0,0,0.45)] origin-left transition-transform duration-350 ease-out"
            style={{
              transform: hovered
                ? 'translateZ(-21px) translateX(22px) rotateY(11deg)'
                : 'translateZ(-9px) translateX(6px) rotateY(1.5deg)',
            }}
          />

          {/* Sheet 2 (Middle layered paper page) */}
          <div
            className="absolute inset-y-2 right-0 w-full rounded-r-[18px] rounded-l-[6px] bg-[#F4F3EC] dark:bg-[#18181B] border border-black/10 dark:border-white/10 shadow-[0_12px_24px_rgba(0,0,0,0.10)] dark:shadow-[0_12px_24px_rgba(0,0,0,0.4)] origin-left transition-transform duration-350 ease-out"
            style={{
              transform: hovered
                ? 'translateZ(-14px) translateX(15px) rotateY(7.5deg)'
                : 'translateZ(-6px) translateX(4px) rotateY(0.8deg)',
            }}
          >
            <div className="p-6 flex flex-col gap-2 opacity-35">
              <div className="h-[1px] w-16 ml-auto bg-neutral-400 dark:bg-neutral-500" />
              <div className="h-[1px] w-10 ml-auto bg-neutral-400 dark:bg-neutral-500" />
            </div>
          </div>

          {/* Sheet 1 (Innermost peeking paper sheet with real printed mini-text exposed through notch & fan) */}
          <div
            className="absolute inset-y-1 right-0 w-full rounded-r-[18px] rounded-l-[6px] bg-[#FAF9F4] dark:bg-[#1B1B1F] border border-black/10 dark:border-white/10 shadow-[0_10px_22px_rgba(0,0,0,0.09)] dark:shadow-[0_10px_22px_rgba(0,0,0,0.38)] origin-left transition-transform duration-350 ease-out overflow-hidden"
            style={{
              transform: hovered
                ? 'translateZ(-7px) translateX(8px) rotateY(4deg)'
                : 'translateZ(-3px) translateX(2px)',
            }}
          >
            {/* Top-right fanned header */}
            <div className="p-6 text-right font-mono-tech text-[9px] text-neutral-400 dark:text-neutral-500">
              READ ISSUE {activeBooklet.number} →
            </div>

            {/* Real printed editorial mini-text positioned behind the right-edge die-cut thumb notch */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 w-[132px] text-right select-none"
            >
              <div className="font-mono-tech text-[6.5px] uppercase tracking-[0.14em] text-neutral-500/80 dark:text-neutral-400/75">
                §{activeBooklet.sections[0]?.number ?? '01'} · P.01
              </div>
              <div className="mt-0.5 font-sans text-[7px] font-medium leading-[1.3] text-neutral-700/85 dark:text-neutral-300/80 line-clamp-2">
                {activeBooklet.sections[0]?.heading}
              </div>
              <p className="mt-1 font-sans text-[6px] leading-[1.35] text-neutral-500/80 dark:text-neutral-400/75 line-clamp-4">
                {activeBooklet.sections[0]?.paragraphs[0]}
              </p>
            </div>

            {/* Subtle ruled editorial footer lines visible on fan */}
            <div className="pointer-events-none absolute bottom-6 right-6 left-10 flex items-center justify-between font-mono-tech text-[7px] uppercase tracking-widest text-neutral-400/70 dark:text-neutral-500/70">
              <span>{activeBooklet.author}</span>
              <span>{activeBooklet.sections.length} SEC</span>
            </div>
          </div>

          {/* Front Zine Cover (wrapped so drop-shadow follows the die-cut thumb notch silhouette) */}
          <div
            className="relative z-10 w-full h-full origin-left transition-transform duration-350 ease-out drop-shadow-[0_24px_42px_rgba(0,0,0,0.16)] dark:drop-shadow-[0_24px_46px_rgba(0,0,0,0.55)]"
            style={{
              transform: hovered ? 'rotateY(-11deg)' : 'rotateY(0deg)',
            }}
          >
            <div
              className="relative w-full h-full rounded-r-[20px] rounded-l-[6px] bg-[#FAF9F5] dark:bg-[#1E1E22] text-[#141414] dark:text-[#F3F3F0] border border-black/12 dark:border-white/10 p-7 sm:p-8 flex flex-col justify-between overflow-hidden"
              style={{
                maskImage:
                  'radial-gradient(circle 19px at 100% 50%, transparent 18.25px, black 19.25px)',
                WebkitMaskImage:
                  'radial-gradient(circle 19px at 100% 50%, transparent 18.25px, black 19.25px)',
              }}
            >
              {/* Bookbinding Spine Crease along left edge */}
              <div className="pointer-events-none absolute inset-y-0 left-3 w-[1.5px] bg-black/8 dark:bg-white/10" />
              <div className="pointer-events-none absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-black/10 dark:from-black/45 to-transparent rounded-l-[6px]" />

              {/* Top metadata */}
              <div className="pl-2 flex items-center justify-between font-mono-tech text-[10px] uppercase text-neutral-500 dark:text-neutral-400">
                <span>{activeBooklet.category}</span>
                <span>{activeBooklet.readTime}</span>
              </div>

              {/* Oversized Issue Number Typography */}
              <div className="pl-2 pr-3 my-auto">
                <div className="text-[92px] sm:text-[108px] font-semibold tracking-[-0.05em] leading-[0.88] text-neutral-900 dark:text-neutral-100">
                  {activeBooklet.number}
                </div>
                <h2 className="mt-4 text-[23px] sm:text-[26px] font-semibold tracking-tight leading-snug text-neutral-900 dark:text-neutral-100">
                  {activeBooklet.title}
                </h2>
                <p className="mt-2 text-[13px] leading-relaxed text-neutral-500 dark:text-neutral-400 line-clamp-2">
                  {activeBooklet.subtitle}
                </p>
              </div>

              {/* Bottom Cover Footer */}
              <div className="pl-2 pt-4 border-t border-neutral-200 dark:border-white/10 flex items-center justify-between">
                <span className="font-mono-tech text-[10px] uppercase text-neutral-500 dark:text-neutral-400">
                  {activeBooklet.date}
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono-tech text-[10px] uppercase text-neutral-900 dark:text-neutral-100 font-medium">
                  <BookOpen size={12} />
                  OPEN SHEET
                </span>
              </div>
            </div>

            {/* Subtle die-cut paper edge hairline along the right-edge semi-circular thumb notch */}
            <svg
              aria-hidden="true"
              viewBox="0 0 21 42"
              className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 w-[21px] h-[42px] text-black/16 dark:text-white/15"
              fill="none"
            >
              <path
                d="M 20.5 2 A 19 19 0 0 0 20.5 40"
                stroke="currentColor"
                strokeWidth="1"
              />
            </svg>
          </div>
        </div>

        {/* Tiny ○ pagination dot centered below the booklet */}
        <div
          className="mt-4 flex items-center justify-center gap-2"
          aria-label="Booklet pagination"
        >
          {BOOKLETS.map((b, idx) => {
            const active = idx === activeBookletIndex;
            return (
              <button
                key={b.slug}
                type="button"
                onClick={() => selectBooklet(idx)}
                aria-label={`Select issue ${b.number}: ${b.shortLabel}`}
                aria-current={active ? 'true' : undefined}
                className="p-0.5 flex items-center justify-center cursor-pointer focus:outline-none"
              >
                <span
                  className={`block rounded-full transition-all duration-200 ${
                    active
                      ? 'w-[7px] h-[7px] border border-neutral-900/80 dark:border-neutral-100/85 bg-transparent'
                      : 'w-[5px] h-[5px] border border-neutral-400/55 dark:border-neutral-500/55 hover:border-neutral-700 dark:hover:border-neutral-300 bg-transparent'
                  }`}
                />
              </button>
            );
          })}
        </div>

        <div className="mt-3 flex items-center gap-4 font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[var(--ink-secondary)] text-center">
          <button
            type="button"
            onClick={() => selectBooklet(activeBookletIndex - 1)}
            aria-label="Previous booklet"
            className="p-1.5 rounded-sm border border-[var(--border-hairline)] dark:border-white/10 hover:text-[var(--ink-primary)] transition cursor-pointer"
          >
            <ArrowLeft size={12} />
          </button>
          <span>
            ISSUE {activeBooklet.number} OF 0{BOOKLETS.length} · CLICK TO READ
          </span>
          <button
            type="button"
            onClick={() => selectBooklet(activeBookletIndex + 1)}
            aria-label="Next booklet"
            className="p-1.5 rounded-sm border border-[var(--border-hairline)] dark:border-white/10 hover:text-[var(--ink-primary)] transition cursor-pointer"
          >
            <ArrowRight size={12} />
          </button>
        </div>
      </div>

      {/* ===================================================================
          SCROLLABLE PAPER ARTICLE SHEET + MARGIN TOC + DETACHED MARGIN ×
      =================================================================== */}
      <div
        ref={scrollSheetRef}
        onScroll={handleSheetScroll}
        onWheel={(e) => e.stopPropagation()}
        onClick={(e) => {
          if (e.target === e.currentTarget) closeArticle();
        }}
        className={`fixed inset-0 z-[72] overflow-y-auto overflow-x-hidden bg-[#D5D4CE]/94 dark:bg-[#0B0B0E]/94 backdrop-blur-[2px] transition-all duration-450 ease-out ${
          isOpen
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 translate-y-12 pointer-events-none'
        }`}
      >
        {/* Detached Square × Close Button floating in the grey margin outside the white article sheet & below GlobalChrome utility bar */}
        <button
          type="button"
          onClick={closeArticle}
          aria-label="Close reading sheet"
          className="fixed top-20 right-3.5 sm:top-24 sm:right-6 lg:right-8 z-[80] w-9 h-9 rounded-sm bg-[#F1EFE8] dark:bg-[#1E1E22] hover:bg-neutral-900 dark:hover:bg-[#F3F3F0] text-neutral-900 dark:text-neutral-100 hover:text-white dark:hover:text-[#141414] border border-black/14 dark:border-white/12 shadow-[0_6px_18px_rgba(0,0,0,0.10)] dark:shadow-[0_8px_24px_rgba(0,0,0,0.45)] flex items-center justify-center transition-colors cursor-pointer"
        >
          <X size={16} />
        </button>

        {/* Outer Grey Margin Framing */}
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) closeArticle();
          }}
          className="min-h-full w-full pt-[128px] pb-10 px-3 sm:pt-24 sm:pb-12 sm:pl-8 sm:pr-20 lg:px-20 flex justify-center items-start"
        >
          {/* Bounded White Article Sheet sitting inside the grey margin */}
          <div className="relative w-full max-w-[1040px] rounded-sm bg-[#FAF9F5] dark:bg-[#18181B] text-[#151515] dark:text-[#F3F3F0] border border-black/10 dark:border-white/10 shadow-[0_24px_75px_rgba(0,0,0,0.16)] dark:shadow-[0_28px_90px_rgba(0,0,0,0.72)] select-text overflow-x-clip">
            {/* Subtle Paper Grain Overlay inside Reading Sheet */}
            <div className="paper-grain absolute inset-0 pointer-events-none z-0 opacity-75 rounded-sm" />

            <div className="relative z-10 px-6 sm:px-12 pt-12 sm:pt-16 pb-24 grid grid-cols-1 lg:grid-cols-12 gap-10">
              {/* Sticky Left Margin TABLE OF CONTENT (Ultra-lightweight: 10px mono, faint hairline border, tiny active dot) */}
              <aside className="lg:col-span-4">
                <div className="lg:sticky lg:top-24 max-w-[240px] bg-transparent">
                  <div className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-neutral-400 dark:text-neutral-500 mb-3 pb-2 border-b border-black/[0.08] dark:border-white/[0.08]">
                    TABLE OF CONTENT · {activeBooklet.number}
                  </div>
                  <nav className="space-y-1 border-l border-black/[0.08] dark:border-white/[0.08] pl-3">
                    {activeBooklet.sections.map((sec) => {
                      const active = activeSectionId === sec.id;
                      return (
                        <button
                          key={sec.id}
                          type="button"
                          onClick={() => scrollToSection(sec.id)}
                          className={`group w-full flex items-center gap-2.5 py-1 bg-transparent text-left font-mono-tech text-[10px] uppercase tracking-[0.12em] transition-colors duration-200 cursor-pointer ${
                            active
                              ? 'text-neutral-950 dark:text-[#F3F3F0] font-medium'
                              : 'text-neutral-400 dark:text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300'
                          }`}
                        >
                          <span
                            className={`w-[5px] h-[5px] rounded-full shrink-0 transition-all duration-200 ${
                              active
                                ? 'bg-neutral-950 dark:bg-[#F3F3F0] scale-100 opacity-100'
                                : 'bg-neutral-400/40 dark:bg-neutral-500/40 scale-75 opacity-35 group-hover:opacity-75'
                            }`}
                          />
                          <span className="opacity-55">{sec.number}</span>
                          <span className="truncate">{sec.heading}</span>
                        </button>
                      );
                    })}
                  </nav>

                  <div className="mt-5 pt-3 border-t border-black/[0.08] dark:border-white/[0.08] flex items-center justify-between font-mono-tech text-[9.5px] uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
                    <span>{activeBooklet.author}</span>
                    <span>{activeBooklet.readTime}</span>
                  </div>
                </div>
              </aside>

            {/* Editorial Single-Column Measure (~660px) */}
            <article className="lg:col-span-8 max-w-[660px]">
              <div className="flex flex-wrap items-center gap-3 font-mono-tech text-[11px] uppercase text-neutral-400 dark:text-neutral-500 mb-4">
                <span>ISSUE {activeBooklet.number}</span>
                <span>·</span>
                <span>{activeBooklet.date}</span>
                <span>·</span>
                <span>{activeBooklet.readTime}</span>
              </div>

              <h1 className="text-[36px] sm:text-[50px] font-semibold tracking-[-0.035em] leading-[1.06] text-neutral-900 dark:text-neutral-100">
                {activeBooklet.title}
              </h1>

              <p className="mt-5 text-[18px] sm:text-[20px] leading-[1.55] text-neutral-500 dark:text-neutral-400 pb-10 border-b border-neutral-200 dark:border-white/10">
                {activeBooklet.subtitle}
              </p>

              <div className="mt-12 space-y-14">
                {activeBooklet.sections.map((sec) => {
                  const isHighlighted = highlightedSectionId === sec.id;
                  return (
                    <section
                      key={sec.id}
                      id={`sec-${sec.id}`}
                      className={`scroll-mt-28 transition-colors duration-300 ${
                        isHighlighted
                          ? 'rounded-xl p-5 -mx-5 bg-black/[0.03] dark:bg-white/[0.04] border border-black/10 dark:border-white/10'
                          : ''
                      }`}
                    >
                      <div className="font-mono-tech text-[10.5px] uppercase tracking-widest text-neutral-400 dark:text-neutral-500 mb-2">
                        SECTION {sec.number}
                      </div>
                      <h2 className="text-[24px] sm:text-[28px] font-semibold tracking-tight text-neutral-900 dark:text-neutral-100 mb-4">
                        {sec.heading}
                      </h2>

                      <div className="space-y-4 text-[16px] leading-[1.72] text-neutral-700 dark:text-neutral-300">
                        {sec.paragraphs.map((p, i) => (
                          <p key={i}>{p}</p>
                        ))}
                      </div>

                      {sec.pullQuote && (
                        <blockquote className="my-7 pl-5 border-l-2 border-neutral-900 dark:border-white/35 text-[18px] font-medium italic leading-[1.55] text-neutral-900 dark:text-neutral-100">
                          “{sec.pullQuote}”
                        </blockquote>
                      )}
                    </section>
                  );
                })}
              </div>

              {/* End Sign-off + Issue Navigation */}
              <div className="mt-16 pt-8 border-t border-neutral-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="font-handwriting text-[34px] text-neutral-900 dark:text-neutral-100">
                    {activeBooklet.author}
                  </div>
                  <div className="font-mono-tech text-[10px] uppercase text-neutral-400 dark:text-neutral-500">
                    END OF MONOGRAPH {activeBooklet.number}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      openArticle(
                        (activeBookletIndex - 1 + BOOKLETS.length) % BOOKLETS.length
                      )
                    }
                    className="px-3 py-2 rounded-sm border border-black/12 dark:border-white/10 font-mono-tech text-[10px] uppercase text-neutral-700 dark:text-neutral-300 hover:text-neutral-950 dark:hover:text-white transition cursor-pointer"
                  >
                    ← {prevBooklet.number}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      openArticle((activeBookletIndex + 1) % BOOKLETS.length)
                    }
                    className="px-3 py-2 rounded-sm border border-black/12 dark:border-white/10 font-mono-tech text-[10px] uppercase text-neutral-700 dark:text-neutral-300 hover:text-neutral-950 dark:hover:text-white transition cursor-pointer"
                  >
                    {nextBooklet.number} →
                  </button>
                  <button
                    type="button"
                    onClick={closeArticle}
                    className="px-4 py-2 rounded-sm bg-neutral-900 dark:bg-[#F3F3F0] text-white dark:text-[#141414] font-mono-tech text-[10.5px] uppercase hover:bg-neutral-700 dark:hover:bg-white transition cursor-pointer"
                  >
                    CLOSE ×
                  </button>
                </div>
              </div>
            </article>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
