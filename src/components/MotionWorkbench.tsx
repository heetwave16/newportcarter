import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Play, RotateCcw } from 'lucide-react';

const PRESETS = [
  { name: 'Crisp', stiffness: 300, damping: 32 },
  { name: 'Balanced', stiffness: 190, damping: 18 },
  { name: 'Elastic', stiffness: 135, damping: 8 },
] as const;

function measureSpring(stiffness: number, damping: number) {
  const samples = [0];
  let position = 0;
  let velocity = 0;
  let lastOutside = 0;
  const step = 1 / 240;

  for (let frame = 1; frame <= 720; frame++) {
    velocity += (stiffness * (1 - position) - damping * velocity) * step;
    position += velocity * step;
    if (frame % 4 === 0) samples.push(position);
    if (Math.abs(1 - position) > 0.02) lastOutside = frame * step;
  }

  return {
    samples,
    overshoot: Math.max(0, (Math.max(...samples) - 1) * 100),
    settle: Math.round(lastOutside * 1000),
  };
}

export default function MotionWorkbench() {
  const [stiffness, setStiffness] = useState<number>(190);
  const [damping, setDamping] = useState<number>(18);
  const [run, setRun] = useState(0);
  const [atEnd, setAtEnd] = useState(false);
  const springMarker = useRef<HTMLDivElement>(null);
  const easeMarker = useRef<HTMLDivElement>(null);
  const chart = useRef<HTMLCanvasElement>(null);
  const motion = measureSpring(stiffness, damping);

  useEffect(() => {
    const canvas = chart.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;
    const draw = () => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      const ratio = Math.min(window.devicePixelRatio, 1.5);
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      context.scale(ratio, ratio);
      const baseline = height - 20;
      const y = (position: number) => baseline - position * (height - 38) / 1.65;
      context.strokeStyle = '#85938b55';
      for (let column = 0; column <= 6; column++) {
        const x = 12 + column * (width - 24) / 6;
        context.beginPath();
        context.moveTo(x, 12);
        context.lineTo(x, baseline);
        context.stroke();
      }
      for (const value of [0, 0.5, 1, 1.5]) {
        context.beginPath();
        context.moveTo(12, y(value));
        context.lineTo(width - 12, y(value));
        context.stroke();
      }
      const samples = measureSpring(stiffness, damping).samples;
      const trace = (color: string, value: (index: number) => number) => {
        context.strokeStyle = color;
        context.lineWidth = 2;
        context.beginPath();
        samples.forEach((_, index) => {
          const x = 12 + index / (samples.length - 1) * (width - 24);
          if (index === 0) context.moveTo(x, y(value(index)));
          else context.lineTo(x, y(value(index)));
        });
        context.stroke();
      };
      trace('#9eb1a5', (index) => 1 - (1 - Math.min(1, index / 42)) ** 3);
      trace('#b9f76b', (index) => samples[index]);
    };
    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    draw();
    return () => observer.disconnect();
  }, [stiffness, damping]);

  useEffect(() => {
    const spring = springMarker.current;
    const ease = easeMarker.current;
    if (!spring || !ease) return;
    const place = (element: HTMLElement, progress: number) => {
      element.style.transform = `translate3d(${progress * 100}%, 0, 0)`;
    };
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (run === 0 || reduced) {
      place(spring, atEnd ? 1 : 0);
      place(ease, atEnd ? 1 : 0);
      return;
    }
    const { samples } = measureSpring(stiffness, damping);
    const start = performance.now();
    let frame = 0;
    const animate = (now: number) => {
      const elapsed = now - start;
      const index = Math.min(samples.length - 1, elapsed * 0.06);
      const lower = Math.floor(index);
      const value = samples[lower] + (samples[Math.ceil(index)] - samples[lower]) * (index - lower);
      place(spring, atEnd ? value : 1 - value);
      const fixed = 1 - (1 - Math.min(1, elapsed / 700)) ** 3;
      place(ease, atEnd ? fixed : 1 - fixed);
      if (index < samples.length - 1) frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [atEnd, damping, run, stiffness]);

  return (
    <section className="motion-lab" aria-labelledby="motion-title">
      <header className="motion-intro">
        <h1 id="motion-title">Motion Workbench</h1>
        <p>Why does one interface feel crisp and another feel rubbery? Run both curves, then tune the spring to see what changes.</p>
      </header>
      <div className="motion-board">
        <div className="motion-scope">
          <div className="motion-legend"><span>Spring</span><span>Fixed ease-out · 700 ms</span></div>
          <canvas ref={chart} aria-label="Position over three seconds, comparing a spring with a fixed ease-out" role="img" />
          <div className="motion-axis" aria-hidden="true"><span>0 s</span><span>1 s</span><span>2 s</span><span>3 s</span></div>
          <div className="motion-track" aria-hidden="true"><div ref={springMarker} className="motion-carrier"><i /></div></div>
          <div className="motion-track motion-track-ease" aria-hidden="true"><div ref={easeMarker} className="motion-carrier"><i /></div></div>
        </div>
        <div className="motion-controls">
          <div className="motion-presets" aria-label="Motion presets">
            {PRESETS.map((preset) => (
              <button type="button" key={preset.name}
                aria-pressed={preset.stiffness === stiffness && preset.damping === damping}
                onClick={() => { setRun(0); setAtEnd(false); setStiffness(preset.stiffness); setDamping(preset.damping); }}>
                {preset.name}
              </button>
            ))}
          </div>
          <label><span id="spring-stiffness">Stiffness</span> <output>{stiffness}</output>
            <input type="range" aria-labelledby="spring-stiffness" min="80" max="360" value={stiffness} onChange={(event) => { setRun(0); setStiffness(event.currentTarget.valueAsNumber); }} />
          </label>
          <label><span id="spring-damping">Damping</span> <output>{damping}</output>
            <input type="range" aria-labelledby="spring-damping" min="6" max="38" value={damping} onChange={(event) => { setRun(0); setDamping(event.currentTarget.valueAsNumber); }} />
          </label>
          <dl><div><dt>Within 2% of target</dt><dd>{motion.settle} ms</dd></div><div><dt>Overshoot</dt><dd>{motion.overshoot.toFixed(1)}%</dd></div></dl>
          <div className="motion-actions">
            <button type="button" onClick={() => { setAtEnd(!atEnd); setRun((value) => value + 1); }}><Play size={15} /> Run comparison</button>
            <button type="button" aria-label="Reset spring" onClick={() => { setRun(0); setAtEnd(false); setStiffness(190); setDamping(18); }}><RotateCcw size={17} /></button>
          </div>
        </div>
      </div>
      <a className="motion-related" href="/work/slate-vision-cli">See Slate Vision CLI and its interactive filesystem <ArrowRight size={16} /></a>
    </section>
  );
}
