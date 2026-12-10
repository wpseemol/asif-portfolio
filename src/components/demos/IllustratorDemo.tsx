"use client";

import { useEffect, useMemo, useRef } from "react";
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
import DemoDocumentTabs from "@/components/demos/DemoDocumentTabs";
import SoftScrollPanel from "@/components/demos/SoftScrollPanel";
import UndoRedoButtons from "@/components/demos/UndoRedoButtons";
import { useModifierKeys } from "@/hooks/useModifierKeys";
import { downloadDataUrl, stockIcons } from "@/lib/demo-assets";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  centerView,
  checkpoint,
  closeDocument,
  commitArt,
  finishDrag,
  fitView,
  hydrateFromStorage,
  minimizeDocument,
  openDocument,
  patchArt,
  redo,
  restoreDocument,
  selectActiveMinimized,
  selectCanRedo,
  selectCanUndo,
  selectDocument,
  selectPresent,
  selectView,
  setEditingField,
  setPan,
  setTool,
  undo,
  zoomByStep,
} from "@/store/illustratorSlice";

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
    case "mark":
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
  const dispatch = useAppDispatch();
  const art = useAppSelector(selectPresent);
  const view = useAppSelector(selectView);
  const tool = useAppSelector((s) => s.illustrator.tool);
  const editingField = useAppSelector((s) => s.illustrator.editingField);
  const canUndo = useAppSelector(selectCanUndo);
  const canRedo = useAppSelector(selectCanRedo);
  const docs = useAppSelector((s) => s.illustrator.docs);
  const activeId = useAppSelector((s) => s.illustrator.activeId);
  const allMinimized = useAppSelector(selectActiveMinimized);
  const { altHeld, shiftHeld } = useModifierKeys();
  const zoomOutCursor = altHeld || shiftHeld;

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
  const { zoom, pan } = view;

  const svgRef = useRef<SVGSVGElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const textInputRef = useRef<HTMLInputElement>(null);
  const tagInputRef = useRef<HTMLInputElement>(null);
  const spaceRef = useRef(false);
  const hoverRef = useRef(false);
  const panDrag = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    origin: { x: number; y: number };
  }>({ active: false, startX: 0, startY: 0, origin: { x: 0, y: 0 } });
  const objectDrag = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    origin: { x: number; y: number };
  }>({ active: false, startX: 0, startY: 0, origin: { x: 0, y: 0 } });

  useEffect(() => {
    dispatch(hydrateFromStorage());
  }, [dispatch]);

  useEffect(() => {
    if (editingField === "text") textInputRef.current?.focus();
    if (editingField === "tagline") tagInputRef.current?.focus();
  }, [editingField]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      const typing =
        t &&
        (t.tagName === "INPUT" ||
          t.tagName === "TEXTAREA" ||
          t.tagName === "SELECT" ||
          t.isContentEditable);
      if (typing) return;

      if (e.code === "Space") {
        if (!hoverRef.current && !spaceRef.current) return;
        e.preventDefault();
        if (!e.repeat) spaceRef.current = true;
        return;
      }

      const mod = e.metaKey || e.ctrlKey;
      if (!mod) return;
      if (e.key.toLowerCase() === "z" && e.shiftKey) {
        e.preventDefault();
        dispatch(redo());
      } else if (e.key.toLowerCase() === "z") {
        e.preventDefault();
        dispatch(undo());
      } else if (e.key.toLowerCase() === "y") {
        e.preventDefault();
        dispatch(redo());
      } else if (e.key === "=" || e.key === "+") {
        e.preventDefault();
        dispatch(zoomByStep(1));
      } else if (e.key === "-" || e.key === "_") {
        e.preventDefault();
        dispatch(zoomByStep(-1));
      } else if (e.key === "0") {
        e.preventDefault();
        dispatch(fitView());
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        spaceRef.current = false;
        panDrag.current.active = false;
      }
    };
    window.addEventListener("keydown", onKeyDown, { passive: false });
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [dispatch]);

  const initials = useMemo(() => {
    const clean = text.trim() || "A";
    return clean.slice(0, 2).toUpperCase();
  }, [text]);

  const brandLabel = text.trim()
    ? text.toUpperCase().slice(0, 12)
    : "";
  const tagLabel = tagline.trim()
    ? tagline.toUpperCase().slice(0, 16)
    : "";
  const zoomPercent = Math.round(zoom * 100);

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
      ctx.fillStyle = "#4a4a4a";
      ctx.fillRect(0, 0, 640, 480);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(80, 60, 480, 360);
      ctx.drawImage(img, 80, 60, 480, 360);
      downloadDataUrl(canvas.toDataURL("image/png"), "asif-illustrator-logo.png");
    };
    img.src = svgUrl;
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    if (e.ctrlKey || e.metaKey) {
      dispatch(zoomByStep(1));
      return;
    }
    if (e.altKey) {
      dispatch(zoomByStep(-1));
      return;
    }

    // Pan tool (or Space / middle mouse) pans the pasteboard — not the logo
    if (tool === "pan" || spaceRef.current || e.button === 1) {
      panDrag.current = {
        active: true,
        startX: e.clientX,
        startY: e.clientY,
        origin: { ...pan },
      };
      viewport.setPointerCapture(e.pointerId);
      return;
    }

    if (tool === "zoom") {
      dispatch(zoomByStep(e.altKey || e.shiftKey ? -1 : 1));
      return;
    }

    // Type tool → edit brand text
    if (tool === "type") {
      dispatch(setEditingField("text"));
      return;
    }

    // Brush / pen / shapes don't pan — only Move/Select move the logo
    if (tool === "brush" || tool === "pen" || tool === "rect" || tool === "ellipse") {
      return;
    }

    if (tool === "select" || tool === "move") {
      dispatch(checkpoint());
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
    if (panDrag.current.active) {
      dispatch(
        setPan({
          x: panDrag.current.origin.x + (e.clientX - panDrag.current.startX),
          y: panDrag.current.origin.y + (e.clientY - panDrag.current.startY),
        }),
      );
      return;
    }
    if (!objectDrag.current.active) return;
    const scale = zoom || 1;
    dispatch(
      patchArt({
        objectOffset: {
          x:
            objectDrag.current.origin.x +
            (e.clientX - objectDrag.current.startX) / scale,
          y:
            objectDrag.current.origin.y +
            (e.clientY - objectDrag.current.startY) / scale,
        },
      }),
    );
  };

  const onPointerUp = () => {
    if (panDrag.current.active) panDrag.current.active = false;
    if (objectDrag.current.active) {
      objectDrag.current.active = false;
      dispatch(finishDrag());
    }
  };

  const panMode = tool === "pan";
  const moveMode = tool === "select" || tool === "move";
  const zoomCursorClass =
    tool === "zoom"
      ? zoomOutCursor
        ? "demo-cursor-zoom-out"
        : "demo-cursor-zoom-in"
      : "";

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
              Move logo · Pan pasteboard · Type edits text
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
          <UndoRedoButtons
            accent="#5eead4"
            canUndo={canUndo}
            canRedo={canRedo}
            onUndo={() => dispatch(undo())}
            onRedo={() => dispatch(redo())}
          />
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

      <DemoDocumentTabs
        accent="#5eead4"
        tabs={docs.map((d) => ({
          id: d.id,
          title: d.title,
          minimized: d.minimized,
        }))}
        activeId={activeId}
        onSelect={(id) => dispatch(selectDocument(id))}
        onClose={(id) => dispatch(closeDocument(id))}
        onMinimize={(id) => dispatch(minimizeDocument(id))}
        onRestore={(id) => dispatch(restoreDocument(id))}
        onNew={() =>
          dispatch(
            openDocument({
              title: `Untitled-${docs.length + 1}`,
              blank: true,
            }),
          )
        }
        newLabel="Blank"
      />

      <div className="demo-subbar flex items-center border-b border-white/10 px-3 md:px-4">
        <div className="flex w-full flex-wrap items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#5eead4]/80">
              Artboard
            </p>
            <p className="mt-1.5 text-[10px] uppercase tracking-[0.16em] text-white/45">
              Zoom tool · Alt = zoom out cursor · tabs like Ai docs
            </p>
          </div>
          <div className="flex items-center gap-1 rounded-sm border border-white/10 bg-black/30 p-1">
            <button
              type="button"
              aria-label="Zoom out"
              onClick={() => dispatch(zoomByStep(-1))}
              className="px-2.5 py-1.5 text-sm text-[#5eead4] hover:bg-[#5eead4]/15"
            >
              −
            </button>
            <button
              type="button"
              onClick={() => dispatch(fitView())}
              className="min-w-[4.5rem] px-2 py-1.5 font-mono text-xs text-white/80 hover:bg-white/5"
              title="Fit & center"
            >
              {zoomPercent}%
            </button>
            <button
              type="button"
              aria-label="Zoom in"
              onClick={() => dispatch(zoomByStep(1))}
              className="px-2.5 py-1.5 text-sm text-[#5eead4] hover:bg-[#5eead4]/15"
            >
              +
            </button>
            <button
              type="button"
              onClick={() => dispatch(fitView())}
              className="border-l border-white/10 px-2.5 py-1.5 text-[10px] uppercase tracking-wider text-white/55 hover:text-white"
            >
              Fit
            </button>
            <button
              type="button"
              onClick={() => dispatch(centerView())}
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
            onSelect={(id) => dispatch(setTool(id))}
          />
          <div className="grid min-h-0 min-w-0 flex-1 gap-0 lg:grid-cols-[1fr_200px]">
            {/* Illustrator-style gray pasteboard */}
            <div className="demo-canvas-pad relative flex min-h-0 flex-col bg-[#4a4a4a] p-2 md:p-3">
              {allMinimized ? (
                <div className="demo-viewport relative flex flex-col items-center justify-center gap-3 border border-black/40 bg-[#3a3a3a] text-center">
                  <p className="text-sm text-white/70">All documents minimized</p>
                  <p className="text-[11px] uppercase tracking-[0.18em] text-white/40">
                    Click a tab or + New file to restore
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      dispatch(restoreDocument(docs[0]?.id ?? activeId))
                    }
                    className="border border-[#5eead4]/50 px-3 py-1.5 text-xs text-[#5eead4]"
                  >
                    Restore last
                  </button>
                </div>
              ) : (
              <div
                ref={viewportRef}
                className={`demo-viewport relative flex items-center justify-center overflow-hidden border border-black/40 bg-[#4a4a4a] ${zoomCursorClass} ${
                  panMode
                    ? "cursor-grab active:cursor-grabbing"
                    : tool === "zoom"
                      ? ""
                      : tool === "type"
                        ? "cursor-text"
                        : tool === "brush" || tool === "pen"
                          ? "cursor-crosshair"
                          : moveMode
                            ? "cursor-move"
                            : "cursor-default"
                }`}
                onPointerEnter={() => {
                  hoverRef.current = true;
                }}
                onPointerLeave={() => {
                  hoverRef.current = false;
                }}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={onPointerUp}
              >
                {/* soft vignette like Ai pasteboard */}
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0 opacity-40 [background:radial-gradient(ellipse_at_center,transparent_40%,rgba(0,0,0,0.35)_100%)]"
                />
                <div
                  className="absolute left-1/2 top-1/2 origin-center will-change-transform"
                  style={{
                    transform: `translate(calc(-50% + ${pan.x}px), calc(-50% + ${pan.y}px)) scale(${zoom})`,
                  }}
                >
                  {/* White artboard with drop shadow */}
                  <div className="relative bg-white shadow-[0_8px_28px_rgba(0,0,0,0.45)] ring-1 ring-black/20">
                    <svg
                      ref={svgRef}
                      viewBox="0 0 320 240"
                      width={420}
                      height={315}
                      className="block max-w-none"
                      role="img"
                      aria-label={`Logo preview for ${text}`}
                    >
                      <defs>
                        <clipPath id="ai-artboard-clip">
                          <rect x="0" y="0" width="320" height="240" />
                        </clipPath>
                      </defs>
                      <rect width="320" height="240" fill="#ffffff" />
                      <g
                        key={`logo-${icon}-${layout}`}
                        clipPath="url(#ai-artboard-clip)"
                        transform={`translate(${objectOffset.x} ${objectOffset.y})`}
                      >
                    {/* Empty blank artboard guide */}
                    {!showIcon && !brandLabel.trim() ? (
                      <text
                        x="160"
                        y="120"
                        textAnchor="middle"
                        fill="#94a3b8"
                        fontSize="12"
                        fontFamily="var(--font-body), sans-serif"
                      >
                        Blank artboard — type text or pick an icon
                      </text>
                    ) : null}

                    {layout === "badge" ? (
                      <>
                        {showIcon || brandLabel.trim() ? (
                          <circle
                            cx="160"
                            cy="100"
                            r="70"
                            fill="none"
                            stroke={color}
                            strokeWidth="2.5"
                          />
                        ) : null}
                        {showIcon ? (
                          <g transform="translate(128, 68)">
                            <IconGlyph
                              key={icon}
                              id={icon}
                              color={color}
                              size={64}
                            />
                          </g>
                        ) : null}
                        {showText && brandLabel.trim() ? (
                          <text
                            x="160"
                            y="200"
                            textAnchor="middle"
                            fill={color}
                            fontSize="18"
                            fontFamily="var(--font-display), sans-serif"
                            fontWeight="700"
                            letterSpacing="3"
                            textLength={Math.min(200, brandLabel.length * 14)}
                            lengthAdjust="spacingAndGlyphs"
                          >
                            {brandLabel}
                          </text>
                        ) : null}
                        {tagLabel.trim() ? (
                          <text
                            x="160"
                            y="222"
                            textAnchor="middle"
                            fill={color}
                            opacity="0.65"
                            fontSize="10"
                            letterSpacing="4"
                            textLength={Math.min(180, tagLabel.length * 11)}
                            lengthAdjust="spacingAndGlyphs"
                          >
                            {tagLabel}
                          </text>
                        ) : null}
                      </>
                    ) : null}

                        {layout === "horizontal" ? (
                          <>
                            {showIcon ? (
                              <g transform="translate(24, 84)">
                                <IconGlyph
                                  key={icon}
                                  id={icon}
                                  color={color}
                                  size={64}
                                />
                              </g>
                            ) : null}
                            {showText ? (
                              <>
                                <text
                                  x={showIcon ? 100 : 24}
                                  y="118"
                                  fill={color}
                                  fontSize="28"
                                  fontFamily="var(--font-display), sans-serif"
                                  fontWeight="700"
                                  textLength={showIcon ? 190 : 270}
                                  lengthAdjust="spacingAndGlyphs"
                                >
                                  {brandLabel}
                                </text>
                                <text
                                  x={showIcon ? 100 : 24}
                                  y="146"
                                  fill={color}
                                  opacity="0.7"
                                  fontSize="11"
                                  letterSpacing="3"
                                  textLength={showIcon ? 180 : 250}
                                  lengthAdjust="spacingAndGlyphs"
                                >
                                  {tagLabel}
                                </text>
                              </>
                            ) : null}
                          </>
                        ) : null}

                        {layout === "stacked" ? (
                          <>
                            {showIcon ? (
                              <g transform="translate(128, 28)">
                                <IconGlyph
                                  key={icon}
                                  id={icon}
                                  color={color}
                                  size={64}
                                />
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
                                  y1="120"
                                  x2="240"
                                  y2="120"
                                  stroke={color}
                                  strokeWidth="1.5"
                                  opacity="0.5"
                                />
                                <text
                                  x="160"
                                  y="160"
                                  textAnchor="middle"
                                  fill={color}
                                  fontSize="24"
                                  fontFamily="var(--font-display), sans-serif"
                                  fontWeight="700"
                                  letterSpacing="2"
                                  textLength={Math.min(220, brandLabel.length * 16)}
                                  lengthAdjust="spacingAndGlyphs"
                                >
                                  {brandLabel}
                                </text>
                                <text
                                  x="160"
                                  y="188"
                                  textAnchor="middle"
                                  fill={color}
                                  opacity="0.7"
                                  fontSize="11"
                                  letterSpacing="4"
                                  textLength={Math.min(200, tagLabel.length * 12)}
                                  lengthAdjust="spacingAndGlyphs"
                                >
                                  {tagLabel}
                                </text>
                              </>
                            ) : null}
                          </>
                        ) : null}
                      </g>
                    </svg>
                  </div>
                </div>
                <span className="pointer-events-none absolute left-3 top-3 rounded-sm bg-black/50 px-2 py-1 text-[10px] uppercase tracking-wider text-white/70">
                  {tool === "zoom"
                    ? zoomOutCursor
                      ? "Zoom out · Alt held"
                      : "Zoom in · hold Alt to zoom out"
                    : tool === "pan"
                      ? "Pan pasteboard"
                      : tool === "type"
                        ? "Type · edit brand text"
                        : tool === "brush"
                          ? "Brush · draw mode"
                          : tool === "move" || tool === "select"
                            ? "Move logo object"
                            : `${tool} tool`}
                </span>
              </div>
              )}
            </div>

            <aside className="demo-inspector-panel overflow-x-hidden border-t border-white/10 bg-[#2a2a2a] lg:border-l lg:border-t-0">
              <SoftScrollPanel accent="#5eead4" className="p-4">
              <div className="space-y-5">
              <label className="block text-[11px] uppercase tracking-[0.2em] text-[#5eead4]/80">
                Brand text
                <input
                  ref={textInputRef}
                  value={text}
                  onFocus={() => dispatch(setEditingField("text"))}
                  onChange={(e) =>
                    dispatch(commitArt({ text: e.target.value.slice(0, 16) }))
                  }
                  className={`mt-2 w-full border bg-black/20 px-3 py-2 text-sm outline-none focus:border-[#5eead4] ${
                    editingField === "text"
                      ? "border-[#5eead4]"
                      : "border-white/15"
                  }`}
                />
              </label>
              <label className="block text-[11px] uppercase tracking-[0.2em] text-[#5eead4]/80">
                Tagline
                <input
                  ref={tagInputRef}
                  value={tagline}
                  onFocus={() => dispatch(setEditingField("tagline"))}
                  onChange={(e) =>
                    dispatch(
                      commitArt({ tagline: e.target.value.slice(0, 18) }),
                    )
                  }
                  className={`mt-2 w-full border bg-black/20 px-3 py-2 text-sm outline-none focus:border-[#5eead4] ${
                    editingField === "tagline"
                      ? "border-[#5eead4]"
                      : "border-white/15"
                  }`}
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
                      onClick={() =>
                        dispatch(
                          commitArt({ icon: item.id, showIcon: true }),
                        )
                      }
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
                <div className="mt-2 grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: "badge", label: "Badge" },
                      { id: "horizontal", label: "Horiz" },
                      { id: "stacked", label: "Stack" },
                    ] as const
                  ).map((l) => (
                    <button
                      key={l.id}
                      type="button"
                      onClick={() => dispatch(commitArt({ layout: l.id }))}
                      className={`min-w-0 truncate px-1.5 py-2 text-[10px] uppercase tracking-wide ${
                        layout === l.id
                          ? "bg-[#5eead4] text-[#042028]"
                          : "border border-white/15 text-white/80"
                      }`}
                    >
                      {l.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-4 text-xs text-white/75">
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={showIcon}
                    onChange={(e) =>
                      dispatch(commitArt({ showIcon: e.target.checked }))
                    }
                    className="accent-[#5eead4]"
                  />
                  Icon
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={showText}
                    onChange={(e) =>
                      dispatch(commitArt({ showText: e.target.checked }))
                    }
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
                  {[
                    "#5eead4",
                    "#38bdf8",
                    "#67e8f9",
                    "#a5b4fc",
                    "#31a8ff",
                    "#94a3b8",
                    "#0f172a",
                  ].map((c) => (
                    <button
                      key={c}
                      type="button"
                      aria-label={`Color ${c}`}
                      onClick={() => dispatch(commitArt({ color: c }))}
                      className={`size-8 rounded-sm border-2 ${
                        color === c ? "border-white" : "border-transparent"
                      }`}
                      style={{ background: c }}
                    />
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#5eead4]/80">
                  Artboard
                </p>
                <button
                  type="button"
                  onClick={() => {
                    dispatch(fitView());
                  }}
                  className="border border-white/15 px-2 py-1 text-[10px] uppercase tracking-wider text-white/60 hover:border-[#5eead4]/50 hover:text-[#5eead4]"
                >
                  Reset view
                </button>
              </div>

              <div className="border border-white/10 bg-black/25 px-3 py-2">
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#5eead4]/70">
                  Tools check
                </p>
                <ul className="mt-2 space-y-1 text-[11px] text-white/60">
                  <li className={tool === "move" || tool === "select" ? "text-[#5eead4]" : ""}>
                    Move / Select · drag logo{" "}
                    {tool === "move" || tool === "select" ? "●" : "○"}
                  </li>
                  <li className={tool === "type" ? "text-[#5eead4]" : ""}>
                    Type · edit brand text {tool === "type" ? "●" : "○"}
                  </li>
                  <li className={tool === "pan" ? "text-[#5eead4]" : ""}>
                    Pan · pasteboard {tool === "pan" ? "●" : "○"}
                  </li>
                  <li className={tool === "zoom" ? "text-[#5eead4]" : ""}>
                    Zoom · Alt = out {tool === "zoom" ? "●" : "○"}
                  </li>
                  <li>
                    Text / Icon · panel fields{" "}
                    {showText || showIcon ? "●" : "○"}
                  </li>
                </ul>
              </div>
              </div>
              </SoftScrollPanel>
            </aside>
          </div>
        </div>
        <DemoServiceAside tool="illustrator" />
      </div>
      <DemoServiceBottom tool="illustrator" />
    </div>
  );
}
