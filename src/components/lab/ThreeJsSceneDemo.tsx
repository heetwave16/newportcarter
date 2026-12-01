import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { soundFX } from '../../utils/sound';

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

    const knotGeo = new THREE.TorusKnotGeometry(1.15, 0.34, 150, 24);
    const mat = new THREE.MeshStandardMaterial({
      color: 0xf1f0ec,
      roughness: 0.22,
      metalness: 0.38,
    });
    const knot = new THREE.Mesh(knotGeo, mat);
    scene.add(knot);

    const ringGeo = new THREE.TorusGeometry(2.05, 0.035, 16, 90);
    const ringMat = new THREE.MeshStandardMaterial({ color: 0xe8613c, roughness: 0.3 });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = 1.1;
    scene.add(ring);

    const pointer = { x: 0, y: 0 };
    let dragging = false;
    let prevX = 0;
    let prevY = 0;
    let dragOffsetX = 0;
    let dragOffsetY = 0;

    const onDown = (e: PointerEvent) => {
      dragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
    };
    const onMove = (e: PointerEvent) => {
      const r = mount.getBoundingClientRect();
      pointer.x = ((e.clientX - r.left) / Math.max(1, r.width)) * 2 - 1;
      pointer.y = -(((e.clientY - r.top) / Math.max(1, r.height)) * 2 - 1);
      if (dragging) {
        dragOffsetY += (e.clientX - prevX) * 0.012;
        dragOffsetX += (e.clientY - prevY) * 0.012;
        prevX = e.clientX;
        prevY = e.clientY;
      }
    };
    const onUp = () => {
      dragging = false;
    };

    mount.addEventListener('pointerdown', onDown);
    mount.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    const onResize = () => {
      if (!mount) return;
      camera.aspect = mount.clientWidth / Math.max(1, mount.clientHeight);
      camera.updateProjectionMatrix();
      renderer.setSize(mount.clientWidth, mount.clientHeight);
    };
    window.addEventListener('resize', onResize);
    const ro = new ResizeObserver(onResize);
    ro.observe(mount);

    let raf = 0;
    const render = () => {
      mat.wireframe = wireRef.current;
      knot.rotation.x += 0.006 + pointer.y * 0.012 + dragOffsetX * 0.08;
      knot.rotation.y += 0.009 + pointer.x * 0.015 + dragOffsetY * 0.08;
      dragOffsetX *= 0.88;
      dragOffsetY *= 0.88;
      ring.rotation.z -= 0.005;
      ring.rotation.y = pointer.x * 0.5;
      renderer.render(scene, camera);
      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(raf);
      mount.removeEventListener('pointerdown', onDown);
      mount.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('resize', onResize);
      ro.disconnect();
      knotGeo.dispose();
      mat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative w-full h-full bg-[#141416] [:is(.dark,.dark-theme)_&]:bg-[#18181B] border border-white/10 rounded-[20px] overflow-hidden touch-none">
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
      <button
        type="button"
        onClick={() => {
          soundFX.tick(680);
          setWireframe((w) => !w);
        }}
        className="absolute bottom-4 sm:bottom-5 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full bg-[#1E1E22]/90 hover:bg-white/20 text-white border border-white/15 font-mono-tech text-[10.5px] uppercase backdrop-blur-md cursor-pointer whitespace-nowrap transition-colors"
      >
        SHADER: {wireframe ? 'WIREFRAME LATTICE' : 'CERAMIC CHROME'}
      </button>
    </div>
  );
};

export default ThreeJsSceneDemo;
