"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import GravityBackground from "./GravityBackground";
import MagneticButton from "./MagneticButton";

const CRAFT_MARKS = [
  { id: "ps", label: "Ps", name: "Photoshop", tone: "#31a8ff" },
  { id: "ai", label: "Ai", name: "Illustrator", tone: "#ff9a00" },
  { id: "pr", label: "Pr", name: "Premiere", tone: "#9999ff" },
  { id: "lr", label: "Lr", name: "Lightroom", tone: "#31a8ff" },
] as const;

const CRAFT_WORDS = [
  "BRAND",
  "TYPE",
  "MOTION",
  "EDIT",
  "COLOR",
  "LAYOUT",
  "FRAME",
  "CUT",
] as const;

export default function Hero() {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const root = rootRef.current;
    if (!root) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      // Entrance — brand leads, craft follows (bubbles stay independent)
      const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
      intro
        .from("[data-hero-portrait]", {
          scale: 1.08,
          opacity: 0,
          duration: 1.5,
          ease: "power2.out",
        })
        .from(
          "[data-hero-kicker]",
          { y: 18, opacity: 0, duration: 0.7 },
          0.2,
        )
        .from(
          "[data-hero-brand-line]",
          { y: "110%", rotate: 3, duration: 1.05, stagger: 0.1 },
          0.28,
        )
        .from("[data-hero-line]", { y: 28, opacity: 0, duration: 0.85 }, "-=0.55")
        .from("[data-hero-sub]", { y: 20, opacity: 0, duration: 0.7 }, "-=0.45")
        .from("[data-hero-cta]", { y: 16, opacity: 0, duration: 0.6 }, "-=0.4")
        .from(
          "[data-hero-craft]",
          { y: 24, opacity: 0, duration: 0.7, stagger: 0.06 },
          "-=0.55",
        )
        .from(
          "[data-hero-rail] span",
          { x: 28, opacity: 0, duration: 0.55, stagger: 0.04 },
          "-=0.5",
        )
        .from("[data-hero-hint]", { opacity: 0, duration: 0.8 }, "-=0.35");

      // Scroll weight — typography + Adobe craft backdrop only (never the bubbles)
      const scroll = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: "bottom top",
          scrub: 1.15,
        },
      });

      scroll
        .to(
          "[data-hero-portrait]",
          { yPercent: 18, scale: 1.12, opacity: 0.55 },
          0,
        )
        .to(
          "[data-hero-wash]",
          { opacity: 0.92 },
          0,
        )
        .to(
          "[data-hero-brand]",
          {
            y: -70,
            letterSpacing: "-0.06em",
            opacity: 0.22,
          },
          0,
        )
        .to(
          "[data-hero-kicker]",
          { y: -36, opacity: 0, letterSpacing: "0.55em" },
          0,
        )
        .to(
          "[data-hero-copy]",
          { y: -48, opacity: 0 },
          0,
        )
        .to(
          "[data-hero-cta]",
          { y: -28, opacity: 0 },
          0,
        )
        .to(
          "[data-hero-hint]",
          { opacity: 0 },
          0,
        )
        .to(
          "[data-hero-ghost]",
          { yPercent: -28, opacity: 0.14, letterSpacing: "0.18em" },
          0,
        )
        .to(
          "[data-hero-craft]",
          {
            y: (i: number) => (i % 2 === 0 ? -120 : -70),
            x: (i: number) => (i % 2 === 0 ? 40 : -50),
            rotate: (i: number) => (i % 2 === 0 ? -8 : 10),
            opacity: 0.15,
            stagger: 0.02,
          },
          0,
        )
        .to(
          "[data-hero-rail]",
          { yPercent: -35, opacity: 0.25 },
          0,
        )
        .to(
          "[data-hero-weight]",
          { scaleX: 1, opacity: 0.7 },
          0,
        );
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="top"
      ref={rootRef}
      className="relative z-[2] min-h-[100svh] overflow-hidden bg-(--bg)"
    >
      <div
        data-hero-portrait
        className="pointer-events-none absolute inset-0 z-0 will-change-transform"
      >
        <Image
          src="/images/asif-portrait.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-[center_18%] opacity-90 md:object-[68%_20%] md:opacity-100"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-r from-(--hero-scrim-from) via-(--overlay-mid) to-(--overlay-soft)"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-t from-(--hero-scrim-from) via-transparent to-(--overlay-soft)"
        />
        <div
          data-hero-wash
          aria-hidden
          className="absolute inset-0 opacity-0"
          style={{
            background:
              "radial-gradient(60% 50% at 78% 35%, color-mix(in oklab, #31a8ff 18%, transparent), transparent 70%), radial-gradient(45% 40% at 20% 70%, color-mix(in oklab, #ff9a00 12%, transparent), transparent 65%)",
          }}
        />
      </div>

      {/* Bubbles stay fully independent — no scroll tweens on this layer */}
      <GravityBackground />

      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[1] opacity-40 [background-image:radial-gradient(var(--dot)_1px,transparent_1px)] [background-size:26px_26px]"
      />

      {/* Giant ghost craft word — stylish weight behind the brand */}
      <p
        data-hero-ghost
        aria-hidden
        className="pointer-events-none absolute bottom-[8%] left-[-4%] z-[3] select-none font-[family-name:var(--font-display)] text-[22vw] font-extrabold leading-none tracking-[-0.07em] text-(--fg)/[0.045] md:bottom-[12%] md:left-0 md:text-[16vw]"
      >
        DESIGN
      </p>

      {/* Adobe craft chips — scroll parallax only, never hit-test */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[3] overflow-hidden"
      >
        {CRAFT_MARKS.map((mark, i) => {
          const spots = [
            { top: "16%", left: "58%" },
            { top: "34%", left: "72%" },
            { top: "58%", left: "62%" },
            { top: "76%", left: "78%" },
          ] as const;
          const spot = spots[i] ?? spots[0];
          return (
          <div
            key={mark.id}
            data-hero-craft
            className="absolute flex items-center gap-2.5 will-change-transform"
            style={{
              top: spot.top,
              left: spot.left,
              color: mark.tone,
            }}
          >
            <span
              className="inline-flex size-9 items-center justify-center rounded-[0.55rem] border text-[11px] font-bold tracking-wide md:size-10 md:text-xs"
              style={{
                borderColor: `color-mix(in oklab, ${mark.tone} 55%, transparent)`,
                background: `color-mix(in oklab, ${mark.tone} 14%, transparent)`,
                color: mark.tone,
                boxShadow: `0 10px 30px color-mix(in oklab, ${mark.tone} 18%, transparent)`,
              }}
            >
              {mark.label}
            </span>
            <span className="hidden font-[family-name:var(--font-display)] text-[11px] uppercase tracking-[0.28em] text-(--fg)/55 lg:inline">
              {mark.name}
            </span>
          </div>
          );
        })}
      </div>

      <div className="site-container pointer-events-none relative z-10 flex min-h-[100svh] flex-col justify-end pb-16 pt-28 md:justify-center md:pb-24 md:pt-24">
        <div className="max-w-xl">
          <p
            data-hero-kicker
            className="mb-5 text-[10px] font-medium uppercase tracking-[0.42em] text-(--fg-muted) md:text-[11px]"
          >
            Graphic design · Video · Content
          </p>

          <p
            data-hero-brand
            className="font-[family-name:var(--font-display)] text-5xl font-extrabold leading-[0.9] tracking-[-0.035em] text-(--fg) will-change-transform sm:text-6xl md:text-7xl lg:text-[6.6rem]"
          >
            <span className="block overflow-hidden">
              <span data-hero-brand-line className="inline-block">
                Asif Iqbol
              </span>
            </span>
            <span className="mt-1 block overflow-hidden md:mt-2">
              <span data-hero-brand-line className="inline-block">
                Suzon
              </span>
            </span>
          </p>

          {/* Weight bar that grows on scroll — portfolio craft signal */}
          <div
            aria-hidden
            className="mt-5 h-px w-28 origin-left overflow-hidden bg-(--fg)/15 md:mt-6"
          >
            <div
              data-hero-weight
              className="h-full w-full origin-left scale-x-35 bg-(--sage-bright)"
            />
          </div>

          <div data-hero-copy>
            <h1
              data-hero-line
              className="mt-6 max-w-md font-[family-name:var(--font-display)] text-xl font-medium leading-snug tracking-[-0.02em] text-(--fg)/90 md:text-2xl"
            >
              Design that holds weight.
              <span className="block text-(--fg-muted)">
                Edits that keep the rhythm.
              </span>
            </h1>
            <p
              data-hero-sub
              className="mt-4 max-w-sm text-sm leading-relaxed text-(--fg-muted) md:text-base"
            >
              Photoshop, Illustrator, Premiere — and the craft between them —
              for companies that want a sharper presence.
            </p>
          </div>

          <div
            data-hero-cta
            className="pointer-events-auto mt-8 flex flex-wrap gap-3"
          >
            <MagneticButton
              href="/contact"
              variant="fill"
              className="px-6 py-3 text-sm font-medium tracking-wide"
            >
              Work with me
            </MagneticButton>
            <MagneticButton
              href="#studios"
              variant="stroke"
              className="px-6 py-3 text-sm tracking-wide"
              strength={20}
            >
              Try free demos
            </MagneticButton>
          </div>

          <p
            data-hero-hint
            className="mt-10 text-[10px] uppercase tracking-[0.22em] text-(--fg-muted) md:text-xs"
          >
            Bottom 20% gun · shoot · bubbles stay live · scroll for craft
          </p>
        </div>
      </div>

      {/* Vertical craft rail — stylish type stack */}
      <div
        data-hero-rail
        aria-hidden
        className="pointer-events-none absolute right-3 top-28 z-10 hidden flex-col items-end gap-3 will-change-transform sm:right-6 md:right-10 md:top-32 md:flex"
      >
        {CRAFT_WORDS.map((word) => (
          <span
            key={word}
            className="font-[family-name:var(--font-display)] text-[10px] font-semibold tracking-[0.35em] text-(--fg)/40 md:text-[11px]"
          >
            {word}
          </span>
        ))}
      </div>
    </section>
  );
}
