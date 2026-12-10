import type { CropHandle, CropRect, CropSystem } from "./psTypes";

export function hitTestCropHandle(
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

export function resizeCropFromHandle(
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
      (handle.length === 2 &&
        Math.abs(px - (handle.includes("w") ? ax1 : ax0)) >=
          Math.abs(py - (handle.includes("n") ? ay1 : ay0)) * lockAspect);

    if (preferWidth) {
      w = Math.max(minSize, right - left);
      h = w / lockAspect;
      if (handle === "nw" || handle === "ne" || handle === "n") {
        bottom = ay1;
        top = bottom - h;
      } else {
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
        left = ax0;
        right = left + w;
      }
    }
  }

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

export function getCropAspect(
  naturalW: number,
  naturalH: number,
  system: CropSystem,
  fw: number,
  fh: number,
): number | null {
  if (system === "free") return null;
  if (system === "original") {
    return naturalW / Math.max(1, naturalH);
  }
  if (system === "fixed-size" || system === "fixed-ratio") {
    return Math.max(1, fw) / Math.max(1, fh);
  }
  if (system === "1:1") return 1;
  if (system === "4:3") return 4 / 3;
  if (system === "3:2") return 3 / 2;
  if (system === "16:9") return 16 / 9;
  return null;
}

export function makeCropRectFromSystem(
  naturalW: number,
  naturalH: number,
  fit: number,
  system: CropSystem,
  fw: number,
  fh: number,
): CropRect {
  const canvasW = Math.max(1, Math.floor(naturalW * fit));
  const canvasH = Math.max(1, Math.floor(naturalH * fit));

  const aspect = getCropAspect(naturalW, naturalH, system, fw, fh);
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
}