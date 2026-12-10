"use client";

export type DemoTab = "photoshop" | "illustrator" | "premiere";

const items: { id: DemoTab; short: string; label: string }[] = [
  { id: "photoshop", short: "Ps", label: "Photoshop" },
  { id: "illustrator", short: "Ai", label: "Illustrator" },
  { id: "premiere", short: "Pr", label: "Premiere" },
];

export default function DemoEditorSwitch({
  tab,
  onChange,
  accent = "#31a8ff",
}: {
  tab: DemoTab;
  onChange: (id: DemoTab) => void;
  accent?: string;
}) {
  return (
    <div
      className="flex shrink-0 items-center gap-1 rounded-sm border border-white/15 bg-black/35 p-1"
      role="tablist"
      aria-label="Editor switch"
    >
      {items.map((item) => {
        const active = tab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.id)}
            className={`rounded-sm px-2.5 py-1.5 text-[11px] tracking-wide transition-colors ${
              active ? "font-medium text-black" : "text-white/70 hover:bg-white/10 hover:text-white"
            }`}
            style={active ? { background: accent } : undefined}
          >
            <span className="font-[family-name:var(--font-display)]">{item.short}</span>
            <span className="ml-1 hidden sm:inline">{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}
