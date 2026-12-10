"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import MagneticButton from "@/components/MagneticButton";
import DemoEditorSwitch, {
  type DemoTab,
} from "@/components/demos/DemoEditorSwitch";
import {
  DemoServiceAside,
  DemoServiceBottom,
} from "@/components/demos/DemoServiceDock";
import DemoToolRail, {
  photoshopToolGroups,
} from "@/components/demos/DemoToolRail";
import DemoDocumentTabs from "@/components/demos/DemoDocumentTabs";
import SoftScrollPanel from "@/components/demos/SoftScrollPanel";
import SaveForWebDialog from "@/components/demos/SaveForWebDialog";
import UndoRedoButtons from "@/components/demos/UndoRedoButtons";
import { useModifierKeys } from "@/hooks/useModifierKeys";
import { stockPhotos } from "@/lib/demo-assets";
import { photoPalettes } from "@/lib/demo-palettes";
import { removeBackgroundBasic } from "@/lib/bg-remove";
import {
  clearDemoStorage,
  readDemoStorage,
  writeDemoStorage,
} from "@/lib/demo-storage";

type CropRect = { x: number; y: number; w: number; h: number };

type TextLayer = {
  content: string;
  size: number;
  color: string;
  weight: "normal" | "bold";
  align: "left" | "center" | "right";
  /** Canvas-space anchor (pixels) */
  x: number;
  y: number;
  active: boolean;
};

const DEFAULT_TEXT: TextLayer = {
  content: "Your text",
  size: 42,
  color: "#ffffff",
  weight: "bold",
  align: "center",
  x: 0,
  y: 0,
  active: false,
};

type PsSnap = {
  imageDataUrl: string;
  stockId: string;
  paletteId: string;
  brightness: number;
  contrast: number;
  crop: CropRect | null;
  cropped: boolean;
  bgRemoved: boolean;
  zoom: number;
  pan: { x: number; y: number };
  tool: string;
};

const PS_STORAGE_KEY = "photoshop-v1";
const MIN_ZOOM = 0.25;
const MAX_ZOOM = 8;
const MAX_UNDO = 15;

/** Photopea-style crop systems */
type CropSystem =
  | "free"
  | "fixed-ratio"
  | "fixed-size"
  | "original"
  | "1:1"
  | "4:3"
  | "3:2"
  | "16:9";

const CROP_SYSTEM_OPTIONS: { id: CropSystem; label: string }[] = [
  { id: "free", label: "Free" },
  { id: "fixed-ratio", label: "Fixed Ratio" },
  { id: "fixed-size", label: "Fixed Size" },
  { id: "original", label: "Original Ratio" },
  { id: "1:1", label: "1 : 1" },
  { id: "4:3", label: "4 : 3" },
  { id: "3:2", label: "3 : 2" },
  { id: "16:9", label: "16 : 9" },
];

const CROP_SIZE_PRESETS = [
  { id: "job", label: "Job 300×300", w: 300, h: 300 },
  { id: "signature", label: "Sign 300×80", w: 300, h: 80 },
] as const;

type CropHandle = "nw" | "n" | "ne" | "e" | "se" | "s" | "sw" | "w";

/** Native CSS cursor values (applied inline so they always show) */
const HANDLE_CURSOR_CSS: Record<CropHandle, string> = {
  nw: "nwse-resize",
  se: "nwse-resize",
  ne: "nesw-resize",
  sw: "nesw-resize",
  n: "ns-resize",
  s: "ns-resize",
  e: "ew-resize",
  w: "ew-resize",
};

/**
 * DOM overlay positions — keep handles INSIDE the crop box.
 * (Centered on edges with translate(-50%,-50%) gets clipped by viewport overflow:hidden,
 * especially SE / SW / S near the bottom of the canvas.)
 */
const CROP_HANDLE_LAYOUT: {
  id: CropHandle;
  left: string;
  top: string;
  transform: string;
}[] = [
  { id: "nw", left: "0%", top: "0%", transform: "translate(0, 0)" },
  { id: "n", left: "50%", top: "0%", transform: "translate(-50%, 0)" },
  { id: "ne", left: "100%", top: "0%", transform: "translate(-100%, 0)" },
  { id: "e", left: "100%", top: "50%", transform: "translate(-100%, -50%)" },
  { id: "se", left: "100%", top: "100%", transform: "translate(-100%, -100%)" },
  { id: "s", left: "50%", top: "100%", transform: "translate(-50%, -100%)" },
  { id: "sw", left: "0%", top: "100%", transform: "translate(0, -100%)" },
  { id: "w", left: "0%", top: "50%", transform: "translate(0, -50%)" },
];

function hitTestCropHandle(
  crop: CropRect,
  x: number,
  y: number,
  pad: number,
): CropHandle | null {
  const { x: cx, y: cy, w, h } = crop;
  // Match DOM inset handles (inside the box) so bottom SE/SW/S stay hittable
  const inset = Math.min(10, Math.max(4, Math.min(w, h) * 0.08));
  const pts: { id: CropHandle; hx: number; hy: number }[] = [
    { id: "nw", hx: cx + inset, hy: cy + inset },
    { id: "n", hx: cx + w / 2, hy: cy + inset },
    { id: "ne", hx: cx + w - inset, hy: cy + inset },
    { id: "e", hx: cx + w - inset, hy: cy + h / 2 },
    { id: "se", hx: cx + w - inset, hy: cy + h - inset },
    { id: "s", hx: cx + w / 2, hy: cy + h - inset },
    { id: "sw", hx: cx + inset, hy: cy + h - inset },
    { id: "w", hx: cx + inset, hy: cy + h / 2 },
  ];
  let best: CropHandle | null = null;
  let bestDist = pad;
  for (const p of pts) {
    const d = Math.hypot(x - p.hx, y - p.hy);
    if (d <= bestDist) {
      bestDist = d;
      best = p.id;
    }
  }
  return best;
}

function resizeCropFromHandle(
  origin: CropRect,
  handle: CropHandle,
  x: number,
  y: number,
  canvasW: number,
  canvasH: number,
  lockAspect: number | null,
): CropRect {
  const minSize = 16;
  const ax0 = origin.x;
  const ay0 = origin.y;
  const ax1 = origin.x + origin.w;
  const ay1 = origin.y + origin.h;

  // Pointer clamped to canvas so SE/SW still track when near the edge
  const px = Math.max(0, Math.min(canvasW, x));
  const py = Math.max(0, Math.min(canvasH, y));

  let left = ax0;
  let top = ay0;
  let right = ax1;
  let bottom = ay1;

  switch (handle) {
    case "nw":
      left = px;
      top = py;
      break;
    case "ne":
      right = px;
      top = py;
      break;
    case "sw":
      left = px;
      bottom = py;
      break;
    case "se":
      right = px;
      bottom = py;
      break;
    case "n":
      top = py;
      break;
    case "s":
      bottom = py;
      break;
    case "w":
      left = px;
      break;
    case "e":
      right = px;
      break;
  }

  // Don't allow flipping past the anchored opposite edge
  if (handle === "nw" || handle === "w" || handle === "sw") {
    left = Math.min(left, ax1 - minSize);
  }
  if (handle === "ne" || handle === "e" || handle === "se") {
    right = Math.max(right, ax0 + minSize);
  }
  if (handle === "nw" || handle === "n" || handle === "ne") {
    top = Math.min(top, ay1 - minSize);
  }
  if (handle === "sw" || handle === "s" || handle === "se") {
    bottom = Math.max(bottom, ay0 + minSize);
  }

  let w = Math.max(minSize, right - left);
  let h = Math.max(minSize, bottom - top);

  if (lockAspect != null && lockAspect > 0) {
    const preferWidth =
      handle === "e" ||
      handle === "w" ||
      (handle.length === 2 && Math.abs(px - (handle.includes("w") ? ax1 : ax0)) >=
        Math.abs(py - (handle.includes("n") ? ay1 : ay0)) * lockAspect);

    if (preferWidth) {
      w = Math.max(minSize, right - left);
      h = w / lockAspect;
      if (handle === "nw" || handle === "ne" || handle === "n") {
        bottom = ay1;
        top = bottom - h;
      } else {
        // se / sw / s — keep TOP fixed, move BOTTOM (this was broken before)
        top = ay0;
        bottom = top + h;
      }
    } else {
      h = Math.max(minSize, bottom - top);
      w = h * lockAspect;
      if (handle === "nw" || handle === "sw") {
        right = ax1;
        left = right - w;
      } else {
        // ne / se / e / n / s — keep LEFT fixed, move RIGHT
        left = ax0;
        right = left + w;
      }
    }
  }

  // Final canvas clamp, still respecting which edge is anchored
  if (left < 0) {
    const overflow = -left;
    left = 0;
    if (!(handle.includes("e") || handle === "ne" || handle === "se")) {
      right = Math.min(canvasW, right + overflow);
    }
  }
  if (top < 0) {
    const overflow = -top;
    top = 0;
    if (!(handle.includes("s") || handle === "sw" || handle === "se")) {
      bottom = Math.min(canvasH, bottom + overflow);
    }
  }
  if (right > canvasW) {
    const overflow = right - canvasW;
    right = canvasW;
    if (handle.includes("w") || handle === "nw" || handle === "sw") {
      left = Math.max(0, left - overflow);
    }
  }
  if (bottom > canvasH) {
    const overflow = bottom - canvasH;
    bottom = canvasH;
    if (handle.includes("n") || handle === "nw" || handle === "ne") {
      top = Math.max(0, top - overflow);
    }
  }

  w = Math.max(minSize, right - left);
  h = Math.max(minSize, bottom - top);

  if (lockAspect != null && lockAspect > 0) {
    // Re-fit aspect after clamp without breaking SE/SW anchors
    if (w / h > lockAspect) {
      w = h * lockAspect;
      if (handle.includes("w") || handle === "nw" || handle === "sw") {
        left = right - w;
      } else {
        right = left + w;
      }
    } else {
      h = w / lockAspect;
      if (handle.includes("n") || handle === "nw" || handle === "ne") {
        top = bottom - h;
      } else {
        bottom = top + h;
      }
    }
    if (left < 0) {
      right -= left;
      left = 0;
    }
    if (top < 0) {
      bottom -= top;
      top = 0;
    }
    if (right > canvasW) {
      left -= right - canvasW;
      right = canvasW;
    }
    if (bottom > canvasH) {
      top -= bottom - canvasH;
      bottom = canvasH;
    }
    w = Math.max(minSize, right - left);
    h = Math.max(minSize, bottom - top);
  }

  return {
    x: Math.round(Math.max(0, left)),
    y: Math.round(Math.max(0, top)),
    w: Math.round(Math.max(minSize, Math.min(w, canvasW))),
    h: Math.round(Math.max(minSize, Math.min(h, canvasH))),
  };
}

type Props = {
  switcher?: { tab: DemoTab; onChange: (id: DemoTab) => void };
};

