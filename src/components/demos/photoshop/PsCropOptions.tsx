"use client";

import type { CropRect, CropSystem } from "./psTypes";
import { CROP_SIZE_PRESETS, CROP_SYSTEM_OPTIONS } from "./psTypes";

type Props = {
  cropSystem: CropSystem;
  cropFixedW: number;
  cropFixedH: number;
  crop: CropRect | null;
  cropped: boolean;
  onCropSystemChange: (system: CropSystem) => void;
  onCropFixedWChange: (w: number) => void;
  onCropFixedHChange: (h: number) => void;
  onSwapFixedDimensions: () => void;
  onPresetSelect: (w: number, h: number, label: string) => void;
  onCancelCrop: () => void;
  onApplyCrop: () => void;
};

export default function PsCropOptions({
  cropSystem,
  cropFixedW,
  cropFixedH,
  crop,
  cropped,
  onCropSystemChange,
  onCropFixedWChange,
  onCropFixedHChange,
  onSwapFixedDimensions,
  onPresetSelect,
  onCancelCrop,
  onApplyCrop,
}: Props) {
  return (
    <div className="space-y-3">
      <p className="text-[11px] uppercase tracking-[0.18em] text-white/55">
        Crop system
      </p>
      <label className="block text-[10px] uppercase tracking-[0.14em] text-white/40">
        Mode
        <select
          value={cropSystem}
          onChange={(e) => onCropSystemChange(e.target.value as CropSystem)}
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
              const w = Math.max(1, Number(e.target.value) || 1);
              onCropFixedWChange(w);
            }}
            className="mt-1 w-full border border-white/15 bg-[#0a1520] px-2 py-1.5 font-mono text-[11px] text-white outline-none focus:border-[#31a8ff]/60"
          />
        </label>
        <button
          type="button"
          title="Swap W ↔ H"
          aria-label="Swap width and height"
          onClick={onSwapFixedDimensions}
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
              const h = Math.max(1, Number(e.target.value) || 1);
              onCropFixedHChange(h);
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
            onClick={() =>
              onPresetSelect(preset.w, preset.h, preset.label)
            }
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
          onClick={onCancelCrop}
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
          onClick={onApplyCrop}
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
  );
}