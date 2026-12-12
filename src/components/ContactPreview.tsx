"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import MagneticButton from "./MagneticButton";

export default function ContactPreview() {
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
      ref={rootRef}
      className="relative border-t border-(--border) bg-(--bg-elevated) py-24 md:py-32"
    >
      <div className="site-container">
        <p
          data-contact
          className="text-xs uppercase tracking-[0.28em] text-(--sage-bright)"
        >
          Contact
        </p>
        <h2
          data-contact
          className="mt-4 max-w-2xl font-[family-name:var(--font-display)] text-4xl tracking-tight text-(--fg) md:text-6xl"
        >
          Let&apos;s make something for your company
        </h2>
        <p data-contact className="mt-5 max-w-lg text-(--fg-muted)">
          Reach out for digital marketing, design, video, UI/UX, or branding —
          projects and ongoing work welcome.
        </p>
        <div data-contact className="mt-10 flex flex-wrap gap-4">
          <MagneticButton
            href="/contact"
            variant="fill"
            className="px-7 py-3.5 text-sm font-medium tracking-wide"
          >
            Go to contact
          </MagneticButton>
          <MagneticButton
            href="https://www.linkedin.com/in/ashif-iqbol-suzon/"
            variant="stroke"
            className="px-7 py-3.5 text-sm tracking-wide"
          >
            LinkedIn
          </MagneticButton>
          <MagneticButton
            href="https://vimeo.com/asifiqbalsuzon"
            variant="stroke"
            className="px-7 py-3.5 text-sm tracking-wide"
          >
            Vimeo
          </MagneticButton>
        </div>
      </div>
    </section>
  );
}
