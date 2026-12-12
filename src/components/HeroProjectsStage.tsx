"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { workItems } from "@/lib/work";

const HERO_PROJECT_SLUGS = [
  "brand-guidelines",
  "minimalist-logo-design",
  "phone-repair-social-media",
  "course-image-design",
] as const;

const featured = HERO_PROJECT_SLUGS.map((slug) =>
  workItems.find((item) => item.slug === slug),
).filter(Boolean) as typeof workItems;

export default function HeroProjectsStage() {
  const stageRef = useRef<HTMLDivElement>(null);
  const indexRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const stage = stageRef.current;
    if (!stage) return;

    const pin = stage.closest("section");
    if (!pin) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const cards = gsap.utils.toArray<HTMLElement>(
      stage.querySelectorAll("[data-hero-project]"),
    );
    if (!cards.length) return;

    const setIndex = (n: number) => {
      if (!indexRef.current) return;
      indexRef.current.textContent = String(n).padStart(2, "0");
    };

    const mm = gsap.matchMedia();

    mm.add("(min-width: 768px)", () => {
      gsap.set(cards, { autoAlpha: 0, xPercent: 28, scale: 0.9 });
      gsap.set(cards[0], { autoAlpha: 1, xPercent: 0, scale: 1 });
      setIndex(1);

      if (prefersReduced) return;

      const tl = gsap.timeline({
        scrollTrigger: {
          id: "hero-projects",
          trigger: pin,
          start: "top top",
          end: () => `+=${Math.round(window.innerHeight * 3.6)}`,
          pin: true,
          scrub: 0.9,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: () => {
            let best = 0;
            let bestAlpha = -1;
            cards.forEach((card, i) => {
              const alpha = Number(gsap.getProperty(card, "autoAlpha"));
              if (alpha >= bestAlpha) {
                bestAlpha = alpha;
                best = i;
              }
            });
            setIndex(best + 1);
          },
        },
      });

      cards.forEach((card, i) => {
        if (i === 0) {
          // Already settled on load — brief hold, then zoom out
          tl.to({}, { duration: 0.22 }).to(card, {
            autoAlpha: 0,
            scale: 0.72,
            duration: 0.55,
            ease: "power2.in",
          });
          return;
        }

        tl.to(card, {
          autoAlpha: 1,
          xPercent: 0,
          scale: 1,
          duration: 0.7,
          ease: "power2.out",
        })
          .to({}, { duration: 0.28 })
          .to(card, {
            autoAlpha: 0,
            scale: 0.72,
            duration: 0.55,
            ease: "power2.in",
          });
      });
    });

    const onResize = () => ScrollTrigger.refresh();
    window.addEventListener("resize", onResize);
    const raf = requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      mm.revert();
    };
  }, []);

  if (!featured.length) return null;

  return (
    <div
      ref={stageRef}
      className="pointer-events-none absolute inset-y-0 right-0 z-[12] hidden w-[min(48vw,540px)] md:block"
      aria-label="Featured projects"
    >
      <div className="flex h-full flex-col justify-center py-28 pr-8 pl-6 lg:pr-12 lg:pl-8">
        <div className="mb-4 flex items-baseline justify-between gap-4">
          <p className="text-[10px] uppercase tracking-[0.28em] text-(--fg-muted)">
            Selected work
          </p>
          <p className="font-[family-name:var(--font-body)] text-xs tabular-nums text-(--fg-muted)">
            <span ref={indexRef}>01</span>
            <span className="mx-1 opacity-40">/</span>
            <span>{String(featured.length).padStart(2, "0")}</span>
          </p>
        </div>

        <div className="relative aspect-[4/5] w-full max-h-[min(68vh,560px)] overflow-hidden">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-t from-(--hero-scrim-from)/80 via-transparent to-transparent"
          />
          {featured.map((item, i) => (
            <Link
              key={item.slug}
              href={`/work/${item.slug}`}
              data-hero-project
              className={`pointer-events-auto absolute inset-0 block origin-center will-change-transform ${
                i === 0 ? "" : "opacity-0"
              }`}
              style={{ zIndex: featured.length - i }}
            >
              <Image
                src={item.cover}
                alt={item.title}
                fill
                sizes="(min-width: 768px) 48vw, 0px"
                className="object-cover"
                priority={i === 0}
              />
              <div className="absolute inset-x-0 bottom-0 z-[2] bg-gradient-to-t from-black/70 via-black/25 to-transparent px-5 pb-5 pt-16">
                <p className="text-[10px] uppercase tracking-[0.22em] text-white/70">
                  {item.category}
                </p>
                <p className="mt-1.5 font-[family-name:var(--font-display)] text-xl tracking-tight text-white md:text-2xl">
                  {item.title}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
