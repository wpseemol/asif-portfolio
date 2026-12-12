"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import MagneticButton from "./MagneticButton";
import { personal } from "@/lib/personal";

export default function WhyVisit() {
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
      gsap.from("[data-why]", {
        y: 40,
        opacity: 0,
        duration: 0.8,
        stagger: 0.12,
        ease: "power3.out",
        scrollTrigger: { trigger: root, start: "top 72%" },
      });
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={rootRef}
      className="relative z-[1] border-t border-(--border) bg-(--bg-soft) py-20 md:py-28"
    >
      <div className="site-container">
        <div data-why className="max-w-2xl">
          <p className="text-xs uppercase tracking-[0.28em] text-(--sage-bright)">
            Why visit
          </p>
          <h2 className="mt-4 font-[family-name:var(--font-display)] text-3xl tracking-tight text-(--fg) md:text-5xl">
            Real value before you message me
          </h2>
          <p className="mt-4 text-(--fg-muted)">
            This site isn&apos;t just a brochure — you can edit stock photos,
            build a logo, and scrub a video edit, then download what you made.
          </p>
        </div>

        <ul className="mt-14 grid gap-6 md:grid-cols-3">
          {personal.whyVisit.map((item) => (
            <li
              key={item.title}
              data-why
              className="border border-(--border) bg-(--bg) p-6"
            >
              <h3 className="font-[family-name:var(--font-display)] text-xl text-(--fg)">
                {item.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-(--fg-muted)">
                {item.copy}
              </p>
            </li>
          ))}
        </ul>

        <div data-why className="mt-12 flex flex-wrap gap-3">
          <MagneticButton
            href="/contact"
            variant="fill"
            className="px-6 py-3 text-sm font-medium tracking-wide"
          >
            Start a project
          </MagneticButton>
          <MagneticButton
            href="/services"
            variant="stroke"
            className="px-6 py-3 text-sm"
            strength={18}
          >
            See packages
          </MagneticButton>
          <Link
            href="#projects"
            className="inline-flex items-center px-2 text-sm text-(--sage-bright)"
          >
            See projects →
          </Link>
          <Link
            href="#studios"
            className="inline-flex items-center px-2 text-sm text-(--fg-muted) hover:text-(--fg)"
          >
            Jump to demos →
          </Link>
        </div>
      </div>
    </section>
  );
}
