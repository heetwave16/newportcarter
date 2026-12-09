import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useResolvedTheme } from '../../context/ThemeContext';
import { soundFX } from '../../utils/sound';

function seededRand(i: number, salt: number): number {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return (x - Math.floor(x)) * 2 - 1;
}

export const QuantSignalDemo: React.FC = () => {
  const isDark = useResolvedTheme();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [decay, setDecay] = useState<number>(6);
  const [lookback, setLookback] = useState<number>(20);
  const [neutralization, setNeutralization] = useState<number>(75);

  const sim = useMemo(() => {
    const days = 252;
    const equity: number[] = [100];
    const dailyRets: number[] = [];
    const neut = neutralization / 100;
    const decayFactor = Math.exp(-1 / Math.max(1, decay));

    let prevSignal = 0;
    let turnoverSum = 0;
    let peak = 100;
    let maxDd = 0;

    for (let t = 1; t <= days; t++) {
      const marketNoise = seededRand(t, 3.1) * 0.011;
      const meanRev = Math.sin(t / (lookback * 0.45)) * 0.0042 + seededRand(t, 9.7) * 0.0055;
      const rawSignal = meanRev * (1 - decayFactor * 0.35) + prevSignal * decayFactor * 0.65;
      const betaExposure = (1 - neut) * marketNoise;
      const alphaEdge =
        (0.00055 + 0.00035 * neut - Math.abs(lookback - 22) * 0.000014) +
        rawSignal * 0.42;

      const dayRet = alphaEdge + betaExposure;
      dailyRets.push(dayRet);
      const nextEq = equity[t - 1] * (1 + dayRet);
      equity.push(nextEq);
      if (nextEq > peak) peak = nextEq;
      const dd = (peak - nextEq) / peak;
      if (dd > maxDd) maxDd = dd;

      turnoverSum += Math.abs(rawSignal - prevSignal) * 14 + (1 - decayFactor) * 0.18;
      prevSignal = rawSignal;
    }

    const mean = dailyRets.reduce((a, b) => a + b, 0) / dailyRets.length;
    const variance =
      dailyRets.reduce((a, b) => a + (b - mean) * (b - mean), 0) / dailyRets.length;
    const std = Math.sqrt(Math.max(variance, 1e-9));
    const sharpe = (mean / std) * Math.sqrt(252);
    const annReturn = (equity[equity.length - 1] / 100 - 1) * 100;
    const turnover = Math.min(98, Math.max(6, (turnoverSum / days) * 100));
    const fitness = sharpe * Math.sqrt(Math.abs(annReturn / 100) / Math.max(turnover / 100, 0.125));

    return { equity, sharpe, annReturn, turnover, fitness, maxDd: maxDd * 100 };
  }, [decay, lookback, neutralization]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    ctx.clearRect(0, 0, width, height);

    const padX = 16;
    const padY = 18;
    const w = width - padX * 2;
    const h = height - padY * 2;

    const minVal = Math.min(...sim.equity, 96);
    const maxVal = Math.max(...sim.equity, 108);
    const range = Math.max(1, maxVal - minVal);

    // Subtle horizontal gridlines
    ctx.strokeStyle = isDark ? 'rgba(232,230,225,0.08)' : 'rgba(20,20,20,0.08)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = padY + (h / 4) * i;
      ctx.beginPath();
      ctx.moveTo(padX, y);
      ctx.lineTo(padX + w, y);
      ctx.stroke();
    }

    // Baseline 100 dashed line
    const baseY = padY + h - ((100 - minVal) / range) * h;
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = isDark ? 'rgba(232,230,225,0.22)' : 'rgba(20,20,20,0.22)';
    ctx.beginPath();
    ctx.moveTo(padX, baseY);
    ctx.lineTo(padX + w, baseY);
    ctx.stroke();
    ctx.restore();

    // Equity curve
    const positive = sim.equity[sim.equity.length - 1] >= 100;
    const strokeColor = positive ? '#10b981' : '#ef4444';

    ctx.beginPath();
    sim.equity.forEach((val, idx) => {
      const x = padX + (idx / (sim.equity.length - 1)) * w;
      const y = padY + h - ((val - minVal) / range) * h;
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Soft area fill under curve
    ctx.lineTo(padX + w, padY + h);
    ctx.lineTo(padX, padY + h);
    ctx.closePath();
    const grad = ctx.createLinearGradient(0, padY, 0, padY + h);
    grad.addColorStop(0, positive ? 'rgba(16,185,129,0.20)' : 'rgba(239,68,68,0.20)');
    grad.addColorStop(1, 'rgba(16,185,129,0.0)');
    ctx.fillStyle = grad;
    ctx.fill();
  }, [sim, isDark]);

  return (
    <div className="w-full h-full flex flex-col items-center justify-center px-4 sm:px-8 pt-20 pb-20 overflow-y-auto no-scrollbar">
      <div
        className={`w-full max-w-[820px] rounded-[4px] border transition-colors ${
          isDark
            ? 'bg-[#1b1b1a] border-white/10 text-[#e8e6e1]'
            : 'bg-[#f9f8f4] border-black/12 text-[#141414]'
        } shadow-[0_2px_6px_rgba(0,0,0,0.08),0_14px_36px_rgba(0,0,0,0.08)]`}
      >
        {/* Top Metrics Strip */}
        <div
          className={`grid grid-cols-2 sm:grid-cols-4 border-b ${
            isDark ? 'border-white/10' : 'border-black/10'
          }`}
        >
          {[
            { label: 'SHARPE RATIO', val: sim.sharpe.toFixed(2), accent: sim.sharpe >= 1.2 },
            { label: 'ANN. RETURN', val: `${sim.annReturn >= 0 ? '+' : ''}${sim.annReturn.toFixed(1)}%`, accent: sim.annReturn >= 0 },
            { label: 'TURNOVER', val: `${sim.turnover.toFixed(1)}%`, accent: sim.turnover < 45 },
            { label: 'FITNESS / DD', val: `${sim.fitness.toFixed(2)} · -${sim.maxDd.toFixed(1)}%`, accent: sim.fitness >= 1 },
          ].map((m, i) => (
            <div
              key={m.label}
              className={`px-4 py-3 ${
                i < 3 ? (isDark ? 'border-r border-white/10' : 'border-r border-black/10') : ''
              }`}
            >
              <div className="font-mono-tech text-[9px] uppercase text-[var(--ink-muted)]">
                {m.label}
              </div>
              <div
                className={`font-mono-tech text-[15px] font-semibold mt-0.5 tabular-nums ${
                  m.accent ? 'text-emerald-500' : 'text-[var(--ink-primary)]'
                }`}
              >
                {m.val}
              </div>
            </div>
          ))}
        </div>

        {/* Live Equity Curve Canvas */}
        <div className="p-4">
          <div className="flex items-center justify-between font-mono-tech text-[9.5px] uppercase text-[var(--ink-muted)] mb-2">
            <span>252-DAY SIMULATED ALPHA EQUITY CURVE (BASE = 100)</span>
            <span>CROSS-SECTIONAL MEAN REVERSION</span>
          </div>
          <div
            className={`w-full h-[220px] rounded-[3px] border overflow-hidden ${
              isDark ? 'bg-[#121211] border-white/10' : 'bg-white border-black/10'
            }`}
          >
            <canvas ref={canvasRef} className="w-full h-full block" />
          </div>
        </div>

        {/* Parameter Sliders */}
        <div
          className={`px-4 py-4 border-t grid grid-cols-1 sm:grid-cols-3 gap-4 ${
            isDark ? 'border-white/10 bg-[#161615]' : 'border-black/10 bg-[#f2f1ec]'
          }`}
        >
          <label className="flex flex-col gap-1.5">
            <span className="flex justify-between font-mono-tech text-[10px] uppercase">
              <span>DECAY HALF-LIFE</span>
              <span className="font-semibold tabular-nums">{decay}d</span>
            </span>
            <input
              type="range"
              min={1}
              max={20}
              value={decay}
              onChange={(e) => {
                soundFX.tick(700 + Number(e.target.value) * 15, 0.01, 0.012);
                setDecay(Number(e.target.value));
              }}
              className="accent-emerald-500 cursor-pointer"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="flex justify-between font-mono-tech text-[10px] uppercase">
              <span>LOOKBACK WINDOW</span>
              <span className="font-semibold tabular-nums">{lookback}d</span>
            </span>
            <input
              type="range"
              min={5}
              max={60}
              value={lookback}
              onChange={(e) => {
                soundFX.tick(650 + Number(e.target.value) * 8, 0.01, 0.012);
                setLookback(Number(e.target.value));
              }}
              className="accent-emerald-500 cursor-pointer"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="flex justify-between font-mono-tech text-[10px] uppercase">
              <span>NEUTRALIZATION</span>
              <span className="font-semibold tabular-nums">{neutralization}%</span>
            </span>
            <input
              type="range"
              min={0}
              max={100}
              value={neutralization}
              onChange={(e) => {
                soundFX.tick(600 + Number(e.target.value) * 4, 0.01, 0.012);
                setNeutralization(Number(e.target.value));
              }}
              className="accent-emerald-500 cursor-pointer"
            />
          </label>
        </div>
      </div>
    </div>
  );
};

export default QuantSignalDemo;
