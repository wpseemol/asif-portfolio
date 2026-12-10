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
    value: "Crop, grade, basic BG remove — then download",
  },
  {
    id: "illustrator",
    label: "Illustrator",
    short: "Ai",
    value: "Zoom, move logo art, icons + text, export SVG/PNG",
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
  const workspaceRef = useRef<HTMLDivElement>(null);
  const [tab, setTab] = useState<TabId>("photoshop");
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const root = rootRef.current;
    const workspace = workspaceRef.current;
    if (!root || !workspace) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const ctx = gsap.context(() => {
      if (!prefersReduced) {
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
      }

      ScrollTrigger.create({
        trigger: workspace,
        start: "top 18%",
        end: "bottom 55%",
        onEnter: () => setFocused(true),
        onEnterBack: () => setFocused(true),
        onLeave: () => setFocused(false),
        onLeaveBack: () => setFocused(false),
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
            Scroll the workspace into view for a full-width studio. Zoom with
            Space + wheel, move with Space + drag, then jump to the matching
            service.
          </p>
        </div>

        <div className="mt-10 flex flex-wrap gap-2">
          {tabs.map((item) => (
            <MagneticButton
              key={item.id}
              onClick={() => setTab(item.id)}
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
      </div>

      <div
        ref={workspaceRef}
        className={`studio-workspace mt-8 transition-[width,margin,padding] duration-500 ease-out ${
          focused
            ? "studio-focus-active relative left-1/2 w-screen max-w-[100vw] -translate-x-1/2 px-3 md:px-6"
            : "mx-auto max-w-6xl px-6 md:px-8"
        }`}
      >
        {focused ? (
          <p className="mb-3 text-center text-[11px] uppercase tracking-[0.22em] text-[var(--sage-bright)]">
            Full view studio · Space + wheel zoom · Space + drag move
          </p>
        ) : null}
        {tab === "photoshop" ? <PhotoshopDemo /> : null}
        {tab === "illustrator" ? <IllustratorDemo /> : null}
        {tab === "premiere" ? <PremiereDemo /> : null}
      </div>
    </section>
  );
}
