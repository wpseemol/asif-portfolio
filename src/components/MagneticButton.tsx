"use client";

import { useRef } from "react";
import gsap from "gsap";

type MagneticButtonProps = {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  href?: string;
  download?: string | boolean;
  /** @deprecated No longer moves the button — flair only */
  strength?: number;
  as?: "button" | "a";
  variant?: "fill" | "stroke" | "soft";
};

function getXY(el: HTMLElement, e: { clientX: number; clientY: number }) {
  const { left, top, width, height } = el.getBoundingClientRect();
  const x = gsap.utils.clamp(
    0,
    100,
    gsap.utils.mapRange(0, width, 0, 100)(e.clientX - left),
  );
  const y = gsap.utils.clamp(
    0,
    100,
    gsap.utils.mapRange(0, height, 0, 100)(e.clientY - top),
  );
  return { x, y };
}

export default function MagneticButton({
  children,
  className = "",
  onClick,
  type = "button",
  disabled,
  href,
  download,
  as,
  variant = "fill",
}: MagneticButtonProps) {
  const rootRef = useRef<HTMLElement | null>(null);
  const flairRef = useRef<HTMLSpanElement | null>(null);
  const isLink = Boolean(href) || as === "a";

  const onEnter = (e: React.MouseEvent<HTMLElement>) => {
    const root = rootRef.current;
    const flair = flairRef.current;
    if (!root || !flair || disabled) return;
    const { x, y } = getXY(root, e);
    root.classList.add("is-flair-active");
    gsap.set(flair, { xPercent: x, yPercent: y, scale: 0 });
    gsap.to(flair, { scale: 1, duration: 0.45, ease: "power2.out" });
  };

  const onMove = (e: React.MouseEvent<HTMLElement>) => {
    const root = rootRef.current;
    const flair = flairRef.current;
    if (!root || !flair || disabled) return;
    const { x, y } = getXY(root, e);
    gsap.to(flair, {
      xPercent: x,
      yPercent: y,
      duration: 0.4,
      ease: "power2.out",
      overwrite: "auto",
    });
  };

  const onLeave = (e: React.MouseEvent<HTMLElement>) => {
    const root = rootRef.current;
    const flair = flairRef.current;
    if (!root || !flair) return;
    const { x, y } = getXY(root, e);
    gsap.killTweensOf(flair);
    gsap.to(flair, {
      xPercent: x > 90 ? x + 20 : x < 10 ? x - 20 : x,
      yPercent: y > 90 ? y + 20 : y < 10 ? y - 20 : y,
      scale: 0,
      duration: 0.35,
      ease: "power2.out",
    });
    root.classList.remove("is-flair-active");
  };

  const classes = [
    "button button--flair",
    `button--${variant}`,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const content = (
    <>
      <span ref={flairRef} className="button__flair" aria-hidden />
      <span className="button__label">{children}</span>
    </>
  );

  if (isLink && href) {
    return (
      <a
        ref={rootRef as React.RefObject<HTMLAnchorElement>}
        href={href}
        download={download}
        target={href.startsWith("http") ? "_blank" : undefined}
        rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
        className={classes}
        onMouseEnter={onEnter}
        onMouseMove={onMove}
        onMouseLeave={onLeave}
        onClick={onClick}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      ref={rootRef as React.RefObject<HTMLButtonElement>}
      type={type}
      disabled={disabled}
      className={classes}
      onMouseEnter={onEnter}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      onClick={onClick}
    >
      {content}
    </button>
  );
}
