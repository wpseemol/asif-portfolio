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

function compactH() {
  return window.innerWidth < 768 ? 260 : 340;
}

function fullH() {
  return Math.min(
    Math.round(window.innerHeight * (window.innerWidth < 768 ? 0.58 : 0.72)),
    window.innerWidth < 768 ? 460 : 680,
  );
}

/** Compact editor width (contained). Full = nearly viewport, no page overflow. */
function compactW() {
  return Math.min(window.innerWidth - 48, 920);
}

function fullW() {
  return Math.min(window.innerWidth - 16, window.innerWidth);
}

export default function InteractiveStudios() {
  const rootRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLParagraphElement>(null);
  const [tab, setTab] = useState<TabId>("photoshop");

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const root = rootRef.current;
    const pin = pinRef.current;
    const frame = frameRef.current;
    const shell = shellRef.current;
    const badge = badgeRef.current;
    if (!root || !pin || !frame || !shell) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const applySize = (w: number, h: number) => {
      const rw = Math.round(w);
      const rh = Math.round(h);
      frame.style.width = `${rw}px`;
      frame.style.maxWidth = `${rw}px`;
      shell.style.setProperty("--demo-h", `${rh}px`);
      shell.style.setProperty("--demo-w", `${rw}px`);
      shell.querySelectorAll<HTMLElement>(".demo-viewport").forEach((el) => {
        el.style.height = `${rh}px`;
        el.style.minHeight = `${rh}px`;
        el.style.opacity = "1";
        el.style.visibility = "visible";
      });
    };

    const sizeFromProgress = (p: number) => {
      const expand = Math.min(1, Math.max(0, p) / 0.5);
      return {
        w: gsap.utils.interpolate(compactW(), fullW(), expand),
        h: gsap.utils.interpolate(compactH(), fullH(), expand),
        expand,
      };
    };

    const ctx = gsap.context(() => {
      applySize(compactW(), compactH());
      gsap.set(frame, { clearProps: "transform,boxShadow" });
      if (badge) gsap.set(badge, { opacity: 0.4 });

      if (prefersReduced) {
        applySize(fullW(), fullH());
        if (badge) gsap.set(badge, { opacity: 1 });
        return;
      }

      gsap.fromTo(
        "[data-studio-intro]",
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.75,
          ease: "power3.out",
          scrollTrigger: {
            trigger: root,
            start: "top 82%",
            toggleActions: "play none none reverse",
          },
        },
      );

      const state = { p: 0 };

      const tl = gsap.timeline({
        scrollTrigger: {
          id: "studio-focus",
          trigger: pin,
          start: "top top+=64",
          end: () => `+=${Math.round(window.innerHeight * 1.35)}`,
          pin: true,
          scrub: 0.7,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onRefresh: () => {
            const st = ScrollTrigger.getById("studio-focus");
            const { w, h } = sizeFromProgress(st?.progress ?? 0);
            applySize(w, h);
          },
        },
      });

      // Grow width + height together toward full viewport
      tl.to(
        state,
        {
          p: 1,
          duration: 1,
          ease: "power2.inOut",
          onUpdate: () => {
            const { w, h } = sizeFromProgress(state.p * 0.5);
            // map timeline 0→1 into expand 0→1 via sizeFromProgress(p) where p/0.5
            // simpler: use state.p directly as expand
            applySize(
              gsap.utils.interpolate(compactW(), fullW(), state.p),
              gsap.utils.interpolate(compactH(), fullH(), state.p),
            );
          },
        },
        0,
      )
        .fromTo(
          frame,
          { y: 12 },
          { y: 0, duration: 0.7, ease: "power2.out" },
          0,
        )
        .fromTo(
          frame,
          { boxShadow: "0 0 0 rgba(0,0,0,0)" },
          {
            boxShadow: "0 22px 60px rgba(0,0,0,0.28)",
            duration: 0.7,
            ease: "power1.out",
          },
          0.05,
        );

      if (badge) {
        tl.to(badge, { opacity: 1, duration: 0.3 }, 0.15);
      }

      // Hold full-size editor for interaction
      tl.to({}, { duration: 1.2 });
    }, root);

    const onResize = () => ScrollTrigger.refresh();
    window.addEventListener("resize", onResize);
    const raf = requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      ctx.revert();
      shell.style.removeProperty("--demo-h");
      shell.style.removeProperty("--demo-w");
      frame.style.removeProperty("width");
      frame.style.removeProperty("max-width");
    };
  }, []);

  useEffect(() => {
    const shell = shellRef.current;
    const frame = frameRef.current;
    if (!shell || !frame) return;
    const raf = requestAnimationFrame(() => {
      const st = ScrollTrigger.getById("studio-focus");
      const expand = Math.min(1, (st?.progress ?? 0) / 0.45);
      const w = gsap.utils.interpolate(compactW(), fullW(), expand);
      const h = gsap.utils.interpolate(compactH(), fullH(), expand);
      frame.style.width = `${Math.round(w)}px`;
      frame.style.maxWidth = `${Math.round(w)}px`;
      shell.style.setProperty("--demo-h", `${Math.round(h)}px`);
      shell.querySelectorAll<HTMLElement>(".demo-viewport").forEach((el) => {
        el.style.height = `${Math.round(h)}px`;
        el.style.minHeight = `${Math.round(h)}px`;
        el.style.opacity = "1";
        el.style.visibility = "visible";
      });
      ScrollTrigger.refresh();
    });
    return () => cancelAnimationFrame(raf);
  }, [tab]);

  const active = tabs.find((t) => t.id === tab)!;

  return (
    <section
      id="studios"
      ref={rootRef}
      className="studio-section scroll-mt-24 overflow-x-clip border-t border-[var(--border)] bg-[var(--bg-elevated)] pt-20 md:pt-28"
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
            Scroll to expand the editor width and height. Left tools work like
            a real suite — Space + wheel zoom, Space + drag move.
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
        ref={pinRef}
        className="relative mt-8 flex w-full justify-center overflow-x-clip"
      >
        <div
          ref={frameRef}
          className="studio-frame w-full max-w-[920px] px-2 will-change-[width,transform] md:px-3"
          style={{ width: "min(920px, calc(100% - 1.5rem))" }}
        >
          <p
            ref={badgeRef}
            className="mb-3 text-center text-[11px] uppercase tracking-[0.22em] text-[var(--sage-bright)]"
          >
            Scroll expands editor · left tools · Space zoom / move
          </p>
          <div
            ref={shellRef}
            className="studio-demo-shell min-h-[400px]"
            style={{ ["--demo-h" as string]: "340px" }}
          >
            {tab === "photoshop" ? <PhotoshopDemo /> : null}
            {tab === "illustrator" ? <IllustratorDemo /> : null}
            {tab === "premiere" ? <PremiereDemo /> : null}
          </div>
        </div>
      </div>

      <div className="h-20 md:h-28" aria-hidden />
    </section>
  );
}
