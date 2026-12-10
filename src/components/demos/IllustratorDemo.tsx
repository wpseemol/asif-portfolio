"use client";

import { useMemo, useState } from "react";

const shapes = [
  { id: "mark", label: "Letter mark" },
  { id: "circle", label: "Circle badge" },
  { id: "hex", label: "Hex badge" },
  { id: "word", label: "Wordmark" },
] as const;

const brandColors = [
  "#ff9a00",
  "#ff4d00",
  "#2f5545",
  "#1e2733",
  "#31a8ff",
  "#9999ff",
];

type ShapeId = (typeof shapes)[number]["id"];

export default function IllustratorDemo() {
  const [text, setText] = useState("ASIF");
  const [tagline, setTagline] = useState("STUDIO");
  const [shape, setShape] = useState<ShapeId>("mark");
  const [color, setColor] = useState("#ff9a00");
  const [weight, setWeight] = useState(2);

  const initials = useMemo(() => {
    const clean = text.trim() || "A";
    return clean.slice(0, 2).toUpperCase();
  }, [text]);

  return (
    <div className="vip-illustrator overflow-hidden rounded-sm border border-white/10 bg-[var(--vip-deep)] text-white shadow-[0_0_60px_var(--vip-glow)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-3 md:px-5">
        <div className="flex items-center gap-3">
          <span className="inline-flex size-8 items-center justify-center rounded-sm bg-[#ff9a00]/20 font-[family-name:var(--font-display)] text-sm text-[#ff9a00]">
            Ai
          </span>
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-[#ff9a00]">
              Illustrator demo
            </p>
            <p className="text-sm text-white/70">Live logo builder · vector vibe</p>
          </div>
        </div>
      </div>

      <div className="grid gap-0 lg:grid-cols-[1fr_260px]">
        <div className="relative flex min-h-[320px] items-center justify-center bg-[#1a0500] p-6 md:min-h-[420px]">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-25 [background-image:linear-gradient(rgba(255,154,0,0.2)_1px,transparent_1px),linear-gradient(90deg,rgba(255,154,0,0.2)_1px,transparent_1px)] [background-size:24px_24px]"
          />

          <svg
            viewBox="0 0 320 240"
            className="relative z-[1] h-auto w-full max-w-md"
            role="img"
            aria-label={`Logo preview for ${text}`}
          >
            {shape === "circle" ? (
              <circle
                cx="160"
                cy="110"
                r="72"
                fill="none"
                stroke={color}
                strokeWidth={weight + 1}
              />
            ) : null}
            {shape === "hex" ? (
              <polygon
                points="160,38 222,74 222,146 160,182 98,146 98,74"
                fill="none"
                stroke={color}
                strokeWidth={weight + 1}
              />
            ) : null}
            {shape === "mark" || shape === "circle" || shape === "hex" ? (
              <text
                x="160"
                y={shape === "word" ? 100 : 122}
                textAnchor="middle"
                fill={color}
                fontSize={shape === "mark" ? 64 : 48}
                fontFamily="var(--font-display), sans-serif"
                fontWeight="700"
              >
                {initials}
              </text>
            ) : null}
            {shape === "word" ? (
              <>
                <text
                  x="160"
                  y="105"
                  textAnchor="middle"
                  fill={color}
                  fontSize="42"
                  fontFamily="var(--font-display), sans-serif"
                  fontWeight="700"
                  letterSpacing="4"
                >
                  {(text || "BRAND").toUpperCase()}
                </text>
                <line
                  x1="70"
                  y1="122"
                  x2="250"
                  y2="122"
                  stroke={color}
                  strokeWidth={weight}
                  opacity="0.7"
                />
              </>
            ) : null}
            <text
              x="160"
              y="210"
              textAnchor="middle"
              fill={color}
              opacity="0.75"
              fontSize="12"
              fontFamily="var(--font-body), sans-serif"
              letterSpacing="6"
            >
              {(tagline || "BRAND").toUpperCase()}
            </text>
            {/* Bezier accent */}
            <path
              d="M40 200 C80 160, 120 230, 160 190 S240 150, 280 200"
              fill="none"
              stroke={color}
              strokeWidth="1.5"
              opacity="0.35"
            />
          </svg>
        </div>

        <aside className="space-y-5 border-t border-white/10 bg-black/35 p-4 lg:border-l lg:border-t-0">
          <label className="block text-[11px] uppercase tracking-[0.2em] text-[#ff9a00]/80">
            Brand name
            <input
              value={text}
              onChange={(e) => setText(e.target.value.slice(0, 16))}
              className="mt-2 w-full border border-white/15 bg-transparent px-3 py-2 text-sm text-white outline-none focus:border-[#ff9a00]"
              placeholder="Your brand"
            />
          </label>
          <label className="block text-[11px] uppercase tracking-[0.2em] text-[#ff9a00]/80">
            Tagline
            <input
              value={tagline}
              onChange={(e) => setTagline(e.target.value.slice(0, 18))}
              className="mt-2 w-full border border-white/15 bg-transparent px-3 py-2 text-sm text-white outline-none focus:border-[#ff9a00]"
              placeholder="STUDIO"
            />
          </label>
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#ff9a00]/80">
              Shape
            </p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {shapes.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setShape(s.id)}
                  className={`px-2 py-2 text-xs ${
                    shape === s.id
                      ? "bg-[#ff9a00] text-[#330000]"
                      : "border border-white/15 text-white/80 hover:border-[#ff9a00]/50"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#ff9a00]/80">
              Color
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {brandColors.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-label={`Color ${c}`}
                  onClick={() => setColor(c)}
                  className={`size-8 rounded-sm border-2 ${
                    color === c ? "border-white" : "border-transparent"
                  }`}
                  style={{ background: c }}
                />
              ))}
            </div>
          </div>
          <label className="block text-[11px] uppercase tracking-[0.2em] text-[#ff9a00]/80">
            Stroke weight
            <input
              type="range"
              min={1}
              max={6}
              value={weight}
              onChange={(e) => setWeight(Number(e.target.value))}
              className="mt-3 w-full accent-[#ff9a00]"
            />
          </label>
        </aside>
      </div>
    </div>
  );
}
