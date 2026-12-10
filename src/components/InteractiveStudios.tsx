"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { DemoTab } from "./demos/DemoEditorSwitch";
import IllustratorDemo from "./demos/IllustratorDemo";
import PhotoshopDemo from "./demos/PhotoshopDemo";
import PremiereDemo from "./demos/PremiereDemo";
import { useStoreReady } from "@/store/StoreProvider";

const EDGE = 12;
const BOTTOM_GAP = 5; // keep only ~5px free under the editor in full view
const PIN_TOP = 72; // matches ScrollTrigger start: top top+=72
const BADGE_H = 28; // hint line above the VIP shell
const CONTAINER_W = 1280;

const tabCopy: Record<DemoTab, string> = {
  photoshop: "Crop, grade, basic BG remove — then download",
  illustrator: "Zoom, move logo art, icons + text, export SVG/PNG",
  premiere: "Play stock footage, scrub timeline, download a frame",
};

/** Top + doc tabs + sub bars + pads + collapsible service dock */
function editorChrome(expanded: boolean) {
  // Service dock stays visible (Contact always on); collapsed strip ~48px
  if (expanded) {
    return window.innerWidth < 768 ? 248 : 260;
  }
  return window.innerWidth < 768 ? 284 : 304;
}

/** Starting canvas height (compact) */
function compactH() {
  return window.innerWidth < 768 ? 240 : 300;
}

/** Whole VIP card height in compact / full view */
function compactEditorH() {
  return compactH() + editorChrome(false);
}

/** Full editor = viewport under pin header, minus badge, minus 5px bottom gap */
function fullEditorH() {
  return Math.max(
    window.innerWidth < 768 ? 420 : 520,
    Math.round(window.innerHeight - PIN_TOP - BADGE_H - BOTTOM_GAP),
  );
}

/** Full-view canvas height derived from total editor − chrome */
function fullH() {
  return Math.max(
    window.innerWidth < 768 ? 280 : 360,
    fullEditorH() - editorChrome(true),
  );
}

/** Start width = site container */
function compactW() {
  return Math.min(window.innerWidth - EDGE * 2, CONTAINER_W);
}

/** Full view = nearly entire viewport (with small edge gap) */
function fullW() {
  return Math.max(320, window.innerWidth - EDGE * 2);
}

