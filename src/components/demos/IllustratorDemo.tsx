"use client";

import { useMemo, useRef, useState } from "react";
import MagneticButton from "@/components/MagneticButton";
import DemoEditorSwitch, {
  type DemoTab,
} from "@/components/demos/DemoEditorSwitch";
import {
  DemoServiceAside,
  DemoServiceBottom,
} from "@/components/demos/DemoServiceDock";
import DemoToolRail, {
  illustratorToolGroups,
} from "@/components/demos/DemoToolRail";
import { useEditorHistory } from "@/hooks/useEditorHistory";
import { useZoomPan } from "@/hooks/useZoomPan";
import { downloadDataUrl, stockIcons } from "@/lib/demo-assets";

type AiSnap = {
  text: string;
  tagline: string;
  icon: string;
  color: string;
  layout: "badge" | "horizontal" | "stacked";
  showIcon: boolean;
  showText: boolean;
  objectOffset: { x: number; y: number };
};

const AI_INITIAL: AiSnap = {
  text: "ASIF",
  tagline: "CREATIVE",
  icon: "spark",
  color: "#5eead4",
  layout: "badge",
  showIcon: true,
  showText: true,
  objectOffset: { x: 0, y: 0 },
};

const brandColors = [
  "#5eead4",
  "#38bdf8",
  "#67e8f9",
  "#a5b4fc",
  "#31a8ff",
  "#94a3b8",
  "#e2e8f0",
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
  const common = {
    fill: "none",
    stroke: color,
    strokeWidth: 3,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
  switch (id) {
    case "spark":
      return (
        <g>
          <path
            d={`M${s / 2} 8 L${s / 2 + 10} ${s / 2 - 6} L${s - 8} ${s / 2} L${s / 2 + 10} ${s / 2 + 6} L${s / 2} ${s - 8} L${s / 2 - 10} ${s / 2 + 6} L8 ${s / 2} L${s / 2 - 10} ${s / 2 - 6} Z`}
            {...common}
            fill={`${color}22`}
          />
        </g>
      );
    case "camera":
      return (
        <g>
          <rect
            x="12"
            y="20"
            width={s - 24}
            height={s - 36}
            rx="6"
            {...common}
            fill={`${color}18`}
          />
          <circle cx={s / 2} cy={s / 2 + 2} r="12" {...common} />
          <rect x={s / 2 - 8} y="14" width="16" height="8" rx="2" {...common} />
        </g>
      );
    case "play":
      return (
        <g>
          <circle
            cx={s / 2}
            cy={s / 2}
            r={s / 2 - 8}
            {...common}
            fill={`${color}18`}
          />
          <path
            d={`M${s / 2 - 6} ${s / 2 - 12} L${s / 2 + 14} ${s / 2} L${s / 2 - 6} ${s / 2 + 12} Z`}
            fill={color}
            stroke="none"
          />
        </g>
      );
    case "leaf":
      return (
        <g>
          <path
            d={`M${s / 2} ${s - 10} C${s - 8} ${s - 10}, ${s - 6} 14, ${s / 2} 10 C14 14, 12 ${s - 10}, ${s / 2} ${s - 10} Z`}
            {...common}
            fill={`${color}22`}
          />
          <path d={`M${s / 2} ${s - 12} L${s / 2} 18`} {...common} />
        </g>
      );
    case "bolt":
      return (
        <g>
          <path
            d={`M${s / 2 + 8} 10 L${s / 2 - 10} ${s / 2 + 2} L${s / 2} ${s / 2 + 2} L${s / 2 - 8} ${s - 10} L${s / 2 + 12} ${s / 2 - 4} L${s / 2} ${s / 2 - 4} Z`}
            fill={color}
            stroke="none"
          />
        </g>
      );
    default:
      return (
        <g>
          <circle
            cx={s / 2}
            cy={s / 2}
            r={s / 2 - 10}
            {...common}
            fill={`${color}18`}
          />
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

type Props = {
  switcher?: { tab: DemoTab; onChange: (id: DemoTab) => void };
};

export default function IllustratorDemo({ switcher }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const {
    viewportRef,
    zoom,
    pan,
    spaceHeld,
    zoomPercent,
    zoomByStep,
    fitView,
    centerView,
    startPan,
    movePan,
    endPan,
    isSpace,
  } = useZoomPan(true);

  const {
    state: art,
    commit,
    replace,
    checkpoint,
    undo,
    canUndo,
  } = useEditorHistory<AiSnap>({
    key: "illustrator-v1",
    initial: AI_INITIAL,
  });

  const {
    text,
    tagline,
    icon,
    color,
    layout,
    showIcon,
    showText,
    objectOffset,
  } = art;

  const setText = (v: string) => commit({ ...art, text: v });
  const setTagline = (v: string) => commit({ ...art, tagline: v });
  const setIcon = (v: string) => commit({ ...art, icon: v });
  const setColor = (v: string) => commit({ ...art, color: v });
  const setLayout = (v: AiSnap["layout"]) => commit({ ...art, layout: v });
  const setShowIcon = (v: boolean) => commit({ ...art, showIcon: v });
  const setShowText = (v: boolean) => commit({ ...art, showText: v });
  const setObjectOffset = (
    v: { x: number; y: number } | ((p: { x: number; y: number }) => { x: number; y: number }),
  ) => {
    const next = typeof v === "function" ? v(art.objectOffset) : v;
    replace({ ...art, objectOffset: next });
  };

  const [tool, setTool] = useState("select");
  const objectDrag = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    origin: { x: number; y: number };
  }>({ active: false, startX: 0, startY: 0, origin: { x: 0, y: 0 } });
  const dragCommitted = useRef(false);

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
      ctx.fillStyle = "#031820";
      ctx.fillRect(0, 0, 640, 480);
      ctx.drawImage(img, 0, 0, 640, 480);
      downloadDataUrl(canvas.toDataURL("image/png"), "asif-illustrator-logo.png");
    };
    img.src = svgUrl;
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    // Ctrl + click zoom in · Alt + click zoom out
    if (e.ctrlKey || e.metaKey) {
      zoomByStep(1);
      return;
    }
    if (e.altKey) {
      zoomByStep(-1);
      return;
    }
    // Hand tool pans the artboard view
    if (tool === "hand" || e.button === 1) {
      startPan(e.clientX, e.clientY);
      viewport.setPointerCapture(e.pointerId);
      return;
    }
    if (tool === "zoom") {
      zoomByStep(e.shiftKey ? -1 : 1);
      return;
    }
    // Space (or select/draw tools) moves the logo/icon object
    if (
      isSpace() ||
      tool === "select" ||
      tool === "pen" ||
      tool === "type" ||
      tool === "rect" ||
      tool === "ellipse"
    ) {
      checkpoint();
      dragCommitted.current = true;
      objectDrag.current = {
        active: true,
        startX: e.clientX,
        startY: e.clientY,
        origin: { ...objectOffset },
      };
      viewport.setPointerCapture(e.pointerId);
    }
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (movePan(e.clientX, e.clientY)) return;
    if (!objectDrag.current.active) return;
    const scale = zoom || 1;
    setObjectOffset({
      x:
        objectDrag.current.origin.x +
        (e.clientX - objectDrag.current.startX) / scale,
      y:
        objectDrag.current.origin.y +
        (e.clientY - objectDrag.current.startY) / scale,
    });
  };

  const onPointerUp = () => {
    endPan();
    if (objectDrag.current.active && dragCommitted.current) {
      // final position already in replace; commit once so undo returns to pre-drag
      dragCommitted.current = false;
    }
    objectDrag.current.active = false;
  };

  return (
    <div className="vip-illustrator overflow-hidden rounded-sm border border-white/10 bg-[var(--vip-deep)] text-white shadow-[0_0_60px_var(--vip-glow)]">
      <div className="demo-topbar flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-3 py-2.5 md:px-4">
        <div className="flex min-w-0 flex-wrap items-center gap-3">
          <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-sm bg-[#5eead4]/20 font-[family-name:var(--font-display)] text-sm text-[#5eead4]">
            Ai
          </span>
          <div className="min-w-0">
            <p className="text-xs uppercase tracking-[0.22em] text-[#5eead4]">
              Illustrator demo
            </p>
            <p className="truncate text-sm text-white/70">
              Space move icon · Ctrl zoom in · Alt zoom out
            </p>
          </div>
          {switcher ? (
            <DemoEditorSwitch
              tab={switcher.tab}
              onChange={switcher.onChange}
              accent="#5eead4"
            />
          ) : null}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <MagneticButton
            onClick={() => undo()}
            disabled={!canUndo}
            variant="stroke"
            className="px-3 py-2 text-xs tracking-wide"
          >
            Undo
          </MagneticButton>
          <MagneticButton
            onClick={downloadSvg}
            variant="fill"
            className="px-3 py-2 text-xs font-medium tracking-wide"
          >
            Download SVG
          </MagneticButton>
          <MagneticButton
            onClick={downloadPng}
            variant="stroke"
            className="px-3 py-2 text-xs tracking-wide"
          >
            Download PNG
          </MagneticButton>
        </div>
      </div>

      <div className="demo-subbar flex items-center border-b border-white/10 px-3 md:px-4">
        <div className="flex w-full flex-wrap items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#5eead4]/80">
              Artboard presets
            </p>
            <p className="mt-1.5 text-[10px] uppercase tracking-[0.16em] text-white/45">
              Cool teal palette · Space moves icon · Ctrl / Alt zoom
            </p>
          </div>
          <div className="flex items-center gap-1 rounded-sm border border-white/10 bg-black/30 p-1">
            <button
              type="button"
              aria-label="Zoom out"
              onClick={() => zoomByStep(-1)}
              className="px-2.5 py-1.5 text-sm text-[#5eead4] hover:bg-[#5eead4]/15"
            >
              −
            </button>
            <button
              type="button"
              onClick={fitView}
              className="min-w-[4.5rem] px-2 py-1.5 font-mono text-xs text-white/80 hover:bg-white/5"
              title="Fit & center"
            >
              {zoomPercent}%
            </button>
            <button
              type="button"
              aria-label="Zoom in"
              onClick={() => zoomByStep(1)}
              className="px-2.5 py-1.5 text-sm text-[#5eead4] hover:bg-[#5eead4]/15"
            >
              +
            </button>
            <button
              type="button"
              onClick={fitView}
              className="border-l border-white/10 px-2.5 py-1.5 text-[10px] uppercase tracking-wider text-white/55 hover:text-white"
            >
              Fit
            </button>
            <button
              type="button"
              onClick={centerView}
              className="border-l border-white/10 px-2.5 py-1.5 text-[10px] uppercase tracking-wider text-white/55 hover:text-white"
            >
              Center
            </button>
          </div>
        </div>
      </div>

      <div className="demo-main flex min-h-0 flex-1 flex-col xl:flex-row">
        <div className="flex min-h-0 min-w-0 flex-1">
          <DemoToolRail
            accent="#5eead4"
            groups={illustratorToolGroups}
            active={tool}
            onSelect={setTool}
          />
          <div className="grid min-h-0 min-w-0 flex-1 gap-0 lg:grid-cols-[1fr_200px]">
          <div className="demo-canvas-pad relative flex min-h-0 flex-col bg-[#031820] p-2 md:p-3">
            <div
              ref={viewportRef}
              className={`demo-viewport relative flex items-center justify-center overflow-hidden border border-white/10 ${
                spaceHeld || tool === "hand" || tool === "select"
                  ? "cursor-grab active:cursor-grabbing"
                  : tool === "zoom"
                    ? "cursor-zoom-in"
                    : "cursor-move"
              }`}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
            >
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 opacity-25 [background-image:linear-gradient(rgba(94,234,212,0.22)_1px,transparent_1px),linear-gradient(90deg,rgba(94,234,212,0.22)_1px,transparent_1px)] [background-size:24px_24px]"
              />
              <div
                className="absolute left-1/2 top-1/2 origin-center will-change-transform"
                style={{
                  transform: `translate(calc(-50% + ${pan.x}px), calc(-50% + ${pan.y}px)) scale(${zoom})`,
                }}
              >
                <svg
                  ref={svgRef}
                  viewBox="0 0 320 240"
                  className="h-auto w-[min(90vw,420px)] max-w-none"
                  role="img"
                  aria-label={`Logo preview for ${text}`}
                >
                  <g
                    transform={`translate(${objectOffset.x} ${objectOffset.y})`}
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
                  </g>
                </svg>
              </div>
              {spaceHeld ? (
                <span className="pointer-events-none absolute left-3 top-3 rounded-sm bg-[#5eead4]/20 px-2 py-1 text-[10px] uppercase tracking-wider text-[#5eead4]">
                  Move icon · Space
                </span>
              ) : (
                <span className="pointer-events-none absolute left-3 top-3 rounded-sm bg-black/40 px-2 py-1 text-[10px] uppercase tracking-wider text-white/50">
                  Drag logo · Space+wheel zoom
                </span>
              )}
            </div>
          </div>

          <aside className="space-y-5 border-t border-white/10 bg-black/35 p-4 lg:border-l lg:border-t-0">
            <label className="block text-[11px] uppercase tracking-[0.2em] text-[#5eead4]/80">
              Brand text
              <input
                value={text}
                onChange={(e) => setText(e.target.value.slice(0, 16))}
                className="mt-2 w-full border border-white/15 bg-transparent px-3 py-2 text-sm outline-none focus:border-[#5eead4]"
              />
            </label>
            <label className="block text-[11px] uppercase tracking-[0.2em] text-[#5eead4]/80">
              Tagline
              <input
                value={tagline}
                onChange={(e) => setTagline(e.target.value.slice(0, 18))}
                className="mt-2 w-full border border-white/15 bg-transparent px-3 py-2 text-sm outline-none focus:border-[#5eead4]"
              />
            </label>

            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#5eead4]/80">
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
                        ? "border-[#5eead4] bg-[#5eead4]/10"
                        : "border-white/10"
                    }`}
                  >
                    <svg viewBox="0 0 64 64" className="size-8">
                      <IconGlyph id={item.id} color={color} size={64} />
                    </svg>
                    <span className="text-[10px] text-white/70">
                      {item.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#5eead4]/80">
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
                        ? "bg-[#5eead4] text-[#042028]"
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
                  className="accent-[#5eead4]"
                />
                Icon
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={showText}
                  onChange={(e) => setShowText(e.target.checked)}
                  className="accent-[#5eead4]"
                />
                Text
              </label>
            </div>

            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#5eead4]/80">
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
        <DemoServiceAside tool="illustrator" />
      </div>
      <DemoServiceBottom tool="illustrator" />
    </div>
  );
}
