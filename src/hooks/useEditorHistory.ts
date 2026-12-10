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
  const [canRedo, setCanRedo] = useState(false);
  const pastRef = useRef<T[]>([]);
  const futureRef = useRef<T[]>([]);
  const presentRef = useRef<T>(initial);
  const hydratedRef = useRef(false);

  useEffect(() => {
    presentRef.current = present;
  }, [present]);

  // Restore from localStorage once on mount
  useEffect(() => {
    if (!restore || hydratedRef.current) return;
    hydratedRef.current = true;
    const saved = readDemoStorage<{ present: T; past: T[]; future?: T[] }>(
      key,
    );
    if (!saved?.present) return;
    presentRef.current = saved.present;
    pastRef.current = Array.isArray(saved.past) ? saved.past.slice(-max) : [];
    futureRef.current = Array.isArray(saved.future)
      ? saved.future.slice(-max)
      : [];
    setPresent(saved.present);
    setCanUndo(pastRef.current.length > 0);
    setCanRedo(futureRef.current.length > 0);
  }, [key, max, restore]);

  const persist = useCallback(
    (nextPresent: T, past: T[], future: T[] = futureRef.current) => {
      writeDemoStorage(key, {
        present: nextPresent,
        past: past.slice(-max),
        future: future.slice(-max),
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
      futureRef.current = [];
      presentRef.current = resolved;
      setPresent(resolved);
      setCanUndo(past.length > 0);
      setCanRedo(false);
      persist(resolved, past, []);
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
    const nextFuture = [presentRef.current, ...futureRef.current].slice(
      0,
      max,
    );
    pastRef.current = nextPast;
    futureRef.current = nextFuture;
    presentRef.current = previous;
    setPresent(previous);
    setCanUndo(nextPast.length > 0);
    setCanRedo(nextFuture.length > 0);
    persist(previous, nextPast, nextFuture);
    return previous;
  }, [max, persist]);

  const redo = useCallback(() => {
    const future = futureRef.current;
    if (future.length === 0) return null;
    const next = future[0];
    const nextFuture = future.slice(1);
    const nextPast = [...pastRef.current, presentRef.current].slice(-max);
    pastRef.current = nextPast;
    futureRef.current = nextFuture;
    presentRef.current = next;
    setPresent(next);
    setCanUndo(nextPast.length > 0);
    setCanRedo(nextFuture.length > 0);
    persist(next, nextPast, nextFuture);
    return next;
  }, [max, persist]);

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
    futureRef.current = [];
    setCanUndo(past.length > 0);
    setCanRedo(false);
    persist(prev, past, []);
  }, [max, persist]);

  const reset = useCallback(
    (value: T = initial) => {
      pastRef.current = [];
      futureRef.current = [];
      presentRef.current = value;
      setPresent(value);
      setCanUndo(false);
      setCanRedo(false);
      persist(value, [], []);
    },
    [initial, persist],
  );

  // Ctrl/Cmd+Z undo · Ctrl/Cmd+Shift+Z redo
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
      if (!(e.metaKey || e.ctrlKey)) return;
      if (e.key.toLowerCase() === "z" && e.shiftKey) {
        e.preventDefault();
        redo();
        return;
      }
      if (e.key.toLowerCase() === "z" && !e.shiftKey) {
        e.preventDefault();
        undo();
        return;
      }
      if (e.key.toLowerCase() === "y") {
        e.preventDefault();
        redo();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [undo, redo]);

  return {
    state: present,
    commit,
    replace,
    checkpoint,
    undo,
    redo,
    reset,
    canUndo,
    canRedo,
  };
}
