import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  ArrowUpRight,
  FileDown,
  Mail,
  RotateCcw,
  RotateCw,
} from 'lucide-react';
import { soundFX } from '../utils/sound';

export interface StudioStageProps {
  githubUrl?: string;
  linkedinUrl?: string;
  emailAddress?: string;
  resumeUrl?: string;
}

const DEFAULT_GITHUB_URL = 'https://github.com';
const DEFAULT_LINKEDIN_URL = 'https://www.linkedin.com';
const DEFAULT_EMAIL = 'heet@heetmehta.dev';
const DEFAULT_RESUME_URL = '/resume.pdf';

const CARD_WIDTH = 2.0;
const CARD_HEIGHT = 3.0;
const CARD_RADIUS = 0.14;
const CARD_DEPTH = 0.036;
const SLOT_WIDTH = 0.44;
const SLOT_HEIGHT = 0.095;
const SLOT_CENTER_FROM_CARD_CENTER = 1.35; // 1.50 half-height - 0.15 inset

const MOUNT_Y = 2.34;
const REST_SLOT_Y = 0.86;
const STRAP_LENGTH = 1.18; // Distance from mount pin (2.34) down to top of clasp (~1.16)
const CLASP_HEIGHT = 0.30; // From clasp top (~1.16) to slot center (0.86)
const STRAP_SEGMENTS = 28;
const STRAP_HALF_W = 0.092;
const STRAP_HALF_T = 0.008;

function detectDarkTheme(): boolean {
  if (typeof document === 'undefined') return false;
  const root = document.documentElement;
  if (root.classList.contains('dark') || root.classList.contains('dark-theme')) {
    return true;
  }
  return Boolean(document.querySelector('.dark-theme, .dark'));
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function createWovenStrapTexture(isDark: boolean, maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = isDark ? '#232329' : '#19191C';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Fine nylon twill weave ribs
    ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.065)' : 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 2;
    for (let y = -256; y < 768; y += 8) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(256, y + 128);
      ctx.stroke();
    }

    ctx.strokeStyle = isDark ? 'rgba(0,0,0,0.35)' : 'rgba(0,0,0,0.42)';
    ctx.lineWidth = 1.5;
    for (let y = -256; y < 768; y += 8) {
      ctx.beginPath();
      ctx.moveTo(0, y + 4);
      ctx.lineTo(256, y + 132);
      ctx.stroke();
    }

    // Woven edge stitching rails
    ctx.strokeStyle = isDark ? 'rgba(243,243,240,0.18)' : 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 7]);
    ctx.beginPath();
    ctx.moveTo(16, 0);
    ctx.lineTo(16, 512);
    ctx.moveTo(240, 0);
    ctx.lineTo(240, 512);
    ctx.stroke();
    ctx.setLineDash([]);

    // Subtle tonal woven mark down center
    ctx.save();
    ctx.translate(128, 256);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = isDark ? 'rgba(243,243,240,0.14)' : 'rgba(255,255,255,0.14)';
    ctx.font = '600 18px "JetBrains Mono", ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('HM  //  SYSTEMS PASS', 0, 0);
    ctx.restore();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1, 2.4);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, maxAnisotropy);
  texture.needsUpdate = true;
  return texture;
}

