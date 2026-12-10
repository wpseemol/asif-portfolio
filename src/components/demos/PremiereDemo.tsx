"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import MagneticButton from "@/components/MagneticButton";
import DemoEditorSwitch, {
  type DemoTab,
} from "@/components/demos/DemoEditorSwitch";
import {
  DemoServiceAside,
  DemoServiceBottom,
} from "@/components/demos/DemoServiceDock";
import DemoToolRail, {
  premiereToolGroups,
} from "@/components/demos/DemoToolRail";
import UndoRedoButtons from "@/components/demos/UndoRedoButtons";
import { useEditorHistory } from "@/hooks/useEditorHistory";
import { downloadDataUrl, stockVideo } from "@/lib/demo-assets";

const clips = [
  { id: "v1", label: "Hook", color: "#6b6bff", start: 2, width: 20 },
  { id: "v2", label: "Story", color: "#a5b4fc", start: 24, width: 30 },
  { id: "v3", label: "CTA", color: "#b3b3ff", start: 56, width: 22 },
  { id: "a1", label: "Music bed", color: "#5a8f78", start: 6, width: 74, track: "audio" },
];

type Props = {
  switcher?: { tab: DemoTab; onChange: (id: DemoTab) => void };
};

export default function PremiereDemo({ switcher }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const playheadRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(12);
  const {
    state: edit,
    commit,
    undo,
    redo,
    canUndo,
    canRedo,
  } = useEditorHistory<{
    filter: "none" | "cool" | "warm" | "mono";
    tool: string;
  }>({
    key: "premiere-v1",
    initial: { filter: "cool", tool: "select" },
  });
  const filter = edit.filter;
  const tool = edit.tool;
  const setFilter = (f: typeof filter) => commit({ ...edit, filter: f });
  const setTool = (t: string) => commit({ ...edit, tool: t });

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const onMeta = () => setDuration(video.duration || 12);
    const onTime = () => {
      setTime(video.currentTime);
      if (playheadRef.current && video.duration) {
        playheadRef.current.style.left = `${(video.currentTime / video.duration) * 100}%`;
      }
    };
    const onEnd = () => setPlaying(false);
    video.addEventListener("loadedmetadata", onMeta);
    video.addEventListener("timeupdate", onTime);
    video.addEventListener("ended", onEnd);
    return () => {
      video.removeEventListener("loadedmetadata", onMeta);
      video.removeEventListener("timeupdate", onTime);
      video.removeEventListener("ended", onEnd);
    };
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.style.filter =
      filter === "cool"
        ? "saturate(1.1) hue-rotate(12deg) contrast(1.05)"
        : filter === "warm"
          ? "sepia(0.25) saturate(1.2) contrast(1.05)"
          : filter === "mono"
            ? "grayscale(1) contrast(1.15)"
            : "none";
  }, [filter]);

  useEffect(() => {
    if (!trackRef.current) return;
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReduced) return;
    const ctx = gsap.context(() => {
      gsap.from("[data-clip]", {
        scaleX: 0.4,
        opacity: 0,
        transformOrigin: "left center",
        duration: 0.7,
        stagger: 0.08,
        ease: "power3.out",
      });
    }, trackRef);
    return () => ctx.revert();
  }, []);

  const toggle = async () => {
    const video = videoRef.current;
    if (!video) return;
    if (playing) {
      video.pause();
      setPlaying(false);
      return;
    }
    try {
      await video.play();
      setPlaying(true);
    } catch {
      setPlaying(false);
    }
  };

  const scrub = (e: React.PointerEvent<HTMLDivElement>) => {
    const video = videoRef.current;
    const rail = e.currentTarget;
    if (!video || !video.duration) return;
    const rect = rail.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    video.currentTime = ratio * video.duration;
    setTime(video.currentTime);
    if (playheadRef.current) {
      playheadRef.current.style.left = `${ratio * 100}%`;
    }
  };

  const downloadFrame = () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.filter =
      filter === "cool"
        ? "saturate(1.1) hue-rotate(12deg) contrast(1.05)"
        : filter === "warm"
          ? "sepia(0.25) saturate(1.2) contrast(1.05)"
          : filter === "mono"
            ? "grayscale(1) contrast(1.15)"
            : "none";
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    downloadDataUrl(canvas.toDataURL("image/jpeg", 0.92), "asif-premiere-frame.jpg");
  };

  const formatTime = (t: number) => {
    const m = Math.floor(t / 60);
    const s = Math.floor(t % 60);
    const f = Math.floor((t % 1) * 24);
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}:${String(f).padStart(2, "0")}`;
  };

  return (
    <div className="vip-premiere overflow-hidden rounded-sm border border-white/10 bg-[var(--vip-deep)] text-white shadow-[0_0_60px_var(--vip-glow)]">
      <div className="demo-topbar flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-3 py-2.5 md:px-4">
        <div className="flex min-w-0 flex-wrap items-center gap-3">
          <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-sm bg-[#a5b4fc]/20 font-[family-name:var(--font-display)] text-sm text-[#a5b4fc]">
            Pr
          </span>
          <div className="min-w-0">
            <p className="text-xs uppercase tracking-[0.22em] text-[#a5b4fc]">
              Premiere demo
            </p>
            <p className="truncate text-sm text-white/70">
              Timeline · filters · download frame
            </p>
          </div>
          {switcher ? (
            <DemoEditorSwitch
              tab={switcher.tab}
              onChange={switcher.onChange}
              accent="#a5b4fc"
            />
          ) : null}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-mono text-xs text-[#a5b4fc]/90">
            {formatTime(time)} / {formatTime(duration)}
          </span>
          <UndoRedoButtons
            accent="#a5b4fc"
            canUndo={canUndo}
            canRedo={canRedo}
            onUndo={() => undo()}
            onRedo={() => redo()}
          />
          <MagneticButton
            onClick={toggle}
            variant="fill"
            className="px-4 py-2 text-xs font-medium tracking-wide"
            strength={16}
          >
            {playing ? "Pause" : "Play edit"}
          </MagneticButton>
          <MagneticButton
            onClick={downloadFrame}
            variant="stroke"
            className="px-3 py-2 text-xs tracking-wide"
            strength={14}
          >
            Download frame
          </MagneticButton>
        </div>
      </div>

      <div className="demo-subbar flex items-center justify-between gap-3 border-b border-white/10 px-3 md:px-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#a5b4fc]/80">
            Timeline clip
          </p>
          <p className="mt-1.5 text-[10px] uppercase tracking-[0.16em] text-white/45">
            {stockVideo.credit} · tool: {tool} · filter: {filter}
          </p>
        </div>
        <p className="hidden text-[10px] uppercase tracking-[0.16em] text-white/35 sm:block">
          Preview monitor
        </p>
      </div>

      <div className="demo-main flex min-h-0 flex-1 flex-col xl:flex-row">
        <div className="flex min-h-0 min-w-0 flex-1">
          <DemoToolRail
            accent="#a5b4fc"
            groups={premiereToolGroups}
            active={tool}
            onSelect={(id) => {
              if (id !== tool) setTool(id);
              if (id === "razor") {
                videoRef.current?.pause();
                setPlaying(false);
              }
            }}
          />
          <div className="grid min-h-0 min-w-0 flex-1 gap-0 lg:grid-cols-[1fr_200px]">
          <div className="demo-canvas-pad relative flex min-h-0 flex-col bg-[#070b1c] p-2 md:p-3">
            <div className="demo-viewport relative flex items-center justify-center overflow-hidden border border-white/10 bg-black">
              <video
                ref={videoRef}
                src={stockVideo.src}
                poster={stockVideo.poster}
                playsInline
                preload="metadata"
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          <div className="border-t border-white/10 bg-black/40 p-4 lg:border-l lg:border-t-0">
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#a5b4fc]/80">
              Color look
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {(["none", "cool", "warm", "mono"] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFilter(f)}
                  className={`px-3 py-1.5 text-xs capitalize ${
                    filter === f
                      ? "bg-[#a5b4fc] text-[#0b1028]"
                      : "border border-white/15 text-white/75"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>

            <p className="mt-5 text-[11px] uppercase tracking-[0.2em] text-[#a5b4fc]/80">
              Timeline
            </p>
            <div
              ref={trackRef}
              className={`relative mt-4 space-y-3 ${
                tool === "pan" ? "cursor-grab" : "cursor-ew-resize"
              }`}
              onPointerDown={scrub}
            >
              <div className="relative h-14 rounded-sm bg-white/5">
                <p className="absolute left-2 top-1 text-[10px] uppercase tracking-wider text-white/40">
                  V1
                </p>
                {clips
                  .filter((c) => c.track !== "audio")
                  .map((clip) => (
                    <div
                      key={clip.id}
                      data-clip
                      className="absolute top-5 flex h-7 items-center overflow-hidden rounded-sm px-2 text-[10px] font-medium text-[#0b1028]"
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
                      data-clip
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
                className="pointer-events-none absolute -top-1 bottom-0 z-10 w-px bg-[#a5b4fc]"
                style={{ left: "0%" }}
              >
                <span className="absolute -top-1 left-1/2 size-2 -translate-x-1/2 rotate-45 bg-[#a5b4fc]" />
              </div>
            </div>
            <p className="mt-4 text-xs leading-relaxed text-white/55">
              Left tools mimic Premiere. Click the timeline to scrub, play the
              clip, try looks, then download a still.
            </p>
          </div>
          </div>
        </div>
        <DemoServiceAside tool="premiere" />
      </div>
      <DemoServiceBottom tool="premiere" />
    </div>
  );
}
