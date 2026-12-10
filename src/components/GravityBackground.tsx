"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

type Bubble = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  bounce: number;
  color: number;
  fillOpacity: number;
  rimOpacity: number;
  bursting: boolean;
  born: number;
  scale: number;
  /** index into InstancedMesh; -1 if dead slot */
  slot: number;
  icon: THREE.Group | null;
};

type Shard = {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  life: number;
};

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

/** Glass water tints — cool translucent palette */
const COLORS_DARK = [
  0xa8d4e8, 0xc5e2f0, 0x8ec4d4, 0xb8dcc8, 0xd4ebe0, 0xe8e4dc, 0x9eb8c8,
  0xc9a86c, 0x7a9aaa, 0xb0c8b8, 0xd0d8e0, 0x6a8f9a,
];
const COLORS_LIGHT = [
  0x5a8f9a, 0x3d6b78, 0x6b9aaa, 0x4a7a6a, 0x8ba4b8, 0xc9a86c, 0x2f5545,
  0x5a6470, 0x7a9aaa, 0x4a5a68, 0x6b8f7a, 0x3a5a68,
];

const INITIAL_COUNT = 350;
const TARGET_COUNT = 250;
const MAX_COUNT = 350;
const MAX_ICONS = 28;
const MAX_SHARDS = 80;

function randomRadius() {
  const roll = Math.random();
  if (roll < 0.55) return 0.012 + Math.random() * 0.018; // tiny glass bead
  if (roll < 0.85) return 0.028 + Math.random() * 0.022; // small
  if (roll < 0.96) return 0.048 + Math.random() * 0.028; // medium
  return 0.078 + Math.random() * 0.04; // large (icon candidates)
}

function loadTexture(url: string): Promise<THREE.Texture> {
  return new Promise((resolve, reject) => {
    new THREE.TextureLoader().load(
      url,
      (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 4;
        resolve(tex);
      },
      undefined,
      reject,
    );
  });
}

