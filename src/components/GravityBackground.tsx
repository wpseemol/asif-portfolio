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
  core: THREE.Mesh;
  trail: THREE.Mesh;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  hitRadius: number;
  remaining: number;
};

const GUN_SOUND_KEY = "asif-gun-sound";

const ICON_SRCS = [
  "/icons/photoshop.png",
  "/icons/illustrator.png",
  "/icons/photo%20shp%202.png",
  "/icons/Primari%20pro.png",
  "/icons/image1.png",
  "/icons/image.png",
  "/icons/image%20%281%29.png",
  "/icons/image%20%282%29.png",
  "/icons/image%20%283%29.png",
  "/icons/image%20%284%29.png",
  "/icons/image%20%285%29.png",
  "/icons/image%20%286%29.png",
  "/icons/image%20%287%29.png",
  "/icons/image%20%288%29.png",
  "/icons/image%20%289%29.png",
  "/icons/image%20%2810%29.png",
];

const GLASS_CLEAR = [0xf2f8fc, 0xe8f4fa, 0xdceef6, 0xf8fcfe, 0xe0f0f8];
const GLASS_AMBER = [0xf0d4a8, 0xe8c89a, 0xd4b07a, 0xf5e0b8];

/** On-screen population stays in this band (random each time, not fixed) */
const POP_MIN = 15;
const POP_MAX = 60;
/** Instanced capacity — must cover the high end + click bursts */
const MAX_COUNT = 80;
const MAX_ICONS = ICON_SRCS.length;
const MAX_DROPLETS = 96;
const MAX_BLAST_RINGS = 12;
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
/** Keep this much of the top clearer for brand text */
const TOP_CLEAR_RATIO = 0.18;
const SHOT_COOLDOWN_MS = 160;
const MAX_BULLETS = 8;
/** Match hero height so the canvas cannot create a second page scroll */
const CANVAS_VH = 100;
const INTRO_STAGGER_MS = 55;
const FALL_THROUGH_MIN = 1;
const FALL_THROUGH_MAX = 10;

function randomLifetimeMs() {
  return LIFE_MIN_MS + Math.random() * (LIFE_MAX_MS - LIFE_MIN_MS);
}

function randomPopCount() {
  return POP_MIN + Math.floor(Math.random() * (POP_MAX - POP_MIN + 1));
}

