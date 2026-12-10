"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Props = {
  children: React.ReactNode;
  className?: string;
  /** Accent for the “more below” chevron */
  accent?: string;
};

/**
 * Scrollable panel with hidden scrollbar.
 * Shows a bottom chevron when more content is below.
 */
export default function SoftScrollPanel({
  children,
  className = "",
  accent = "#31a8ff",
}: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [moreBelow, setMoreBelow] = useState(false);
  const [moreAbove, setMoreAbove] = useState(false);

  const update = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const { scrollTop, scrollHeight, clientHeight } = el;
    const slack = 8;
    setMoreBelow(scrollTop + clientHeight < scrollHeight - slack);
    setMoreAbove(scrollTop > slack);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    update();
    el.addEventListener("scroll", update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    // Watch content size changes
    const mo = new MutationObserver(update);
    mo.observe(el, { childList: true, subtree: true, characterData: true });
    return () => {
      el.removeEventListener("scroll", update);
      ro.disconnect();
      mo.disconnect();
    };
  }, [update]);

  return (
    <div className={`relative flex min-h-0 min-w-0 flex-1 flex-col ${className}`}>
      {moreAbove ? (
        <div
          className="pointer-events-none absolute inset-x-0 top-0 z-10 flex justify-center bg-gradient-to-b from-black/50 to-transparent pb-4 pt-1"
          aria-hidden
        >
          <span
            className="flex size-5 items-center justify-center rounded-full bg-black/55 text-white/70"
            style={{ color: accent }}
          >
            <svg viewBox="0 0 16 16" className="size-3" fill="currentColor">
              <path d="M8 5.2 3.6 9.6l1.1 1.1L8 7.4l3.3 3.3 1.1-1.1z" />
            </svg>
          </span>
        </div>
      ) : null}

      <div
        ref={ref}
        className="demo-soft-scroll min-h-0 flex-1 overflow-x-hidden overflow-y-auto"
      >
        {children}
      </div>

      {moreBelow ? (
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex justify-center bg-gradient-to-t from-black/55 to-transparent pb-1 pt-5"
          aria-hidden
        >
          <span
            className="flex size-5 animate-bounce items-center justify-center rounded-full bg-black/60 text-white/80"
            style={{ color: accent }}
            title="Scroll for more"
          >
            <svg viewBox="0 0 16 16" className="size-3" fill="currentColor">
              <path d="M8 10.8 12.4 6.4l-1.1-1.1L8 8.6 4.7 5.3 3.6 6.4z" />
            </svg>
          </span>
        </div>
      ) : null}
    </div>
  );
}
