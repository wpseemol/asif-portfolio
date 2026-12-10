"use client";

import type { ReactNode } from "react";

type ToolId = string;

export type ToolItem = {
  id: ToolId;
  label: string;
  icon: ReactNode;
};

export type ToolGroup = {
  id: string;
  label: string;
  tools: ToolItem[];
};

type DemoToolRailProps = {
  accent: string;
  groups: ToolGroup[];
  active: ToolId;
  onSelect: (id: ToolId) => void;
};

const iconMove = (
  <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6">
    <path d="M12 3v18M3 12h18M8 7l4-4 4 4M8 17l4 4 4-4M7 8l-4 4 4 4M17 8l4 4-4 4" />
  </svg>
);
const iconCrop = (
  <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6">
    <path d="M6 3v15h15M3 6h15v15" />
  </svg>
);
const iconBrush = (
  <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6">
    <path d="M4 20c2-1 3-3 3-5 0-1 .5-2 2-2l9-9 3 3-9 9c0 1.5-1 2-2 2-2 0-4 1-5 2z" />
  </svg>
);
const iconEraser = (
  <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6">
    <path d="M7 17 3 13l10-10 8 8-10 10H7zM13 7l4 4" />
  </svg>
);
const iconDropper = (
  <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6">
    <path d="m14 6 4 4M4 20l7-7M15 5l4 4-2 2-4-4z" />
  </svg>
);
const iconPan = (
  <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6">
    <path d="M12 3v18M3 12h18" />
    <path d="m8 7 4-4 4 4M8 17l4 4 4-4M7 8l-4 4 4 4M17 8l4 4-4 4" />
  </svg>
);
const iconZoom = (
  <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6">
    <circle cx="10" cy="10" r="6" />
    <path d="m15 15 5 5M8 10h4M10 8v4" />
  </svg>
);
const iconSelect = (
  <svg viewBox="0 0 24 24" className="size-4" fill="currentColor">
    <path d="M5 3v16l4.5-4.2L13 21l2-1-3.4-6.1L18 13.5z" />
  </svg>
);
const iconPen = (
  <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6">
    <path d="M4 20h4l10-10-4-4L4 16v4zM14 6l4 4" />
  </svg>
);
const iconType = (
  <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6">
    <path d="M5 6h14M12 6v12M8 18h8" />
  </svg>
);
const iconRect = (
  <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6">
    <rect x="4" y="6" width="16" height="12" rx="1" />
  </svg>
);
const iconEllipse = (
  <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6">
    <ellipse cx="12" cy="12" rx="8" ry="6" />
  </svg>
);
const iconRazor = (
  <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6">
    <path d="M4 8h16M12 4v16M8 12h8" />
  </svg>
);
const iconRipple = (
  <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6">
    <path d="M4 8h7v8H4zM13 8h7v8h-7zM11 12h2" />
  </svg>
);

export const photoshopToolGroups: ToolGroup[] = [
  {
    id: "transform",
    label: "Transform",
    tools: [
      { id: "move", label: "Move", icon: iconMove },
      { id: "crop", label: "Crop", icon: iconCrop },
    ],
  },
  {
    id: "retouch",
    label: "Retouch",
    tools: [
      { id: "brush", label: "Brush", icon: iconBrush },
      { id: "eraser", label: "Eraser", icon: iconEraser },
      { id: "eyedropper", label: "Eyedropper", icon: iconDropper },
    ],
  },
  {
    id: "type",
    label: "Type",
    tools: [{ id: "type", label: "Type", icon: iconType }],
  },
  {
    id: "view",
    label: "View",
    tools: [
      { id: "pan", label: "Pan", icon: iconPan },
      { id: "zoom", label: "Zoom", icon: iconZoom },
    ],
  },
];

export const illustratorToolGroups: ToolGroup[] = [
  {
    id: "select",
    label: "Select",
    tools: [
      { id: "select", label: "Selection", icon: iconSelect },
      { id: "move", label: "Move", icon: iconMove },
    ],
  },
  {
    id: "draw",
    label: "Draw",
    tools: [
      { id: "pen", label: "Pen", icon: iconPen },
      { id: "brush", label: "Brush", icon: iconBrush },
      { id: "type", label: "Type", icon: iconType },
      { id: "rect", label: "Rectangle", icon: iconRect },
      { id: "ellipse", label: "Ellipse", icon: iconEllipse },
    ],
  },
  {
    id: "view",
    label: "View",
    tools: [
      { id: "pan", label: "Pan", icon: iconPan },
      { id: "zoom", label: "Zoom", icon: iconZoom },
    ],
  },
];

export const premiereToolGroups: ToolGroup[] = [
  {
    id: "edit",
    label: "Edit",
    tools: [
      { id: "select", label: "Selection", icon: iconSelect },
      { id: "razor", label: "Razor", icon: iconRazor },
      { id: "ripple", label: "Ripple edit", icon: iconRipple },
    ],
  },
  {
    id: "draw",
    label: "Draw",
    tools: [{ id: "pen", label: "Pen", icon: iconPen }],
  },
  {
    id: "view",
    label: "View",
    tools: [
      { id: "pan", label: "Pan", icon: iconPan },
      { id: "zoom", label: "Zoom", icon: iconZoom },
    ],
  },
];

export default function DemoToolRail({
  accent,
  groups,
  active,
  onSelect,
}: DemoToolRailProps) {
  return (
    <aside
      className="demo-tool-rail flex w-11 shrink-0 flex-col items-center gap-0.5 border-r border-white/10 bg-black/55 py-2"
      aria-label="Tools"
    >
      {groups.map((group, gi) => (
        <div key={group.id} className="flex w-full flex-col items-center gap-0.5" role="group" aria-label={group.label}>
          {gi > 0 ? (
            <div className="my-1 h-px w-6 bg-white/15" aria-hidden />
          ) : null}
          {group.tools.map((tool) => {
            const isActive = active === tool.id;
            return (
              <button
                key={tool.id}
                type="button"
                title={`${group.label}: ${tool.label}`}
                aria-label={tool.label}
                aria-pressed={isActive}
                onClick={() => onSelect(tool.id)}
                className={`flex size-8 items-center justify-center rounded-sm transition-colors ${
                  isActive
                    ? "text-black"
                    : "text-white/70 hover:bg-white/10 hover:text-white"
                }`}
                style={
                  isActive ? { background: accent, color: "#0a0a0a" } : undefined
                }
              >
                {tool.icon}
              </button>
            );
          })}
        </div>
      ))}
    </aside>
  );
}
