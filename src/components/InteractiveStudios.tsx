"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import IllustratorDemo from "./demos/IllustratorDemo";
import PhotoshopDemo from "./demos/PhotoshopDemo";
import PremiereDemo from "./demos/PremiereDemo";

const tabs = [
  { id: "photoshop", label: "Photoshop", short: "Ps" },
  { id: "illustrator", label: "Illustrator", short: "Ai" },
  { id: "premiere", label: "Premiere Pro", short: "Pr" },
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

  return (
    <section
      ref={rootRef}
      className="border-t border-[var(--border)] bg-[var(--bg-elevated)] py-20 md:py-28"
    >
      <div className="mx-auto max-w-6xl px-6 md:px-8">
        <div data-studio-intro className="max-w-2xl">
          <p className="text-xs uppercase tracking-[0.28em] text-[var(--sage-bright)]">
            Try the tools
          </p>
          <h2 className="mt-4 font-[family-name:var(--font-display)] text-3xl tracking-tight text-[var(--fg)] md:text-5xl">
            I&apos;m expert in Photoshop, Illustrator &amp; video editing
          </h2>
          <p className="mt-4 text-[var(--fg-muted)]">
            Interactive demos — upload and crop a photo with 5 color palettes,
            build a logo in an Illustrator-style canvas, or play a Premiere-like
            timeline edit.
          </p>
        </div>

        <div className="mt-10 flex flex-wrap gap-2">
          {tabs.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm transition-colors ${
                tab === item.id
                  ? "bg-[var(--sage)] text-[#e8e4dc]"
                  : "border border-[var(--border)] text-[var(--fg-muted)] hover:text-[var(--fg)]"
              }`}
            >
              <span className="font-[family-name:var(--font-display)] text-xs tracking-wide">
                {item.short}
              </span>
              {item.label}
            </button>
          ))}
        </div>

        <div className="mt-8">
          {tab === "photoshop" ? <PhotoshopDemo /> : null}
          {tab === "illustrator" ? <IllustratorDemo /> : null}
          {tab === "premiere" ? <PremiereDemo /> : null}
        </div>
      </div>
    </section>
  );
}
