"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

type Bubble = {
  group: THREE.Group;
  fill: THREE.Mesh;
  rim: THREE.Mesh;
  icon: THREE.Mesh | null;
  vx: number;
  vy: number;
  radius: number;
  bounce: number;
  bursting: boolean;
  born: number;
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

const COLORS_DARK = [
  0x3d6b58, 0x5a8f78, 0x2a4a3c, 0xc9a86c, 0xd4b87a, 0x8ba4b8, 0x6b8498,
  0xe8e4dc, 0xb8c4a8, 0x4a6f8a, 0x9a7b4f, 0x5c7a6a,
];
const COLORS_LIGHT = [
  0x3d6b58, 0x2f5545, 0xa8843f, 0x5a6470, 0x1a222d, 0x6b8f7a, 0xc9a86c,
  0x4a5a68, 0x8ba4b8, 0x7a5a30, 0x2a3a48, 0x5c7a6a,
];

/** Clear size mix: tiny, small, medium, large. */
function randomRadius() {
  const roll = Math.random();
  if (roll < 0.28) return 0.022 + Math.random() * 0.022; // tiny
  if (roll < 0.55) return 0.045 + Math.random() * 0.03; // small
  if (roll < 0.82) return 0.075 + Math.random() * 0.04; // medium
  return 0.12 + Math.random() * 0.08; // large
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
    const fillAlpha = isDark ? 0.38 : 0.32;
    const rimAlpha = isDark ? 0.28 : 0.22;
    const iconChance = 0.38;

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
    const canvas = renderer.domElement;
    canvas.style.display = "block";
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.touchAction = "none";
    mount.appendChild(canvas);

    const bubbles: Bubble[] = [];
    const shards: Shard[] = [];
    const iconTextures: THREE.Texture[] = [];
    const gravity = prefersReduced ? 0 : 0.00048;
    const damping = 0.991;
    const maxBubbles = 28;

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

    // Small gun cursor; hotspot near muzzle (points left)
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

    const hitTest = (wx: number, wy: number): Bubble | null => {
      let best: Bubble | null = null;
      let bestDist = Infinity;
      for (const b of bubbles) {
        if (b.bursting) continue;
        const dx = wx - b.group.position.x;
        const dy = wy - b.group.position.y;
        const d = Math.hypot(dx, dy);
        if (d <= b.radius * 1.15 && d < bestDist) {
          bestDist = d;
          best = b;
        }
      }
      return best;
    };

    const disposeBubble = (b: Bubble) => {
      scene.remove(b.group);
      b.fill.geometry.dispose();
      (b.fill.material as THREE.Material).dispose();
      b.rim.geometry.dispose();
      (b.rim.material as THREE.Material).dispose();
      if (b.icon) {
        b.icon.geometry.dispose();
        (b.icon.material as THREE.Material).dispose();
      }
    };

    const boom = (b: Bubble) => {
      if (b.bursting) return;
      b.bursting = true;
      const { x, y } = b.group.position;
      const color = (b.fill.material as THREE.MeshBasicMaterial).color.getHex();
      const count = 10 + Math.floor(Math.random() * 8);
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
        const speed = 0.012 + Math.random() * 0.028;
        const r = 0.008 + Math.random() * 0.014;
        const geo = new THREE.CircleGeometry(r, 12);
        const mat = new THREE.MeshBasicMaterial({
          color:
            Math.random() > 0.45
              ? color
              : COLORS[Math.floor(Math.random() * COLORS.length)],
          transparent: true,
          opacity: isDark ? 0.85 : 0.7,
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(x, y, 0.2);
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
      opts?: { impulse?: boolean; withIcon?: boolean },
    ) => {
      const bounds = worldBounds();
      const x = bounds.left + nx * (bounds.right - bounds.left);
      const y = bounds.bottom + (1 - ny) * (bounds.top - bounds.bottom);
      const radius = randomRadius();
      const color = COLORS[Math.floor(Math.random() * COLORS.length)];
      const group = new THREE.Group();
      group.position.set(x, y, 0);

      const fill = new THREE.Mesh(
        new THREE.CircleGeometry(radius, 48),
        new THREE.MeshBasicMaterial({
          color,
          transparent: true,
          opacity: fillAlpha + Math.random() * 0.24,
          depthWrite: false,
        }),
      );
      // Soft glass edge — thin highlight, no heavy ring
      const rim = new THREE.Mesh(
        new THREE.RingGeometry(radius * 0.92, radius * 1.01, 64),
        new THREE.MeshBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: rimAlpha * (0.55 + Math.random() * 0.4),
          depthWrite: false,
          side: THREE.DoubleSide,
        }),
      );
      group.add(fill);
      group.add(rim);

      let icon: THREE.Mesh | null = null;
      const wantIcon =
        opts?.withIcon ?? (iconTextures.length > 0 && Math.random() < iconChance);
      if (wantIcon && iconTextures.length > 0) {
        const tex =
          iconTextures[Math.floor(Math.random() * iconTextures.length)];
        const iconSize = radius * 0.92;
        icon = new THREE.Mesh(
          new THREE.PlaneGeometry(iconSize, iconSize),
          new THREE.MeshBasicMaterial({
            map: tex,
            transparent: true,
            opacity: isDark ? 0.9 : 0.86,
            depthWrite: false,
          }),
        );
        icon.position.z = 0.05;
        group.add(icon);
      }

      scene.add(group);
      const impulse = opts?.impulse ?? false;
      const bubble: Bubble = {
        group,
        fill,
        rim,
        icon,
        vx: impulse
          ? (Math.random() - 0.5) * 0.05
          : (Math.random() - 0.5) * 0.012,
        vy: impulse ? 0.018 + Math.random() * 0.04 : Math.random() * 0.01,
        radius,
        bounce: 0.68 + Math.random() * 0.18,
        bursting: false,
        born: performance.now(),
      };
      bubbles.push(bubble);

      while (bubbles.length > maxBubbles) {
        const old = bubbles.shift();
        if (!old) break;
        if (grabbed === old) grabbed = null;
        disposeBubble(old);
      }
      return bubble;
    };

    const seedAmbient = () => {
      const count = prefersReduced ? 8 : 18;
      for (let i = 0; i < count; i++) {
        // Mostly solid on first paint; icons added sparingly after load
        spawnBubble(0.08 + Math.random() * 0.84, Math.random() * 0.78, {
          withIcon: false,
        });
      }
    };

    // Seed solids first so something always shows; icons attach when ready
    seedAmbient();
    void Promise.all(
      ICON_SRCS.map((src) => loadTexture(src).catch(() => null)),
    ).then((loaded) => {
      if (disposed) return;
      for (const tex of loaded) {
        if (tex) iconTextures.push(tex);
      }
      if (iconTextures.length === 0) return;
      // Only decorate a minority of bubbles with icons
      const targets = bubbles
        .filter((b) => !b.icon && !b.bursting)
        .sort(() => Math.random() - 0.5);
      const maxIcons = Math.max(3, Math.floor(targets.length * iconChance));
      for (let i = 0; i < Math.min(maxIcons, targets.length); i++) {
        const b = targets[i];
        const tex =
          iconTextures[Math.floor(Math.random() * iconTextures.length)];
        const iconSize = b.radius * 0.92;
        const icon = new THREE.Mesh(
          new THREE.PlaneGeometry(iconSize, iconSize),
          new THREE.MeshBasicMaterial({
            map: tex,
            transparent: true,
            opacity: isDark ? 0.9 : 0.86,
            depthWrite: false,
          }),
        );
        icon.position.z = 0.05;
        b.group.add(icon);
        b.icon = icon;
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
      for (const b of bubbles) {
        if (b.bursting) continue;
        const dx = b.group.position.x - x;
        const dy = b.group.position.y - y;
        const d = Math.hypot(dx, dy) || 0.001;
        if (d < 0.45) {
          const force = (0.45 - d) * 0.035;
          b.vx += (dx / d) * force;
          b.vy += (dy / d) * force;
        }
      }
      if (
        !prefersReduced &&
        bubbles.length < maxBubbles &&
        Math.random() < 0.55
      ) {
        const rect = mount.getBoundingClientRect();
        spawnBubble(
          (e.clientX - rect.left) / rect.width,
          (e.clientY - rect.top) / rect.height,
          {
            impulse: true,
            withIcon: iconTextures.length > 0 && Math.random() < iconChance,
          },
        );
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const { x, y } = clientToWorld(e.clientX, e.clientY);
      if (grabbed && grabPointerId === e.pointerId) {
        const now = performance.now();
        const dt = Math.max(8, now - lastPt);
        throwVx = ((x - lastPx) / dt) * 16;
        throwVy = ((y - lastPy) / dt) * 16;
        grabbed.group.position.x = x;
        grabbed.group.position.y = y;
        grabbed.vx = 0;
        grabbed.vy = 0;
        lastPx = x;
        lastPy = y;
        lastPt = now;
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
        const max = 0.085;
        if (speed > max) {
          const s = max / speed;
          throwVx *= s;
          throwVy *= s;
        }
        grabbed.vx = throwVx;
        grabbed.vy = throwVy;
        if (Math.abs(grabbed.vy) < 0.004) grabbed.vy += 0.006;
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

    const animate = () => {
      if (disposed) return;
      raf = requestAnimationFrame(animate);
      frame += 1;
      const bounds = worldBounds();

      // Auto-generate bubbles from the top over time
      if (
        !prefersReduced &&
        frame % 90 === 0 &&
        bubbles.length < maxBubbles &&
        Math.random() < 0.7
      ) {
        spawnBubble(0.1 + Math.random() * 0.8, 0.02 + Math.random() * 0.08, {
          impulse: true,
          withIcon:
            iconTextures.length > 0 && Math.random() < iconChance,
        });
      }

      for (let i = shards.length - 1; i >= 0; i--) {
        const s = shards[i];
        s.life -= 0.028;
        s.vy -= gravity * 1.4;
        s.mesh.position.x += s.vx;
        s.mesh.position.y += s.vy;
        const mat = s.mesh.material as THREE.MeshBasicMaterial;
        mat.opacity = Math.max(0, s.life) * (isDark ? 0.85 : 0.7);
        s.mesh.scale.setScalar(0.6 + s.life * 0.6);
        if (s.life <= 0) {
          scene.remove(s.mesh);
          s.mesh.geometry.dispose();
          mat.dispose();
          shards.splice(i, 1);
        }
      }

      for (let i = bubbles.length - 1; i >= 0; i--) {
        const b = bubbles[i];
        if (b.bursting) {
          const fillMat = b.fill.material as THREE.MeshBasicMaterial;
          const rimMat = b.rim.material as THREE.MeshBasicMaterial;
          fillMat.opacity *= 0.82;
          rimMat.opacity *= 0.78;
          b.group.scale.multiplyScalar(1.045);
          if (b.icon) {
            (b.icon.material as THREE.MeshBasicMaterial).opacity *= 0.75;
          }
          if (fillMat.opacity < 0.04) {
            if (grabbed === b) grabbed = null;
            disposeBubble(b);
            bubbles.splice(i, 1);
          }
          continue;
        }

        if (grabbed === b) {
          b.group.scale.setScalar(1 + Math.sin(frame * 0.08) * 0.03);
          continue;
        }

        b.vy -= gravity;
        b.vx *= damping;
        b.vy *= damping;
        b.group.position.x += b.vx;
        b.group.position.y += b.vy;

        const { x, y } = b.group.position;
        const r = b.radius;

        if (y - r < bounds.bottom) {
          b.group.position.y = bounds.bottom + r;
          b.vy = Math.abs(b.vy) * b.bounce;
          if (Math.abs(b.vy) < 0.0018) b.vy = 0;
          b.vx += (Math.random() - 0.5) * 0.003;
        }
        if (y + r > bounds.top) {
          b.group.position.y = bounds.top - r;
          b.vy = -Math.abs(b.vy) * b.bounce;
        }
        if (x - r < bounds.left) {
          b.group.position.x = bounds.left + r;
          b.vx = Math.abs(b.vx) * b.bounce;
        }
        if (x + r > bounds.right) {
          b.group.position.x = bounds.right - r;
          b.vx = -Math.abs(b.vx) * b.bounce;
        }

        b.group.scale.setScalar(1 + Math.sin(frame * 0.028 + x * 6) * 0.035);

        if (
          !prefersReduced &&
          performance.now() - b.born > 8000 &&
          Math.random() < 0.00035
        ) {
          boom(b);
        }
      }

      for (let i = 0; i < bubbles.length; i++) {
        for (let j = i + 1; j < bubbles.length; j++) {
          const a = bubbles[i];
          const b = bubbles[j];
          if (a.bursting || b.bursting) continue;
          if (grabbed === a || grabbed === b) continue;
          const dx = b.group.position.x - a.group.position.x;
          const dy = b.group.position.y - a.group.position.y;
          const dist = Math.hypot(dx, dy);
          const minDist = a.radius + b.radius;
          if (dist > 0 && dist < minDist) {
            const nx = dx / dist;
            const ny = dy / dist;
            const overlap = (minDist - dist) * 0.5;
            a.group.position.x -= nx * overlap;
            a.group.position.y -= ny * overlap;
            b.group.position.x += nx * overlap;
            b.group.position.y += ny * overlap;
            const impact = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
            if (impact < 0) {
              const k = 0.88;
              a.vx += impact * nx * k;
              a.vy += impact * ny * k;
              b.vx -= impact * nx * k;
              b.vy -= impact * ny * k;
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
      for (const b of bubbles) disposeBubble(b);
      for (const s of shards) {
        scene.remove(s.mesh);
        s.mesh.geometry.dispose();
        const mat = s.mesh.material;
        if (!Array.isArray(mat)) mat.dispose();
      }
      for (const tex of iconTextures) tex.dispose();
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
