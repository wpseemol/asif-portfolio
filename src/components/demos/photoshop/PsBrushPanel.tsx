"use client";

type Props = {
  tool: "brush" | "eraser";
  brushSize: number;
  brushOpacity: number;
  brushColor: string;
  onBrushSizeChange: (size: number) => void;
  onBrushOpacityChange: (opacity: number) => void;
  onBrushColorChange: (color: string) => void;
};

export default function PsBrushPanel({
  tool,
  brushSize,
  brushOpacity,
  brushColor,
  onBrushSizeChange,
  onBrushOpacityChange,
  onBrushColorChange,
}: Props) {
  return (
    <div className="space-y-3">
      <label className="block text-[11px] uppercase tracking-[0.16em] text-white/55">
        Size {brushSize}px
        <input
          type="range"
          min={4}
          max={64}
          value={brushSize}
          onChange={(e) => onBrushSizeChange(Number(e.target.value))}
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
          onChange={(e) => onBrushOpacityChange(Number(e.target.value))}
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
              onChange={(e) => onBrushColorChange(e.target.value)}
              className="h-8 w-10 cursor-pointer border border-white/15 bg-transparent"
            />
            <span className="font-mono text-[11px] text-white/70">
              {brushColor}
            </span>
          </span>
        </label>
      ) : null}
      <p className="text-[10px] text-white/45">
        Drag on the photo to paint on top · Ctrl+Z undoes a stroke
      </p>
    </div>
  );
}