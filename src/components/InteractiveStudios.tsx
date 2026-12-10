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
  return window.innerWidth < 768 ? 320 : 380;
}

function fullH() {
  return Math.min(
    Math.round(window.innerHeight * (window.innerWidth < 768 ? 0.52 : 0.62)),
    window.innerWidth < 768 ? 400 : 560,
  );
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

    const applyDemoHeight = (h: number) => {
      shell.style.setProperty("--demo-h", `${Math.round(h)}px`);
      shell.querySelectorAll<HTMLElement>(".demo-viewport").forEach((el) => {
        el.style.height = `${Math.round(h)}px`;
        el.style.minHeight = `${Math.round(h)}px`;
        el.style.opacity = "1";
        el.style.visibility = "visible";
      });
    };

    const ctx = gsap.context(() => {
      applyDemoHeight(compactH());
      gsap.set(frame, { clearProps: "transform,boxShadow" });
      if (badge) gsap.set(badge, { opacity: 0.4 });

      if (prefersReduced) {
        applyDemoHeight(fullH());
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

      const state = { h: compactH() };

      const tl = gsap.timeline({
        scrollTrigger: {
          id: "studio-focus",
          trigger: pin,
          start: "top top+=72",
          end: () => `+=${Math.round(window.innerHeight * 1.2)}`,
          pin: true,
          scrub: 0.7,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onRefresh: () => {
            const st = ScrollTrigger.getById("studio-focus");
            const p = st?.progress ?? 0;
            const expand = Math.min(1, p / 0.45);
            applyDemoHeight(gsap.utils.interpolate(compactH(), fullH(), expand));
          },
        },
      });

      tl.to(
        state,
        {
          h: fullH,
          duration: 1,
          ease: "power2.inOut",
          onUpdate: () => applyDemoHeight(state.h),
        },
        0,
      )
        .fromTo(
          frame,
          { scale: 0.988, y: 10 },
          {
            scale: 1,
            y: 0,
            duration: 0.8,
            ease: "power2.out",
            transformOrigin: "50% 0%",
          },
          0,
        )
        .fromTo(
          frame,
          { boxShadow: "0 0 0 rgba(0,0,0,0)" },
          {
            boxShadow: "0 18px 50px rgba(0,0,0,0.2)",
            duration: 0.65,
            ease: "power1.out",
          },
          0.05,
        );

      if (badge) {
        tl.to(badge, { opacity: 1, duration: 0.3 }, 0.2);
      }

      tl.to({}, { duration: 1.15 });
    }, root);

    const onResize = () => ScrollTrigger.refresh();
    window.addEventListener("resize", onResize);
    const raf = requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      ctx.revert();
      shell.style.removeProperty("--demo-h");
    };
  }, []);

  // After tab swap, re-apply height onto the new .demo-viewport
  useEffect(() => {
    const shell = shellRef.current;
    if (!shell) return;
    const raf = requestAnimationFrame(() => {
      const st = ScrollTrigger.getById("studio-focus");
      const expand = Math.min(1, (st?.progress ?? 0) / 0.45);
      const h = gsap.utils.interpolate(compactH(), fullH(), expand);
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
            Scroll to open a taller studio view. Use Space + wheel to zoom and
            Space + drag to move, then download your result.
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

      <div ref={pinRef} className="relative mt-8 w-full overflow-x-clip">
        <div
          ref={frameRef}
          className="studio-frame mx-auto w-full max-w-6xl px-4 will-change-transform md:px-6"
        >
          <p
            ref={badgeRef}
            className="mb-3 text-center text-[11px] uppercase tracking-[0.22em] text-[var(--sage-bright)]"
          >
            Studio view · Space + wheel zoom · Space + drag move
          </p>
          <div
            ref={shellRef}
            className="studio-demo-shell min-h-[420px]"
            style={{ ["--demo-h" as string]: "380px" }}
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