function createFrontBadgeTexture(isDark: boolean, maxAnisotropy: number): THREE.CanvasTexture {
  const W = 1024;
  const H = 1536;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Deep matte polycarbonate surface (obsidian in light mode, graphite #18181B in dark mode)
    const bgGrad = ctx.createLinearGradient(0, 0, W, H);
    if (isDark) {
      bgGrad.addColorStop(0, '#1B1B20');
      bgGrad.addColorStop(0.55, '#18181B');
      bgGrad.addColorStop(1, '#121215');
    } else {
      bgGrad.addColorStop(0, '#1B1B1D');
      bgGrad.addColorStop(0.55, '#141416');
      bgGrad.addColorStop(1, '#0F0F11');
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Subtle drafting grid texture
    ctx.strokeStyle = 'rgba(255,255,255,0.032)';
    ctx.lineWidth = 1.5;
    for (let x = 64; x < W; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 64; y < H; y += 64) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    // Crisp inner hairline perimeter
    ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 3;
    drawRoundedRectPath(ctx, 22, 22, W - 44, H - 44, 54);
    ctx.stroke();

    // Lanyard slot reinforcement bezel around punched hole (slot sits at ~77px from top)
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 3;
    drawRoundedRectPath(ctx, W / 2 - 126, 46, 252, 62, 31);
    ctx.stroke();

    // Header row
    const padX = 76;
    ctx.fillStyle = '#A1A1AA';
    ctx.font = '500 25px "JetBrains Mono", ui-monospace, monospace';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillText('HM · STUDIO PASS 01', padX, 178);

    // "Open to Internships" pill badge with live emerald indicator
    const pillW = 368;
    const pillH = 54;
    const pillX = W - padX - pillW;
    const pillY = 151;
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    drawRoundedRectPath(ctx, pillX, pillY, pillW, pillH, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Emerald dot
    ctx.fillStyle = '#22C55E';
    ctx.beginPath();
    ctx.arc(pillX + 28, pillY + pillH / 2, 7.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#F3F3F0';
    ctx.font = '600 22px "JetBrains Mono", ui-monospace, monospace';
    ctx.textAlign = 'left';
    ctx.fillText('OPEN TO INTERNSHIPS', pillX + 48, pillY + pillH / 2 + 1);

    // Monogram emblem block
    const emblemSize = 152;
    const emblemY = 290;
    ctx.fillStyle = isDark ? '#27272A' : '#F3F3F0';
    drawRoundedRectPath(ctx, padX, emblemY, emblemSize, emblemSize, 32);
    ctx.fill();
    if (isDark) {
      ctx.strokeStyle = 'rgba(255,255,255,0.18)';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    ctx.fillStyle = isDark ? '#F5F5F2' : '#141414';
    ctx.font = '700 68px "Inter", -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('HM', padX + emblemSize / 2, emblemY + emblemSize / 2 + 3);

    // Index stamp right of emblem
    ctx.textAlign = 'right';
    ctx.fillStyle = '#71717A';
    ctx.font = '500 22px "JetBrains Mono", ui-monospace, monospace';
    ctx.fillText('ID // 2026-TURING', W - padX, emblemY + 34);
    ctx.fillStyle = '#A1A1AA';
    ctx.fillText('18.52°N · 73.85°E', W - padX, emblemY + 70);

    // Name & Role
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#F7F7F4';
    ctx.font = '700 88px "Inter", -apple-system, sans-serif';
    ctx.fillText('Heet Mehta', padX, 588);

    ctx.fillStyle = '#D4D4D8';
    ctx.font = '500 36px "Inter", -apple-system, sans-serif';
    ctx.fillText('Software & Systems Engineer', padX, 650);

    // Hairline divider
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(padX, 718);
    ctx.lineTo(W - padX, 718);
    ctx.stroke();

    // Academic Credentials Blocks
    const drawCredentialRow = (y: number, code: string, title: string, detail: string) => {
      ctx.fillStyle = 'rgba(255,255,255,0.045)';
      drawRoundedRectPath(ctx, padX, y, W - padX * 2, 160, 22);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.10)';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#71717A';
      ctx.font = '600 22px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillText(code, padX + 32, y + 48);

      ctx.fillStyle = '#F3F3F0';
      ctx.font = '600 34px "Inter", -apple-system, sans-serif';
      ctx.fillText(title, padX + 32, y + 98);

      ctx.fillStyle = '#A1A1AA';
      ctx.font = '500 23px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillText(detail, padX + 32, y + 135);
    };

    drawCredentialRow(
      768,
      'PROGRAM · 01',
      'CS @ NST-ADYPU (Turing Batch)',
      'SYSTEMS · ALGORITHMS · COMPILERS'
    );
    drawCredentialRow(
      958,
      'PROGRAM · 02',
      'BS Data Science @ IIT Madras',
      'STATISTICAL ML · DATA SYSTEMS'
    );

    // Holographic security foil strip
    const holoY = 1236;
    const holoGrad = ctx.createLinearGradient(padX, holoY, W - padX, holoY + 42);
    holoGrad.addColorStop(0, '#27272A');
    holoGrad.addColorStop(0.22, '#71717A');
    holoGrad.addColorStop(0.42, '#E4E4E7');
    holoGrad.addColorStop(0.58, '#52525B');
    holoGrad.addColorStop(0.78, '#D4D4D8');
    holoGrad.addColorStop(1, '#27272A');
    ctx.fillStyle = holoGrad;
    drawRoundedRectPath(ctx, padX, holoY, W - padX * 2, 34, 17);
    ctx.fill();

    // Fine foil micro-bars
    ctx.strokeStyle = 'rgba(20,20,22,0.28)';
    ctx.lineWidth = 2;
    for (let x = padX + 24; x < W - padX - 16; x += 22) {
      ctx.beginPath();
      ctx.moveTo(x, holoY + 4);
      ctx.lineTo(x + 12, holoY + 30);
      ctx.stroke();
    }

    // Bottom footer rule & labels
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(padX, 1326);
    ctx.lineTo(W - padX, 1326);
    ctx.stroke();

    ctx.fillStyle = '#A1A1AA';
    ctx.font = '500 23px "JetBrains Mono", ui-monospace, monospace';
    ctx.textAlign = 'left';
    ctx.fillText('PUNE · IN · IST', padX, 1384);

    ctx.fillStyle = '#F3F3F0';
    ctx.textAlign = 'right';
    ctx.fillText('DRAG / FLICK TO FLIP ↻', W - padX, 1384);

    ctx.fillStyle = '#71717A';
    ctx.textAlign = 'left';
    ctx.font = '500 20px "JetBrains Mono", ui-monospace, monospace';
    ctx.fillText('VERIFIED CREDENTIAL · FRONT FACE', padX, 1438);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, maxAnisotropy);
  texture.needsUpdate = true;
  return texture;
}

function createBackBadgeTexture(isDark: boolean, maxAnisotropy: number): THREE.CanvasTexture {
  const W = 1024;
  const H = 1536;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Warm archival cardstock in light mode, elevated dark graphite #1E1E22 in dark mode
    ctx.fillStyle = isDark ? '#1E1E22' : '#F6F4EE';
    ctx.fillRect(0, 0, W, H);

    // Subtle paper/drafting grid
    ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.03)' : 'rgba(20,20,20,0.04)';
    ctx.lineWidth = 1.5;
    for (let x = 64; x < W; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 64; y < H; y += 64) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    // Perimeter border
    ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.12)' : 'rgba(20,20,20,0.14)';
    ctx.lineWidth = 3;
    drawRoundedRectPath(ctx, 22, 22, W - 44, H - 44, 54);
    ctx.stroke();

    // Lanyard slot bezel
    ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.22)' : 'rgba(20,20,20,0.24)';
    ctx.lineWidth = 3;
    drawRoundedRectPath(ctx, W / 2 - 126, 46, 252, 62, 31);
    ctx.stroke();

    const padX = 76;
    const inkPrimary = isDark ? '#F3F3F0' : '#141414';
    const inkSecondary = isDark ? '#A1A1AA' : '#52524E';
    const inkMuted = isDark ? '#71717A' : '#787872';
    const hairline = isDark ? 'rgba(255,255,255,0.12)' : 'rgba(20,20,20,0.14)';

    // Top metadata header
    ctx.fillStyle = inkMuted;
    ctx.font = '500 24px "JetBrains Mono", ui-monospace, monospace';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillText('REVERSE · PRINCIPLE', padX, 178);
    ctx.textAlign = 'right';
    ctx.fillText('PASS N° 01 · MMXXVI', W - padX, 178);

    // Manifesto Quote
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = inkPrimary;
    ctx.font = '700 84px "Inter", -apple-system, sans-serif';
    ctx.fillText('Engineering', padX, 336);
    ctx.fillText('with proof,', padX, 434);
    ctx.fillText('not adjectives.', padX, 532);

    ctx.fillStyle = inkSecondary;
    ctx.font = '400 32px "Inter", -apple-system, sans-serif';
    ctx.fillText('Systems, reproducible ML, and tactile', padX, 616);
    ctx.fillText('interfaces built with measurable weight.', padX, 662);

    // Pass Metadata Matrix
    ctx.strokeStyle = hairline;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(padX, 738);
    ctx.lineTo(W - padX, 738);
    ctx.stroke();

    const metaRows: Array<[string, string, string, string]> = [
      ['HOLDER', 'HEET MEHTA', 'STATUS', 'OPEN TO INTERNSHIPS'],
      ['COHORT', 'NST TURING · IITM BS', 'BASE', 'PUNE / VASAI, IN'],
      ['FOCUS', 'SYSTEMS · ML · WEBGL', 'AUTH', 'HM-2026-VERIFIED'],
    ];

    metaRows.forEach(([k1, v1, k2, v2], i) => {
      const y = 796 + i * 104;
      ctx.fillStyle = inkMuted;
      ctx.font = '500 20px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillText(k1, padX, y);
      ctx.fillText(k2, W / 2 + 20, y);

      ctx.fillStyle = i === 0 ? (isDark ? '#4ADE80' : '#15803D') : inkPrimary;
      if (i === 0) {
        ctx.fillStyle = inkPrimary;
        ctx.font = '600 25px "JetBrains Mono", ui-monospace, monospace';
        ctx.fillText(v1, padX, y + 38);
        ctx.fillStyle = isDark ? '#4ADE80' : '#15803D';
        ctx.fillText(v2, W / 2 + 20, y + 38);
      } else {
        ctx.fillStyle = inkPrimary;
        ctx.font = '600 25px "JetBrains Mono", ui-monospace, monospace';
        ctx.fillText(v1, padX, y + 38);
        ctx.fillText(v2, W / 2 + 20, y + 38);
      }

      ctx.strokeStyle = hairline;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(padX, y + 66);
      ctx.lineTo(W - padX, y + 66);
      ctx.stroke();
    });

    // Crisp Vector-Drawn Scannable Barcode Area
    const bcTop = 1138;
    const bcH = 196;
    const bcPad = padX;
    const bcInnerW = W - bcPad * 2;

    ctx.fillStyle = isDark ? '#141418' : '#FFFFFF';
    drawRoundedRectPath(ctx, bcPad, bcTop, bcInnerW, bcH + 74, 20);
    ctx.fill();
    ctx.strokeStyle = hairline;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Deterministic Code-128 style crisp vertical bars
    const barPattern = [
      3, 1, 2, 1, 4, 2, 1, 3, 1, 1, 2, 4, 1, 2, 3, 1, 2, 1, 1, 3, 2, 1, 4, 1, 2, 2, 1, 3, 1,
      2, 1, 1, 4, 2, 1, 2, 3, 1, 1, 2, 4, 1, 2, 1, 3, 2, 1, 2, 1, 4, 1, 1, 3, 2, 1, 2, 3, 1,
      4, 1, 2, 1, 3, 1, 2, 2, 1, 3, 1, 2, 1, 4, 1, 2, 1, 3,
    ];
    const totalUnits = barPattern.reduce((acc, u) => acc + u, 0);
    const quietX = bcPad + 36;
    const barsWidth = bcInnerW - 72;
    const unitPx = barsWidth / totalUnits;

    ctx.fillStyle = isDark ? '#E4E4E7' : '#111111';
    let cursorX = quietX;
    for (let i = 0; i < barPattern.length; i++) {
      const w = barPattern[i] * unitPx;
      if (i % 2 === 0) {
        ctx.fillRect(Math.round(cursorX), bcTop + 28, Math.max(2, Math.round(w)), bcH - 36);
      }
      cursorX += w;
    }

    // Scannable Pass Metadata under barcode
    ctx.fillStyle = inkSecondary;
    ctx.font = '600 22px "JetBrains Mono", ui-monospace, monospace';
    ctx.textAlign = 'left';
    ctx.fillText('*HM-PASS-2026*', bcPad + 36, bcTop + bcH + 38);
    ctx.textAlign = 'right';
    ctx.fillText('TURING · IITM-BS · PUNE', W - bcPad - 36, bcTop + bcH + 38);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, maxAnisotropy);
  texture.needsUpdate = true;
  return texture;
}

