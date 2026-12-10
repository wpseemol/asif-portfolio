"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import GravityBackground from "./GravityBackground";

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
      className="relative min-h-[100svh] overflow-hidden bg-[var(--ink)]"
    >
      {/* Full-bleed portrait plane */}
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
          className="absolute inset-0 bg-gradient-to-r from-[var(--ink)] via-[var(--ink)]/88 to-[var(--ink)]/35 md:via-[var(--ink)]/75 md:to-transparent"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-t from-[var(--ink)] via-transparent to-[var(--ink)]/40"
        />
      </div>

      <GravityBackground />

      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[1] opacity-30 [background-image:radial-gradient(rgba(232,228,220,0.14)_1px,transparent_1px)] [background-size:26px_26px] md:opacity-25"
      />

      <div className="pointer-events-none relative z-10 mx-auto flex min-h-[100svh] max-w-6xl flex-col justify-end px-6 pb-16 pt-28 md:justify-center md:px-8 md:pb-24 md:pt-24">
        <div className="max-w-xl">
          <p
            data-hero-brand
            className="font-[family-name:var(--font-display)] text-5xl leading-[0.95] tracking-tight text-[var(--cream)] sm:text-6xl md:text-7xl lg:text-8xl"
          >
            Asif Iqbol
            <br />
            Suzon
          </p>
          <h1
            data-hero-line
            className="mt-6 max-w-md font-[family-name:var(--font-body)] text-lg text-[var(--cream)]/90 md:text-xl"
          >
            Graphic design, video, and content that move your brand.
          </h1>
          <p
            data-hero-sub
            className="mt-4 max-w-sm text-sm leading-relaxed text-[var(--cream-muted)] md:text-base"
          >
            Visual identity, edits, and stories built for companies that want to
            stand out.
          </p>
          <div
            data-hero-cta
            className="pointer-events-auto mt-8 flex flex-wrap gap-3"
          >
            <a
              href="#contact"
              className="inline-flex items-center bg-[var(--sage)] px-6 py-3 text-sm font-medium tracking-wide text-[var(--cream)] transition-colors hover:bg-[var(--sage-bright)]"
            >
              Work with me
            </a>
            <a
              href="#services"
              className="inline-flex items-center border border-[var(--cream)]/25 px-6 py-3 text-sm tracking-wide text-[var(--cream)] transition-colors hover:border-[var(--cream)]/55"
            >
              View services
            </a>
          </div>
          <p
            data-hero-hint
            className="mt-10 text-xs uppercase tracking-[0.22em] text-[var(--cream-muted)]"
          >
            Click the background — orbs fall & bounce
          </p>
        </div>
      </div>

      {/* Dot grid accent */}
      <div
        aria-hidden
        className="pointer-events-none absolute right-6 top-24 z-10 grid grid-cols-4 gap-1.5 opacity-60 md:right-10 md:top-28 md:grid-cols-5"
      >
        {Array.from({ length: 20 }).map((_, i) => (
          <span key={i} className="size-1 rounded-full bg-[var(--cream)]/80" />
        ))}
      </div>
    </section>
  );
}
