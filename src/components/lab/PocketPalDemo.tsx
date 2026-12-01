import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Eye, Gamepad2, Orbit } from 'lucide-react';
import { soundFX } from '../../utils/sound';

export const PocketPalDemo: React.FC = () => {
  const [mode, setMode] = useState<'PLAY' | 'ORBIT' | 'X-RAY'>('PLAY');
  const mountRef = useRef<HTMLDivElement | null>(null);
  const modeRef = useRef(mode);
  modeRef.current = mode;

  const [playerX, setPlayerX] = useState(2);
  const [starPos, setStarPos] = useState({ lane: 2, y: 0 });
  const [score, setScore] = useState(12);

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

    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];

    const shellGeo = new THREE.BoxGeometry(2.35, 3.55, 0.46);
    const shellMat = new THREE.MeshPhysicalMaterial({
      color: 0xe8e6df,
      roughness: 0.32,
      metalness: 0.05,
      transparent: true,
      opacity: 1,
    });
    geometries.push(shellGeo);
    materials.push(shellMat);
    const shellMesh = new THREE.Mesh(shellGeo, shellMat);
    group.add(shellMesh);

    const bezelGeo = new THREE.BoxGeometry(1.92, 1.52, 0.06);
    const bezelMat = new THREE.MeshStandardMaterial({ color: 0x191919, roughness: 0.4 });
    geometries.push(bezelGeo);
    materials.push(bezelMat);
    const bezelMesh = new THREE.Mesh(bezelGeo, bezelMat);
    bezelMesh.position.set(0, 0.72, 0.22);
    group.add(bezelMesh);

    const lcdGeo = new THREE.PlaneGeometry(1.62, 1.24);
    const lcdMat = new THREE.MeshBasicMaterial({ color: 0x9bbc0f });
    geometries.push(lcdGeo);
    materials.push(lcdMat);
    const lcdMesh = new THREE.Mesh(lcdGeo, lcdMat);
    lcdMesh.position.set(0, 0.72, 0.255);
    group.add(lcdMesh);

    const dpadMat = new THREE.MeshStandardMaterial({ color: 0x222222 });
    const dpadHGeo = new THREE.BoxGeometry(0.62, 0.2, 0.1);
    const dpadVGeo = new THREE.BoxGeometry(0.2, 0.62, 0.1);
    geometries.push(dpadHGeo, dpadVGeo);
    materials.push(dpadMat);
    const dpadH = new THREE.Mesh(dpadHGeo, dpadMat);
    const dpadV = new THREE.Mesh(dpadVGeo, dpadMat);
    dpadH.position.set(-0.52, -0.78, 0.24);
    dpadV.position.set(-0.52, -0.78, 0.24);
    group.add(dpadH, dpadV);

    const btnGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.1, 24);
    btnGeo.rotateX(Math.PI / 2);
    const btnMat = new THREE.MeshStandardMaterial({ color: 0xe85d3f });
    geometries.push(btnGeo);
    materials.push(btnMat);
    const btnA = new THREE.Mesh(btnGeo, btnMat);
    const btnB = new THREE.Mesh(btnGeo, btnMat);
    btnA.position.set(0.66, -0.66, 0.24);
    btnB.position.set(0.32, -0.88, 0.24);
    group.add(btnA, btnB);

    const internals = new THREE.Group();
    const pcbGeo = new THREE.BoxGeometry(2.05, 3.2, 0.06);
    const pcbMat = new THREE.MeshStandardMaterial({ color: 0x156b3a, roughness: 0.5 });
    const pcbMesh = new THREE.Mesh(pcbGeo, pcbMat);

    const cpuGeo = new THREE.BoxGeometry(0.55, 0.55, 0.12);
    const cpuMat = new THREE.MeshStandardMaterial({ color: 0x111111, metalness: 0.6 });
    const cpuMesh = new THREE.Mesh(cpuGeo, cpuMat);
    cpuMesh.position.set(-0.35, 0.15, 0.05);

    const batGeo = new THREE.BoxGeometry(1.1, 0.85, 0.16);
    const batMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, metalness: 0.3, roughness: 0.35 });
    const batteryMesh = new THREE.Mesh(batGeo, batMat);
    batteryMesh.position.set(0.25, -0.95, -0.05);

    const coilGeo = new THREE.TorusGeometry(0.26, 0.05, 12, 32);
    const coilMat = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.8, roughness: 0.2 });
    const coilMesh = new THREE.Mesh(coilGeo, coilMat);
    coilMesh.position.set(-0.55, -1.15, 0.06);

    geometries.push(pcbGeo, cpuGeo, batGeo, coilGeo);
    materials.push(pcbMat, cpuMat, batMat, coilMat);
    internals.add(pcbMesh, cpuMesh, batteryMesh, coilMesh);
    group.add(internals);

    const edgesGeo = new THREE.EdgesGeometry(shellGeo);
    const wireMat = new THREE.LineBasicMaterial({ color: 0x22c55e, transparent: true, opacity: 0 });
    geometries.push(edgesGeo);
    materials.push(wireMat);
    const wireMesh = new THREE.LineSegments(edgesGeo, wireMat);
    group.add(wireMesh);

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
    const ro = new ResizeObserver(onResize);
    ro.observe(mount);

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
        targetRotX += (0 - targetRotX) * 0.1;
        targetRotY += (0 - targetRotY) * 0.1;
        targetZoom += (5.7 - targetZoom) * 0.1;
      }

      const targetOpacity = m === 'X-RAY' ? 0.18 : 1;
      shellMat.opacity += (targetOpacity - shellMat.opacity) * 0.14;
      shellMat.depthWrite = shellMat.opacity > 0.85;
      wireMat.opacity += ((m === 'X-RAY' ? 0.75 : 0) - wireMat.opacity) * 0.14;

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
      ro.disconnect();
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative w-full h-full bg-[#18181A] [:is(.dark,.dark-theme)_&]:bg-[#18181B] border border-white/10 rounded-[20px] overflow-hidden select-none flex items-center justify-center touch-none">
      <div
        ref={mountRef}
        className={`w-full h-full ${
          mode !== 'PLAY' ? 'cursor-grab active:cursor-grabbing' : ''
        }`}
      />

      {mode === 'PLAY' && (
        <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center">
          <div className="pointer-events-auto -mt-[86px] w-[148px] h-[112px] rounded-md bg-[#9BBC0F] text-[#0F380F] p-2 font-mono-tech flex flex-col justify-between shadow-inner border border-[#0F380F]/30">
            <div className="flex items-center justify-between text-[8.5px] font-bold">
              <span>POCKET PAL</span>
              <span>PTS {score}</span>
            </div>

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

      <div className="absolute bottom-4 sm:bottom-5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1 p-1 rounded-full bg-[#1E1E22]/85 border border-white/15 backdrop-blur-md">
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
                setMode(item.id);
              }}
              className={`inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-full font-mono-tech text-[10px] sm:text-[10.5px] uppercase transition cursor-pointer whitespace-nowrap ${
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

export default PocketPalDemo;
