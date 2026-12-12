"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import GravityBackground from "./GravityBackground";
import HeroProjectsStage from "./HeroProjectsStage";
import MagneticButton from "./MagneticButton";

export default function Hero() {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.from("[data-hero-portrait]", {
        scale: 1.06,
        opacity: 0,
        duration: 1.4,
        ease: "power2.out",
      })
        .from("[data-hero-brand]", { y: 44, opacity: 0, duration: 1 }, 0.25)
        .from("[data-hero-line]", { y: 28, opacity: 0, duration: 0.8 }, "-=0.55")
        .from("[data-hero-sub]", { y: 20, opacity: 0, duration: 0.7 }, "-=0.45")
        .from("[data-hero-cta]", { y: 16, opacity: 0, duration: 0.6 }, "-=0.4")
        .from("[data-hero-hint]", { opacity: 0, duration: 0.8 }, "-=0.3");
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
        className="pointer-events-none absolute inset-0 z-0"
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
      </div>

      <GravityBackground />

      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[1] opacity-40 [background-image:radial-gradient(var(--dot)_1px,transparent_1px)] [background-size:26px_26px]"
      />

      <div className="site-container pointer-events-none relative z-10 flex min-h-[100svh] flex-col justify-end pb-16 pt-28 md:justify-center md:pb-24 md:pt-24">
        <div className="max-w-xl md:max-w-[min(36rem,46%)]">
          <p
            data-hero-brand
            className="font-[family-name:var(--font-display)] text-5xl leading-[0.95] tracking-tight text-(--fg) sm:text-6xl md:text-7xl lg:text-8xl"
          >
            Asif Iqbol
            <br />
            Suzon
          </p>
          <h1
            data-hero-line
            className="mt-6 max-w-md font-[family-name:var(--font-body)] text-lg text-(--fg)/90 md:text-xl"
          >
            Design, marketing, and product UI that move your brand.
          </h1>
          <p
            data-hero-sub
            className="mt-4 max-w-sm text-sm leading-relaxed text-(--fg-muted) md:text-base"
          >
            Digital marketing, graphic design, video, UI/UX, and branding for
            companies that want to stand out.
          </p>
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
            className="mt-10 text-xs uppercase tracking-[0.22em] text-(--fg-muted)"
          >
            Bottom 20% gun · shoot · new bubbles fall from top · sound toggle · drag to throw
          </p>
        </div>
      </div>

      <HeroProjectsStage />

      <div
        aria-hidden
        className="pointer-events-none absolute right-6 top-24 z-10 hidden grid-cols-4 gap-1.5 opacity-50 lg:right-10 lg:top-28 lg:grid lg:grid-cols-5"
      >
        {Array.from({ length: 20 }).map((_, i) => (
          <span key={i} className="size-1 rounded-full bg-(--fg)/70" />
        ))}
      </div>
    </section>
  );
}
