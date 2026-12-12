"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

type Bubble = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  bounce: number;
  color: number;
  bursting: boolean;
  born: number;
  diesAt: number;
  scale: number;
  fade: number;
  slot: number;
  icon: THREE.Group | null;
  /** Soft entrance from above the site */
  entering: boolean;
  /** May fall past the hero and rest under the next section */
  fallThrough: boolean;
};

type Droplet = {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  life: number;
  decay: number;
  gravityMul: number;
};

type BlastRing = {
  mesh: THREE.Mesh;
  life: number;
  growth: number;
};

type Bullet = {
  group: THREE.Group;
  tip: THREE.Mesh;
  body: THREE.Mesh;
  trail: THREE.Mesh;
  smoke: THREE.Mesh;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  hitRadius: number;
  remaining: number;
  /** World units traveled since leaving the muzzle */
  traveled: number;
  /** Cap travel (short shot) or Infinity for full-screen */
  maxTravel: number;
};

type MuzzleFlash = {
  mesh: THREE.Mesh;
  life: number;
  growth: number;
};

const GUN_SOUND_KEY = "asif-gun-sound";

/** Real Adobe app badges that already live in /public/icons */
const APP_ICON_SRCS = [
  "/icons/photoshop.png",
  "/icons/illustrator.png",
  "/icons/Primari%20pro.png",
  "/icons/photo%20shp%202.png",
  "/icons/image.png",
  "/icons/image1.png",
];

/** Photoshop / Illustrator / Premiere-style toolbar tools as bubble stickers */
const TOOL_STICKERS = [
  "move",
  "crop",
  "brush",
  "select",
  "eraser",
  "eyedropper",
  "pen",
  "type",
  "zoom",
  "hand",
  "lasso",
  "wand",
  "rect",
  "ellipse",
  "razor",
  "text",
] as const;

type ToolStickerId = (typeof TOOL_STICKERS)[number];

const GLASS_CLEAR = [0xf2f8fc, 0xe8f4fa, 0xdceef6, 0xf8fcfe, 0xe0f0f8];
const GLASS_AMBER = [0xf0d4a8, 0xe8c89a, 0xd4b07a, 0xf5e0b8];

/** Desktop on-screen population band (random each time, not fixed) */
const POP_MIN = 15;
const POP_MAX = 60;
/** Mobile: keep the pile readable — not sparse, not crowded */
const POP_MIN_MOBILE = 7;
const POP_MAX_MOBILE = 21;
const MOBILE_MQ = "(max-width: 767px)";
/** Instanced capacity — must cover the high end + click bursts */
const MAX_COUNT = 80;
const MAX_ICONS = APP_ICON_SRCS.length + TOOL_STICKERS.length;
const MAX_DROPLETS = 96;
const MAX_BLAST_RINGS = 12;
const MAX_MUZZLE_FLASHES = 8;
const CLICK_SPAWN_MIN = 3;
const CLICK_SPAWN_MAX = 6;
const DRAG_THRESHOLD = 0.025;
/** Staggered auto-pop lifetimes (ms) — slower cadence */
const LIFE_MIN_MS = 12000;
const LIFE_MAX_MS = 28000;
/** Minimum gap between auto-pops so they don't chain every frame */
const AUTO_BOOM_COOLDOWN_MS = 1100;
/** Bottom fraction of the hero view = gun / shoot zone (where bubbles rest) */
const GUN_ZONE_RATIO = 0.2;
const SHOT_COOLDOWN_MS = 180;
const MAX_BULLETS = 8;
/** Cursor hotspot → barrel mouth (gun points left) */
const MUZZLE_OFFSET_PX = 5;
/** Short aimed ranges (px). Sometimes full screen instead. */
const SHORT_RANGE_PX = [100, 110, 120] as const;
/** Match hero height so the canvas cannot create a second page scroll */
const CANVAS_VH = 100;
const INTRO_STAGGER_MS = 55;
const FALL_THROUGH_MIN = 1;
const FALL_THROUGH_MAX = 10;

function isMobileView() {
  return typeof window !== "undefined" && window.matchMedia(MOBILE_MQ).matches;
}

function popBand() {
  return isMobileView()
    ? { min: POP_MIN_MOBILE, max: POP_MAX_MOBILE }
    : { min: POP_MIN, max: POP_MAX };
}

function randomLifetimeMs() {
  return LIFE_MIN_MS + Math.random() * (LIFE_MAX_MS - LIFE_MIN_MS);
}

function randomPopCount() {
  const { min, max } = popBand();
  return min + Math.floor(Math.random() * (max - min + 1));
}

/** Prefer 1 / 2 / 4 / 7; otherwise random 1–8 (under 9) */
function rollPierceCount() {
  const r = Math.random();
  if (r < 0.22) return 1;
  if (r < 0.44) return 2;
  if (r < 0.66) return 4;
  if (r < 0.84) return 7;
  return 1 + Math.floor(Math.random() * 8);
}

/**
 * ~35% full-screen pierce; otherwise a short 100 / 110 / 120px shot
 * so range feels intentional when bubbles aren't lined up.
 */
function rollShotRangePx(): number | null {
  if (Math.random() < 0.35) return null;
  return SHORT_RANGE_PX[Math.floor(Math.random() * SHORT_RANGE_PX.length)];
}

/**
 * After a gun shot destroys N bubbles, create a nearby random count
 * (e.g. 5 killed → ~3, 4, 8, or 10) so refill feels natural, not 1:1.
 */
function rollGunRefillCount(destroyed: number) {
  if (destroyed <= 0) return 0;
  const r = Math.random();
  if (r < 0.18) return Math.max(1, destroyed - 2);
  if (r < 0.36) return Math.max(1, destroyed - 1);
  if (r < 0.52) return destroyed;
  if (r < 0.68) return destroyed + 1;
  if (r < 0.82) return Math.min(12, destroyed + 2);
  return [3, 4, 8, 10][Math.floor(Math.random() * 4)];
}

function randomRadius() {
  const roll = Math.random();
  if (roll < 0.4) return 0.022 + Math.random() * 0.02;
  if (roll < 0.7) return 0.042 + Math.random() * 0.03;
  if (roll < 0.9) return 0.07 + Math.random() * 0.035;
  return 0.11 + Math.random() * 0.05;
}

function pickColor() {
  if (Math.random() < 0.2) {
    return GLASS_AMBER[Math.floor(Math.random() * GLASS_AMBER.length)];
  }
  return GLASS_CLEAR[Math.floor(Math.random() * GLASS_CLEAR.length)];
}

