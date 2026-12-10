"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import MagneticButton from "@/components/MagneticButton";
import {
  DemoServiceAside,
  DemoServiceBottom,
} from "@/components/demos/DemoServiceDock";
import DemoToolRail, {
  photoshopTools,
} from "@/components/demos/DemoToolRail";
import { downloadDataUrl, stockPhotos } from "@/lib/demo-assets";
import { photoPalettes } from "@/lib/demo-palettes";
import { removeBackgroundBasic } from "@/lib/bg-remove";

type CropRect = { x: number; y: number; w: number; h: number };

const MIN_ZOOM = 0.25;
const MAX_ZOOM = 8;

export default function PhotoshopDemo() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const sourceRef = useRef<HTMLImageElement | null>(null);
  const spaceRef = useRef(false);
  const zoomRef = useRef(1);
  const panRef = useRef({ x: 0, y: 0 });
  const fitScaleRef = useRef(1);
  const dragRef = useRef<{
    mode: "move" | "draw" | "pan" | null;
    startX: number;
    startY: number;
    origin: CropRect;
    panOrigin: { x: number; y: number };
  }>({
    mode: null,
    startX: 0,
    startY: 0,
    origin: { x: 0, y: 0, w: 0, h: 0 },
    panOrigin: { x: 0, y: 0 },
  });

  const [hasImage, setHasImage] = useState(false);
  const [paletteId, setPaletteId] = useState("cinematic");
  const [crop, setCrop] = useState<CropRect | null>(null);
  const [cropped, setCropped] = useState(false);
  const [brightness, setBrightness] = useState(0);
  const [contrast, setContrast] = useState(0);
  const [activeStock, setActiveStock] = useState<string>("team");
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [spaceHeld, setSpaceHeld] = useState(false);
  const [hint, setHint] = useState(
    "Space+wheel zoom · Space+drag move · Ctrl ± zoom",
  );
  const [bgRemoved, setBgRemoved] = useState(false);
  const [tool, setTool] = useState("crop");

  useEffect(() => {
    zoomRef.current = zoom;
  }, [zoom]);
  useEffect(() => {
    panRef.current = pan;
  }, [pan]);

  const paintBase = useCallback(
    (ctx: CanvasRenderingContext2D, w: number, h: number) => {
      const img = sourceRef.current;
      if (!img) return;
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);

      const imageData = ctx.getImageData(0, 0, w, h);
      const data = imageData.data;
      const palette =
        photoPalettes.find((p) => p.id === paletteId) ?? photoPalettes[0];
      const b = brightness / 100;
      const c = contrast / 100;
      const factor = (259 * (c * 255 + 255)) / (255 * (259 - c * 255));

      for (let i = 0; i < data.length; i += 4) {
        let r = data[i];
        let g = data[i + 1];
        let bl = data[i + 2];
        [r, g, bl] = palette.apply(r, g, bl);
        r = factor * (r - 128) + 128 + b * 255;
        g = factor * (g - 128) + 128 + b * 255;
        bl = factor * (bl - 128) + 128 + b * 255;
        data[i] = Math.max(0, Math.min(255, r));
        data[i + 1] = Math.max(0, Math.min(255, g));
        data[i + 2] = Math.max(0, Math.min(255, bl));
      }
      ctx.putImageData(imageData, 0, 0);
    },
    [paletteId, brightness, contrast],
  );

  const getFitScale = useCallback((img: HTMLImageElement) => {
    const maxW = viewportRef.current?.clientWidth || 640;
    const maxH = Math.max(280, viewportRef.current?.clientHeight || 380);
    return Math.min(maxW / img.naturalWidth, maxH / img.naturalHeight, 1);
  }, []);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    const img = sourceRef.current;
    if (!canvas || !img) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const fit = getFitScale(img);
    fitScaleRef.current = fit;
    const w = Math.max(1, Math.floor(img.naturalWidth * fit));
    const h = Math.max(1, Math.floor(img.naturalHeight * fit));
    canvas.width = w;
    canvas.height = h;
    paintBase(ctx, w, h);

    if (crop && !cropped) {
      ctx.save();
      ctx.fillStyle = "rgba(0, 16, 32, 0.58)";
      ctx.fillRect(0, 0, w, h);
      ctx.clearRect(crop.x, crop.y, crop.w, crop.h);
      ctx.beginPath();
      ctx.rect(crop.x, crop.y, crop.w, crop.h);
      ctx.clip();
      paintBase(ctx, w, h);
      ctx.restore();
      ctx.strokeStyle = "#31a8ff";
      ctx.lineWidth = Math.max(1, 2 / zoomRef.current);
      ctx.strokeRect(crop.x + 1, crop.y + 1, crop.w - 2, crop.h - 2);
      ctx.fillStyle = "#31a8ff";
      const handle = Math.max(4, 8 / zoomRef.current);
      for (const [hx, hy] of [
        [crop.x, crop.y],
        [crop.x + crop.w, crop.y],
        [crop.x, crop.y + crop.h],
        [crop.x + crop.w, crop.y + crop.h],
      ] as const) {
        ctx.fillRect(hx - handle / 2, hy - handle / 2, handle, handle);
      }
    }
  }, [crop, cropped, paintBase, getFitScale]);

  useEffect(() => {
    draw();
  }, [draw]);

  // Non-passive wheel so Space/Ctrl+wheel can prevent page scroll while zooming
  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const onWheelNative = (e: WheelEvent) => {
      if (!sourceRef.current) return;
      const zoomGesture =
        spaceRef.current || e.ctrlKey || e.metaKey || e.altKey;
      if (!zoomGesture) return;
      e.preventDefault();
      const direction = e.deltaY > 0 ? -1 : 1;
      const factor = direction > 0 ? 1.12 : 1 / 1.12;
      const oldZoom = zoomRef.current;
      const z = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, oldZoom * factor));
      if (z === oldZoom) return;
      const rect = viewport.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const ratio = z / oldZoom;
      setZoom(z);
      setPan({
        x: mx - (mx - panRef.current.x) * ratio,
        y: my - (my - panRef.current.y) * ratio,
      });
    };
    viewport.addEventListener("wheel", onWheelNative, { passive: false });
    return () => viewport.removeEventListener("wheel", onWheelNative);
  }, [hasImage]);

  const initCropForImage = (img: HTMLImageElement) => {
    const fit = getFitScale(img);
    fitScaleRef.current = fit;
    const w = Math.floor(img.naturalWidth * fit);
    const h = Math.floor(img.naturalHeight * fit);
    const cw = Math.floor(w * 0.72);
    const ch = Math.floor(h * 0.72);
    setCrop({
      x: Math.floor((w - cw) / 2),
      y: Math.floor((h - ch) / 2),
      w: cw,
      h: ch,
    });
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const loadFromSrc = (src: string, stockId?: string) => {
    const img = new Image();
    const apply = () => {
      sourceRef.current = img;
      setHasImage(true);
      setCropped(false);
      setBgRemoved(false);
      if (stockId) setActiveStock(stockId);
      initCropForImage(img);
      setHint("Space+wheel zoom · Space+drag move · Ctrl ± / buttons");
    };
    img.onload = apply;
    img.onerror = () => setHint("Could not load image — try Upload");
    img.src = src;
    // Cached images may already be complete before onload fires in some browsers
    if (img.complete && img.naturalWidth > 0) apply();
  };

  useEffect(() => {
    loadFromSrc(stockPhotos[0].src, stockPhotos[0].id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      setHint("Please upload an image file");
      return;
    }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      sourceRef.current = img;
      setHasImage(true);
      setCropped(false);
      setBgRemoved(false);
      setActiveStock("");
      initCropForImage(img);
      setHint("Uploaded — Space+wheel zoom · Space+drag move");
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  const zoomAtPoint = useCallback(
    (nextZoom: number, clientX: number, clientY: number) => {
      const viewport = viewportRef.current;
      if (!viewport) return;
      const rect = viewport.getBoundingClientRect();
      const mx = clientX - rect.left;
      const my = clientY - rect.top;
      const oldZoom = zoomRef.current;
      const z = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, nextZoom));
      if (z === oldZoom) return;
      const ratio = z / oldZoom;
      const nextPan = {
        x: mx - (mx - panRef.current.x) * ratio,
        y: my - (my - panRef.current.y) * ratio,
      };
      setZoom(z);
      setPan(nextPan);
    },
    [],
  );

  const zoomByStep = useCallback(
    (direction: 1 | -1) => {
      const viewport = viewportRef.current;
      if (!viewport) return;
      const rect = viewport.getBoundingClientRect();
      const factor = direction > 0 ? 1.2 : 1 / 1.2;
      zoomAtPoint(
        zoomRef.current * factor,
        rect.left + rect.width / 2,
        rect.top + rect.height / 2,
      );
    },
    [zoomAtPoint],
  );

  const fitView = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, []);

  const actualPercent = Math.round(zoom * fitScaleRef.current * 100);

  useEffect(() => {
    const isTyping = (t: EventTarget | null) => {
      const el = t as HTMLElement | null;
      if (!el) return false;
      const tag = el.tagName;
      return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || el.isContentEditable;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (isTyping(e.target)) return;

      if (e.code === "Space" && !e.repeat) {
        e.preventDefault();
        spaceRef.current = true;
        setSpaceHeld(true);
      }

      const mod = e.metaKey || e.ctrlKey;
      if (!mod) return;

      if (e.key === "=" || e.key === "+") {
        e.preventDefault();
        zoomByStep(1);
      } else if (e.key === "-" || e.key === "_") {
        e.preventDefault();
        zoomByStep(-1);
      } else if (e.key === "0") {
        e.preventDefault();
        fitView();
      } else if (e.key === "1") {
        e.preventDefault();
        // 100% of image pixels
        const fit = fitScaleRef.current || 1;
        const viewport = viewportRef.current;
        if (!viewport) return;
        const rect = viewport.getBoundingClientRect();
        zoomAtPoint(1 / fit, rect.left + rect.width / 2, rect.top + rect.height / 2);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        spaceRef.current = false;
        setSpaceHeld(false);
        if (dragRef.current.mode === "pan") dragRef.current.mode = null;
      }
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [fitView, zoomAtPoint, zoomByStep]);

  const pointerPos = (e: { clientX: number; clientY: number }) => {
    const canvas = canvasRef.current;
    const viewport = viewportRef.current;
    if (!canvas || !viewport) return { x: 0, y: 0 };
    const rect = viewport.getBoundingClientRect();
    const x = (e.clientX - rect.left - panRef.current.x) / zoomRef.current;
    const y = (e.clientY - rect.top - panRef.current.y) / zoomRef.current;
    return { x, y };
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!hasImage) return;
    const viewport = viewportRef.current;
    if (!viewport) return;

    if (
      spaceRef.current ||
      e.button === 1 ||
      tool === "hand" ||
      tool === "move"
    ) {
      dragRef.current = {
        mode: "pan",
        startX: e.clientX,
        startY: e.clientY,
        origin: crop ?? { x: 0, y: 0, w: 0, h: 0 },
        panOrigin: { ...panRef.current },
      };
      viewport.setPointerCapture(e.pointerId);
      return;
    }

    if (tool === "zoom") {
      zoomByStep(e.shiftKey ? -1 : 1);
      return;
    }

    if (cropped || !crop || tool !== "crop") return;
    const { x, y } = pointerPos(e);
    const inside =
      x >= crop.x &&
      x <= crop.x + crop.w &&
      y >= crop.y &&
      y <= crop.y + crop.h;
    dragRef.current = {
      mode: inside ? "move" : "draw",
      startX: x,
      startY: y,
      origin: { ...crop },
      panOrigin: { ...panRef.current },
    };
    viewport.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag.mode) return;

    if (drag.mode === "pan") {
      setPan({
        x: drag.panOrigin.x + (e.clientX - drag.startX),
        y: drag.panOrigin.y + (e.clientY - drag.startY),
      });
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const { x, y } = pointerPos(e);
    if (drag.mode === "move") {
      const dx = x - drag.startX;
      const dy = y - drag.startY;
      setCrop({
        ...drag.origin,
        x: Math.max(
          0,
          Math.min(canvas.width - drag.origin.w, drag.origin.x + dx),
        ),
        y: Math.max(
          0,
          Math.min(canvas.height - drag.origin.h, drag.origin.y + dy),
        ),
      });
    } else {
      const x0 = Math.min(drag.startX, x);
      const y0 = Math.min(drag.startY, y);
      const w = Math.abs(x - drag.startX);
      const h = Math.abs(y - drag.startY);
      if (w > 8 && h > 8) {
        setCrop({
          x: Math.max(0, x0),
          y: Math.max(0, y0),
          w: Math.min(canvas.width - Math.max(0, x0), w),
          h: Math.min(canvas.height - Math.max(0, y0), h),
        });
      }
    }
  };

  const onPointerUp = () => {
    dragRef.current.mode = null;
  };

  const applyCrop = () => {
    const canvas = canvasRef.current;
    const img = sourceRef.current;
    if (!canvas || !img || !crop) return;
    const sx = (crop.x / canvas.width) * img.naturalWidth;
    const sy = (crop.y / canvas.height) * img.naturalHeight;
    const sw = (crop.w / canvas.width) * img.naturalWidth;
    const sh = (crop.h / canvas.height) * img.naturalHeight;
    const out = document.createElement("canvas");
    out.width = Math.max(1, Math.floor(sw));
    out.height = Math.max(1, Math.floor(sh));
    const octx = out.getContext("2d");
    if (!octx) return;
    octx.drawImage(img, sx, sy, sw, sh, 0, 0, out.width, out.height);
    const croppedImg = new Image();
    croppedImg.onload = () => {
      sourceRef.current = croppedImg;
      setCrop(null);
      setCropped(true);
      setZoom(1);
      setPan({ x: 0, y: 0 });
      setHint("Cropped — zoom with Space+wheel, then download");
    };
    croppedImg.src = out.toDataURL("image/png");
  };

  const downloadEdit = () => {
    const img = sourceRef.current;
    if (!img) return;
    const out = document.createElement("canvas");
    out.width = img.naturalWidth;
    out.height = img.naturalHeight;
    const ctx = out.getContext("2d");
    if (!ctx) return;
    paintBase(ctx, out.width, out.height);
    downloadDataUrl(
      out.toDataURL(bgRemoved ? "image/png" : "image/jpeg", 0.92),
      bgRemoved ? "asif-photoshop-edit.png" : "asif-photoshop-edit.jpg",
    );
    setHint("Downloaded — this is the kind of edit I ship for brands");
  };

  const removeBg = () => {
    const img = sourceRef.current;
    if (!img) return;
    const cutout = removeBackgroundBasic(img, 52);
    const next = new Image();
    next.onload = () => {
      sourceRef.current = next;
      setBgRemoved(true);
      setCropped(false);
      initCropForImage(next);
      setHint("Basic BG removed — refine with crop/grade, then download PNG");
      draw();
    };
    next.src = cutout.toDataURL("image/png");
  };

  const panMode = spaceHeld || tool === "hand" || tool === "move";
  const cursorClass = panMode
    ? "cursor-grab"
    : tool === "zoom"
      ? "cursor-zoom-in"
      : cropped
        ? "cursor-default"
        : "cursor-crosshair";

  const selectTool = (id: string) => {
    setTool(id);
    if (id === "zoom") setHint("Zoom tool · click + / − buttons or Space+wheel");
    else if (id === "hand" || id === "move")
      setHint("Hand / Move · drag to pan the canvas");
    else if (id === "crop")
      setHint("Crop tool · drag on image to set crop");
    else setHint(`${id} selected · demo preview tool`);
  };

  return (
    <div className="vip-photoshop overflow-hidden rounded-sm border border-white/10 bg-[var(--vip-deep)] text-white shadow-[0_0_60px_var(--vip-glow)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-3 md:px-5">
        <div className="flex items-center gap-3">
          <span className="inline-flex size-8 items-center justify-center rounded-sm bg-[#31a8ff]/20 font-[family-name:var(--font-display)] text-sm text-[#31a8ff]">
            Ps
          </span>
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-[#31a8ff]">
              Photoshop demo
            </p>
            <p className="text-sm text-white/70">
              Tools · zoom · Space move · crop · download
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <MagneticButton
            onClick={() => fileRef.current?.click()}
            variant="fill"
            className="px-3 py-2 text-xs font-medium tracking-wide"
          >
            Upload
          </MagneticButton>
          <MagneticButton
            onClick={removeBg}
            disabled={!hasImage}
            variant="stroke"
            className="px-3 py-2 text-xs tracking-wide"
          >
            Remove BG
          </MagneticButton>
          <MagneticButton
            onClick={applyCrop}
            disabled={!hasImage || !crop || cropped}
            variant="stroke"
            className="px-3 py-2 text-xs tracking-wide"
          >
            Apply crop
          </MagneticButton>
          <MagneticButton
            onClick={downloadEdit}
            disabled={!hasImage}
            variant="stroke"
            className="px-3 py-2 text-xs tracking-wide"
          >
            Download
          </MagneticButton>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) loadFile(file);
          }}
        />
      </div>

      <div className="border-b border-white/10 px-4 py-3 md:px-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#31a8ff]/80">
              Stock images
            </p>
            <div className="mt-2 flex gap-2 overflow-x-auto pb-1">
              {stockPhotos.map((photo) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => loadFromSrc(photo.src, photo.id)}
                  className={`relative h-14 w-20 shrink-0 overflow-hidden border ${
                    activeStock === photo.id
                      ? "border-[#31a8ff]"
                      : "border-white/15"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photo.src}
                    alt={photo.label}
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute inset-x-0 bottom-0 bg-black/55 py-0.5 text-center text-[9px]">
                    {photo.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-1 rounded-sm border border-white/10 bg-black/30 p-1">
            <button
              type="button"
              aria-label="Zoom out"
              onClick={() => zoomByStep(-1)}
              className="px-2.5 py-1.5 text-sm text-[#31a8ff] hover:bg-[#31a8ff]/15"
            >
              −
            </button>
            <button
              type="button"
              onClick={fitView}
              className="min-w-[4.5rem] px-2 py-1.5 font-mono text-xs text-white/80 hover:bg-white/5"
              title="Fit (Ctrl/Cmd + 0)"
            >
              {actualPercent}%
            </button>
            <button
              type="button"
              aria-label="Zoom in"
              onClick={() => zoomByStep(1)}
              className="px-2.5 py-1.5 text-sm text-[#31a8ff] hover:bg-[#31a8ff]/15"
            >
              +
            </button>
            <button
              type="button"
              onClick={fitView}
              className="border-l border-white/10 px-2.5 py-1.5 text-[10px] uppercase tracking-wider text-white/55 hover:text-white"
            >
              Fit
            </button>
          </div>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col xl:flex-row">
        <div className="flex min-w-0 flex-1">
          <DemoToolRail
            accent="#31a8ff"
            tools={photoshopTools}
            active={tool}
            onSelect={selectTool}
          />
          <div className="grid min-w-0 flex-1 gap-0 lg:grid-cols-[1fr_200px]">
          <div className="relative bg-[#001018] p-2 md:p-3">
            <div
              ref={viewportRef}
              className={`demo-viewport relative h-[var(--demo-h,340px)] min-h-[260px] overflow-hidden border border-white/10 bg-[#00080e] ${cursorClass} ${panMode ? "active:cursor-grabbing" : ""}`}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
            >
              <div
                className="origin-top-left will-change-transform"
                style={{
                  transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                }}
              >
                <canvas
                  ref={canvasRef}
                  className="block max-w-none touch-none"
                />
              </div>
              {spaceHeld ? (
                <span className="pointer-events-none absolute left-3 top-3 rounded-sm bg-[#31a8ff]/20 px-2 py-1 text-[10px] uppercase tracking-wider text-[#31a8ff]">
                  Move object · Space
                </span>
              ) : null}
            </div>
            <p className="mt-3 text-center text-[11px] uppercase tracking-[0.18em] text-white/45">
              {hint}
            </p>
            <p className="mt-1 text-center text-[10px] text-white/30">
              Space + wheel zoom · Space + drag move · Ctrl/Cmd ± · Ctrl/Cmd + 0
              fit
            </p>
          </div>

          <aside className="space-y-5 border-t border-white/10 bg-black/35 p-4 lg:border-l lg:border-t-0">
            <div>
              <p className="text-[11px] uppercase tracking-[0.22em] text-[#31a8ff]/80">
                Color palettes
              </p>
              <ul className="mt-3 space-y-2">
                {photoPalettes.map((palette) => (
                  <li key={palette.id}>
                    <button
                      type="button"
                      onClick={() => setPaletteId(palette.id)}
                      className={`w-full border px-3 py-2 text-left ${
                        paletteId === palette.id
                          ? "border-[#31a8ff] bg-[#31a8ff]/15"
                          : "border-white/10"
                      }`}
                    >
                      <span className="block text-sm">{palette.name}</span>
                      <span className="mt-1.5 flex gap-1">
                        {palette.swatches.map((c) => (
                          <span
                            key={c}
                            className="size-3.5 rounded-sm border border-white/20"
                            style={{ background: c }}
                          />
                        ))}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <label className="block text-[11px] uppercase tracking-[0.2em] text-[#31a8ff]/80">
              Brightness {brightness}
              <input
                type="range"
                min={-40}
                max={40}
                value={brightness}
                onChange={(e) => setBrightness(Number(e.target.value))}
                className="mt-2 w-full accent-[#31a8ff]"
              />
            </label>
            <label className="block text-[11px] uppercase tracking-[0.2em] text-[#31a8ff]/80">
              Contrast {contrast}
              <input
                type="range"
                min={-40}
                max={40}
                value={contrast}
                onChange={(e) => setContrast(Number(e.target.value))}
                className="mt-2 w-full accent-[#31a8ff]"
              />
            </label>
          </aside>
          </div>
        </div>
        <DemoServiceAside tool="photoshop" />
      </div>
      <DemoServiceBottom tool="photoshop" />
    </div>
  );
}
