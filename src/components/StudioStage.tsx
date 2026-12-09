import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ArrowUpRight, FileDown, Mail } from './icons/StudioIcons';
import { useResolvedTheme } from '../context/ThemeContext';
import { soundFX } from '../utils/sound';

export interface StudioStageProps {
  githubUrl?: string;
  linkedinUrl?: string;
  emailAddress?: string;
  resumeUrl?: string;
}

const DEFAULT_GITHUB_URL = 'https://github.com/heetwave16';
const DEFAULT_LINKEDIN_URL = 'https://www.linkedin.com';
const DEFAULT_EMAIL = 'heet@heetmehta.dev';
const DEFAULT_RESUME_URL = '/resume.pdf';

// Molded 3D polycarbonate bezel & recessed matte-white insert card geometry
const CARD_WIDTH = 2.08;
const CARD_HEIGHT = 3.10;
const CARD_RADIUS = 0.16;
const FRAME_DEPTH = 0.072; // ~7px side wall + 0.010 front/back bevel (~11-12px total edge)
const FRAME_BEVEL = 0.010;

const INSERT_WIDTH = 1.91;
const INSERT_HEIGHT = 2.66;
const INSERT_RADIUS = 0.09;
const INSERT_OFFSET_Y = -0.135; // Centers insert window cleanly beneath the top slot bridge
const CORE_DEPTH = 0.050; // Recessed 0.021 units behind outer bezel face (±0.046 vs ±0.025)

const SLOT_WIDTH = 0.44;
const SLOT_HEIGHT = 0.092;
const SLOT_CENTER_FROM_CARD_CENTER = 1.37; // Sits inside the solid top bezel bridge

const MOUNT_Y = 2.68;
const REST_SLOT_Y = 0.78;
const STRAP_LENGTH = 1.48; // Anchored cleanly above viewport frame so strap clears top nav
const CLASP_HEIGHT = 0.40; // From clasp top down to slot pivot
const STRAP_SEGMENTS = 28;
const STRAP_HALF_W = 0.092;
const STRAP_HALF_T = 0.008;

const HALO_PARTICLE_COUNT = 1800;

interface HaloParticle {
  unitX: number;
  unitY: number;
  ox: number;
  oy: number;
  vx: number;
  vy: number;
  size: number;
  bucket: 0 | 1 | 2 | 3;
  springK: number;
  damping: number;
  phase: number;
}

interface BadgeProjectionState {
  active: boolean;
  topX: number;
  topY: number;
  midX: number;
  midY: number;
  botX: number;
  botY: number;
  vxScreen: number;
  vyScreen: number;
  speed: number;
  spinEnergy: number;
  dragging: boolean;
  pulseEnergy: number;
}

function createSeededRandom(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function createHaloParticles(): HaloParticle[] {
  const rand = createSeededRandom(202601);
  const particles: HaloParticle[] = [];

  for (let i = 0; i < HALO_PARTICLE_COUNT; i++) {
    const baseAngle = (i / HALO_PARTICLE_COUNT) * Math.PI * 2;
    const angle = baseAngle + (rand() - 0.5) * 0.14;

    // Organic radial band: dense stippled core ring with soft inward/outward dispersion
    const gaussianApprox = (rand() + rand() + rand() - 1.5) / 1.5; // [-1, 1] peaked at 0
    const mistLayer = rand() < 0.22 ? (rand() - 0.5) * 0.34 : 0;
    const angularRipple = Math.sin(angle * 7 + rand() * 0.8) * 0.018;
    const radialScale = 1 + gaussianApprox * 0.13 + mistLayer + angularRipple;

    const rRoll = rand();
    const size = rRoll < 0.6 ? 0.72 + rand() * 0.48 : rRoll < 0.9 ? 1.15 + rand() * 0.45 : 1.55 + rand() * 0.45;
    const bRoll = rand();
    const bucket: 0 | 1 | 2 | 3 =
      bRoll < 0.28 ? 0 : bRoll < 0.62 ? 1 : bRoll < 0.88 ? 2 : 3;

    particles.push({
      unitX: Math.cos(angle) * radialScale,
      unitY: Math.sin(angle) * radialScale,
      ox: 0,
      oy: 0,
      vx: 0,
      vy: 0,
      size,
      bucket,
      springK: 0.032 + rand() * 0.024,
      damping: 0.855 + rand() * 0.055,
      phase: rand() * Math.PI * 2,
    });
  }

  return particles;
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
    // Rich woven black nylon strap (slightly lifted graphite in dark mode so weave stays legible)
    ctx.fillStyle = isDark ? '#1c1c21' : '#121215';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Fine nylon twill weave ribs
    ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.075)' : 'rgba(255,255,255,0.07)';
    ctx.lineWidth = 2;
    for (let y = -256; y < 768; y += 8) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(256, y + 128);
      ctx.stroke();
    }

    ctx.strokeStyle = 'rgba(0,0,0,0.45)';
    ctx.lineWidth = 1.5;
    for (let y = -256; y < 768; y += 8) {
      ctx.beginPath();
      ctx.moveTo(0, y + 4);
      ctx.lineTo(256, y + 132);
      ctx.stroke();
    }

    // Woven edge stitching rails
    ctx.strokeStyle = isDark ? 'rgba(243,243,240,0.20)' : 'rgba(255,255,255,0.18)';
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
    ctx.fillStyle = isDark ? 'rgba(243,243,240,0.16)' : 'rgba(255,255,255,0.14)';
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

function drawInsertCardRecessShadow(ctx: CanvasRenderingContext2D, W: number, H: number) {
  // Subtle perimeter ambient occlusion shadow cast by the raised matte-black bezel rim
  const topGrad = ctx.createLinearGradient(0, 0, 0, 44);
  topGrad.addColorStop(0, 'rgba(0,0,0,0.14)');
  topGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = topGrad;
  ctx.fillRect(0, 0, W, 44);

  const botGrad = ctx.createLinearGradient(0, H, 0, H - 36);
  botGrad.addColorStop(0, 'rgba(0,0,0,0.10)');
  botGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = botGrad;
  ctx.fillRect(0, H - 36, W, 36);

  const leftGrad = ctx.createLinearGradient(0, 0, 34, 0);
  leftGrad.addColorStop(0, 'rgba(0,0,0,0.10)');
  leftGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = leftGrad;
  ctx.fillRect(0, 0, 34, H);

  const rightGrad = ctx.createLinearGradient(W, 0, W - 34, 0);
  rightGrad.addColorStop(0, 'rgba(0,0,0,0.10)');
  rightGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = rightGrad;
  ctx.fillRect(W - 34, 0, 34, H);
}

function createFrontBadgeTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const W = 1024;
  const H = 1426; // Matches INSERT_WIDTH : INSERT_HEIGHT (1.91 : 2.66)
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Crisp matte-white archival insert cardstock
    const bgGrad = ctx.createLinearGradient(0, 0, W, H);
    bgGrad.addColorStop(0, '#FAFAF6');
    bgGrad.addColorStop(0.55, '#F5F4EE');
    bgGrad.addColorStop(1, '#EEEDE6');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Subtle drafting grid texture
    ctx.strokeStyle = 'rgba(20,20,20,0.036)';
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
    ctx.strokeStyle = 'rgba(20,20,20,0.13)';
    ctx.lineWidth = 2.5;
    drawRoundedRectPath(ctx, 26, 26, W - 52, H - 52, 42);
    ctx.stroke();

    // Header row
    const padX = 72;
    ctx.fillStyle = '#575752';
    ctx.font = '600 24px "JetBrains Mono", ui-monospace, monospace';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillText('HM · STUDIO PASS 01', padX, 106);

    // "Open to Internships" pill badge with live emerald indicator
    const pillW = 362;
    const pillH = 52;
    const pillX = W - padX - pillW;
    const pillY = 80;
    ctx.fillStyle = 'rgba(20,20,20,0.05)';
    drawRoundedRectPath(ctx, pillX, pillY, pillW, pillH, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(20,20,20,0.14)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Emerald dot
    ctx.fillStyle = '#16A34A';
    ctx.beginPath();
    ctx.arc(pillX + 26, pillY + pillH / 2, 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#141414';
    ctx.font = '600 21px "JetBrains Mono", ui-monospace, monospace';
    ctx.textAlign = 'left';
    ctx.fillText('OPEN TO INTERNSHIPS', pillX + 46, pillY + pillH / 2 + 1);

    // Monogram emblem block
    const emblemSize = 148;
    const emblemY = 204;
    ctx.fillStyle = '#141414';
    drawRoundedRectPath(ctx, padX, emblemY, emblemSize, emblemSize, 30);
    ctx.fill();

    ctx.fillStyle = '#F7F7F4';
    ctx.font = '700 66px "Inter", -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('HM', padX + emblemSize / 2, emblemY + emblemSize / 2 + 3);

    // Index stamp right of emblem
    ctx.textAlign = 'right';
    ctx.fillStyle = '#6E6E68';
    ctx.font = '500 22px "JetBrains Mono", ui-monospace, monospace';
    ctx.fillText('ID // 2026-TURING', W - padX, emblemY + 34);
    ctx.fillStyle = '#4A4A46';
    ctx.fillText('18.52°N · 73.85°E', W - padX, emblemY + 70);

    // Name & Role
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#141414';
    ctx.font = '700 88px "Inter", -apple-system, sans-serif';
    ctx.fillText('Heet Mehta', padX, 498);

    ctx.fillStyle = '#4B4B47';
    ctx.font = '500 35px "Inter", -apple-system, sans-serif';
    ctx.fillText('Software & Systems Engineer', padX, 558);

    // Hairline divider
    ctx.strokeStyle = 'rgba(20,20,20,0.14)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(padX, 624);
    ctx.lineTo(W - padX, 624);
    ctx.stroke();

    // Academic Credentials Blocks
    const drawCredentialRow = (y: number, code: string, title: string, detail: string) => {
      ctx.fillStyle = 'rgba(20,20,20,0.035)';
      drawRoundedRectPath(ctx, padX, y, W - padX * 2, 158, 20);
      ctx.fill();
      ctx.strokeStyle = 'rgba(20,20,20,0.11)';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#6E6E68';
      ctx.font = '600 21px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillText(code, padX + 30, y + 46);

      ctx.fillStyle = '#141414';
      ctx.font = '600 33px "Inter", -apple-system, sans-serif';
      ctx.fillText(title, padX + 30, y + 96);

      ctx.fillStyle = '#52524E';
      ctx.font = '500 22px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillText(detail, padX + 30, y + 134);
    };

    drawCredentialRow(
      672,
      'PROGRAM · 01',
      'CS @ NST-ADYPU (Turing Batch)',
      'SYSTEMS · ALGORITHMS · COMPILERS'
    );
    drawCredentialRow(
      860,
      'PROGRAM · 02',
      'BS Data Science @ IIT Madras',
      'STATISTICAL ML · DATA SYSTEMS'
    );

    // Holographic security foil strip
    const holoY = 1134;
    const holoGrad = ctx.createLinearGradient(padX, holoY, W - padX, holoY + 38);
    holoGrad.addColorStop(0, '#27272A');
    holoGrad.addColorStop(0.22, '#71717A');
    holoGrad.addColorStop(0.42, '#E4E4E7');
    holoGrad.addColorStop(0.58, '#52525B');
    holoGrad.addColorStop(0.78, '#D4D4D8');
    holoGrad.addColorStop(1, '#27272A');
    ctx.fillStyle = holoGrad;
    drawRoundedRectPath(ctx, padX, holoY, W - padX * 2, 32, 16);
    ctx.fill();

    // Fine foil micro-bars
    ctx.strokeStyle = 'rgba(20,20,22,0.28)';
    ctx.lineWidth = 2;
    for (let x = padX + 24; x < W - padX - 16; x += 22) {
      ctx.beginPath();
      ctx.moveTo(x, holoY + 4);
      ctx.lineTo(x + 12, holoY + 28);
      ctx.stroke();
    }

    // Bottom footer rule & labels
    ctx.strokeStyle = 'rgba(20,20,20,0.14)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(padX, 1222);
    ctx.lineTo(W - padX, 1222);
    ctx.stroke();

    ctx.fillStyle = '#575752';
    ctx.font = '500 22px "JetBrains Mono", ui-monospace, monospace';
    ctx.textAlign = 'left';
    ctx.fillText('PUNE · IN · IST', padX, 1280);

    ctx.fillStyle = '#141414';
    ctx.textAlign = 'right';
    ctx.fillText('DRAG / FLICK TO FLIP ↻', W - padX, 1280);

    ctx.fillStyle = '#6E6E68';
    ctx.textAlign = 'left';
    ctx.font = '500 20px "JetBrains Mono", ui-monospace, monospace';
    ctx.fillText('VERIFIED CREDENTIAL · FRONT FACE', padX, 1336);

    drawInsertCardRecessShadow(ctx, W, H);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, maxAnisotropy);
  texture.needsUpdate = true;
  return texture;
}

function createBackBadgeTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const W = 1024;
  const H = 1426;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Crisp matte-white archival insert cardstock on back face
    const bgGrad = ctx.createLinearGradient(0, 0, W, H);
    bgGrad.addColorStop(0, '#F9F8F3');
    bgGrad.addColorStop(0.55, '#F4F3EC');
    bgGrad.addColorStop(1, '#ECEBE4');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Subtle paper/drafting grid
    ctx.strokeStyle = 'rgba(20,20,20,0.036)';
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
    ctx.strokeStyle = 'rgba(20,20,20,0.13)';
    ctx.lineWidth = 2.5;
    drawRoundedRectPath(ctx, 26, 26, W - 52, H - 52, 42);
    ctx.stroke();

    const padX = 72;
    const inkPrimary = '#141414';
    const inkSecondary = '#52524E';
    const inkMuted = '#787872';
    const hairline = 'rgba(20,20,20,0.14)';

    // Top metadata header
    ctx.fillStyle = inkMuted;
    ctx.font = '600 24px "JetBrains Mono", ui-monospace, monospace';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillText('REVERSE · PRINCIPLE', padX, 106);
    ctx.textAlign = 'right';
    ctx.fillText('PASS N° 01 · MMXXVI', W - padX, 106);

    // Manifesto Quote
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = inkPrimary;
    ctx.font = '700 84px "Inter", -apple-system, sans-serif';
    ctx.fillText('Engineering', padX, 254);
    ctx.fillText('with proof,', padX, 352);
    ctx.fillText('not adjectives.', padX, 450);

    ctx.fillStyle = inkSecondary;
    ctx.font = '400 32px "Inter", -apple-system, sans-serif';
    ctx.fillText('Systems, reproducible ML, and tactile', padX, 534);
    ctx.fillText('interfaces built with measurable weight.', padX, 580);

    // Pass Metadata Matrix
    ctx.strokeStyle = hairline;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(padX, 650);
    ctx.lineTo(W - padX, 650);
    ctx.stroke();

    const metaRows: Array<[string, string, string, string]> = [
      ['HOLDER', 'HEET MEHTA', 'STATUS', 'OPEN TO INTERNSHIPS'],
      ['COHORT', 'NST TURING · IITM BS', 'BASE', 'PUNE / VASAI, IN'],
      ['FOCUS', 'SYSTEMS · ML · WEBGL', 'AUTH', 'HM-2026-VERIFIED'],
    ];

    metaRows.forEach(([k1, v1, k2, v2], i) => {
      const y = 708 + i * 102;
      ctx.fillStyle = inkMuted;
      ctx.font = '500 20px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillText(k1, padX, y);
      ctx.fillText(k2, W / 2 + 20, y);

      ctx.fillStyle = inkPrimary;
      ctx.font = '600 25px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillText(v1, padX, y + 38);
      ctx.fillStyle = i === 0 ? '#15803D' : inkPrimary;
      ctx.fillText(v2, W / 2 + 20, y + 38);

      ctx.strokeStyle = hairline;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(padX, y + 66);
      ctx.lineTo(W - padX, y + 66);
      ctx.stroke();
    });

    // Crisp Vector-Drawn Scannable Barcode Area
    const bcTop = 1044;
    const bcH = 192;
    const bcPad = padX;
    const bcInnerW = W - bcPad * 2;

    ctx.fillStyle = '#FFFFFF';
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

    ctx.fillStyle = '#111111';
    let cursorX = quietX;
    for (let i = 0; i < barPattern.length; i++) {
      const w = barPattern[i] * unitPx;
      if (i % 2 === 0) {
        ctx.fillRect(Math.round(cursorX), bcTop + 26, Math.max(2, Math.round(w)), bcH - 34);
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

    drawInsertCardRecessShadow(ctx, W, H);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, maxAnisotropy);
  texture.needsUpdate = true;
  return texture;
}

function appendRoundedRectPath(
  target: THREE.Path,
  hw: number,
  hh: number,
  r: number,
  centerY = 0,
  clockwise = false
) {
  if (clockwise) {
    target.moveTo(-hw + r, centerY - hh);
    target.quadraticCurveTo(-hw, centerY - hh, -hw, centerY - hh + r);
    target.lineTo(-hw, centerY + hh - r);
    target.quadraticCurveTo(-hw, centerY + hh, -hw + r, centerY + hh);
    target.lineTo(hw - r, centerY + hh);
    target.quadraticCurveTo(hw, centerY + hh, hw, centerY + hh - r);
    target.lineTo(hw, centerY - hh + r);
    target.quadraticCurveTo(hw, centerY - hh, hw - r, centerY - hh);
    target.lineTo(-hw + r, centerY - hh);
  } else {
    target.moveTo(-hw + r, centerY - hh);
    target.lineTo(hw - r, centerY - hh);
    target.quadraticCurveTo(hw, centerY - hh, hw, centerY - hh + r);
    target.lineTo(hw, centerY + hh - r);
    target.quadraticCurveTo(hw, centerY + hh, hw - r, centerY + hh);
    target.lineTo(-hw + r, centerY + hh);
    target.quadraticCurveTo(-hw, centerY + hh, -hw, centerY + hh - r);
    target.lineTo(-hw, centerY - hh + r);
    target.quadraticCurveTo(-hw, centerY - hh, -hw + r, centerY - hh);
  }
}

