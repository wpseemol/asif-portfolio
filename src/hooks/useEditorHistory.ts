"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { readDemoStorage, writeDemoStorage } from "@/lib/demo-storage";

type Options<T> = {
  key: string;
  initial: T;
  /** Max undo steps kept in memory + storage */
  max?: number;
  /** When false, skip restoring from localStorage (e.g. first paint) */
  restore?: boolean;
};

/**
 * Undo stack + browser localStorage for interactive demo editors.
 * Call `commit(next)` after meaningful edits; `undo()` / Ctrl+Z to go back.
 */
export function useEditorHistory<T>({
  key,
  initial,
  max = 20,
  restore = true,
}: Options<T>) {
  const [present, setPresent] = useState<T>(initial);
  const [canUndo, setCanUndo] = useState(false);
  const pastRef = useRef<T[]>([]);
  const presentRef = useRef<T>(initial);
  const hydratedRef = useRef(false);

  useEffect(() => {
    presentRef.current = present;
  }, [present]);

  // Restore from localStorage once on mount
  useEffect(() => {
    if (!restore || hydratedRef.current) return;
    hydratedRef.current = true;
    const saved = readDemoStorage<{ present: T; past: T[] }>(key);
    if (!saved?.present) return;
    presentRef.current = saved.present;
    pastRef.current = Array.isArray(saved.past) ? saved.past.slice(-max) : [];
    setPresent(saved.present);
    setCanUndo(pastRef.current.length > 0);
  }, [key, max, restore]);

  const persist = useCallback(
    (nextPresent: T, past: T[]) => {
      writeDemoStorage(key, {
        present: nextPresent,
        past: past.slice(-max),
      });
    },
    [key, max],
  );

  const commit = useCallback(
    (next: T | ((prev: T) => T), label?: string) => {
      void label;
      const prev = presentRef.current;
      const resolved =
        typeof next === "function" ? (next as (p: T) => T)(prev) : next;
      // Skip identical commits
      try {
        if (JSON.stringify(resolved) === JSON.stringify(prev)) {
          return resolved;
        }
      } catch {
        // continue
      }
      const past = [...pastRef.current, prev].slice(-max);
      pastRef.current = past;
      presentRef.current = resolved;
      setPresent(resolved);
      setCanUndo(past.length > 0);
      persist(resolved, past);
      return resolved;
    },
    [max, persist],
  );

  /** Soft update without pushing undo (e.g. live slider drag) */
  const replace = useCallback(
    (next: T | ((prev: T) => T)) => {
      const prev = presentRef.current;
      const resolved =
        typeof next === "function" ? (next as (p: T) => T)(prev) : next;
      presentRef.current = resolved;
      setPresent(resolved);
      persist(resolved, pastRef.current);
      return resolved;
    },
    [persist],
  );

  const undo = useCallback(() => {
    const past = pastRef.current;
    if (past.length === 0) return null;
    const previous = past[past.length - 1];
    const nextPast = past.slice(0, -1);
    pastRef.current = nextPast;
    presentRef.current = previous;
    setPresent(previous);
    setCanUndo(nextPast.length > 0);
    persist(previous, nextPast);
    return previous;
  }, [persist]);

  /** Push current state onto undo stack without changing present (start of a drag). */
  const checkpoint = useCallback(() => {
    const prev = presentRef.current;
    let clone: T;
    try {
      clone = JSON.parse(JSON.stringify(prev)) as T;
    } catch {
      clone = prev;
    }
    const past = [...pastRef.current, clone].slice(-max);
    pastRef.current = past;
    setCanUndo(past.length > 0);
    persist(prev, past);
  }, [max, persist]);

  const reset = useCallback(
    (value: T = initial) => {
      pastRef.current = [];
      presentRef.current = value;
      setPresent(value);
      setCanUndo(false);
      persist(value, []);
    },
    [initial, persist],
  );

  // Ctrl/Cmd+Z when not typing
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (
        t &&
        (t.tagName === "INPUT" ||
          t.tagName === "TEXTAREA" ||
          t.tagName === "SELECT" ||
          t.isContentEditable)
      ) {
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z" && !e.shiftKey) {
        e.preventDefault();
        undo();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [undo]);

  return {
    state: present,
    commit,
    replace,
    checkpoint,
    undo,
    reset,
    canUndo,
  };
}
