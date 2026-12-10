"use client";

import { useMemo, useRef, useState } from "react";
import MagneticButton from "@/components/MagneticButton";
import { downloadDataUrl, stockIcons } from "@/lib/demo-assets";

const brandColors = [
  "#ff9a00",
  "#ff4d00",
  "#2f5545",
  "#1e2733",
  "#31a8ff",
  "#9999ff",
  "#e8e4dc",
];

function IconGlyph({
  id,
  color,
  size = 64,
}: {
  id: string;
  color: string;
  size?: number;
}) {
  const s = size;
  const common = { fill: "none", stroke: color, strokeWidth: 3, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (id) {
    case "spark":
      return (
        <g>
          <path d={`M${s / 2} 8 L${s / 2 + 10} ${s / 2 - 6} L${s - 8} ${s / 2} L${s / 2 + 10} ${s / 2 + 6} L${s / 2} ${s - 8} L${s / 2 - 10} ${s / 2 + 6} L8 ${s / 2} L${s / 2 - 10} ${s / 2 - 6} Z`} {...common} fill={`${color}22`} />
        </g>
      );
    case "camera":
      return (
        <g>
          <rect x="12" y="20" width={s - 24} height={s - 36} rx="6" {...common} fill={`${color}18`} />
          <circle cx={s / 2} cy={s / 2 + 2} r="12" {...common} />
          <rect x={s / 2 - 8} y="14" width="16" height="8" rx="2" {...common} />
        </g>
      );
    case "play":
      return (
        <g>
          <circle cx={s / 2} cy={s / 2} r={s / 2 - 8} {...common} fill={`${color}18`} />
          <path d={`M${s / 2 - 6} ${s / 2 - 12} L${s / 2 + 14} ${s / 2} L${s / 2 - 6} ${s / 2 + 12} Z`} fill={color} stroke="none" />
        </g>
      );
    case "leaf":
      return (
        <g>
          <path d={`M${s / 2} ${s - 10} C${s - 8} ${s - 10}, ${s - 6} 14, ${s / 2} 10 C14 14, 12 ${s - 10}, ${s / 2} ${s - 10} Z`} {...common} fill={`${color}22`} />
          <path d={`M${s / 2} ${s - 12} L${s / 2} 18`} {...common} />
        </g>
      );
    case "bolt":
      return (
        <g>
          <path d={`M${s / 2 + 8} 10 L${s / 2 - 10} ${s / 2 + 2} L${s / 2} ${s / 2 + 2} L${s / 2 - 8} ${s - 10} L${s / 2 + 12} ${s / 2 - 4} L${s / 2} ${s / 2 - 4} Z`} fill={color} stroke="none" />
        </g>
      );
    default:
      return (
        <g>
          <circle cx={s / 2} cy={s / 2} r={s / 2 - 10} {...common} fill={`${color}18`} />
          <text
            x={s / 2}
            y={s / 2 + 8}
            textAnchor="middle"
            fill={color}
            fontSize="22"
            fontFamily="var(--font-display), sans-serif"
            fontWeight="700"
          >
            A
          </text>
        </g>
      );
  }
}

export default function IllustratorDemo() {
  const svgRef = useRef<SVGSVGElement>(null);
  const [text, setText] = useState("ASIF");
  const [tagline, setTagline] = useState("CREATIVE");
  const [icon, setIcon] = useState<string>("spark");
  const [color, setColor] = useState("#ff9a00");
  const [layout, setLayout] = useState<"badge" | "horizontal" | "stacked">(
    "badge",
  );
  const [showIcon, setShowIcon] = useState(true);
  const [showText, setShowText] = useState(true);

  const initials = useMemo(() => {
    const clean = text.trim() || "A";
    return clean.slice(0, 2).toUpperCase();
  }, [text]);

  const downloadSvg = () => {
    const svg = svgRef.current;
    if (!svg) return;
    const clone = svg.cloneNode(true) as SVGSVGElement;
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    const blob = new Blob([clone.outerHTML], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "asif-illustrator-logo.svg";
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadPng = () => {
    const svg = svgRef.current;
    if (!svg) return;
    const clone = svg.cloneNode(true) as SVGSVGElement;
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    const xml = new XMLSerializer().serializeToString(clone);
    const svgUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(xml)}`;
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 640;
      canvas.height = 480;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.fillStyle = "#1a0500";
      ctx.fillRect(0, 0, 640, 480);
      ctx.drawImage(img, 0, 0, 640, 480);
      downloadDataUrl(canvas.toDataURL("image/png"), "asif-illustrator-logo.png");
    };
    img.src = svgUrl;
  };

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
            <p className="text-sm text-white/70">
              Stock icons · text · logo layouts · download
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <MagneticButton
            onClick={downloadSvg}
            variant="fill"
            className="px-3 py-2 text-xs font-medium tracking-wide"
            strength={16}
          >
            Download SVG
          </MagneticButton>
          <MagneticButton
            onClick={downloadPng}
            variant="stroke"
            className="px-3 py-2 text-xs tracking-wide"
            strength={14}
          >
            Download PNG
          </MagneticButton>
        </div>
      </div>

      <div className="grid gap-0 lg:grid-cols-[1fr_280px]">
        <div className="relative flex min-h-[320px] items-center justify-center bg-[#1a0500] p-6 md:min-h-[420px]">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-25 [background-image:linear-gradient(rgba(255,154,0,0.2)_1px,transparent_1px),linear-gradient(90deg,rgba(255,154,0,0.2)_1px,transparent_1px)] [background-size:24px_24px]"
          />
          <svg
            ref={svgRef}
            viewBox="0 0 320 240"
            className="relative z-[1] h-auto w-full max-w-md"
            role="img"
            aria-label={`Logo preview for ${text}`}
          >
            {layout === "badge" ? (
              <>
                <circle
                  cx="160"
                  cy="100"
                  r="70"
                  fill="none"
                  stroke={color}
                  strokeWidth="2.5"
                />
                {showIcon ? (
                  <g transform="translate(128, 68)">
                    <IconGlyph id={icon} color={color} size={64} />
                  </g>
                ) : null}
                {showText ? (
                  <text
                    x="160"
                    y="200"
                    textAnchor="middle"
                    fill={color}
                    fontSize="18"
                    fontFamily="var(--font-display), sans-serif"
                    fontWeight="700"
                    letterSpacing="4"
                  >
                    {(text || "BRAND").toUpperCase()}
                  </text>
                ) : null}
                <text
                  x="160"
                  y="222"
                  textAnchor="middle"
                  fill={color}
                  opacity="0.65"
                  fontSize="10"
                  letterSpacing="5"
                >
                  {(tagline || "STUDIO").toUpperCase()}
                </text>
              </>
            ) : null}

            {layout === "horizontal" ? (
              <>
                {showIcon ? (
                  <g transform="translate(40, 78)">
                    <IconGlyph id={icon} color={color} size={72} />
                  </g>
                ) : null}
                {showText ? (
                  <>
                    <text
                      x={showIcon ? 130 : 40}
                      y="118"
                      fill={color}
                      fontSize="36"
                      fontFamily="var(--font-display), sans-serif"
                      fontWeight="700"
                    >
                      {(text || "BRAND").toUpperCase()}
                    </text>
                    <text
                      x={showIcon ? 130 : 40}
                      y="148"
                      fill={color}
                      opacity="0.7"
                      fontSize="12"
                      letterSpacing="4"
                    >
                      {(tagline || "STUDIO").toUpperCase()}
                    </text>
                  </>
                ) : null}
              </>
            ) : null}

            {layout === "stacked" ? (
              <>
                {showIcon ? (
                  <g transform="translate(124, 28)">
                    <IconGlyph id={icon} color={color} size={72} />
                  </g>
                ) : (
                  <text
                    x="160"
                    y="90"
                    textAnchor="middle"
                    fill={color}
                    fontSize="48"
                    fontFamily="var(--font-display), sans-serif"
                    fontWeight="700"
                  >
                    {initials}
                  </text>
                )}
                {showText ? (
                  <>
                    <line
                      x1="80"
                      y1="130"
                      x2="240"
                      y2="130"
                      stroke={color}
                      strokeWidth="1.5"
                      opacity="0.5"
                    />
                    <text
                      x="160"
                      y="168"
                      textAnchor="middle"
                      fill={color}
                      fontSize="28"
                      fontFamily="var(--font-display), sans-serif"
                      fontWeight="700"
                      letterSpacing="3"
                    >
                      {(text || "BRAND").toUpperCase()}
                    </text>
                    <text
                      x="160"
                      y="196"
                      textAnchor="middle"
                      fill={color}
                      opacity="0.7"
                      fontSize="11"
                      letterSpacing="5"
                    >
                      {(tagline || "STUDIO").toUpperCase()}
                    </text>
                  </>
                ) : null}
              </>
            ) : null}
          </svg>
        </div>

        <aside className="space-y-5 border-t border-white/10 bg-black/35 p-4 lg:border-l lg:border-t-0">
          <label className="block text-[11px] uppercase tracking-[0.2em] text-[#ff9a00]/80">
            Brand text
            <input
              value={text}
              onChange={(e) => setText(e.target.value.slice(0, 16))}
              className="mt-2 w-full border border-white/15 bg-transparent px-3 py-2 text-sm outline-none focus:border-[#ff9a00]"
            />
          </label>
          <label className="block text-[11px] uppercase tracking-[0.2em] text-[#ff9a00]/80">
            Tagline
            <input
              value={tagline}
              onChange={(e) => setTagline(e.target.value.slice(0, 18))}
              className="mt-2 w-full border border-white/15 bg-transparent px-3 py-2 text-sm outline-none focus:border-[#ff9a00]"
            />
          </label>

          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#ff9a00]/80">
              Stock icons
            </p>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {stockIcons.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setIcon(item.id);
                    setShowIcon(true);
                  }}
                  className={`flex flex-col items-center gap-1 border p-2 ${
                    icon === item.id
                      ? "border-[#ff9a00] bg-[#ff9a00]/10"
                      : "border-white/10"
                  }`}
                >
                  <svg viewBox="0 0 64 64" className="size-8">
                    <IconGlyph id={item.id} color={color} size={64} />
                  </svg>
                  <span className="text-[10px] text-white/70">{item.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#ff9a00]/80">
              Layout
            </p>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {(["badge", "horizontal", "stacked"] as const).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setLayout(l)}
                  className={`px-2 py-2 text-[11px] capitalize ${
                    layout === l
                      ? "bg-[#ff9a00] text-[#330000]"
                      : "border border-white/15"
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-4 text-xs text-white/75">
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={showIcon}
                onChange={(e) => setShowIcon(e.target.checked)}
                className="accent-[#ff9a00]"
              />
              Icon
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={showText}
                onChange={(e) => setShowText(e.target.checked)}
                className="accent-[#ff9a00]"
              />
              Text
            </label>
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
        </aside>
      </div>
    </div>
  );
}
