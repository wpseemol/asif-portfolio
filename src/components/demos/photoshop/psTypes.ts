export type CropRect = { x: number; y: number; w: number; h: number };

export type TextLayer = {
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

export const DEFAULT_TEXT: TextLayer = {
  content: "Your text",
  size: 42,
  color: "#ffffff",
  weight: "bold",
  align: "center",
  x: 0,
  y: 0,
  active: false,
};

export type PsSnap = {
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

export const PS_STORAGE_KEY = "photoshop-v1";
export const MIN_ZOOM = 0.25;
export const MAX_ZOOM = 8;
export const MAX_UNDO = 15;

/** Photopea-style crop systems */
export type CropSystem =
  | "free"
  | "fixed-ratio"
  | "fixed-size"
  | "original"
  | "1:1"
  | "4:3"
  | "3:2"
  | "16:9";

export const CROP_SYSTEM_OPTIONS: { id: CropSystem; label: string }[] = [
  { id: "free", label: "Free" },
  { id: "fixed-ratio", label: "Fixed Ratio" },
  { id: "fixed-size", label: "Fixed Size" },
  { id: "original", label: "Original Ratio" },
  { id: "1:1", label: "1 : 1" },
  { id: "4:3", label: "4 : 3" },
  { id: "3:2", label: "3 : 2" },
  { id: "16:9", label: "16 : 9" },
];

export const CROP_SIZE_PRESETS = [
  { id: "job", label: "Job 300×300", w: 300, h: 300 },
  { id: "signature", label: "Sign 300×80", w: 300, h: 80 },
] as const;

export type CropHandle = "nw" | "n" | "ne" | "e" | "se" | "s" | "sw" | "w";

/** Native CSS cursor values (applied inline so they always show) */
export const HANDLE_CURSOR_CSS: Record<CropHandle, string> = {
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
export const CROP_HANDLE_LAYOUT: {
  id: CropHandle;
  left: string;
  top: string;
  transform: string;
}[] = [
  { id: "nw", left: "0%", top: "0%", transform: "translate(0, 0)" },
  { id: "n", left: "50%", top: "0%", transform: "translate(-50%, 0)" },
  { id: "ne", left: "100%", top: "0%", transform: "translate(-100%, 0)" },
  { id: "e", left: "100%", top: "50%", transform: "translate(-100%, -50%)" },
  {
    id: "se",
    left: "100%",
    top: "100%",
    transform: "translate(-100%, -100%)",
  },
  { id: "s", left: "50%", top: "100%", transform: "translate(-50%, -100%)" },
  { id: "sw", left: "0%", top: "100%", transform: "translate(0, -100%)" },
  { id: "w", left: "0%", top: "50%", transform: "translate(0, -50%)" },
];

export type PsDocTab = {
  id: string;
  title: string;
  stockId: string;
  minimized: boolean;
  blank?: boolean;
};