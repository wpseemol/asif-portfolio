"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const MIN_ZOOM = 0.25;
const MAX_ZOOM = 8;

function editorSectionVisible() {
  const el = document.getElementById("studios");
  if (!el) return false;
  const r = el.getBoundingClientRect();
  return r.top < window.innerHeight * 0.92 && r.bottom > 80;
}

export function useZoomPan(enabled = true) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const spaceRef = useRef(false);
  const hoverRef = useRef(false);
  const zoomRef = useRef(1);
  const panRef = useRef({ x: 0, y: 0 });
  const panDragRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    origin: { x: number; y: number };
  }>({ active: false, startX: 0, startY: 0, origin: { x: 0, y: 0 } });

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [spaceHeld, setSpaceHeld] = useState(false);

  useEffect(() => {
    zoomRef.current = zoom;
  }, [zoom]);
  useEffect(() => {
    panRef.current = pan;
  }, [pan]);

  const zoomAtPoint = useCallback(
    (nextZoom: number, clientX: number, clientY: number) => {
      const viewport = viewportRef.current;
      if (!viewport) return;
      const rect = viewport.getBoundingClientRect();
      const mx = clientX - rect.left - rect.width / 2;
      const my = clientY - rect.top - rect.height / 2;
      const oldZoom = zoomRef.current;
      const z = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, nextZoom));
      if (z === oldZoom) return;
      const ratio = z / oldZoom;
      setZoom(z);
      setPan({
        x: mx - (mx - panRef.current.x) * ratio,
        y: my - (my - panRef.current.y) * ratio,
      });
    },
    [],
  );

  const zoomByStep = useCallback((direction: 1 | -1) => {
    const factor = direction > 0 ? 1.2 : 1 / 1.2;
    const z = Math.min(
      MAX_ZOOM,
      Math.max(MIN_ZOOM, zoomRef.current * factor),
    );
    setZoom(z);
    setPan({ x: 0, y: 0 });
  }, []);

  const fitView = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, []);

  const centerView = useCallback(() => {
    setPan({ x: 0, y: 0 });
  }, []);

  const resetView = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const isTyping = (t: EventTarget | null) => {
      const el = t as HTMLElement | null;
      if (!el) return false;
      const tag = el.tagName;
      return (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        el.isContentEditable
      );
    };

    const lockScroll = (e: Event) => {
      if (!spaceRef.current) return;
      e.preventDefault();
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (isTyping(e.target)) return;
      if (e.code === "Space") {
        const allow =
          hoverRef.current || editorSectionVisible() || spaceRef.current;
        if (!allow) return;
        e.preventDefault();
        if (!e.repeat) {
          spaceRef.current = true;
          setSpaceHeld(true);
        }
        return;
      }
      const mod = e.metaKey || e.ctrlKey;
      if (!mod) return;
      if (e.key === "=" || e.key === "+") {
        e.preventDefault();
        zoomByStep(1);
      } else if (e.key === "-" || e.key === "_") {
        e.preventDefault();
        zoomByStep(-1);
      } else if (e.key === "0") {
        e.preventDefault();
        fitView();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        spaceRef.current = false;
        setSpaceHeld(false);
        panDragRef.current.active = false;
      }
    };

    window.addEventListener("keydown", onKeyDown, { passive: false });
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("wheel", lockScroll, { passive: false });
    window.addEventListener("touchmove", lockScroll, { passive: false });
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("wheel", lockScroll);
      window.removeEventListener("touchmove", lockScroll);
    };
  }, [enabled, fitView, zoomByStep]);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport || !enabled) return;

    const onEnter = () => {
      hoverRef.current = true;
    };
    const onLeave = () => {
      hoverRef.current = false;
    };

    // Ctrl + wheel/click zoom in · Alt + wheel zoom out
    const onWheelNative = (e: WheelEvent) => {
      if (spaceRef.current) {
        e.preventDefault();
        return;
      }
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        zoomAtPoint(zoomRef.current * 1.14, e.clientX, e.clientY);
        return;
      }
      if (e.altKey) {
        e.preventDefault();
        zoomAtPoint(zoomRef.current / 1.14, e.clientX, e.clientY);
      }
    };

    viewport.addEventListener("pointerenter", onEnter);
    viewport.addEventListener("pointerleave", onLeave);
    viewport.addEventListener("wheel", onWheelNative, { passive: false });
    return () => {
      viewport.removeEventListener("pointerenter", onEnter);
      viewport.removeEventListener("pointerleave", onLeave);
      viewport.removeEventListener("wheel", onWheelNative);
    };
  }, [enabled, zoomAtPoint]);

  const startPan = (clientX: number, clientY: number) => {
    panDragRef.current = {
      active: true,
      startX: clientX,
      startY: clientY,
      origin: { ...panRef.current },
    };
  };

  const movePan = (clientX: number, clientY: number) => {
    if (!panDragRef.current.active) return false;
    setPan({
      x: panDragRef.current.origin.x + (clientX - panDragRef.current.startX),
      y: panDragRef.current.origin.y + (clientY - panDragRef.current.startY),
    });
    return true;
  };

  const endPan = () => {
    panDragRef.current.active = false;
  };

  const isSpace = () => spaceRef.current;

  const screenToLocal = (clientX: number, clientY: number) => {
    const viewport = viewportRef.current;
    if (!viewport) return { x: 0, y: 0 };
    const rect = viewport.getBoundingClientRect();
    return {
      x: (clientX - rect.left - panRef.current.x) / zoomRef.current,
      y: (clientY - rect.top - panRef.current.y) / zoomRef.current,
    };
  };

  return {
    viewportRef,
    zoom,
    pan,
    spaceHeld,
    zoomPercent: Math.round(zoom * 100),
    zoomByStep,
    fitView,
    centerView,
    resetView,
    startPan,
    movePan,
    endPan,
    isSpace,
    screenToLocal,
    zoomAtPoint,
  };
}
