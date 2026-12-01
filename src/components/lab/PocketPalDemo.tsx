import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Eye, Gamepad2, Orbit } from 'lucide-react';
import { soundFX } from '../../utils/sound';

function isDarkModeActive(): boolean {
  if (typeof document === 'undefined') return false;
  const root = document.documentElement;
  return root.classList.contains('dark') || root.classList.contains('dark-theme');
}

export const PocketPalDemo: React.FC = () => {
  const [mode, setMode] = useState<'PLAY' | 'ORBIT' | 'X-RAY'>('PLAY');
  const [isDark, setIsDark] = useState<boolean>(isDarkModeActive);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const lcdOverlayRef = useRef<HTMLDivElement | null>(null);
  const modeRef = useRef(mode);
  modeRef.current = mode;
  const darkRef = useRef(isDark);
  darkRef.current = isDark;

  const [playerX, setPlayerX] = useState(2);
  const [starPos, setStarPos] = useState({ lane: 2, y: 0 });
  const [score, setScore] = useState(12);

  useEffect(() => {
    const syncDark = () => setIsDark(isDarkModeActive());
    syncDark();
    const observer = new MutationObserver(syncDark);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });
    return () => observer.disconnect();
  }, []);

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
    camera.position.set(0, 0.16, 6.0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    mount.appendChild(renderer.domElement);

    const ambient = new THREE.AmbientLight(0xffffff, 1.2);
    scene.add(ambient);
    const dirLight = new THREE.DirectionalLight(0xffffff, 1.55);
    dirLight.position.set(4, 6, 5);
    scene.add(dirLight);
    const rimLight = new THREE.DirectionalLight(0x88b4ff, 0.85);
    rimLight.position.set(-5, -3, -4);
    scene.add(rimLight);

    const group = new THREE.Group();
    scene.add(group);

    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];

    // Main handheld casing
    const shellGeo = new THREE.BoxGeometry(2.35, 3.55, 0.46);
    const shellMat = new THREE.MeshPhysicalMaterial({
      color: 0xe8e6df,
      roughness: 0.34,
      metalness: 0.05,
      transparent: true,
      opacity: 1,
    });
    geometries.push(shellGeo);
    materials.push(shellMat);
    const shellMesh = new THREE.Mesh(shellGeo, shellMat);
    group.add(shellMesh);

    // Top cartridge slot recess
    const slotGeo = new THREE.BoxGeometry(1.52, 0.08, 0.24);
    const slotMat = new THREE.MeshStandardMaterial({
      color: 0x202024,
      roughness: 0.6,
      transparent: true,
      opacity: 1,
    });
    geometries.push(slotGeo);
    materials.push(slotMat);
    const slotMesh = new THREE.Mesh(slotGeo, slotMat);
    slotMesh.position.set(0, 1.755, -0.05);
    group.add(slotMesh);

    // Physical game cartridge protruding slightly from top slot
    const cartGroup = new THREE.Group();
    const cartGeo = new THREE.BoxGeometry(1.38, 0.94, 0.16);
    const cartMat = new THREE.MeshPhysicalMaterial({
      color: 0x2a2a30,
      roughness: 0.38,
      metalness: 0.08,
      transparent: true,
      opacity: 1,
    });
    const cartMesh = new THREE.Mesh(cartGeo, cartMat);
    cartMesh.position.set(0, 1.63, -0.05);

    const cartLipGeo = new THREE.BoxGeometry(1.44, 0.1, 0.19);
    const cartLipMat = new THREE.MeshStandardMaterial({
      color: 0x1e1e23,
      roughness: 0.45,
      transparent: true,
      opacity: 1,
    });
    const cartLipMesh = new THREE.Mesh(cartLipGeo, cartLipMat);
    cartLipMesh.position.set(0, 2.06, -0.05);

    const cartRibGeo = new THREE.BoxGeometry(1.24, 0.028, 0.175);
    const cartRibMat = new THREE.MeshStandardMaterial({
      color: 0x3b3b44,
      roughness: 0.4,
      transparent: true,
      opacity: 1,
    });
    [-0.06, -0.12, -0.18].forEach((dy) => {
      const rib = new THREE.Mesh(cartRibGeo, cartRibMat);
      rib.position.set(0, 2.02 + dy, -0.05);
      cartGroup.add(rib);
    });

    const cartLabelGeo = new THREE.PlaneGeometry(1.06, 0.42);
    const cartLabelMat = new THREE.MeshStandardMaterial({
      color: 0xe85d3f,
      roughness: 0.42,
      transparent: true,
      opacity: 1,
      side: THREE.DoubleSide,
    });
    const cartLabelFront = new THREE.Mesh(cartLabelGeo, cartLabelMat);
    cartLabelFront.position.set(0, 1.74, 0.032);
    const cartLabelBack = new THREE.Mesh(cartLabelGeo, cartLabelMat);
    cartLabelBack.position.set(0, 1.74, -0.132);
    cartLabelBack.rotation.y = Math.PI;

    geometries.push(cartGeo, cartLipGeo, cartRibGeo, cartLabelGeo);
    materials.push(cartMat, cartLipMat, cartRibMat, cartLabelMat);
    cartGroup.add(cartMesh, cartLipMesh, cartLabelFront, cartLabelBack);
    group.add(cartGroup);

    // Screen bezel & LCD
    const bezelGeo = new THREE.BoxGeometry(1.92, 1.52, 0.06);
    const bezelMat = new THREE.MeshStandardMaterial({
      color: 0x191919,
      roughness: 0.4,
      transparent: true,
      opacity: 1,
    });
    geometries.push(bezelGeo);
    materials.push(bezelMat);
    const bezelMesh = new THREE.Mesh(bezelGeo, bezelMat);
    bezelMesh.position.set(0, 0.72, 0.22);
    group.add(bezelMesh);

    const lcdGeo = new THREE.PlaneGeometry(1.62, 1.24);
    const lcdMat = new THREE.MeshBasicMaterial({
      color: 0x9bbc0f,
      transparent: true,
      opacity: 1,
    });
    geometries.push(lcdGeo);
    materials.push(lcdMat);
    const lcdMesh = new THREE.Mesh(lcdGeo, lcdMat);
    lcdMesh.position.set(0, 0.72, 0.255);
    group.add(lcdMesh);

    // D-pad & A/B buttons
    const dpadMat = new THREE.MeshStandardMaterial({
      color: 0x222222,
      transparent: true,
      opacity: 1,
    });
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
    const btnMat = new THREE.MeshStandardMaterial({
      color: 0xe85d3f,
      transparent: true,
      opacity: 1,
    });
    geometries.push(btnGeo);
    materials.push(btnMat);
    const btnA = new THREE.Mesh(btnGeo, btnMat);
    const btnB = new THREE.Mesh(btnGeo, btnMat);
    btnA.position.set(0.66, -0.66, 0.24);
    btnB.position.set(0.32, -0.88, 0.24);
    group.add(btnA, btnB);

    // Internal PCB silhouette & components (revealed in X-RAY)
    const internals = new THREE.Group();
    const pcbGeo = new THREE.BoxGeometry(2.05, 3.22, 0.06);
    const pcbMat = new THREE.MeshStandardMaterial({
      color: 0x156b3a,
      roughness: 0.48,
    });
    const pcbMesh = new THREE.Mesh(pcbGeo, pcbMat);

    const cpuGeo = new THREE.BoxGeometry(0.58, 0.58, 0.12);
    const cpuMat = new THREE.MeshStandardMaterial({
      color: 0x111114,
      metalness: 0.6,
      roughness: 0.3,
    });
    const cpuMesh = new THREE.Mesh(cpuGeo, cpuMat);
    cpuMesh.position.set(-0.28, 0.2, 0.05);

    const batGeo = new THREE.BoxGeometry(1.12, 0.86, 0.16);
    const batMat = new THREE.MeshStandardMaterial({
      color: 0x3b82f6,
      metalness: 0.3,
      roughness: 0.35,
    });
    const batteryMesh = new THREE.Mesh(batGeo, batMat);
    batteryMesh.position.set(0.28, -0.95, -0.05);

    const coilGeo = new THREE.TorusGeometry(0.26, 0.05, 12, 32);
    const coilMat = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      metalness: 0.8,
      roughness: 0.2,
    });
    const coilMesh = new THREE.Mesh(coilGeo, coilMat);
    coilMesh.position.set(-0.55, -1.16, 0.06);

    // Cartridge internal ROM PCB & chip
    const cartPcbGeo = new THREE.BoxGeometry(1.16, 0.78, 0.04);
    const cartPcbMat = new THREE.MeshStandardMaterial({
      color: 0x166534,
      roughness: 0.5,
    });
    const cartPcbMesh = new THREE.Mesh(cartPcbGeo, cartPcbMat);
    cartPcbMesh.position.set(0, 1.62, -0.05);

    const cartChipGeo = new THREE.BoxGeometry(0.42, 0.34, 0.08);
    const cartChipMesh = new THREE.Mesh(cartChipGeo, cpuMat);
    cartChipMesh.position.set(0, 1.66, -0.04);

    // Gold cartridge connector pins
    const pinGeo = new THREE.BoxGeometry(0.96, 0.14, 0.05);
    const pinMat = new THREE.MeshStandardMaterial({
      color: 0xeab308,
      metalness: 0.85,
      roughness: 0.2,
    });
    const pinMesh = new THREE.Mesh(pinGeo, pinMat);
    pinMesh.position.set(0, 1.25, -0.05);

    geometries.push(pcbGeo, cpuGeo, batGeo, coilGeo, cartPcbGeo, cartChipGeo, pinGeo);
    materials.push(pcbMat, cpuMat, batMat, coilMat, cartPcbMat, pinMat);
    internals.add(
      pcbMesh,
      cpuMesh,
      batteryMesh,
      coilMesh,
      cartPcbMesh,
      cartChipMesh,
      pinMesh
    );
    group.add(internals);

    // Structural wireframe outlines (shell, cartridge, bezel, PCB, CPU, battery)
    const outerWireMat = new THREE.LineBasicMaterial({
      color: 0x22c55e,
      transparent: true,
      opacity: 0,
    });
    const innerWireMat = new THREE.LineBasicMaterial({
      color: 0x6ee7b7,
      transparent: true,
      opacity: 0,
    });
    materials.push(outerWireMat, innerWireMat);

    const addWireEdges = (
      geo: THREE.BufferGeometry,
      mat: THREE.LineBasicMaterial,
      pos?: [number, number, number]
    ) => {
      const eGeo = new THREE.EdgesGeometry(geo);
      geometries.push(eGeo);
      const seg = new THREE.LineSegments(eGeo, mat);
      if (pos) seg.position.set(pos[0], pos[1], pos[2]);
      group.add(seg);
    };

    addWireEdges(shellGeo, outerWireMat);
    addWireEdges(cartGeo, outerWireMat, [0, 1.63, -0.05]);
    addWireEdges(cartLipGeo, outerWireMat, [0, 2.06, -0.05]);
    addWireEdges(bezelGeo, outerWireMat, [0, 0.72, 0.22]);
    addWireEdges(pcbGeo, innerWireMat);
    addWireEdges(cpuGeo, innerWireMat, [-0.28, 0.2, 0.05]);
    addWireEdges(batGeo, innerWireMat, [0.28, -0.95, -0.05]);
    addWireEdges(cartPcbGeo, innerWireMat, [0, 1.62, -0.05]);
    addWireEdges(cartChipGeo, innerWireMat, [0, 1.66, -0.04]);

    // Copper PCB trace bus lines connecting cartridge -> CPU -> inputs -> battery
    const tracePts = [
      // Cartridge bus to CPU
      new THREE.Vector3(-0.24, 1.24, 0.04),
      new THREE.Vector3(-0.24, 0.5, 0.04),
      new THREE.Vector3(-0.12, 1.24, 0.04),
      new THREE.Vector3(-0.12, 0.5, 0.04),
      new THREE.Vector3(0.0, 1.24, 0.04),
      new THREE.Vector3(0.0, 0.5, 0.04),
      // CPU to D-pad pads
      new THREE.Vector3(-0.56, 0.2, 0.04),
      new THREE.Vector3(-0.56, -0.78, 0.04),
      new THREE.Vector3(-0.42, -0.09, 0.04),
      new THREE.Vector3(-0.42, -0.78, 0.04),
      // CPU to A/B buttons
      new THREE.Vector3(0.02, 0.14, 0.04),
      new THREE.Vector3(0.66, 0.14, 0.04),
      new THREE.Vector3(0.66, 0.14, 0.04),
      new THREE.Vector3(0.66, -0.66, 0.04),
      new THREE.Vector3(0.32, -0.1, 0.04),
      new THREE.Vector3(0.32, -0.88, 0.04),
      // Coil to battery bus
      new THREE.Vector3(-0.3, -1.16, 0.04),
      new THREE.Vector3(0.28, -1.16, 0.04),
    ];
    const traceGeo = new THREE.BufferGeometry().setFromPoints(tracePts);
    geometries.push(traceGeo);
    const traceSegs = new THREE.LineSegments(traceGeo, innerWireMat);
    group.add(traceSegs);

    let targetRotX = 0;
    let targetRotY = 0;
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
      targetZoom = Math.max(4.2, Math.min(8.5, targetZoom + e.deltaY * 0.004));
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

    const vTL = new THREE.Vector3();
    const vBR = new THREE.Vector3();
    let prevMode: 'PLAY' | 'ORBIT' | 'X-RAY' = 'PLAY';
    let raf = 0;

    const render = () => {
      const m = modeRef.current;
      const dark = darkRef.current;

      if (m !== prevMode) {
        if (m === 'ORBIT' || m === 'X-RAY') {
          targetRotY = -0.52;
          targetRotX = 0.24;
          targetZoom = 6.1;
        }
        prevMode = m;
      }
      if (m === 'PLAY') {
        targetRotX += (0 - targetRotX) * 0.14;
        targetRotY += (0 - targetRotY) * 0.14;
        targetZoom += (6.0 - targetZoom) * 0.14;
      }

      const isXRay = m === 'X-RAY';
      const lerpFactor = 0.15;

      shellMat.opacity += ((isXRay ? 0.14 : 1) - shellMat.opacity) * lerpFactor;
      shellMat.depthWrite = shellMat.opacity > 0.85;

      bezelMat.opacity += ((isXRay ? 0.2 : 1) - bezelMat.opacity) * lerpFactor;
      bezelMat.depthWrite = bezelMat.opacity > 0.85;

      lcdMat.opacity += ((isXRay ? 0.16 : 1) - lcdMat.opacity) * lerpFactor;
      lcdMat.depthWrite = lcdMat.opacity > 0.85;

      dpadMat.opacity += ((isXRay ? 0.34 : 1) - dpadMat.opacity) * lerpFactor;
      btnMat.opacity += ((isXRay ? 0.38 : 1) - btnMat.opacity) * lerpFactor;

      cartMat.opacity += ((isXRay ? 0.2 : 1) - cartMat.opacity) * lerpFactor;
      cartMat.depthWrite = cartMat.opacity > 0.85;
      cartLipMat.opacity += ((isXRay ? 0.24 : 1) - cartLipMat.opacity) * lerpFactor;
      cartLipMat.depthWrite = cartLipMat.opacity > 0.85;
      cartRibMat.opacity += ((isXRay ? 0.28 : 1) - cartRibMat.opacity) * lerpFactor;
      cartLabelMat.opacity += ((isXRay ? 0.25 : 1) - cartLabelMat.opacity) * lerpFactor;
      slotMat.opacity += ((isXRay ? 0.25 : 1) - slotMat.opacity) * lerpFactor;

      outerWireMat.color.setHex(dark ? 0x22c55e : 0x0f766e);
      innerWireMat.color.setHex(dark ? 0x6ee7b7 : 0x15803d);
      outerWireMat.opacity += ((isXRay ? 0.82 : 0) - outerWireMat.opacity) * lerpFactor;
      innerWireMat.opacity += ((isXRay ? 0.9 : 0) - innerWireMat.opacity) * lerpFactor;

      group.rotation.x += (targetRotX - group.rotation.x) * 0.14;
      group.rotation.y += (targetRotY - group.rotation.y) * 0.14;
      camera.position.z += (targetZoom - camera.position.z) * 0.14;
      group.updateMatrixWorld(true);

      // Keep 2D playable LCD overlay pixel-aligned with the 3D LCD screen in PLAY mode
      if (lcdOverlayRef.current && m === 'PLAY') {
        const w = mount.clientWidth;
        const h = mount.clientHeight;
        vTL.set(-0.81, 0.72 + 0.62, 0.256).applyMatrix4(group.matrixWorld).project(camera);
        vBR.set(0.81, 0.72 - 0.62, 0.256).applyMatrix4(group.matrixWorld).project(camera);

        const x1 = (vTL.x * 0.5 + 0.5) * w;
        const y1 = (-vTL.y * 0.5 + 0.5) * h;
        const x2 = (vBR.x * 0.5 + 0.5) * w;
        const y2 = (-vBR.y * 0.5 + 0.5) * h;

        const boxW = Math.max(80, Math.abs(x2 - x1));
        const boxH = Math.max(60, Math.abs(y2 - y1));
        lcdOverlayRef.current.style.width = `${boxW.toFixed(1)}px`;
        lcdOverlayRef.current.style.height = `${boxH.toFixed(1)}px`;
        lcdOverlayRef.current.style.left = `${Math.min(x1, x2).toFixed(1)}px`;
        lcdOverlayRef.current.style.top = `${Math.min(y1, y2).toFixed(1)}px`;
      }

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
    <div
      className="relative w-full h-full bg-[#F2F1EC] [:is(.dark,.dark-theme)_&]:bg-[#141417] border border-black/8 [:is(.dark,.dark-theme)_&]:border-white/10 rounded-[20px] overflow-hidden select-none flex items-center justify-center touch-none transition-colors"
      style={{
        backgroundImage: isDark
          ? 'radial-gradient(circle at 50% 45%, rgba(255,255,255,0.045) 0%, transparent 62%)'
          : 'radial-gradient(circle at 50% 45%, rgba(255,255,255,0.65) 0%, rgba(0,0,0,0.035) 100%)',
      }}
    >
      <div
        ref={mountRef}
        className={`w-full h-full ${
          mode !== 'PLAY' ? 'cursor-grab active:cursor-grabbing' : ''
        }`}
      />

      {mode === 'PLAY' && (
        <div
          ref={lcdOverlayRef}
          className="absolute pointer-events-auto rounded-[4px] bg-[#9BBC0F] text-[#0F380F] p-2 font-mono-tech flex flex-col justify-between shadow-inner border border-[#0F380F]/30"
          style={{
            left: '50%',
            top: '30%',
            width: 148,
            height: 112,
          }}
        >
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
      )}

      <div className="absolute bottom-4 sm:bottom-5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1 p-1 rounded-full bg-white/90 [:is(.dark,.dark-theme)_&]:bg-[#1E1E22]/85 border border-black/10 [:is(.dark,.dark-theme)_&]:border-white/15 backdrop-blur-md shadow-sm">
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
                  ? 'bg-[#141414] text-white [:is(.dark,.dark-theme)_&]:bg-white [:is(.dark,.dark-theme)_&]:text-black font-semibold'
                  : 'text-neutral-600 hover:text-black [:is(.dark,.dark-theme)_&]:text-neutral-400 [:is(.dark,.dark-theme)_&]:hover:text-white'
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
