"use client";

import type { TextLayer } from "./psTypes";

type Props = {
  textLayer: TextLayer;
  onTextLayerChange: (updater: (prev: TextLayer) => TextLayer) => void;
  onCommit: () => void;
};

export default function PsTypePanel({
  textLayer,
  onTextLayerChange,
  onCommit,
}: Props) {
  return (
    <div className="space-y-4 border border-[#31a8ff]/35 bg-[#031018] p-3">
      <p className="text-[11px] uppercase tracking-[0.2em] text-[#31a8ff]">
        Character
      </p>
      <p className="text-[11px] leading-relaxed text-white/65">
        Type in the floating box on the photo — same idea as Photoshop Type.
        Style it here, then Commit.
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
            onTextLayerChange((prev) => ({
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
              onTextLayerChange((prev) => ({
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
                onTextLayerChange((prev) => ({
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
                onTextLayerChange((prev) => ({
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
        onClick={onCommit}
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
  );
}