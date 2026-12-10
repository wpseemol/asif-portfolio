"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { downloadDataUrl } from "@/lib/demo-assets";

export type SaveFormat = "jpg" | "jpeg" | "png";

type Props = {
  open: boolean;
  onClose: () => void;
  /** Natural image size */
  sourceWidth: number;
  sourceHeight: number;
  /** Paint the full-res edit onto a canvas the dialog can scale */
  renderSource: (ctx: CanvasRenderingContext2D, w: number, h: number) => void;
  defaultName?: string;
  onSaved?: (info: { width: number; height: number; format: SaveFormat }) => void;
};

function formatBytes(n: number) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB`;
}

export default function SaveForWebDialog({
  open,
  onClose,
  sourceWidth,
  sourceHeight,
  renderSource,
  defaultName = "asif-photoshop-edit",
  onSaved,
}: Props) {
  const titleId = useId();
  const previewRef = useRef<HTMLCanvasElement>(null);
  const aspectRef = useRef(sourceWidth / Math.max(1, sourceHeight));

  // Remounted by parent when opened — initial values come from props
  const [name, setName] = useState(defaultName);
  const [format, setFormat] = useState<SaveFormat>("jpg");
  const [width, setWidth] = useState(() => Math.max(1, sourceWidth));
  const [height, setHeight] = useState(() => Math.max(1, sourceHeight));
  const [lockAspect, setLockAspect] = useState(true);
  const [quality, setQuality] = useState(80);
  const [bytes, setBytes] = useState<number | null>(null);
  const [estimating, setEstimating] = useState(false);

  const buildExportCanvas = useCallback(() => {
    const w = Math.max(1, Math.round(width));
    const h = Math.max(1, Math.round(height));
    const out = document.createElement("canvas");
    out.width = w;
    out.height = h;
    const ctx = out.getContext("2d");
    if (!ctx) return null;

    const mime = format === "png" ? "image/png" : "image/jpeg";
    if (mime === "image/jpeg") {
      const siteBg =
        getComputedStyle(document.documentElement)
          .getPropertyValue("--bg")
          .trim() || "#1e2733";
      ctx.fillStyle = siteBg;
      ctx.fillRect(0, 0, w, h);
    } else {
      ctx.clearRect(0, 0, w, h);
    }

    const temp = document.createElement("canvas");
    temp.width = Math.max(1, sourceWidth);
    temp.height = Math.max(1, sourceHeight);
    const tctx = temp.getContext("2d");
    if (!tctx) return null;
    renderSource(tctx, temp.width, temp.height);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(temp, 0, 0, w, h);
    return out;
  }, [format, height, renderSource, sourceHeight, sourceWidth, width]);

  // Preview + estimated file size
  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    const run = () => {
      const out = buildExportCanvas();
      const preview = previewRef.current;
      if (!out || !preview) return;

      const maxSide = 320;
      const scale = Math.min(1, maxSide / out.width, maxSide / out.height);
      const pw = Math.max(1, Math.round(out.width * scale));
      const ph = Math.max(1, Math.round(out.height * scale));
      preview.width = pw;
      preview.height = ph;
      const pctx = preview.getContext("2d");
      if (pctx) {
        pctx.clearRect(0, 0, pw, ph);
        // Site-style document bg behind transparent PNG preview
        const bg =
          getComputedStyle(document.documentElement)
            .getPropertyValue("--bg")
            .trim() || "#1e2733";
        pctx.fillStyle = bg;
        pctx.fillRect(0, 0, pw, ph);
        pctx.drawImage(out, 0, 0, pw, ph);
      }

      setEstimating(true);
      const mime = format === "png" ? "image/png" : "image/jpeg";
      const q = Math.max(0.4, Math.min(1, quality / 100));
      out.toBlob(
        (blob) => {
          if (cancelled) return;
          setBytes(blob?.size ?? null);
          setEstimating(false);
        },
        mime,
        mime === "image/jpeg" ? q : undefined,
      );
    };

    const id = window.setTimeout(run, 120);
    return () => {
      cancelled = true;
      window.clearTimeout(id);
    };
  }, [open, buildExportCanvas, format, quality]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const onWidthChange = (nextW: number) => {
    const w = Math.max(1, Math.min(8000, nextW || 1));
    setWidth(w);
    if (lockAspect) {
      setHeight(Math.max(1, Math.round(w / aspectRef.current)));
    }
  };

  const onHeightChange = (nextH: number) => {
    const h = Math.max(1, Math.min(8000, nextH || 1));
    setHeight(h);
    if (lockAspect) {
      setWidth(Math.max(1, Math.round(h * aspectRef.current)));
    }
  };

  const handleSave = () => {
    const out = buildExportCanvas();
    if (!out) return;
    const mime = format === "png" ? "image/png" : "image/jpeg";
    const q = Math.max(0.4, Math.min(1, quality / 100));
    const dataUrl =
      mime === "image/png"
        ? out.toDataURL("image/png")
        : out.toDataURL("image/jpeg", q);
    const safeName = (name.trim() || defaultName).replace(
      /[^\w\-]+/g,
      "-",
    );
    downloadDataUrl(dataUrl, `${safeName}.${format}`);
    onSaved?.({ width, height, format });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center p-4"
      role="presentation"
    >
      <button
        type="button"
        aria-label="Close save dialog"
        className="absolute inset-0 bg-[color-mix(in_oklab,var(--bg)_72%,transparent)] backdrop-blur-[2px]"
        onClick={onClose}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative z-[1] flex max-h-[min(92vh,640px)] w-full max-w-[720px] flex-col overflow-hidden rounded-sm border border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg)] shadow-[0_24px_80px_color-mix(in_oklab,var(--bg)_80%,transparent)]"
      >
        <div className="flex items-center justify-between border-b border-[var(--border)] bg-[var(--bg)] px-4 py-2.5">
          <h2
            id={titleId}
            className="font-[family-name:var(--font-display)] text-sm tracking-wide text-[var(--fg)]"
          >
            Save for web
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="flex size-8 items-center justify-center rounded-sm text-[var(--fg-muted)] transition hover:bg-[color-mix(in_oklab,var(--sage)_22%,transparent)] hover:text-[var(--fg)]"
            aria-label="Close"
          >
            ×
          </button>
        </div>

        <div className="grid min-h-0 flex-1 md:grid-cols-[1fr_220px]">
          <div className="flex min-h-0 flex-col border-b border-[var(--border)] md:border-b-0 md:border-r">
            <div
              className="relative flex min-h-[200px] flex-1 items-center justify-center p-4"
              style={{
                backgroundColor: "var(--bg)",
                backgroundImage:
                  "radial-gradient(var(--dot) 1px, transparent 1px)",
                backgroundSize: "26px 26px",
              }}
            >
              <canvas
                ref={previewRef}
                className="max-h-full max-w-full border border-[var(--border)] shadow-[0_8px_28px_color-mix(in_oklab,var(--bg)_55%,transparent)]"
              />
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-[11px] text-[var(--fg-muted)]">
              <span>Preview</span>
              <span className="tabular-nums text-[var(--gold)]">
                {estimating
                  ? "Calculating…"
                  : bytes != null
                    ? `${formatBytes(bytes)} · ${bytes.toLocaleString()} B`
                    : "—"}
              </span>
            </div>
          </div>

          <div className="flex min-h-0 flex-col gap-3 overflow-y-auto bg-[var(--bg-elevated)] p-3 [scrollbar-color:var(--sage)_transparent] [scrollbar-width:thin]">
            <label className="block text-[10px] uppercase tracking-[0.16em] text-[var(--fg-muted)]">
              Name
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1.5 w-full rounded-sm border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 text-[12px] text-[var(--fg)] outline-none focus:border-[var(--sage-bright)]"
              />
            </label>

            <label className="block text-[10px] uppercase tracking-[0.16em] text-[var(--fg-muted)]">
              Format
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value as SaveFormat)}
                className="mt-1.5 w-full rounded-sm border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 text-[12px] text-[var(--fg)] outline-none focus:border-[var(--sage-bright)]"
              >
                <option value="jpg">JPG (.jpg)</option>
                <option value="jpeg">JPEG (.jpeg)</option>
                <option value="png">PNG (.png)</option>
              </select>
            </label>

            <div>
              <p className="text-[10px] uppercase tracking-[0.16em] text-[var(--fg-muted)]">
                Size
              </p>
              <div className="mt-1.5 flex items-center gap-1.5">
                <label className="min-w-0 flex-1 text-[10px] text-[var(--fg-muted)]">
                  W
                  <input
                    type="number"
                    min={1}
                    max={8000}
                    value={width}
                    onChange={(e) => onWidthChange(Number(e.target.value))}
                    className="mt-1 w-full rounded-sm border border-[var(--border)] bg-[var(--bg)] px-2 py-1.5 font-mono text-[12px] text-[var(--fg)] outline-none focus:border-[var(--sage-bright)]"
                  />
                </label>
                <button
                  type="button"
                  title={lockAspect ? "Unlock aspect" : "Lock aspect"}
                  aria-pressed={lockAspect}
                  onClick={() => setLockAspect((v) => !v)}
                  className={`mt-4 flex size-8 shrink-0 items-center justify-center rounded-sm border ${
                    lockAspect
                      ? "border-[var(--sage)] bg-[color-mix(in_oklab,var(--sage)_28%,transparent)] text-[var(--gold)]"
                      : "border-[var(--border)] text-[var(--fg-muted)]"
                  }`}
                >
                  <svg viewBox="0 0 16 16" className="size-3.5" fill="none" aria-hidden>
                    <path
                      d="M6.2 9.8 9.8 6.2M7 4.5l.8-0.8a2.5 2.5 0 1 1 3.5 3.5L10.5 8M9 11.5l-.8.8a2.5 2.5 0 1 1-3.5-3.5L5.5 8"
                      stroke="currentColor"
                      strokeWidth="1.4"
                      strokeLinecap="round"
                    />
                  </svg>
                </button>
                <label className="min-w-0 flex-1 text-[10px] text-[var(--fg-muted)]">
                  H
                  <input
                    type="number"
                    min={1}
                    max={8000}
                    value={height}
                    onChange={(e) => onHeightChange(Number(e.target.value))}
                    className="mt-1 w-full rounded-sm border border-[var(--border)] bg-[var(--bg)] px-2 py-1.5 font-mono text-[12px] text-[var(--fg)] outline-none focus:border-[var(--sage-bright)]"
                  />
                </label>
              </div>
              <p className="mt-1 text-[9px] uppercase tracking-[0.14em] text-[var(--fg-muted)]">
                px
              </p>
            </div>

            {format !== "png" ? (
              <label className="block text-[10px] uppercase tracking-[0.16em] text-[var(--fg-muted)]">
                <span className="flex items-center justify-between gap-2">
                  <span>Quality</span>
                  <span className="tabular-nums text-[var(--gold)]">
                    {quality}%
                  </span>
                </span>
                <input
                  type="range"
                  min={40}
                  max={100}
                  value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))}
                  className="mt-2 w-full accent-[var(--sage)]"
                />
                <span className="mt-1 flex justify-between text-[9px] text-[var(--fg-muted)]">
                  <span>Decrease</span>
                  <span>Increase</span>
                </span>
              </label>
            ) : (
              <p className="text-[10px] leading-relaxed text-[var(--fg-muted)]">
                PNG keeps transparency. File size updates with width × height.
              </p>
            )}

            <div className="mt-auto space-y-2 border-t border-[var(--border)] pt-3">
              <p className="text-[11px] text-[var(--fg-muted)]">
                File size{" "}
                <span className="font-semibold text-[var(--gold)]">
                  {estimating
                    ? "…"
                    : bytes != null
                      ? formatBytes(bytes)
                      : "—"}
                </span>
              </p>
              <button
                type="button"
                onClick={handleSave}
                className="w-full rounded-sm bg-[var(--sage)] px-3 py-2.5 text-[12px] font-semibold tracking-wide text-[#f4f7f5] transition hover:bg-[var(--sage-bright)]"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