/** Photoreal glossy water bubble — matches the reference look */
function makeGlassTexture() {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas");

  ctx.clearRect(0, 0, size, size);
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 3;

  // Translucent body
  const body = ctx.createRadialGradient(
    cx - r * 0.25,
    cy - r * 0.28,
    r * 0.04,
    cx,
    cy,
    r,
  );
  body.addColorStop(0, "rgba(255,255,255,0.72)");
  body.addColorStop(0.18, "rgba(230,245,255,0.28)");
  body.addColorStop(0.45, "rgba(190,220,235,0.07)");
  body.addColorStop(0.72, "rgba(200,225,240,0.1)");
  body.addColorStop(0.9, "rgba(255,255,255,0.42)");
  body.addColorStop(0.97, "rgba(255,255,255,0.65)");
  body.addColorStop(1, "rgba(255,255,255,0)");

  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = body;
  ctx.fill();

  // Crisp white rim
  ctx.beginPath();
  ctx.arc(cx, cy, r - 2, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(255,255,255,0.88)";
  ctx.lineWidth = 3.5;
  ctx.stroke();

  // Inner glass ring
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.86, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(255,255,255,0.2)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Large specular crescent (top-left)
  const hx = cx - r * 0.3;
  const hy = cy - r * 0.34;
  const shine = ctx.createRadialGradient(hx, hy, 0, hx, hy, r * 0.32);
  shine.addColorStop(0, "rgba(255,255,255,1)");
  shine.addColorStop(0.3, "rgba(255,255,255,0.7)");
  shine.addColorStop(1, "rgba(255,255,255,0)");
  ctx.beginPath();
  ctx.ellipse(hx, hy, r * 0.26, r * 0.15, -0.55, 0, Math.PI * 2);
  ctx.fillStyle = shine;
  ctx.fill();

  // Tiny sparkle
  ctx.beginPath();
  ctx.arc(cx + r * 0.28, cy - r * 0.2, r * 0.04, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,255,255,0.95)";
  ctx.fill();

  // Soft bottom caustic
  const bot = ctx.createRadialGradient(
    cx + r * 0.05,
    cy + r * 0.4,
    0,
    cx + r * 0.05,
    cy + r * 0.4,
    r * 0.42,
  );
  bot.addColorStop(0, "rgba(255,255,255,0.16)");
  bot.addColorStop(1, "rgba(255,255,255,0)");
  ctx.beginPath();
  ctx.ellipse(cx, cy + r * 0.42, r * 0.48, r * 0.2, 0.1, 0, Math.PI * 2);
  ctx.fillStyle = bot;
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function loadTexture(url: string): Promise<THREE.Texture> {
  return new Promise((resolve, reject) => {
    new THREE.TextureLoader().load(
      url,
      (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        resolve(tex);
      },
      undefined,
      reject,
    );
  });
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

/** Soft sticker plate so tool glyphs read like real UI chips stuck in glass */
function paintStickerPlate(
  ctx: CanvasRenderingContext2D,
  size: number,
  fill: string,
  rim: string,
) {
  const pad = size * 0.08;
  const box = size - pad * 2;
  const x = pad;
  const y = pad;
  const r = box * 0.22;

  // Drop shadow under the sticker
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.45)";
  ctx.shadowBlur = size * 0.08;
  ctx.shadowOffsetY = size * 0.03;
  roundRectPath(ctx, x, y, box, box, r);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.restore();

  // Body + subtle top gloss
  roundRectPath(ctx, x, y, box, box, r);
  const gloss = ctx.createLinearGradient(x, y, x, y + box);
  gloss.addColorStop(0, "rgba(255,255,255,0.16)");
  gloss.addColorStop(0.45, "rgba(255,255,255,0)");
  gloss.addColorStop(1, "rgba(0,0,0,0.22)");
  ctx.fillStyle = gloss;
  ctx.fill();

  roundRectPath(ctx, x + 1, y + 1, box - 2, box - 2, r * 0.9);
  ctx.strokeStyle = rim;
  ctx.lineWidth = Math.max(1.5, size * 0.018);
  ctx.stroke();
}

function strokeToolPath(
  ctx: CanvasRenderingContext2D,
  color: string,
  lineWidth: number,
) {
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
}

/** Adobe-ish toolbar glyphs drawn into the sticker */
function drawToolGlyph(
  ctx: CanvasRenderingContext2D,
  id: ToolStickerId,
  cx: number,
  cy: number,
  s: number,
  color: string,
) {
  const lw = Math.max(2, s * 0.09);
  strokeToolPath(ctx, color, lw);
  ctx.beginPath();

  switch (id) {
    case "move": {
      // Cross arrows
      ctx.moveTo(cx, cy - s * 0.42);
      ctx.lineTo(cx, cy + s * 0.42);
      ctx.moveTo(cx - s * 0.42, cy);
      ctx.lineTo(cx + s * 0.42, cy);
      ctx.stroke();
      // Arrow heads
      const h = s * 0.14;
      for (const [dx, dy, ax, ay] of [
        [0, -1, 0, -s * 0.42],
        [0, 1, 0, s * 0.42],
        [-1, 0, -s * 0.42, 0],
        [1, 0, s * 0.42, 0],
      ] as const) {
        ctx.beginPath();
        ctx.moveTo(cx + ax, cy + ay);
        ctx.lineTo(cx + ax - dy * h - dx * h, cy + ay + dx * h - dy * h);
        ctx.lineTo(cx + ax + dy * h - dx * h, cy + ay - dx * h - dy * h);
        ctx.closePath();
        ctx.fill();
      }
      break;
    }
    case "crop": {
      ctx.moveTo(cx - s * 0.35, cy - s * 0.45);
      ctx.lineTo(cx - s * 0.35, cy + s * 0.28);
      ctx.lineTo(cx + s * 0.45, cy + s * 0.28);
      ctx.moveTo(cx + s * 0.35, cy + s * 0.45);
      ctx.lineTo(cx + s * 0.35, cy - s * 0.28);
      ctx.lineTo(cx - s * 0.45, cy - s * 0.28);
      ctx.stroke();
      break;
    }
    case "brush": {
      ctx.moveTo(cx - s * 0.32, cy + s * 0.38);
      ctx.quadraticCurveTo(cx - s * 0.05, cy + s * 0.1, cx + s * 0.08, cy - s * 0.05);
      ctx.lineTo(cx + s * 0.32, cy - s * 0.32);
      ctx.lineTo(cx + s * 0.18, cy - s * 0.42);
      ctx.lineTo(cx - s * 0.08, cy - s * 0.15);
      ctx.quadraticCurveTo(cx - s * 0.25, cy + s * 0.05, cx - s * 0.38, cy + s * 0.28);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case "select": {
      // Classic pointer / selection cursor
      ctx.moveTo(cx - s * 0.28, cy - s * 0.4);
      ctx.lineTo(cx - s * 0.28, cy + s * 0.28);
      ctx.lineTo(cx - s * 0.05, cy + s * 0.08);
      ctx.lineTo(cx + s * 0.12, cy + s * 0.42);
      ctx.lineTo(cx + s * 0.28, cy + s * 0.34);
      ctx.lineTo(cx + s * 0.08, cy + s * 0.02);
      ctx.lineTo(cx + s * 0.32, cy - s * 0.02);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case "eraser": {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.4);
      // Trapezoid eraser body
      ctx.beginPath();
      ctx.moveTo(-s * 0.3, -s * 0.16);
      ctx.lineTo(s * 0.34, -s * 0.2);
      ctx.lineTo(s * 0.34, s * 0.2);
      ctx.lineTo(-s * 0.3, s * 0.16);
      ctx.closePath();
      ctx.fill();
      // Felt tip band
      ctx.fillStyle = "rgba(255,255,255,0.22)";
      ctx.fillRect(-s * 0.3, -s * 0.16, s * 0.16, s * 0.32);
      ctx.restore();
      break;
    }
    case "eyedropper": {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.7);
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.4);
      ctx.lineTo(s * 0.12, -s * 0.2);
      ctx.lineTo(s * 0.08, s * 0.22);
      ctx.lineTo(-s * 0.08, s * 0.22);
      ctx.lineTo(-s * 0.12, -s * 0.2);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, s * 0.32, s * 0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      break;
    }
    case "pen": {
      ctx.moveTo(cx - s * 0.3, cy + s * 0.35);
      ctx.lineTo(cx - s * 0.18, cy + s * 0.1);
      ctx.lineTo(cx + s * 0.28, cy - s * 0.36);
      ctx.lineTo(cx + s * 0.38, cy - s * 0.22);
      ctx.lineTo(cx - s * 0.08, cy + s * 0.22);
      ctx.lineTo(cx - s * 0.3, cy + s * 0.35);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + s * 0.33, cy - s * 0.29, s * 0.06, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case "type":
    case "text": {
      ctx.moveTo(cx - s * 0.32, cy - s * 0.28);
      ctx.lineTo(cx + s * 0.32, cy - s * 0.28);
      ctx.moveTo(cx, cy - s * 0.28);
      ctx.lineTo(cx, cy + s * 0.36);
      ctx.moveTo(cx - s * 0.18, cy + s * 0.36);
      ctx.lineTo(cx + s * 0.18, cy + s * 0.36);
      ctx.stroke();
      break;
    }
    case "zoom": {
      ctx.arc(cx - s * 0.06, cy - s * 0.06, s * 0.28, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx + s * 0.14, cy + s * 0.14);
      ctx.lineTo(cx + s * 0.38, cy + s * 0.38);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - s * 0.18, cy - s * 0.06);
      ctx.lineTo(cx + s * 0.06, cy - s * 0.06);
      ctx.moveTo(cx - s * 0.06, cy - s * 0.18);
      ctx.lineTo(cx - s * 0.06, cy + s * 0.06);
      ctx.stroke();
      break;
    }
    case "hand": {
      roundRectPath(ctx, cx - s * 0.12, cy - s * 0.05, s * 0.24, s * 0.4, s * 0.08);
      ctx.fill();
      for (const ox of [-0.28, -0.1, 0.08, 0.26]) {
        roundRectPath(
          ctx,
          cx + s * ox - s * 0.06,
          cy - s * 0.38,
          s * 0.12,
          s * 0.34,
          s * 0.06,
        );
        ctx.fill();
      }
      break;
    }
    case "lasso": {
      ctx.ellipse(cx, cy, s * 0.32, s * 0.24, -0.35, 0, Math.PI * 1.7);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx + s * 0.18, cy + s * 0.18);
      ctx.quadraticCurveTo(cx + s * 0.35, cy + s * 0.4, cx + s * 0.12, cy + s * 0.42);
      ctx.stroke();
      break;
    }
    case "wand": {
      ctx.moveTo(cx - s * 0.28, cy + s * 0.32);
      ctx.lineTo(cx + s * 0.22, cy - s * 0.22);
      ctx.stroke();
      ctx.beginPath();
      for (const [a, b] of [
        [cx + s * 0.18, cy - s * 0.38],
        [cx + s * 0.38, cy - s * 0.18],
        [cx + s * 0.02, cy - s * 0.28],
      ] as const) {
        ctx.moveTo(a, b - s * 0.1);
        ctx.lineTo(a, b + s * 0.1);
        ctx.moveTo(a - s * 0.1, b);
        ctx.lineTo(a + s * 0.1, b);
      }
      ctx.stroke();
      break;
    }
    case "rect": {
      roundRectPath(ctx, cx - s * 0.34, cy - s * 0.26, s * 0.68, s * 0.52, s * 0.04);
      ctx.stroke();
      break;
    }
    case "ellipse": {
      ctx.ellipse(cx, cy, s * 0.36, s * 0.26, 0, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
    case "razor": {
      // Premiere-style razor / blade
      ctx.moveTo(cx - s * 0.4, cy - s * 0.08);
      ctx.lineTo(cx + s * 0.4, cy - s * 0.08);
      ctx.moveTo(cx, cy - s * 0.38);
      ctx.lineTo(cx, cy + s * 0.38);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - s * 0.12, cy - s * 0.08);
      ctx.lineTo(cx, cy + s * 0.22);
      ctx.lineTo(cx + s * 0.12, cy - s * 0.08);
      ctx.closePath();
      ctx.fill();
      break;
    }
    default:
      break;
  }
}

const TOOL_STICKER_THEME: Record<
  ToolStickerId,
  { fill: string; rim: string; glyph: string }
> = {
  move: { fill: "#1f242c", rim: "#6b7cff", glyph: "#e8ecff" },
  crop: { fill: "#1a2330", rim: "#31a8ff", glyph: "#d7efff" },
  brush: { fill: "#241c18", rim: "#ff9a62", glyph: "#ffe6d6" },
  select: { fill: "#1c1f26", rim: "#c9d1d9", glyph: "#ffffff" },
  eraser: { fill: "#222018", rim: "#f0c36a", glyph: "#fff3d6" },
  eyedropper: { fill: "#1a2220", rim: "#5ee2a0", glyph: "#dcffe8" },
  pen: { fill: "#2a1a12", rim: "#ff7c1f", glyph: "#ffe0c8" }, // Illustrator-ish
  type: { fill: "#1b2030", rim: "#9db7ff", glyph: "#eef2ff" },
  text: { fill: "#1b2030", rim: "#9db7ff", glyph: "#eef2ff" },
  zoom: { fill: "#182028", rim: "#7ad7ff", glyph: "#e5f8ff" },
  hand: { fill: "#201c18", rim: "#e0b48a", glyph: "#fff0e0" },
  lasso: { fill: "#1c2430", rim: "#7ec8ff", glyph: "#e8f5ff" },
  wand: { fill: "#241828", rim: "#d6a0ff", glyph: "#f6e8ff" },
  rect: { fill: "#2a160e", rim: "#ff9a57", glyph: "#ffe8d8" },
  ellipse: { fill: "#2a160e", rim: "#ff9a57", glyph: "#ffe8d8" },
  razor: { fill: "#1a1024", rim: "#ea77ff", glyph: "#f8e6ff" }, // Premiere-ish
};

function makeToolStickerTexture(id: ToolStickerId): THREE.Texture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas");

  ctx.clearRect(0, 0, size, size);
  const theme = TOOL_STICKER_THEME[id];
  paintStickerPlate(ctx, size, theme.fill, theme.rim);
  drawToolGlyph(ctx, id, size / 2, size / 2, size * 0.28, theme.glyph);

  // Tiny glass highlight so it feels stuck under bubble sheen
  const hx = size * 0.28;
  const hy = size * 0.26;
  const shine = ctx.createRadialGradient(hx, hy, 0, hx, hy, size * 0.18);
  shine.addColorStop(0, "rgba(255,255,255,0.35)");
  shine.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = shine;
  ctx.beginPath();
  ctx.ellipse(hx, hy, size * 0.14, size * 0.08, -0.5, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function makeAppBadgeTexture(
  label: string,
  fill: string,
  rim: string,
  text: string,
): THREE.Texture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas");
  ctx.clearRect(0, 0, size, size);
  paintStickerPlate(ctx, size, fill, rim);
  ctx.fillStyle = text;
  ctx.font = `700 ${Math.round(size * 0.34)}px "Segoe UI", "Helvetica Neue", Arial, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, size / 2, size / 2 + size * 0.02);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function shuffleInPlace<T>(arr: T[]) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/** Mix real Adobe PNGs + drawn Ps/Ai/Pr tool stickers */
function buildBubbleIconTextures(pngTextures: THREE.Texture[]) {
  const stickers: THREE.Texture[] = [...pngTextures];
  // Fallback / extra app badges if a PNG failed
  stickers.push(
    makeAppBadgeTexture("Ps", "#001e36", "#31a8ff", "#31a8ff"),
    makeAppBadgeTexture("Ai", "#330000", "#ff9a00", "#ff9a00"),
    makeAppBadgeTexture("Pr", "#00005b", "#9999ff", "#9999ff"),
  );
  for (const id of TOOL_STICKERS) {
    stickers.push(makeToolStickerTexture(id));
  }
  return shuffleInPlace(stickers);
}

export default function GravityBackground() {
  const mountRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLDivElement>(null);
  const soundOnRef = useRef(true);
  const [soundOn, setSoundOn] = useState(true);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(GUN_SOUND_KEY);
      if (stored === "off") {
        soundOnRef.current = false;
        setSoundOn(false);
      }
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    soundOnRef.current = soundOn;
    try {
      localStorage.setItem(GUN_SOUND_KEY, soundOn ? "on" : "off");
    } catch {
      /* ignore */
    }
  }, [soundOn]);

  useEffect(() => {
    const mount = mountRef.current;
    const input = inputRef.current;
    if (!mount || !input) return;

    let disposed = false;
    let raf = 0;
    let removeListeners: (() => void) | null = null;

    try {
      const prefersReduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      const scene = new THREE.Scene();
      const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
      camera.position.z = 5;

      const renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setClearColor(0x000000, 0);
      const canvasEl = renderer.domElement;
      canvasEl.style.display = "block";
      canvasEl.style.width = "100%";
      canvasEl.style.height = "100%";
      canvasEl.style.touchAction = "none";
      mount.appendChild(canvasEl);

      const glassTex = makeGlassTexture();
      const fillGeo = new THREE.CircleGeometry(1, 64);
      const fillMat = new THREE.MeshBasicMaterial({
        map: glassTex,
        transparent: true,
        opacity: 0.95,
        depthWrite: false,
        color: 0xffffff,
      });

      const fills = new THREE.InstancedMesh(fillGeo, fillMat, MAX_COUNT);
      fills.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      for (let i = 0; i < MAX_COUNT; i++) {
        fills.setColorAt(i, new THREE.Color(0xffffff));
      }
      fills.count = 0;
      scene.add(fills);

      const fillColor = new THREE.Color();
      const dummy = new THREE.Object3D();
      const freeSlots: number[] = [];
      for (let i = MAX_COUNT - 1; i >= 0; i--) freeSlots.push(i);

      const bubbles: Bubble[] = [];
      const droplets: Droplet[] = [];
      const blastRings: BlastRing[] = [];
      const muzzleFlashes: MuzzleFlash[] = [];
      const bullets: Bullet[] = [];
      const iconTextures: THREE.Texture[] = [];
      const gravity = prefersReduced ? 0 : 0.00085;
      const damping = 0.991;

      let grabbed: Bubble | null = null;
      let grabPointerId: number | null = null;
      let lastPx = 0;
      let lastPy = 0;
      let lastPt = 0;
      let throwVx = 0;
      let throwVy = 0;
      let hoverBubble: Bubble | null = null;
      let frame = 0;
      let lastAutoBoomAt = 0;
      let lastShotAt = 0;
      let gunRefillQueued = 0;
      let lastGunRefillAt = 0;
      let iconCount = 0;
      // Random target in band (desktop 15–60, mobile 7–21); re-rolls over time
      let populationTarget = prefersReduced
        ? Math.min(popBand().max, randomPopCount())
        : randomPopCount();
      let pointerWX = 0;
      let pointerWY = 0;
      let prevPointerWX = 0;
      let prevPointerWY = 0;
      let pointerActive = false;
      let pressBubble: Bubble | null = null;
      let pressX = 0;
      let pressY = 0;
      let didDrag = false;
      let lastTapAt = 0;
      let lastTapBubble: Bubble | null = null;

      const CURSOR_GUN = "url(/cursors/gun-32.png?v=black) 1 14, pointer";
      const CURSOR_IDLE = "crosshair";

      const setCursor = (c: string) => {
        input.style.cursor = c;
      };

      const heroPixelHeight = () => Math.min(window.innerHeight, mount.clientHeight);

      const inGunZone = (clientY: number) => {
        const rect = mount.getBoundingClientRect();
        const heroH = heroPixelHeight();
        if (clientY < rect.top || clientY > rect.top + heroH) return false;
        const ny = (clientY - rect.top) / Math.max(1, heroH);
        // Bottom 20% of the hero — shoot where the bubbles are
        return ny >= 1 - GUN_ZONE_RATIO;
      };

      const resize = () => {
        const w = Math.max(1, mount.clientWidth);
        const h = Math.max(1, mount.clientHeight);
        renderer.setSize(w, h, false);
        const aspect = w / h;
        camera.left = -aspect;
        camera.right = aspect;
        camera.top = 1;
        camera.bottom = -1;
        camera.updateProjectionMatrix();
      };
      resize();

      const worldBounds = () => {
        const aspect =
          Math.max(1, mount.clientWidth) / Math.max(1, mount.clientHeight);
        return { left: -aspect, right: aspect, top: 1, bottom: -1 };
      };

      let audioCtx: AudioContext | null = null;
      /** Sharp crack + short body — closer to a handgun report than a soft boom */
      const playGunshot = () => {
        if (!soundOnRef.current || prefersReduced) return;
        try {
          audioCtx ??= new AudioContext();
          const ctx = audioCtx;
          if (ctx.state === "suspended") void ctx.resume();
          const t = ctx.currentTime;

          // Initial crack (very short, bright)
          const crackLen = Math.floor(ctx.sampleRate * 0.045);
          const crackBuf = ctx.createBuffer(1, crackLen, ctx.sampleRate);
          const crackData = crackBuf.getChannelData(0);
          for (let i = 0; i < crackLen; i++) {
            const env = Math.pow(1 - i / crackLen, 6.5);
            crackData[i] = (Math.random() * 2 - 1) * env;
          }
          const crack = ctx.createBufferSource();
          crack.buffer = crackBuf;
          const crackHp = ctx.createBiquadFilter();
          crackHp.type = "highpass";
          crackHp.frequency.value = 2400;
          const crackBp = ctx.createBiquadFilter();
          crackBp.type = "bandpass";
          crackBp.frequency.value = 4200;
          crackBp.Q.value = 0.7;
          const crackGain = ctx.createGain();
          crackGain.gain.setValueAtTime(0.72, t);
          crackGain.gain.exponentialRampToValueAtTime(0.01, t + 0.04);
          crack.connect(crackHp);
          crackHp.connect(crackBp);
          crackBp.connect(crackGain);
          crackGain.connect(ctx.destination);
          crack.start(t);
          crack.stop(t + 0.05);

          // Mid body (short metallic slap)
          const bodyLen = Math.floor(ctx.sampleRate * 0.12);
          const bodyBuf = ctx.createBuffer(1, bodyLen, ctx.sampleRate);
          const bodyData = bodyBuf.getChannelData(0);
          for (let i = 0; i < bodyLen; i++) {
            const env = Math.pow(1 - i / bodyLen, 2.4);
            bodyData[i] = (Math.random() * 2 - 1) * env * 0.7;
          }
          const body = ctx.createBufferSource();
          body.buffer = bodyBuf;
          const bodyFilter = ctx.createBiquadFilter();
          bodyFilter.type = "lowpass";
          bodyFilter.frequency.setValueAtTime(1100, t);
          bodyFilter.frequency.exponentialRampToValueAtTime(180, t + 0.1);
          const bodyGain = ctx.createGain();
          bodyGain.gain.setValueAtTime(0.48, t);
          bodyGain.gain.exponentialRampToValueAtTime(0.01, t + 0.11);
          body.connect(bodyFilter);
          bodyFilter.connect(bodyGain);
          bodyGain.connect(ctx.destination);
          body.start(t);
          body.stop(t + 0.12);

          // Low punch
          const osc = ctx.createOscillator();
          osc.type = "triangle";
          osc.frequency.setValueAtTime(95, t);
          osc.frequency.exponentialRampToValueAtTime(42, t + 0.07);
          const oGain = ctx.createGain();
          oGain.gain.setValueAtTime(0.38, t);
          oGain.gain.exponentialRampToValueAtTime(0.01, t + 0.08);
          osc.connect(oGain);
          oGain.connect(ctx.destination);
          osc.start(t);
          osc.stop(t + 0.09);
        } catch {
          /* autoplay / unsupported */
        }
      };

      const pxToWorldY = (px: number) => {
        const h = Math.max(1, mount.clientHeight);
        return (px / h) * (worldBounds().top - worldBounds().bottom);
      };

      const pxToWorldX = (px: number) => {
        const w = Math.max(1, mount.clientWidth);
        return (px / w) * (worldBounds().right - worldBounds().left);
      };

      const clientToWorld = (clientX: number, clientY: number) => {
        const rect = mount.getBoundingClientRect();
        const nx = (clientX - rect.left) / Math.max(1, rect.width);
        const ny = (clientY - rect.top) / Math.max(1, rect.height);
        const bounds = worldBounds();
        return {
          x: bounds.left + nx * (bounds.right - bounds.left),
          y: bounds.top - ny * (bounds.top - bounds.bottom),
        };
      };

      /** Cursor hotspot → barrel mouth (5px left, out of the gun head) */
      const muzzleFromCursor = (cursorX: number, cursorY: number) => ({
        x: cursorX - pxToWorldX(MUZZLE_OFFSET_PX),
        y: cursorY,
      });

      const aliveCount = () =>
        bubbles.reduce((n, b) => n + (b.bursting ? 0 : 1), 0);

      const syncInstance = (b: Bubble, markColor = false) => {
        if (b.slot < 0) return;
        const s = b.radius * b.scale;
        dummy.position.set(b.x, b.y, 0);
        dummy.scale.set(s, s, 1);
        dummy.updateMatrix();
        fills.setMatrixAt(b.slot, dummy.matrix);
        fills.instanceMatrix.needsUpdate = true;

        if (markColor) {
          fillColor.setHex(b.color);
          if (b.bursting || b.entering) {
            fillColor.multiplyScalar(Math.max(0.05, b.fade));
          }
          fills.setColorAt(b.slot, fillColor);
          if (fills.instanceColor) fills.instanceColor.needsUpdate = true;
        }

        if (b.icon) {
          b.icon.position.set(b.x, b.y, 0.1);
          b.icon.scale.setScalar(b.scale);
        }
      };

      const hideInstance = (slot: number) => {
        dummy.position.set(0, -10, 0);
        dummy.scale.set(0, 0, 0);
        dummy.updateMatrix();
        fills.setMatrixAt(slot, dummy.matrix);
        fills.instanceMatrix.needsUpdate = true;
      };

      const disposeIcon = (b: Bubble) => {
        if (!b.icon) return;
        scene.remove(b.icon);
        b.icon.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.geometry.dispose();
            const mat = obj.material;
            if (!Array.isArray(mat)) mat.dispose();
          }
        });
        b.icon = null;
        iconCount = Math.max(0, iconCount - 1);
      };

      const makeGlassIcon = (radius: number, tex: THREE.Texture) => {
        const group = new THREE.Group();
        // Square sticker plane — sits inside the glass like a real stuck chip
        const stickerSize = radius * 0.92;
        const icon = new THREE.Mesh(
          new THREE.PlaneGeometry(1, 1),
          new THREE.MeshBasicMaterial({
            map: tex,
            transparent: true,
            opacity: 0.98,
            depthWrite: false,
          }),
        );
        icon.scale.set(stickerSize, stickerSize, 1);
        icon.position.z = 0.03;
        // Soft oval sheen over the sticker (bubble refraction)
        const sheen = new THREE.Mesh(
          new THREE.CircleGeometry(1, 16),
          new THREE.MeshBasicMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.38,
            depthWrite: false,
          }),
        );
        sheen.scale.set(radius * 0.2, radius * 0.11, 1);
        sheen.position.set(-radius * 0.16, radius * 0.18, 0.05);
        group.add(icon);
        group.add(sheen);
        return group;
      };

      const recycleDroplet = () => {
        const old = droplets.shift();
        if (old) {
          scene.remove(old.mesh);
          old.mesh.geometry.dispose();
          (old.mesh.material as THREE.Material).dispose();
        }
      };

      const spawnDroplet = (
        x: number,
        y: number,
        kind: "drop" | "spark" | "shard" = "drop",
      ) => {
        if (droplets.length >= MAX_DROPLETS) recycleDroplet();

        const ang = Math.random() * Math.PI * 2;
        let radius = 0.0035 + Math.random() * 0.006;
        let spd = 0.007 + Math.random() * 0.011;
        let opacity = 0.85;
        let color = 0xffffff;
        let decay = 0.018 + Math.random() * 0.01;
        let gravityMul = 1.1;
        let useGlass = true;

        if (kind === "spark") {
          radius = 0.0025 + Math.random() * 0.004;
          spd = 0.012 + Math.random() * 0.016;
          opacity = 0.95;
          color = Math.random() < 0.5 ? 0xfff4c8 : 0xffffff;
          decay = 0.024 + Math.random() * 0.012;
          gravityMul = 0.35;
          useGlass = false;
        } else if (kind === "shard") {
          radius = 0.0045 + Math.random() * 0.008;
          spd = 0.008 + Math.random() * 0.014;
          opacity = 0.9;
          color = Math.random() < 0.35 ? 0xf0d4a8 : 0xe8f4fa;
          decay = 0.02 + Math.random() * 0.01;
          gravityMul = 0.95;
        }

        const mesh = new THREE.Mesh(
          new THREE.CircleGeometry(radius, kind === "spark" ? 8 : 12),
          new THREE.MeshBasicMaterial({
            map: useGlass ? glassTex : null,
            color,
            transparent: true,
            opacity,
            depthWrite: false,
          }),
        );
        mesh.position.set(x, y, 0.18);
        scene.add(mesh);
        droplets.push({
          mesh,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd + (kind === "spark" ? 0.01 : 0.004),
          life: 1,
          decay,
          gravityMul,
        });
      };

      const spawnBlastRing = (x: number, y: number, bubbleRadius: number) => {
        if (blastRings.length >= MAX_BLAST_RINGS) {
          const old = blastRings.shift();
          if (old) {
            scene.remove(old.mesh);
            old.mesh.geometry.dispose();
            (old.mesh.material as THREE.Material).dispose();
          }
        }
        const mesh = new THREE.Mesh(
          new THREE.RingGeometry(0.85, 1, 48),
          new THREE.MeshBasicMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.85,
            depthWrite: false,
            side: THREE.DoubleSide,
          }),
        );
        const start = Math.max(0.018, bubbleRadius * 0.55);
        mesh.scale.setScalar(start);
        mesh.position.set(x, y, 0.2);
        scene.add(mesh);
        blastRings.push({
          mesh,
          life: 1,
          // Gentle expand
          growth: 1.045 + Math.min(0.025, bubbleRadius * 0.25),
        });
      };

      const boom = (b: Bubble) => {
        if (b.bursting) return;
        b.bursting = true;
        b.fade = 1;
        b.scale = Math.max(b.scale, 1);

        // Smaller, calmer blast
        const power = Math.min(0.75, 0.35 + b.radius * 4);
        const drops = Math.round(4 + power * 4);
        const sparks = Math.round(2 + power * 2);
        const shards = Math.round(2 + power * 2);

        for (let i = 0; i < drops; i++) spawnDroplet(b.x, b.y, "drop");
        for (let i = 0; i < sparks; i++) spawnDroplet(b.x, b.y, "spark");
        for (let i = 0; i < shards; i++) spawnDroplet(b.x, b.y, "shard");
        spawnBlastRing(b.x, b.y, b.radius);

        syncInstance(b, true);
      };

      const spawnBubble = (opts?: {
        impulse?: boolean;
        withIcon?: boolean;
        fromTop?: boolean;
        /** Start above the website top and cascade in */
        intro?: boolean;
        fallThrough?: boolean;
        worldX?: number;
        worldY?: number;
        nx?: number;
        ny?: number;
      }) => {
        if (freeSlots.length === 0) return null;
        const bounds = worldBounds();
        const w = bounds.right - bounds.left;
        const h = bounds.top - bounds.bottom;
        const atClick = opts?.worldX != null && opts?.worldY != null;
        const x =
          opts?.worldX ?? bounds.left + (opts?.nx ?? Math.random()) * w;
        const fromTopEdge = opts?.intro === true || opts?.fromTop === true;
        const intro = opts?.intro === true;
        const radius = randomRadius();
        let y: number;
        if (fromTopEdge) {
          // Visible at the real top edge (top: 0) — not above the clipped overflow
          y = bounds.top - radius * 0.35;
        } else if (atClick) {
          // Click-spawn stays at the pointer — no teleport to the top
          y = opts.worldY as number;
        } else {
          y =
            opts?.worldY ??
            bounds.bottom + (1 - (opts?.ny ?? Math.random())) * h * 0.75;
        }
        const slot = freeSlots.pop()!;
        fills.count = Math.max(fills.count, slot + 1);

        const impulse = opts?.impulse ?? fromTopEdge;
        const now = performance.now();
        const b: Bubble = {
          x,
          y,
          vx: fromTopEdge
            ? (Math.random() - 0.5) * 0.005
            : impulse
              ? (Math.random() - 0.5) * 0.012
              : (Math.random() - 0.5) * 0.0015,
          // Top-edge spawns fall down slowly enough to read; click bursts stay local
          vy: fromTopEdge
            ? -0.0025 - Math.random() * 0.0045
            : atClick
              ? (Math.random() - 0.55) * 0.014
              : impulse
                ? (Math.random() - 0.65) * 0.012
                : (Math.random() - 0.5) * 0.001,
          radius,
          bounce: 0.08 + Math.random() * 0.06,
          color: pickColor(),
          bursting: false,
          born: now,
          // Spread deaths so many bubbles don't expire in the same second
          diesAt:
            now +
            randomLifetimeMs() +
            (impulse || fromTopEdge ? Math.random() * 4000 : Math.random() * 8000) +
            (fromTopEdge ? 2500 : 0),
          scale: fromTopEdge ? 0.35 : impulse ? 0.2 : 1,
          fade: fromTopEdge ? 0.85 : 1,
          slot,
          icon: null,
          entering: fromTopEdge,
          fallThrough: opts?.fallThrough === true,
        };

        const wantIcon =
          opts?.withIcon === true ||
          (opts?.withIcon !== false &&
            iconTextures.length > 0 &&
            iconCount < MAX_ICONS &&
            radius > 0.065 &&
            Math.random() < 0.35);
        if (wantIcon && iconTextures.length > 0 && iconCount < MAX_ICONS) {
          const tex =
            iconTextures[Math.floor(Math.random() * iconTextures.length)];
          b.icon = makeGlassIcon(Math.max(radius, 0.07), tex);
          scene.add(b.icon);
          iconCount += 1;
        }

        bubbles.push(b);
        syncInstance(b, true);
        return b;
      };

      const removeBubble = (index: number) => {
        const b = bubbles[index];
        if (grabbed === b) grabbed = null;
        if (pressBubble === b) pressBubble = null;
        if (lastTapBubble === b) lastTapBubble = null;
        if (hoverBubble === b) hoverBubble = null;
        disposeIcon(b);
        if (b.slot >= 0) {
          hideInstance(b.slot);
          freeSlots.push(b.slot);
          b.slot = -1;
        }
        bubbles.splice(index, 1);
      };

      const makeRoom = (need: number) => {
        if (freeSlots.length >= need) return;
        // Instantly free oldest bubbles (prefer no-icon) so create always works
        while (freeSlots.length < need && bubbles.length > 0) {
          let victim = -1;
          let bestBorn = Infinity;
          for (let i = 0; i < bubbles.length; i++) {
            const b = bubbles[i];
            if (b.bursting || grabbed === b) continue;
            const score = b.born + (b.icon ? 1e12 : 0);
            if (score < bestBorn) {
              bestBorn = score;
              victim = i;
            }
          }
          if (victim < 0) break;
          boom(bubbles[victim]);
          // Free the slot immediately so click-spawn never stalls mid-burst
          removeBubble(victim);
        }
      };

      const attachIcon = (b: Bubble, tex: THREE.Texture) => {
        if (b.icon || b.bursting) return;
        b.icon = makeGlassIcon(b.radius, tex);
        scene.add(b.icon);
        iconCount += 1;
        syncInstance(b, true);
      };

      const hitTest = (wx: number, wy: number): Bubble | null => {
        let best: Bubble | null = null;
        let bestDist = Infinity;
        for (const b of bubbles) {
          if (b.bursting) continue;
          const d = Math.hypot(wx - b.x, wy - b.y);
          const hitR = b.radius * b.scale * 1.2;
          if (d <= hitR && d < bestDist) {
            bestDist = d;
            best = b;
          }
        }
        return best;
      };

      const updateCursorForPointer = (clientX: number, clientY: number) => {
        const { x, y } = clientToWorld(clientX, clientY);
        if (inGunZone(clientY) || hitTest(x, y)) setCursor(CURSOR_GUN);
        else setCursor(CURSOR_IDLE);
      };

      const disposeBullet = (bullet: Bullet) => {
        scene.remove(bullet.group);
        bullet.group.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.geometry.dispose();
            const mat = obj.material;
            if (!Array.isArray(mat)) mat.dispose();
          }
        });
      };

      /** Queue replacements so shot bubbles rain back in — never over the pop band max */
      const queueGunRefill = (destroyed: number) => {
        const { max } = popBand();
        const living = aliveCount();
        const room = Math.max(0, max - living - gunRefillQueued);
        if (room <= 0) return;
        gunRefillQueued += Math.min(room, rollGunRefillCount(destroyed));
      };

      const spawnMuzzleFlash = (x: number, y: number) => {
        if (muzzleFlashes.length >= MAX_MUZZLE_FLASHES) {
          const old = muzzleFlashes.shift();
          if (old) {
            scene.remove(old.mesh);
            old.mesh.geometry.dispose();
            (old.mesh.material as THREE.Material).dispose();
          }
        }
        const mesh = new THREE.Mesh(
          new THREE.CircleGeometry(1, 20),
          new THREE.MeshBasicMaterial({
            color: 0xffe08a,
            transparent: true,
            opacity: 1,
            depthWrite: false,
            depthTest: false,
          }),
        );
        // Pointed flash toward shot direction (left)
        mesh.scale.set(0.11, 0.045, 1);
        mesh.position.set(x - 0.02, y, 0.6);
        scene.add(mesh);
        muzzleFlashes.push({ mesh, life: 1, growth: 1.18 });

        // Hot white core
        const core = new THREE.Mesh(
          new THREE.CircleGeometry(1, 16),
          new THREE.MeshBasicMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 1,
            depthWrite: false,
            depthTest: false,
          }),
        );
        core.scale.set(0.038, 0.028, 1);
        core.position.set(x - 0.01, y, 0.62);
        scene.add(core);
        muzzleFlashes.push({ mesh: core, life: 1, growth: 0.92 });

        // Soft orange bloom
        const bloom = new THREE.Mesh(
          new THREE.CircleGeometry(1, 20),
          new THREE.MeshBasicMaterial({
            color: 0xff7a2a,
            transparent: true,
            opacity: 0.75,
            depthWrite: false,
            depthTest: false,
          }),
        );
        bloom.scale.set(0.07, 0.055, 1);
        bloom.position.set(x, y, 0.58);
        scene.add(bloom);
        muzzleFlashes.push({ mesh: bloom, life: 1, growth: 1.12 });
      };

      /**
       * Brass round leaves the gun mouth (5px ahead of cursor hotspot),
       * flies right → left. Range is either a short 100/110/120px shot
       * or full-screen — so it doesn't vanish mid-flight for no reason.
       */
      const fireBullet = (cursorX: number, cursorY: number) => {
        if (prefersReduced) return;
        const now = performance.now();
        if (now - lastShotAt < SHOT_COOLDOWN_MS) return;
        lastShotAt = now;

        while (bullets.length >= MAX_BULLETS) {
          const old = bullets.shift();
          if (old) disposeBullet(old);
        }

        // Spawn from barrel mouth, not the cursor hotspot
        const { x: muzzleX, y: muzzleY } = muzzleFromCursor(cursorX, cursorY);

        // Narrow shot corridor so hits feel aimed, not a wide wipe
        const bandPx = 8 + Math.random() * 8;
        const band = pxToWorldY(bandPx);
        const maxHits = rollPierceCount();
        const rangePx = rollShotRangePx();
        const maxTravel =
          rangePx == null ? Number.POSITIVE_INFINITY : pxToWorldX(rangePx);

        // Fast brass round — tip points left (flight direction)
        const speed = 0.14 + Math.random() * 0.02;
        const vx = -speed;
        const vy = (Math.random() - 0.5) * 0.004;
        const group = new THREE.Group();
        const bulletMat = {
          transparent: true,
          depthWrite: false,
          depthTest: false,
        } as const;

        // Copper tip (leading edge, left)
        const tip = new THREE.Mesh(
          new THREE.CircleGeometry(1, 12),
          new THREE.MeshBasicMaterial({
            ...bulletMat,
            color: 0xd4a574,
            opacity: 1,
          }),
        );
        tip.scale.set(0.018, 0.014, 1);
        tip.position.set(-0.022, 0, 0.02);

        // Brass body
        const body = new THREE.Mesh(
          new THREE.PlaneGeometry(1, 1),
          new THREE.MeshBasicMaterial({
            ...bulletMat,
            color: 0xc49a4a,
            opacity: 1,
          }),
        );
        body.scale.set(0.048, 0.012, 1);
        body.position.set(0.004, 0, 0);

        // Short bright tracer just behind the round
        const trail = new THREE.Mesh(
          new THREE.PlaneGeometry(1, 1),
          new THREE.MeshBasicMaterial({
            ...bulletMat,
            color: 0xffe6a0,
            opacity: 0.55,
          }),
        );
        trail.scale.set(0.12, 0.006, 1);
        trail.position.set(0.08, 0, -0.01);

        // Thin gray smoke wake
        const smoke = new THREE.Mesh(
          new THREE.PlaneGeometry(1, 1),
          new THREE.MeshBasicMaterial({
            ...bulletMat,
            color: 0xb8b4aa,
            opacity: 0.28,
          }),
        );
        smoke.scale.set(0.22, 0.014, 1);
        smoke.position.set(0.18, 0, -0.02);

        group.add(smoke);
        group.add(trail);
        group.add(body);
        group.add(tip);
        group.position.set(muzzleX, muzzleY, 0.55);
        scene.add(group);

        bullets.push({
          group,
          tip,
          body,
          trail,
          smoke,
          x: muzzleX,
          y: muzzleY,
          vx,
          vy,
          // Full-range backup timer; short shots end by traveled distance
          life: rangePx == null ? 2.4 : 8,
          hitRadius: band,
          remaining: maxHits,
          traveled: 0,
          maxTravel,
        });

        playGunshot();
        spawnMuzzleFlash(muzzleX, muzzleY);
        // Hot sparks + light smoke from the muzzle
        for (let i = 0; i < 7; i++) {
          spawnDroplet(
            muzzleX - 0.01 - Math.random() * 0.03,
            muzzleY + (Math.random() - 0.5) * band * 0.8,
            "spark",
          );
        }
        for (let i = 0; i < 3; i++) {
          spawnDroplet(muzzleX + Math.random() * 0.02, muzzleY, "shard");
        }
      };

      /**
       * Natural soft force around the cursor — gentle water-like drift.
       * Strong enough to feel, soft enough not to chaotic-bash.
       */
      const atmosphereForce = (
        x: number,
        y: number,
        px: number,
        py: number,
      ) => {
        const moveX = x - px;
        const moveY = y - py;
        const move = Math.hypot(moveX, moveY);
        if (move < 0.0004) return;

        const dirX = moveX / move;
        const dirY = moveY / move;
        const swipe = Math.min(move * 4.5, 0.028);

        for (const b of bubbles) {
          if (b.bursting || grabbed === b) continue;
          const dx = b.x - x;
          const dy = b.y - y;
          const dist = Math.hypot(dx, dy) || 0.0001;
          const reach = b.radius * 2.6 + 0.12;
          if (dist >= reach) continue;

          const t = 1 - dist / reach;
          const soft = t * t;

          // Drift with the pointer (viscous water)
          b.vx += dirX * soft * swipe;
          b.vy += dirY * soft * swipe * 0.85;

          // Light cushion away from the tip
          b.vx += (dx / dist) * soft * 0.0022;
          b.vy += (dy / dist) * soft * 0.0022;
        }
      };

      const spawnBurstAt = (wx: number, wy: number) => {
        const { max } = popBand();
        const living = aliveCount();
        const headroom = Math.max(0, max - living);
        if (headroom <= 0) return;
        const n = Math.min(
          headroom,
          CLICK_SPAWN_MIN +
            Math.floor(Math.random() * (CLICK_SPAWN_MAX - CLICK_SPAWN_MIN + 1)),
        );
        makeRoom(n);
        const room = Math.min(n, freeSlots.length);
        for (let i = 0; i < room; i++) {
          const ang = Math.random() * Math.PI * 2;
          const dist = Math.random() * 0.12;
          spawnBubble({
            impulse: true,
            worldX: wx + Math.cos(ang) * dist,
            worldY: wy + Math.sin(ang) * dist,
            withIcon:
              iconTextures.length > 0 &&
              iconCount < MAX_ICONS &&
              Math.random() < 0.45,
          });
        }
      };

      // Beautiful cascade from the website top on reload (staggered)
      const introTotal = prefersReduced
        ? Math.min(popBand().max, populationTarget)
        : populationTarget;
      const fallThroughBudget =
        FALL_THROUGH_MIN +
        Math.floor(
          Math.random() * (FALL_THROUGH_MAX - FALL_THROUGH_MIN + 1),
        );
      let introSpawned = 0;
      let introFallGiven = 0;
      let lastIntroSpawnAt = 0;
      let introDone = prefersReduced;

      if (prefersReduced) {
        for (let i = 0; i < introTotal; i++) {
          const b = spawnBubble({
            nx: Math.random(),
            ny: 0.35 + Math.random() * 0.55,
            withIcon: false,
            fallThrough: introFallGiven < fallThroughBudget && Math.random() < 0.2,
          });
          if (b?.fallThrough) introFallGiven += 1;
          const largeN = isMobileView() ? 5 : 12;
          const minR = isMobileView() ? 0.055 : 0.08;
          if (b && i < largeN && b.radius < minR) {
            b.radius = isMobileView()
              ? 0.06 + Math.random() * 0.03
              : 0.085 + Math.random() * 0.04;
            syncInstance(b, true);
          }
        }
        introSpawned = introTotal;
        introDone = true;
      }

      void Promise.all(
        APP_ICON_SRCS.map((src) => loadTexture(src).catch(() => null)),
      ).then((loaded) => {
        if (disposed) return;
        const pngs = loaded.filter((tex): tex is THREE.Texture => !!tex);
        const pack = buildBubbleIconTextures(pngs);
        for (const tex of pack) iconTextures.push(tex);
        if (!iconTextures.length) return;

        // Random Adobe app + tool stickers inside bubbles (mobile respects 7–21)
        const { max: popMax } = popBand();
        const mobile = isMobileView();
        const iconBudget = mobile
          ? Math.min(iconTextures.length, Math.max(6, Math.floor(popMax * 0.75)))
          : Math.min(iconTextures.length, Math.max(14, Math.floor(popMax * 0.55)));
        const pool = shuffleInPlace([...iconTextures]);
        const candidates = bubbles
          .filter((b) => !b.icon && !b.bursting)
          .sort((a, c) => c.radius - a.radius);
        for (let i = 0; i < iconBudget; i++) {
          let b: Bubble | null | undefined = candidates[i];
          if (!b) {
            if (aliveCount() >= popMax) break;
            b = spawnBubble({
              impulse: true,
              fromTop: true,
              nx: 0.15 + Math.random() * 0.7,
              withIcon: false,
            });
            if (b) {
              b.radius = mobile
                ? 0.07 + Math.random() * 0.03
                : 0.09 + Math.random() * 0.04;
            }
          }
          if (!b) break;
          if (b.radius < (mobile ? 0.055 : 0.07)) {
            b.radius = mobile ? 0.06 : 0.08;
          }
          attachIcon(b, pool[i % pool.length]);
        }
      });

      const onPointerDown = (e: PointerEvent) => {
        if (e.button !== 0) return;
        const { x, y } = clientToWorld(e.clientX, e.clientY);
        pointerWX = prevPointerWX = x;
        pointerWY = prevPointerWY = y;
        pointerActive = true;
        didDrag = false;
        pressX = x;
        pressY = y;
        const hit = hitTest(x, y);
        const now = performance.now();
        const gunMode = inGunZone(e.clientY);

        // Bottom 20% of hero = gun mode: click fires a piercing bullet at the bubble pile
        if (gunMode) {
          setCursor(CURSOR_GUN);
          fireBullet(x, y);
          lastTapBubble = null;
          pressBubble = null;
          e.preventDefault();
          return;
        }

        if (hit) {
          setCursor(CURSOR_GUN);
          // Double-click on bubble → destroy
          if (lastTapBubble === hit && now - lastTapAt < 400) {
            boom(hit);
            lastTapBubble = null;
            lastTapAt = 0;
            pressBubble = null;
            updateCursorForPointer(e.clientX, e.clientY);
            e.preventDefault();
            return;
          }
          lastTapBubble = hit;
          lastTapAt = now;

          // Single click / drag → grab & throw
          pressBubble = hit;
          grabbed = hit;
          grabPointerId = e.pointerId;
          hit.vx = 0;
          hit.vy = 0;
          lastPx = x;
          lastPy = y;
          lastPt = now;
          throwVx = 0;
          throwVy = 0;
          try {
            input.setPointerCapture(e.pointerId);
          } catch {
            /* ignore */
          }
          e.preventDefault();
          return;
        }

        // Empty background → create bubbles
        lastTapBubble = null;
        pressBubble = null;
        if (!prefersReduced) spawnBurstAt(x, y);
      };

      const onPointerMove = (e: PointerEvent) => {
        const { x, y } = clientToWorld(e.clientX, e.clientY);
        prevPointerWX = pointerWX;
        prevPointerWY = pointerWY;
        pointerWX = x;
        pointerWY = y;
        pointerActive = true;

        if (grabbed && grabPointerId === e.pointerId) {
          const dragDist = Math.hypot(x - pressX, y - pressY);
          if (dragDist > DRAG_THRESHOLD) didDrag = true;

          const now = performance.now();
          const dt = Math.max(8, now - lastPt);
          throwVx = ((x - lastPx) / dt) * 16;
          throwVy = ((y - lastPy) / dt) * 16;
          grabbed.x = x;
          grabbed.y = y;
          grabbed.vx = 0;
          grabbed.vy = 0;
          lastPx = x;
          lastPy = y;
          lastPt = now;
          syncInstance(grabbed);
          atmosphereForce(x, y, prevPointerWX, prevPointerWY);
          return;
        }

        atmosphereForce(x, y, prevPointerWX, prevPointerWY);
        hoverBubble = hitTest(x, y);
        updateCursorForPointer(e.clientX, e.clientY);
      };

      const onPointerUp = (e: PointerEvent) => {
        if (grabPointerId !== e.pointerId) {
          updateCursorForPointer(e.clientX, e.clientY);
          return;
        }
        try {
          input.releasePointerCapture(e.pointerId);
        } catch {
          /* ignore */
        }

        if (grabbed) {
          // Only throw if user actually dragged; plain single click just releases
          if (didDrag) {
            const speed = Math.hypot(throwVx, throwVy);
            const max = 0.08;
            if (speed > max) {
              const s = max / speed;
              throwVx *= s;
              throwVy *= s;
            }
            grabbed.vx = throwVx;
            grabbed.vy = throwVy;
            if (Math.abs(grabbed.vy) < 0.003) grabbed.vy += 0.004;
          }
          grabbed = null;
        }
        pressBubble = null;
        grabPointerId = null;
        updateCursorForPointer(e.clientX, e.clientY);
      };

      input.addEventListener("pointerdown", onPointerDown);
      input.addEventListener("pointermove", onPointerMove);
      input.addEventListener("pointerup", onPointerUp);
      input.addEventListener("pointercancel", onPointerUp);
      removeListeners = () => {
        input.removeEventListener("pointerdown", onPointerDown);
        input.removeEventListener("pointermove", onPointerMove);
        input.removeEventListener("pointerup", onPointerUp);
        input.removeEventListener("pointercancel", onPointerUp);
      };

      const CELL = 0.15;

      const animate = () => {
        if (disposed) return;
        raf = requestAnimationFrame(animate);
        frame += 1;
        const bounds = worldBounds();
        const now = performance.now();

        // Staggered intro: bubbles rain in from above the site top
        if (!introDone && introSpawned < introTotal) {
          const stagger =
            INTRO_STAGGER_MS + Math.sin(introSpawned * 0.45) * 18;
          if (now - lastIntroSpawnAt >= stagger) {
            const wave = Math.sin(introSpawned * 0.35) * 0.5 + 0.5;
            const nx = 0.06 + ((introSpawned * 0.11 + wave * 0.2) % 0.88);
            const wantFall =
              introFallGiven < fallThroughBudget &&
              (introSpawned > introTotal * 0.35
                ? Math.random() < 0.22
                : false);
            const b = spawnBubble({
              intro: true,
              nx,
              withIcon: false,
              fallThrough: wantFall,
            });
            if (b) {
              const largeN = isMobileView() ? 5 : 12;
              const minR = isMobileView() ? 0.055 : 0.08;
              if (introSpawned < largeN && b.radius < minR) {
                b.radius = isMobileView()
                  ? 0.06 + Math.random() * 0.03
                  : 0.085 + Math.random() * 0.04;
              }
              // Soft sideways drift for a prettier cascade
              b.vx += Math.sin(introSpawned * 0.7) * 0.003;
              if (b.fallThrough) introFallGiven += 1;
              syncInstance(b, true);
            }
            introSpawned += 1;
            lastIntroSpawnAt = now;
            if (introSpawned >= introTotal) introDone = true;
          }
        }

        // Auto-pop at most one bubble per cooldown window
        if (
          !prefersReduced &&
          introDone &&
          now - lastAutoBoomAt >= AUTO_BOOM_COOLDOWN_MS
        ) {
          let oldest: Bubble | null = null;
          for (let i = 0; i < bubbles.length; i++) {
            const b = bubbles[i];
            if (b.bursting || grabbed === b) continue;
            if (now < b.diesAt) continue;
            if (!oldest || b.diesAt < oldest.diesAt) oldest = b;
          }
          if (oldest) {
            boom(oldest);
            lastAutoBoomAt = now;
            // Occasionally pick a new target in the current viewport band
            if (Math.random() < 0.35) {
              populationTarget = prefersReduced
                ? Math.min(popBand().max, randomPopCount())
                : randomPopCount();
            }
          }
        }

        // Keep population inside the active band (important on mobile 7–21)
        const { min: popMin, max: popMax } = popBand();
        populationTarget = Math.min(popMax, Math.max(popMin, populationTarget));

        // After gun shots: staggered rain from the visible top edge
        if (
          introDone &&
          gunRefillQueued > 0 &&
          freeSlots.length > 0 &&
          aliveCount() < popMax &&
          now - lastGunRefillAt >= 90
        ) {
          makeRoom(1);
          spawnBubble({
            fromTop: true,
            nx: 0.06 + Math.random() * 0.88,
            withIcon:
              iconTextures.length > 0 &&
              iconCount < MAX_ICONS &&
              Math.random() < 0.2,
          });
          gunRefillQueued -= 1;
          lastGunRefillAt = now;
        } else if (gunRefillQueued > 0 && aliveCount() >= popMax) {
          gunRefillQueued = 0;
        }

        // Soft background refill if still under population target
        const living = aliveCount();
        if (
          introDone &&
          gunRefillQueued <= 0 &&
          living < populationTarget &&
          living < popMax &&
          freeSlots.length > 0
        ) {
          const deficit = Math.min(populationTarget, popMax) - living;
          const batch = Math.min(deficit, freeSlots.length, 1);
          for (let i = 0; i < batch; i++) {
            spawnBubble({
              fromTop: true,
              nx: 0.06 + Math.random() * 0.88,
            });
          }
        }

        // If over the band max (e.g. after a desktop→mobile resize), cull extras
        if (introDone && living > popMax) {
          let over = living - popMax;
          for (let i = 0; i < bubbles.length && over > 0; i++) {
            const b = bubbles[i];
            if (b.bursting || grabbed === b || b.icon) continue;
            boom(b);
            over -= 1;
            break;
          }
        }

        for (let i = bullets.length - 1; i >= 0; i--) {
          const bullet = bullets[i];
          const step = Math.hypot(bullet.vx, bullet.vy);
          bullet.x += bullet.vx;
          bullet.y += bullet.vy;
          bullet.traveled += step;
          bullet.life -= 0.01;
          bullet.group.position.set(bullet.x, bullet.y, 0.55);
          // Slight trail stretch with speed
          const travelT =
            Number.isFinite(bullet.maxTravel) && bullet.maxTravel > 0
              ? Math.min(1, bullet.traveled / bullet.maxTravel)
              : Math.min(1, 1 - Math.max(0, bullet.life) / 2.4);
          bullet.trail.scale.x = 0.12 + travelT * 0.04;
          bullet.smoke.scale.x = 0.22 + travelT * 0.08;

          const tipMat = bullet.tip.material as THREE.MeshBasicMaterial;
          const bodyMat = bullet.body.material as THREE.MeshBasicMaterial;
          const trailMat = bullet.trail.material as THREE.MeshBasicMaterial;
          const smokeMat = bullet.smoke.material as THREE.MeshBasicMaterial;
          // Fade only in the last ~18% of a short shot / life
          const endFade =
            Number.isFinite(bullet.maxTravel) && bullet.maxTravel > 0
              ? travelT > 0.82
                ? 1 - (travelT - 0.82) / 0.18
                : 1
              : Math.max(0.35, Math.min(1, bullet.life));
          tipMat.opacity = endFade;
          bodyMat.opacity = endFade;
          trailMat.opacity = endFade * 0.5;
          smokeMat.opacity = endFade * 0.25;

          // Destroy bubbles the bullet passes through (right → left)
          if (bullet.remaining > 0) {
            const hits: Bubble[] = [];
            for (const b of bubbles) {
              if (b.bursting) continue;
              // Tip-led hit box — small round, not a wide laser
              if (b.x > bullet.x + b.radius * 0.15) continue;
              if (b.x < bullet.x - 0.08) continue;
              if (
                Math.abs(b.y - bullet.y) <=
                bullet.hitRadius + b.radius * b.scale * 0.85
              ) {
                hits.push(b);
              }
            }
            hits.sort((a, c) => c.x - a.x);
            let tracerKills = 0;
            for (const b of hits) {
              if (bullet.remaining <= 0) break;
              boom(b);
              // Quick hit spark on contact
              spawnBlastRing(b.x, b.y, Math.max(0.04, b.radius * 0.45));
              for (let s = 0; s < 4; s++) spawnDroplet(b.x, b.y, "spark");
              bullet.remaining -= 1;
              tracerKills += 1;
            }
            if (tracerKills > 0) queueGunRefill(tracerKills);
          }

          // Short shots stop at range; full shots fly until off-screen
          const pastRange = bullet.traveled >= bullet.maxTravel;
          const out =
            pastRange ||
            bullet.x < bounds.left - 0.15 ||
            bullet.x > bounds.right + 0.15 ||
            bullet.y < bounds.bottom - 0.15 ||
            bullet.y > bounds.top + 0.15 ||
            bullet.life <= 0;
          if (out) {
            disposeBullet(bullet);
            bullets.splice(i, 1);
          }
        }

        for (let i = muzzleFlashes.length - 1; i >= 0; i--) {
          const flash = muzzleFlashes[i];
          flash.life -= 0.085;
          flash.mesh.scale.x *= flash.growth;
          flash.mesh.scale.y *= flash.growth * 0.96;
          const mat = flash.mesh.material as THREE.MeshBasicMaterial;
          mat.opacity = Math.max(0, flash.life);
          if (flash.life <= 0) {
            scene.remove(flash.mesh);
            flash.mesh.geometry.dispose();
            mat.dispose();
            muzzleFlashes.splice(i, 1);
          }
        }

        for (let i = droplets.length - 1; i >= 0; i--) {
          const d = droplets[i];
          d.life -= d.decay;
          d.vy -= gravity * d.gravityMul;
          d.vx *= 0.985;
          d.mesh.position.x += d.vx;
          d.mesh.position.y += d.vy;
          const mat = d.mesh.material as THREE.MeshBasicMaterial;
          const s = 0.55 + d.life * 0.7;
          d.mesh.scale.setScalar(s);
          mat.opacity = Math.max(0, d.life) * 0.9;
          if (d.life <= 0) {
            scene.remove(d.mesh);
            d.mesh.geometry.dispose();
            mat.dispose();
            droplets.splice(i, 1);
          }
        }

        for (let i = blastRings.length - 1; i >= 0; i--) {
          const ring = blastRings[i];
          ring.life -= 0.032;
          ring.mesh.scale.multiplyScalar(ring.growth);
          const mat = ring.mesh.material as THREE.MeshBasicMaterial;
          mat.opacity = Math.max(0, ring.life) * 0.5;
          if (ring.life <= 0) {
            scene.remove(ring.mesh);
            ring.mesh.geometry.dispose();
            mat.dispose();
            blastRings.splice(i, 1);
          }
        }

        for (let i = bubbles.length - 1; i >= 0; i--) {
          const b = bubbles[i];

          if (b.entering) {
            // Grow while falling from the visible top edge
            b.scale = Math.min(1, b.scale + 0.028 + (1 - b.scale) * 0.03);
            b.fade = Math.min(1, b.fade + 0.05);
            b.vx += Math.sin(now * 0.002 + b.born) * 0.00012;
            // Keep a steady downward drift so the drop from top is obvious
            if (b.vy > -0.002) b.vy -= 0.0008;
            if (b.scale >= 0.98 && b.fade >= 0.98 && b.y < bounds.top - 0.15) {
              b.entering = false;
              b.scale = 1;
              b.fade = 1;
            }
            syncInstance(b, true);
          } else if (!b.bursting && b.scale < 1) {
            b.scale = Math.min(1, b.scale + 0.08);
          }

          if (b.bursting) {
            // Slower pop so it reads clearly
            b.scale *= 1.035;
            b.fade *= 0.9;
            if (b.icon) {
              b.icon.traverse((obj) => {
                if (obj instanceof THREE.Mesh) {
                  (obj.material as THREE.MeshBasicMaterial).opacity *= 0.88;
                }
              });
            }
            syncInstance(b, true);
            if (b.fade < 0.05 || b.scale > 1.45) removeBubble(i);
            continue;
          }

          if (grabbed === b) {
            syncInstance(b);
            continue;
          }

          // Always pull toward the floor
          b.vy -= gravity * (b.entering ? 1.15 : 1);
          b.vx *= damping;
          b.vy *= damping;
          b.x += b.vx;
          b.y += b.vy;

          const r = b.radius * b.scale;
          // Rest on the hero / canvas floor (canvas is hero-sized to avoid extra scroll)
          const floorY = bounds.bottom;
          const onFloor = b.y - r <= floorY + 0.001;

          if (onFloor) {
            b.y = floorY + r;
            b.vy *= -b.bounce;
            // Rest on floor — stop tiny bounce / slide
            if (Math.abs(b.vy) < 0.0025) b.vy = 0;
            b.vx *= 0.88;
            if (Math.abs(b.vx) < 0.0006) b.vx = 0;
            if (b.entering) {
              b.entering = false;
              b.scale = 1;
              b.fade = 1;
            }
          } else if (!b.entering && b.y + r > bounds.top) {
            // Keep fully inside the canvas; no bounce wall
            b.y = bounds.top - r;
            if (b.vy > 0) b.vy = 0;
          }
          if (b.x - r < bounds.left) {
            b.x = bounds.left + r;
            b.vx = Math.abs(b.vx) * b.bounce;
          }
          if (b.x + r > bounds.right) {
            b.x = bounds.right - r;
            b.vx = -Math.abs(b.vx) * b.bounce;
          }

          if (!b.entering && !b.bursting) b.scale = 1;

          syncInstance(b, b.entering);
        }

        // Bubble collisions
        const grid = new Map<string, number[]>();
        for (let i = 0; i < bubbles.length; i++) {
          const b = bubbles[i];
          if (b.bursting || grabbed === b) continue;
          const cx = Math.floor(b.x / CELL);
          const cy = Math.floor(b.y / CELL);
          const key = `${cx},${cy}`;
          let bucket = grid.get(key);
          if (!bucket) {
            bucket = [];
            grid.set(key, bucket);
          }
          bucket.push(i);
        }
        for (const [key, bucket] of grid) {
          const [cx, cy] = key.split(",").map(Number);
          const neighbors = [...bucket];
          for (const [ox, oy] of [
            [1, 0],
            [0, 1],
            [1, 1],
            [-1, 1],
          ] as const) {
            const other = grid.get(`${cx + ox},${cy + oy}`);
            if (other) neighbors.push(...other);
          }
          for (let a = 0; a < bucket.length; a++) {
            const i = bucket[a];
            const A = bubbles[i];
            for (let n = a + 1; n < neighbors.length; n++) {
              const j = neighbors[n];
              if (j <= i) continue;
              const B = bubbles[j];
              if (B.bursting || grabbed === B) continue;
              const dx = B.x - A.x;
              const dy = B.y - A.y;
              const dist = Math.hypot(dx, dy);
              const minDist = (A.radius + B.radius) * 0.96;
              if (dist > 0 && dist < minDist) {
                const nx = dx / dist;
                const ny = dy / dist;
                const overlap = (minDist - dist) * 0.2;
                A.x -= nx * overlap;
                A.y -= ny * overlap;
                B.x += nx * overlap;
                B.y += ny * overlap;
                const impact = (B.vx - A.vx) * nx + (B.vy - A.vy) * ny;
                if (impact < 0) {
                  const k = 0.18;
                  A.vx += impact * nx * k;
                  A.vy += impact * ny * k;
                  B.vx -= impact * nx * k;
                  B.vy -= impact * ny * k;
                }
              }
            }
          }
        }

        renderer.render(scene, camera);
      };
      animate();

      const onResize = () => {
        resize();
        // Re-fit population target when crossing mobile ↔ desktop
        const { min, max } = popBand();
        if (populationTarget < min || populationTarget > max) {
          populationTarget = randomPopCount();
        }
      };
      window.addEventListener("resize", onResize);

      return () => {
        disposed = true;
        cancelAnimationFrame(raf);
        window.removeEventListener("resize", onResize);
        removeListeners?.();
        for (const b of bubbles) disposeIcon(b);
        for (const d of droplets) {
          scene.remove(d.mesh);
          d.mesh.geometry.dispose();
          (d.mesh.material as THREE.Material).dispose();
        }
        for (const ring of blastRings) {
          scene.remove(ring.mesh);
          ring.mesh.geometry.dispose();
          (ring.mesh.material as THREE.Material).dispose();
        }
        for (const flash of muzzleFlashes) {
          scene.remove(flash.mesh);
          flash.mesh.geometry.dispose();
          (flash.mesh.material as THREE.Material).dispose();
        }
        for (const bullet of bullets) disposeBullet(bullet);
        for (const tex of iconTextures) tex.dispose();
        glassTex.dispose();
        fillGeo.dispose();
        fillMat.dispose();
        fills.dispose();
        renderer.dispose();
        void audioCtx?.close();
        if (canvasEl.parentNode === mount) mount.removeChild(canvasEl);
      };
    } catch (err) {
      console.error("GravityBackground init failed", err);
      return;
    }
  }, []);

  return (
    <div
      className="pointer-events-none absolute inset-x-0 top-0 z-[2]"
      style={{ height: `${CANVAS_VH}vh` }}
    >
      <div
        ref={mountRef}
        aria-hidden
        className="absolute inset-0 overflow-hidden"
      />
      <div
        ref={inputRef}
        aria-hidden
        className="pointer-events-auto absolute inset-x-0 top-0"
        style={{ height: "100svh", cursor: "crosshair" }}
      />
      <button
        type="button"
        onClick={() => setSoundOn((v) => !v)}
        className="pointer-events-auto absolute bottom-[22%] right-4 z-[3] rounded-md border border-(--fg)/20 bg-(--bg)/70 px-2.5 py-1.5 text-[10px] uppercase tracking-[0.18em] text-(--fg-muted) backdrop-blur-sm transition hover:border-(--fg)/40 hover:text-(--fg) md:right-8"
        aria-pressed={!soundOn}
        aria-label={soundOn ? "Mute gun sound" : "Unmute gun sound"}
        title={soundOn ? "Mute gun sound" : "Unmute gun sound"}
      >
        {soundOn ? "Gun sound on" : "Gun sound off"}
      </button>
    </div>
  );
}
