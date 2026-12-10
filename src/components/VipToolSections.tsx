"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { vipTools } from "@/lib/vip-tools";

function ToolVisual({ id }: { id: VipToolId }) {
  if (id === "photoshop") {
    return (
      <div className="relative aspect-[4/3] overflow-hidden rounded-sm border border-white/10 bg-[var(--vip-deep)]">
        <div className="absolute inset-3 grid grid-cols-[1fr_4.5rem] gap-2">
          <div className="relative overflow-hidden rounded-sm bg-[var(--vip-mid)]">
            <div className="absolute inset-4 rounded-sm bg-gradient-to-br from-[#31a8ff]/40 via-[#1b6ca8]/30 to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 h-16 rounded-sm bg-black/35 backdrop-blur-sm" />
            <div className="absolute left-6 top-6 size-10 rounded-sm border border-[#31a8ff]/50" />
            <div className="absolute right-8 top-10 h-20 w-24 rounded-full border border-white/20" />
          </div>
          <div className="flex flex-col gap-1.5 rounded-sm bg-black/40 p-2">
            {[0.9, 0.7, 0.55, 0.4, 0.25].map((opacity, i) => (
              <div
                key={i}
                className="h-7 rounded-sm bg-[#31a8ff]/20"
                style={{ opacity }}
              />
            ))}
          </div>
        </div>
        <p className="absolute bottom-3 left-4 text-[10px] uppercase tracking-[0.25em] text-[#31a8ff]/80">
          Layers · Ps
        </p>
      </div>
    );
  }

  if (id === "illustrator") {
    return (
      <div className="relative aspect-[4/3] overflow-hidden rounded-sm border border-white/10 bg-[var(--vip-deep)]">
        <div className="absolute inset-0 opacity-30 [background-image:linear-gradient(rgba(255,154,0,0.15)_1px,transparent_1px),linear-gradient(90deg,rgba(255,154,0,0.15)_1px,transparent_1px)] [background-size:28px_28px]" />
        <svg
          className="absolute inset-0 h-full w-full"
          viewBox="0 0 400 300"
          fill="none"
          aria-hidden
        >
          <path
            d="M70 220 C120 80, 200 80, 250 160 S340 250, 360 120"
            stroke="#ff9a00"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle cx="120" cy="120" r="8" fill="#ff9a00" />
          <circle cx="250" cy="160" r="8" fill="#ff9a00" />
          <circle cx="340" cy="200" r="8" fill="#ff9a00" />
          <path
            d="M90 70 L150 70 L120 130 Z"
            stroke="#ffb84d"
            strokeWidth="2"
            fill="rgba(255,154,0,0.12)"
          />
          <rect
            x="260"
            y="60"
            width="70"
            height="70"
            rx="4"
            stroke="#ffb84d"
            strokeWidth="2"
            fill="rgba(255,154,0,0.08)"
          />
        </svg>
        <p className="absolute bottom-3 left-4 text-[10px] uppercase tracking-[0.25em] text-[#ff9a00]/90">
          Bezier · Ai
        </p>
      </div>
    );
  }

  return (
    <div className="relative aspect-[4/3] overflow-hidden rounded-sm border border-white/10 bg-[var(--vip-deep)]">
      <div className="absolute inset-x-4 top-4 flex items-center gap-2">
        <span className="size-2 rounded-full bg-[#9999ff]" />
        <span className="h-1 flex-1 rounded-full bg-white/10" />
        <span className="text-[10px] tracking-widest text-[#9999ff]/80">
          SEQ 01
        </span>
      </div>
      <div className="absolute inset-x-4 bottom-10 top-12 space-y-2">
        {[
          { w: "92%", c: "bg-[#9999ff]/70" },
          { w: "70%", c: "bg-[#6b6bff]/55" },
          { w: "84%", c: "bg-[#b3b3ff]/45" },
          { w: "58%", c: "bg-white/20" },
        ].map((track, i) => (
          <div key={i} className="h-7 rounded-sm bg-black/35 p-1">
            <div
              className={`h-full rounded-sm ${track.c}`}
              style={{ width: track.w }}
            />
          </div>
        ))}
      </div>
      <div className="absolute inset-x-4 bottom-3 flex gap-1">
        {Array.from({ length: 24 }).map((_, i) => (
          <span
            key={i}
            className="h-2 flex-1 rounded-sm bg-white/15"
            style={{ opacity: 0.3 + (i % 5) * 0.12 }}
          />
        ))}
      </div>
    </div>
  );
}

type VipToolId = "photoshop" | "illustrator" | "premiere";

