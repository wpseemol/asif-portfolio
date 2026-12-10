"use client";

import type { ReactNode } from "react";

type ToolId = string;

type ToolItem = {
  id: ToolId;
  label: string;
  icon: ReactNode;
};

type DemoToolRailProps = {
  accent: string;
  tools: ToolItem[];
  active: ToolId;
  onSelect: (id: ToolId) => void;
};

export const photoshopTools: ToolItem[] = [
  {
    id: "move",
    label: "Move",
    icon: (
      <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="M12 3v18M3 12h18M8 7l4-4 4 4M8 17l4 4 4-4M7 8l-4 4 4 4M17 8l4 4-4 4" />
      </svg>
    ),
  },
  {
    id: "crop",
    label: "Crop",
    icon: (
      <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="M6 3v15h15M3 6h15v15" />
      </svg>
    ),
  },
  {
    id: "brush",
    label: "Brush",
    icon: (
      <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="M4 20c2-1 3-3 3-5 0-1 .5-2 2-2l9-9 3 3-9 9c0 1.5-1 2-2 2-2 0-4 1-5 2z" />
      </svg>
    ),
  },
  {
    id: "eraser",
    label: "Eraser",
    icon: (
      <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="M7 17 3 13l10-10 8 8-10 10H7zM13 7l4 4" />
      </svg>
    ),
  },
  {
    id: "eyedropper",
    label: "Eyedropper",
    icon: (
      <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="m14 6 4 4M4 20l7-7M15 5l4 4-2 2-4-4z" />
      </svg>
    ),
  },
  {
    id: "hand",
    label: "Hand",
    icon: (
      <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="M8 11V6a1 1 0 0 1 2 0v4M10 10V5a1 1 0 0 1 2 0v5M12 10V6a1 1 0 0 1 2 0v6M14 12V8a1 1 0 0 1 2 0v7c0 3-2 5-5 5H9c-2.5 0-4-1.5-4-4v-5a1 1 0 0 1 2 0v2" />
      </svg>
    ),
  },
  {
    id: "zoom",
    label: "Zoom",
    icon: (
      <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6">
        <circle cx="10" cy="10" r="6" />
        <path d="m15 15 5 5M8 10h4M10 8v4" />
      </svg>
    ),
  },
];

export const illustratorTools: ToolItem[] = [
  {
    id: "select",
    label: "Selection",
    icon: (
      <svg viewBox="0 0 24 24" className="size-4" fill="currentColor">
        <path d="M5 3v16l4.5-4.2L13 21l2-1-3.4-6.1L18 13.5z" />
      </svg>
    ),
  },
  {
    id: "pen",
    label: "Pen",
    icon: (
      <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="M4 20h4l10-10-4-4L4 16v4zM14 6l4 4" />
      </svg>
    ),
  },
  {
    id: "type",
    label: "Type",
    icon: (
      <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="M5 6h14M12 6v12M8 18h8" />
      </svg>
    ),
  },
  {
    id: "rect",
    label: "Rectangle",
    icon: (
      <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6">
        <rect x="4" y="6" width="16" height="12" rx="1" />
      </svg>
    ),
  },
  {
    id: "ellipse",
    label: "Ellipse",
    icon: (
      <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6">
        <ellipse cx="12" cy="12" rx="8" ry="6" />
      </svg>
    ),
  },
  {
    id: "hand",
    label: "Hand",
    icon: (
      <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="M8 11V6a1 1 0 0 1 2 0v4M10 10V5a1 1 0 0 1 2 0v5M12 10V6a1 1 0 0 1 2 0v6M14 12V8a1 1 0 0 1 2 0v7c0 3-2 5-5 5H9c-2.5 0-4-1.5-4-4v-5a1 1 0 0 1 2 0v2" />
      </svg>
    ),
  },
  {
    id: "zoom",
    label: "Zoom",
    icon: (
      <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6">
        <circle cx="10" cy="10" r="6" />
        <path d="m15 15 5 5M8 10h4M10 8v4" />
      </svg>
    ),
  },
];

export const premiereTools: ToolItem[] = [
  {
    id: "select",
    label: "Selection",
    icon: (
      <svg viewBox="0 0 24 24" className="size-4" fill="currentColor">
        <path d="M5 3v16l4.5-4.2L13 21l2-1-3.4-6.1L18 13.5z" />
      </svg>
    ),
  },
  {
    id: "razor",
    label: "Razor",
    icon: (
      <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="M4 8h16M12 4v16M8 12h8" />
      </svg>
    ),
  },
  {
    id: "ripple",
    label: "Ripple edit",
    icon: (
      <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="M4 8h7v8H4zM13 8h7v8h-7zM11 12h2" />
      </svg>
    ),
  },
  {
    id: "pen",
    label: "Pen",
    icon: (
      <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="M4 20h4l10-10-4-4L4 16v4zM14 6l4 4" />
      </svg>
    ),
  },
  {
    id: "hand",
    label: "Hand",
    icon: (
      <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="M8 11V6a1 1 0 0 1 2 0v4M10 10V5a1 1 0 0 1 2 0v5M12 10V6a1 1 0 0 1 2 0v6M14 12V8a1 1 0 0 1 2 0v7c0 3-2 5-5 5H9c-2.5 0-4-1.5-4-4v-5a1 1 0 0 1 2 0v2" />
      </svg>
    ),
  },
  {
    id: "zoom",
    label: "Zoom",
    icon: (
      <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6">
        <circle cx="10" cy="10" r="6" />
        <path d="m15 15 5 5M8 10h4M10 8v4" />
      </svg>
    ),
  },
];

export default function DemoToolRail({
  accent,
  tools,
  active,
  onSelect,
}: DemoToolRailProps) {
  return (
    <aside
      className="demo-tool-rail flex w-11 shrink-0 flex-col items-center gap-1 border-r border-white/10 bg-black/55 py-2"
      aria-label="Tools"
    >
      {tools.map((tool) => {
        const isActive = active === tool.id;
        return (
          <button
            key={tool.id}
            type="button"
            title={tool.label}
            aria-label={tool.label}
            aria-pressed={isActive}
            onClick={() => onSelect(tool.id)}
            className={`flex size-8 items-center justify-center rounded-sm transition-colors ${
              isActive ? "text-black" : "text-white/70 hover:bg-white/10 hover:text-white"
            }`}
            style={
              isActive
                ? { background: accent, color: "#0a0a0a" }
                : undefined
            }
          >
            {tool.icon}
          </button>
        );
      })}
    </aside>
  );
}
