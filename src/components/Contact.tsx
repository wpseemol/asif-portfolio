"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export default function Contact() {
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
      gsap.from("[data-contact]", {
        y: 32,
        opacity: 0,
        duration: 0.9,
        stagger: 0.1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: root,
          start: "top 78%",
        },
      });
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="contact"
      ref={rootRef}
      className="relative border-t border-[var(--cream)]/10 bg-[var(--ink-deep)] py-24 md:py-32"
    >
      <div className="mx-auto max-w-6xl px-6 md:px-8">
        <p
          data-contact
          className="text-xs uppercase tracking-[0.28em] text-[var(--sage-bright)]"
        >
          Contact
        </p>
        <h2
          data-contact
          className="mt-4 max-w-2xl font-[family-name:var(--font-display)] text-4xl tracking-tight text-[var(--cream)] md:text-6xl"
        >
          Let&apos;s make something for your company
        </h2>
        <p data-contact className="mt-5 max-w-lg text-[var(--cream-muted)]">
          Reach out for graphic design, video editing, or content creation —
          projects and ongoing work welcome.
        </p>
        <div data-contact className="mt-10 flex flex-wrap gap-4">
          <a
            href="https://www.facebook.com/asif.iqbol.suzon.2025"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center bg-[var(--sage)] px-7 py-3.5 text-sm font-medium tracking-wide text-[var(--cream)] transition-colors hover:bg-[var(--sage-bright)]"
          >
            Message on Facebook
          </a>
        </div>
      </div>
      <footer className="mx-auto mt-24 max-w-6xl border-t border-[var(--cream)]/10 px-6 pt-8 text-sm text-[var(--cream-muted)] md:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Asif Iqbol Suzon</p>
          <p className="text-xs uppercase tracking-[0.18em]">
            Graphic Design · Video · Content
          </p>
        </div>
      </footer>
    </section>
  );
}