export default function PhotoshopDemo({ switcher }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const sourceRef = useRef<HTMLImageElement | null>(null);
  const spaceRef = useRef(false);
  const hoverRef = useRef(false);
  const zoomRef = useRef(1);
  const panRef = useRef({ x: 0, y: 0 });
  const fitScaleRef = useRef(1);
  const [fitScale, setFitScale] = useState(1);
  const docSeqRef = useRef(1);
  const drawRef = useRef<() => void>(() => {});
  const dragRef = useRef<{
    mode: "move" | "draw" | "pan" | "text" | "paint" | "resize" | null;
    startX: number;
    startY: number;
    origin: CropRect;
    panOrigin: { x: number; y: number };
    textOrigin?: { x: number; y: number };
    lastPaint?: { x: number; y: number };
    handle?: CropHandle;
  }>({
    mode: null,
    startX: 0,
    startY: 0,
    origin: { x: 0, y: 0, w: 0, h: 0 },
    panOrigin: { x: 0, y: 0 },
  });
  const textInputRef = useRef<HTMLTextAreaElement>(null);
  const textLayerRef = useRef<TextLayer>(DEFAULT_TEXT);
  /** Freehand strokes drawn on top of the photo (natural image size) */
  const paintLayerRef = useRef<HTMLCanvasElement | null>(null);
  const brushSizeRef = useRef(18);
  const brushOpacityRef = useRef(80);
  const brushColorRef = useRef("#31a8ff");
  const toolRef = useRef("move");

  const [hasImage, setHasImage] = useState(false);
  const [imageNatural, setImageNatural] = useState({ w: 1, h: 1 });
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
    "Hover canvas · Space+drag moves image · Fit keeps center",
  );
  const [bgRemoved, setBgRemoved] = useState(false);
  const [tool, setTool] = useState("move");
  const [textLayer, setTextLayer] = useState<TextLayer>(DEFAULT_TEXT);
  const [brushSize, setBrushSize] = useState(18);
  const [brushOpacity, setBrushOpacity] = useState(80);
  const [brushColor, setBrushColor] = useState("#31a8ff");
  const [sampleColor, setSampleColor] = useState("#31a8ff");
  const [cropSystem, setCropSystem] = useState<CropSystem>("free");
  /** Fixed Size / Fixed Ratio inputs (image pixels for Fixed Size) */
  const [cropFixedW, setCropFixedW] = useState(300);
  const [cropFixedH, setCropFixedH] = useState(300);
  const cropSystemRef = useRef<CropSystem>("free");
  const cropFixedRef = useRef({ w: 300, h: 300 });
  const [saveOpen, setSaveOpen] = useState(false);
  const [saveSession, setSaveSession] = useState(0);
  const cropCursorRef = useRef("crosshair");
  /** True after paint / bake so undo storage embeds pixels, not only stock id */
  const [rasterDirty, setRasterDirty] = useState(false);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);
  const historyRef = useRef<PsSnap[]>([]);
  const futureRef = useRef<PsSnap[]>([]);
  const restoredRef = useRef(false);
  const { altHeld, shiftHeld } = useModifierKeys();
  const zoomOutCursor = altHeld || shiftHeld;

  type PsDocTab = {
    id: string;
    title: string;
    stockId: string;
    minimized: boolean;
    blank?: boolean;
  };
  const [docs, setDocs] = useState<PsDocTab[]>([
    { id: "ps-team", title: "Team.jpg", stockId: "team", minimized: false },
  ]);
  const [activeDocId, setActiveDocId] = useState("ps-team");
  const activeDoc = docs.find((d) => d.id === activeDocId) ?? docs[0];
  const allMinimized = docs.every((d) => d.minimized);

  useEffect(() => {
    zoomRef.current = zoom;
  }, [zoom]);
  useEffect(() => {
    panRef.current = pan;
  }, [pan]);
  useEffect(() => {
    textLayerRef.current = textLayer;
  }, [textLayer]);
  useEffect(() => {
    brushSizeRef.current = brushSize;
  }, [brushSize]);
  useEffect(() => {
    brushOpacityRef.current = brushOpacity;
  }, [brushOpacity]);
  useEffect(() => {
    brushColorRef.current = brushColor;
  }, [brushColor]);
  useEffect(() => {
    toolRef.current = tool;
  }, [tool]);

  const resetPaintLayer = useCallback((img?: HTMLImageElement | null) => {
    const source = img ?? sourceRef.current;
    if (!source) {
      paintLayerRef.current = null;
      return;
    }
    const layer = document.createElement("canvas");
    layer.width = source.naturalWidth;
    layer.height = source.naturalHeight;
    paintLayerRef.current = layer;
  }, []);

  const ensurePaintLayer = useCallback(() => {
    const img = sourceRef.current;
    if (!img) return null;
    const existing = paintLayerRef.current;
    if (
      existing &&
      existing.width === img.naturalWidth &&
      existing.height === img.naturalHeight
    ) {
      return existing;
    }
    resetPaintLayer(img);
    return paintLayerRef.current;
  }, [resetPaintLayer]);

  const captureSnap = useCallback((): PsSnap | null => {
    const img = sourceRef.current;
    if (!img) return null;
    // Prefer stock id for storage; only embed data URL after real edits
    let imageDataUrl = "";
    const needsEmbed = bgRemoved || cropped || rasterDirty || !activeStock;
    if (needsEmbed) {
      const canvas = document.createElement("canvas");
      const maxSide = 1280;
      const scale = Math.min(
        1,
        maxSide / Math.max(img.naturalWidth, img.naturalHeight, 1),
      );
      canvas.width = Math.max(1, Math.floor(img.naturalWidth * scale));
      canvas.height = Math.max(1, Math.floor(img.naturalHeight * scale));
      const ctx = canvas.getContext("2d");
      if (!ctx) return null;
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      try {
        imageDataUrl = canvas.toDataURL(
          bgRemoved ? "image/png" : "image/jpeg",
          0.72,
        );
      } catch {
        imageDataUrl = "";
      }
    }
    return {
      imageDataUrl,
      stockId: activeStock,
      paletteId,
      brightness,
      contrast,
      crop,
      cropped,
      bgRemoved,
      zoom: zoomRef.current,
      pan: { ...panRef.current },
      tool,
    };
  }, [
    activeStock,
    bgRemoved,
    brightness,
    contrast,
    crop,
    cropped,
    paletteId,
    rasterDirty,
    tool,
  ]);

  const persistHistory = useCallback(
    (present: PsSnap | null, past: PsSnap[], future: PsSnap[] = []) => {
      if (!present) return;
      writeDemoStorage(PS_STORAGE_KEY, {
        present,
        past: past.slice(-MAX_UNDO),
        future: future.slice(-MAX_UNDO),
      });
    },
    [],
  );

  const pushHistory = useCallback(() => {
    const snap = captureSnap();
    if (!snap) return;
    const past = [...historyRef.current, snap].slice(-MAX_UNDO);
    historyRef.current = past;
    futureRef.current = [];
    setCanUndo(past.length > 0);
    setCanRedo(false);
    persistHistory(snap, past, []);
  }, [captureSnap, persistHistory]);

  const applySnap = useCallback((snap: PsSnap, onFail?: () => void) => {
    const finish = (img: HTMLImageElement) => {
      sourceRef.current = img;
      setHasImage(true);
      setActiveStock(snap.stockId || "");
      setPaletteId(snap.paletteId || "cinematic");
      setBrightness(snap.brightness ?? 0);
      setContrast(snap.contrast ?? 0);
      setCrop(snap.crop ?? null);
      setCropped(Boolean(snap.cropped));
      setBgRemoved(Boolean(snap.bgRemoved));
      setZoom(typeof snap.zoom === "number" ? snap.zoom : 1);
      setPan(snap.pan ?? { x: 0, y: 0 });
      setTool(snap.tool || "move");
      setHint("Edit restored · image ready");
      const fit = Math.min(
        Math.max(120, (viewportRef.current?.clientWidth || 640) - 16) /
          img.naturalWidth,
        Math.max(160, (viewportRef.current?.clientHeight || 320) - 16) /
          img.naturalHeight,
        1,
      );
      fitScaleRef.current = fit;
      setFitScale(fit);
      resetPaintLayer(img);
      // paintBase/palette catch up after state commits
      requestAnimationFrame(() => drawRef.current());
    };

    const fromStock = () => {
      const stock =
        stockPhotos.find((p) => p.id === snap.stockId) ?? stockPhotos[0];
      const img = new Image();
      img.onload = () => finish(img);
      img.onerror = () => onFail?.();
      img.src = stock.src;
    };

    if (snap.imageDataUrl && snap.imageDataUrl.startsWith("data:image")) {
      const img = new Image();
      img.onload = () => {
        if (img.naturalWidth < 2) {
          fromStock();
          return;
        }
        // Reject fully transparent restores (failed BG remove saved empty)
        try {
          const probe = document.createElement("canvas");
          probe.width = Math.min(32, img.naturalWidth);
          probe.height = Math.min(32, img.naturalHeight);
          const pctx = probe.getContext("2d");
          if (pctx) {
            pctx.drawImage(img, 0, 0, probe.width, probe.height);
            const px = pctx.getImageData(0, 0, probe.width, probe.height).data;
            let opaque = 0;
            for (let i = 3; i < px.length; i += 4) {
              if (px[i] > 8) opaque += 1;
            }
            if (opaque < 4) {
              fromStock();
              return;
            }
          }
        } catch {
          // ignore probe failures
        }
        finish(img);
      };
      img.onerror = () => fromStock();
      img.src = snap.imageDataUrl;
      return;
    }

    if (snap.stockId) {
      fromStock();
      return;
    }
    onFail?.();
  }, [resetPaintLayer]);

  const undoEdit = useCallback(() => {
    const past = historyRef.current;
    if (past.length === 0) return;
    const current = captureSnap();
    const previous = past[past.length - 1];
    const nextPast = past.slice(0, -1);
    const nextFuture = current
      ? [current, ...futureRef.current].slice(0, MAX_UNDO)
      : futureRef.current;
    historyRef.current = nextPast;
    futureRef.current = nextFuture;
    setCanUndo(nextPast.length > 0);
    setCanRedo(nextFuture.length > 0);
    applySnap(previous);
    persistHistory(previous, nextPast, nextFuture);
  }, [applySnap, captureSnap, persistHistory]);

  const redoEdit = useCallback(() => {
    const future = futureRef.current;
    if (future.length === 0) return;
    const current = captureSnap();
    const next = future[0];
    const nextFuture = future.slice(1);
    const nextPast = current
      ? [...historyRef.current, current].slice(-MAX_UNDO)
      : historyRef.current;
    historyRef.current = nextPast;
    futureRef.current = nextFuture;
    setCanUndo(nextPast.length > 0);
    setCanRedo(nextFuture.length > 0);
    applySnap(next);
    persistHistory(next, nextPast, nextFuture);
  }, [applySnap, captureSnap, persistHistory]);

  // Keep latest present in storage when image ready
  useEffect(() => {
    if (!hasImage || !sourceRef.current || !restoredRef.current) return;
    const t = window.setTimeout(() => {
      const snap = captureSnap();
      if (snap) persistHistory(snap, historyRef.current, futureRef.current);
    }, 450);
    return () => window.clearTimeout(t);
  }, [
    hasImage,
    paletteId,
    brightness,
    contrast,
    crop,
    cropped,
    bgRemoved,
    tool,
    zoom,
    pan,
    captureSnap,
    persistHistory,
  ]);

  // Ctrl+Z undo · Ctrl+Shift+Z / Ctrl+Y redo
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (
        t &&
        (t.tagName === "INPUT" ||
          t.tagName === "TEXTAREA" ||
          t.isContentEditable)
      ) {
        return;
      }
      if (!(e.metaKey || e.ctrlKey)) return;
      if (e.key.toLowerCase() === "z" && e.shiftKey) {
        e.preventDefault();
        redoEdit();
        return;
      }
      if (e.key.toLowerCase() === "z") {
        e.preventDefault();
        undoEdit();
        return;
      }
      if (e.key.toLowerCase() === "y") {
        e.preventDefault();
        redoEdit();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [undoEdit, redoEdit]);

  const paintBase = useCallback(
    (ctx: CanvasRenderingContext2D, w: number, h: number) => {
      const img = sourceRef.current;
      if (!img || w < 1 || h < 1) return;
      ctx.clearRect(0, 0, w, h);
      try {
        ctx.drawImage(img, 0, 0, w, h);
      } catch {
        return;
      }

      try {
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
      } catch {
        // Keep plain drawImage if pixel ops fail
      }
    },
    [paletteId, brightness, contrast],
  );

  const getFitScale = useCallback((img: HTMLImageElement) => {
    const maxW = Math.max(120, (viewportRef.current?.clientWidth || 640) - 16);
    const maxH = Math.max(160, (viewportRef.current?.clientHeight || 320) - 16);
    return Math.min(maxW / img.naturalWidth, maxH / img.naturalHeight, 1);
  }, []);

  const getCropAspect = useCallback(
    (
      img: HTMLImageElement,
      system: CropSystem,
      fw: number,
      fh: number,
    ): number | null => {
      if (system === "free") return null;
      if (system === "original") {
        return img.naturalWidth / Math.max(1, img.naturalHeight);
      }
      if (system === "fixed-size" || system === "fixed-ratio") {
        return Math.max(1, fw) / Math.max(1, fh);
      }
      if (system === "1:1") return 1;
      if (system === "4:3") return 4 / 3;
      if (system === "3:2") return 3 / 2;
      if (system === "16:9") return 16 / 9;
      return null;
    },
    [],
  );

  const makeCropFromSystem = useCallback(
    (
      img: HTMLImageElement,
      system: CropSystem = cropSystemRef.current,
      fw = cropFixedRef.current.w,
      fh = cropFixedRef.current.h,
    ): CropRect => {
      const fit = getFitScale(img);
      const canvasW = Math.max(1, Math.floor(img.naturalWidth * fit));
      const canvasH = Math.max(1, Math.floor(img.naturalHeight * fit));

      // Fixed Size uses W×H only as output target + aspect lock on the selection
      // (Photopea: select 777×777 freely at 1:1, confirm → export 100×100)
      const aspect = getCropAspect(img, system, fw, fh);
      const cover = 0.72;
      let cw: number;
      let ch: number;
      if (aspect == null) {
        cw = Math.max(24, Math.floor(canvasW * cover));
        ch = Math.max(24, Math.floor(canvasH * cover));
      } else if (canvasW / canvasH > aspect) {
        ch = Math.max(24, Math.floor(canvasH * cover));
        cw = Math.max(24, Math.floor(ch * aspect));
        if (cw > canvasW) {
          cw = canvasW;
          ch = Math.max(24, Math.floor(cw / aspect));
        }
      } else {
        cw = Math.max(24, Math.floor(canvasW * cover));
        ch = Math.max(24, Math.floor(cw / aspect));
        if (ch > canvasH) {
          ch = canvasH;
          cw = Math.max(24, Math.floor(ch * aspect));
        }
      }

      return {
        x: Math.floor((canvasW - cw) / 2),
        y: Math.floor((canvasH - ch) / 2),
        w: cw,
        h: ch,
      };
    },
    [getCropAspect, getFitScale],
  );

  useEffect(() => {
    cropSystemRef.current = cropSystem;
  }, [cropSystem]);

  useEffect(() => {
    cropFixedRef.current = { w: cropFixedW, h: cropFixedH };
  }, [cropFixedW, cropFixedH]);

  const paintTextLayer = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      layer: TextLayer,
      opts?: { box?: boolean; skipFill?: boolean },
    ) => {
      if (!layer.active) return;
      // While floating editor is open, canvas only keeps a light guide (optional)
      if (opts?.skipFill) return;
      if (!layer.content.trim()) return;
      const lines = layer.content.split("\n").slice(0, 6);
      const size = Math.max(10, layer.size);
      ctx.save();
      ctx.font = `${layer.weight} ${size}px "Segoe UI", system-ui, sans-serif`;
      ctx.fillStyle = layer.color;
      ctx.textAlign = layer.align;
      ctx.textBaseline = "top";
      const lineH = size * 1.2;
      lines.forEach((line, i) => {
        ctx.fillText(line, layer.x, layer.y + i * lineH);
      });
      if (opts?.box) {
        let maxW = 0;
        for (const line of lines) {
          maxW = Math.max(maxW, ctx.measureText(line || " ").width);
        }
        const boxH = Math.max(lineH, lines.length * lineH);
        const pad = 6;
        let bx = layer.x;
        if (layer.align === "center") bx = layer.x - maxW / 2;
        else if (layer.align === "right") bx = layer.x - maxW;
        ctx.strokeStyle = "#31a8ff";
        ctx.lineWidth = Math.max(1, 1.5 / zoomRef.current);
        ctx.setLineDash([4 / zoomRef.current, 3 / zoomRef.current]);
        ctx.strokeRect(bx - pad, layer.y - pad, maxW + pad * 2, boxH + pad * 2);
        ctx.setLineDash([]);
      }
      ctx.restore();
    },
    [],
  );

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    const img = sourceRef.current;
    if (!canvas || !img) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const fit = getFitScale(img);
    if (Math.abs(fitScaleRef.current - fit) > 0.001) {
      fitScaleRef.current = fit;
      queueMicrotask(() => setFitScale(fit));
    } else {
      fitScaleRef.current = fit;
    }
    const w = Math.max(1, Math.floor(img.naturalWidth * fit));
    const h = Math.max(1, Math.floor(img.naturalHeight * fit));
    canvas.width = w;
    canvas.height = h;
    paintBase(ctx, w, h);

    // Freehand paint / eraser strokes sit on top of the photo
    const paintLayer = paintLayerRef.current;
    if (paintLayer && paintLayer.width > 0) {
      ctx.drawImage(paintLayer, 0, 0, w, h);
    }

    const editingOnImage = tool === "type" && textLayer.active;
    // Live type uses floating input on the image — skip canvas fill to avoid double text
    paintTextLayer(ctx, textLayer, {
      skipFill: editingOnImage,
      box: false,
    });

    // Crop overlay only while Crop tool is active (not Move / Hand / etc.)
    if (crop && !cropped && tool === "crop") {
      ctx.save();
      ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
      ctx.fillRect(0, 0, w, h);
      ctx.clearRect(crop.x, crop.y, crop.w, crop.h);
      ctx.beginPath();
      ctx.rect(crop.x, crop.y, crop.w, crop.h);
      ctx.clip();
      paintBase(ctx, w, h);
      if (paintLayer && paintLayer.width > 0) {
        ctx.drawImage(paintLayer, 0, 0, w, h);
      }
      paintTextLayer(ctx, textLayer, { skipFill: false, box: false });
      ctx.restore();

      // Rule-of-thirds guides (Photopea-style)
      ctx.save();
      ctx.strokeStyle = "rgba(49, 168, 255, 0.55)";
      ctx.lineWidth = Math.max(1, 1 / zoomRef.current);
      for (let i = 1; i <= 2; i += 1) {
        const gx = crop.x + (crop.w * i) / 3;
        const gy = crop.y + (crop.h * i) / 3;
        ctx.beginPath();
        ctx.moveTo(gx, crop.y);
        ctx.lineTo(gx, crop.y + crop.h);
        ctx.moveTo(crop.x, gy);
        ctx.lineTo(crop.x + crop.w, gy);
        ctx.stroke();
      }
      ctx.restore();

      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = Math.max(1, 1.5 / zoomRef.current);
      ctx.strokeRect(crop.x + 0.5, crop.y + 0.5, crop.w - 1, crop.h - 1);

      // Handles are DOM overlays (so bottom SE/SW/S always receive pointer events).
      // Live selection size; Fixed Size also shows target output
      const fit = fitScaleRef.current || 1;
      const iw = Math.max(1, Math.round(crop.w / fit));
      const ih = Math.max(1, Math.round(crop.h / fit));
      const fixed = cropSystemRef.current === "fixed-size";
      const twTarget = cropFixedRef.current.w;
      const thTarget = cropFixedRef.current.h;
      const label = fixed
        ? `W: ${iw} px  H: ${ih} px  →  ${twTarget}×${thTarget}`
        : `W: ${iw} px  H: ${ih} px`;
      ctx.save();
      ctx.font = `${Math.max(10, 11 / zoomRef.current)}px sans-serif`;
      ctx.fillStyle = "rgba(0,0,0,0.7)";
      const tw = ctx.measureText(label).width + 10;
      // Keep label away from bottom handles so it doesn't confuse aim
      const lx = Math.min(
        w - tw - 4,
        Math.max(4, crop.x + crop.w / 2 - tw / 2),
      );
      const ly = Math.max(14, crop.y - 6);
      ctx.fillRect(lx, ly - 12, tw, 16);
      ctx.fillStyle = "#fff";
      ctx.fillText(label, lx + 5, ly);
      ctx.restore();
    }
  }, [crop, cropped, paintBase, paintTextLayer, getFitScale, textLayer, tool]);

  useEffect(() => {
    drawRef.current = draw;
  }, [draw]);

  useEffect(() => {
    draw();
  }, [draw]);

  const requestDraw = useCallback(() => {
    requestAnimationFrame(() => drawRef.current());
  }, []);

  const bakePaintLayer = useCallback(
    (onDone?: () => void) => {
      const img = sourceRef.current;
      const paint = paintLayerRef.current;
      if (!img || !paint) {
        onDone?.();
        return;
      }
      const pctx = paint.getContext("2d");
      if (!pctx) {
        onDone?.();
        return;
      }
      try {
        const full = pctx.getImageData(0, 0, paint.width, paint.height).data;
        let any = false;
        for (let i = 3; i < full.length; i += 24) {
          if (full[i] > 0) {
            any = true;
            break;
          }
        }
        if (!any) {
          onDone?.();
          return;
        }
      } catch {
        // continue
      }
      const out = document.createElement("canvas");
      out.width = img.naturalWidth;
      out.height = img.naturalHeight;
      const octx = out.getContext("2d");
      if (!octx) {
        onDone?.();
        return;
      }
      octx.drawImage(img, 0, 0);
      octx.drawImage(paint, 0, 0);
      const next = new Image();
      next.onload = () => {
        sourceRef.current = next;
        resetPaintLayer(next);
        setHasImage(true);
        setCropped(false);
        setRasterDirty(true);
        requestDraw();
        onDone?.();
      };
      next.onerror = () => onDone?.();
      next.src = out.toDataURL("image/png");
    },
    [requestDraw, resetPaintLayer],
  );

  /** Stroke on paint layer (natural image space) from display canvas coords */
  const strokePaint = useCallback(
    (displayX: number, displayY: number, from?: { x: number; y: number }) => {
      const canvas = canvasRef.current;
      const img = sourceRef.current;
      const paint = ensurePaintLayer();
      if (!canvas || !img || !paint) return;
      const ctx = paint.getContext("2d");
      if (!ctx) return;
      const sx = img.naturalWidth / canvas.width;
      const sy = img.naturalHeight / canvas.height;
      const x = displayX * sx;
      const y = displayY * sy;
      const radius =
        Math.max(1, (brushSizeRef.current / 2) * Math.max(sx, sy)) /
        Math.max(0.001, zoomRef.current);
      const erasing = toolRef.current === "eraser";
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.lineWidth = radius * 2;
      if (erasing) {
        ctx.globalCompositeOperation = "destination-out";
        ctx.strokeStyle = "rgba(0,0,0,1)";
        ctx.fillStyle = "rgba(0,0,0,1)";
      } else {
        ctx.globalCompositeOperation = "source-over";
        const alpha = Math.max(0.05, brushOpacityRef.current / 100);
        ctx.strokeStyle = brushColorRef.current;
        ctx.fillStyle = brushColorRef.current;
        ctx.globalAlpha = alpha;
      }
      if (from) {
        ctx.beginPath();
        ctx.moveTo(from.x * sx, from.y * sy);
        ctx.lineTo(x, y);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      requestDraw();
    },
    [ensurePaintLayer, requestDraw],
  );

  const centerView = useCallback(() => {
    setPan({ x: 0, y: 0 });
  }, []);

  const fitView = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, []);

  const zoomAtCenter = useCallback((nextZoom: number) => {
    const z = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, nextZoom));
    if (z === zoomRef.current) return;
    // Keep image centered while zooming from the Fit/Zoom controls
    setZoom(z);
    setPan({ x: 0, y: 0 });
  }, []);

  const zoomByStep = useCallback(
    (direction: 1 | -1) => {
      const factor = direction > 0 ? 1.2 : 1 / 1.2;
      zoomAtCenter(zoomRef.current * factor);
    },
    [zoomAtCenter],
  );

  const zoomToward = useCallback((clientX: number, clientY: number, direction: 1 | -1) => {
    const viewport = viewportRef.current;
    if (!viewport || !sourceRef.current) return;
    const factor = direction > 0 ? 1.14 : 1 / 1.14;
    const oldZoom = zoomRef.current;
    const z = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, oldZoom * factor));
    if (z === oldZoom) return;
    const rect = viewport.getBoundingClientRect();
    const mx = clientX - rect.left - rect.width / 2;
    const my = clientY - rect.top - rect.height / 2;
    const ratio = z / oldZoom;
    setZoom(z);
    setPan({
      x: mx - (mx - panRef.current.x) * ratio,
      y: my - (my - panRef.current.y) * ratio,
    });
  }, []);

  // Ctrl + mouse wheel/click → zoom in · Alt + mouse → zoom out
  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const onWheelNative = (e: WheelEvent) => {
      if (!sourceRef.current) return;
      // While Space is held, block scroll so viewpoint stays on the editor
      if (spaceRef.current) {
        e.preventDefault();
        return;
      }
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        zoomToward(e.clientX, e.clientY, 1);
        return;
      }
      if (e.altKey) {
        e.preventDefault();
        zoomToward(e.clientX, e.clientY, -1);
        return;
      }
      if (tool === "zoom") {
        e.preventDefault();
        zoomToward(e.clientX, e.clientY, e.deltaY > 0 ? -1 : 1);
      }
    };
    viewport.addEventListener("wheel", onWheelNative, { passive: false });
    return () => viewport.removeEventListener("wheel", onWheelNative);
  }, [hasImage, tool, zoomToward]);

  const initImageView = useCallback(
    (img: HTMLImageElement) => {
      const fit = getFitScale(img);
      fitScaleRef.current = fit;
      setFitScale(fit);
      setImageNatural({
        w: Math.max(1, img.naturalWidth),
        h: Math.max(1, img.naturalHeight),
      });
      setCrop(null);
      setZoom(1);
      setPan({ x: 0, y: 0 });
      resetPaintLayer(img);
    },
    [getFitScale, resetPaintLayer],
  );

  const loadFromSrc = useCallback(
    (src: string, stockId?: string, opts?: { skipHistory?: boolean }) => {
      if (!opts?.skipHistory && (sourceRef.current || hasImage)) pushHistory();
      const img = new Image();
      let applied = false;
      const apply = () => {
        if (applied) return;
        applied = true;
        sourceRef.current = img;
        setHasImage(true);
        setCropped(false);
        setBgRemoved(false);
        setRasterDirty(false);
        setCrop(null);
        if (stockId) setActiveStock(stockId);
        setDocs((prev) =>
          prev.map((d) =>
            d.id === activeDocId
              ? {
                  ...d,
                  blank: false,
                  stockId: stockId || d.stockId,
                  title: stockId
                    ? `${stockPhotos.find((p) => p.id === stockId)?.label ?? "Image"}.jpg`
                    : d.title,
                }
              : d,
          ),
        );
        initImageView(img);
        setTool("move");
        setHint("Image ready · Move / Crop / Pan · Ctrl zoom · Alt out");
        requestDraw();
      };
      img.onload = apply;
      img.onerror = () =>
        setHint("Could not load image — try Upload or another stock");
      img.src = src;
      if (img.complete && img.naturalWidth > 0) apply();
    },
    [activeDocId, hasImage, initImageView, pushHistory, requestDraw],
  );

  useEffect(() => {
    if (restoredRef.current) return;
    restoredRef.current = true;
    const saved = readDemoStorage<{ present: PsSnap; past: PsSnap[] }>(
      PS_STORAGE_KEY,
    );
    const fallback = () => {
      clearDemoStorage(PS_STORAGE_KEY);
      historyRef.current = [];
      setCanUndo(false);
      loadFromSrc(stockPhotos[0].src, stockPhotos[0].id, {
        skipHistory: true,
      });
    };

    if (saved?.present && (saved.present.imageDataUrl || saved.present.stockId)) {
      historyRef.current = Array.isArray(saved.past)
        ? saved.past.slice(-MAX_UNDO)
        : [];
      setCanUndo(historyRef.current.length > 0);
      applySnap(saved.present, fallback);
      return;
    }
    fallback();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Re-fit when viewport size changes (scroll expand / resize)
  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const ro = new ResizeObserver(() => {
      if (!sourceRef.current) return;
      drawRef.current();
    });
    ro.observe(viewport);
    return () => ro.disconnect();
  }, [hasImage]);

  const loadFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      setHint("Please upload an image file");
      return;
    }
    if (sourceRef.current) pushHistory();
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      sourceRef.current = img;
      setHasImage(true);
      setCropped(false);
      setBgRemoved(false);
      setCrop(null);
      setActiveStock("");
      setDocs((prev) =>
        prev.map((d) =>
          d.id === activeDocId
            ? {
                ...d,
                blank: false,
                stockId: "",
                title: file.name.slice(0, 18) || d.title,
              }
            : d,
        ),
      );
      initImageView(img);
      setTool("move");
      setHint("Uploaded — Move / Crop / Pan ready");
      URL.revokeObjectURL(url);
      requestDraw();
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      setHint("Upload failed — try another image");
    };
    img.src = url;
  };

  const editorSectionVisible = () => {
    const el = document.getElementById("studios");
    if (!el) return false;
    const r = el.getBoundingClientRect();
    return r.top < window.innerHeight * 0.92 && r.bottom > 80;
  };

  // Space while editor is on screen: lock page scroll, keep viewpoint, move image
  useEffect(() => {
    const isTyping = (t: EventTarget | null) => {
      const el = t as HTMLElement | null;
      if (!el) return false;
      const tag = el.tagName;
      return (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        el.isContentEditable
      );
    };

    const lockScroll = (e: Event) => {
      if (!spaceRef.current) return;
      e.preventDefault();
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (isTyping(e.target)) return;

      if (e.code === "Space") {
        const allow =
          hoverRef.current || editorSectionVisible() || spaceRef.current;
        if (!allow) return;
        e.preventDefault();
        if (!e.repeat) {
          spaceRef.current = true;
          setSpaceHeld(true);
        }
        return;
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
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        spaceRef.current = false;
        setSpaceHeld(false);
        if (dragRef.current.mode === "pan") dragRef.current.mode = null;
      }
    };

    window.addEventListener("keydown", onKeyDown, { passive: false });
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("wheel", lockScroll, { passive: false });
    window.addEventListener("touchmove", lockScroll, { passive: false });
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("wheel", lockScroll);
      window.removeEventListener("touchmove", lockScroll);
    };
  }, [fitView, zoomByStep]);

  /** Canvas coords with centered + pan/zoom transform */
  const pointerPos = (e: { clientX: number; clientY: number }) => {
    const canvas = canvasRef.current;
    const viewport = viewportRef.current;
    if (!canvas || !viewport) return { x: 0, y: 0 };
    const rect = viewport.getBoundingClientRect();
    const cx = rect.width / 2 + panRef.current.x;
    const cy = rect.height / 2 + panRef.current.y;
    const x =
      (e.clientX - rect.left - cx) / zoomRef.current + canvas.width / 2;
    const y =
      (e.clientY - rect.top - cy) / zoomRef.current + canvas.height / 2;
    return { x, y };
  };

  const setViewportCursor = (cursor: string) => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    if (cropCursorRef.current === cursor && viewport.style.cursor === cursor) {
      return;
    }
    cropCursorRef.current = cursor;
    viewport.style.cursor = cursor;
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!hasImage || !sourceRef.current) return;
    const viewport = viewportRef.current;
    if (!viewport) return;
    e.preventDefault();

    // Pan tool / Space / middle-mouse → pan the view
    if (spaceRef.current || e.button === 1 || tool === "pan") {
      pushHistory();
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

    // Ctrl + click = zoom in · Alt + click = zoom out
    if (e.ctrlKey || e.metaKey) {
      zoomToward(e.clientX, e.clientY, 1);
      return;
    }
    if (e.altKey) {
      zoomToward(e.clientX, e.clientY, -1);
      return;
    }

    if (tool === "zoom") {
      zoomByStep(e.shiftKey ? -1 : 1);
      return;
    }

    // Type tool — place or drag text
    if (tool === "type") {
      const { x, y } = pointerPos(e);
      const layer = textLayerRef.current;
      if (!layer.active) {
        setTextLayer({
          ...DEFAULT_TEXT,
          ...layer,
          content: layer.content || "Your text",
          active: true,
          x,
          y,
        });
        setHint("Type · edit on image · Character settings on the right");
        queueMicrotask(() => textInputRef.current?.focus());
        return;
      }
      // Hit-test near text box for drag
      const near =
        Math.abs(x - layer.x) < 80 + layer.size &&
        y >= layer.y - 12 &&
        y <= layer.y + layer.size * 1.2 * 4 + 24;
      if (near) {
        dragRef.current = {
          mode: "text",
          startX: x,
          startY: y,
          origin: crop ?? { x: 0, y: 0, w: 0, h: 0 },
          panOrigin: { ...panRef.current },
          textOrigin: { x: layer.x, y: layer.y },
        };
        viewport.setPointerCapture(e.pointerId);
        return;
      }
      setTextLayer((prev) => ({ ...prev, x, y, active: true }));
      queueMicrotask(() => textInputRef.current?.focus());
      return;
    }

    // Eyedropper — sample canvas color into Character / Brush color
    if (tool === "eyedropper") {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const { x, y } = pointerPos(e);
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const px = Math.max(0, Math.min(canvas.width - 1, Math.floor(x)));
      const py = Math.max(0, Math.min(canvas.height - 1, Math.floor(y)));
      try {
        const d = ctx.getImageData(px, py, 1, 1).data;
        const hex = `#${[d[0], d[1], d[2]]
          .map((n) => n.toString(16).padStart(2, "0"))
          .join("")}`;
        setSampleColor(hex);
        setBrushColor(hex);
        setTextLayer((prev) => ({ ...prev, color: hex }));
        setHint(`Eyedropper · sampled ${hex}`);
      } catch {
        setHint("Eyedropper · could not sample");
      }
      return;
    }

    // Brush / eraser — draw freely on top of the photo
    if (tool === "brush" || tool === "eraser") {
      pushHistory();
      const { x, y } = pointerPos(e);
      strokePaint(x, y);
      dragRef.current = {
        mode: "paint",
        startX: x,
        startY: y,
        origin: crop ?? { x: 0, y: 0, w: 0, h: 0 },
        panOrigin: { ...panRef.current },
        lastPaint: { x, y },
      };
      viewport.setPointerCapture(e.pointerId);
      setHint(
        tool === "brush"
          ? `Brush · draw on image · size ${brushSize}`
          : `Eraser · erase paint on top · size ${brushSize}`,
      );
      return;
    }

    // Move tool → reposition image
    if (tool === "move") {
      pushHistory();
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

    if (tool !== "crop") return;
    // Ensure a crop exists before dragging (works after prior Apply crop too)
    let activeCrop = crop;
    if (!activeCrop && sourceRef.current) {
      setCropped(false);
      activeCrop = makeCropFromSystem(sourceRef.current);
      setCrop(activeCrop);
    }
    if (!activeCrop) return;

    pushHistory();
    const { x, y } = pointerPos(e);
    const handlePad = Math.max(18, 22 / zoomRef.current);
    const handle = hitTestCropHandle(activeCrop, x, y, handlePad);
    if (handle) {
      dragRef.current = {
        mode: "resize",
        startX: x,
        startY: y,
        origin: { ...activeCrop },
        panOrigin: { ...panRef.current },
        handle,
      };
      setViewportCursor(HANDLE_CURSOR_CSS[handle]);
      try {
        viewport.setPointerCapture(e.pointerId);
      } catch {
        /* ignore — drag still tracks while pointer stays over viewport */
      }
      setHint(
        cropSystemRef.current === "fixed-size"
          ? `Fixed Size ${cropFixedRef.current.w}×${cropFixedRef.current.h} · resize keeps ratio · Enter to confirm`
          : "Resize crop · corner & edge handles",
      );
      return;
    }

    const inside =
      x >= activeCrop.x &&
      x <= activeCrop.x + activeCrop.w &&
      y >= activeCrop.y &&
      y <= activeCrop.y + activeCrop.h;

    const mode = inside ? "move" : "draw";
    dragRef.current = {
      mode,
      startX: x,
      startY: y,
      origin: { ...activeCrop },
      panOrigin: { ...panRef.current },
    };
    setViewportCursor(mode === "move" ? "move" : "crosshair");
    viewport.setPointerCapture(e.pointerId);
  };

  const applyCropResizeAt = (x: number, y: number) => {
    const drag = dragRef.current;
    const canvas = canvasRef.current;
    if (!canvas || drag.mode !== "resize" || !drag.handle) return;
    const img = sourceRef.current;
    const system = cropSystemRef.current;
    // Fixed Size / Fixed Ratio / presets: lock aspect from W÷H (or preset)
    // Output W×H inputs stay as the confirm target for Fixed Size
    const aspect =
      system === "free"
        ? null
        : img
          ? getCropAspect(
              img,
              system,
              cropFixedRef.current.w,
              cropFixedRef.current.h,
            )
          : cropFixedRef.current.w / Math.max(1, cropFixedRef.current.h);
    const next = resizeCropFromHandle(
      drag.origin,
      drag.handle,
      x,
      y,
      canvas.width,
      canvas.height,
      aspect,
    );
    setCrop(next);
    if (system === "fixed-ratio") {
      const fit = fitScaleRef.current || 1;
      const iw = Math.max(1, Math.round(next.w / fit));
      const ih = Math.max(1, Math.round(next.h / fit));
      setCropFixedW(iw);
      setCropFixedH(ih);
      cropFixedRef.current = { w: iw, h: ih };
    }
  };

  const beginCropHandleResize = (
    handle: CropHandle,
    e: React.PointerEvent<HTMLElement>,
  ) => {
    e.preventDefault();
    e.stopPropagation();
    if (!crop) return;
    pushHistory();
    const { x, y } = pointerPos(e);
    dragRef.current = {
      mode: "resize",
      startX: x,
      startY: y,
      origin: { ...crop },
      panOrigin: { ...panRef.current },
      handle,
    };
    setViewportCursor(HANDLE_CURSOR_CSS[handle]);
    // Capture on the handle itself — viewport capture throws when the
    // event target is a child button (InvalidStateError), which left
    // SE/SW/S drags dead after pointerdown.
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* window listeners below still drive the gesture */
    }
    setHint(
      cropSystemRef.current === "fixed-size"
        ? `Resize ${handle} · ratio locked · Enter confirms → ${cropFixedRef.current.w}×${cropFixedRef.current.h}`
        : `Resize ${handle} · drag handle`,
    );
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    const canvas = canvasRef.current;

    // Live cursor on crop handles / frame (inline style = reliable)
    if (!drag.mode && tool === "crop" && crop && !cropped && canvas) {
      const { x, y } = pointerPos(e);
      const pad = Math.max(18, 22 / zoomRef.current);
      const handle = hitTestCropHandle(crop, x, y, pad);
      if (handle) {
        setViewportCursor(HANDLE_CURSOR_CSS[handle]);
        return;
      }
      const inside =
        x >= crop.x &&
        x <= crop.x + crop.w &&
        y >= crop.y &&
        y <= crop.y + crop.h;
      setViewportCursor(inside ? "move" : "crosshair");
      return;
    }

    if (!drag.mode) return;

    if (drag.mode === "pan") {
      setPan({
        x: drag.panOrigin.x + (e.clientX - drag.startX),
        y: drag.panOrigin.y + (e.clientY - drag.startY),
      });
      return;
    }

    if (!canvas) return;
    const { x, y } = pointerPos(e);

    if (drag.mode === "text" && drag.textOrigin) {
      setTextLayer((prev) => ({
        ...prev,
        x: drag.textOrigin!.x + (x - drag.startX),
        y: drag.textOrigin!.y + (y - drag.startY),
      }));
      return;
    }

    if (drag.mode === "paint") {
      const last = drag.lastPaint ?? { x: drag.startX, y: drag.startY };
      strokePaint(x, y, last);
      drag.lastPaint = { x, y };
      return;
    }

    if (drag.mode === "resize" && drag.handle) {
      applyCropResizeAt(x, y);
      return;
    }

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
      const img = sourceRef.current;
      let x0 = Math.min(drag.startX, x);
      let y0 = Math.min(drag.startY, y);
      let w = Math.abs(x - drag.startX);
      let h = Math.abs(y - drag.startY);
      const aspect = img
        ? getCropAspect(
            img,
            cropSystemRef.current,
            cropFixedRef.current.w,
            cropFixedRef.current.h,
          )
        : null;
      if (aspect != null && w > 8 && h > 8) {
        if (w / h > aspect) {
          w = h * aspect;
        } else {
          h = w / aspect;
        }
        if (x >= drag.startX) x0 = drag.startX;
        else x0 = drag.startX - w;
        if (y >= drag.startY) y0 = drag.startY;
        else y0 = drag.startY - h;
      }
      if (w > 8 && h > 8) {
        const nx = Math.max(0, x0);
        const ny = Math.max(0, y0);
        setCrop({
          x: nx,
          y: ny,
          w: Math.min(canvas.width - nx, w),
          h: Math.min(canvas.height - ny, h),
        });
      }
    }
  };

  const onPointerUp = () => {
    const mode = dragRef.current.mode;
    dragRef.current.mode = null;
    dragRef.current.lastPaint = undefined;
    dragRef.current.handle = undefined;
    if (mode === "paint") {
      bakePaintLayer(() => {
        const snap = captureSnap();
        if (snap) persistHistory(snap, historyRef.current, futureRef.current);
      });
      return;
    }
    // Commit crop / move into undo + storage when gesture ends
    if (
      mode === "draw" ||
      mode === "move" ||
      mode === "pan" ||
      mode === "resize"
    ) {
      const snap = captureSnap();
      if (snap) persistHistory(snap, historyRef.current);
    }
  };

  const cancelCropSelection = useCallback(() => {
    setCrop(null);
    setCropped(false);
    setHint("Crop cancelled · select Crop again or draw a new frame");
    requestDraw();
  }, [requestDraw]);

  const applyCrop = useCallback(() => {
    const canvas = canvasRef.current;
    const img = sourceRef.current;
    if (!canvas || !img || !crop || crop.w < 4 || crop.h < 4) {
      setHint("Draw or adjust a crop first");
      return;
    }
    pushHistory();
    const sx = (crop.x / canvas.width) * img.naturalWidth;
    const sy = (crop.y / canvas.height) * img.naturalHeight;
    const sw = (crop.w / canvas.width) * img.naturalWidth;
    const sh = (crop.h / canvas.height) * img.naturalHeight;

    // Photopea Fixed Size: selection may be 777×777, output becomes W×H (e.g. 100×100)
    const fixedOut = cropSystemRef.current === "fixed-size";
    const outW = fixedOut
      ? Math.max(1, Math.round(cropFixedRef.current.w))
      : Math.max(1, Math.floor(sw));
    const outH = fixedOut
      ? Math.max(1, Math.round(cropFixedRef.current.h))
      : Math.max(1, Math.floor(sh));

    const out = document.createElement("canvas");
    out.width = outW;
    out.height = outH;
    const octx = out.getContext("2d");
    if (!octx) return;
    octx.imageSmoothingEnabled = true;
    octx.imageSmoothingQuality = "high";
    octx.drawImage(img, sx, sy, sw, sh, 0, 0, outW, outH);
    const croppedImg = new Image();
    croppedImg.onload = () => {
      sourceRef.current = croppedImg;
      setCrop(null);
      setCropped(true);
      setHasImage(true);
      setRasterDirty(true);
      initImageView(croppedImg);
      setHint(
        fixedOut
          ? `Cropped to Fixed Size ${outW}×${outH} · Enter / ✓ confirmed`
          : `Cropped ${outW}×${outH} · Ctrl+Z undo`,
      );
      requestDraw();
    };
    croppedImg.onerror = () => setHint("Crop failed — try again");
    croppedImg.src = out.toDataURL("image/png");
  }, [crop, initImageView, pushHistory, requestDraw]);

  const openSaveDialog = () => {
    if (!hasImage || !sourceRef.current) return;
    setSaveSession((n) => n + 1);
    setSaveOpen(true);
  };

  // Enter confirms crop · Escape cancels selection (Photopea-style)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (
        t &&
        (t.tagName === "INPUT" ||
          t.tagName === "TEXTAREA" ||
          t.isContentEditable)
      ) {
        return;
      }
      if (tool !== "crop" || cropped || !crop) return;
      if (e.key === "Enter") {
        e.preventDefault();
        applyCrop();
        return;
      }
      if (e.key === "Escape") {
        e.preventDefault();
        cancelCropSelection();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [tool, cropped, crop, applyCrop, cancelCropSelection]);

  const removeBg = () => {
    const img = sourceRef.current;
    if (!img) return;
    const cutout = removeBackgroundBasic(img, 52);
    // Detect no-op / aborted flood (same opaque pixels as source)
    const probe = cutout.getContext("2d");
    let changed = true;
    if (probe) {
      try {
        const a = document.createElement("canvas");
        a.width = Math.min(48, img.naturalWidth);
        a.height = Math.min(48, img.naturalHeight);
        const actx = a.getContext("2d");
        if (actx) {
          actx.drawImage(img, 0, 0, a.width, a.height);
          const before = actx.getImageData(0, 0, a.width, a.height).data;
          const after = probe.getImageData(0, 0, a.width, a.height).data;
          changed = false;
          for (let i = 3; i < before.length; i += 16) {
            if (before[i] !== after[i]) {
              changed = true;
              break;
            }
          }
        }
      } catch {
        changed = true;
      }
    }
    if (!changed) {
      setHint("BG remove skipped — photo needs a clearer edge / subject");
      return;
    }
    pushHistory();
    const next = new Image();
    next.onload = () => {
      sourceRef.current = next;
      setBgRemoved(true);
      setCropped(false);
      initImageView(next);
      setHint("Basic BG removed — Ctrl+Z to undo");
      requestDraw();
    };
    next.src = cutout.toDataURL("image/png");
  };

  const commitText = useCallback(() => {
    const canvas = canvasRef.current;
    const img = sourceRef.current;
    const layer = textLayerRef.current;
    if (!canvas || !img || !layer.active || !layer.content.trim()) {
      setHint("Add text first · Type tool + Character panel");
      return;
    }
    pushHistory();
    const fit = getFitScale(img);
    const out = document.createElement("canvas");
    out.width = img.naturalWidth;
    out.height = img.naturalHeight;
    const octx = out.getContext("2d");
    if (!octx) return;
    // Bake current grade + live text into the pixel layer
    paintBase(octx, out.width, out.height);
    const scale = fit > 0 ? 1 / fit : 1;
    const baked: TextLayer = {
      ...layer,
      x: layer.x * scale,
      y: layer.y * scale,
      size: Math.max(10, Math.round(layer.size * scale)),
    };
    paintTextLayer(octx, baked, { box: false });
    const next = new Image();
    next.onload = () => {
      sourceRef.current = next;
      setTextLayer((prev) => ({ ...prev, active: false }));
      setHasImage(true);
      setCropped(false);
      setBgRemoved(false);
      setRasterDirty(true);
      setPaletteId("original");
      setBrightness(0);
      setContrast(0);
      initImageView(next);
      setHint("Text committed · Ctrl+Z to undo");
      requestDraw();
    };
    next.src = out.toDataURL("image/png");
  }, [
    getFitScale,
    initImageView,
    paintBase,
    paintTextLayer,
    pushHistory,
    requestDraw,
  ]);

  const selectTool = (id: string) => {
    setTool(id);
    const img = sourceRef.current;
    const canvas = canvasRef.current;
    // Auto crop only when Crop tool is selected — never leave crop “always on”
    if (id === "crop") {
      if (img) {
        setCropped(false);
        setCrop(makeCropFromSystem(img));
      }
      setHint(
        cropSystemRef.current === "fixed-size"
          ? `Crop · Fixed Size ${cropFixedRef.current.w}×${cropFixedRef.current.h} · select area · Enter confirms`
          : "Crop · resize handles · Enter confirms · Esc cancels",
      );
    } else if (id === "move") {
      setHint("Move ✓ · drag to reposition · options on the right");
    } else if (id === "pan") {
      setHint("Pan ✓ · drag canvas view (Space also pans)");
    } else if (id === "zoom") {
      setHint("Zoom ✓ · click/wheel in · Alt = zoom out");
    } else if (id === "type") {
      if (img && canvas && !textLayerRef.current.active) {
        setTextLayer((prev) => ({
          ...prev,
          active: true,
          content: prev.content || "Your text",
          x: canvas.width / 2,
          y: Math.max(24, canvas.height * 0.18),
        }));
      }
      setHint("Type ✓ · float box on image · Character + Image edit on right");
      queueMicrotask(() => textInputRef.current?.focus());
    } else if (id === "brush") {
      setHint("Brush ✓ · drag on the photo to paint · settings on the right");
    } else if (id === "eraser") {
      setHint("Eraser ✓ · drag to erase paint on top of the image");
    } else if (id === "eyedropper") {
      setHint("Eyedropper ✓ · click image to sample color");
    } else {
      setHint(`${id} · options on the right panel`);
    }
  };

  const panMode = spaceHeld || tool === "pan";
  const moveMode = tool === "move";
  const zoomCursorClass =
    tool === "zoom"
      ? zoomOutCursor
        ? "demo-cursor-zoom-out"
        : "demo-cursor-zoom-in"
      : "";
  const cursorClass = panMode
    ? "cursor-grab"
    : moveMode
      ? "cursor-move"
      : tool === "zoom"
        ? ""
        : tool === "type"
          ? "cursor-text"
          : tool === "brush" || tool === "eraser" || tool === "eyedropper"
            ? "cursor-crosshair"
            : tool === "crop" && !cropped
              ? "" // crop cursors applied via viewport.style in pointer move
              : "cursor-default";

  const toolTitle =
    (
      {
        move: "Move tool",
        crop: "Crop tool",
        brush: "Brush tool",
        eraser: "Eraser tool",
        eyedropper: "Eyedropper",
        type: "Type tool",
        pan: "Pan tool",
        zoom: "Zoom tool",
      } as Record<string, string>
    )[tool] ?? "Tool";

  const openDocFromStock = (stockId: string, label: string) => {
    const photo = stockPhotos.find((p) => p.id === stockId);
    if (!photo) return;

    // Blank / empty active tab: fill it instead of opening another document
    const active = docs.find((d) => d.id === activeDocId);
    if (active && (active.blank || !hasImage)) {
      setDocs((prev) =>
        prev.map((d) =>
          d.id === activeDocId
            ? {
                ...d,
                blank: false,
                stockId,
                title: `${label}.jpg`,
                minimized: false,
              }
            : d,
        ),
      );
      loadFromSrc(photo.src, photo.id);
      return;
    }

    const existing = docs.find((d) => d.stockId === stockId && !d.minimized);
    if (existing) {
      setActiveDocId(existing.id);
      setDocs((prev) =>
        prev.map((d) =>
          d.id === existing.id ? { ...d, minimized: false } : d,
        ),
      );
      loadFromSrc(photo.src, photo.id);
      return;
    }
    if (docs.length >= 6) return;
    docSeqRef.current += 1;
    const id = `ps-${stockId}-${docSeqRef.current}`;
    setDocs((prev) => [
      ...prev.map((d) => ({ ...d, minimized: false })),
      { id, title: `${label}.jpg`, stockId, minimized: false },
    ]);
    setActiveDocId(id);
    loadFromSrc(photo.src, photo.id);
  };

  const openBlankCanvas = useCallback(() => {
    if (sourceRef.current) pushHistory();
    sourceRef.current = null;
    setHasImage(false);
    setActiveStock("");
    setCrop(null);
    setCropped(false);
    setBgRemoved(false);
    setBrightness(0);
    setContrast(0);
    setPaletteId("original");
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setTool("move");
    setRasterDirty(false);
    paintLayerRef.current = null;
    const canvas = canvasRef.current;
    if (canvas) {
      // Transparent canvas so Photoshop-style checkerboard shows through
      canvas.width = 640;
      canvas.height = 480;
      const ctx = canvas.getContext("2d");
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }
    setHint("Blank · transparent canvas · Upload or pick a stock image");
  }, [pushHistory]);

  const openNewDoc = () => {
    if (docs.length >= 6) return;
    docSeqRef.current += 1;
    const id = `ps-new-${docSeqRef.current}`;
    const title = `Untitled-${docs.length + 1}.psd`;
    setDocs((prev) => [
      ...prev.map((d) => ({ ...d, minimized: false })),
      {
        id,
        title,
        stockId: "",
        minimized: false,
        blank: true,
      },
    ]);
    setActiveDocId(id);
    openBlankCanvas();
  };

  const resetAdjustments = useCallback(() => {
    if (brightness !== 0 || contrast !== 0 || paletteId !== "original") {
      pushHistory();
    }
    setBrightness(0);
    setContrast(0);
    setPaletteId("original");
    setHint("Reset · Original palette · brightness & contrast 0");
  }, [brightness, contrast, paletteId, pushHistory]);

  const actualPercent = Math.round(zoom * fitScale * 100);

  return (
    <div className="vip-photoshop overflow-hidden rounded-sm border border-white/10 bg-[var(--vip-deep)] text-white shadow-[0_0_60px_var(--vip-glow)]">
      <div className="demo-topbar flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-3 py-2.5 md:px-4">
        <div className="flex min-w-0 flex-wrap items-center gap-3">
          <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-sm bg-[#31a8ff]/20 font-[family-name:var(--font-display)] text-sm text-[#31a8ff]">
            Ps
          </span>
          <div className="min-w-0">
            <p className="text-xs uppercase tracking-[0.22em] text-[#31a8ff]">
              Photoshop demo
            </p>
            <p className="truncate text-sm text-white/70">
              Space move · Ctrl zoom in · Alt zoom out
            </p>
          </div>
          {switcher ? (
            <DemoEditorSwitch
              tab={switcher.tab}
              onChange={switcher.onChange}
              accent="#31a8ff"
            />
          ) : null}
        </div>
        <div className="flex flex-wrap gap-2">
          <UndoRedoButtons
            accent="#31a8ff"
            canUndo={canUndo}
            canRedo={canRedo}
            onUndo={undoEdit}
            onRedo={redoEdit}
          />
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
          {tool === "crop" && crop && !cropped ? (
            <div className="flex items-center overflow-hidden rounded-sm border border-white/15">
              <button
                type="button"
                title="Cancel crop (Esc)"
                aria-label="Cancel crop"
                onClick={cancelCropSelection}
                className="flex size-8 items-center justify-center text-white/70 transition hover:bg-white/10 hover:text-white"
              >
                <svg viewBox="0 0 16 16" className="size-3.5" fill="none" aria-hidden>
                  <path
                    d="M4 4l8 8M12 4 4 12"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
              <button
                type="button"
                title="Confirm crop (Enter)"
                aria-label="Confirm crop"
                onClick={applyCrop}
                className="flex size-8 items-center justify-center border-l border-white/15 text-[#31a8ff] transition hover:bg-[#31a8ff]/15"
              >
                <svg viewBox="0 0 16 16" className="size-3.5" fill="none" aria-hidden>
                  <path
                    d="M3.5 8.2 6.6 11.2 12.5 4.8"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </div>
          ) : (
            <MagneticButton
              onClick={applyCrop}
              disabled={!hasImage || !crop || cropped}
              variant="stroke"
              className="px-3 py-2 text-xs tracking-wide"
            >
              Apply crop
            </MagneticButton>
          )}
          <MagneticButton
            onClick={openSaveDialog}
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

      <DemoDocumentTabs
        accent="#31a8ff"
        tabs={docs.map((d) => ({
          id: d.id,
          title: d.title,
          minimized: d.minimized,
        }))}
        activeId={activeDocId}
        onSelect={(id) => {
          const doc = docs.find((d) => d.id === id);
          if (!doc) return;
          setDocs((prev) =>
            prev.map((d) =>
              d.id === id ? { ...d, minimized: false } : d,
            ),
          );
          setActiveDocId(id);
          if (doc.blank || !doc.stockId) {
            openBlankCanvas();
            return;
          }
          const photo = stockPhotos.find((p) => p.id === doc.stockId);
          if (photo) loadFromSrc(photo.src, photo.id, { skipHistory: true });
        }}
        onClose={(id) => {
          if (docs.length <= 1) return;
          const next = docs.filter((d) => d.id !== id);
          setDocs(next);
          if (activeDocId === id) {
            const fallback = next.find((d) => !d.minimized) ?? next[0];
            setActiveDocId(fallback.id);
            if (fallback.blank || !fallback.stockId) {
              openBlankCanvas();
              return;
            }
            const photo = stockPhotos.find((p) => p.id === fallback.stockId);
            if (photo) loadFromSrc(photo.src, photo.id, { skipHistory: true });
          }
        }}
        onMinimize={(id) => {
          setDocs((prev) =>
            prev.map((d) => (d.id === id ? { ...d, minimized: true } : d)),
          );
          if (activeDocId === id) {
            const next = docs.find((d) => d.id !== id && !d.minimized);
            if (next) {
              setActiveDocId(next.id);
              if (next.blank || !next.stockId) {
                openBlankCanvas();
                return;
              }
              const photo = stockPhotos.find((p) => p.id === next.stockId);
              if (photo) loadFromSrc(photo.src, photo.id, { skipHistory: true });
            }
          }
        }}
        onRestore={(id) => {
          const doc = docs.find((d) => d.id === id);
          if (!doc) return;
          setDocs((prev) =>
            prev.map((d) =>
              d.id === id ? { ...d, minimized: false } : d,
            ),
          );
          setActiveDocId(id);
          if (doc.blank || !doc.stockId) {
            openBlankCanvas();
            return;
          }
          const photo = stockPhotos.find((p) => p.id === doc.stockId);
          if (photo) loadFromSrc(photo.src, photo.id, { skipHistory: true });
        }}
        onNew={openNewDoc}
        newLabel="Blank"
      />

      <div className="demo-subbar flex items-center border-b border-white/10 px-3 md:px-4">
        <div className="flex w-full flex-wrap items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#31a8ff]/80">
              Stock images
            </p>
            <div className="mt-1.5 flex gap-2 overflow-x-auto pb-0.5">
              {stockPhotos.map((photo) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => openDocFromStock(photo.id, photo.label)}
                  className={`relative h-12 w-[4.5rem] shrink-0 overflow-hidden border ${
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
              title="Fit to view and center"
            >
              Fit
            </button>
            <button
              type="button"
              onClick={centerView}
              className="border-l border-white/10 px-2.5 py-1.5 text-[10px] uppercase tracking-wider text-white/55 hover:text-white"
              title="Center image"
            >
              Center
            </button>
          </div>
        </div>
      </div>

      <div className="demo-main flex min-h-0 flex-1 flex-col xl:flex-row">
        <div className="flex min-h-0 min-w-0 flex-1">
          <DemoToolRail
            accent="#31a8ff"
            groups={photoshopToolGroups}
            active={tool}
            onSelect={selectTool}
          />
          <div className="grid min-h-0 min-w-0 flex-1 gap-0 lg:grid-cols-[1fr_220px]">
            <div className="demo-canvas-pad relative z-[1] flex min-h-0 min-w-0 flex-col bg-[#2b2b2b] p-2 md:p-3">
              {allMinimized || activeDoc?.minimized ? (
                <div className="demo-viewport relative flex flex-col items-center justify-center gap-3 border border-white/10 bg-[#1e1e1e] text-center">
                  <p className="rounded-sm bg-black/55 px-3 py-1.5 text-sm text-white/85">
                    Document minimized
                  </p>
                  <p className="rounded-sm bg-black/45 px-2 py-1 text-[11px] uppercase tracking-[0.18em] text-white/70">
                    Click a tab or + New file to restore
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      const id = docs[0]?.id ?? activeDocId;
                      setDocs((prev) =>
                        prev.map((d) =>
                          d.id === id ? { ...d, minimized: false } : d,
                        ),
                      );
                      setActiveDocId(id);
                    }}
                    className="border border-[#31a8ff]/50 px-3 py-1.5 text-xs text-[#31a8ff]"
                  >
                    Restore
                  </button>
                </div>
              ) : (
                <div
                  ref={viewportRef}
                  className={`demo-viewport relative flex items-center justify-center overflow-hidden border border-white/10 bg-[#1e1e1e] ${zoomCursorClass} ${cursorClass} ${panMode ? "active:cursor-grabbing" : ""}`}
                  onPointerEnter={() => {
                    hoverRef.current = true;
                    if (tool === "crop" && !cropped) {
                      setViewportCursor(
                        cropSystemRef.current === "fixed-size"
                          ? "move"
                          : "crosshair",
                      );
                    }
                  }}
                  onPointerLeave={() => {
                    hoverRef.current = false;
                    if (viewportRef.current) {
                      viewportRef.current.style.cursor = "";
                      cropCursorRef.current = "";
                    }
                  }}
                  onPointerDown={onPointerDown}
                  onPointerMove={onPointerMove}
                  onPointerUp={onPointerUp}
                  onPointerCancel={onPointerUp}
                >
                  <div
                    className="relative origin-center will-change-transform"
                    style={{
                      transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                      cursor: "inherit",
                    }}
                  >
                    <canvas
                      ref={canvasRef}
                      className="demo-doc-canvas block max-w-none touch-none"
                      style={{ cursor: "inherit" }}
                    />
                    {tool === "crop" && crop && !cropped ? (
                      <div
                        className="pointer-events-none absolute z-20"
                        style={{
                          left: crop.x,
                          top: crop.y,
                          width: Math.max(1, crop.w),
                          height: Math.max(1, crop.h),
                        }}
                      >
                        {CROP_HANDLE_LAYOUT.map((h) => (
                          <button
                            key={h.id}
                            type="button"
                            aria-label={`Resize crop ${h.id}`}
                            title={`Resize ${h.id}`}
                            className="pointer-events-auto absolute z-30 size-6 border-2 border-[#31a8ff] bg-white shadow-[0_0_0_1px_rgba(0,0,0,0.45)] hover:brightness-110"
                            style={{
                              left: h.left,
                              top: h.top,
                              transform: h.transform,
                              cursor: HANDLE_CURSOR_CSS[h.id],
                              touchAction: "none",
                            }}
                            onPointerDown={(e) =>
                              beginCropHandleResize(h.id, e)
                            }
                            onPointerMove={(e) => {
                              if (
                                dragRef.current.mode !== "resize" ||
                                dragRef.current.handle !== h.id
                              ) {
                                return;
                              }
                              const { x, y } = pointerPos(e);
                              applyCropResizeAt(x, y);
                            }}
                            onPointerUp={onPointerUp}
                            onPointerCancel={onPointerUp}
                          />
                        ))}
                      </div>
                    ) : null}
                    {tool === "type" && textLayer.active && hasImage ? (
                      <div
                        className="absolute z-20"
                        style={{
                          left: textLayer.x,
                          top: textLayer.y,
                          transform:
                            textLayer.align === "center"
                              ? "translateX(-50%)"
                              : textLayer.align === "right"
                                ? "translateX(-100%)"
                                : undefined,
                        }}
                        onPointerDown={(e) => {
                          // Keep typing / move-handle working; don't pan the canvas
                          e.stopPropagation();
                        }}
                      >
                        <button
                          type="button"
                          aria-label="Move text"
                          title="Drag to move text"
                          className="absolute -left-3 -top-3 z-10 flex size-5 cursor-move items-center justify-center rounded-sm border border-[#31a8ff] bg-[#031018] text-[#31a8ff]"
                          onPointerDown={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            const viewport = viewportRef.current;
                            if (!viewport) return;
                            const { x, y } = pointerPos(e);
                            dragRef.current = {
                              mode: "text",
                              startX: x,
                              startY: y,
                              origin: crop ?? { x: 0, y: 0, w: 0, h: 0 },
                              panOrigin: { ...panRef.current },
                              textOrigin: {
                                x: textLayerRef.current.x,
                                y: textLayerRef.current.y,
                              },
                            };
                            viewport.setPointerCapture(e.pointerId);
                          }}
                        >
                          <svg
                            viewBox="0 0 16 16"
                            className="size-3"
                            fill="currentColor"
                          >
                            <path d="M8 1.5 6 4h4L8 1.5ZM8 14.5 10 12H6l2 2.5ZM1.5 8 4 6v4L1.5 8ZM14.5 8 12 10V6l2.5 2Z" />
                          </svg>
                        </button>
                        <textarea
                          ref={textInputRef}
                          value={textLayer.content}
                          rows={Math.min(
                            4,
                            Math.max(1, textLayer.content.split("\n").length),
                          )}
                          spellCheck={false}
                          aria-label="Edit text on image"
                          placeholder="Type on image…"
                          onChange={(e) =>
                            setTextLayer((prev) => ({
                              ...prev,
                              active: true,
                              content: e.target.value.slice(0, 120),
                            }))
                          }
                          onKeyDown={(e) => {
                            // Enter commits with Ctrl/Cmd; plain Enter makes a new line
                            if (
                              (e.key === "Enter" && (e.metaKey || e.ctrlKey)) ||
                              e.key === "Escape"
                            ) {
                              e.preventDefault();
                              if (e.key === "Escape") {
                                setHint("Type · keep editing or Commit on right");
                                return;
                              }
                              commitText();
                            }
                          }}
                          className="demo-ps-float-type block min-w-[7rem] max-w-[18rem] resize-none overflow-hidden rounded-sm border border-dashed border-[#31a8ff] bg-[#00080e]/55 px-2 py-1 shadow-[0_0_0_1px_rgba(49,168,255,0.25)] outline-none backdrop-blur-[2px] placeholder:text-white/35"
                          style={{
                            fontSize: textLayer.size,
                            fontWeight: textLayer.weight,
                            color: textLayer.color,
                            textAlign: textLayer.align,
                            lineHeight: 1.2,
                            caretColor: textLayer.color,
                            fontFamily:
                              '"Segoe UI", system-ui, sans-serif',
                          }}
                        />
                        <div className="mt-1 flex items-center gap-1.5">
                          <span className="rounded-sm bg-[#31a8ff]/20 px-1.5 py-0.5 text-[9px] uppercase tracking-wider text-[#31a8ff]">
                            Live type
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              commitText();
                            }}
                            className="rounded-sm bg-[#31a8ff] px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-[#041018]"
                          >
                            Commit
                          </button>
                        </div>
                      </div>
                    ) : null}
                  </div>
                  {!hasImage ? (
                    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2 px-4 text-center">
                      <p className="rounded-sm bg-black/55 px-3 py-1.5 text-sm text-white/90 shadow-sm">
                        Blank document · transparent
                      </p>
                      <p className="rounded-sm bg-black/45 px-2.5 py-1 text-[11px] uppercase tracking-[0.16em] text-white/75">
                        Upload or pick a stock image to edit
                      </p>
                    </div>
                  ) : null}
                  {tool === "type" && textLayer.active ? (
                    <span className="pointer-events-none absolute left-3 top-3 rounded-sm bg-[#31a8ff]/20 px-2 py-1 text-[10px] uppercase tracking-wider text-[#31a8ff]">
                      Type on image · Character settings on the right
                    </span>
                  ) : tool === "zoom" ? (
                    <span className="pointer-events-none absolute left-3 top-3 rounded-sm bg-[#31a8ff]/20 px-2 py-1 text-[10px] uppercase tracking-wider text-[#31a8ff]">
                      {zoomOutCursor
                        ? "Zoom out · Alt"
                        : "Zoom in · hold Alt to zoom out"}
                    </span>
                  ) : spaceHeld ? (
                    <span className="pointer-events-none absolute left-3 top-3 rounded-sm bg-[#31a8ff]/20 px-2 py-1 text-[10px] uppercase tracking-wider text-[#31a8ff]">
                      Move image · Space
                    </span>
                  ) : (
                    <span className="pointer-events-none absolute inset-x-0 bottom-2 text-center text-[10px] uppercase tracking-[0.16em] text-white/40">
                      {hint}
                    </span>
                  )}
                </div>
              )}
            </div>

            <aside className="demo-inspector-panel border-t border-white/10 bg-black/35 lg:border-l lg:border-t-0">
              <SoftScrollPanel accent="#31a8ff" className="p-4">
                <div className="space-y-5">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.2em] text-white/40">
                      Options
                    </p>
                    <p className="mt-1 text-sm font-medium text-[#31a8ff]">
                      {toolTitle}
                    </p>
                  </div>

                  {tool === "type" ? (
                    <div className="space-y-4 border border-[#31a8ff]/35 bg-[#031018] p-3">
                      <p className="text-[11px] uppercase tracking-[0.2em] text-[#31a8ff]">
                        Character
                      </p>
                      <p className="text-[11px] leading-relaxed text-white/65">
                        Type in the floating box on the photo — same idea as
                        Photoshop Type. Style it here, then Commit.
                      </p>
                      <div className="rounded-sm border border-white/10 bg-black/25 px-2.5 py-2">
                        <p className="text-[10px] uppercase tracking-[0.16em] text-white/40">
                          On image
                        </p>
                        <p className="mt-1 truncate font-mono text-sm text-white/85">
                          {textLayer.content || "Type on image…"}
                        </p>
                      </div>
                      <label className="block text-[11px] uppercase tracking-[0.16em] text-white/55">
                        Size {textLayer.size}px
                        <input
                          type="range"
                          min={14}
                          max={96}
                          value={textLayer.size}
                          onChange={(e) =>
                            setTextLayer((prev) => ({
                              ...prev,
                              size: Number(e.target.value),
                              active: true,
                            }))
                          }
                          className="mt-2 w-full accent-[#31a8ff]"
                        />
                      </label>
                      <label className="block text-[11px] uppercase tracking-[0.16em] text-white/55">
                        Color
                        <span className="mt-2 flex items-center gap-2">
                          <input
                            type="color"
                            value={textLayer.color}
                            onChange={(e) =>
                              setTextLayer((prev) => ({
                                ...prev,
                                color: e.target.value,
                                active: true,
                              }))
                            }
                            className="h-8 w-10 cursor-pointer border border-white/15 bg-transparent"
                          />
                          <span className="font-mono text-[11px] text-white/70">
                            {textLayer.color}
                          </span>
                        </span>
                      </label>
                      <div>
                        <p className="text-[11px] uppercase tracking-[0.16em] text-white/55">
                          Weight
                        </p>
                        <div className="mt-2 grid grid-cols-2 gap-1.5">
                          {(["normal", "bold"] as const).map((w) => (
                            <button
                              key={w}
                              type="button"
                              onClick={() =>
                                setTextLayer((prev) => ({
                                  ...prev,
                                  weight: w,
                                  active: true,
                                }))
                              }
                              className={`px-2 py-1.5 text-[11px] capitalize ${
                                textLayer.weight === w
                                  ? "bg-[#31a8ff] text-[#041018]"
                                  : "border border-white/15 text-white/75"
                              }`}
                            >
                              {w}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <p className="text-[11px] uppercase tracking-[0.16em] text-white/55">
                          Align
                        </p>
                        <div className="mt-2 grid grid-cols-3 gap-1.5">
                          {(["left", "center", "right"] as const).map((a) => (
                            <button
                              key={a}
                              type="button"
                              onClick={() =>
                                setTextLayer((prev) => ({
                                  ...prev,
                                  align: a,
                                  active: true,
                                }))
                              }
                              className={`px-1 py-1.5 text-[10px] uppercase tracking-wide ${
                                textLayer.align === a
                                  ? "bg-[#31a8ff] text-[#041018]"
                                  : "border border-white/15 text-white/75"
                              }`}
                            >
                              {a}
                            </button>
                          ))}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={commitText}
                        disabled={!textLayer.active || !textLayer.content.trim()}
                        className="w-full border border-[#31a8ff]/60 bg-[#31a8ff]/15 px-3 py-2 text-[11px] uppercase tracking-wider text-[#31a8ff] disabled:opacity-40"
                      >
                        Commit text
                      </button>
                      <ul className="space-y-1 text-[10px] leading-relaxed text-white/45">
                        <li>1. Click photo to place type</li>
                        <li>2. Type in the floating field</li>
                        <li>3. Drag the blue handle to move</li>
                        <li>4. Commit to bake into the image</li>
                      </ul>
                    </div>
                  ) : null}

                  {tool === "crop" ? (
                    <div className="space-y-3">
                      <p className="text-[11px] uppercase tracking-[0.18em] text-white/55">
                        Crop system
                      </p>
                      <label className="block text-[10px] uppercase tracking-[0.14em] text-white/40">
                        Mode
                        <select
                          value={cropSystem}
                            onChange={(e) => {
                            const next = e.target.value as CropSystem;
                            setCropSystem(next);
                            cropSystemRef.current = next;
                            const img = sourceRef.current;
                            if (img) {
                              setCropped(false);
                              setCrop(makeCropFromSystem(img, next));
                            }
                            setViewportCursor("crosshair");
                            setHint(
                              next === "fixed-size"
                                ? `Fixed Size ${cropFixedRef.current.w}×${cropFixedRef.current.h} · select any size at that ratio · Enter confirms → output ${cropFixedRef.current.w}×${cropFixedRef.current.h}`
                                : "Crop · hover corners/edges — resize · Enter confirms · Esc cancels",
                            );
                          }}
                          className="mt-1.5 w-full border border-white/15 bg-[#0a1520] px-2 py-1.5 text-[11px] text-white outline-none focus:border-[#31a8ff]/60"
                        >
                          {CROP_SYSTEM_OPTIONS.map((opt) => (
                            <option key={opt.id} value={opt.id}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </label>

                      <div className="flex items-end gap-1.5">
                        <label className="min-w-0 flex-1 text-[10px] uppercase tracking-[0.14em] text-white/40">
                          W
                          <input
                            type="number"
                            min={1}
                            max={8000}
                            value={cropFixedW}
                            onChange={(e) => {
                              const w = Math.max(
                                1,
                                Number(e.target.value) || 1,
                              );
                              setCropFixedW(w);
                              cropFixedRef.current = {
                                ...cropFixedRef.current,
                                w,
                              };
                              if (
                                cropSystem === "fixed-size" ||
                                cropSystem === "fixed-ratio"
                              ) {
                                const img = sourceRef.current;
                                if (img) {
                                  setCropped(false);
                                  setCrop(
                                    makeCropFromSystem(
                                      img,
                                      cropSystem,
                                      w,
                                      cropFixedH,
                                    ),
                                  );
                                }
                              }
                            }}
                            className="mt-1 w-full border border-white/15 bg-[#0a1520] px-2 py-1.5 font-mono text-[11px] text-white outline-none focus:border-[#31a8ff]/60"
                          />
                        </label>
                        <button
                          type="button"
                          title="Swap W ↔ H"
                          aria-label="Swap width and height"
                          onClick={() => {
                            const w = cropFixedH;
                            const h = cropFixedW;
                            setCropFixedW(w);
                            setCropFixedH(h);
                            cropFixedRef.current = { w, h };
                            const img = sourceRef.current;
                            if (
                              img &&
                              (cropSystem === "fixed-size" ||
                                cropSystem === "fixed-ratio")
                            ) {
                              setCropped(false);
                              setCrop(
                                makeCropFromSystem(img, cropSystem, w, h),
                              );
                            }
                          }}
                          className="mb-0.5 flex size-8 shrink-0 items-center justify-center border border-white/15 text-white/60 hover:border-[#31a8ff]/50 hover:text-[#31a8ff]"
                        >
                          <svg viewBox="0 0 16 16" className="size-3.5" fill="none" aria-hidden>
                            <path
                              d="M5 4h6M9 2l2 2-2 2M11 12H5M7 10l-2 2 2 2"
                              stroke="currentColor"
                              strokeWidth="1.4"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </button>
                        <label className="min-w-0 flex-1 text-[10px] uppercase tracking-[0.14em] text-white/40">
                          H
                          <input
                            type="number"
                            min={1}
                            max={8000}
                            value={cropFixedH}
                            onChange={(e) => {
                              const h = Math.max(
                                1,
                                Number(e.target.value) || 1,
                              );
                              setCropFixedH(h);
                              cropFixedRef.current = {
                                ...cropFixedRef.current,
                                h,
                              };
                              if (
                                cropSystem === "fixed-size" ||
                                cropSystem === "fixed-ratio"
                              ) {
                                const img = sourceRef.current;
                                if (img) {
                                  setCropped(false);
                                  setCrop(
                                    makeCropFromSystem(
                                      img,
                                      cropSystem,
                                      cropFixedW,
                                      h,
                                    ),
                                  );
                                }
                              }
                            }}
                            className="mt-1 w-full border border-white/15 bg-[#0a1520] px-2 py-1.5 font-mono text-[11px] text-white outline-none focus:border-[#31a8ff]/60"
                          />
                        </label>
                      </div>

                      <p className="text-[10px] uppercase tracking-[0.14em] text-white/40">
                        Image size
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {CROP_SIZE_PRESETS.map((preset) => (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => {
                              setCropSystem("fixed-size");
                              cropSystemRef.current = "fixed-size";
                              setCropFixedW(preset.w);
                              setCropFixedH(preset.h);
                              cropFixedRef.current = {
                                w: preset.w,
                                h: preset.h,
                              };
                              const img = sourceRef.current;
                              if (img) {
                                setCropped(false);
                                setCrop(
                                  makeCropFromSystem(
                                    img,
                                    "fixed-size",
                                    preset.w,
                                    preset.h,
                                  ),
                                );
                              }
                              setHint(
                                `Fixed Size ${preset.w}×${preset.h} · select area · Enter → ${preset.w}×${preset.h}`,
                              );
                            }}
                            className={`px-2 py-1.5 text-[10px] tracking-wide ${
                              cropSystem === "fixed-size" &&
                              cropFixedW === preset.w &&
                              cropFixedH === preset.h
                                ? "bg-[#31a8ff] text-[#041018]"
                                : "border border-white/15 text-white/75 hover:border-white/35"
                            }`}
                          >
                            {preset.label}
                          </button>
                        ))}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          title="Cancel (Esc)"
                          onClick={cancelCropSelection}
                          disabled={!crop || cropped}
                          className="flex size-8 items-center justify-center border border-white/15 text-white/70 disabled:opacity-40 hover:border-white/35 hover:text-white"
                        >
                          <svg viewBox="0 0 16 16" className="size-3.5" fill="none" aria-hidden>
                            <path
                              d="M4 4l8 8M12 4 4 12"
                              stroke="currentColor"
                              strokeWidth="1.6"
                              strokeLinecap="round"
                            />
                          </svg>
                        </button>
                        <button
                          type="button"
                          title="Confirm crop (Enter)"
                          onClick={applyCrop}
                          disabled={!crop || cropped}
                          className="flex h-8 flex-1 items-center justify-center gap-1.5 border border-[#31a8ff]/60 bg-[#31a8ff]/15 text-[10px] uppercase tracking-wider text-[#31a8ff] disabled:opacity-40"
                        >
                          <svg viewBox="0 0 16 16" className="size-3.5" fill="none" aria-hidden>
                            <path
                              d="M3.5 8.2 6.6 11.2 12.5 4.8"
                              stroke="currentColor"
                              strokeWidth="1.7"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                          Confirm
                        </button>
                      </div>

                      <p className="text-[10px] text-white/45">
                        {cropSystem === "fixed-size"
                          ? `W×H = output size. Select any ${cropFixedW}∶${cropFixedH} area (e.g. 777×777) · Enter / ✓ scales to ${cropFixedW}×${cropFixedH}`
                          : "Hover corners/edges to resize · Enter confirms · Esc cancels"}
                      </p>
                    </div>
                  ) : null}

                  {tool === "brush" || tool === "eraser" ? (
                    <div className="space-y-3">
                      <label className="block text-[11px] uppercase tracking-[0.16em] text-white/55">
                        Size {brushSize}px
                        <input
                          type="range"
                          min={4}
                          max={64}
                          value={brushSize}
                          onChange={(e) => setBrushSize(Number(e.target.value))}
                          className="mt-2 w-full accent-[#31a8ff]"
                        />
                      </label>
                      <label className="block text-[11px] uppercase tracking-[0.16em] text-white/55">
                        Opacity {brushOpacity}%
                        <input
                          type="range"
                          min={10}
                          max={100}
                          value={brushOpacity}
                          onChange={(e) =>
                            setBrushOpacity(Number(e.target.value))
                          }
                          className="mt-2 w-full accent-[#31a8ff]"
                        />
                      </label>
                      {tool === "brush" ? (
                        <label className="block text-[11px] uppercase tracking-[0.16em] text-white/55">
                          Color
                          <span className="mt-2 flex items-center gap-2">
                            <input
                              type="color"
                              value={brushColor}
                              onChange={(e) => setBrushColor(e.target.value)}
                              className="h-8 w-10 cursor-pointer border border-white/15 bg-transparent"
                            />
                            <span className="font-mono text-[11px] text-white/70">
                              {brushColor}
                            </span>
                          </span>
                        </label>
                      ) : null}
                      <p className="text-[10px] text-white/45">
                        Drag on the photo to paint on top · Ctrl+Z undoes a
                        stroke
                      </p>
                    </div>
                  ) : null}

                  {tool === "eyedropper" ? (
                    <div className="space-y-3">
                      <p className="text-[11px] uppercase tracking-[0.16em] text-white/55">
                        Sampled
                      </p>
                      <div className="flex items-center gap-3 border border-white/10 bg-black/30 px-3 py-2">
                        <span
                          className="size-8 border border-white/20"
                          style={{ background: sampleColor }}
                        />
                        <span className="font-mono text-sm text-white/80">
                          {sampleColor}
                        </span>
                      </div>
                      <p className="text-[10px] text-white/45">
                        Click the photo to sample · feeds Brush & Type color
                      </p>
                    </div>
                  ) : null}

                  {tool === "move" ? (
                    <div className="space-y-2 text-[11px] text-white/60">
                      <p>Drag on the canvas to reposition the image.</p>
                      <p>Hold Space for temporary move from any tool.</p>
                      <button
                        type="button"
                        onClick={centerView}
                        className="mt-1 border border-white/15 px-2 py-1.5 text-[10px] uppercase tracking-wider text-[#31a8ff]"
                      >
                        Center image
                      </button>
                    </div>
                  ) : null}

                  {tool === "pan" ? (
                    <div className="space-y-2 text-[11px] text-white/60">
                      <p>Drag to pan the view (not the pixels).</p>
                      <p>Middle-mouse or Space also pans.</p>
                    </div>
                  ) : null}

                  {tool === "zoom" ? (
                    <div className="space-y-3">
                      <p className="text-[11px] text-white/60">
                        Click to zoom in · Alt/Shift click to zoom out
                      </p>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => zoomByStep(-1)}
                          className="flex-1 border border-white/15 py-1.5 text-sm text-[#31a8ff]"
                        >
                          −
                        </button>
                        <button
                          type="button"
                          onClick={fitView}
                          className="flex-[1.4] border border-white/15 py-1.5 font-mono text-xs text-white/80"
                        >
                          {actualPercent}%
                        </button>
                        <button
                          type="button"
                          onClick={() => zoomByStep(1)}
                          className="flex-1 border border-white/15 py-1.5 text-sm text-[#31a8ff]"
                        >
                          +
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={fitView}
                        className="w-full border border-white/15 py-1.5 text-[10px] uppercase tracking-wider text-white/60"
                      >
                        Fit to view
                      </button>
                    </div>
                  ) : null}

                  {/* Image editing always available — learn color grade like Photoshop */}
                  <>
                      <div>
                        <p className="text-[11px] uppercase tracking-[0.22em] text-[#31a8ff]/80">
                          Image edit
                        </p>
                        <p className="mt-1 text-[10px] text-white/45">
                          Palettes & tone — try these while you learn Type
                        </p>
                        <p className="mt-3 text-[11px] uppercase tracking-[0.22em] text-[#31a8ff]/80">
                          Color palettes
                        </p>
                        <ul className="mt-3 space-y-2">
                          {photoPalettes.map((palette) => (
                            <li key={palette.id}>
                              <button
                                type="button"
                                onClick={() => {
                                  if (palette.id !== paletteId) pushHistory();
                                  setPaletteId(palette.id);
                                  if (palette.id === "original") {
                                    setBrightness(0);
                                    setContrast(0);
                                    setHint(
                                      "Original · brightness & contrast reset",
                                    );
                                  }
                                }}
                                className={`w-full border px-3 py-2 text-left ${
                                  paletteId === palette.id
                                    ? "border-[#31a8ff] bg-[#31a8ff]/15"
                                    : "border-white/10"
                                }`}
                              >
                                <span className="block text-sm">
                                  {palette.name}
                                </span>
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

                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[11px] uppercase tracking-[0.2em] text-[#31a8ff]/80">
                          Adjust
                        </p>
                        <button
                          type="button"
                          onClick={resetAdjustments}
                          className="border border-white/15 px-2 py-1 text-[10px] uppercase tracking-wider text-white/60 hover:border-[#31a8ff]/50 hover:text-[#31a8ff]"
                        >
                          Reset
                        </button>
                      </div>
                      <label className="block text-[11px] uppercase tracking-[0.2em] text-[#31a8ff]/80">
                        Brightness {brightness}
                        <input
                          type="range"
                          min={-40}
                          max={40}
                          value={brightness}
                          onPointerDown={() => pushHistory()}
                          onChange={(e) =>
                            setBrightness(Number(e.target.value))
                          }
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
                          onPointerDown={() => pushHistory()}
                          onChange={(e) => setContrast(Number(e.target.value))}
                          className="mt-2 w-full accent-[#31a8ff]"
                        />
                      </label>

                      <div className="border-t border-white/10 pt-3">
                        <p className="text-[11px] uppercase tracking-[0.2em] text-[#31a8ff]/80">
                          Save for web
                        </p>
                        <p className="mt-1 text-[10px] text-white/45">
                          Opens export popup · format · W×H · quality · file size
                        </p>
                        <button
                          type="button"
                          disabled={!hasImage}
                          onClick={openSaveDialog}
                          className="mt-3 w-full border border-[#31a8ff]/60 bg-[#31a8ff]/15 px-3 py-2 text-[11px] uppercase tracking-wider text-[#31a8ff] disabled:opacity-40"
                        >
                          Open save…
                        </button>
                      </div>
                  </>
                </div>
              </SoftScrollPanel>
            </aside>
          </div>
        </div>
        <DemoServiceAside tool="photoshop" />
      </div>
      <DemoServiceBottom tool="photoshop" />

      {saveOpen ? (
        <SaveForWebDialog
          key={saveSession}
          open={saveOpen}
          onClose={() => setSaveOpen(false)}
          sourceWidth={imageNatural.w}
          sourceHeight={imageNatural.h}
          renderSource={(ctx, w, h) => {
            paintBase(ctx, w, h);
          }}
          defaultName="asif-photoshop-edit"
          onSaved={({ width, height, format }) => {
            setHint(
              `Saved ${width}×${height} · ${format.toUpperCase()} — ready for the web`,
            );
          }}
        />
      ) : null}
    </div>
  );
}
