"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

type Ball = {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  radius: number;
  bounce: number;
};

const COLORS_DARK = [0x3d6b58, 0x5a8f78, 0xc9a86c, 0x8ba4b8, 0xe8e4dc];
const COLORS_LIGHT = [0x3d6b58, 0x2f5545, 0xa8843f, 0x5a6470, 0x1a222d];

export default function GravityBackground() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const isDark = document.documentElement.classList.contains("dark");
    const COLORS = isDark ? COLORS_DARK : COLORS_LIGHT;
    const baseOpacity = isDark ? 0.55 : 0.35;

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
    camera.position.z = 5;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    mount.appendChild(renderer.domElement);

    const balls: Ball[] = [];
    const gravity = prefersReduced ? 0 : 0.00055;
    const damping = 0.988;
    const maxBalls = 48;

    const resize = () => {
      const w = mount.clientWidth;
      const h = mount.clientHeight;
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
      const aspect = mount.clientWidth / mount.clientHeight;
      return { left: -aspect, right: aspect, top: 1, bottom: -1 };
    };

    const spawnBall = (nx: number, ny: number, impulse = false) => {
      const bounds = worldBounds();
      const x = bounds.left + nx * (bounds.right - bounds.left);
      const y = bounds.bottom + (1 - ny) * (bounds.top - bounds.bottom);
      const radius = 0.035 + Math.random() * 0.055;
      const geometry = new THREE.CircleGeometry(radius, 32);
      const color = COLORS[Math.floor(Math.random() * COLORS.length)];
      const material = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: baseOpacity + Math.random() * 0.3,
      });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(x, y, 0);
      scene.add(mesh);

      const ball: Ball = {
        mesh,
        vx: impulse ? (Math.random() - 0.5) * 0.04 : (Math.random() - 0.5) * 0.01,
        vy: impulse ? 0.02 + Math.random() * 0.045 : Math.random() * 0.008,
        radius,
        bounce: 0.62 + Math.random() * 0.2,
      };
      balls.push(ball);

      while (balls.length > maxBalls) {
        const old = balls.shift();
        if (!old) break;
        scene.remove(old.mesh);
        old.mesh.geometry.dispose();
        (old.mesh.material as THREE.Material).dispose();
      }
    };

    // Seed ambient orbs
    for (let i = 0; i < 14; i++) {
      spawnBall(Math.random(), Math.random() * 0.7, false);
    }

    const onPointer = (e: PointerEvent) => {
      const rect = mount.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width;
      const ny = (e.clientY - rect.top) / rect.height;
      spawnBall(nx, ny, true);
      // Extra burst for bounce feel
      spawnBall(
        Math.min(1, Math.max(0, nx + (Math.random() - 0.5) * 0.06)),
        Math.min(1, Math.max(0, ny + (Math.random() - 0.5) * 0.06)),
        true,
      );
    };

    mount.addEventListener("pointerdown", onPointer);

    let frame = 0;
    let raf = 0;
    const animate = () => {
      raf = requestAnimationFrame(animate);
      frame += 1;

      const bounds = worldBounds();

      for (const ball of balls) {
        ball.vy -= gravity;
        ball.vx *= damping;
        ball.vy *= damping;
        ball.mesh.position.x += ball.vx;
        ball.mesh.position.y += ball.vy;

        const { x, y } = ball.mesh.position;
        const r = ball.radius;

        if (y - r < bounds.bottom) {
          ball.mesh.position.y = bounds.bottom + r;
          ball.vy = Math.abs(ball.vy) * ball.bounce;
          if (Math.abs(ball.vy) < 0.002) ball.vy = 0;
          // Soft lateral kick on bounce
          ball.vx += (Math.random() - 0.5) * 0.004;
        }
        if (y + r > bounds.top) {
          ball.mesh.position.y = bounds.top - r;
          ball.vy = -Math.abs(ball.vy) * ball.bounce;
        }
        if (x - r < bounds.left) {
          ball.mesh.position.x = bounds.left + r;
          ball.vx = Math.abs(ball.vx) * ball.bounce;
        }
        if (x + r > bounds.right) {
          ball.mesh.position.x = bounds.right - r;
          ball.vx = -Math.abs(ball.vx) * ball.bounce;
        }

        // Subtle pulse
        const pulse = 1 + Math.sin(frame * 0.03 + x * 8) * 0.04;
        ball.mesh.scale.setScalar(pulse);
      }

      // Soft ball-ball collisions (simple pairwise)
      for (let i = 0; i < balls.length; i++) {
        for (let j = i + 1; j < balls.length; j++) {
          const a = balls[i];
          const b = balls[j];
          const dx = b.mesh.position.x - a.mesh.position.x;
          const dy = b.mesh.position.y - a.mesh.position.y;
          const dist = Math.hypot(dx, dy);
          const minDist = a.radius + b.radius;
          if (dist > 0 && dist < minDist) {
            const nx = dx / dist;
            const ny = dy / dist;
            const overlap = (minDist - dist) * 0.5;
            a.mesh.position.x -= nx * overlap;
            a.mesh.position.y -= ny * overlap;
            b.mesh.position.x += nx * overlap;
            b.mesh.position.y += ny * overlap;
            const dvx = b.vx - a.vx;
            const dvy = b.vy - a.vy;
            const impact = dvx * nx + dvy * ny;
            if (impact < 0) {
              const bounce = 0.85;
              a.vx += impact * nx * bounce;
              a.vy += impact * ny * bounce;
              b.vx -= impact * nx * bounce;
              b.vy -= impact * ny * bounce;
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
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      mount.removeEventListener("pointerdown", onPointer);
      for (const ball of balls) {
        scene.remove(ball.mesh);
        ball.mesh.geometry.dispose();
        (ball.mesh.material as THREE.Material).dispose();
      }
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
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