export default function VipToolSections() {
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
      gsap.utils.toArray<HTMLElement>("[data-vip-block]").forEach((block) => {
        const visual = block.querySelector("[data-vip-visual]");
        const copy = block.querySelector("[data-vip-copy]");
        const badge = block.querySelector("[data-vip-badge]");
        const feats = block.querySelectorAll("[data-vip-feat]");

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: block,
            start: "top 75%",
            end: "top 20%",
            toggleActions: "play none none reverse",
          },
        });

        tl.from(badge, { y: 24, opacity: 0, duration: 0.55, ease: "power3.out" })
          .from(
            copy,
            { y: 40, opacity: 0, duration: 0.8, ease: "power3.out" },
            "-=0.35",
          )
          .from(
            visual,
            {
              x: block.dataset.vipAlign === "left" ? 60 : -60,
              opacity: 0,
              scale: 0.94,
              duration: 0.95,
              ease: "power3.out",
            },
            "-=0.7",
          )
          .from(
            feats,
            {
              y: 18,
              opacity: 0,
              duration: 0.45,
              stagger: 0.08,
              ease: "power2.out",
            },
            "-=0.45",
          );
      });

      gsap.from("[data-vip-intro]", {
        y: 30,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: {
          trigger: "[data-vip-intro]",
          start: "top 80%",
        },
      });
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={rootRef}
      className="border-t border-[var(--border)] bg-[var(--bg)] py-20 md:py-28"
    >
      <div className="mx-auto max-w-6xl px-6 md:px-8">
        <div data-vip-intro className="max-w-2xl">
          <p className="text-xs uppercase tracking-[0.28em] text-[var(--sage-bright)]">
            VIP tool rooms
          </p>
          <h2 className="mt-4 font-[family-name:var(--font-display)] text-3xl tracking-tight text-[var(--fg)] md:text-5xl">
            Each tool gets its own design vibe
          </h2>
          <p className="mt-4 text-[var(--fg-muted)]">
            Scroll through dedicated Photoshop, Illustrator, and Premiere Pro
            experiences — separate VIP looks for the software that powers the
            work.
          </p>
        </div>

        <div className="mt-16 space-y-16 md:mt-24 md:space-y-28">
          {vipTools.map((tool, index) => {
            const alignLeft = index % 2 === 0;
            return (
              <article
                key={tool.id}
                data-vip-block
                data-vip-align={alignLeft ? "left" : "right"}
                className={`${tool.className} overflow-hidden rounded-sm border border-white/10`}
                style={{
                  background: `linear-gradient(135deg, var(--vip-deep) 0%, var(--vip-mid) 55%, color-mix(in oklab, var(--vip-deep) 70%, black) 100%)`,
                  boxShadow: `0 0 0 1px color-mix(in oklab, var(--vip) 25%, transparent), 0 24px 80px var(--vip-glow)`,
                }}
              >
                <div
                  className={`grid items-center gap-8 p-6 md:gap-12 md:p-10 lg:p-12 ${
                    alignLeft
                      ? "md:grid-cols-[1.05fr_0.95fr]"
                      : "md:grid-cols-[0.95fr_1.05fr]"
                  }`}
                >
                  <div
                    data-vip-copy
                    className={alignLeft ? "md:order-1" : "md:order-2"}
                  >
                    <p
                      data-vip-badge
                      className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.28em] text-[var(--vip)]"
                    >
                      <span className="inline-flex size-8 items-center justify-center rounded-sm bg-[var(--vip)]/15 font-[family-name:var(--font-display)] text-sm text-[var(--vip)]">
                        {tool.short}
                      </span>
                      {tool.badge}
                    </p>
                    <h3 className="mt-5 font-[family-name:var(--font-display)] text-3xl text-white md:text-4xl">
                      {tool.name}
                    </h3>
                    <p className="mt-3 text-lg text-white/85">{tool.tagline}</p>
                    <p className="mt-4 max-w-lg text-sm leading-relaxed text-white/65 md:text-base">
                      {tool.description}
                    </p>
                    <p className="mt-4 text-xs uppercase tracking-[0.2em] text-[var(--vip)]/80">
                      {tool.vibe}
                    </p>
                    <ul className="mt-8 grid gap-2 sm:grid-cols-2">
                      {tool.features.map((feature) => (
                        <li
                          key={feature}
                          data-vip-feat
                          className="border border-white/10 bg-black/25 px-3 py-2.5 text-sm text-white/80"
                        >
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div
                    data-vip-visual
                    className={alignLeft ? "md:order-2" : "md:order-1"}
                  >
                    <ToolVisual id={tool.id} />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