function createRoundedCardShape(): THREE.Shape {
  const hw = CARD_WIDTH / 2;
  const hh = CARD_HEIGHT / 2;
  const r = CARD_RADIUS;

  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

  // Punched capsule lanyard slot near top center (clockwise winding for hole)
  const sw = SLOT_WIDTH / 2;
  const sh = SLOT_HEIGHT / 2;
  const sy = SLOT_CENTER_FROM_CARD_CENTER;
  const hole = new THREE.Path();
  hole.moveTo(-sw + sh, sy - sh);
  hole.absarc(-sw + sh, sy, sh, -Math.PI / 2, Math.PI / 2, true);
  hole.lineTo(sw - sh, sy + sh);
  hole.absarc(sw - sh, sy, sh, Math.PI / 2, -Math.PI / 2, true);
  hole.lineTo(-sw + sh, sy - sh);
  shape.holes.push(hole);

  return shape;
}

function normalizePlanarCardUVs(geometry: THREE.BufferGeometry) {
  const pos = geometry.attributes.position;
  const uvs = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    uvs[i * 2] = (x + CARD_WIDTH / 2) / CARD_WIDTH;
    uvs[i * 2 + 1] = (y + CARD_HEIGHT / 2) / CARD_HEIGHT;
  }
  geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
}

