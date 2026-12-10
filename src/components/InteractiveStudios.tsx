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
  const pinRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLParagraphElement>(null);
  const [tab, setTab] = useState<TabId>("photoshop");

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const root = rootRef.current;
    const pin = pinRef.current;
    const frame = frameRef.current;
    const badge = badgeRef.current;
    if (!root || !pin || !frame) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const ctx = gsap.context(() => {
      if (!prefersReduced) {
        gsap.from("[data-studio-intro]", {
          y: 40,
          opacity: 0,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: {
            trigger: root,
            start: "top 78%",
          },
        });

        gsap.from("[data-studio-tabs]", {
          y: 24,
          opacity: 0,
          duration: 0.7,
          delay: 0.1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: root,
            start: "top 72%",
          },
        });
      }

      if (prefersReduced) {
        gsap.set(frame, {
          width: "100%",
          maxWidth: "100%",
          paddingLeft: 16,
          paddingRight: 16,
        });
        gsap.set(".demo-viewport", {
          height: () => Math.min(window.innerHeight * 0.7, 640),
        });
        if (badge) gsap.set(badge, { opacity: 1, y: 0 });
        return;
      }

      const compactWidth = () =>
        Math.min(1152, Math.max(320, window.innerWidth - 48));
      const fullWidth = () => Math.max(320, window.innerWidth - 24);
      const compactHeight = () => (window.innerWidth < 768 ? 360 : 480);
      const fullHeight = () =>
        Math.min(
          window.innerHeight * (window.innerWidth < 768 ? 0.62 : 0.78),
          window.innerWidth < 768 ? 460 : 740,
        );

      gsap.set(frame, {
        width: compactWidth(),
        maxWidth: compactWidth(),
        paddingLeft: 0,
        paddingRight: 0,
        borderRadius: 2,
      });
      gsap.set(".demo-viewport", { height: compactHeight() });
      if (badge) gsap.set(badge, { opacity: 0, y: 12 });

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          id: "studio-focus",
          trigger: pin,
          start: "top top+=72",
          end: () => `+=${Math.round(window.innerHeight * 1.65)}`,
          pin: true,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          fastScrollEnd: true,
          onRefreshInit: () => {
            gsap.set(frame, {
              width: compactWidth(),
              maxWidth: compactWidth(),
            });
            gsap.set(".studio-demo-shell .demo-viewport", {
              height: compactHeight(),
            });
          },
        },
      });

      // Expand to full viewport feel
      tl.to(
        frame,
        {
          width: fullWidth,
          maxWidth: fullWidth,
          duration: 1,
          ease: "power2.inOut",
        },
        0,
      )
        .to(
          ".studio-demo-shell .demo-viewport",
          {
            height: fullHeight,
            duration: 1,
            ease: "power2.inOut",
          },
          0,
        )
        .to(
          frame,
          {
            boxShadow: "0 24px 80px rgba(0,0,0,0.28)",
            duration: 0.7,
            ease: "power1.out",
          },
          0.15,
        );

      if (badge) {
        tl.to(
          badge,
          {
            opacity: 1,
            y: 0,
            duration: 0.35,
            ease: "power2.out",
          },
          0.4,
        );
      }

      // Hold full view so users can interact while scrolling through pin
      tl.to({}, { duration: 1.35 });

      // Soft settle (still full) — keeps polish without abrupt jump
      tl.to(
        frame,
        {
          boxShadow: "0 16px 48px rgba(0,0,0,0.18)",
          duration: 0.4,
          ease: "power1.inOut",
        },
        ">-0.2",
      );
    }, root);

    const onResize = () => ScrollTrigger.refresh();
    window.addEventListener("resize", onResize);

    return () => {
      window.removeEventListener("resize", onResize);
      ctx.revert();
    };
  }, []);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const st = ScrollTrigger.getById("studio-focus");
      const frame = frameRef.current;
      if (frame) {
        const compact = window.innerWidth < 768 ? 360 : 480;
        const full = Math.min(
          window.innerHeight * (window.innerWidth < 768 ? 0.62 : 0.78),
          window.innerWidth < 768 ? 460 : 740,
        );
        const progress = st?.progress ?? 0;
        const expandProgress = Math.min(1, progress / 0.4);
        const height = gsap.utils.interpolate(compact, full, expandProgress);
        gsap.set(frame.querySelectorAll(".demo-viewport"), { height });
      }
      ScrollTrigger.refresh();
    });
    return () => cancelAnimationFrame(id);
  }, [tab]);

  const active = tabs.find((t) => t.id === tab)!;

  return (
    <section
      id="studios"
      ref={rootRef}
      className="scroll-mt-24 border-t border-[var(--border)] bg-[var(--bg-elevated)] pt-20 md:pt-28"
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
            Keep scrolling — the studio opens to full view with a smooth GSAP
            pin. Then zoom with Space + wheel and move with Space + drag.
          </p>
        </div>

        <div data-studio-tabs className="mt-10 flex flex-wrap gap-2">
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
        className="relative mt-8 flex w-screen max-w-[100vw] justify-center overflow-visible"
        style={{ marginLeft: "calc(50% - 50vw)" }}
      >
        <div
          ref={frameRef}
          className="studio-frame relative will-change-[width,max-width,box-shadow]"
        >
          <p
            ref={badgeRef}
            className="mb-3 text-center text-[11px] uppercase tracking-[0.22em] text-[var(--sage-bright)]"
          >
            Full studio · Space + wheel zoom · Space + drag move
          </p>
          <div className="studio-demo-shell">
            {tab === "photoshop" ? <PhotoshopDemo /> : null}
            {tab === "illustrator" ? <IllustratorDemo /> : null}
            {tab === "premiere" ? <PremiereDemo /> : null}
          </div>
        </div>
      </div>

      <div className="h-16 md:h-24" aria-hidden />
    </section>
  );
}
