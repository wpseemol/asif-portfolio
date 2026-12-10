"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export default function AboutPreview() {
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
      gsap.from("[data-about]", {
        y: 36,
        opacity: 0,
        duration: 0.9,
        stagger: 0.12,
        ease: "power3.out",
        scrollTrigger: {
          trigger: root,
          start: "top 75%",
        },
      });
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={rootRef}
      className="relative overflow-hidden bg-[var(--bg)] py-24 md:py-32"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute left-0 top-1/2 size-72 -translate-x-1/3 -translate-y-1/2 rounded-full bg-[var(--sage)]/20 blur-3xl"
      />
      <div className="relative mx-auto grid max-w-6xl gap-12 px-6 md:grid-cols-[0.9fr_1.1fr] md:gap-16 md:px-8">
        <div data-about>
          <p className="text-xs uppercase tracking-[0.28em] text-[var(--sage-bright)]">
            About
          </p>
          <h2 className="mt-4 font-[family-name:var(--font-display)] text-4xl tracking-tight text-[var(--fg)] md:text-5xl">
            Design with clarity.
            <br />
            Edit with rhythm.
          </h2>
          <Link
            href="/about"
            className="mt-8 inline-block text-sm text-[var(--sage-bright)] hover:text-[var(--fg)]"
          >
            More about me →
          </Link>
        </div>
        <div className="space-y-6 text-base leading-relaxed text-[var(--fg-muted)] md:text-lg">
          <p data-about>
            I&apos;m Asif Iqbol Suzon — a graphic designer, video editor, and
            content creator helping companies shape how they look and sound
            online.
          </p>
          <p data-about>
            From brand visuals to polished edits and ready-to-post content, the
            goal is simple: work that feels professional, memorable, and true to
            your business.
          </p>
        </div>
      </div>
    </section>
  );
}
