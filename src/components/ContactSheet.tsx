import React, { useRef, useState } from 'react';
import { Check, Copy, Eraser, PenTool, Send } from 'lucide-react';
import { soundFX } from '../utils/sound';

export const ContactSheet: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('Product Launch / WebGL');
  const [message, setMessage] = useState('');
  const [signatureText, setSignatureText] = useState('');
  const [drawMode, setDrawMode] = useState(false);
  const [copied, setCopied] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // Drawable signature pad
  const sigCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);

  const clearCanvas = () => {
    const c = sigCanvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    ctx?.clearRect(0, 0, c.width, c.height);
  };

  const handleCopyEmail = () => {
    soundFX.tick(760);
    navigator.clipboard?.writeText('hello@carterogunsola.com').catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    soundFX.paperSwipe();
    setSubmitted(true);
  };

  return (
    <section
      onWheel={(e) => e.stopPropagation()}
      className="relative w-full h-full overflow-y-auto pt-24 pb-28 px-4 sm:px-6 select-text"
    >
      <div className="relative max-w-[680px] mx-auto">
        {/* ===================================================================
            PAPER-CLIPPED RECEIPT (`CARTER OGUNSOLA : PRESS`)
        =================================================================== */}
        <div className="relative sm:absolute sm:-top-4 sm:right-5 z-20 mb-5 sm:mb-0 w-[255px] ml-auto rotate-[2.2deg] hover:rotate-0 transition-transform duration-300">
          {/* Realistic Metallic SVG Paperclip straddling the top edge */}
          <svg
            viewBox="0 0 36 74"
            className="hidden sm:block absolute -top-6 left-7 w-7 h-14 z-30 drop-shadow-xs pointer-events-none"
            fill="none"
          >
            <path
              d="M10 22 V56 C10 64 26 64 26 56 V14 C26 5 6 5 6 14 V48"
              stroke="#525252"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <path
              d="M10 22 V56 C10 64 26 64 26 56 V14"
              stroke="#D4D4D4"
              strokeWidth="1.1"
              strokeLinecap="round"
            />
          </svg>

          <div className="bg-[#F1EFE8] text-[#181816] border border-black/15 shadow-[0_14px_30px_rgba(0,0,0,0.12)] px-4 pt-5 pb-4 font-mono-tech">
            <div className="text-[10.5px] font-semibold tracking-wider border-b border-dashed border-neutral-400 pb-2">
              CARTER OGUNSOLA : PRESS
            </div>
            <div className="py-2.5 space-y-1 text-[9.5px] text-neutral-600">
              <div className="flex justify-between">
                <span>DISPATCH</span>
                <span className="text-neutral-900">#0094-NY</span>
              </div>
              <div className="flex justify-between">
                <span>BOOKING</span>
                <span className="text-emerald-700 font-semibold">Q2 / Q3 OPEN</span>
              </div>
              <div className="flex justify-between">
                <span>TIMEZONE</span>
                <span>EST (UTC-5)</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopyEmail}
              className="mt-1 w-full py-1.5 px-2.5 rounded bg-black/6 hover:bg-black/12 flex items-center justify-between text-[9.5px] text-neutral-900 transition cursor-pointer"
            >
              <span className="truncate">hello@carterogunsola.com</span>
              {copied ? <Check size={11} className="text-emerald-600" /> : <Copy size={11} />}
            </button>
          </div>

          {/* Perforated Zigzag Receipt Bottom Edge */}
          <svg
            viewBox="0 0 255 10"
            preserveAspectRatio="none"
            className="w-full h-2.5 block -mt-[1px]"
          >
            <polygon
              fill="#F1EFE8"
              points="0,0 10,10 20,0 30,10 40,0 50,10 60,0 70,10 80,0 90,10 100,0 110,10 120,0 130,10 140,0 150,10 160,0 170,10 180,0 190,10 200,0 210,10 220,0 230,10 240,0 255,10 255,0"
            />
          </svg>
        </div>

        {/* ===================================================================
            MAIN STATIONERY LETTER SHEET
        =================================================================== */}
        <div className="relative rounded-[24px] bg-[#FAF9F5] text-[#151515] border border-black/12 shadow-[0_26px_70px_rgba(0,0,0,0.12)] p-7 sm:p-11">
          <div className="sm:pr-64 pb-7 border-b border-neutral-200">
            <div className="font-mono-tech text-[10.5px] uppercase tracking-[0.16em] text-neutral-400">
              CORRESPONDENCE SHEET · FORM 01
            </div>
            <h1 className="mt-2 text-[32px] sm:text-[40px] font-semibold tracking-[-0.03em] leading-[1.08] text-neutral-900">
              Write a letter.
            </h1>
            <p className="mt-2 text-[14px] leading-relaxed text-neutral-500">
              Tell me about what you&apos;re building, timeline, or wild prototype idea. Every note lands directly on my desk.
            </p>
          </div>

          {submitted ? (
            <div className="py-16 text-center space-y-4">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border-2 border-emerald-700 text-emerald-800 font-mono-tech text-[11px] uppercase tracking-widest -rotate-2">
                ✓ POSTMARKED &amp; DISPATCHED
              </div>
              <h2 className="text-[26px] font-semibold text-neutral-900">
                Thank you, {name || 'friend'}.
              </h2>
              <p className="max-w-md mx-auto text-[14.5px] text-neutral-600">
                Your letter has been filed in the studio inbox. Expect a thoughtful reply within 24–48 hours.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setMessage('');
                }}
                className="mt-4 px-5 py-2 rounded-full bg-neutral-900 text-white font-mono-tech text-[10.5px] uppercase cursor-pointer"
              >
                WRITE ANOTHER LETTER
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-7 space-y-6">
              {/* Lined Row 1: Name & Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block font-mono-tech text-[10px] uppercase text-neutral-400 mb-1">
                    01 / YOUR NAME
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (!signatureText) setSignatureText(e.target.value);
                    }}
                    placeholder="Ada Lovelace"
                    className="w-full py-2 bg-transparent border-b border-neutral-300 focus:border-neutral-900 text-[15px] text-neutral-900 placeholder:text-neutral-300 focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block font-mono-tech text-[10px] uppercase text-neutral-400 mb-1">
                    02 / RETURN ADDRESS (EMAIL)
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ada@analytical.engine"
                    className="w-full py-2 bg-transparent border-b border-neutral-300 focus:border-neutral-900 text-[15px] text-neutral-900 placeholder:text-neutral-300 focus:outline-none transition-colors"
                  />
                </div>
              </div>

              {/* Inquiry Type Pills */}
              <div>
                <label className="block font-mono-tech text-[10px] uppercase text-neutral-400 mb-2.5">
                  03 / SUBJECT MATTER
                </label>
                <div className="flex flex-wrap gap-2">
                  {[
                    'Product Launch / WebGL',
                    'Design Engineering',
                    'Interactive Prototype',
                    'Advisory / Say Hello',
                  ].map((item) => {
                    const active = subject === item;
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => {
                          soundFX.tick(680);
                          setSubject(item);
                        }}
                        className={`px-3.5 py-1.5 rounded-full text-[12.5px] font-medium transition cursor-pointer ${
                          active
                            ? 'bg-neutral-900 text-white'
                            : 'bg-neutral-200/70 text-neutral-600 hover:bg-neutral-200'
                        }`}
                      >
                        {item}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Lined Stationery Textarea */}
              <div>
                <label className="block font-mono-tech text-[10px] uppercase text-neutral-400 mb-1.5">
                  04 / THE MESSAGE
                </label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Dear Carter, we're crafting a new flagship release this spring and..."
                  className="w-full lined-stationery leading-[36px] py-1 bg-transparent text-[15px] text-neutral-900 placeholder:text-neutral-300 focus:outline-none resize-none"
                />
              </div>

              {/* Signature Field + Send it CTA */}
              <div className="pt-4 border-t border-neutral-200 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="font-mono-tech text-[10px] uppercase text-neutral-400">
                      05 / SIGNATURE
                    </label>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setDrawMode((d) => !d)}
                        className="inline-flex items-center gap-1 font-mono-tech text-[9.5px] uppercase text-neutral-500 hover:text-neutral-900 cursor-pointer"
                      >
                        <PenTool size={10.5} />
                        <span>{drawMode ? 'Type Name' : 'Draw Ink'}</span>
                      </button>
                      {drawMode && (
                        <button
                          type="button"
                          onClick={clearCanvas}
                          className="inline-flex items-center gap-1 font-mono-tech text-[9.5px] uppercase text-neutral-400 hover:text-neutral-900 cursor-pointer"
                        >
                          <Eraser size={10.5} />
                          <span>Clear</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {drawMode ? (
                    <canvas
                      ref={sigCanvasRef}
                      width={280}
                      height={68}
                      onPointerDown={(e) => {
                        drawingRef.current = true;
                        const c = sigCanvasRef.current;
                        const ctx = c?.getContext('2d');
                        if (!c || !ctx) return;
                        const r = c.getBoundingClientRect();
                        ctx.strokeStyle = '#141414';
                        ctx.lineWidth = 2;
                        ctx.lineCap = 'round';
                        ctx.beginPath();
                        ctx.moveTo(e.clientX - r.left, e.clientY - r.top);
                      }}
                      onPointerMove={(e) => {
                        if (!drawingRef.current) return;
                        const c = sigCanvasRef.current;
                        const ctx = c?.getContext('2d');
                        if (!c || !ctx) return;
                        const r = c.getBoundingClientRect();
                        ctx.lineTo(e.clientX - r.left, e.clientY - r.top);
                        ctx.stroke();
                      }}
                      onPointerUp={() => {
                        drawingRef.current = false;
                      }}
                      className="w-[280px] h-[68px] rounded-xl bg-white border border-dashed border-neutral-300 cursor-crosshair"
                    />
                  ) : (
                    <div className="relative">
                      <input
                        type="text"
                        value={signatureText}
                        onChange={(e) => setSignatureText(e.target.value)}
                        placeholder="Sign here..."
                        className="w-full py-1 bg-transparent border-b border-dashed border-neutral-400 font-handwriting text-[32px] text-neutral-900 placeholder:text-neutral-300 focus:outline-none"
                      />
                      <span className="absolute left-0 bottom-2 text-neutral-400 text-[12px] pointer-events-none">
                        ×
                      </span>
                    </div>
                  )}
                </div>

                {/* Primary CTA: `Send it` */}
                <button
                  type="submit"
                  className="group inline-flex items-center justify-center gap-2.5 h-12 px-7 rounded-full bg-[#171717] text-white text-[14px] font-medium shadow-[0_12px_30px_rgba(0,0,0,0.2)] hover:scale-[1.03] active:scale-[0.98] transition-all cursor-pointer shrink-0"
                >
                  <span>Send it</span>
                  <Send
                    size={14}
                    className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};
