"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import MagneticButton from "./MagneticButton";
import IllustratorDemo from "./demos/IllustratorDemo";
import PhotoshopDemo from "./demos/PhotoshopDemo";
import PremiereDemo from "./demos/PremiereDemo";

const tabs = [
  {
    id: "photoshop",
    label: "Photoshop",
    short: "Ps",
    value: "Crop & grade stock photos, then download your edit",
  },
  {
    id: "illustrator",
    label: "Illustrator",
    short: "Ai",
    value: "Mix icons + text into a logo and export SVG/PNG",
  },
  {
    id: "premiere",
    label: "Premiere Pro",
    short: "Pr",
    value: "Play stock footage, scrub timeline, download a frame",
  },
] as const;

type TabId = (typeof tabs)[number]["id"];

export default function InteractiveStudios() {
  const rootRef = useRef<HTMLElement>(null);
  const [tab, setTab] = useState<TabId>("photoshop");

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const root = rootRef.current;
    if (!root) return;
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.from("[data-studio-intro]", {
        y: 36,
        opacity: 0,
        duration: 0.85,
        ease: "power3.out",
        scrollTrigger: {
          trigger: root,
          start: "top 75%",
        },
      });
    }, root);

    return () => ctx.revert();
  }, []);

  const active = tabs.find((t) => t.id === tab)!;

  return (
    <section
      id="studios"
      ref={rootRef}
      className="scroll-mt-24 border-t border-[var(--border)] bg-[var(--bg-elevated)] py-20 md:py-28"
    >
      <div className="mx-auto max-w-6xl px-6 md:px-8">
        <div data-studio-intro className="max-w-2xl">
          <p className="text-xs uppercase tracking-[0.28em] text-[var(--sage-bright)]">
            Free interactive demos
          </p>
          <h2 className="mt-4 font-[family-name:var(--font-display)] text-3xl tracking-tight text-[var(--fg)] md:text-5xl">
            Expert in Photoshop, Illustrator &amp; video editing
          </h2>
          <p className="mt-4 text-[var(--fg-muted)]">
            Don&apos;t just read claims — open a tool, edit stock media, and
            download the result. That&apos;s useful value for visiting this site.
          </p>
        </div>

        <div className="mt-10 flex flex-wrap gap-2">
          {tabs.map((item) => (
            <MagneticButton
              key={item.id}
              onClick={() => setTab(item.id)}
              strength={14}
              variant={tab === item.id ? "fill" : "stroke"}
              className="px-4 py-2.5 text-sm"
            >
              <span className="font-[family-name:var(--font-display)] text-xs tracking-wide">
                {item.short}
              </span>
              {item.label}
            </MagneticButton>
          ))}
        </div>
        <p className="mt-4 text-sm text-[var(--fg-muted)]">{active.value}</p>

        <div className="mt-8">
          {tab === "photoshop" ? <PhotoshopDemo /> : null}
          {tab === "illustrator" ? <IllustratorDemo /> : null}
          {tab === "premiere" ? <PremiereDemo /> : null}
        </div>
      </div>
    </section>
  );
}