export default function InteractiveStudios() {
  const rootRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLParagraphElement>(null);
  const [tab, setTab] = useState<DemoTab>("photoshop");
  const storeReady = useStoreReady();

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

    const applySize = (w: number, h: number, expand = 0) => {
      const rw = Math.round(w);
      const rh = Math.round(h);
      const isExpanded = expand > 0.85;
      const chrome = editorChrome(isExpanded);
      const editorH = Math.round(
        gsap.utils.interpolate(compactEditorH(), fullEditorH(), expand),
      );
      frame.style.width = `${rw}px`;
      frame.style.maxWidth = `${rw}px`;
      frame.style.marginInline = "auto";
      // Break out of any parent constraint visually when expanding
      frame.dataset.expanded = isExpanded ? "true" : "false";
      shell.style.setProperty("--demo-h", `${rh}px`);
      shell.style.setProperty("--editor-chrome", `${chrome}px`);
      shell.style.setProperty("--editor-h", `${editorH}px`);
      shell.querySelectorAll<HTMLElement>(".demo-viewport").forEach((el) => {
        // Let CSS flex + max-height:var(--demo-h) size the canvas inside the pad
        // so it cannot overflow onto the options inspector / bottom crop handles.
        el.style.height = "";
        el.style.minHeight = "";
        el.style.maxHeight = "";
        el.style.opacity = "1";
        el.style.visibility = "visible";
      });
      // Keep whole VIP editor visible in the pin
      shell.style.opacity = "1";
      shell.style.visibility = "visible";
    };

    const sizeAt = (p: number) => {
      const t = gsap.utils.clamp(0, 1, p);
      return {
        w: gsap.utils.interpolate(compactW(), fullW(), t),
        h: gsap.utils.interpolate(compactH(), fullH(), t),
        t,
      };
    };

    const ctx = gsap.context(() => {
      applySize(compactW(), compactH(), 0);
      gsap.set(frame, { clearProps: "transform,boxShadow" });
      if (badge) gsap.set(badge, { opacity: 0.45 });

      if (prefersReduced) {
        applySize(fullW(), fullH(), 1);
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
          start: "top top+=72",
          end: () => `+=${Math.round(window.innerHeight * 1.6)}`,
          pin: true,
          scrub: 0.55,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onRefresh: (self) => {
            // Reach full view quickly (~30% of scrub), then hold for editing
            const expand = Math.min(1, self.progress / 0.3);
            const { w, h, t } = sizeAt(expand);
            applySize(w, h, t);
          },
        },
      });

      // Grow to full viewport width + tall canvas
      tl.to(
        state,
        {
          p: 1,
          duration: 1,
          ease: "power2.inOut",
          onUpdate: () => {
            const { w, h, t } = sizeAt(state.p);
            applySize(w, h, t);
          },
        },
        0,
      )
        .fromTo(
          frame,
          { y: 10, scale: 0.992 },
          {
            y: 0,
            scale: 1,
            duration: 0.85,
            ease: "power2.out",
            transformOrigin: "50% 0%",
          },
          0,
        )
        .fromTo(
          frame,
          { boxShadow: "0 0 0 rgba(0,0,0,0)" },
          {
            boxShadow: "0 24px 64px rgba(0,0,0,0.35)",
            duration: 0.7,
            ease: "power1.out",
          },
          0.05,
        );

      if (badge) {
        tl.to(badge, { opacity: 1, duration: 0.35 }, 0.2);
      }

      // Hold full view so user can edit
      tl.to({}, { duration: 1.4 });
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
      delete frame.dataset.expanded;
    };
  }, []);

  useEffect(() => {
    const shell = shellRef.current;
    const frame = frameRef.current;
    if (!shell || !frame) return;
    const raf = requestAnimationFrame(() => {
      const st = ScrollTrigger.getById("studio-focus");
      const expand = Math.min(1, (st?.progress ?? 0) / 0.3);
      const w = gsap.utils.interpolate(compactW(), fullW(), expand);
      const h = gsap.utils.interpolate(compactH(), fullH(), expand);
      const isExpanded = expand > 0.85;
      const chrome = editorChrome(isExpanded);
      const editorH = Math.round(
        gsap.utils.interpolate(compactEditorH(), fullEditorH(), expand),
      );
      frame.style.width = `${Math.round(w)}px`;
      frame.style.maxWidth = `${Math.round(w)}px`;
      frame.dataset.expanded = isExpanded ? "true" : "false";
      shell.style.setProperty("--demo-h", `${Math.round(h)}px`);
      shell.style.setProperty("--editor-chrome", `${chrome}px`);
      shell.style.setProperty("--editor-h", `${editorH}px`);
      shell.querySelectorAll<HTMLElement>(".demo-viewport").forEach((el) => {
        el.style.height = "";
        el.style.minHeight = "";
        el.style.maxHeight = "";
        el.style.opacity = "1";
        el.style.visibility = "visible";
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
      <div className="site-container">
        <div data-studio-intro className="max-w-2xl">
          <p className="text-xs uppercase tracking-[0.28em] text-[var(--sage-bright)]">
            Free interactive demos
          </p>
          <h2 className="mt-4 font-[family-name:var(--font-display)] text-3xl tracking-tight text-[var(--fg)] md:text-5xl">
            Expert in Photoshop, Illustrator &amp; video editing
          </h2>
          <p className="mt-4 text-[var(--fg-muted)]">
            Scroll to open the editor in full view. Switch apps in the header.
            Hold Space to lock scroll and move your image or icon. Ctrl zooms
            in, Alt zooms out.
          </p>
          <p className="mt-3 text-sm text-[var(--fg-muted)]">{tabCopy[tab]}</p>
        </div>
      </div>

      {/* Full-bleed pin — frame is NOT inside site-container so it can grow to vw */}
      <div
        ref={pinRef}
        className="relative mt-8 w-full overflow-x-clip px-[12px] pb-[5px] pt-1"
      >
        <div
          ref={frameRef}
          className="studio-frame mx-auto w-full max-w-[1280px] will-change-[width,transform]"
          data-studio-shell
        >
          <p
            ref={badgeRef}
            className="mb-2 text-center text-[11px] uppercase tracking-[0.22em] text-[var(--sage-bright)]"
          >
            Scroll → full view · Space moves object · Ctrl / Alt zoom
          </p>
          <div ref={shellRef} className="studio-demo-shell min-h-[360px]">
            {tab === "photoshop" ? (
              <PhotoshopDemo switcher={switcher} />
            ) : null}
            {tab === "illustrator" ? (
              storeReady ? (
                <IllustratorDemo switcher={switcher} />
              ) : (
                <div className="flex min-h-[360px] items-center justify-center border border-white/10 bg-[#1a1a1a] text-sm text-white/55">
                  Loading Illustrator…
                </div>
              )
            ) : null}
            {tab === "premiere" ? (
              <PremiereDemo switcher={switcher} />
            ) : null}
          </div>
        </div>
      </div>

      <div className="h-16 md:h-20" aria-hidden />
    </section>
  );
}