function createBezelFrameShape(): THREE.Shape {
  const shape = new THREE.Shape();
  appendRoundedRectPath(shape, CARD_WIDTH / 2, CARD_HEIGHT / 2, CARD_RADIUS, 0, false);

  // Hole 1: Punched capsule lanyard slot in the solid top bezel bridge (clockwise)
  const sw = SLOT_WIDTH / 2;
  const sh = SLOT_HEIGHT / 2;
  const sy = SLOT_CENTER_FROM_CARD_CENTER;
  const slotHole = new THREE.Path();
  slotHole.moveTo(-sw + sh, sy - sh);
  slotHole.absarc(-sw + sh, sy, sh, -Math.PI / 2, Math.PI / 2, true);
  slotHole.lineTo(sw - sh, sy + sh);
  slotHole.absarc(sw - sh, sy, sh, Math.PI / 2, -Math.PI / 2, true);
  slotHole.lineTo(-sw + sh, sy - sh);
  shape.holes.push(slotHole);

  // Hole 2: Recessed insert card window on both front & back faces (clockwise)
  const windowHole = new THREE.Path();
  appendRoundedRectPath(
    windowHole,
    INSERT_WIDTH / 2,
    INSERT_HEIGHT / 2,
    INSERT_RADIUS,
    INSERT_OFFSET_Y,
    true
  );
  shape.holes.push(windowHole);

  return shape;
}

function createInsertCardShape(pad = 0): THREE.Shape {
  const shape = new THREE.Shape();
  appendRoundedRectPath(
    shape,
    INSERT_WIDTH / 2 + pad,
    INSERT_HEIGHT / 2 + pad,
    INSERT_RADIUS,
    0,
    false
  );
  return shape;
}

function normalizeInsertCardUVs(geometry: THREE.BufferGeometry) {
  const pos = geometry.attributes.position;
  const uvs = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    uvs[i * 2] = (x + INSERT_WIDTH / 2) / INSERT_WIDTH;
    uvs[i * 2 + 1] = (y + INSERT_HEIGHT / 2) / INSERT_HEIGHT;
  }
  geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
}

function createCarabinerLoopGeometry(): THREE.TubeGeometry {
  // Oval/D-profile carabiner loop in the YZ plane clearing the ±0.046 bezel thickness & +0.190 top edge
  const pts = [
    new THREE.Vector3(0, 0.248, 0),
    new THREE.Vector3(0, 0.215, 0.068),
    new THREE.Vector3(0, 0.115, 0.088),
    new THREE.Vector3(0, 0.020, 0.072),
    new THREE.Vector3(0, -0.006, 0),
    new THREE.Vector3(0, 0.020, -0.072),
    new THREE.Vector3(0, 0.115, -0.088),
    new THREE.Vector3(0, 0.215, -0.068),
  ];
  const loopCurve = new THREE.CatmullRomCurve3(pts, true, 'centripetal', 0.5);
  return new THREE.TubeGeometry(loopCurve, 48, 0.0155, 14, true);
}

