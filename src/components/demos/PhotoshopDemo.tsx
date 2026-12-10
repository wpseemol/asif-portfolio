"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { photoPalettes } from "@/lib/demo-palettes";

type CropRect = { x: number; y: number; w: number; h: number };

export default function PhotoshopDemo() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const sourceRef = useRef<HTMLImageElement | null>(null);
  const dragRef = useRef<{
    mode: "move" | "draw" | null;
    startX: number;
    startY: number;
    origin: CropRect;
  }>({ mode: null, startX: 0, startY: 0, origin: { x: 0, y: 0, w: 0, h: 0 } });

  const [hasImage, setHasImage] = useState(false);
  const [paletteId, setPaletteId] = useState("original");
  const [crop, setCrop] = useState<CropRect | null>(null);
  const [cropped, setCropped] = useState(false);
  const [hint, setHint] = useState("Upload a photo to try crop + color grade");

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    const img = sourceRef.current;
    if (!canvas || !img) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const maxW = canvas.clientWidth || 640;
    const maxH = 420;
    const scale = Math.min(maxW / img.naturalWidth, maxH / img.naturalHeight, 1);
    const w = Math.floor(img.naturalWidth * scale);
    const h = Math.floor(img.naturalHeight * scale);
    canvas.width = w;
    canvas.height = h;

    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);

    const palette = photoPalettes.find((p) => p.id === paletteId) ?? photoPalettes[0];
    if (palette.id !== "original") {
      const imageData = ctx.getImageData(0, 0, w, h);
      const data = imageData.data;
      for (let i = 0; i < data.length; i += 4) {
        const [nr, ng, nb] = palette.apply(data[i], data[i + 1], data[i + 2]);
        data[i] = nr;
        data[i + 1] = ng;
        data[i + 2] = nb;
      }
      ctx.putImageData(imageData, 0, 0);
    }

    if (crop && !cropped) {
      ctx.fillStyle = "rgba(0, 20, 40, 0.55)";
      ctx.fillRect(0, 0, w, h);
      ctx.clearRect(crop.x, crop.y, crop.w, crop.h);
      ctx.drawImage(
        img,
        (crop.x / w) * img.naturalWidth,
        (crop.y / h) * img.naturalHeight,
        (crop.w / w) * img.naturalWidth,
        (crop.h / h) * img.naturalHeight,
        crop.x,
        crop.y,
        crop.w,
        crop.h,
      );
      // Re-apply palette on crop window only is complex; redraw full then mask
      ctx.save();
      ctx.beginPath();
      ctx.rect(crop.x, crop.y, crop.w, crop.h);
      ctx.clip();
      ctx.drawImage(img, 0, 0, w, h);
      if (palette.id !== "original") {
        const imageData = ctx.getImageData(crop.x, crop.y, crop.w, crop.h);
        const data = imageData.data;
        for (let i = 0; i < data.length; i += 4) {
          const [nr, ng, nb] = palette.apply(data[i], data[i + 1], data[i + 2]);
          data[i] = nr;
          data[i + 1] = ng;
          data[i + 2] = nb;
        }
        ctx.putImageData(imageData, crop.x, crop.y);
      }
      ctx.restore();

      ctx.strokeStyle = "#31a8ff";
      ctx.lineWidth = 2;
      ctx.strokeRect(crop.x, crop.y, crop.w, crop.h);
      ctx.fillStyle = "#31a8ff";
      for (const [hx, hy] of [
        [crop.x, crop.y],
        [crop.x + crop.w, crop.y],
        [crop.x, crop.y + crop.h],
        [crop.x + crop.w, crop.y + crop.h],
      ]) {
        ctx.fillRect(hx - 4, hy - 4, 8, 8);
      }
    }
  }, [paletteId, crop, cropped]);

  useEffect(() => {
    draw();
  }, [draw]);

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
      const canvas = canvasRef.current;
      const maxW = canvas?.clientWidth || 640;
      const maxH = 420;
      const scale = Math.min(maxW / img.naturalWidth, maxH / img.naturalHeight, 1);
      const w = Math.floor(img.naturalWidth * scale);
      const h = Math.floor(img.naturalHeight * scale);
      const cw = Math.floor(w * 0.7);
      const ch = Math.floor(h * 0.7);
      setCrop({
        x: Math.floor((w - cw) / 2),
        y: Math.floor((h - ch) / 2),
        w: cw,
        h: ch,
      });
      setHint("Drag to move crop · drag outside to redraw · pick a palette");
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!hasImage || cropped) return;
    const canvas = canvasRef.current;
    if (!canvas || !crop) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((e.clientY - rect.top) / rect.height) * canvas.height;
    const inside =
      x >= crop.x && x <= crop.x + crop.w && y >= crop.y && y <= crop.y + crop.h;
    dragRef.current = {
      mode: inside ? "move" : "draw",
      startX: x,
      startY: y,
      origin: { ...crop },
    };
    canvas.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const drag = dragRef.current;
    if (!drag.mode) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((e.clientY - rect.top) / rect.height) * canvas.height;

    if (drag.mode === "move") {
      const dx = x - drag.startX;
      const dy = y - drag.startY;
      const nx = Math.max(0, Math.min(canvas.width - drag.origin.w, drag.origin.x + dx));
      const ny = Math.max(0, Math.min(canvas.height - drag.origin.h, drag.origin.y + dy));
      setCrop({ ...drag.origin, x: nx, y: ny });
    } else {
      const x0 = Math.min(drag.startX, x);
      const y0 = Math.min(drag.startY, y);
      const w = Math.abs(x - drag.startX);
      const h = Math.abs(y - drag.startY);
      if (w > 8 && h > 8) {
        setCrop({
          x: Math.max(0, x0),
          y: Math.max(0, y0),
          w: Math.min(canvas.width - x0, w),
          h: Math.min(canvas.height - y0, h),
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
      setHint("Cropped — try another color palette");
    };
    croppedImg.src = out.toDataURL("image/png");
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
            <p className="text-sm text-white/70">Crop · 5 color grades · live canvas</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="bg-[#31a8ff] px-3 py-2 text-xs font-medium tracking-wide text-[#001e36]"
          >
            Upload photo
          </button>
          <button
            type="button"
            disabled={!hasImage || !crop || cropped}
            onClick={applyCrop}
            className="border border-[#31a8ff]/40 px-3 py-2 text-xs tracking-wide text-[#31a8ff] disabled:opacity-40"
          >
            Apply crop
          </button>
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

      <div className="grid gap-0 lg:grid-cols-[1fr_220px]">
        <div className="relative min-h-[280px] bg-[#001018] p-3 md:p-4">
          {!hasImage ? (
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="flex h-[280px] w-full flex-col items-center justify-center gap-3 border border-dashed border-[#31a8ff]/35 text-[#31a8ff]/80 transition-colors hover:border-[#31a8ff] hover:bg-[#31a8ff]/5 md:h-[420px]"
            >
              <span className="font-[family-name:var(--font-display)] text-lg">
                Drop your photo here
              </span>
              <span className="text-xs text-white/50">JPG, PNG — stays in your browser</span>
            </button>
          ) : (
            <canvas
              ref={canvasRef}
              className="mx-auto max-h-[420px] w-full cursor-crosshair touch-none"
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
            />
          )}
          <p className="mt-3 text-center text-[11px] uppercase tracking-[0.18em] text-white/45">
            {hint}
          </p>
        </div>

        <aside className="border-t border-white/10 bg-black/35 p-4 lg:border-l lg:border-t-0">
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#31a8ff]/80">
            Color palettes
          </p>
          <ul className="mt-4 space-y-3">
            {photoPalettes.map((palette) => (
              <li key={palette.id}>
                <button
                  type="button"
                  onClick={() => setPaletteId(palette.id)}
                  className={`w-full border px-3 py-2.5 text-left transition-colors ${
                    paletteId === palette.id
                      ? "border-[#31a8ff] bg-[#31a8ff]/15"
                      : "border-white/10 hover:border-white/25"
                  }`}
                >
                  <span className="block text-sm text-white">{palette.name}</span>
                  <span className="mt-2 flex gap-1">
                    {palette.swatches.map((c) => (
                      <span
                        key={c}
                        className="size-4 rounded-sm border border-white/20"
                        style={{ background: c }}
                      />
                    ))}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  );
}