/** Sometimes 1; often 2 or 4; otherwise random 1–7 */
function rollPierceCount() {
  const r = Math.random();
  if (r < 0.18) return 1;
  if (r < 0.42) return 2;
  if (r < 0.68) return 4;
  return 1 + Math.floor(Math.random() * 7);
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
      // Random target in 15–60; re-rolls over time so it isn't always the same
      let populationTarget = prefersReduced
        ? Math.min(24, randomPopCount())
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

      /** World Y under the top brand strip — bubbles should not park over the name */
      const brandClearY = () => {
        const bounds = worldBounds();
        const heroRatio = heroPixelHeight() / Math.max(1, mount.clientHeight);
        return (
          bounds.top -
          (bounds.top - bounds.bottom) * heroRatio * TOP_CLEAR_RATIO -
          0.02
        );
      };

      let audioCtx: AudioContext | null = null;
      /** Punchy layered blast so it feels like a real gun shout-out */
      const playGunshot = () => {
        if (!soundOnRef.current || prefersReduced) return;
        try {
          audioCtx ??= new AudioContext();
          const ctx = audioCtx;
          if (ctx.state === "suspended") void ctx.resume();
          const t = ctx.currentTime;

          // Crack / noise burst
          const crackLen = Math.floor(ctx.sampleRate * 0.09);
          const crackBuf = ctx.createBuffer(1, crackLen, ctx.sampleRate);
          const crackData = crackBuf.getChannelData(0);
          for (let i = 0; i < crackLen; i++) {
            const env = Math.pow(1 - i / crackLen, 4.2);
            crackData[i] = (Math.random() * 2 - 1) * env;
          }
          const crack = ctx.createBufferSource();
          crack.buffer = crackBuf;
          const crackFilter = ctx.createBiquadFilter();
          crackFilter.type = "highpass";
          crackFilter.frequency.value = 1800;
          const crackGain = ctx.createGain();
          crackGain.gain.setValueAtTime(0.55, t);
          crackGain.gain.exponentialRampToValueAtTime(0.01, t + 0.08);
          crack.connect(crackFilter);
          crackFilter.connect(crackGain);
          crackGain.connect(ctx.destination);
          crack.start(t);
          crack.stop(t + 0.09);

          // Body boom
          const bodyLen = Math.floor(ctx.sampleRate * 0.22);
          const bodyBuf = ctx.createBuffer(1, bodyLen, ctx.sampleRate);
          const bodyData = bodyBuf.getChannelData(0);
          for (let i = 0; i < bodyLen; i++) {
            const env = Math.pow(1 - i / bodyLen, 1.6);
            bodyData[i] = (Math.random() * 2 - 1) * env * 0.85;
          }
          const body = ctx.createBufferSource();
          body.buffer = bodyBuf;
          const bodyFilter = ctx.createBiquadFilter();
          bodyFilter.type = "lowpass";
          bodyFilter.frequency.setValueAtTime(900, t);
          bodyFilter.frequency.exponentialRampToValueAtTime(120, t + 0.18);
          const bodyGain = ctx.createGain();
          bodyGain.gain.setValueAtTime(0.7, t);
          bodyGain.gain.exponentialRampToValueAtTime(0.01, t + 0.2);
          body.connect(bodyFilter);
          bodyFilter.connect(bodyGain);
          bodyGain.connect(ctx.destination);
          body.start(t);
          body.stop(t + 0.22);

          // Low thump
          const osc = ctx.createOscillator();
          osc.type = "sine";
          osc.frequency.setValueAtTime(140, t);
          osc.frequency.exponentialRampToValueAtTime(38, t + 0.12);
          const oGain = ctx.createGain();
          oGain.gain.setValueAtTime(0.45, t);
          oGain.gain.exponentialRampToValueAtTime(0.01, t + 0.14);
          osc.connect(oGain);
          oGain.connect(ctx.destination);
          osc.start(t);
          osc.stop(t + 0.15);
        } catch {
          /* autoplay / unsupported */
        }
      };

      const pxToWorldY = (px: number) => {
        const h = Math.max(1, mount.clientHeight);
        return (px / h) * (worldBounds().top - worldBounds().bottom);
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
        const icon = new THREE.Mesh(
          new THREE.CircleGeometry(radius * 0.55, 32),
          new THREE.MeshBasicMaterial({
            map: tex,
            transparent: true,
            opacity: 0.94,
            depthWrite: false,
          }),
        );
        icon.position.z = 0.02;
        const sheen = new THREE.Mesh(
          new THREE.CircleGeometry(1, 16),
          new THREE.MeshBasicMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.4,
            depthWrite: false,
          }),
        );
        sheen.scale.set(radius * 0.18, radius * 0.1, 1);
        sheen.position.set(-radius * 0.18, radius * 0.2, 0.04);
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
        const ceiling = brandClearY();
        const x =
          opts?.worldX ?? bounds.left + (opts?.nx ?? Math.random()) * w;
        const intro = opts?.intro === true;
        let y: number;
        if (intro) {
          // Start above the visible top of the site
          y = bounds.top + 0.08 + Math.random() * 0.35;
        } else if (opts?.fromTop) {
          // Enter just under the gun strip — never park in the top zone
          y = ceiling - 0.12 - Math.random() * 0.2;
        } else {
          y =
            opts?.worldY ??
            bounds.bottom + (1 - (opts?.ny ?? Math.random())) * h * 0.75;
        }
        // Never leave non-intro bubbles sitting over the brand text
        if (!intro && y > ceiling - 0.1) y = ceiling - 0.1 - Math.random() * 0.15;
        const radius = randomRadius();
        const slot = freeSlots.pop()!;
        fills.count = Math.max(fills.count, slot + 1);

        const impulse = opts?.impulse ?? intro;
        const now = performance.now();
        const b: Bubble = {
          x,
          y,
          vx: intro
            ? (Math.random() - 0.5) * 0.006
            : impulse
              ? (Math.random() - 0.5) * 0.01
              : (Math.random() - 0.5) * 0.0015,
          vy: intro
            ? -0.008 - Math.random() * 0.014
            : opts?.fromTop
              ? -0.006 - Math.random() * 0.01
              : impulse
                ? 0.002 + Math.random() * 0.006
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
            (impulse || intro ? Math.random() * 4000 : Math.random() * 8000) +
            (intro ? 2500 : 0),
          scale: intro ? 0.04 : impulse ? 0.2 : 1,
          fade: intro ? 0 : 1,
          slot,
          icon: null,
          entering: intro,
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

      /** Queue replacements so shot bubbles rain back in from the top */
      const queueGunRefill = (destroyed: number) => {
        gunRefillQueued += rollGunRefillCount(destroyed);
      };

      /**
       * Real gun shout-out from the cursor tip:
       * — aims exactly where the gun hotspot points (right → left)
       * — ~10px+ thick shot corridor so nearby bubbles on that line get hit
       * — hitscan destroy + fast tracer so it feels instant like a real shot
       */
      const fireBullet = (muzzleX: number, muzzleY: number) => {
        if (prefersReduced) return;
        const now = performance.now();
        if (now - lastShotAt < SHOT_COOLDOWN_MS) return;
        lastShotAt = now;

        while (bullets.length >= MAX_BULLETS) {
          const old = bullets.shift();
          if (old) disposeBullet(old);
        }

        // Corridor ~10–22px tall so the shot “covers” bubbles on the aim line
        const bandPx = 10 + Math.random() * 12;
        const band = pxToWorldY(bandPx);
        const maxHits = rollPierceCount();

        // Hitscan: bubbles to the LEFT of the muzzle, within the aim band
        const alongLine: Bubble[] = [];
        for (const b of bubbles) {
          if (b.bursting) continue;
          if (b.x > muzzleX + b.radius * 0.15) continue; // only left / under muzzle
          const dy = Math.abs(b.y - muzzleY);
          if (dy <= band + b.radius * b.scale) alongLine.push(b);
        }
        // Nearest to muzzle first (rightmost), matching right→left travel
        alongLine.sort((a, c) => c.x - a.x);
        let hitsLeft = maxHits;
        let destroyed = 0;
        for (const b of alongLine) {
          if (hitsLeft <= 0) break;
          boom(b);
          hitsLeft -= 1;
          destroyed += 1;
        }
        // New bubbles come from the top after a shot (random count near destroyed)
        queueGunRefill(destroyed);

        // Fast tracer streak from the gun tip flying left
        const speed = 0.14;
        const vx = -speed;
        const vy = 0;
        const group = new THREE.Group();
        const core = new THREE.Mesh(
          new THREE.CircleGeometry(1, 12),
          new THREE.MeshBasicMaterial({
            color: 0xfff1a8,
            transparent: true,
            opacity: 1,
            depthWrite: false,
          }),
        );
        core.scale.set(0.045, 0.012, 1);

        const trail = new THREE.Mesh(
          new THREE.PlaneGeometry(1, 1),
          new THREE.MeshBasicMaterial({
            color: 0xffe082,
            transparent: true,
            opacity: 0.75,
            depthWrite: false,
          }),
        );
        // Long tracer behind the tip (to the right while flying left)
        trail.scale.set(0.22, 0.01, 1);
        trail.position.x = 0.12;

        const glow = new THREE.Mesh(
          new THREE.CircleGeometry(1, 16),
          new THREE.MeshBasicMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.85,
            depthWrite: false,
          }),
        );
        glow.scale.set(0.028, 0.028, 1);

        group.add(trail);
        group.add(core);
        group.add(glow);
        group.position.set(muzzleX, muzzleY, 0.4);
        scene.add(group);

        bullets.push({
          group,
          core,
          trail,
          x: muzzleX,
          y: muzzleY,
          vx,
          vy,
          life: 1,
          hitRadius: band,
          remaining: hitsLeft, // leftover pierce for anything the tracer still clips
        });

        playGunshot();
        // Muzzle flash at the cursor tip
        spawnBlastRing(muzzleX, muzzleY, 0.07);
        spawnBlastRing(muzzleX - 0.03, muzzleY, 0.045);
        for (let i = 0; i < 8; i++) {
          spawnDroplet(muzzleX, muzzleY, i % 2 === 0 ? "spark" : "shard");
        }
        // Kick a few sparks left out of the barrel
        for (let i = 0; i < 4; i++) {
          const sparkX = muzzleX - 0.02 - Math.random() * 0.04;
          spawnDroplet(sparkX, muzzleY + (Math.random() - 0.5) * band, "spark");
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
        const n =
          CLICK_SPAWN_MIN +
          Math.floor(Math.random() * (CLICK_SPAWN_MAX - CLICK_SPAWN_MIN + 1));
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
        ? Math.min(24, populationTarget)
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
          if (b && i < 12 && b.radius < 0.08) {
            b.radius = 0.085 + Math.random() * 0.04;
            syncInstance(b, true);
          }
        }
        introSpawned = introTotal;
        introDone = true;
      }

      void Promise.all(
        ICON_SRCS.map((src) => loadTexture(src).catch(() => null)),
      ).then((loaded) => {
        if (disposed) return;
        for (const tex of loaded) {
          if (tex) iconTextures.push(tex);
        }
        if (!iconTextures.length) return;
        // Put EVERY icon inside a bubble (one each)
        const candidates = bubbles
          .filter((b) => !b.icon && !b.bursting)
          .sort((a, c) => c.radius - a.radius);
        for (let i = 0; i < iconTextures.length; i++) {
          let b: Bubble | null | undefined = candidates[i];
          if (!b) {
            b = spawnBubble({
              impulse: true,
              fromTop: true,
              nx: 0.15 + Math.random() * 0.7,
              withIcon: false,
            });
            if (b) b.radius = 0.09 + Math.random() * 0.04;
          }
          if (!b) break;
          if (b.radius < 0.07) b.radius = 0.08;
          attachIcon(b, iconTextures[i]);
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
              if (introSpawned < 12 && b.radius < 0.08) {
                b.radius = 0.085 + Math.random() * 0.04;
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
            // Occasionally pick a new 15–60 target after a blast
            if (Math.random() < 0.35) {
              populationTarget = prefersReduced
                ? Math.min(24, randomPopCount())
                : randomPopCount();
            }
          }
        }

        // After gun shots: staggered natural rain from the top
        if (
          introDone &&
          gunRefillQueued > 0 &&
          freeSlots.length > 0 &&
          now - lastGunRefillAt >= 70
        ) {
          makeRoom(1);
          spawnBubble({
            intro: true,
            nx: 0.08 + Math.random() * 0.84,
            withIcon:
              iconTextures.length > 0 &&
              iconCount < MAX_ICONS &&
              Math.random() < 0.2,
          });
          gunRefillQueued -= 1;
          lastGunRefillAt = now;
        }

        // Soft background refill if still under population target
        const living = aliveCount();
        if (
          introDone &&
          gunRefillQueued <= 0 &&
          living < populationTarget &&
          freeSlots.length > 0
        ) {
          const deficit = populationTarget - living;
          const batch = Math.min(deficit, freeSlots.length, deficit > 12 ? 2 : 1);
          for (let i = 0; i < batch; i++) {
            spawnBubble({
              impulse: true,
              fromTop: true,
              nx: 0.08 + Math.random() * 0.84,
              fallThrough:
                Math.random() < 0.08 &&
                bubbles.filter((b) => b.fallThrough && !b.bursting).length <
                  FALL_THROUGH_MAX,
            });
          }
        }

        for (let i = bullets.length - 1; i >= 0; i--) {
          const bullet = bullets[i];
          bullet.x += bullet.vx;
          bullet.y += bullet.vy;
          bullet.life -= 0.012;
          bullet.group.position.set(bullet.x, bullet.y, 0.35);
          bullet.group.rotation.z = Math.atan2(bullet.vy, bullet.vx);

          const trailMat = bullet.trail.material as THREE.MeshBasicMaterial;
          trailMat.opacity = Math.max(0.15, bullet.life * 0.6);

          // Tracer can still clip leftovers on the horizontal aim line
          if (bullet.remaining > 0) {
            const hits: Bubble[] = [];
            for (const b of bubbles) {
              if (b.bursting) continue;
              if (b.x > bullet.x + 0.02) continue;
              if (Math.abs(b.y - bullet.y) <= bullet.hitRadius + b.radius * b.scale) {
                hits.push(b);
              }
            }
            hits.sort((a, c) => c.x - a.x);
            let tracerKills = 0;
            for (const b of hits) {
              if (bullet.remaining <= 0) break;
              boom(b);
              bullet.remaining -= 1;
              tracerKills += 1;
            }
            if (tracerKills > 0) queueGunRefill(tracerKills);
          }

          const spent = bullet.remaining <= 0;
          const out =
            spent ||
            bullet.y < bounds.bottom - 0.1 ||
            bullet.y > bounds.top + 0.1 ||
            bullet.x < bounds.left - 0.1 ||
            bullet.x > bounds.right + 0.1 ||
            bullet.life <= 0;
          if (out) {
            disposeBullet(bullet);
            bullets.splice(i, 1);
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
            // Elegant grow + fade-in while dropping from the site top
            b.scale = Math.min(1, b.scale + 0.035 + (1 - b.scale) * 0.04);
            b.fade = Math.min(1, b.fade + 0.045);
            b.vx += Math.sin(now * 0.002 + b.born) * 0.00015;
            // Keep falling through the gun strip — never hover up there
            if (b.vy > -0.006) b.vy = -0.006 - Math.random() * 0.004;
            const clearTop = brandClearY() - 0.12;
            if (b.scale >= 0.98 && b.fade >= 0.98 && b.y < clearTop) {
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
          // Keep brand text clearer — no bubble pile-up over the name
          const playCeiling = brandClearY() - 0.14 - r;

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
          } else if (!b.entering && b.y > playCeiling) {
            b.y = playCeiling;
            b.vy = Math.min(b.vy, -0.008);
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

      const onResize = () => resize();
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
