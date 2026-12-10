"use client";

import { useEffect, useState } from "react";

/** Tracks Alt / Shift for zoom-out cursor and tool modifiers. */
export function useModifierKeys() {
  const [altHeld, setAltHeld] = useState(false);
  const [shiftHeld, setShiftHeld] = useState(false);

  useEffect(() => {
    const sync = (e: KeyboardEvent | MouseEvent) => {
      setAltHeld(Boolean(e.altKey));
      setShiftHeld(Boolean(e.shiftKey));
    };
    const clear = () => {
      setAltHeld(false);
      setShiftHeld(false);
    };
    window.addEventListener("keydown", sync);
    window.addEventListener("keyup", sync);
    window.addEventListener("mousemove", sync);
    window.addEventListener("blur", clear);
    return () => {
      window.removeEventListener("keydown", sync);
      window.removeEventListener("keyup", sync);
      window.removeEventListener("mousemove", sync);
      window.removeEventListener("blur", clear);
    };
  }, []);

  return { altHeld, shiftHeld };
}
