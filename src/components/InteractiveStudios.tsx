"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { DemoTab } from "./demos/DemoEditorSwitch";
import IllustratorDemo from "./demos/IllustratorDemo";
import PhotoshopDemo from "./demos/PhotoshopDemo";
import PremiereDemo from "./demos/PremiereDemo";

const EDGE = 10; // visible breathing room L/R/bottom around full editor
/** Bootstrap-like wide container (~xxl / 1280) for the editor shell */
const CONTAINER_W = 1280;

const tabCopy: Record<DemoTab, string> = {
  photoshop: "Crop, grade, basic BG remove — then download",
  illustrator: "Zoom, move logo art, icons + text, export SVG/PNG",
  premiere: "Play stock footage, scrub timeline, download a frame",
};

function compactH() {
  return window.innerWidth < 768 ? 250 : 320;
}

function fullH() {
  // Leave header chrome + ~10px bottom space so edges stay readable
  const budget = window.innerHeight - 64 - 48 - EDGE;
  return Math.min(
    Math.round(window.innerHeight * (window.innerWidth < 768 ? 0.5 : 0.58)),
    Math.max(280, budget),
    window.innerWidth < 768 ? 420 : 560,
  );
}

function compactW() {
  // Start at Bootstrap-style container width (1280), not a narrow card
  return Math.min(window.innerWidth - EDGE * 2, CONTAINER_W);
}

function fullW() {
  // Expand toward viewport but never wider than available width
  return Math.max(300, Math.min(window.innerWidth - EDGE * 2, window.innerWidth - EDGE * 2));
}

export default function InteractiveStudios() {
  const rootRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLParagraphElement>(null);
  const [tab, setTab] = useState<DemoTab>("photoshop");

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
      shell.querySelectorAll<HTMLElement>(".demo-viewport").forEach((el) => {
        el.style.height = `${rh}px`;
        el.style.minHeight = `${rh}px`;
        el.style.opacity = "1";
        el.style.visibility = "visible";
      });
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
            const expand = Math.min(1, (st?.progress ?? 0) / 0.45);
            applySize(
              gsap.utils.interpolate(compactW(), fullW(), expand),
              gsap.utils.interpolate(compactH(), fullH(), expand),
            );
          },
        },
      });

      tl.to(
        state,
        {
          p: 1,
          duration: 1,
          ease: "power2.inOut",
          onUpdate: () => {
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
          { y: 8 },
          { y: 0, duration: 0.7, ease: "power2.out" },
          0,
        )
        .fromTo(
          frame,
          { boxShadow: "0 0 0 rgba(0,0,0,0)" },
          {
            boxShadow: "0 18px 48px rgba(0,0,0,0.25)",
            duration: 0.65,
            ease: "power1.out",
          },
          0.05,
        );

      if (badge) {
        tl.to(badge, { opacity: 1, duration: 0.3 }, 0.15);
      }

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
      });
      ScrollTrigger.refresh();
    });
    return () => cancelAnimationFrame(raf);
  }, [tab]);

  const switcher = { tab, onChange: setTab };

  return (
    <section
      id="studios"
      ref={rootRef}
      className="studio-section scroll-mt-24 overflow-x-clip border-t border-[var(--border)] bg-[var(--bg-elevated)] pt-20 md:pt-28"
    >
      <div className="mx-auto max-w-[1280px] px-6 md:px-8">
        <div data-studio-intro className="max-w-2xl">
          <p className="text-xs uppercase tracking-[0.28em] text-[var(--sage-bright)]">
            Free interactive demos
          </p>
          <h2 className="mt-4 font-[family-name:var(--font-display)] text-3xl tracking-tight text-[var(--fg)] md:text-5xl">
            Expert in Photoshop, Illustrator &amp; video editing
          </h2>
          <p className="mt-4 text-[var(--fg-muted)]">
            Scroll to expand the editor. Switch apps in the editor header.
            Hold Space while the editor is on screen to lock scroll and drag
            your image or icon. Ctrl + mouse zooms in, Alt + mouse zooms out.
          </p>
          <p className="mt-3 text-sm text-[var(--fg-muted)]">{tabCopy[tab]}</p>
        </div>
      </div>

      <div
        ref={pinRef}
        className="relative mt-8 flex w-full justify-center overflow-x-clip pb-[10px] pt-1"
      >
        <div
          ref={frameRef}
          className="studio-frame w-full max-w-[1280px] will-change-[width,transform]"
          style={{ width: "min(1280px, calc(100% - 20px))" }}
        >
          <p
            ref={badgeRef}
            className="mb-2 text-center text-[11px] uppercase tracking-[0.22em] text-[var(--sage-bright)]"
          >
            10px edge space · header switches · Space moves object
          </p>
          <div
            ref={shellRef}
            className="studio-demo-shell min-h-[380px]"
            style={{ ["--demo-h" as string]: "320px" }}
          >
            {tab === "photoshop" ? (
              <PhotoshopDemo switcher={switcher} />
            ) : null}
            {tab === "illustrator" ? (
              <IllustratorDemo switcher={switcher} />
            ) : null}
            {tab === "premiere" ? <PremiereDemo switcher={switcher} /> : null}
          </div>
        </div>
      </div>

      <div className="h-16 md:h-20" aria-hidden />
    </section>
  );
}
