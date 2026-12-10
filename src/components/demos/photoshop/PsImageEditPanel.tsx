"use client";

import { photoPalettes } from "@/lib/demo-palettes";

type Props = {
  paletteId: string;
  brightness: number;
  contrast: number;
  hasImage: boolean;
  onPaletteSelect: (id: string) => void;
  onBrightnessPointerDown: () => void;
  onBrightnessChange: (value: number) => void;
  onContrastPointerDown: () => void;
  onContrastChange: (value: number) => void;
  onResetAdjustments: () => void;
  onOpenSave: () => void;
};

export default function PsImageEditPanel({
  paletteId,
  brightness,
  contrast,
  hasImage,
  onPaletteSelect,
  onBrightnessPointerDown,
  onBrightnessChange,
  onContrastPointerDown,
  onContrastChange,
  onResetAdjustments,
  onOpenSave,
}: Props) {
  return (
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
                onClick={() => onPaletteSelect(palette.id)}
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

      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] uppercase tracking-[0.2em] text-[#31a8ff]/80">
          Adjust
        </p>
        <button
          type="button"
          onClick={onResetAdjustments}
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
          onPointerDown={onBrightnessPointerDown}
          onChange={(e) => onBrightnessChange(Number(e.target.value))}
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
          onPointerDown={onContrastPointerDown}
          onChange={(e) => onContrastChange(Number(e.target.value))}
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
          onClick={onOpenSave}
          className="mt-3 w-full border border-[#31a8ff]/60 bg-[#31a8ff]/15 px-3 py-2 text-[11px] uppercase tracking-wider text-[#31a8ff] disabled:opacity-40"
        >
          Open save…
        </button>
      </div>
    </>
  );
}