function buildStrapRibbonGeometry(): THREE.BufferGeometry {
  const ringCount = STRAP_SEGMENTS + 1;
  const vertsPerRing = 4;
  const positions = new Float32Array(ringCount * vertsPerRing * 3);
  const uvs = new Float32Array(ringCount * vertsPerRing * 2);
  const indices: number[] = [];

  for (let i = 0; i < ringCount; i++) {
    const v = i / STRAP_SEGMENTS;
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

function pointToSegmentDistSq(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number
): { distSq: number; cx: number; cy: number } {
  const abx = bx - ax;
  const aby = by - ay;
  const lenSq = abx * abx + aby * aby;
  if (lenSq <= 0.0001) {
    const dx = px - ax;
    const dy = py - ay;
    return { distSq: dx * dx + dy * dy, cx: ax, cy: ay };
  }
  const t = Math.max(0, Math.min(1, ((px - ax) * abx + (py - ay) * aby) / lenSq));
  const cx = ax + abx * t;
  const cy = ay + aby * t;
  const dx = px - cx;
  const dy = py - cy;
  return { distSq: dx * dx + dy * dy, cx, cy };
}

export const StudioStage: React.FC<StudioStageProps> = ({
  githubUrl = DEFAULT_GITHUB_URL,
  linkedinUrl = DEFAULT_LINKEDIN_URL,
  emailAddress = DEFAULT_EMAIL,
  resumeUrl = DEFAULT_RESUME_URL,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const haloCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDark = useResolvedTheme();
  const [isBackSide, setIsBackSide] = useState(false);
  const [webglError, setWebglError] = useState(false);
  const [resumeNote, setResumeNote] = useState<string | null>(null);
  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  // Refs synced into animation loops without re-creating canvases/WebGL
  const isDarkRef = useRef(isDark);
  isDarkRef.current = isDark;
  const reducedMotionRef = useRef(reducedMotion);
  reducedMotionRef.current = reducedMotion;

  const resumeTimerRef = useRef<number | null>(null);

  const badgeProjectionRef = useRef<BadgeProjectionState>({
    active: false,
    topX: 0,
    topY: 0,
    midX: 0,
    midY: 0,
    botX: 0,
    botY: 0,
    vxScreen: 0,
    vyScreen: 0,
    speed: 0,
    spinEnergy: 0,
    dragging: false,
    pulseEnergy: 0,
  });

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

  // Cleanup any pending resume status timer on unmount
  useEffect(() => {
    return () => {
      if (resumeTimerRef.current !== null) {
        window.clearTimeout(resumeTimerRef.current);
      }
    };
  }, []);

  // Update Three.js textures & lighting whenever theme toggles
  useEffect(() => {
    actionsRef.current?.updateTheme(isDark);
  }, [isDark]);

  // Interactive 2D Stippled Ink-Noise Particle Halo Behind the 3D Lanyard
  useEffect(() => {
    const canvas = haloCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const particles = createHaloParticles();
    let width = 1;
    let height = 1;
    let dpr = 1;
    let baseRadius = 205;
    let centerX = 0;
    let centerY = 0;
    let rafId = 0;
    let lastTime = performance.now();

    const syncCanvasSize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      width = Math.max(1, parent.clientWidth);
      height = Math.max(1, parent.clientHeight);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);

      const minDim = Math.min(width, height);
      // Centered ~360px–450px diameter halo ring on desktop/tablet, proportionally clamped on tiny screens
      const ringDiameter =
        width < 420
          ? Math.max(250, Math.min(360, width * 0.84))
          : THREE.MathUtils.clamp(minDim * 0.68, 360, 450);

      baseRadius = ringDiameter * 0.5;
      centerX = width * 0.5;
      centerY = height * 0.52;
    };

    syncCanvasSize();
    const resizeObserver = new ResizeObserver(syncCanvasSize);
    if (canvas.parentElement) {
      resizeObserver.observe(canvas.parentElement);
    }
    window.addEventListener('resize', syncCanvasSize);

    const lightBuckets = [
      'rgba(20, 20, 20, 0.16)',
      'rgba(20, 20, 20, 0.30)',
      'rgba(20, 20, 20, 0.48)',
      'rgba(20, 20, 20, 0.66)',
    ];
    const darkBuckets = [
      'rgba(243, 243, 240, 0.14)',
      'rgba(243, 243, 240, 0.26)',
      'rgba(243, 243, 240, 0.42)',
      'rgba(243, 243, 240, 0.60)',
    ];

    const renderFrame = (now: number) => {
      const dt = Math.min(2.2, Math.max(0.4, (now - lastTime) / 16.6667));
      lastTime = now;

      const isReduced = reducedMotionRef.current;
      const dark = isDarkRef.current;
      const proj = badgeProjectionRef.current;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      if (proj.pulseEnergy > 0.001) {
        proj.pulseEnergy *= Math.pow(0.92, dt);
      } else {
        proj.pulseEnergy = 0;
      }

      const influenceRadius =
        118 + Math.min(95, proj.speed * 1.4 + proj.spinEnergy * 24 + proj.pulseEnergy * 42);
      const influenceRadiusSq = influenceRadius * influenceRadius;
      const motionActive =
        proj.active &&
        (proj.dragging || proj.speed > 0.06 || proj.spinEnergy > 0.04 || proj.pulseEnergy > 0.03);

      const palette = dark ? darkBuckets : lightBuckets;

      // Update particle spring & dispersion physics
      for (let i = 0; i < HALO_PARTICLE_COUNT; i++) {
        const pt = particles[i];
        if (isReduced) {
          pt.ox = 0;
          pt.oy = 0;
          pt.vx = 0;
          pt.vy = 0;
          continue;
        }

        const hx = centerX + pt.unitX * baseRadius;
        const hy = centerY + pt.unitY * baseRadius;
        const px = hx + pt.ox;
        const py = hy + pt.oy;

        if (motionActive) {
          const hit = pointToSegmentDistSq(
            px,
            py,
            proj.topX,
            proj.topY,
            proj.botX,
            proj.botY
          );

          if (hit.distSq < influenceRadiusSq) {
            const dist = Math.sqrt(hit.distSq) || 0.001;
            const falloff = 1 - dist / influenceRadius;
            const smoothFalloff = falloff * falloff;

            // Repel outward away from the badge spine + outward from the halo ring
            const awayX = (px - hit.cx) / dist;
            const awayY = (py - hit.cy) / dist;
            const ringOutX = pt.unitX;
            const ringOutY = pt.unitY;

            const pushMag =
              (proj.dragging ? 1.45 : 0.65) +
              Math.min(5.2, proj.speed * 0.085 + proj.spinEnergy * 2.2 + proj.pulseEnergy * 3.1);

            pt.vx +=
              (awayX * 0.72 + ringOutX * 0.28) * smoothFalloff * pushMag * dt +
              proj.vxScreen * smoothFalloff * 0.045 * dt;
            pt.vy +=
              (awayY * 0.72 + ringOutY * 0.28) * smoothFalloff * pushMag * dt +
              proj.vyScreen * smoothFalloff * 0.045 * dt;
          }
        }

        // Spring back cleanly into the halo ring
        pt.vx = (pt.vx - pt.ox * pt.springK * dt) * Math.pow(pt.damping, dt);
        pt.vy = (pt.vy - pt.oy * pt.springK * dt) * Math.pow(pt.damping, dt);
        pt.ox += pt.vx * dt;
        pt.oy += pt.vy * dt;
      }

      // Draw batched stipple circles per opacity bucket (4 draw calls total)
      const timeSec = now * 0.0011;
      for (let b = 0; b < 4; b++) {
        ctx.fillStyle = palette[b];
        ctx.beginPath();
        for (let i = 0; i < HALO_PARTICLE_COUNT; i++) {
          const pt = particles[i];
          if (pt.bucket !== b) continue;

          const shimmerX = isReduced ? 0 : Math.cos(timeSec + pt.phase) * 0.55;
          const shimmerY = isReduced ? 0 : Math.sin(timeSec * 0.85 + pt.phase) * 0.55;
          const drawX = centerX + pt.unitX * baseRadius + pt.ox + shimmerX;
          const drawY = centerY + pt.unitY * baseRadius + pt.oy + shimmerY;

          ctx.moveTo(drawX + pt.size, drawY);
          ctx.arc(drawX, drawY, pt.size, 0, Math.PI * 2);
        }
        ctx.fill();
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener('resize', syncCanvasSize);
    };
  }, []);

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
    renderer.toneMappingExposure = 1.08;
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
      // Fit full vertical span and horizontal swing width cleanly
      const zForHeight = 2.52 / tanHalf;
      const zForWidth = 1.68 / Math.max(0.35, aspect * tanHalf);
      camera.position.set(0, 0.2, Math.max(zForHeight, zForWidth));
      camera.lookAt(0, 0.2, 0);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      physRef.current.needsRender = true;
    };
    updateCameraFraming();

    // Studio Lighting calibrated for matte-black bezel edge specular + crisp matte-white inserts
    const ambientLight = new THREE.AmbientLight(0xffffff, isDarkRef.current ? 0.96 : 0.88);
    scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight(0xfcfbf7, 0x26262b, 0.72);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff9f0, 1.85);
    keyLight.position.set(3.4, 4.4, 5.4);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xdbeafe, 0.82);
    fillLight.position.set(-4.2, 1.8, 3.6);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xfef3c7, isDarkRef.current ? 1.45 : 1.05);
    rimLight.position.set(0.6, 2.4, -5.0);
    scene.add(rimLight);

    const edgeKickerLight = new THREE.DirectionalLight(0xf4f4f5, isDarkRef.current ? 0.9 : 0.5);
    edgeKickerLight.position.set(-3.0, -1.6, 4.2);
    scene.add(edgeKickerLight);

    // 1. Machined Top Anchor Mount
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

    // 2. Segmented Curved Black Woven Lanyard Strap Mesh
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

    // 3. Metallic Swivel Carabiner Clip Group
    const claspGroup = new THREE.Group();
    scene.add(claspGroup);

    const metalMat = new THREE.MeshStandardMaterial({
      color: 0xc2c2ca,
      metalness: 0.90,
      roughness: 0.20,
    });

    // Strap crimp buckle clamping the woven black lanyard strap
    const crimpGeo = new THREE.BoxGeometry(0.22, 0.082, 0.048);
    const crimpMesh = new THREE.Mesh(crimpGeo, metalMat);
    crimpMesh.position.set(0, 0.375, 0);
    claspGroup.add(crimpMesh);

    // Stepped swivel collar + barrel
    const collarGeo = new THREE.CylinderGeometry(0.048, 0.048, 0.022, 20);
    const collarMesh = new THREE.Mesh(collarGeo, boltMat);
    collarMesh.position.set(0, 0.326, 0);
    claspGroup.add(collarMesh);

    const barrelGeo = new THREE.CylinderGeometry(0.034, 0.040, 0.066, 20);
    const barrelMesh = new THREE.Mesh(barrelGeo, metalMat);
    barrelMesh.position.set(0, 0.286, 0);
    claspGroup.add(barrelMesh);

    // Slightly yawed carabiner D-loop + spring gate passing cleanly through the horizontal card slot
    const carabinerSubGroup = new THREE.Group();
    carabinerSubGroup.rotation.y = 0.34;
    claspGroup.add(carabinerSubGroup);

    const carabinerGeo = createCarabinerLoopGeometry();
    const carabinerMesh = new THREE.Mesh(carabinerGeo, metalMat);
    carabinerSubGroup.add(carabinerMesh);

    // Spring-loaded carabiner gate latch + hinge sleeve on front leg of D-loop
    const gateGeo = new THREE.CylinderGeometry(0.014, 0.014, 0.095, 12);
    const gateMesh = new THREE.Mesh(gateGeo, boltMat);
    gateMesh.position.set(0, 0.145, 0.080);
    gateMesh.rotation.x = 0.16;
    carabinerSubGroup.add(gateMesh);

    const hingeGeo = new THREE.CylinderGeometry(0.020, 0.020, 0.026, 14);
    const hingeMesh = new THREE.Mesh(hingeGeo, metalMat);
    hingeMesh.position.set(0, 0.192, 0.072);
    carabinerSubGroup.add(hingeMesh);

    // 4. Molded 3D Extruded Badge Frame + Recessed Matte-White Front & Back Inserts
    const badgeGroup = new THREE.Group();
    scene.add(badgeGroup);

    const bezelFrameShape = createBezelFrameShape();
    const bezelGeo = new THREE.ExtrudeGeometry(bezelFrameShape, {
      depth: FRAME_DEPTH,
      bevelEnabled: true,
      bevelThickness: FRAME_BEVEL,
      bevelSize: FRAME_BEVEL,
      bevelSegments: 4,
      curveSegments: 20,
    });
    bezelGeo.translate(0, 0, -FRAME_DEPTH / 2);

    const bezelMat = new THREE.MeshPhysicalMaterial({
      color: isDarkRef.current ? 0x16161b : 0x18181b,
      roughness: 0.40,
      metalness: 0.12,
      clearcoat: 0.42,
      clearcoatRoughness: 0.24,
      reflectivity: 0.80,
    });
    const bezelMesh = new THREE.Mesh(bezelGeo, bezelMat);
    bezelMesh.position.set(0, -SLOT_CENTER_FROM_CARD_CENTER, 0);
    badgeGroup.add(bezelMesh);

    // Recessed matte-white core slab sitting inside the bezel window
    const coreShape = createInsertCardShape(0.004);
    const coreGeo = new THREE.ExtrudeGeometry(coreShape, {
      depth: CORE_DEPTH,
      bevelEnabled: false,
      curveSegments: 16,
    });
    coreGeo.translate(0, 0, -CORE_DEPTH / 2);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0xefeee8,
      roughness: 0.72,
      metalness: 0.02,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    coreMesh.position.set(0, -SLOT_CENTER_FROM_CARD_CENTER + INSERT_OFFSET_Y, 0);
    badgeGroup.add(coreMesh);

    // Front & Back slightly recessed matte-white insert face meshes
    let frontTex = createFrontBadgeTexture(maxAnisotropy);
    let backTex = createBackBadgeTexture(maxAnisotropy);

    const insertFaceShape = createInsertCardShape(0.003);
    const frontFaceGeo = new THREE.ShapeGeometry(insertFaceShape, 16);
    normalizeInsertCardUVs(frontFaceGeo);
    const frontMat = new THREE.MeshStandardMaterial({
      map: frontTex,
      roughness: 0.72,
      metalness: 0.02,
    });
    const frontMesh = new THREE.Mesh(frontFaceGeo, frontMat);
    frontMesh.position.set(
      0,
      -SLOT_CENTER_FROM_CARD_CENTER + INSERT_OFFSET_Y,
      CORE_DEPTH / 2 + 0.001
    );
    badgeGroup.add(frontMesh);

    const backFaceGeo = new THREE.ShapeGeometry(insertFaceShape, 16);
    normalizeInsertCardUVs(backFaceGeo);
    const backMat = new THREE.MeshStandardMaterial({
      map: backTex,
      roughness: 0.74,
      metalness: 0.02,
    });
    const backMesh = new THREE.Mesh(backFaceGeo, backMat);
    backMesh.position.set(
      0,
      -SLOT_CENTER_FROM_CARD_CENTER + INSERT_OFFSET_Y,
      -CORE_DEPTH / 2 - 0.001
    );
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
    const claspOffset = new THREE.Vector3();
    const projTop = new THREE.Vector3();
    const projMid = new THREE.Vector3();
    const projBot = new THREE.Vector3();

    const updateStrapGeometry = (
      claspTopX: number,
      claspTopY: number,
      claspTopZ: number,
      rotY: number
    ) => {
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

        const twist = totalTwist * t;
        const baseRightX = Math.cos(twist);
        const baseRightZ = -Math.sin(twist);
        binormal.set(baseRightX, 0, baseRightZ);
        binormal.addScaledVector(tangent, -binormal.dot(tangent)).normalize();
        normal.crossVectors(tangent, binormal).normalize();
        if (normal.dot(camDir) < 0) {
          normal.negate();
        }

        const baseIdx = i * 4;
        posAttr.setXYZ(
          baseIdx,
          pt.x - binormal.x * STRAP_HALF_W + normal.x * STRAP_HALF_T,
          pt.y - binormal.y * STRAP_HALF_W + normal.y * STRAP_HALF_T,
          pt.z - binormal.z * STRAP_HALF_W + normal.z * STRAP_HALF_T
        );
        posAttr.setXYZ(
          baseIdx + 1,
          pt.x + binormal.x * STRAP_HALF_W + normal.x * STRAP_HALF_T,
          pt.y + binormal.y * STRAP_HALF_W + normal.y * STRAP_HALF_T,
          pt.z + binormal.z * STRAP_HALF_W + normal.z * STRAP_HALF_T
        );
        posAttr.setXYZ(
          baseIdx + 2,
          pt.x + binormal.x * STRAP_HALF_W - normal.x * STRAP_HALF_T,
          pt.y + binormal.y * STRAP_HALF_W - normal.y * STRAP_HALF_T,
          pt.z + binormal.z * STRAP_HALF_W - normal.z * STRAP_HALF_T
        );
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
      strapMat.map = nextStrapTex;
      strapMat.needsUpdate = true;
      strapTex.dispose();
      strapTex = nextStrapTex;

      mountMat.color.setHex(dark ? 0x383840 : 0x27272a);
      bezelMat.color.setHex(dark ? 0x16161b : 0x18181b);
      ambientLight.intensity = dark ? 0.96 : 0.88;
      rimLight.intensity = dark ? 1.45 : 1.05;
      edgeKickerLight.intensity = dark ? 0.9 : 0.5;
      physRef.current.needsRender = true;
    };

    const flipBadge = () => {
      soundFX.paperSwipe();
      const p = physRef.current;
      p.targetFlip = Math.round(p.targetFlip / Math.PI) * Math.PI + Math.PI;
      if (!reducedMotionRef.current) {
        p.vx += (Math.random() - 0.5) * 0.025;
        p.vRotY += 0.048;
      }
      badgeProjectionRef.current.pulseEnergy = 1;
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
        badgeProjectionRef.current.pulseEnergy = 0.85;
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
    let prevMidX = 0;
    let prevMidY = 0;
    let hasPrevMid = false;

    const animate = (now: number) => {
      const dt = Math.min(2.2, Math.max(0.4, (now - lastTime) / 16.6667));
      lastTime = now;

      const p = physRef.current;
      const isReduced = reducedMotionRef.current;

      if (isReduced) {
        p.px += (0 - p.px) * 0.22 * dt;
        p.py += (REST_SLOT_Y - p.py) * 0.22 * dt;
        p.pz += (0 - p.pz) * 0.22 * dt;
        p.rotY += (p.targetFlip - p.rotY) * 0.22 * dt;
        p.vx = 0;
        p.vy = 0;
        p.vz = 0;
        p.vRotY = 0;
      } else if (!p.dragging) {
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

      const swingZ = isReduced
        ? 0
        : THREE.MathUtils.clamp(-p.px * 0.22 - p.vx * 1.4, -0.42, 0.42);
      const tiltX = isReduced
        ? 0
        : THREE.MathUtils.clamp((p.py - REST_SLOT_Y) * 0.25 + p.vy * 1.2, -0.32, 0.32);

      badgeGroup.position.set(p.px, p.py, p.pz);
      badgeGroup.rotation.set(tiltX, p.rotY, swingZ);

      // Position swivel carabiner clasp right above badge slot
      claspGroup.position.set(p.px, p.py, p.pz);
      claspGroup.rotation.set(tiltX * 0.65, p.rotY * 0.28, swingZ * 0.85);

      claspOffset.set(0, CLASP_HEIGHT, 0).applyEuler(claspGroup.rotation);
      const claspTopX = p.px + claspOffset.x;
      const claspTopY = p.py + claspOffset.y;
      const claspTopZ = p.pz + claspOffset.z;

      updateStrapGeometry(claspTopX, claspTopY, claspTopZ, p.rotY);

      // Project badge spine into 2D viewport coordinates for the background particle halo
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      projTop.set(0, 0.05, 0).applyEuler(badgeGroup.rotation).add(badgeGroup.position).project(camera);
      projMid
        .set(0, -SLOT_CENTER_FROM_CARD_CENTER, 0)
        .applyEuler(badgeGroup.rotation)
        .add(badgeGroup.position)
        .project(camera);
      projBot
        .set(0, -SLOT_CENTER_FROM_CARD_CENTER - CARD_HEIGHT * 0.46, 0)
        .applyEuler(badgeGroup.rotation)
        .add(badgeGroup.position)
        .project(camera);

      const topX = (projTop.x * 0.5 + 0.5) * w;
      const topY = (-projTop.y * 0.5 + 0.5) * h;
      const midX = (projMid.x * 0.5 + 0.5) * w;
      const midY = (-projMid.y * 0.5 + 0.5) * h;
      const botX = (projBot.x * 0.5 + 0.5) * w;
      const botY = (-projBot.y * 0.5 + 0.5) * h;

      const vxScreen = hasPrevMid ? (midX - prevMidX) / dt : 0;
      const vyScreen = hasPrevMid ? (midY - prevMidY) / dt : 0;
      prevMidX = midX;
      prevMidY = midY;
      hasPrevMid = true;

      const proj = badgeProjectionRef.current;
      proj.active = true;
      proj.topX = topX;
      proj.topY = topY;
      proj.midX = midX;
      proj.midY = midY;
      proj.botX = botX;
      proj.botY = botY;
      proj.vxScreen = vxScreen;
      proj.vyScreen = vyScreen;
      proj.speed = Math.hypot(vxScreen, vyScreen);
      proj.spinEnergy = Math.min(2, Math.abs(p.vRotY) * 14);
      proj.dragging = p.dragging;

      // Track whether back face is currently facing viewer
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
      badgeProjectionRef.current.active = false;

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
      collarGeo.dispose();
      barrelGeo.dispose();
      carabinerGeo.dispose();
      gateGeo.dispose();
      hingeGeo.dispose();
      bezelGeo.dispose();
      coreGeo.dispose();
      frontFaceGeo.dispose();
      backFaceGeo.dispose();
      hitPlaneGeo.dispose();

      mountMat.dispose();
      boltMat.dispose();
      strapMat.dispose();
      metalMat.dispose();
      bezelMat.dispose();
      coreMat.dispose();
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
      if (resumeTimerRef.current !== null) {
        window.clearTimeout(resumeTimerRef.current);
      }
      resumeTimerRef.current = window.setTimeout(() => {
        setResumeNote(null);
        resumeTimerRef.current = null;
      }, 2200);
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

  const handleDotButtonClick = useCallback((e: React.MouseEvent<HTMLButtonElement>) => {
    if (e.shiftKey || e.altKey) {
      actionsRef.current?.reset();
      setIsBackSide(false);
      return;
    }
    if (actionsRef.current) actionsRef.current.flip();
    else if (webglError) setIsBackSide((back) => !back);
  }, [webglError]);

  const handleDotButtonDoubleClick = useCallback(() => {
    actionsRef.current?.reset();
    setIsBackSide(false);
  }, []);

  const microLinkClass =
    'inline-flex items-center gap-1 px-1.5 py-1 text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] font-mono-tech text-[10px] uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap';

  return (
    <section
      aria-label="3D Studio Lanyard Pass"
      className="relative w-full h-full overflow-hidden overflow-x-hidden pt-28 pb-4 sm:pb-6 px-4 flex flex-col items-center justify-between select-none"
    >
      {/* Top-Edge Gradient Fade Mask keeping floating navbar area visually unobstructed */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 right-0 h-28 z-20 bg-gradient-to-b from-[var(--paper-bg)] via-[var(--paper-bg)]/85 to-transparent"
      />

      {/* Responsive Stage: 2D Stippled Particle Halo Behind the 3D Lanyard */}
      <div className="relative flex-1 w-full min-h-0 flex items-center justify-center">
        <canvas
          ref={haloCanvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full z-0"
        />

        {webglError ? (
          <div className="relative z-10 w-full max-w-[300px] rounded-[22px] p-2.5 bg-[#161618] border border-white/15 shadow-2xl">
            {isBackSide ? (
              <div className="min-h-[252px] rounded-[14px] p-5 bg-[#F6F5F0] text-[#141414] flex flex-col justify-between shadow-inner">
                <span className="font-mono-tech text-[10px] uppercase text-neutral-600">HM · Studio Pass</span>
                <p className="text-2xl font-semibold tracking-tight">Engineering with proof.</p>
                <div>
                  <div className="pass-barcode h-8" aria-hidden="true" />
                  <span className="font-mono-tech text-[10px] text-neutral-600">HM — PUNE — 01</span>
                </div>
              </div>
            ) : (
            <div className="min-h-[252px] rounded-[14px] p-5 bg-[#F6F5F0] text-[#141414] space-y-4 shadow-inner">
              <div className="flex items-center justify-between font-mono-tech text-[10px] uppercase text-neutral-600">
                <span>HM · PASS 01</span>
                <span className="inline-flex items-center gap-1.5 text-emerald-700 font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                  OPEN TO INTERNSHIPS
                </span>
              </div>
              <div>
                <h2 className="text-[24px] font-semibold tracking-tight text-[#141414]">
                  Heet Mehta
                </h2>
                <p className="text-[13px] text-neutral-600">Software &amp; Systems Engineer</p>
              </div>
              <div className="space-y-1.5 pt-2 border-t border-black/10 text-[12px] text-neutral-700">
                <p>CS @ NST-ADYPU (Turing Batch)</p>
                <p>BS Data Science @ IIT Madras</p>
              </div>
              <p className="pt-2 border-t border-black/10 text-[12px] italic text-neutral-600">
                &ldquo;Engineering with proof, not adjectives.&rdquo;
              </p>
            </div>
            )}
          </div>
        ) : (
          <div
            ref={containerRef}
            className="w-full h-full relative z-10"
            aria-label="Interactive 3D lanyard ID pass. Drag or flick to swing and spin, or click to flip."
          />
        )}
      </div>

      {/* Minimal Bottom-Center Circular ⊙ Flip/Reset Dot Button + Quiet Micro-Links */}
      <div className="relative z-30 shrink-0 mt-1 flex flex-col items-center gap-2.5">
        <button
          type="button"
          onClick={handleDotButtonClick}
          onDoubleClick={handleDotButtonDoubleClick}
          aria-pressed={isBackSide}
          title="Flip badge 180° (double-click to reset)"
          aria-label={
            isBackSide
              ? 'Flip badge to front face (double-click to reset)'
              : 'Flip badge to back face (double-click to reset)'
          }
          className="group w-9 h-9 rounded-full flex items-center justify-center bg-[var(--surface-elevated)]/85 dark:bg-[#18181B]/90 border border-[var(--border-hairline)] dark:border-white/15 text-[var(--ink-primary)] shadow-[0_2px_8px_rgba(0,0,0,0.06)] dark:shadow-[0_2px_12px_rgba(0,0,0,0.45)] hover:scale-105 active:scale-95 transition-all cursor-pointer"
        >
          <svg
            viewBox="0 0 24 24"
            className="w-4 h-4 transition-transform duration-300"
            style={{ transform: isBackSide ? 'rotate(180deg)' : 'rotate(0deg)' }}
            fill="none"
            aria-hidden="true"
          >
            <circle
              cx="12"
              cy="12"
              r="8.25"
              stroke="currentColor"
              strokeWidth="1.35"
              strokeOpacity={isBackSide ? 0.95 : 0.72}
            />
            <circle
              cx="12"
              cy="12"
              r={isBackSide ? 2.6 : 2.1}
              fill="currentColor"
              className="transition-all duration-200"
            />
          </svg>
        </button>

        <nav
          aria-label="Studio pass links"
          className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 opacity-80"
        >
          <a
            href={githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => soundFX.tick(720)}
            className={microLinkClass}
          >
            <span>GitHub</span>
            <ArrowUpRight size={10} className="opacity-65" />
          </a>
          <span aria-hidden="true" className="text-[var(--ink-muted)] text-[10px]">
            ·
          </span>
          <a
            href={linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => soundFX.tick(720)}
            className={microLinkClass}
          >
            <span>LinkedIn</span>
            <ArrowUpRight size={10} className="opacity-65" />
          </a>
          <span aria-hidden="true" className="text-[var(--ink-muted)] text-[10px]">
            ·
          </span>
          <a
            href={`mailto:${emailAddress}`}
            onClick={() => soundFX.tick(720)}
            className={microLinkClass}
          >
            <Mail size={10.5} />
            <span>Email</span>
          </a>
          <span aria-hidden="true" className="text-[var(--ink-muted)] text-[10px]">
            ·
          </span>
          <button
            type="button"
            onClick={() => {
              void handleResumeClick();
            }}
            className={microLinkClass}
          >
            <FileDown size={10.5} />
            <span>{resumeNote ?? 'Resume'}</span>
          </button>
        </nav>
      </div>
    </section>
  );
};
