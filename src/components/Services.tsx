"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const services = [
  {
    number: "01",
    title: "Graphic Design",
    copy: "Brand marks, social creatives, packaging, and campaign visuals that feel intentional and on-brand for your company.",
  },
  {
    number: "02",
    title: "Video Editing",
    copy: "Clean cuts, motion, captions, and pacing for ads, reels, product stories, and company updates that hold attention.",
  },
  {
    number: "03",
    title: "Content Creator",
    copy: "End-to-end content for your company — concepts, visuals, and formats ready to publish across your channels.",
  },
];

export default function Services() {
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
      gsap.from("[data-service]", {
        y: 48,
        opacity: 0,
        duration: 0.85,
        stagger: 0.14,
        ease: "power3.out",
        scrollTrigger: {
          trigger: root,
          start: "top 72%",
        },
      });
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="services"
      ref={rootRef}
      className="relative border-t border-[var(--cream)]/10 bg-[var(--ink-deep)] py-24 md:py-32"
    >
      <div className="mx-auto max-w-6xl px-6 md:px-8">
        <p className="text-xs uppercase tracking-[0.28em] text-[var(--sage-bright)]">
          Services
        </p>
        <h2 className="mt-4 max-w-2xl font-[family-name:var(--font-display)] text-4xl tracking-tight text-[var(--cream)] md:text-5xl">
          Creative work for your company
        </h2>
        <p className="mt-4 max-w-xl text-[var(--cream-muted)]">
          Three focused offerings — design, video, and content — built to help
          brands look sharp and stay consistent.
        </p>

        <ul className="mt-16 space-y-0 divide-y divide-[var(--cream)]/10 border-y border-[var(--cream)]/10">
          {services.map((service) => (
            <li
              key={service.number}
              data-service
              className="group grid gap-4 py-10 md:grid-cols-[5rem_1fr_1.4fr] md:items-baseline md:gap-10"
            >
              <span className="font-[family-name:var(--font-display)] text-sm tracking-widest text-[var(--sage)]">
                {service.number}
              </span>
              <h3 className="font-[family-name:var(--font-display)] text-2xl text-[var(--cream)] transition-colors group-hover:text-[var(--sage-bright)] md:text-3xl">
                {service.title}
              </h3>
              <p className="text-[var(--cream-muted)] leading-relaxed">
                {service.copy}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
