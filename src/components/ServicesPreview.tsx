"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { services } from "@/lib/services";

export default function ServicesPreview() {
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
      ref={rootRef}
      className="relative border-t border-[var(--border)] bg-[var(--bg-elevated)] py-24 md:py-32"
    >
      <div className="mx-auto max-w-6xl px-6 md:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-[var(--sage-bright)]">
              Services
            </p>
            <h2 className="mt-4 max-w-2xl font-[family-name:var(--font-display)] text-4xl tracking-tight text-[var(--fg)] md:text-5xl">
              Creative work for your company
            </h2>
          </div>
          <Link
            href="/services"
            className="text-sm text-[var(--sage-bright)] transition-colors hover:text-[var(--fg)]"
          >
            See all services →
          </Link>
        </div>

        <ul className="mt-16 divide-y divide-[var(--border)] border-y border-[var(--border)]">
          {services.map((service) => (
            <li
              key={service.slug}
              data-service
              className="group grid gap-4 py-10 md:grid-cols-[5rem_1fr_1.4fr_auto] md:items-baseline md:gap-10"
            >
              <span className="font-[family-name:var(--font-display)] text-sm tracking-widest text-[var(--sage)]">
                {service.number}
              </span>
              <h3 className="font-[family-name:var(--font-display)] text-2xl text-[var(--fg)] transition-colors group-hover:text-[var(--sage-bright)] md:text-3xl">
                {service.title}
              </h3>
              <p className="leading-relaxed text-[var(--fg-muted)]">
                {service.summary}
              </p>
              <Link
                href={`/services#${service.slug}`}
                className="text-sm text-[var(--fg-muted)] transition-colors hover:text-[var(--fg)]"
              >
                Details
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