function buildStrapRibbonGeometry(): THREE.BufferGeometry {
  // 4-vertex rectangular cross-section per ring along STRAP_SEGMENTS + 1 rings
  const ringCount = STRAP_SEGMENTS + 1;
  const vertsPerRing = 4;
  const positions = new Float32Array(ringCount * vertsPerRing * 3);
  const uvs = new Float32Array(ringCount * vertsPerRing * 2);
  const indices: number[] = [];

  for (let i = 0; i < ringCount; i++) {
    const v = i / STRAP_SEGMENTS;
    // 0: front-left, 1: front-right, 2: back-right, 3: back-left
    const uCoords = [0, 1, 1, 0];
    for (let j = 0; j < vertsPerRing; j++) {
      const idx = (i * vertsPerRing + j) * 2;
      uvs[idx] = uCoords[j];
      uvs[idx + 1] = 1 - v;
    }

    if (i < STRAP_SEGMENTS) {
      const a = i * vertsPerRing;
      const b = (i + 1) * vertsPerRing;
      for (let side = 0; side < 4; side++) {
        const nextSide = (side + 1) % 4;
        indices.push(a + side, b + side, b + nextSide);
        indices.push(a + side, b + nextSide, a + nextSide);
      }
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  return geom;
}

export const StudioStage: React.FC<StudioStageProps> = ({
  githubUrl = DEFAULT_GITHUB_URL,
  linkedinUrl = DEFAULT_LINKEDIN_URL,
  emailAddress = DEFAULT_EMAIL,
  resumeUrl = DEFAULT_RESUME_URL,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isDark, setIsDark] = useState<boolean>(() => detectDarkTheme());
  const [isBackSide, setIsBackSide] = useState(false);
  const [webglError, setWebglError] = useState(false);
  const [resumeNote, setResumeNote] = useState<string | null>(null);
  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  // Refs synced into the Three.js animation loop without re-creating the WebGL context
  const isDarkRef = useRef(isDark);
  isDarkRef.current = isDark;
  const reducedMotionRef = useRef(reducedMotion);
  reducedMotionRef.current = reducedMotion;

  const physRef = useRef({
    px: reducedMotion ? 0 : 0.42, // subtle natural entrance swing
    py: REST_SLOT_Y,
    pz: 0,
    vx: 0,
    vy: 0,
    vz: 0,
    rotY: 0,
    vRotY: reducedMotion ? 0 : 0.035,
    targetFlip: 0,
    dragging: false,
    pointerDownX: 0,
    pointerDownY: 0,
    lastClientX: 0,
    lastClientY: 0,
    movedDist: 0,
    needsRender: true,
  });

  const actionsRef = useRef<{
    flip: () => void;
    reset: () => void;
    updateTheme: (dark: boolean) => void;
  } | null>(null);

  // Observe theme changes on <html> / .dark-theme
  useEffect(() => {
    const syncTheme = () => setIsDark(detectDarkTheme());
    syncTheme();

    const observer = new MutationObserver(syncTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });
    return () => observer.disconnect();
  }, []);

  // Observe prefers-reduced-motion dynamically
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => {
      setReducedMotion(e.matches);
      physRef.current.needsRender = true;
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Update Three.js textures & lighting whenever theme toggles
  useEffect(() => {
    actionsRef.current?.updateTheme(isDark);
  }, [isDark]);

  // Main Three.js Scene & Physics Loop
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.touchAction = 'none';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const fovDeg = 34;
    const camera = new THREE.PerspectiveCamera(
      fovDeg,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.1,
      100
    );

    const updateCameraFraming = () => {
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      const aspect = w / h;
      camera.aspect = aspect;

      const halfFovRad = THREE.MathUtils.degToRad(fovDeg * 0.5);
      const tanHalf = Math.tan(halfFovRad);
      // Fit full vertical span (~4.55 units) and horizontal swing width (~3.3 units)
      const zForHeight = 2.48 / tanHalf;
      const zForWidth = 1.65 / Math.max(0.35, aspect * tanHalf);
      camera.position.set(0, 0.2, Math.max(zForHeight, zForWidth));
      camera.lookAt(0, 0.2, 0);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      physRef.current.needsRender = true;
    };
    updateCameraFraming();

    // Studio Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, isDarkRef.current ? 0.92 : 0.88);
    scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight(0xfcfbf7, 0x26262b, 0.72);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff9f0, 1.85);
    keyLight.position.set(3.2, 4.4, 5.5);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xdbeafe, 0.75);
    fillLight.position.set(-4.0, 1.5, 3.2);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xfef3c7, 0.95);
    rimLight.position.set(0.5, 2.2, -5.0);
    scene.add(rimLight);

    // 1. Subtle Machined Top Anchor Mount (cleanly inside stage below pt-28 navbar)
    const topMountGroup = new THREE.Group();
    topMountGroup.position.set(0, MOUNT_Y + 0.04, 0);
    scene.add(topMountGroup);

    const mountMat = new THREE.MeshStandardMaterial({
      color: isDarkRef.current ? 0x383840 : 0x27272a,
      metalness: 0.75,
      roughness: 0.32,
    });
    const boltMat = new THREE.MeshStandardMaterial({
      color: 0xa1a1aa,
      metalness: 0.88,
      roughness: 0.22,
    });

    const mountPlateGeo = new THREE.BoxGeometry(0.56, 0.11, 0.08);
    const mountPlate = new THREE.Mesh(mountPlateGeo, mountMat);
    topMountGroup.add(mountPlate);

    const mountBoltGeo = new THREE.CylinderGeometry(0.022, 0.022, 0.095, 16);
    mountBoltGeo.rotateX(Math.PI / 2);
    const leftBolt = new THREE.Mesh(mountBoltGeo, boltMat);
    leftBolt.position.set(-0.2, 0, 0.005);
    const rightBolt = new THREE.Mesh(mountBoltGeo, boltMat);
    rightBolt.position.set(0.2, 0, 0.005);
    topMountGroup.add(leftBolt, rightBolt);

    const mountPinGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.24, 16);
    mountPinGeo.rotateZ(Math.PI / 2);
    const mountPin = new THREE.Mesh(mountPinGeo, boltMat);
    mountPin.position.set(0, -0.045, 0);
    topMountGroup.add(mountPin);

    // 2. Segmented Curved Woven Lanyard Strap Mesh
    let strapTex = createWovenStrapTexture(isDarkRef.current, maxAnisotropy);
    const strapGeo = buildStrapRibbonGeometry();
    const strapMat = new THREE.MeshStandardMaterial({
      map: strapTex,
      roughness: 0.82,
      metalness: 0.06,
      side: THREE.DoubleSide,
    });
    const strapMesh = new THREE.Mesh(strapGeo, strapMat);
    strapMesh.frustumCulled = false;
    scene.add(strapMesh);

    // 3. Metallic Swivel Hook Clasp Group
    const claspGroup = new THREE.Group();
    scene.add(claspGroup);

    const metalMat = new THREE.MeshStandardMaterial({
      color: 0xb4b4bc,
      metalness: 0.88,
      roughness: 0.22,
    });

    // Strap crimp clamp at top of clasp (y = +0.28 relative to slot pivot)
    const crimpGeo = new THREE.BoxGeometry(0.22, 0.085, 0.045);
    const crimpMesh = new THREE.Mesh(crimpGeo, metalMat);
    crimpMesh.position.set(0, 0.275, 0);
    claspGroup.add(crimpMesh);

    // Swivel barrel
    const barrelGeo = new THREE.CylinderGeometry(0.036, 0.042, 0.09, 18);
    const barrelMesh = new THREE.Mesh(barrelGeo, metalMat);
    barrelMesh.position.set(0, 0.195, 0);
    claspGroup.add(barrelMesh);

    // Lower swivel carabiner ring passing into the badge slot
    const ringGeo = new THREE.TorusGeometry(0.075, 0.018, 14, 30);
    const ringMesh = new THREE.Mesh(ringGeo, metalMat);
    ringMesh.position.set(0, 0.085, 0);
    claspGroup.add(ringMesh);

    // Subtle latch sleeve
    const gateGeo = new THREE.CylinderGeometry(0.021, 0.021, 0.08, 12);
    const gateMesh = new THREE.Mesh(gateGeo, boltMat);
    gateMesh.position.set(0.068, 0.095, 0);
    gateMesh.rotation.z = -0.18;
    claspGroup.add(gateMesh);

    // 4. Double-Sided Rounded Badge Card Group (pivots around slot hole at y=0 in badgeGroup)
    const badgeGroup = new THREE.Group();
    scene.add(badgeGroup);

    const cardShape = createRoundedCardShape();
    const cardBodyGeo = new THREE.ExtrudeGeometry(cardShape, {
      depth: CARD_DEPTH,
      bevelEnabled: true,
      bevelThickness: 0.01,
      bevelSize: 0.01,
      bevelSegments: 3,
      curveSegments: 16,
    });
    cardBodyGeo.translate(0, 0, -CARD_DEPTH / 2);

    const cardEdgeMat = new THREE.MeshStandardMaterial({
      color: isDarkRef.current ? 0x2e2e34 : 0x2a2a2e,
      roughness: 0.35,
      metalness: 0.22,
    });
    const cardBodyMesh = new THREE.Mesh(cardBodyGeo, cardEdgeMat);
    cardBodyMesh.position.set(0, -SLOT_CENTER_FROM_CARD_CENTER, 0);
    badgeGroup.add(cardBodyMesh);

    // Front & Back crisp high-DPI planar face meshes
    let frontTex = createFrontBadgeTexture(isDarkRef.current, maxAnisotropy);
    let backTex = createBackBadgeTexture(isDarkRef.current, maxAnisotropy);

    const frontFaceGeo = new THREE.ShapeGeometry(cardShape, 16);
    normalizePlanarCardUVs(frontFaceGeo);
    const frontMat = new THREE.MeshStandardMaterial({
      map: frontTex,
      roughness: 0.36,
      metalness: 0.06,
    });
    const frontMesh = new THREE.Mesh(frontFaceGeo, frontMat);
    frontMesh.position.set(0, -SLOT_CENTER_FROM_CARD_CENTER, CARD_DEPTH / 2 + 0.0108);
    badgeGroup.add(frontMesh);

    const backFaceGeo = new THREE.ShapeGeometry(cardShape, 16);
    normalizePlanarCardUVs(backFaceGeo);
    const backMat = new THREE.MeshStandardMaterial({
      map: backTex,
      roughness: 0.44,
      metalness: 0.04,
    });
    const backMesh = new THREE.Mesh(backFaceGeo, backMat);
    backMesh.position.set(0, -SLOT_CENTER_FROM_CARD_CENTER, -CARD_DEPTH / 2 - 0.0108);
    backMesh.rotation.y = Math.PI;
    badgeGroup.add(backMesh);

    // Slightly padded invisible hit plane for effortless pointer/touch grabbing
    const hitPlaneGeo = new THREE.PlaneGeometry(CARD_WIDTH + 0.45, CARD_HEIGHT + 0.55);
    const hitMat = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const hitMesh = new THREE.Mesh(hitPlaneGeo, hitMat);
    hitMesh.position.set(0, -SLOT_CENTER_FROM_CARD_CENTER + 0.1, 0);
    badgeGroup.add(hitMesh);

    // Reusable Three.js scratch vectors (zero per-frame GC allocation)
    const p0 = new THREE.Vector3(0, MOUNT_Y - 0.01, 0);
    const p1 = new THREE.Vector3();
    const p2 = new THREE.Vector3();
    const p3 = new THREE.Vector3();
    const curve = new THREE.CatmullRomCurve3([p0, p1, p2, p3]);
    const tangent = new THREE.Vector3();
    const normal = new THREE.Vector3();
    const binormal = new THREE.Vector3();
    const camDir = new THREE.Vector3(0, 0, 1);
    const pt = new THREE.Vector3();
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();

    const updateStrapGeometry = (claspTopX: number, claspTopY: number, claspTopZ: number, rotY: number) => {
      const p = physRef.current;
      p1.set(claspTopX * 0.22 - p.vx * 0.85, MOUNT_Y - STRAP_LENGTH * 0.34, claspTopZ * 0.22);
      p2.set(claspTopX * 0.68 - p.vx * 0.45, MOUNT_Y - STRAP_LENGTH * 0.72, claspTopZ * 0.68);
      p3.set(claspTopX, claspTopY, claspTopZ);

      const posAttr = strapGeo.attributes.position as THREE.BufferAttribute;
      const totalTwist = THREE.MathUtils.clamp(rotY * 0.28, -0.75, 0.75);

      for (let i = 0; i <= STRAP_SEGMENTS; i++) {
        const t = i / STRAP_SEGMENTS;
        curve.getPoint(t, pt);
        curve.getTangent(t, tangent).normalize();

        // Twist smoothly from 0 at top mount down to partial swivel twist at clasp
        const twist = totalTwist * t;
        const baseRightX = Math.cos(twist);
        const baseRightZ = -Math.sin(twist);
        binormal.set(baseRightX, 0, baseRightZ);
        // Orthonormalize against tangent
        binormal.addScaledVector(tangent, -binormal.dot(tangent)).normalize();
        normal.crossVectors(tangent, binormal).normalize();
        if (normal.dot(camDir) < 0) {
          normal.negate();
        }

        const baseIdx = i * 4;
        // 0: front-left
        posAttr.setXYZ(
          baseIdx,
          pt.x - binormal.x * STRAP_HALF_W + normal.x * STRAP_HALF_T,
          pt.y - binormal.y * STRAP_HALF_W + normal.y * STRAP_HALF_T,
          pt.z - binormal.z * STRAP_HALF_W + normal.z * STRAP_HALF_T
        );
        // 1: front-right
        posAttr.setXYZ(
          baseIdx + 1,
          pt.x + binormal.x * STRAP_HALF_W + normal.x * STRAP_HALF_T,
          pt.y + binormal.y * STRAP_HALF_W + normal.y * STRAP_HALF_T,
          pt.z + binormal.z * STRAP_HALF_W + normal.z * STRAP_HALF_T
        );
        // 2: back-right
        posAttr.setXYZ(
          baseIdx + 2,
          pt.x + binormal.x * STRAP_HALF_W - normal.x * STRAP_HALF_T,
          pt.y + binormal.y * STRAP_HALF_W - normal.y * STRAP_HALF_T,
          pt.z + binormal.z * STRAP_HALF_W - normal.z * STRAP_HALF_T
        );
        // 3: back-left
        posAttr.setXYZ(
          baseIdx + 3,
          pt.x - binormal.x * STRAP_HALF_W - normal.x * STRAP_HALF_T,
          pt.y - binormal.y * STRAP_HALF_W - normal.y * STRAP_HALF_T,
          pt.z - binormal.z * STRAP_HALF_W - normal.z * STRAP_HALF_T
        );
      }
      posAttr.needsUpdate = true;
      strapGeo.computeVertexNormals();
    };

    const syncActionsTheme = (dark: boolean) => {
      const nextStrapTex = createWovenStrapTexture(dark, maxAnisotropy);
      const nextFrontTex = createFrontBadgeTexture(dark, maxAnisotropy);
      const nextBackTex = createBackBadgeTexture(dark, maxAnisotropy);

      strapMat.map = nextStrapTex;
      strapMat.needsUpdate = true;
      frontMat.map = nextFrontTex;
      frontMat.needsUpdate = true;
      backMat.map = nextBackTex;
      backMat.needsUpdate = true;

      strapTex.dispose();
      frontTex.dispose();
      backTex.dispose();

      strapTex = nextStrapTex;
      frontTex = nextFrontTex;
      backTex = nextBackTex;

      mountMat.color.setHex(dark ? 0x383840 : 0x27272a);
      cardEdgeMat.color.setHex(dark ? 0x2e2e34 : 0x2a2a2e);
      ambientLight.intensity = dark ? 0.92 : 0.88;
      physRef.current.needsRender = true;
    };

    const flipBadge = () => {
      soundFX.paperSwipe();
      const p = physRef.current;
      p.targetFlip = Math.round(p.targetFlip / Math.PI) * Math.PI + Math.PI;
      if (!reducedMotionRef.current) {
        p.vx += (Math.random() - 0.5) * 0.025;
        p.vRotY += 0.045;
      }
      p.needsRender = true;
    };

    const resetBadge = () => {
      soundFX.tick(580);
      const p = physRef.current;
      p.targetFlip = 0;
      if (reducedMotionRef.current) {
        p.px = 0;
        p.py = REST_SLOT_Y;
        p.pz = 0;
        p.vx = 0;
        p.vy = 0;
        p.vz = 0;
        p.rotY = 0;
        p.vRotY = 0;
      } else {
        p.vx = -p.px * 0.08;
        p.vy = (REST_SLOT_Y - p.py) * 0.08;
        p.vRotY = -p.rotY * 0.06;
      }
      p.needsRender = true;
    };

    actionsRef.current = {
      flip: flipBadge,
      reset: resetBadge,
      updateTheme: syncActionsTheme,
    };

    // Pointer / Touch Interaction Handlers
    const updatePointerNdc = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
    };

    const onPointerDown = (e: PointerEvent) => {
      updatePointerNdc(e.clientX, e.clientY);
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObject(hitMesh, false);
      if (hits.length === 0) return;

      const p = physRef.current;
      p.dragging = true;
      p.pointerDownX = e.clientX;
      p.pointerDownY = e.clientY;
      p.lastClientX = e.clientX;
      p.lastClientY = e.clientY;
      p.movedDist = 0;
      p.needsRender = true;
      renderer.domElement.style.cursor = 'grabbing';
      soundFX.tick(620);
    };

    const onPointerMove = (e: PointerEvent) => {
      const p = physRef.current;
      if (!p.dragging) {
        updatePointerNdc(e.clientX, e.clientY);
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObject(hitMesh, false);
        renderer.domElement.style.cursor = hits.length > 0 ? 'grab' : 'default';
        return;
      }

      const dx = e.clientX - p.lastClientX;
      const dy = e.clientY - p.lastClientY;
      p.lastClientX = e.clientX;
      p.lastClientY = e.clientY;
      p.movedDist += Math.hypot(dx, dy);

      if (reducedMotionRef.current) return;

      const worldScale = 0.0085;
      const maxPullX = container.clientWidth <= 768 ? 1.05 : 1.85;
      p.px = THREE.MathUtils.clamp(p.px + dx * worldScale, -maxPullX, maxPullX);
      p.py = THREE.MathUtils.clamp(
        p.py - dy * worldScale * 0.75,
        REST_SLOT_Y - 0.55,
        REST_SLOT_Y + 0.45
      );
      p.pz = THREE.MathUtils.clamp(Math.abs(p.px) * 0.14, 0, 0.25);

      p.vx = dx * 0.0048;
      p.vy = -dy * 0.0038;

      // Horizontal drag spins the badge around Y with natural angular momentum
      p.rotY += dx * 0.0155;
      p.vRotY = dx * 0.0105;
      p.needsRender = true;
    };

    const onPointerUp = () => {
      const p = physRef.current;
      if (!p.dragging) return;
      p.dragging = false;
      renderer.domElement.style.cursor = 'grab';

      if (reducedMotionRef.current || p.movedDist < 6) {
        flipBadge();
        return;
      }

      // Snap target to nearest 180° face weighted by angular momentum
      const projected = p.rotY + p.vRotY * 11;
      p.targetFlip = Math.round(projected / Math.PI) * Math.PI;
      p.needsRender = true;
      soundFX.tick(520);
    };

    const canvasEl = renderer.domElement;
    canvasEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);

    window.addEventListener('resize', updateCameraFraming);
    const resizeObserver = new ResizeObserver(updateCameraFraming);
    resizeObserver.observe(container);

    // Physics + Render Animation Loop
    let rafId = 0;
    let lastBackState = false;
    let lastTime = performance.now();

    const animate = (now: number) => {
      const dt = Math.min(2.2, Math.max(0.4, (now - lastTime) / 16.6667));
      lastTime = now;

      const p = physRef.current;
      const isReduced = reducedMotionRef.current;

      if (isReduced) {
        // Gentle, oscillation-free settle for prefers-reduced-motion
        p.px += (0 - p.px) * 0.22 * dt;
        p.py += (REST_SLOT_Y - p.py) * 0.22 * dt;
        p.pz += (0 - p.pz) * 0.22 * dt;
        p.rotY += (p.targetFlip - p.rotY) * 0.22 * dt;
        p.vx = 0;
        p.vy = 0;
        p.vz = 0;
        p.vRotY = 0;
      } else if (!p.dragging) {
        // Damped spring-pendulum restoring forces (~2.5-3s organic settle)
        const kx = 0.042;
        const ky = 0.075;
        const kz = 0.065;
        const dampLin = Math.pow(0.942, dt);

        p.vx = (p.vx - p.px * kx * dt) * dampLin;
        p.vy = (p.vy + (REST_SLOT_Y - p.py) * ky * dt) * Math.pow(0.91, dt);
        p.vz = (p.vz - p.pz * kz * dt) * dampLin;

        p.px += p.vx * dt;
        p.py += p.vy * dt;
        p.pz += p.vz * dt;

        // Tether constraint so strap length remains realistic when swinging wide
        const anchorToSlotX = p.px;
        const anchorToSlotY = p.py - MOUNT_Y;
        const dist = Math.hypot(anchorToSlotX, anchorToSlotY);
        const maxDist = STRAP_LENGTH + CLASP_HEIGHT + 0.04;
        if (dist > maxDist) {
          const pull = (dist - maxDist) / dist;
          p.px -= anchorToSlotX * pull * 0.5;
          p.py -= anchorToSlotY * pull * 0.5;
        }

        // Damped angular twist spring toward target 0 or 180deg face
        const diffY = p.targetFlip - p.rotY;
        p.vRotY = (p.vRotY + diffY * 0.052 * dt) * Math.pow(0.915, dt);
        p.rotY += p.vRotY * dt;
      }

      // Compute natural pendulum roll (Z) and pitch (X) from displacement & velocity
      const swingZ = isReduced
        ? 0
        : THREE.MathUtils.clamp(-p.px * 0.22 - p.vx * 1.4, -0.42, 0.42);
      const tiltX = isReduced
        ? 0
        : THREE.MathUtils.clamp((p.py - REST_SLOT_Y) * 0.25 + p.vy * 1.2, -0.32, 0.32);

      badgeGroup.position.set(p.px, p.py, p.pz);
      badgeGroup.rotation.set(tiltX, p.rotY, swingZ);

      // Position clasp right above badge slot, sharing pendulum tilt & partial swivel
      claspGroup.position.set(p.px, p.py, p.pz);
      claspGroup.rotation.set(tiltX * 0.65, p.rotY * 0.28, swingZ * 0.85);

      // Top of clasp in world space (0.315 above slot along rotated clasp up-axis)
      const claspOffset = new THREE.Vector3(0, CLASP_HEIGHT, 0).applyEuler(claspGroup.rotation);
      const claspTopX = p.px + claspOffset.x;
      const claspTopY = p.py + claspOffset.y;
      const claspTopZ = p.pz + claspOffset.z;

      updateStrapGeometry(claspTopX, claspTopY, claspTopZ, p.rotY);

      // Track whether back face is currently facing viewer for accessible button label
      const normY = ((p.rotY % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      const showingBack = Math.abs(normY - Math.PI) < Math.PI / 2;
      if (showingBack !== lastBackState) {
        lastBackState = showingBack;
        setIsBackSide(showingBack);
      }

      const settled =
        isReduced &&
        Math.abs(p.px) < 0.001 &&
        Math.abs(p.py - REST_SLOT_Y) < 0.001 &&
        Math.abs(p.targetFlip - p.rotY) < 0.001;

      if (!settled || p.needsRender) {
        renderer.render(scene, camera);
        p.needsRender = false;
      }

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      actionsRef.current = null;

      canvasEl.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      window.removeEventListener('resize', updateCameraFraming);
      resizeObserver.disconnect();

      mountPlateGeo.dispose();
      mountBoltGeo.dispose();
      mountPinGeo.dispose();
      strapGeo.dispose();
      crimpGeo.dispose();
      barrelGeo.dispose();
      ringGeo.dispose();
      gateGeo.dispose();
      cardBodyGeo.dispose();
      frontFaceGeo.dispose();
      backFaceGeo.dispose();
      hitPlaneGeo.dispose();

      mountMat.dispose();
      boltMat.dispose();
      strapMat.dispose();
      metalMat.dispose();
      cardEdgeMat.dispose();
      frontMat.dispose();
      backMat.dispose();
      hitMat.dispose();

      strapTex.dispose();
      frontTex.dispose();
      backTex.dispose();

      renderer.dispose();
      if (canvasEl.parentNode === container) {
        container.removeChild(canvasEl);
      }
    };
  }, []);

  const handleResumeClick = useCallback(async () => {
    soundFX.tick(720);
    const triggerSummaryDownload = () => {
      const summary = [
        'HEET MEHTA — SOFTWARE & SYSTEMS ENGINEER',
        'CS @ NST-ADYPU (Turing Batch) | BS Data Science @ IIT Madras',
        'Status: Open to Internships',
        `Email: ${emailAddress}`,
        `GitHub: ${githubUrl}`,
        `LinkedIn: ${linkedinUrl}`,
      ].join('\n');
      const blob = new Blob([summary], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Heet_Mehta_Resume_Summary.txt';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setResumeNote('Summary saved');
      window.setTimeout(() => setResumeNote(null), 2200);
    };

    try {
      const res = await fetch(resumeUrl, { method: 'HEAD' });
      const ct = res.headers.get('content-type') || '';
      if (res.ok && ct.includes('pdf')) {
        window.open(resumeUrl, '_blank', 'noopener,noreferrer');
      } else {
        triggerSummaryDownload();
      }
    } catch {
      triggerSummaryDownload();
    }
  }, [emailAddress, githubUrl, linkedinUrl, resumeUrl]);

  const pillClass =
    'inline-flex items-center gap-1.5 h-8 px-3 rounded-md bg-[var(--surface-elevated)] dark:bg-[#18181B] border border-[var(--border-hairline)] dark:border-[rgba(255,255,255,0.10)] text-[var(--ink-primary)] hover:bg-black/[0.04] dark:hover:bg-[#1E1E22] shadow-[0_1px_4px_rgba(0,0,0,0.04)] dark:shadow-[0_2px_10px_rgba(0,0,0,0.35)] font-mono-tech text-[10.5px] uppercase tracking-wider transition-colors active:scale-[0.98] cursor-pointer whitespace-nowrap';

  return (
    <section
      aria-label="3D Studio Lanyard Pass"
      className="relative w-full h-full overflow-hidden overflow-x-hidden pt-28 pb-5 sm:pb-7 px-4 flex flex-col items-center justify-between select-none"
    >
      {/* Top-Edge Gradient Fade Mask keeping floating navbar area visually unobstructed */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 right-0 h-28 z-20 bg-gradient-to-b from-[var(--paper-bg)] via-[var(--paper-bg)]/85 to-transparent"
      />

      {/* Responsive 3D WebGL Stage (strictly positioned below pt-28 navbar clearance) */}
      <div className="relative flex-1 w-full min-h-0 flex items-center justify-center">
        {webglError ? (
          <div className="w-full max-w-[300px] rounded-[20px] p-6 bg-[#161618] dark:bg-[#18181B] text-[#F3F3F0] border border-white/15 dark:border-[rgba(255,255,255,0.10)] shadow-2xl space-y-4">
            <div className="flex items-center justify-between font-mono-tech text-[10px] uppercase text-neutral-400">
              <span>HM · PASS 01</span>
              <span className="inline-flex items-center gap-1.5 text-emerald-400">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                OPEN TO INTERNSHIPS
              </span>
            </div>
            <div>
              <h2 className="text-[24px] font-semibold tracking-tight text-white">Heet Mehta</h2>
              <p className="text-[13px] text-neutral-300">Software &amp; Systems Engineer</p>
            </div>
            <div className="space-y-1.5 pt-2 border-t border-white/10 text-[12px] text-neutral-300">
              <p>CS @ NST-ADYPU (Turing Batch)</p>
              <p>BS Data Science @ IIT Madras</p>
            </div>
            <p className="pt-2 border-t border-white/10 text-[12px] italic text-neutral-400">
              &ldquo;Engineering with proof, not adjectives.&rdquo;
            </p>
          </div>
        ) : (
          <div
            ref={containerRef}
            className="w-full h-full relative"
            aria-label="Interactive 3D lanyard ID pass. Drag or flick to swing and spin, or click to flip."
          />
        )}
      </div>

      {/* Below-Stage Quick Links & Flip / Reset Controls */}
      <div className="relative z-30 shrink-0 mt-2 flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 max-w-full">
        <a
          href={githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => soundFX.tick(720)}
          className={pillClass}
        >
          <svg
            viewBox="0 0 24 24"
            className="w-3.5 h-3.5 shrink-0"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
          </svg>
          <span>GitHub</span>
          <ArrowUpRight size={11} className="opacity-60" />
        </a>

        <a
          href={linkedinUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => soundFX.tick(720)}
          className={pillClass}
        >
          <svg
            viewBox="0 0 24 24"
            className="w-3.5 h-3.5 shrink-0"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
          </svg>
          <span>LinkedIn</span>
          <ArrowUpRight size={11} className="opacity-60" />
        </a>

        <a
          href={`mailto:${emailAddress}`}
          onClick={() => soundFX.tick(720)}
          className={pillClass}
        >
          <Mail size={12.5} />
          <span>Email</span>
        </a>

        <button
          type="button"
          onClick={() => {
            void handleResumeClick();
          }}
          className={pillClass}
        >
          <FileDown size={12.5} />
          <span>{resumeNote ?? 'Resume PDF'}</span>
        </button>

        <span
          aria-hidden="true"
          className="hidden sm:inline-block w-px h-5 mx-0.5 bg-[var(--border-hairline)] dark:bg-[rgba(255,255,255,0.10)]"
        />

        <button
          type="button"
          onClick={() => actionsRef.current?.flip()}
          className={pillClass}
          title="Flip badge 180 degrees"
        >
          <RotateCw size={12.5} />
          <span>{isBackSide ? 'Front' : 'Flip 180°'}</span>
        </button>

        <button
          type="button"
          onClick={() => actionsRef.current?.reset()}
          className={pillClass}
          title="Reset pass position"
        >
          <RotateCcw size={12.5} />
          <span>Reset</span>
        </button>
      </div>
    </section>
  );
};
