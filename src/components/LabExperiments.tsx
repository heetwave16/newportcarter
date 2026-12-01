import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  Boxes,
  Clock,
  Code2,
  Compass,
  Cpu,
  Disc,
  Eye,
  Flame,
  Gamepad2,
  Globe,
  Layers,
  Minus,
  Music,
  Orbit,
  Sparkles,
  Terminal,
  Zap,
} from 'lucide-react';
import { soundFX } from '../utils/sound';

/* ============================================================================
   01 / 11 — POLKA DOTS (Generative Radial Spring Canvas)
============================================================================ */
export const PolkaDotsDemo: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pointer = { x: -9999, y: -9999 };
    const shockwaves: Array<{ x: number; y: number; r: number; alpha: number }> = [];

    interface Dot {
      x: number;
      y: number;
      scale: number;
      vScale: number;
      shade: number;
    }
    let dots: Dot[] = [];

    const buildGrid = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      const w = rect ? rect.width : 800;
      const h = rect ? rect.height : 500;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      dots = [];
      const spacing = 26;
      const cols = Math.floor(w / spacing);
      const rows = Math.floor(h / spacing);
      const offsetX = (w - (cols - 1) * spacing) / 2;
      const offsetY = (h - (rows - 1) * spacing) / 2;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          dots.push({
            x: offsetX + c * spacing,
            y: offsetY + r * spacing,
            scale: 1,
            vScale: 0,
            shade: 0,
          });
        }
      }
    };

    buildGrid();
    window.addEventListener('resize', buildGrid);

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
    };
    const onLeave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
    };
    const onClick = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      soundFX.tick(520);
      shockwaves.push({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        r: 0,
        alpha: 1,
      });
    };

    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerleave', onLeave);
    canvas.addEventListener('click', onClick);

    let raf = 0;
    const render = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);

      for (let i = shockwaves.length - 1; i >= 0; i--) {
        shockwaves[i].r += 8.5;
        shockwaves[i].alpha *= 0.94;
        if (shockwaves[i].alpha < 0.03) shockwaves.splice(i, 1);
      }

      const radius = 135;
      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        const dx = d.x - pointer.x;
        const dy = d.y - pointer.y;
        const dist = Math.hypot(dx, dy);

        let targetScale = 1;
        let targetShade = 0;

        if (dist < radius) {
          const factor = 1 - dist / radius;
          const smooth = factor * factor * (3 - 2 * factor);
          targetScale += smooth * 2.55;
          targetShade = Math.max(targetShade, smooth);
        }

        for (let s = 0; s < shockwaves.length; s++) {
          const sw = shockwaves[s];
          const sDist = Math.abs(Math.hypot(d.x - sw.x, d.y - sw.y) - sw.r);
          if (sDist < 36) {
            const band = (1 - sDist / 36) * sw.alpha;
            targetScale += band * 2.1;
            targetShade = Math.max(targetShade, band);
          }
        }

        // Spring physics (~0.15-0.25s snappy falloff)
        const force = (targetScale - d.scale) * 0.24;
        d.vScale = (d.vScale + force) * 0.72;
        d.scale += d.vScale;
        d.shade += (targetShade - d.shade) * 0.22;

        const baseGrey = Math.round(196 - d.shade * 176); // 196 -> 20
        ctx.fillStyle = `rgb(${baseGrey}, ${baseGrey}, ${baseGrey})`;
        ctx.beginPath();
        ctx.arc(d.x, d.y, Math.max(1.5, 2.8 * d.scale), 0, Math.PI * 2);
        ctx.fill();
      }

      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', buildGrid);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
      canvas.removeEventListener('click', onClick);
    };
  }, []);

  return (
    <div className="relative w-full h-full bg-[#F5F5F2] rounded-[20px] overflow-hidden cursor-crosshair">
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
};

/* ============================================================================
   02 / 11 — DIAL (Mechanical Rotary Selector Arc around central `-` button)
============================================================================ */
const DIAL_ITEMS = [
  { name: 'Canvas', icon: Boxes },
  { name: 'Source', icon: Code2 },
  { name: 'Terminal', icon: Terminal },
  { name: 'Shader', icon: Sparkles },
  { name: 'Layers', icon: Layers },
  { name: 'Engine', icon: Cpu },
  { name: 'Audio', icon: Disc },
  { name: 'Network', icon: Globe },
  { name: 'Energy', icon: Zap },
  { name: 'Compass', icon: Compass },
  { name: 'Ignite', icon: Flame },
  { name: 'Chrono', icon: Clock },
];

