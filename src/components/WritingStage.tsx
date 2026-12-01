import React, { useEffect, useRef, useState } from 'react';
import { BookOpen, X } from 'lucide-react';
import { PERSONAL_STARTER_ARTICLE } from '../data/siteData';
import { soundFX } from '../utils/sound';

export const WritingStage: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [activeSectionId, setActiveSectionId] = useState(
    PERSONAL_STARTER_ARTICLE.sections[0].id
  );
  const scrollSheetRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen]);

  const handleSheetScroll = () => {
    const container = scrollSheetRef.current;
    if (!container) return;
    const scrollTop = container.scrollTop;
    let current = PERSONAL_STARTER_ARTICLE.sections[0].id;
    for (const sec of PERSONAL_STARTER_ARTICLE.sections) {
      const el = container.querySelector(`#sec-${sec.id}`) as HTMLElement | null;
      if (el && el.offsetTop - 180 <= scrollTop) {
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
      container.scrollTo({ top: el.offsetTop - 90, behavior: 'smooth' });
      setActiveSectionId(id);
    }
  };

  return (
    <section className="relative w-full h-full overflow-hidden flex items-center justify-center select-none">
      {/* ===================================================================
          CENTERED 3D BOOKLET CARD (`01 / The personal starter`)
      =================================================================== */}
      <div className="perspective-1200 flex flex-col items-center">
        <div
          onMouseEnter={() => {
            soundFX.paperSwipe();
            setHovered(true);
          }}
          onMouseLeave={() => setHovered(false)}
          onClick={() => {
            soundFX.paperSwipe();
            setIsOpen(true);
          }}
          className="relative w-[290px] sm:w-[330px] h-[400px] sm:h-[440px] cursor-pointer preserve-3d transition-transform duration-350 ease-out"
          style={{
            transform: hovered
              ? 'rotateY(-18deg) rotateX(6deg) translateY(-6px)'
              : 'rotateY(-4deg) rotateX(2deg)',
          }}
        >
          {/* Peeking Inner White Pages fanning out on hover */}
          <div
            className="absolute inset-y-2 right-0 w-full rounded-r-[18px] rounded-l-[6px] bg-[#F5F4EE] border border-black/10 shadow-md origin-left transition-transform duration-350"
            style={{
              transform: hovered ? 'translateZ(-14px) translateX(15px) rotateY(8deg)' : 'translateZ(-6px) translateX(4px)',
            }}
          />
          <div
            className="absolute inset-y-1.5 right-0 w-full rounded-r-[18px] rounded-l-[6px] bg-[#FFFFFF] border border-black/10 shadow-md origin-left transition-transform duration-350"
            style={{
              transform: hovered ? 'translateZ(-7px) translateX(9px) rotateY(4deg)' : 'translateZ(-3px) translateX(2px)',
            }}
          >
            <div className="p-6 text-right font-mono-tech text-[9px] text-neutral-400">
              READ ISSUE →
            </div>
          </div>

          {/* Front Zine Cover */}
          <div className="relative z-10 w-full h-full rounded-r-[20px] rounded-l-[6px] bg-[#FAF9F5] text-[#141414] border border-black/12 shadow-[0_28px_60px_rgba(0,0,0,0.18)] p-7 sm:p-8 flex flex-col justify-between origin-left transition-transform duration-350"
            style={{
              transform: hovered ? 'rotateY(-10deg)' : 'rotateY(0deg)',
            }}
          >
            {/* Bookbinding Spine Crease along left edge */}
            <div className="pointer-events-none absolute inset-y-0 left-3 w-[1.5px] bg-black/8" />
            <div className="pointer-events-none absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-black/10 to-transparent rounded-l-[6px]" />

            {/* Top metadata */}
            <div className="pl-2 flex items-center justify-between font-mono-tech text-[10px] uppercase text-neutral-500">
              <span>MONOGRAPH ZINE</span>
              <span>{PERSONAL_STARTER_ARTICLE.readTime}</span>
            </div>

            {/* Oversized `01` Typography */}
            <div className="pl-2 my-auto">
              <div className="text-[96px] sm:text-[112px] font-semibold tracking-[-0.05em] leading-[0.88] text-neutral-900">
                {PERSONAL_STARTER_ARTICLE.number}
              </div>
              <h2 className="mt-4 text-[24px] sm:text-[27px] font-semibold tracking-tight leading-snug text-neutral-900">
                {PERSONAL_STARTER_ARTICLE.title}
              </h2>
              <p className="mt-2 text-[13px] leading-relaxed text-neutral-500 line-clamp-2">
                {PERSONAL_STARTER_ARTICLE.subtitle}
              </p>
            </div>

            {/* Bottom Cover Footer */}
            <div className="pl-2 pt-4 border-t border-neutral-200 flex items-center justify-between">
              <span className="font-mono-tech text-[10px] uppercase text-neutral-500">
                {PERSONAL_STARTER_ARTICLE.date}
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono-tech text-[10px] uppercase text-neutral-900 font-medium">
                <BookOpen size={12} />
                OPEN SHEET
              </span>
            </div>
          </div>
        </div>

        <div className="mt-7 font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[var(--ink-secondary)]">
          ISSUE 01 · CLICK BOOKLET TO OPEN READING SHEET
        </div>
      </div>

      {/* ===================================================================
          SCROLLABLE WHITE ARTICLE SHEET + STICKY LEFT TOC + PINNED RIGHT ×
      =================================================================== */}
      <div
        className={`fixed inset-0 z-[72] transition-all duration-450 ease-out ${
          isOpen
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 translate-y-12 pointer-events-none'
        }`}
        style={{ backgroundColor: 'var(--backdrop-dim)' }}
      >
        <div
          ref={scrollSheetRef}
          onScroll={handleSheetScroll}
          onWheel={(e) => e.stopPropagation()}
          className="relative w-full h-full overflow-y-auto bg-[#FFFFFF] text-[#151515] select-text"
        >
          {/* Pinned Right × Close Button */}
          <button
            type="button"
            onClick={() => {
              soundFX.paperSwipe();
              setIsOpen(false);
            }}
            aria-label="Close reading sheet"
            className="fixed top-6 right-6 sm:right-10 z-[80] w-11 h-11 rounded-full bg-neutral-100 hover:bg-neutral-900 text-neutral-900 hover:text-white border border-black/10 shadow-md flex items-center justify-center transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>

          <div className="max-w-[1160px] mx-auto px-6 sm:px-12 pt-24 pb-32 grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Sticky Left TABLE OF CONTENT Card */}
            <aside className="lg:col-span-4">
              <div className="lg:sticky lg:top-28 max-w-[270px] rounded-2xl bg-[#F8F7F3] border border-neutral-200/90 p-5">
                <div className="font-mono-tech text-[10px] uppercase tracking-[0.15em] text-neutral-400 mb-3.5">
                  TABLE OF CONTENT
                </div>
                <nav className="space-y-1">
                  {PERSONAL_STARTER_ARTICLE.sections.map((sec) => {
                    const active = activeSectionId === sec.id;
                    return (
                      <button
                        key={sec.id}
                        type="button"
                        onClick={() => scrollToSection(sec.id)}
                        className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-[13px] transition-colors duration-150 cursor-pointer ${
                          active
                            ? 'bg-neutral-900 text-white font-medium'
                            : 'text-neutral-600 hover:bg-neutral-200/60 hover:text-neutral-900'
                        }`}
                      >
                        <span
                          className={`font-mono-tech text-[10px] ${
                            active ? 'text-neutral-300' : 'text-neutral-400'
                          }`}
                        >
                          {sec.number}
                        </span>
                        <span className="truncate">{sec.heading}</span>
                      </button>
                    );
                  })}
                </nav>

                <div className="mt-5 pt-4 border-t border-neutral-200 flex items-center justify-between font-mono-tech text-[9.5px] uppercase text-neutral-400">
                  <span>CARTER OGUNSOLA</span>
                  <span>{PERSONAL_STARTER_ARTICLE.readTime}</span>
                </div>
              </div>
            </aside>

            {/* Editorial Single-Column Measure (~660px) */}
            <article className="lg:col-span-8 max-w-[660px]">
              <div className="flex items-center gap-3 font-mono-tech text-[11px] uppercase text-neutral-400 mb-4">
                <span>ISSUE {PERSONAL_STARTER_ARTICLE.number}</span>
                <span>·</span>
                <span>{PERSONAL_STARTER_ARTICLE.date}</span>
                <span>·</span>
                <span>{PERSONAL_STARTER_ARTICLE.readTime}</span>
              </div>

              <h1 className="text-[38px] sm:text-[52px] font-semibold tracking-[-0.035em] leading-[1.06] text-neutral-900">
                {PERSONAL_STARTER_ARTICLE.title}
              </h1>

              <p className="mt-5 text-[18px] sm:text-[20px] leading-[1.55] text-neutral-500 pb-10 border-b border-neutral-200">
                {PERSONAL_STARTER_ARTICLE.subtitle}
              </p>

              <div className="mt-12 space-y-14">
                {PERSONAL_STARTER_ARTICLE.sections.map((sec) => (
                  <section key={sec.id} id={`sec-${sec.id}`} className="scroll-mt-24">
                    <div className="font-mono-tech text-[10.5px] uppercase tracking-widest text-neutral-400 mb-2">
                      SECTION {sec.number}
                    </div>
                    <h2 className="text-[24px] sm:text-[28px] font-semibold tracking-tight text-neutral-900 mb-4">
                      {sec.heading}
                    </h2>

                    <div className="space-y-4 text-[16px] leading-[1.72] text-neutral-700">
                      {sec.paragraphs.map((p, i) => (
                        <p key={i}>{p}</p>
                      ))}
                    </div>

                    {sec.pullQuote && (
                      <blockquote className="my-7 pl-5 border-l-2 border-neutral-900 text-[18px] font-medium italic leading-[1.55] text-neutral-900">
                        “{sec.pullQuote}”
                      </blockquote>
                    )}
                  </section>
                ))}
              </div>

              {/* End Sign-off */}
              <div className="mt-16 pt-8 border-t border-neutral-200 flex items-center justify-between">
                <div>
                  <div className="font-handwriting text-[34px] text-neutral-900">
                    Carter Ogunsola
                  </div>
                  <div className="font-mono-tech text-[10px] uppercase text-neutral-400">
                    END OF MONOGRAPH 01
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="px-4 py-2 rounded-full bg-neutral-900 text-white font-mono-tech text-[10.5px] uppercase hover:bg-neutral-700 transition cursor-pointer"
                >
                  CLOSE ISSUE ×
                </button>
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
};
