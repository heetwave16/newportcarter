import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useResolvedTheme } from '../../context/ThemeContext';
import { soundFX } from '../../utils/sound';

export const PidTuningDemo: React.FC = () => {
  const isDark = useResolvedTheme();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [kp, setKp] = useState<number>(28);
  const [ki, setKi] = useState<number>(2.5);
  const [kd, setKd] = useState<number>(7.5);
  const [overshootPct, setOvershootPct] = useState<number>(0);
  const [settlingSec, setSettlingSec] = useState<number>(0);
  const [massOffsetPx, setMassOffsetPx] = useState<number>(0);

  const physRef = useRef({
    pos: 0, // -1 .. +1 (0 = setpoint)
    vel: 0,
    integral: 0,
    prevErr: 0,
    dragging: false,
    trace: new Array<number>(240).fill(0),
    impulsePeak: 0,
    impulseStart: 0,
    settledAt: 0,
    impulseSign: 1,
  });

  const paramsRef = useRef({ kp, ki, kd });
  paramsRef.current = { kp, ki, kd };

  const triggerStep = useCallback((initialPos = -0.85) => {
    soundFX.detentClick(960);
    const p = physRef.current;
    p.pos = initialPos;
    p.vel = 0;
    p.integral = 0;
    p.prevErr = -initialPos;
    p.impulsePeak = 0;
    p.impulseStart = performance.now();
    p.settledAt = 0;
    p.impulseSign = initialPos < 0 ? 1 : -1;
  }, []);

  useEffect(() => {
    triggerStep(-0.8);
  }, [triggerStep]);

  useEffect(() => {
    let raf = 0;
    const dt = 1 / 60;

    const tick = () => {
      const p = physRef.current;
      const { kp: P, ki: I, kd: D } = paramsRef.current;

      if (!p.dragging) {
        const err = 0 - p.pos;
        p.integral = Math.max(-2, Math.min(2, p.integral + err * dt));
        const deriv = (err - p.prevErr) / dt;
        p.prevErr = err;

        const force = P * err + I * p.integral + D * deriv;
        p.vel += force * dt;
        p.vel *= 0.992;
        p.pos += p.vel * dt;
        p.pos = Math.max(-1.35, Math.min(1.35, p.pos));

        // Measure overshoot past setpoint
        const past = p.pos * p.impulseSign;
        if (past > p.impulsePeak) {
          p.impulsePeak = past;
          setOvershootPct(Math.round(Math.max(0, past) * 100));
        }

        if (p.settledAt === 0 && Math.abs(p.pos) < 0.025 && Math.abs(p.vel) < 0.08) {
          p.settledAt = performance.now();
          setSettlingSec(Number(((p.settledAt - p.impulseStart) / 1000).toFixed(2)));
        }
      }

      p.trace.push(p.pos);
      if (p.trace.length > 240) p.trace.shift();
      setMassOffsetPx(Math.round(p.pos * 120));

      // Draw oscilloscope
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const dpr = Math.min(window.devicePixelRatio || 1, 2);
          const w = canvas.clientWidth;
          const h = canvas.clientHeight;
          if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
            canvas.width = w * dpr;
            canvas.height = h * dpr;
          }
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.clearRect(0, 0, w, h);

          // Center setpoint dashed line
          const midY = h / 2;
          ctx.save();
          ctx.setLineDash([4, 4]);
          ctx.strokeStyle = isDark ? 'rgba(232,230,225,0.22)' : 'rgba(20,20,20,0.22)';
          ctx.beginPath();
          ctx.moveTo(0, midY);
          ctx.lineTo(w, midY);
          ctx.stroke();
          ctx.restore();

          // Signal trace
          ctx.beginPath();
          for (let i = 0; i < p.trace.length; i++) {
            const x = (i / (p.trace.length - 1)) * w;
            const y = midY - p.trace[i] * (h * 0.38);
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = '#f59e0b';
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isDark]);

  const handleTrackPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const updateFromClientX = (clientX: number) => {
      const norm = ((clientX - rect.left) / rect.width) * 2 - 1;
      const clamped = Math.max(-1, Math.min(1, norm));
      const p = physRef.current;
      p.pos = clamped;
      p.vel = 0;
      p.integral = 0;
      p.prevErr = -clamped;
    };

    physRef.current.dragging = true;
    updateFromClientX(e.clientX);

    const onMove = (ev: PointerEvent) => updateFromClientX(ev.clientX);
    const onUp = () => {
      const p = physRef.current;
      p.dragging = false;
      p.impulsePeak = 0;
      p.impulseStart = performance.now();
      p.settledAt = 0;
      p.impulseSign = p.pos < 0 ? 1 : -1;
      setOvershootPct(0);
      setSettlingSec(0);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  return (
    <div className="w-full h-full flex flex-col items-center justify-center px-4 sm:px-8 pt-20 pb-20 overflow-y-auto no-scrollbar">
      <div
        className={`w-full max-w-[820px] rounded-[4px] border transition-colors ${
          isDark
            ? 'bg-[#1b1b1a] border-white/10 text-[#e8e6e1]'
            : 'bg-[#f9f8f4] border-black/12 text-[#141414]'
        } shadow-[0_2px_6px_rgba(0,0,0,0.08),0_14px_36px_rgba(0,0,0,0.08)]`}
      >
        {/* Header + Presets */}
        <div
          className={`px-4 py-3 border-b flex flex-wrap items-center justify-between gap-2 ${
            isDark ? 'border-white/10' : 'border-black/10'
          }`}
        >
          <div className="font-mono-tech text-[10px] uppercase tracking-wider flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-500" />
            <span>PID SPRING-DAMPER TUNING BENCH</span>
          </div>
          <div className="flex items-center gap-1.5">
            {[
              { label: 'Underdamped', p: 42, i: 3, d: 2.2 },
              { label: 'Critical', p: 28, i: 2, d: 10.5 },
              { label: 'Overdamped', p: 16, i: 0.5, d: 16 },
            ].map((pr) => (
              <button
                key={pr.label}
                type="button"
                onClick={() => {
                  setKp(pr.p);
                  setKi(pr.i);
                  setKd(pr.d);
                  triggerStep(-0.85);
                }}
                className={`px-2 py-1 rounded-[3px] font-mono-tech text-[9.5px] uppercase cursor-pointer transition-colors ${
                  isDark
                    ? 'bg-[#232321] text-[#c9c7c1] hover:bg-[#2e2e2b]'
                    : 'bg-black/[0.05] text-[#444] hover:bg-black/[0.1]'
                }`}
              >
                {pr.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => triggerStep(-0.9)}
              className="px-2.5 py-1 rounded-[3px] font-mono-tech text-[9.5px] uppercase bg-amber-500 text-black font-semibold cursor-pointer hover:bg-amber-400 transition-colors"
            >
              STEP IMPULSE
            </button>
          </div>
        </div>

        {/* Physical Mass Track */}
        <div className="px-5 pt-5 pb-3">
          <div className="flex justify-between font-mono-tech text-[9.5px] uppercase text-[var(--ink-muted)] mb-2">
            <span>DRAG MASS BLOCK TO PERTURB SETPOINT</span>
            <span>
              OVERSHOOT: <strong className="text-amber-500">{overshootPct}%</strong> · SETTLING:{' '}
              <strong>{settlingSec > 0 ? `${settlingSec}s` : '--'}</strong>
            </span>
          </div>
          <div
            onPointerDown={handleTrackPointerDown}
            className={`relative h-14 rounded-[3px] border flex items-center justify-center cursor-ew-resize select-none ${
              isDark ? 'bg-[#121211] border-white/10' : 'bg-[#ecebe5] border-black/10'
            }`}
          >
            {/* Setpoint center tick */}
            <div className="absolute top-0 bottom-0 left-1/2 w-[1px] bg-amber-500/50" />
            <div
              className="w-11 h-9 rounded-[4px] bg-[#141414] dark:bg-[#e8e6e1] text-[#f9f8f4] dark:text-[#141414] border border-amber-500/70 shadow-md flex items-center justify-center font-mono-tech text-[10px] font-semibold"
              style={{ transform: `translateX(${massOffsetPx}px)` }}
            >
              1kg
            </div>
          </div>
        </div>

        {/* Live Oscilloscope */}
        <div className="px-5 pb-4">
          <div
            className={`w-full h-[155px] rounded-[3px] border overflow-hidden ${
              isDark ? 'bg-[#121211] border-white/10' : 'bg-white border-black/10'
            }`}
          >
            <canvas ref={canvasRef} className="w-full h-full block" />
          </div>
        </div>

        {/* Kp / Ki / Kd Sliders */}
        <div
          className={`px-5 py-4 border-t grid grid-cols-1 sm:grid-cols-3 gap-4 ${
            isDark ? 'border-white/10 bg-[#161615]' : 'border-black/10 bg-[#f2f1ec]'
          }`}
        >
          <label className="flex flex-col gap-1.5">
            <span className="flex justify-between font-mono-tech text-[10px] uppercase">
              <span>PROPORTIONAL (Kp)</span>
              <span className="font-semibold tabular-nums">{kp.toFixed(1)}</span>
            </span>
            <input
              type="range"
              min={4}
              max={60}
              step={1}
              value={kp}
              onChange={(e) => setKp(Number(e.target.value))}
              className="accent-amber-500 cursor-pointer"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="flex justify-between font-mono-tech text-[10px] uppercase">
              <span>INTEGRAL (Ki)</span>
              <span className="font-semibold tabular-nums">{ki.toFixed(1)}</span>
            </span>
            <input
              type="range"
              min={0}
              max={12}
              step={0.5}
              value={ki}
              onChange={(e) => setKi(Number(e.target.value))}
              className="accent-amber-500 cursor-pointer"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="flex justify-between font-mono-tech text-[10px] uppercase">
              <span>DERIVATIVE (Kd)</span>
              <span className="font-semibold tabular-nums">{kd.toFixed(1)}</span>
            </span>
            <input
              type="range"
              min={0}
              max={20}
              step={0.5}
              value={kd}
              onChange={(e) => setKd(Number(e.target.value))}
              className="accent-amber-500 cursor-pointer"
            />
          </label>
        </div>
      </div>
    </div>
  );
};

export default PidTuningDemo;
