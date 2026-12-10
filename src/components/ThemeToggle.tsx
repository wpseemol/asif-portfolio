"use client";

import { useTheme } from "./ThemeProvider";

export default function ThemeToggle() {
  const { theme, toggleTheme, ready } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={
        ready
          ? isDark
            ? "Switch to white mode"
            : "Switch to dark mode"
          : "Toggle color theme"
      }
      title={isDark ? "White mode" : "Dark mode"}
      className="inline-flex h-9 items-center gap-2 border border-[var(--border)] px-2.5 text-[var(--fg-muted)] transition-colors hover:border-[var(--sage)] hover:text-[var(--fg)]"
    >
      {isDark ? (
        <svg
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden
        >
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
      ) : (
        <svg
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden
        >
          <path d="M21 14.5A8.5 8.5 0 1 1 9.5 3a7 7 0 0 0 11.5 11.5Z" />
        </svg>
      )}
      <span className="hidden text-xs tracking-wide sm:inline">
        {ready ? (isDark ? "Light" : "Dark") : "Theme"}
      </span>
    </button>
  );
}
