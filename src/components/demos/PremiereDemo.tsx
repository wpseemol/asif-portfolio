"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

const clips = [
  { id: "v1", label: "Intro", color: "#6b6bff", start: 4, width: 22 },
  { id: "v2", label: "B-roll", color: "#9999ff", start: 28, width: 26 },
  { id: "v3", label: "CTA", color: "#b3b3ff", start: 56, width: 20 },
  { id: "a1", label: "Music", color: "#5a8f78", start: 8, width: 70, track: "audio" },
];

export default function PremiereDemo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const playheadRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const tweenRef = useRef<gsap.core.Tween | null>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const duration = 12;

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReduced || !previewRef.current) return;

    const ctx = gsap.context(() => {
      gsap.to("[data-prev-layer]", {
        x: "+=12",
        y: "+=6",
        duration: 3.5,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        stagger: 0.35,
      });
    }, previewRef);

    return () => ctx.revert();
  }, []);

  const stopPlayback = () => {
    tweenRef.current?.kill();
    tweenRef.current = null;
    setPlaying(false);
  };

  const play = () => {
    if (!playheadRef.current) return;
    stopPlayback();
    setPlaying(true);
    const start = time;
    const remaining = Math.max(0.2, duration - start);

    tweenRef.current = gsap.to(
      { t: start },
      {
        t: duration,
        duration: remaining,
        ease: "none",
        onUpdate() {
          const t = (this.targets()[0] as { t: number }).t;
          setTime(t);
          if (playheadRef.current) {
            playheadRef.current.style.left = `${(t / duration) * 100}%`;
          }
        },
        onComplete() {
          setPlaying(false);
          setTime(0);
          if (playheadRef.current) playheadRef.current.style.left = "0%";
        },
      },
    );
  };

  const toggle = () => {
    if (playing) stopPlayback();
    else play();
  };

  const formatTime = (t: number) => {
    const m = Math.floor(t / 60);
    const s = Math.floor(t % 60);
    const f = Math.floor((t % 1) * 24);
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}:${String(f).padStart(2, "0")}`;
  };

  const activeClip =
    time < 3.2 ? "Intro cut" : time < 7.2 ? "B-roll motion" : "CTA end card";

  return (
    <div
      ref={rootRef}
      className="vip-premiere overflow-hidden rounded-sm border border-white/10 bg-[var(--vip-deep)] text-white shadow-[0_0_60px_var(--vip-glow)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-3 md:px-5">
        <div className="flex items-center gap-3">
          <span className="inline-flex size-8 items-center justify-center rounded-sm bg-[#9999ff]/20 font-[family-name:var(--font-display)] text-sm text-[#9999ff]">
            Pr
          </span>
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-[#9999ff]">
              Premiere demo
            </p>
            <p className="text-sm text-white/70">Timeline · playhead · edit animation</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs text-[#9999ff]/90">
            {formatTime(time)}
          </span>
          <button
            type="button"
            onClick={toggle}
            className="bg-[#9999ff] px-4 py-2 text-xs font-medium tracking-wide text-[#00005b]"
          >
            {playing ? "Pause" : "Play edit"}
          </button>
        </div>
      </div>

      <div className="grid gap-0 lg:grid-cols-[1.1fr_0.9fr]">
        <div
          ref={previewRef}
          className="relative min-h-[260px] overflow-hidden bg-[#05051a] p-4 md:min-h-[320px]"
        >
          <div className="absolute inset-4 overflow-hidden rounded-sm border border-white/10 bg-[#0c0c28]">
            <div
              data-prev-layer
              className="absolute -left-6 top-8 h-40 w-56 rounded-sm bg-gradient-to-br from-[#9999ff]/50 to-transparent"
            />
            <div
              data-prev-layer
              className="absolute right-4 top-16 h-32 w-40 rounded-full bg-[#6b6bff]/35 blur-sm"
            />
            <div
              data-prev-layer
              className="absolute bottom-10 left-1/3 h-24 w-64 rounded-sm bg-white/10"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-4">
              <p className="font-[family-name:var(--font-display)] text-xl text-white">
                {activeClip}
              </p>
              <p className="mt-1 text-xs uppercase tracking-[0.2em] text-[#9999ff]/80">
                Program monitor
              </p>
            </div>
            {/* Fake timecode burn-in */}
            <p className="absolute left-3 top-3 font-mono text-[10px] text-white/50">
              SEQ_BRAND_EDIT · {formatTime(time)}
            </p>
          </div>
        </div>

        <div className="border-t border-white/10 bg-black/40 p-4 lg:border-l lg:border-t-0">
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#9999ff]/80">
            Timeline
          </p>
          <div className="relative mt-4 space-y-3">
            <div className="relative h-14 rounded-sm bg-white/5">
              <p className="absolute left-2 top-1 text-[10px] uppercase tracking-wider text-white/40">
                V1
              </p>
              {clips
                .filter((c) => c.track !== "audio")
                .map((clip) => (
                  <div
                    key={clip.id}
                    className="absolute top-5 flex h-7 items-center overflow-hidden rounded-sm px-2 text-[10px] font-medium text-[#00005b]"
                    style={{
                      left: `${clip.start}%`,
                      width: `${clip.width}%`,
                      background: clip.color,
                    }}
                  >
                    {clip.label}
                  </div>
                ))}
            </div>
            <div className="relative h-12 rounded-sm bg-white/5">
              <p className="absolute left-2 top-1 text-[10px] uppercase tracking-wider text-white/40">
                A1
              </p>
              {clips
                .filter((c) => c.track === "audio")
                .map((clip) => (
                  <div
                    key={clip.id}
                    className="absolute top-4 flex h-6 items-center rounded-sm px-2 text-[10px] text-white"
                    style={{
                      left: `${clip.start}%`,
                      width: `${clip.width}%`,
                      background: clip.color,
                    }}
                  >
                    {clip.label}
                  </div>
                ))}
            </div>

            <div
              ref={playheadRef}
              className="pointer-events-none absolute -top-1 bottom-0 z-10 w-px bg-[#ffcc00]"
              style={{ left: `${(time / duration) * 100}%` }}
            >
              <span className="absolute -top-1 left-1/2 size-2 -translate-x-1/2 rotate-45 bg-[#ffcc00]" />
            </div>
          </div>

          <div className="mt-5 flex gap-1">
            {Array.from({ length: 24 }).map((_, i) => (
              <span
                key={i}
                className="h-3 flex-1 rounded-sm bg-white/10"
                style={{ opacity: 0.25 + (i % 4) * 0.15 }}
              />
            ))}
          </div>
          <p className="mt-4 text-xs leading-relaxed text-white/55">
            Demo timeline — press Play to watch the playhead run through intro,
            b-roll, and CTA like a real Premiere edit.
          </p>
        </div>
      </div>
    </div>
  );
}
