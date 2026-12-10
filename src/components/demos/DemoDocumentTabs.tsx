"use client";

export type DemoDocTab = {
  id: string;
  title: string;
  minimized?: boolean;
};

type Props = {
  accent: string;
  tabs: DemoDocTab[];
  activeId: string;
  onSelect: (id: string) => void;
  onClose: (id: string) => void;
  onMinimize: (id: string) => void;
  onRestore: (id: string) => void;
  onNew?: () => void;
  newLabel?: string;
};

export default function DemoDocumentTabs({
  accent,
  tabs,
  activeId,
  onSelect,
  onClose,
  onMinimize,
  onRestore,
  onNew,
  newLabel = "New",
}: Props) {
  if (tabs.length === 0) return null;

  return (
    <div className="demo-doc-tabs flex min-h-[36px] items-stretch gap-0.5 overflow-x-auto border-b border-white/10 bg-black/40 px-1.5">
      {tabs.map((tab) => {
        const active = tab.id === activeId && !tab.minimized;
        const minimized = Boolean(tab.minimized);
        return (
          <div
            key={tab.id}
            className={`group flex max-w-[11rem] shrink-0 items-center gap-0.5 border-b-2 px-1.5 py-1 text-[11px] ${
              active
                ? "border-transparent bg-white/10 text-white"
                : minimized
                  ? "border-transparent text-white/40"
                  : "border-transparent text-white/60 hover:bg-white/5 hover:text-white/85"
            }`}
            style={
              active
                ? { borderBottomColor: accent, color: accent }
                : undefined
            }
          >
            <button
              type="button"
              title={minimized ? `Restore ${tab.title}` : `Open ${tab.title}`}
              onClick={() =>
                minimized ? onRestore(tab.id) : onSelect(tab.id)
              }
              className="min-w-0 flex-1 truncate px-1 text-left"
            >
              {minimized ? `— ${tab.title}` : tab.title}
            </button>
            {!minimized && active ? (
              <button
                type="button"
                aria-label={`Minimize ${tab.title}`}
                title="Minimize"
                onClick={(e) => {
                  e.stopPropagation();
                  onMinimize(tab.id);
                }}
                className="flex size-5 shrink-0 items-center justify-center rounded-sm text-white/45 hover:bg-white/10 hover:text-white"
              >
                <svg viewBox="0 0 16 16" className="size-3" fill="currentColor">
                  <rect x="3" y="8" width="10" height="1.5" rx="0.5" />
                </svg>
              </button>
            ) : null}
            {minimized ? (
              <button
                type="button"
                aria-label={`Restore ${tab.title}`}
                title="Restore"
                onClick={(e) => {
                  e.stopPropagation();
                  onRestore(tab.id);
                }}
                className="flex size-5 shrink-0 items-center justify-center rounded-sm text-white/45 hover:bg-white/10 hover:text-white"
              >
                <svg
                  viewBox="0 0 16 16"
                  className="size-3"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                >
                  <rect x="3" y="3" width="10" height="10" rx="1" />
                </svg>
              </button>
            ) : null}
            <button
              type="button"
              aria-label={`Close ${tab.title}`}
              title="Close"
              disabled={tabs.length <= 1}
              onClick={(e) => {
                e.stopPropagation();
                onClose(tab.id);
              }}
              className="flex size-5 shrink-0 items-center justify-center rounded-sm text-white/35 hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-25"
            >
              ×
            </button>
          </div>
        );
      })}
      {onNew ? (
        <button
          type="button"
          title={newLabel}
          onClick={onNew}
          className="ml-0.5 flex shrink-0 items-center gap-1 px-2 text-[11px] text-white/50 hover:bg-white/5 hover:text-white"
          style={{ color: undefined }}
        >
          <span style={{ color: accent }}>+</span>
          <span className="hidden sm:inline">{newLabel}</span>
        </button>
      ) : null}
    </div>
  );
}