export const DialDemo: React.FC = () => {
  const angleRef = useRef(0);
  const velRef = useRef(0);
  const [angle, setAngle] = useState(0);
  const draggingRef = useRef(false);
  const lastPointerAngleRef = useRef(0);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const lastTickStepRef = useRef(0);

  useEffect(() => {
    let raf = 0;
    const step = () => {
      if (!draggingRef.current) {
        angleRef.current += velRef.current;
        velRef.current *= 0.92;
        // Soft detent snap to 30-degree increments
        const stepDeg = 360 / DIAL_ITEMS.length;
        const nearest = Math.round(angleRef.current / stepDeg) * stepDeg;
        if (Math.abs(velRef.current) < 0.35) {
          angleRef.current += (nearest - angleRef.current) * 0.12;
        }
      }
      const currentDetent = Math.round(angleRef.current / (360 / DIAL_ITEMS.length));
      if (currentDetent !== lastTickStepRef.current) {
        lastTickStepRef.current = currentDetent;
        soundFX.tick(740, 0.018, 0.014);
      }
      setAngle(angleRef.current);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);

  const getPointerDeg = (clientX: number, clientY: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return 0;
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    return (Math.atan2(clientY - cy, clientX - cx) * 180) / Math.PI;
  };

  const stepDeg = 360 / DIAL_ITEMS.length;
  const activeIdx =
    ((Math.round(-angle / stepDeg) % DIAL_ITEMS.length) + DIAL_ITEMS.length) %
    DIAL_ITEMS.length;

  return (
    <div
      ref={containerRef}
      onWheel={(e) => {
        e.stopPropagation();
        velRef.current += e.deltaY * 0.032;
      }}
      onPointerDown={(e) => {
        draggingRef.current = true;
        lastPointerAngleRef.current = getPointerDeg(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => {
        if (!draggingRef.current) return;
        const cur = getPointerDeg(e.clientX, e.clientY);
        let delta = cur - lastPointerAngleRef.current;
        if (delta > 180) delta -= 360;
        if (delta < -180) delta += 360;
        angleRef.current += delta;
        velRef.current = delta * 0.45;
        lastPointerAngleRef.current = cur;
      }}
      onPointerUp={() => {
        draggingRef.current = false;
      }}
      onPointerLeave={() => {
        draggingRef.current = false;
      }}
      className="relative w-full h-full bg-[#F6F6F3] rounded-[20px] overflow-hidden flex items-center justify-center select-none cursor-grab active:cursor-grabbing"
    >
      {/* Subtle Precision Degree Ticks */}
      <div className="relative w-[330px] h-[330px] sm:w-[380px] sm:h-[380px] rounded-full border border-neutral-200 flex items-center justify-center">
        {Array.from({ length: 36 }).map((_, idx) => (
          <div
            key={idx}
            className="absolute w-[1.5px] h-2 bg-neutral-300"
            style={{
              transform: `rotate(${idx * 10}deg) translateY(-176px)`,
            }}
          />
        ))}

        {/* Top Active Indicator Notch */}
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-neutral-900" />

        {/* Rotating Circular Arc of Brand/Tool Icons */}
        {DIAL_ITEMS.map((item, idx) => {
          const Icon = item.icon;
          const itemDeg = idx * stepDeg + angle - 90; // -90 puts index 0 at top 12-o'clock
          const rad = (itemDeg * Math.PI) / 180;
          const r = 136;
          const x = Math.cos(rad) * r;
          const y = Math.sin(rad) * r;

          // Distance from 12-o'clock (-90 deg)
          const normDiff = Math.abs(
            ((((itemDeg + 90) % 360) + 540) % 360) - 180
          );
          const closeness = Math.max(0, 1 - normDiff / 135);
          const isTop = idx === activeIdx;

          return (
            <button
              key={item.name}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                soundFX.tick(640);
                // Snap shortest angular path to top
                const currentMod = ((angleRef.current % 360) + 360) % 360;
                const targetMod = ((-idx * stepDeg) % 360 + 360) % 360;
                let diff = targetMod - currentMod;
                if (diff > 180) diff -= 360;
                if (diff < -180) diff += 360;
                velRef.current = diff * 0.16;
              }}
              className={`absolute w-11 h-11 rounded-2xl flex items-center justify-center transition-colors cursor-pointer ${
                isTop
                  ? 'bg-[#151515] text-white shadow-lg scale-110'
                  : 'bg-white text-neutral-500 border border-neutral-200/80'
              }`}
              style={{
                transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${
                  isTop ? 1.14 : (0.82 + closeness * 0.22).toFixed(2)
                })`,
                opacity: (0.28 + closeness * 0.72).toFixed(2),
              }}
            >
              <Icon size={18} />
            </button>
          );
        })}

        {/* Central Dark `-` Button */}
        <button
          type="button"
          onClick={() => {
            soundFX.tick(500);
            velRef.current += 9.5;
          }}
          className="relative z-10 w-16 h-16 rounded-full bg-[#171717] text-white shadow-[0_12px_28px_rgba(0,0,0,0.25)] flex items-center justify-center hover:scale-105 active:scale-95 transition cursor-pointer"
          title="Spin Dial"
        >
          <Minus size={20} strokeWidth={2.5} />
        </button>
      </div>

      {/* Selected label pill at bottom */}
      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 px-3.5 py-1 rounded-full bg-white border border-neutral-200 font-mono-tech text-[10.5px] uppercase text-neutral-800 shadow-xs">
        ACTIVE MODULE · {DIAL_ITEMS[activeIdx]?.name}
      </div>
    </div>
  );
};

/* ============================================================================
   03 / 11 — LIVE CURSORS (Multiplayer Spline Canvas + Stamp Reactions)
============================================================================ */
interface PeerCursor {
  id: string;
  name: string;
  color: string;
  status: string;
  phase: number;
  speed: number;
}

const PEERS: PeerCursor[] = [
  { id: 'p1', name: 'Maya', color: '#E85D3F', status: 'adjusting easing', phase: 0.4, speed: 0.85 },
  { id: 'p2', name: 'Kenji', color: '#2563EB', status: 'testing shader', phase: 2.1, speed: 0.68 },
  { id: 'p3', name: 'Sora', color: '#16A34A', status: 'reviewing grid', phase: 4.0, speed: 0.95 },
  { id: 'p4', name: 'Theo', color: '#7C3AED', status: '60fps check', phase: 5.3, speed: 0.75 },
];

export const LiveCursorsDemo: React.FC = () => {
  const [tick, setTick] = useState(0);
  const [stamps, setStamps] = useState<Array<{ id: number; x: number; y: number; glyph: string }>>(
    []
  );
  const boardRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const loop = (now: number) => {
      setTick((now - start) / 1000);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div
      ref={boardRef}
      onClick={(e) => {
        const rect = boardRef.current?.getBoundingClientRect();
        if (!rect) return;
        soundFX.tick(760);
        const glyphs = ['✦', '✺', '●', '▲', '100%'];
        const id = Date.now() + Math.random();
        setStamps((prev) => [
          ...prev.slice(-10),
          {
            id,
            x: e.clientX - rect.left,
            y: e.clientY - rect.top,
            glyph: glyphs[Math.floor(Math.random() * glyphs.length)],
          },
        ]);
      }}
      className="relative w-full h-full bg-[#F7F7F4] rounded-[20px] overflow-hidden cursor-pointer select-none"
      style={{
        backgroundImage: 'radial-gradient(rgba(0,0,0,0.12) 1px, transparent 1px)',
        backgroundSize: '22px 22px',
      }}
    >
      {/* Center shared wireframe card being collaborated on */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-[290px] sm:w-[340px] rounded-2xl bg-white border border-neutral-200 shadow-sm p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="font-mono-tech text-[10px] uppercase text-neutral-400">
              SHARED ARTBOARD · ROOM #04
            </span>
            <span className="font-mono-tech text-[10px] text-emerald-600">5 PRESENT</span>
          </div>
          <div className="h-24 rounded-xl bg-neutral-100 border border-dashed border-neutral-300 flex items-center justify-center font-mono-tech text-[11px] text-neutral-500">
            CLICK ANYWHERE TO DROP STAMP
          </div>
        </div>
      </div>

      {/* Dropped Stamps */}
      {stamps.map((s) => (
        <div
          key={s.id}
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 px-2.5 py-1 rounded-full bg-neutral-900 text-white font-mono-tech text-[11px] shadow-md animate-bounce"
          style={{ left: s.x, top: s.y }}
        >
          {s.glyph}
        </div>
      ))}

      {/* Autonomous Smooth Lissajous/Spline Peer Cursors */}
      {PEERS.map((peer, idx) => {
        const t = tick * peer.speed + peer.phase;
        const xPct = 50 + Math.sin(t * 1.1 + idx) * 32 + Math.cos(t * 0.6) * 8;
        const yPct = 50 + Math.cos(t * 0.85 + idx * 1.4) * 28 + Math.sin(t * 1.5) * 6;

        return (
          <div
            key={peer.id}
            className="pointer-events-none absolute will-change-transform"
            style={{
              left: `${xPct.toFixed(2)}%`,
              top: `${yPct.toFixed(2)}%`,
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill={peer.color}>
              <path d="M4 2L20 10.5L12.5 13L9.5 20.5L4 2Z" stroke="#fff" strokeWidth="1.5" />
            </svg>
            <div
              className="ml-3 -mt-1 px-2.5 py-0.5 rounded-full text-white text-[11px] font-medium shadow-sm whitespace-nowrap flex items-center gap-1.5"
              style={{ backgroundColor: peer.color }}
            >
              <span>{peer.name}</span>
              <span className="opacity-75 text-[9.5px] font-mono-tech">· {peer.status}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
};

/* ============================================================================
   04 / 11 — POCKET PAL (WebGL Three.js Handheld + PLAY | ORBIT | X-RAY modes)
============================================================================ */
export const PocketPalDemo: React.FC = () => {
  const [mode, setMode] = useState<'PLAY' | 'ORBIT' | 'X-RAY'>('PLAY');
  const mountRef = useRef<HTMLDivElement | null>(null);
  const modeRef = useRef(mode);
  modeRef.current = mode;

  // Mini-game state for PLAY mode
  const [playerX, setPlayerX] = useState(2); // 0..4 lanes
  const [starPos, setStarPos] = useState({ lane: 2, y: 0 });
  const [score, setScore] = useState(12);

  // Game tick when in PLAY mode
  useEffect(() => {
    const id = window.setInterval(() => {
      setStarPos((prev) => {
        if (prev.y >= 4) {
          return { lane: Math.floor(Math.random() * 5), y: 0 };
        }
        return { ...prev, y: prev.y + 1 };
      });
    }, 340);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (starPos.y === 4 && starPos.lane === playerX) {
      soundFX.tick(880);
      setScore((s) => s + 1);
    }
  }, [starPos, playerX]);

  // Three.js 3D Handheld Hardware Twin (ORBIT & X-RAY & background hardware)
  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      38,
      mount.clientWidth / Math.max(1, mount.clientHeight),
      0.1,
      100
    );
    camera.position.set(0, 0.2, 6.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    mount.appendChild(renderer.domElement);

    const ambient = new THREE.AmbientLight(0xffffff, 1.15);
    scene.add(ambient);
    const dirLight = new THREE.DirectionalLight(0xffffff, 1.6);
    dirLight.position.set(4, 6, 5);
    scene.add(dirLight);
    const rimLight = new THREE.DirectionalLight(0x88b4ff, 0.9);
    rimLight.position.set(-5, -3, -4);
    scene.add(rimLight);

    const group = new THREE.Group();
    scene.add(group);

    // Outer Handheld Shell
    const shellGeo = new THREE.BoxGeometry(2.35, 3.55, 0.46);
    const shellMat = new THREE.MeshPhysicalMaterial({
      color: 0xe8e6df,
      roughness: 0.32,
      metalness: 0.05,
      transparent: true,
      opacity: 1,
    });
    const shellMesh = new THREE.Mesh(shellGeo, shellMat);
    group.add(shellMesh);

    // Screen Bezel
    const bezelGeo = new THREE.BoxGeometry(1.92, 1.52, 0.06);
    const bezelMat = new THREE.MeshStandardMaterial({ color: 0x191919, roughness: 0.4 });
    const bezelMesh = new THREE.Mesh(bezelGeo, bezelMat);
    bezelMesh.position.set(0, 0.72, 0.22);
    group.add(bezelMesh);

    // Glowing LCD Screen
    const lcdGeo = new THREE.PlaneGeometry(1.62, 1.24);
    const lcdMat = new THREE.MeshBasicMaterial({ color: 0x9bbc0f });
    const lcdMesh = new THREE.Mesh(lcdGeo, lcdMat);
    lcdMesh.position.set(0, 0.72, 0.255);
    group.add(lcdMesh);

    // D-Pad Cross
    const dpadMat = new THREE.MeshStandardMaterial({ color: 0x222222 });
    const dpadH = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.2, 0.1), dpadMat);
    const dpadV = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.62, 0.1), dpadMat);
    dpadH.position.set(-0.52, -0.78, 0.24);
    dpadV.position.set(-0.52, -0.78, 0.24);
    group.add(dpadH, dpadV);

    // A / B Coral & Charcoal Buttons
    const btnGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.1, 24);
    btnGeo.rotateX(Math.PI / 2);
    const btnAMat = new THREE.MeshStandardMaterial({ color: 0xe85d3f });
    const btnBMat = new THREE.MeshStandardMaterial({ color: 0xe85d3f });
    const btnA = new THREE.Mesh(btnGeo, btnAMat);
    const btnB = new THREE.Mesh(btnGeo, btnBMat);
    btnA.position.set(0.66, -0.66, 0.24);
    btnB.position.set(0.32, -0.88, 0.24);
    group.add(btnA, btnB);

    // INTERNAL X-RAY COMPONENTS (PCB, CPU chip, Copper Speaker Coil, LiPo Battery)
    const internals = new THREE.Group();
    const pcbMesh = new THREE.Mesh(
      new THREE.BoxGeometry(2.05, 3.2, 0.06),
      new THREE.MeshStandardMaterial({ color: 0x156b3a, roughness: 0.5 })
    );
    const cpuMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.55, 0.12),
      new THREE.MeshStandardMaterial({ color: 0x111111, metalness: 0.6 })
    );
    cpuMesh.position.set(-0.35, 0.15, 0.05);

    const batteryMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.85, 0.16),
      new THREE.MeshStandardMaterial({ color: 0x3b82f6, metalness: 0.3, roughness: 0.35 })
    );
    batteryMesh.position.set(0.25, -0.95, -0.05);

    const coilMesh = new THREE.Mesh(
      new THREE.TorusGeometry(0.26, 0.05, 12, 32),
      new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.8, roughness: 0.2 })
    );
    coilMesh.position.set(-0.55, -1.15, 0.06);

    internals.add(pcbMesh, cpuMesh, batteryMesh, coilMesh);
    group.add(internals);

    // Wireframe cage for X-Ray feel
    const wireMesh = new THREE.LineSegments(
      new THREE.EdgesGeometry(shellGeo),
      new THREE.LineBasicMaterial({ color: 0x22c55e, transparent: true, opacity: 0 })
    );
    group.add(wireMesh);

    // Orbit Drag & Zoom state
    let targetRotX = 0.06;
    let targetRotY = -0.22;
    let targetZoom = 6.0;
    let dragging = false;
    let prevX = 0;
    let prevY = 0;

    const onDown = (e: PointerEvent) => {
      dragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      prevX = e.clientX;
      prevY = e.clientY;
      targetRotY += dx * 0.011;
      targetRotX = Math.max(-1.1, Math.min(1.1, targetRotX + dy * 0.011));
    };
    const onUp = () => {
      dragging = false;
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      targetZoom = Math.max(4.0, Math.min(8.5, targetZoom + e.deltaY * 0.004));
    };

    mount.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    mount.addEventListener('wheel', onWheel, { passive: false });

    const onResize = () => {
      if (!mount) return;
      camera.aspect = mount.clientWidth / Math.max(1, mount.clientHeight);
      camera.updateProjectionMatrix();
      renderer.setSize(mount.clientWidth, mount.clientHeight);
    };
    window.addEventListener('resize', onResize);

    let prevMode: 'PLAY' | 'ORBIT' | 'X-RAY' = 'PLAY';
    let raf = 0;
    const render = () => {
      const m = modeRef.current;
      if (m !== prevMode) {
        if (m === 'ORBIT' || m === 'X-RAY') {
          targetRotY = -0.52;
          targetRotX = 0.22;
          targetZoom = 5.9;
        }
        prevMode = m;
      }
      if (m === 'PLAY') {
        // Face forward cleanly so playable overlay screen aligns nicely
        targetRotX += (0 - targetRotX) * 0.1;
        targetRotY += (0 - targetRotY) * 0.1;
        targetZoom += (5.7 - targetZoom) * 0.1;
      }

      const targetOpacity = m === 'X-RAY' ? 0.18 : 1;
      shellMat.opacity += (targetOpacity - shellMat.opacity) * 0.14;
      shellMat.depthWrite = shellMat.opacity > 0.85;
      (wireMesh.material as THREE.LineBasicMaterial).opacity +=
        ((m === 'X-RAY' ? 0.75 : 0) -
          (wireMesh.material as THREE.LineBasicMaterial).opacity) *
        0.14;

      group.rotation.x += (targetRotX - group.rotation.x) * 0.12;
      group.rotation.y += (targetRotY - group.rotation.y) * 0.12;
      camera.position.z += (targetZoom - camera.position.z) * 0.12;

      renderer.render(scene, camera);
      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(raf);
      mount.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      mount.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative w-full h-full bg-[#18181A] rounded-[20px] overflow-hidden select-none flex items-center justify-center">
      {/* Three.js 3D Hardware Viewport */}
      <div
        ref={mountRef}
        className={`w-full h-full ${
          mode !== 'PLAY' ? 'cursor-grab active:cursor-grabbing' : ''
        }`}
      />

      {/* Interactive Playable Pixel Screen HUD when in PLAY Mode */}
      {mode === 'PLAY' && (
        <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center">
          {/* Aligned over handheld LCD screen */}
          <div className="pointer-events-auto -mt-[86px] w-[148px] h-[112px] rounded-md bg-[#9BBC0F] text-[#0F380F] p-2 font-mono-tech flex flex-col justify-between shadow-inner border border-[#0F380F]/30">
            <div className="flex items-center justify-between text-[8.5px] font-bold">
              <span>POCKET PAL</span>
              <span>PTS {score}</span>
            </div>

            {/* 5x5 Pixel Grid */}
            <div className="grid grid-cols-5 gap-0.5 flex-1 my-1">
              {Array.from({ length: 25 }).map((_, i) => {
                const r = Math.floor(i / 5);
                const c = i % 5;
                const isStar = starPos.y === r && starPos.lane === c;
                const isPlayer = r === 4 && playerX === c;
                return (
                  <div
                    key={i}
                    className="flex items-center justify-center text-[9px] font-bold rounded-[1px]"
                    style={{
                      backgroundColor: isPlayer
                        ? '#0F380F'
                        : isStar
                        ? '#306230'
                        : 'rgba(15,56,15,0.07)',
                      color: '#9BBC0F',
                    }}
                  >
                    {isStar ? '★' : isPlayer ? '☺' : ''}
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-1">
              <button
                type="button"
                onClick={() => {
                  soundFX.tick(720);
                  setPlayerX((x) => Math.max(0, x - 1));
                }}
                className="flex-1 bg-[#0F380F] text-[#9BBC0F] text-[9px] rounded py-0.5 cursor-pointer active:scale-95"
              >
                ◀
              </button>
              <button
                type="button"
                onClick={() => {
                  soundFX.tick(720);
                  setPlayerX((x) => Math.min(4, x + 1));
                }}
                className="flex-1 bg-[#0F380F] text-[#9BBC0F] text-[9px] rounded py-0.5 cursor-pointer active:scale-95"
              >
                ▶
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mode Switcher Bar: PLAY | ORBIT | X-RAY */}
      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1 p-1 rounded-full bg-black/70 border border-white/15 backdrop-blur-md">
        {(
          [
            { id: 'PLAY', icon: Gamepad2 },
            { id: 'ORBIT', icon: Orbit },
            { id: 'X-RAY', icon: Eye },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = mode === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                soundFX.tick(650);
                if (item.id === 'ORBIT' || item.id === 'X-RAY') {
                  // Slight angled hero rotation when switching to Orbit/X-Ray
                }
                setMode(item.id);
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-mono-tech text-[10.5px] uppercase transition cursor-pointer ${
                active
                  ? 'bg-white text-black font-semibold'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              <Icon size={12.5} />
              <span>{item.id}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

/* ============================================================================
   05 / 11 — HEART (Parametric Spring-Lattice Particle Heart)
============================================================================ */
export const HeartDemo: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    interface HeartNode {
      bx: number;
      by: number;
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
    }

    const nodes: HeartNode[] = [];
    const total = 340;
    for (let i = 0; i < total; i++) {
      const t = (i / total) * Math.PI * 2;
      const rScale = 0.55 + Math.sqrt(Math.random()) * 0.48;
      // Classical parametric heart curve
      const hx = 16 * Math.pow(Math.sin(t), 3);
      const hy = -(
        13 * Math.cos(t) -
        5 * Math.cos(2 * t) -
        2 * Math.cos(3 * t) -
        Math.cos(4 * t)
      );
      nodes.push({
        bx: hx * rScale * 7.8,
        by: hy * rScale * 7.8,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        size: 1.7 + Math.random() * 2.2,
      });
    }

    const pointer = { x: -9999, y: -9999, down: false };

    const resize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      const w = rect ? rect.width : 700;
      const h = rect ? rect.height : 460;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
    };
    const onDown = () => {
      pointer.down = true;
      soundFX.tick(440);
    };
    const onUp = () => {
      pointer.down = false;
    };

    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);

    let raf = 0;
    const start = performance.now();
    const render = (now: number) => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);

      const elapsed = (now - start) / 1000;
      // Double cardiac beat rhythm
      const beat =
        1 +
        0.085 * Math.pow(Math.max(0, Math.sin(elapsed * 3.6)), 6) +
        (pointer.down ? 0.22 : 0);

      const cx = w / 2;
      const cy = h / 2 + 8;

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const tx = cx + n.bx * beat;
        const ty = cy + n.by * beat;

        const dx = n.x - pointer.x;
        const dy = n.y - pointer.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 95 && dist > 0.1) {
          const push = ((95 - dist) / 95) * 4.2;
          n.vx += (dx / dist) * push;
          n.vy += (dy / dist) * push;
        }

        n.vx = (n.vx + (tx - n.x) * 0.09) * 0.82;
        n.vy = (n.vy + (ty - n.y) * 0.09) * 0.82;
        n.x += n.vx;
        n.y += n.vy;

        ctx.fillStyle = pointer.down ? '#E11D48' : '#181818';
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.size, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
    };
  }, []);

  return (
    <div className="relative w-full h-full bg-[#F7F6F2] rounded-[20px] overflow-hidden cursor-pointer">
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
};

/* ============================================================================
   06 / 11 — THREEJS SCENE (Interactive WebGL Sculpture & Shader Toggle)
============================================================================ */
export const ThreeJsSceneDemo: React.FC = () => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [wireframe, setWireframe] = useState(false);
  const wireRef = useRef(wireframe);
  wireRef.current = wireframe;

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      42,
      mount.clientWidth / Math.max(1, mount.clientHeight),
      0.1,
      100
    );
    camera.position.set(0, 0, 6.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    mount.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 0.8));
    const keyLight = new THREE.DirectionalLight(0xfff4e6, 2.2);
    keyLight.position.set(4, 5, 4);
    scene.add(keyLight);

    const accentLight = new THREE.PointLight(0x4f6ef7, 3.2, 14);
    accentLight.position.set(-3, -2, 3);
    scene.add(accentLight);

    const mat = new THREE.MeshStandardMaterial({
      color: 0xf1f0ec,
      roughness: 0.22,
      metalness: 0.38,
    });

    const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(1.15, 0.34, 150, 24), mat);
    scene.add(knot);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(2.05, 0.035, 16, 90),
      new THREE.MeshStandardMaterial({ color: 0xe8613c, roughness: 0.3 })
    );
    ring.rotation.x = 1.1;
    scene.add(ring);

    const pointer = { x: 0, y: 0 };
    const onMove = (e: PointerEvent) => {
      const r = mount.getBoundingClientRect();
      pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      pointer.y = -(((e.clientY - r.top) / r.height) * 2 - 1);
    };
    mount.addEventListener('pointermove', onMove);

    const onResize = () => {
      camera.aspect = mount.clientWidth / Math.max(1, mount.clientHeight);
      camera.updateProjectionMatrix();
      renderer.setSize(mount.clientWidth, mount.clientHeight);
    };
    window.addEventListener('resize', onResize);

    let raf = 0;
    const render = () => {
      mat.wireframe = wireRef.current;
      knot.rotation.x += 0.006 + pointer.y * 0.012;
      knot.rotation.y += 0.009 + pointer.x * 0.015;
      ring.rotation.z -= 0.005;
      ring.rotation.y = pointer.x * 0.5;
      renderer.render(scene, camera);
      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(raf);
      mount.removeEventListener('pointermove', onMove);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative w-full h-full bg-[#141416] rounded-[20px] overflow-hidden">
      <div ref={mountRef} className="w-full h-full" />
      <button
        type="button"
        onClick={() => {
          soundFX.tick(680);
          setWireframe((w) => !w);
        }}
        className="absolute bottom-5 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/15 font-mono-tech text-[10.5px] uppercase backdrop-blur-md cursor-pointer"
      >
        SHADER: {wireframe ? 'WIREFRAME LATTICE' : 'CERAMIC CHROME'}
      </button>
    </div>
  );
};

/* ============================================================================
   07 / 11 — DYNAMIC SCROLLBAR (Right-Pinned Morphing Black Capsule HUD)
   Morphs between Music Player -> Scroll Track -> Live Clock per scroll threshold!
============================================================================ */
export const DynamicScrollbarDemo: React.FC = () => {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [progress, setProgress] = useState(0); // 0..1
  const [clockStr, setClockStr] = useState('14:32');

  useEffect(() => {
    const update = () => {
      const d = new Date();
      setClockStr(
        d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      );
    };
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, []);

  const stage: 'music' | 'track' | 'clock' =
    progress < 0.34 ? 'music' : progress < 0.68 ? 'track' : 'clock';

  return (
    <div className="relative w-full h-full bg-[#F7F6F2] text-[#151515] rounded-[20px] overflow-hidden">
      {/* Scrollable inner document */}
      <div
        ref={scrollRef}
        onScroll={(e) => {
          const el = e.currentTarget;
          const max = Math.max(1, el.scrollHeight - el.clientHeight);
          setProgress(el.scrollTop / max);
        }}
        onWheel={(e) => e.stopPropagation()}
        className="w-full h-full overflow-y-auto no-scrollbar px-8 sm:px-14 py-12 pr-28 sm:pr-44 space-y-28"
      >
        <div className="min-h-[260px] flex flex-col justify-center">
          <span className="font-mono-tech text-[10.5px] uppercase text-neutral-400">
            THRESHOLD 01 / 03 · 0%–33%
          </span>
          <h3 className="mt-2 text-[28px] sm:text-[36px] font-semibold tracking-tight">
            Ambient Audio Capsule.
          </h3>
          <p className="mt-3 max-w-md text-[14.5px] leading-relaxed text-neutral-600">
            At the top of the page, the right-pinned scrollbar rests as a compact matte-black audio pill displaying live waveform bars. Scroll downward inside this frame to watch it morph.
          </p>
        </div>

        <div className="min-h-[260px] flex flex-col justify-center">
          <span className="font-mono-tech text-[10.5px] uppercase text-neutral-400">
            THRESHOLD 02 / 03 · 34%–67%
          </span>
          <h3 className="mt-2 text-[28px] sm:text-[36px] font-semibold tracking-tight">
            Precision Reading Track.
          </h3>
          <p className="mt-3 max-w-md text-[14.5px] leading-relaxed text-neutral-600">
            Mid-flight through long-form reading, the capsule elongates into a calibrated vertical progress gauge with exact percentage telemetry and optical tick marks.
          </p>
        </div>

        <div className="min-h-[260px] flex flex-col justify-center">
          <span className="font-mono-tech text-[10.5px] uppercase text-neutral-400">
            THRESHOLD 03 / 03 · 68%–100%
          </span>
          <h3 className="mt-2 text-[28px] sm:text-[36px] font-semibold tracking-tight">
            Live Studio Timepiece.
          </h3>
          <p className="mt-3 max-w-md text-[14.5px] leading-relaxed text-neutral-600">
            Reaching the colophon settles the capsule into a crisp studio chronometer — turning passive browser chrome into a context-aware instrument.
          </p>
        </div>
      </div>

      {/* RIGHT-PINNED MORPHING BLACK CAPSULE */}
      <div className="pointer-events-none absolute right-5 top-1/2 -translate-y-1/2 z-20 flex items-center justify-end">
        <div
          className="bg-[#161616] text-white rounded-[26px] shadow-[0_16px_38px_rgba(0,0,0,0.28)] border border-white/10 transition-all duration-350 ease-out overflow-hidden flex flex-col items-center justify-between p-3.5"
          style={{
            width: stage === 'music' ? 148 : stage === 'track' ? 58 : 132,
            height: stage === 'music' ? 66 : stage === 'track' ? 210 : 72,
          }}
        >
          {stage === 'music' && (
            <div className="w-full h-full flex items-center justify-between gap-2.5">
              <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                <Music size={14} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-medium truncate">Modal Soul</div>
                <div className="font-mono-tech text-[8.5px] text-neutral-400">PLAYING</div>
              </div>
              <div className="flex items-end gap-[2px] h-4">
                {[0.6, 1, 0.45, 0.85].map((h, idx) => (
                  <span
                    key={idx}
                    className="w-[2.5px] bg-emerald-400 rounded-full animate-pulse"
                    style={{ height: `${h * 100}%` }}
                  />
                ))}
              </div>
            </div>
          )}

          {stage === 'track' && (
            <div className="w-full h-full flex flex-col items-center justify-between py-1">
              <span className="font-mono-tech text-[9.5px] text-neutral-400">
                {Math.round(progress * 100)}%
              </span>
              <div className="relative w-1.5 flex-1 my-2 rounded-full bg-white/15 overflow-hidden">
                <div
                  className="w-full bg-white rounded-full transition-all duration-100"
                  style={{ height: `${Math.round(progress * 100)}%` }}
                />
              </div>
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
            </div>
          )}

          {stage === 'clock' && (
            <div className="w-full h-full flex flex-col items-center justify-center">
              <span className="font-mono-tech text-[8.5px] uppercase text-neutral-400">
                LOCAL STUDIO
              </span>
              <span className="font-mono-tech text-[13px] font-semibold tracking-wider text-white mt-0.5">
                {clockStr}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   08–11 — ADDITIONAL INTERACTIVE EXPERIMENTS SO ALL 11/11 ARE LIVE
============================================================================ */
export const KineticMatrixDemo: React.FC = () => {
  const [pos, setPos] = useState({ x: -500, y: -500 });
  const ref = useRef<HTMLDivElement | null>(null);
  const chars = 'CARTEROGUNSOLAMOTIONLAB2026STUDIO+++'.split('');

  return (
    <div
      ref={ref}
      onPointerMove={(e) => {
        const r = ref.current?.getBoundingClientRect();
        if (r) setPos({ x: e.clientX - r.left, y: e.clientY - r.top });
      }}
      className="w-full h-full bg-[#F6F6F2] rounded-[20px] p-8 grid grid-cols-9 grid-rows-4 items-center justify-items-center select-none"
    >
      {chars.map((ch, idx) => {
        const col = idx % 9;
        const row = Math.floor(idx / 9);
        const cx = (col + 0.5) * 78;
        const cy = (row + 0.5) * 95;
        const dist = Math.hypot(pos.x - cx, pos.y - cy);
        const prox = Math.max(0, 1 - dist / 190);
        return (
          <span
            key={idx}
            className="text-[26px] sm:text-[34px] text-neutral-900 transition-transform duration-150"
            style={{
              fontWeight: Math.round(400 + prox * 400),
              transform: `scale(${(1 + prox * 0.65).toFixed(2)}) rotate(${(prox * 18).toFixed(1)}deg)`,
              opacity: 0.3 + prox * 0.7,
            }}
          >
            {ch}
          </span>
        );
      })}
    </div>
  );
};

export const CoupledSpringsDemo: React.FC = () => {
  const [heights, setHeights] = useState<number[]>(Array(17).fill(0));
  const velRef = useRef<number[]>(Array(17).fill(0));
  const valRef = useRef<number[]>(Array(17).fill(0));

  useEffect(() => {
    let raf = 0;
    const step = () => {
      const v = valRef.current;
      const vel = velRef.current;
      const next = [...v];
      for (let i = 0; i < v.length; i++) {
        const left = i > 0 ? v[i - 1] : 0;
        const right = i < v.length - 1 ? v[i + 1] : 0;
        const force = -0.14 * v[i] + 0.08 * (left + right - 2 * v[i]);
        vel[i] = (vel[i] + force) * 0.91;
        next[i] += vel[i];
      }
      valRef.current = next;
      setHeights([...next]);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);

  const pluck = (idx: number, impulse = 68) => {
    soundFX.tick(460 + idx * 28);
    velRef.current[idx] += impulse;
  };

  return (
    <div className="w-full h-full bg-[#161618] rounded-[20px] flex items-center justify-center gap-2 sm:gap-3 px-8">
      {heights.map((h, i) => (
        <div
          key={i}
          onMouseEnter={() => pluck(i, 36)}
          onClick={() => pluck(i, 85)}
          className="w-4 sm:w-6 rounded-full bg-white cursor-pointer transition-colors hover:bg-emerald-400"
          style={{
            height: `${Math.max(28, 110 + h)}px`,
            transform: `translateY(${(-h * 0.35).toFixed(1)}px)`,
          }}
        />
      ))}
    </div>
  );
};

export const OrigamiFoldDemo: React.FC = () => {
  const [fold, setFold] = useState(34);
  return (
    <div className="w-full h-full bg-[#EAE9E4] rounded-[20px] flex flex-col items-center justify-center p-6 gap-8">
      <div className="perspective-1200 flex items-center">
        {[0, 1, 2, 3].map((idx) => {
          const sign = idx % 2 === 0 ? 1 : -1;
          const shade = sign > 0 ? 252 - fold * 0.35 : 235 - fold * 0.85;
          return (
            <div
              key={idx}
              className="w-20 sm:w-28 h-48 border border-black/10 flex flex-col justify-between p-3 font-mono-tech text-[10px] text-neutral-700 shadow-md"
              style={{
                backgroundColor: `rgb(${shade}, ${shade}, ${shade - 4})`,
                transform: `rotateY(${sign * fold}deg)`,
              }}
            >
              <span>PANEL 0{idx + 1}</span>
              <span>{fold}°</span>
            </div>
          );
        })}
      </div>
      <input
        type="range"
        min={0}
        max={68}
        value={fold}
        onChange={(e) => setFold(Number(e.target.value))}
        className="w-56 accent-neutral-900 cursor-pointer"
      />
    </div>
  );
};

export const ReelScrubDemo: React.FC = () => {
  const [scrub, setScrub] = useState(42);
  return (
    <div className="w-full h-full bg-[#18181A] text-white rounded-[20px] flex flex-col items-center justify-center p-8 gap-8 select-none">
      <div className="flex items-center gap-12">
        {[0, 1].map((spool) => (
          <div
            key={spool}
            className="w-28 h-28 rounded-full border-4 border-neutral-600 bg-neutral-900 flex items-center justify-center"
            style={{ transform: `rotate(${scrub * (spool === 0 ? 8 : -8)}deg)` }}
          >
            <div className="w-8 h-8 rounded-full border-2 border-dashed border-amber-400" />
          </div>
        ))}
      </div>
      <div className="w-full max-w-md">
        <input
          type="range"
          min={0}
          max={100}
          value={scrub}
          onChange={(e) => {
            soundFX.tick(620, 0.012, 0.012);
            setScrub(Number(e.target.value));
          }}
          className="w-full accent-amber-400 cursor-ew-resize"
        />
        <div className="mt-2 flex justify-between font-mono-tech text-[10px] text-neutral-400">
          <span>TAPE TRANSPORT</span>
          <span>00:{String(scrub).padStart(2, '0')}.14</span>
        </div>
      </div>
    </div>
  );
};

export const renderLabExperimentByCode = (code: string): React.ReactNode => {
  switch (code) {
    case '01':
      return <PolkaDotsDemo />;
    case '02':
      return <DialDemo />;
    case '03':
      return <LiveCursorsDemo />;
    case '04':
      return <PocketPalDemo />;
    case '05':
      return <HeartDemo />;
    case '06':
      return <ThreeJsSceneDemo />;
    case '07':
      return <DynamicScrollbarDemo />;
    case '08':
      return <KineticMatrixDemo />;
    case '09':
      return <CoupledSpringsDemo />;
    case '10':
      return <OrigamiFoldDemo />;
    case '11':
    default:
      return <ReelScrubDemo />;
  }
};
