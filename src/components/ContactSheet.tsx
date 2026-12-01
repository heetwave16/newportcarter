import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Eraser,
  ExternalLink,
  Mail,
  PenTool,
  RotateCcw,
  Send,
  Type,
} from 'lucide-react';
import { soundFX } from '../utils/sound';

const CONTACT_EMAIL = 'heet@heetmehta.dev';

const RE_TOPICS = [
  'Internship / GSoC',
  'Engineering collab',
  'Freelance / Build',
  'Just saying hi',
] as const;

type TopicOption = (typeof RE_TOPICS)[number];
type DeliveryState = 'idle' | 'sending' | 'sent' | 'fallback' | 'error';

interface StrokePoint {
  x: number;
  y: number;
}

function getContactEndpoint(): string {
  try {
    const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
    return env?.VITE_CONTACT_ENDPOINT?.trim() || '';
  } catch {
    return '';
  }
}

function formatCurrentLetterDate(): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Kolkata',
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    })
      .format(new Date())
      .toUpperCase();
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

function isDarkDocument(): boolean {
  if (typeof document === 'undefined') return false;
  const root = document.documentElement;
  return root.classList.contains('dark') || root.classList.contains('dark-theme');
}

export const ContactSheet: React.FC = () => {
  const [selectedTopics, setSelectedTopics] = useState<TopicOption[]>(['Internship / GSoC']);
  const [fromValue, setFromValue] = useState('');
  const [viaValue, setViaValue] = useState('');
  const [message, setMessage] = useState('');

  // Signature state: interactive freehand canvas by default, with optional typed signature mode
  const [sigMode, setSigMode] = useState<'draw' | 'type'>('draw');
  const [signatureText, setSignatureText] = useState('');
  const [hasDrawnInk, setHasDrawnInk] = useState(false);

  // Copy & delivery state
  const [emailCopied, setEmailCopied] = useState(false);
  const [letterCopied, setLetterCopied] = useState(false);
  const [deliveryState, setDeliveryState] = useState<DeliveryState>('idle');
  const [statusDetail, setStatusDetail] = useState<string>('');
  const [validationError, setValidationError] = useState<string>('');

  const letterDate = useMemo(() => formatCurrentLetterDate(), []);
  const endpointUrl = useMemo(() => getContactEndpoint(), []);

  // Freehand signature vector strokes so theme switches redraw cleanly
  const sigCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const strokesRef = useRef<StrokePoint[][]>([]);

  const redrawSignatureCanvas = useCallback(() => {
    const canvas = sigCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (strokesRef.current.length === 0) return;

    ctx.strokeStyle = isDarkDocument() ? '#F3F3F0' : '#141414';
    ctx.lineWidth = 2.1;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (const stroke of strokesRef.current) {
      if (stroke.length === 0) continue;
      ctx.beginPath();
      ctx.moveTo(stroke[0].x, stroke[0].y);
      if (stroke.length === 1) {
        ctx.lineTo(stroke[0].x + 0.1, stroke[0].y + 0.1);
      } else {
        for (let i = 1; i < stroke.length; i++) {
          ctx.lineTo(stroke[i].x, stroke[i].y);
        }
      }
      ctx.stroke();
    }
  }, []);

  // Keep canvas ink synchronized when switching light <-> dark mode
  useEffect(() => {
    redrawSignatureCanvas();
    if (typeof MutationObserver === 'undefined') return;
    const observer = new MutationObserver(() => {
      redrawSignatureCanvas();
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });
    return () => observer.disconnect();
  }, [redrawSignatureCanvas, sigMode]);

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>): StrokePoint | null => {
    const canvas = sigCanvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pt = getCanvasPoint(e);
    if (!pt) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    strokesRef.current.push([pt]);
    setHasDrawnInk(true);
    redrawSignatureCanvas();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const pt = getCanvasPoint(e);
    if (!pt) return;
    const activeStroke = strokesRef.current[strokesRef.current.length - 1];
    if (!activeStroke) return;
    activeStroke.push(pt);
    redrawSignatureCanvas();
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handleClearSignature = () => {
    soundFX.tick(540);
    if (sigMode === 'draw') {
      strokesRef.current = [];
      setHasDrawnInk(false);
      redrawSignatureCanvas();
    } else {
      setSignatureText('');
    }
  };

  const handleCopyEmail = () => {
    soundFX.tick(760);
    navigator.clipboard?.writeText(CONTACT_EMAIL).catch(() => {});
    setEmailCopied(true);
    window.setTimeout(() => setEmailCopied(false), 2000);
  };

  const toggleTopic = (topic: TopicOption) => {
    soundFX.tick(680);
    setSelectedTopics((prev) =>
      prev.includes(topic) ? prev.filter((item) => item !== topic) : [...prev, topic]
    );
  };

  const buildFormattedLetter = useCallback(() => {
    const topicsLine = selectedTopics.length > 0 ? selectedTopics.join(', ') : 'General Inquiry';
    const signOff =
      sigMode === 'type' && signatureText.trim()
        ? signatureText.trim()
        : fromValue.trim() || (hasDrawnInk ? '[Hand-signed]' : 'Reader');

    return [
      `DATE: ${letterDate}`,
      `TO: Heet Mehta <${CONTACT_EMAIL}>`,
      `RE: ${topicsLine}`,
      `FROM: ${fromValue.trim()}`,
      `VIA: ${viaValue.trim()}`,
      '',
      'Dear Heet,',
      '',
      message.trim(),
      '',
      'Sincerely,',
      signOff,
    ].join('\n');
  }, [fromValue, hasDrawnInk, letterDate, message, selectedTopics, sigMode, signatureText, viaValue]);

  const buildMailtoHref = useCallback(() => {
    const subjectLine =
      selectedTopics.length > 0
        ? `[Letter] ${selectedTopics.join(' / ')} — ${fromValue.trim() || 'Hello'}`
        : `[Letter] Hello from ${fromValue.trim() || 'a visitor'}`;
    const body = encodeURIComponent(buildFormattedLetter());
    return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subjectLine)}&body=${body}`;
  }, [buildFormattedLetter, fromValue, selectedTopics]);

  const handleCopyFormattedLetter = async () => {
    soundFX.tick(740);
    try {
      await navigator.clipboard?.writeText(buildFormattedLetter());
      setLetterCopied(true);
      window.setTimeout(() => setLetterCopied(false), 2400);
    } catch {
      setLetterCopied(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError('');

    if (!fromValue.trim() || !viaValue.trim() || !message.trim()) {
      soundFX.tick(420);
      setValidationError('Please complete FROM, VIA, and your message before sending.');
      return;
    }

    const payload = {
      date: letterDate,
      topics: selectedTopics,
      from: fromValue.trim(),
      via: viaValue.trim(),
      message: message.trim(),
      signatureMode: sigMode,
      signatureText: sigMode === 'type' ? signatureText.trim() : '',
      hasDrawnSignature: sigMode === 'draw' ? hasDrawnInk : false,
      sentAt: new Date().toISOString(),
    };

    if (!endpointUrl) {
      // No VITE_CONTACT_ENDPOINT configured — do not fake a network POST.
      soundFX.tick(640);
      try {
        await navigator.clipboard?.writeText(buildFormattedLetter());
        setLetterCopied(true);
      } catch {
        setLetterCopied(false);
      }
      setDeliveryState('fallback');
      setStatusDetail('NO ENDPOINT CONFIGURED · READY FOR MAILTO OR CLIPBOARD');
      return;
    }

    setDeliveryState('sending');
    setStatusDetail('DISPATCHING TO INBOX ENDPOINT…');
    soundFX.tick(700);

    try {
      const response = await fetch(endpointUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      soundFX.paperSwipe();
      setDeliveryState('sent');
      setStatusDetail('LETTER DISPATCHED · EXPECT ONE DIRECT REPLY');
    } catch {
      soundFX.tick(380);
      setDeliveryState('error');
      setStatusDetail('POST FAILED · USE COPY OR MAILTO FALLBACK BELOW');
    }
  };

  const resetForm = () => {
    soundFX.tick(620);
    setDeliveryState('idle');
    setStatusDetail('');
    setValidationError('');
    setLetterCopied(false);
    setMessage('');
    strokesRef.current = [];
    setHasDrawnInk(false);
    setSignatureText('');
    redrawSignatureCanvas();
  };

  const statusStripText = useMemo(() => {
    if (deliveryState === 'sending') return statusDetail || 'DISPATCHING LETTER…';
    if (deliveryState === 'sent') return statusDetail || 'DISPATCHED · ONE REPLY, NO NEWSLETTER';
    if (deliveryState === 'fallback') return statusDetail || 'NO ENDPOINT · USE COPY OR MAILTO';
    if (deliveryState === 'error') return statusDetail || 'DELIVERY ERROR · USE FALLBACK';
    return 'ONE REPLY, NO NEWSLETTER · READY TO SEND';
  }, [deliveryState, statusDetail]);

  return (
    <section
      onWheel={(e) => e.stopPropagation()}
      className="relative w-full h-full overflow-y-auto overflow-x-hidden pt-28 sm:pt-32 pb-28 px-4 sm:px-6 select-text"
    >
      {/* Top-Edge Gradient Fade Mask so scrolled content never collides behind floating navbar */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 right-0 h-28 z-30 bg-gradient-to-b from-[var(--paper-bg)] via-[var(--paper-bg)]/85 to-transparent"
      />

      <div className="relative max-w-[740px] mx-auto pt-3 min-[769px]:pt-4">
        {/* ===================================================================
            TOP-RIGHT PAPER-CLIPPED THERMAL RECEIPT (`HEET MEHTA : STATUS SLIP`)
            Strictly below floating navbar; stacked cleanly on <= 768px
        =================================================================== */}
        <aside
          aria-label="Status Slip"
          className="relative z-20 w-full max-w-[264px] ml-auto mb-6 min-[769px]:mb-0 min-[769px]:absolute min-[769px]:top-0 min-[769px]:right-4 rotate-[1deg] min-[769px]:rotate-[1.8deg] hover:rotate-0 transition-transform duration-300"
        >
          {/* Realistic Metallic SVG Paperclip gripping the top edge */}
          <svg
            aria-hidden="true"
            viewBox="0 0 36 74"
            className="absolute -top-5 left-6 w-6 h-12 min-[769px]:w-7 min-[769px]:h-14 z-30 drop-shadow-xs pointer-events-none"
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
              strokeWidth="1.15"
              strokeLinecap="round"
            />
          </svg>

          <div className="bg-[#F2EFE7] text-[#181816] border border-black/15 shadow-[0_14px_30px_rgba(0,0,0,0.11)] dark:bg-[#1E1E22] dark:text-[#F3F3F0] dark:border-[rgba(255,255,255,0.10)] dark:shadow-[0_18px_40px_rgba(0,0,0,0.52)] px-4 pt-5 pb-3.5 font-mono-tech">
            <div className="flex items-center justify-between gap-2 text-[10px] font-semibold tracking-wider border-b border-dashed border-neutral-400/80 dark:border-white/15 pb-2">
              <span className="truncate">HEET MEHTA : STATUS SLIP</span>
              <span className="text-[9px] text-neutral-500 dark:text-neutral-400 shrink-0">#IST</span>
            </div>

            <div className="py-2.5 space-y-1.5 text-[9.5px] leading-snug text-neutral-600 dark:text-neutral-400">
              <div className="flex items-center justify-between gap-2">
                <span className="shrink-0">STATUS:</span>
                <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700 dark:text-emerald-400 text-right">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                  <span>OPEN TO INTERNSHIPS</span>
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="shrink-0">BATCH:</span>
                <span className="text-neutral-900 dark:text-neutral-100 font-medium text-right">
                  NST TURING + IITM BS
                </span>
              </div>
              <div className="pt-1 border-t border-dotted border-black/15 dark:border-white/10">
                <div className="flex items-center justify-between gap-2">
                  <span className="shrink-0">LATEST PUSH</span>
                  <span className="text-neutral-500 dark:text-neutral-400">MAIN · 2H AGO</span>
                </div>
                <div className="mt-0.5 text-[9px] text-neutral-800 dark:text-neutral-200 truncate">
                  feat(desk): tactile craft + 3d pass
                </div>
              </div>
            </div>
          </div>

          {/* Serrated Thermal Receipt Bottom Edge */}
          <svg
            aria-hidden="true"
            viewBox="0 0 264 10"
            preserveAspectRatio="none"
            className="w-full h-2.5 block -mt-[1px] drop-shadow-[0_4px_4px_rgba(0,0,0,0.06)]"
          >
            <polygon
              className="fill-[#F2EFE7] dark:fill-[#1E1E22]"
              points="0,0 11,10 22,0 33,10 44,0 55,10 66,0 77,10 88,0 99,10 110,0 121,10 132,0 143,10 154,0 165,10 176,0 187,10 198,0 209,10 220,0 231,10 242,0 253,10 264,0"
            />
          </svg>
        </aside>

        {/* ===================================================================
            MAIN LINED STATIONERY EDITORIAL LETTER SHEET
        =================================================================== */}
        <article className="relative rounded-sm bg-[#FAF8F2] text-[#161614] border border-black/14 shadow-[0_24px_65px_rgba(0,0,0,0.11)] dark:bg-[#18181B] dark:text-[#F3F3F0] dark:border-[rgba(255,255,255,0.10)] dark:shadow-[0_28px_80px_rgba(0,0,0,0.62)] p-5 sm:p-10 md:p-11">
          {/* Subtle Architectural Corner Registration Marks */}
          <span
            aria-hidden="true"
            className="pointer-events-none hidden sm:block absolute top-3 left-3 w-2.5 h-2.5 border-t border-l border-black/20 dark:border-white/15"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none hidden sm:block absolute bottom-3 right-3 w-2.5 h-2.5 border-b border-r border-black/20 dark:border-white/15"
          />

          {/* Letterhead Header Block */}
          <header className="min-[769px]:pr-64 pb-6 border-b border-black/12 dark:border-[rgba(255,255,255,0.10)]">
            <div className="flex flex-wrap items-center gap-3">
              <div className="w-8 h-8 rounded-sm bg-[#141414] text-[#FAF8F2] dark:bg-[#1E1E22] dark:text-[#F3F3F0] dark:border dark:border-[rgba(255,255,255,0.14)] flex items-center justify-center font-mono-tech text-[11px] font-semibold tracking-tight shrink-0">
                HM
              </div>
              <div className="min-w-0">
                <div className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.14em] text-neutral-900 dark:text-[#F3F3F0]">
                  HEET MEHTA — PUNE, IN
                </div>
                <div className="font-mono-tech text-[9.5px] uppercase tracking-[0.12em] text-neutral-500 dark:text-neutral-400">
                  CORRESPONDENCE SHEET · FORM 01
                </div>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-2 h-8 px-3 rounded-sm bg-black/[0.045] hover:bg-black/[0.08] border border-black/12 text-neutral-800 dark:bg-[#1E1E22] dark:hover:bg-[#25252B] dark:border-[rgba(255,255,255,0.10)] dark:text-neutral-200 font-mono-tech text-[10.5px] transition-colors cursor-pointer max-w-full"
                title="Copy email address"
              >
                <Mail size={12} className="shrink-0 text-neutral-500 dark:text-neutral-400" />
                <span className="truncate">{CONTACT_EMAIL}</span>
                {emailCopied ? (
                  <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold shrink-0">
                    <Check size={11} />
                    <span>COPIED</span>
                  </span>
                ) : (
                  <Copy size={11} className="shrink-0 opacity-60" />
                )}
              </button>
            </div>
          </header>

          {deliveryState === 'sent' || deliveryState === 'fallback' ? (
            <div className="py-10 sm:py-12 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-sm border border-black/20 dark:border-[rgba(255,255,255,0.14)] bg-black/[0.03] dark:bg-[#1E1E22] font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-neutral-800 dark:text-neutral-200">
                {deliveryState === 'sent' ? (
                  <>
                    <Check size={12} className="text-emerald-600 dark:text-emerald-400" />
                    <span>DISPATCHED · {letterDate}</span>
                  </>
                ) : (
                  <>
                    <AlertCircle size={12} className="text-amber-600 dark:text-amber-400" />
                    <span>NO ENDPOINT CONFIGURED · LOCAL FALLBACK</span>
                  </>
                )}
              </div>

              {deliveryState === 'sent' ? (
                <div className="space-y-2.5">
                  <h2 className="text-[24px] sm:text-[28px] font-semibold tracking-tight text-neutral-900 dark:text-[#F5F5F2]">
                    Thank you, {fromValue.trim() || 'friend'}.
                  </h2>
                  <p className="text-[14.5px] leading-relaxed text-neutral-600 dark:text-neutral-300 max-w-lg">
                    Your letter has been delivered directly. One personal reply — never a newsletter.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  <h2 className="text-[22px] sm:text-[26px] font-semibold tracking-tight text-neutral-900 dark:text-[#F5F5F2]">
                    Ready to send via your mail client.
                  </h2>
                  <p className="text-[14px] leading-relaxed text-neutral-600 dark:text-neutral-300 max-w-xl">
                    No <code className="font-mono-tech text-[12px] px-1 py-0.5 rounded bg-black/[0.06] dark:bg-white/[0.08]">VITE_CONTACT_ENDPOINT</code> is configured in this build, so no fake network request was sent.
                    {letterCopied
                      ? ' Your formatted letter has been copied to your clipboard — open your mail app or paste it directly.'
                      : ' Use the buttons below to open your mail app or copy the formatted letter.'}
                  </p>
                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <a
                      href={buildMailtoHref()}
                      onClick={() => soundFX.tick(720)}
                      className="inline-flex items-center gap-2 h-10 px-5 rounded-sm bg-[#141414] text-[#FAF8F2] dark:bg-[#F3F3F0] dark:text-[#141414] font-mono-tech text-[11px] uppercase tracking-wider font-medium hover:opacity-90 transition cursor-pointer"
                    >
                      <ExternalLink size={13} />
                      <span>Open Mail App</span>
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyFormattedLetter}
                      className="inline-flex items-center gap-2 h-10 px-4 rounded-sm border border-black/15 bg-black/[0.03] hover:bg-black/[0.07] text-neutral-900 dark:bg-[#1E1E22] dark:hover:bg-[#26262C] dark:border-[rgba(255,255,255,0.10)] dark:text-[#F3F3F0] font-mono-tech text-[11px] uppercase tracking-wider transition cursor-pointer"
                    >
                      {letterCopied ? (
                        <>
                          <Check size={13} className="text-emerald-600 dark:text-emerald-400" />
                          <span>Letter Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy size={13} />
                          <span>Copy Letter</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}

              <div className="pt-4 border-t border-black/10 dark:border-[rgba(255,255,255,0.10)] flex flex-wrap items-center justify-between gap-4">
                <span className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-neutral-500 dark:text-neutral-400">
                  {statusStripText}
                </span>
                <div className="flex items-center gap-3">
                  {deliveryState === 'fallback' && (
                    <button
                      type="button"
                      onClick={() => {
                        soundFX.tick(640);
                        setDeliveryState('idle');
                        setStatusDetail('');
                      }}
                      className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-sm border border-black/15 dark:border-[rgba(255,255,255,0.10)] font-mono-tech text-[10.5px] uppercase text-neutral-700 dark:text-neutral-300 hover:bg-black/[0.04] dark:hover:bg-[#1E1E22] transition cursor-pointer"
                    >
                      <span>Back to Edit</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={resetForm}
                    className="inline-flex items-center gap-1.5 h-9 px-4 rounded-sm bg-[#141414] text-[#FAF8F2] dark:bg-[#F3F3F0] dark:text-[#141414] font-mono-tech text-[10.5px] uppercase cursor-pointer"
                  >
                    <RotateCcw size={11.5} />
                    <span>Write Another</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
              {/* Inline Mono Letter Fields */}
              <div className="space-y-3.5 font-mono-tech text-[11.5px] sm:text-[12px]">
                {/* DATE */}
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 pb-2 border-b border-black/10 dark:border-[rgba(255,255,255,0.08)]">
                  <span className="text-neutral-500 dark:text-neutral-400 uppercase tracking-[0.12em] w-14 shrink-0">
                    DATE:
                  </span>
                  <span className="text-neutral-900 dark:text-[#F3F3F0] font-medium">
                    {letterDate} · PUNE, IN
                  </span>
                </div>

                {/* DEAR HEET, */}
                <div className="pt-1 text-neutral-900 dark:text-[#F3F3F0] font-semibold tracking-[0.12em] uppercase">
                  DEAR HEET,
                </div>

                {/* RE: Checkboxes */}
                <div className="flex flex-col sm:flex-row sm:items-start gap-2 sm:gap-3 pb-2.5 border-b border-black/10 dark:border-[rgba(255,255,255,0.08)]">
                  <span className="text-neutral-500 dark:text-neutral-400 uppercase tracking-[0.12em] w-14 shrink-0 pt-0.5">
                    RE:
                  </span>
                  <div className="flex flex-wrap gap-x-4 gap-y-2 min-w-0">
                    {RE_TOPICS.map((topic) => {
                      const checked = selectedTopics.includes(topic);
                      return (
                        <button
                          key={topic}
                          type="button"
                          role="checkbox"
                          aria-checked={checked}
                          onClick={() => toggleTopic(topic)}
                          className={`inline-flex items-center gap-1.5 text-left text-[11.5px] tracking-normal font-mono-tech transition-colors cursor-pointer ${
                            checked
                              ? 'text-neutral-950 dark:text-[#F3F3F0] font-semibold'
                              : 'text-neutral-500 hover:text-neutral-800 dark:text-neutral-400 dark:hover:text-neutral-200'
                          }`}
                        >
                          <span
                            className={`inline-block shrink-0 ${
                              checked
                                ? 'text-neutral-950 dark:text-emerald-400'
                                : 'text-neutral-400 dark:text-neutral-500'
                            }`}
                          >
                            {checked ? '[x]' : '[ ]'}
                          </span>
                          <span>{topic}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* FROM & VIA */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                  <label className="flex items-baseline gap-2.5 pb-1.5 border-b border-black/20 focus-within:border-black dark:border-white/15 dark:focus-within:border-white/55 transition-colors min-w-0">
                    <span className="text-neutral-500 dark:text-neutral-400 uppercase tracking-[0.12em] shrink-0">
                      FROM:
                    </span>
                    <input
                      type="text"
                      required
                      value={fromValue}
                      onChange={(e) => {
                        setFromValue(e.target.value);
                        if (validationError) setValidationError('');
                      }}
                      placeholder="Name / Organization"
                      className="w-full min-w-0 bg-transparent font-sans text-[14.5px] text-neutral-900 placeholder:text-neutral-400/80 dark:text-[#F3F3F0] dark:placeholder:text-neutral-500 focus:outline-none"
                    />
                  </label>

                  <label className="flex items-baseline gap-2.5 pb-1.5 border-b border-black/20 focus-within:border-black dark:border-white/15 dark:focus-within:border-white/55 transition-colors min-w-0">
                    <span className="text-neutral-500 dark:text-neutral-400 uppercase tracking-[0.12em] shrink-0">
                      VIA:
                    </span>
                    <input
                      type="text"
                      inputMode="email"
                      required
                      value={viaValue}
                      onChange={(e) => {
                        setViaValue(e.target.value);
                        if (validationError) setValidationError('');
                      }}
                      placeholder="email@domain.com or @handle"
                      className="w-full min-w-0 bg-transparent font-sans text-[14.5px] text-neutral-900 placeholder:text-neutral-400/80 dark:text-[#F3F3F0] dark:placeholder:text-neutral-500 focus:outline-none"
                    />
                  </label>
                </div>
              </div>

              {/* Multi-Line Ruled Writing Area (genuine horizontal paper lines matching 36px line-height) */}
              <div className="pt-1">
                <label htmlFor="letter-body" className="sr-only">
                  Letter message
                </label>
                <textarea
                  id="letter-body"
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    if (validationError) setValidationError('');
                  }}
                  placeholder="Write your note here — what you're building, an internship/GSoC idea, or a hard problem worth talking through..."
                  className="w-full min-h-[180px] leading-[36px] py-0 bg-transparent bg-local text-[15px] text-neutral-900 placeholder:text-neutral-400/80 dark:text-[#F3F3F0] dark:placeholder:text-neutral-500 focus:outline-none resize-y [background-size:100%_36px] [background-image:repeating-linear-gradient(to_bottom,transparent_0px,transparent_35px,rgba(20,20,18,0.14)_35px,rgba(20,20,18,0.14)_36px)] dark:[background-image:repeating-linear-gradient(to_bottom,transparent_0px,transparent_35px,rgba(255,255,255,0.10)_35px,rgba(255,255,255,0.10)_36px)]"
                />
              </div>

              {/* Validation or Network Error Banner */}
              {(validationError || deliveryState === 'error') && (
                <div className="p-3 rounded-sm border border-red-500/35 bg-red-500/[0.06] dark:bg-red-500/[0.10] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <p className="font-mono-tech text-[10.5px] text-red-700 dark:text-red-300">
                    {validationError ||
                      'Could not reach the configured contact endpoint. Your letter is intact — use a fallback below.'}
                  </p>
                  {deliveryState === 'error' && (
                    <div className="flex items-center gap-2 shrink-0">
                      <a
                        href={buildMailtoHref()}
                        onClick={() => soundFX.tick(700)}
                        className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-sm bg-[#141414] text-[#FAF8F2] dark:bg-[#F3F3F0] dark:text-[#141414] font-mono-tech text-[10px] uppercase cursor-pointer"
                      >
                        <ExternalLink size={10.5} />
                        <span>Mailto</span>
                      </a>
                      <button
                        type="button"
                        onClick={handleCopyFormattedLetter}
                        className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-sm border border-black/15 dark:border-white/15 font-mono-tech text-[10px] uppercase text-neutral-800 dark:text-neutral-200 cursor-pointer"
                      >
                        <Copy size={10.5} />
                        <span>{letterCopied ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Bottom Row: Sincerely + Interactive Signature Line + Sharp Rectangular Send CTA */}
              <div className="pt-4 border-t border-black/12 dark:border-[rgba(255,255,255,0.10)] space-y-4">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                  {/* Sincerely + Signature Pad / Typed Signature */}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <span className="font-mono-tech text-[11px] text-neutral-700 dark:text-neutral-300">
                        Sincerely,
                      </span>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            soundFX.tick(660);
                            setSigMode((m) => (m === 'draw' ? 'type' : 'draw'));
                          }}
                          className="inline-flex items-center gap-1 font-mono-tech text-[9.5px] uppercase text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white transition-colors cursor-pointer"
                        >
                          {sigMode === 'draw' ? <Type size={10.5} /> : <PenTool size={10.5} />}
                          <span>{sigMode === 'draw' ? 'Type instead' : 'Draw ink'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleClearSignature}
                          className="inline-flex items-center gap-1 font-mono-tech text-[9.5px] uppercase text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white transition-colors cursor-pointer"
                        >
                          <Eraser size={10.5} />
                          <span>Clear</span>
                        </button>
                      </div>
                    </div>

                    {sigMode === 'draw' ? (
                      <div className="relative w-full max-w-[300px] border-b border-dashed border-black/30 dark:border-white/25 bg-black/[0.02] dark:bg-[#1E1E22]/60 rounded-t-sm">
                        {!hasDrawnInk && (
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 flex items-center justify-center font-handwriting text-[22px] text-neutral-400/70 dark:text-neutral-500/80 select-none"
                          >
                            sign here
                          </span>
                        )}
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute left-2 bottom-1.5 font-mono-tech text-[11px] text-neutral-400 dark:text-neutral-500"
                        >
                          ×
                        </span>
                        <canvas
                          ref={sigCanvasRef}
                          width={300}
                          height={64}
                          aria-label="Freehand signature pad"
                          onPointerDown={handlePointerDown}
                          onPointerMove={handlePointerMove}
                          onPointerUp={handlePointerEnd}
                          onPointerCancel={handlePointerEnd}
                          className="relative z-10 block w-full h-[64px] cursor-crosshair touch-none"
                        />
                      </div>
                    ) : (
                      <div className="relative w-full max-w-[300px]">
                        <input
                          type="text"
                          value={signatureText}
                          onChange={(e) => setSignatureText(e.target.value)}
                          placeholder="sign here"
                          aria-label="Typed signature"
                          className="w-full py-1 pl-5 bg-transparent border-b border-dashed border-black/30 dark:border-white/25 font-handwriting text-[30px] leading-tight text-neutral-900 placeholder:text-neutral-400/70 dark:text-[#F3F3F0] dark:placeholder:text-neutral-500 focus:outline-none"
                        />
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute left-1 bottom-2 font-mono-tech text-[11px] text-neutral-400 dark:text-neutral-500"
                        >
                          ×
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Sharp Rectangular High-Contrast Send Button */}
                  <button
                    type="submit"
                    disabled={deliveryState === 'sending'}
                    className="group w-full md:w-auto inline-flex items-center justify-center gap-2.5 h-11 px-7 rounded-none bg-[#141414] text-[#FAF8F2] dark:bg-[#F3F3F0] dark:text-[#141414] font-mono-tech text-[11.5px] font-semibold uppercase tracking-[0.12em] border border-[#141414] dark:border-[#F3F3F0] shadow-[0_10px_24px_rgba(0,0,0,0.16)] dark:shadow-[0_10px_28px_rgba(0,0,0,0.45)] hover:opacity-90 active:scale-[0.99] disabled:opacity-60 transition-all cursor-pointer shrink-0"
                  >
                    <span>{deliveryState === 'sending' ? 'Sending…' : 'Send it'}</span>
                    <Send
                      size={13}
                      className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </button>
                </div>

                {/* Status Strip */}
                <div className="pt-2.5 border-t border-black/8 dark:border-[rgba(255,255,255,0.08)] flex flex-wrap items-center justify-between gap-2 font-mono-tech text-[9.5px] uppercase tracking-[0.14em] text-neutral-500 dark:text-neutral-400">
                  <span>{statusStripText}</span>
                  <span>
                    {endpointUrl ? 'POST ENDPOINT ACTIVE' : 'MAILTO / CLIPBOARD READY'}
                  </span>
                </div>
              </div>
            </form>
          )}
        </article>
      </div>
    </section>
  );
};