export default function GravityBackground() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    let disposed = false;
    let raf = 0;
    let removeListeners: (() => void) | null = null;

    try {
      const prefersReduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      const isDark =
        document.documentElement.classList.contains("dark") ||
        document.documentElement.getAttribute("data-theme") === "dark" ||
        (!document.documentElement.classList.contains("light") &&
          document.documentElement.getAttribute("data-theme") !== "light");
      const COLORS = isDark ? COLORS_DARK : COLORS_LIGHT;
      const fillBase = isDark ? 0.14 : 0.12;
      const rimBase = isDark ? 0.42 : 0.36;
      const iconChance = 0.08;

      const scene = new THREE.Scene();
      const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
      camera.position.z = 5;

      const renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
      renderer.setClearColor(0x000000, 0);
      const canvas = renderer.domElement;
      canvas.style.display = "block";
      canvas.style.width = "100%";
      canvas.style.height = "100%";
      canvas.style.touchAction = "none";
      mount.appendChild(canvas);

      // Shared unit geometries — scale per instance
      const fillGeo = new THREE.CircleGeometry(1, 28);
      const rimGeo = new THREE.RingGeometry(0.86, 1.04, 28);
      const shineGeo = new THREE.CircleGeometry(1, 16);

      const fillMat = new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: isDark ? 0.22 : 0.18,
        depthWrite: false,
        color: 0xffffff,
      });
      const rimMat = new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: isDark ? 0.38 : 0.3,
        depthWrite: false,
        color: 0xffffff,
        side: THREE.DoubleSide,
      });

      const fills = new THREE.InstancedMesh(fillGeo, fillMat, MAX_COUNT);
      const rims = new THREE.InstancedMesh(rimGeo, rimMat, MAX_COUNT);
      fills.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      rims.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      // Enable per-instance tint
      for (let i = 0; i < MAX_COUNT; i++) {
        fills.setColorAt(i, new THREE.Color(0xffffff));
        rims.setColorAt(i, new THREE.Color(0xffffff));
      }
      fills.count = 0;
      rims.count = 0;
      scene.add(fills);
      scene.add(rims);

      const fillColor = new THREE.Color();
      const rimColor = new THREE.Color(0xffffff);
      const dummy = new THREE.Object3D();
      const freeSlots: number[] = [];
      for (let i = MAX_COUNT - 1; i >= 0; i--) freeSlots.push(i);

      const bubbles: Bubble[] = [];
      const shards: Shard[] = [];
      const iconTextures: THREE.Texture[] = [];
      const gravity = prefersReduced ? 0 : 0.00042;
      const damping = 0.993;

      let grabbed: Bubble | null = null;
      let grabPointerId: number | null = null;
      let lastPx = 0;
      let lastPy = 0;
      let lastPt = 0;
      let throwVx = 0;
      let throwVy = 0;
      let lastTapAt = 0;
      let lastTapBubble: Bubble | null = null;
      let hoverBubble: Bubble | null = null;
      let frame = 0;
      let iconCount = 0;

      const CURSOR_GUN = "url(/cursors/gun-32.png?v=black) 1 14, pointer";
      const CURSOR_IDLE = "crosshair";

      const setCursor = (c: string) => {
        mount.style.cursor = c;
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
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        fills.setMatrixAt(b.slot, dummy.matrix);
        dummy.scale.set(s * 1.04, s * 1.04, 1);
        dummy.updateMatrix();
        rims.setMatrixAt(b.slot, dummy.matrix);

        if (markColor) {
          fillColor.setHex(b.color);
          // Burst fade via brightness
          if (b.bursting) fillColor.multiplyScalar(Math.max(0.05, b.fillOpacity * 3));
          fills.setColorAt(b.slot, fillColor);
          rimColor.setRGB(1, 1, 1);
          if (b.bursting) rimColor.multiplyScalar(Math.max(0.05, b.rimOpacity));
          rims.setColorAt(b.slot, rimColor);
          if (fills.instanceColor) fills.instanceColor.needsUpdate = true;
          if (rims.instanceColor) rims.instanceColor.needsUpdate = true;
        }

        fills.instanceMatrix.needsUpdate = true;
        rims.instanceMatrix.needsUpdate = true;

        if (b.icon) {
          b.icon.position.set(b.x, b.y, 0.1);
          b.icon.scale.setScalar(b.scale);
        }
      };

      const hideInstance = (slot: number) => {
        dummy.position.set(0, 0, -10);
        dummy.scale.set(0, 0, 0);
        dummy.updateMatrix();
        fills.setMatrixAt(slot, dummy.matrix);
        rims.setMatrixAt(slot, dummy.matrix);
        fills.instanceMatrix.needsUpdate = true;
        rims.instanceMatrix.needsUpdate = true;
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
        const shell = new THREE.Mesh(
          new THREE.CircleGeometry(radius * 1.05, 32),
          new THREE.MeshBasicMaterial({
            color: isDark ? 0xc8e4f0 : 0x6a9aaa,
            transparent: true,
            opacity: isDark ? 0.22 : 0.18,
            depthWrite: false,
          }),
        );
        const icon = new THREE.Mesh(
          new THREE.CircleGeometry(radius * 0.72, 32),
          new THREE.MeshBasicMaterial({
            map: tex,
            transparent: true,
            opacity: 0.95,
            depthWrite: false,
          }),
        );
        icon.position.z = 0.02;
        // Specular glass highlight (top-left)
        const shine = new THREE.Mesh(
          shineGeo,
          new THREE.MeshBasicMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: isDark ? 0.45 : 0.35,
            depthWrite: false,
          }),
        );
        shine.scale.set(radius * 0.28, radius * 0.16, 1);
        shine.position.set(-radius * 0.28, radius * 0.32, 0.04);
        // Soft rim ring
        const glassRim = new THREE.Mesh(
          new THREE.RingGeometry(radius * 0.9, radius * 1.08, 32),
          new THREE.MeshBasicMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: isDark ? 0.5 : 0.4,
            depthWrite: false,
            side: THREE.DoubleSide,
          }),
        );
        glassRim.position.z = 0.01;
        group.add(shell);
        group.add(glassRim);
        group.add(icon);
        group.add(shine);
        return group;
      };

      const boom = (b: Bubble) => {
        if (b.bursting) return;
        b.bursting = true;
        const budget = Math.max(0, MAX_SHARDS - shards.length);
        const count = Math.min(budget, 4 + Math.floor(Math.random() * 5));
        for (let i = 0; i < count; i++) {
          const ang = (Math.PI * 2 * i) / Math.max(1, count) + Math.random() * 0.5;
          const speed = 0.01 + Math.random() * 0.022;
          const r = 0.004 + Math.random() * 0.01;
          const mesh = new THREE.Mesh(
            new THREE.CircleGeometry(r, 8),
            new THREE.MeshBasicMaterial({
              color: Math.random() > 0.4 ? b.color : 0xffffff,
              transparent: true,
              opacity: isDark ? 0.7 : 0.55,
            }),
          );
          mesh.position.set(b.x, b.y, 0.2);
          scene.add(mesh);
          shards.push({
            mesh,
            vx: Math.cos(ang) * speed,
            vy: Math.sin(ang) * speed,
            life: 1,
          });
        }
      };

      const spawnBubble = (
        nx: number,
        ny: number,
        opts?: { impulse?: boolean; withIcon?: boolean; fromTop?: boolean },
      ) => {
        if (freeSlots.length === 0) return null;
        const bounds = worldBounds();
        const x = bounds.left + nx * (bounds.right - bounds.left);
        const y = opts?.fromTop
          ? bounds.top + 0.02 + Math.random() * 0.08
          : bounds.bottom + (1 - ny) * (bounds.top - bounds.bottom);
        const radius = randomRadius();
        const color = COLORS[Math.floor(Math.random() * COLORS.length)];
        const slot = freeSlots.pop()!;
        fills.count = Math.max(fills.count, slot + 1);
        rims.count = Math.max(rims.count, slot + 1);

        const impulse = opts?.impulse ?? false;
        const b: Bubble = {
          x,
          y,
          vx: impulse
            ? (Math.random() - 0.5) * 0.03
            : (Math.random() - 0.5) * 0.008,
          vy: impulse
            ? -0.004 - Math.random() * 0.012
            : (Math.random() - 0.5) * 0.006,
          radius,
          bounce: 0.55 + Math.random() * 0.25,
          color,
          fillOpacity: fillBase + Math.random() * 0.16,
          rimOpacity: rimBase * (0.6 + Math.random() * 0.5),
          bursting: false,
          born: performance.now(),
          scale: 1,
          slot,
          icon: null,
        };

        const wantIcon =
          opts?.withIcon ??
          (iconTextures.length > 0 &&
            iconCount < MAX_ICONS &&
            radius > 0.055 &&
            Math.random() < iconChance);
        if (wantIcon && iconTextures.length > 0 && iconCount < MAX_ICONS) {
          const tex =
            iconTextures[Math.floor(Math.random() * iconTextures.length)];
          b.icon = makeGlassIcon(radius, tex);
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

      const hitTest = (wx: number, wy: number): Bubble | null => {
        let best: Bubble | null = null;
        let bestDist = Infinity;
        // Prefer larger bubbles for easier grab in a dense field
        for (const b of bubbles) {
          if (b.bursting) continue;
          const dx = wx - b.x;
          const dy = wy - b.y;
          const d = Math.hypot(dx, dy);
          const hitR = b.radius * b.scale * (b.radius > 0.05 ? 1.25 : 1.05);
          if (d <= hitR && d < bestDist) {
            bestDist = d;
            best = b;
          }
        }
        return best;
      };

      const seedCount = prefersReduced ? 80 : INITIAL_COUNT;
      for (let i = 0; i < seedCount; i++) {
        spawnBubble(Math.random(), Math.random() * 0.92, { withIcon: false });
      }

      void Promise.all(
        ICON_SRCS.map((src) => loadTexture(src).catch(() => null)),
      ).then((loaded) => {
        if (disposed) return;
        for (const tex of loaded) {
          if (tex) iconTextures.push(tex);
        }
        if (iconTextures.length === 0) return;
        const candidates = bubbles
          .filter((b) => !b.bursting && !b.icon && b.radius > 0.055)
          .sort(() => Math.random() - 0.5);
        const n = Math.min(MAX_ICONS, Math.floor(candidates.length * 0.12));
        for (let i = 0; i < n; i++) {
          const b = candidates[i];
          const tex =
            iconTextures[Math.floor(Math.random() * iconTextures.length)];
          b.icon = makeGlassIcon(b.radius, tex);
          scene.add(b.icon);
          iconCount += 1;
          syncInstance(b, true);
        }
      });

      const onPointerDown = (e: PointerEvent) => {
        if (e.button !== 0) return;
        const { x, y } = clientToWorld(e.clientX, e.clientY);
        const hit = hitTest(x, y);
        const now = performance.now();

        if (hit) {
          if (lastTapBubble === hit && now - lastTapAt < 380) {
            boom(hit);
            lastTapBubble = null;
            lastTapAt = 0;
            setCursor(CURSOR_IDLE);
            return;
          }
          lastTapBubble = hit;
          lastTapAt = now;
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
            mount.setPointerCapture(e.pointerId);
          } catch {
            /* ignore */
          }
          setCursor(CURSOR_GUN);
          e.preventDefault();
          return;
        }

        lastTapBubble = null;
        // Soft push nearby bubbles
        for (const b of bubbles) {
          if (b.bursting) continue;
          const dx = b.x - x;
          const dy = b.y - y;
          const d = Math.hypot(dx, dy) || 0.001;
          if (d < 0.35) {
            const force = (0.35 - d) * 0.028;
            b.vx += (dx / d) * force;
            b.vy += (dy / d) * force;
          }
        }
      };

      const onPointerMove = (e: PointerEvent) => {
        const { x, y } = clientToWorld(e.clientX, e.clientY);
        if (grabbed && grabPointerId === e.pointerId) {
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
          return;
        }
        const hit = hitTest(x, y);
        if (hit !== hoverBubble) {
          hoverBubble = hit;
          setCursor(hit ? CURSOR_GUN : CURSOR_IDLE);
        }
      };

      const onPointerUp = (e: PointerEvent) => {
        if (grabPointerId !== e.pointerId) return;
        if (grabbed) {
          const speed = Math.hypot(throwVx, throwVy);
          const max = 0.08;
          if (speed > max) {
            const s = max / speed;
            throwVx *= s;
            throwVy *= s;
          }
          grabbed.vx = throwVx;
          grabbed.vy = throwVy;
          if (Math.abs(grabbed.vy) < 0.003) grabbed.vy += 0.005;
          grabbed = null;
        }
        grabPointerId = null;
        try {
          mount.releasePointerCapture(e.pointerId);
        } catch {
          /* ignore */
        }
        const { x, y } = clientToWorld(e.clientX, e.clientY);
        setCursor(hitTest(x, y) ? CURSOR_GUN : CURSOR_IDLE);
      };

      mount.addEventListener("pointerdown", onPointerDown);
      mount.addEventListener("pointermove", onPointerMove);
      mount.addEventListener("pointerup", onPointerUp);
      mount.addEventListener("pointercancel", onPointerUp);
      removeListeners = () => {
        mount.removeEventListener("pointerdown", onPointerDown);
        mount.removeEventListener("pointermove", onPointerMove);
        mount.removeEventListener("pointerup", onPointerUp);
        mount.removeEventListener("pointercancel", onPointerUp);
      };

      // Spatial hash cell size for cheap collisions
      const CELL = 0.12;

      const animate = () => {
        if (disposed) return;
        raf = requestAnimationFrame(animate);
        frame += 1;
        const bounds = worldBounds();

        // Keep ~250+ bubbles: refill from top when low
        const living = aliveCount();
        const need = (prefersReduced ? 60 : TARGET_COUNT) - living;
        if (need > 0 && freeSlots.length > 0) {
          const batch = Math.min(need, freeSlots.length, 8);
          for (let i = 0; i < batch; i++) {
            spawnBubble(0.05 + Math.random() * 0.9, 0, {
              impulse: true,
              fromTop: true,
              withIcon:
                iconTextures.length > 0 &&
                iconCount < MAX_ICONS &&
                Math.random() < iconChance,
            });
          }
        }

        for (let i = shards.length - 1; i >= 0; i--) {
          const s = shards[i];
          s.life -= 0.04;
          s.vy -= gravity * 1.2;
          s.mesh.position.x += s.vx;
          s.mesh.position.y += s.vy;
          const mat = s.mesh.material as THREE.MeshBasicMaterial;
          mat.opacity = Math.max(0, s.life) * 0.65;
          if (s.life <= 0) {
            scene.remove(s.mesh);
            s.mesh.geometry.dispose();
            mat.dispose();
            shards.splice(i, 1);
          }
        }

        // Physics
        for (let i = bubbles.length - 1; i >= 0; i--) {
          const b = bubbles[i];
          if (b.bursting) {
            b.scale *= 1.04;
            b.fillOpacity *= 0.82;
            b.rimOpacity *= 0.78;
            if (b.icon) {
              b.icon.traverse((obj) => {
                if (obj instanceof THREE.Mesh) {
                  const mat = obj.material as THREE.MeshBasicMaterial;
                  mat.opacity *= 0.78;
                }
              });
            }
            syncInstance(b, true);
            if (b.fillOpacity < 0.03) removeBubble(i);
            continue;
          }

          if (grabbed === b) {
            b.scale = 1 + Math.sin(frame * 0.08) * 0.04;
            syncInstance(b);
            continue;
          }

          b.vy -= gravity;
          b.vx *= damping;
          b.vy *= damping;
          b.x += b.vx;
          b.y += b.vy;

          const r = b.radius * b.scale;
          if (b.y - r < bounds.bottom) {
            b.y = bounds.bottom + r;
            b.vy = Math.abs(b.vy) * b.bounce;
            if (Math.abs(b.vy) < 0.0012) b.vy = 0;
            b.vx += (Math.random() - 0.5) * 0.002;
          }
          if (b.y + r > bounds.top) {
            b.y = bounds.top - r;
            b.vy = -Math.abs(b.vy) * b.bounce;
          }
          if (b.x - r < bounds.left) {
            b.x = bounds.left + r;
            b.vx = Math.abs(b.vx) * b.bounce;
          }
          if (b.x + r > bounds.right) {
            b.x = bounds.right - r;
            b.vx = -Math.abs(b.vx) * b.bounce;
          }

          b.scale = 1 + Math.sin(frame * 0.02 + b.x * 8) * 0.025;

          // Rare natural pop — sparse so density stays high
          if (
            !prefersReduced &&
            performance.now() - b.born > 12000 &&
            Math.random() < 0.00008
          ) {
            boom(b);
          }

          syncInstance(b);
        }

        // Cheap neighbor collisions every other frame (spatial hash)
        if (frame % 2 === 0) {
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
          const offsets = [
            [0, 0],
            [1, 0],
            [0, 1],
            [1, 1],
            [-1, 1],
          ];
          for (const [key, bucket] of grid) {
            const [cx, cy] = key.split(",").map(Number);
            const neighbors = [...bucket];
            for (const [ox, oy] of offsets) {
              if (ox === 0 && oy === 0) continue;
              const other = grid.get(`${cx + ox},${cy + oy}`);
              if (other) neighbors.push(...other);
            }
            for (let a = 0; a < bucket.length; a++) {
              const i = bucket[a];
              const A = bubbles[i];
              for (let b = a + 1; b < neighbors.length; b++) {
                const j = neighbors[b];
                if (j <= i) continue;
                const B = bubbles[j];
                if (B.bursting || grabbed === B) continue;
                const dx = B.x - A.x;
                const dy = B.y - A.y;
                const dist = Math.hypot(dx, dy);
                const minDist = (A.radius + B.radius) * 0.92;
                if (dist > 0 && dist < minDist) {
                  const nx = dx / dist;
                  const ny = dy / dist;
                  const overlap = (minDist - dist) * 0.4;
                  A.x -= nx * overlap;
                  A.y -= ny * overlap;
                  B.x += nx * overlap;
                  B.y += ny * overlap;
                  const impact = (B.vx - A.vx) * nx + (B.vy - A.vy) * ny;
                  if (impact < 0) {
                    const k = 0.55;
                    A.vx += impact * nx * k;
                    A.vy += impact * ny * k;
                    B.vx -= impact * nx * k;
                    B.vy -= impact * ny * k;
                  }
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
        for (const s of shards) {
          scene.remove(s.mesh);
          s.mesh.geometry.dispose();
          const mat = s.mesh.material;
          if (!Array.isArray(mat)) mat.dispose();
        }
        for (const tex of iconTextures) tex.dispose();
        fillGeo.dispose();
        rimGeo.dispose();
        shineGeo.dispose();
        fillMat.dispose();
        rimMat.dispose();
        fills.dispose();
        rims.dispose();
        renderer.dispose();
        if (canvas.parentNode === mount) mount.removeChild(canvas);
      };
    } catch (err) {
      console.error("GravityBackground init failed", err);
      return;
    }
  }, []);

  return (
    <div
      ref={mountRef}
      aria-hidden
      className="pointer-events-auto absolute inset-0 z-[2] overflow-hidden"
      style={{ cursor: "crosshair" }}
    />
  );
}
