"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { behanceProfileUrl, workItems } from "@/lib/work";

const FEATURED_SLUGS = [
  "brand-guidelines",
  "minimalist-logo-design",
  "phone-repair-social-media",
  "course-image-design",
  "custom-banners",
  "neither-clean-nor-green",
] as const;

/** Staggered modern rail — width + vertical offset per card */
const CARD_RHYTHM = [
  { width: "min(72vw, 340px)", offset: "0px", aspect: "aspect-[3/4]" },
  { width: "min(78vw, 420px)", offset: "2.5rem", aspect: "aspect-[4/5]" },
  { width: "min(70vw, 300px)", offset: "0.5rem", aspect: "aspect-[3/4]" },
  { width: "min(80vw, 460px)", offset: "3.25rem", aspect: "aspect-[5/6]" },
  { width: "min(72vw, 340px)", offset: "1rem", aspect: "aspect-[3/4]" },
  { width: "min(76vw, 400px)", offset: "2rem", aspect: "aspect-[4/5]" },
] as const;

export default function ProjectsShowcase() {
  const rootRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const indexRef = useRef<HTMLSpanElement>(null);

  const featured = FEATURED_SLUGS.map((slug) =>
    workItems.find((item) => item.slug === slug),
  ).filter(Boolean);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const root = rootRef.current;
    const track = trackRef.current;
    const pin = pinRef.current;
    if (!root || !track || !pin) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap
        .timeline({
          scrollTrigger: {
            trigger: root,
            start: "top 78%",
          },
        })
        .from("[data-projects-kicker]", {
          y: 14,
          opacity: 0,
          duration: 0.45,
          ease: "power3.out",
        })
        .from(
          "[data-projects-title-line]",
          { y: "110%", duration: 0.95, stagger: 0.08, ease: "power3.out" },
          "-=0.15",
        )
        .from(
          "[data-projects-sub]",
          { y: 18, opacity: 0, duration: 0.55, ease: "power3.out" },
          "-=0.45",
        )
        .from(
          "[data-projects-link]",
          { y: 10, opacity: 0, duration: 0.4, ease: "power2.out" },
          "-=0.3",
        );

      const getScrollDistance = () =>
        Math.max(0, track.scrollWidth - window.innerWidth + 48);

      const scrollTween = gsap.to(track, {
        x: () => -getScrollDistance(),
        ease: "none",
        scrollTrigger: {
          trigger: pin,
          start: "top top+=72",
          end: () =>
            `+=${Math.max(getScrollDistance() * 1.25, window.innerHeight)}`,
          scrub: 1.05,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (!indexRef.current) return;
            const n = Math.min(
              featured.length,
              Math.max(1, Math.round(self.progress * featured.length) || 1),
            );
            indexRef.current.textContent = String(n).padStart(2, "0");
          },
        },
      });

      gsap.fromTo(
        "[data-projects-progress]",
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: "none",
          transformOrigin: "left center",
          scrollTrigger: {
            trigger: pin,
            start: "top top+=72",
            end: () =>
              `+=${Math.max(getScrollDistance() * 1.25, window.innerHeight)}`,
            scrub: 1.05,
          },
        },
      );

      gsap.utils.toArray<HTMLElement>("[data-project-card]").forEach((card) => {
        const media = card.querySelector<HTMLElement>("[data-project-media]");

        gsap.fromTo(
          card,
          { y: 64, opacity: 0.25 },
          {
            y: 0,
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: card,
              containerAnimation: scrollTween,
              start: "left 96%",
              end: "left 58%",
              scrub: true,
            },
          },
        );

        if (media) {
          gsap.fromTo(
            media,
            { scale: 1.2 },
            {
              scale: 1,
              ease: "none",
              scrollTrigger: {
                trigger: card,
                containerAnimation: scrollTween,
                start: "left 98%",
                end: "left 42%",
                scrub: true,
              },
            },
          );
        }
      });
    }, root);

    const onResize = () => ScrollTrigger.refresh();
    window.addEventListener("resize", onResize);
    const raf = requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      ctx.revert();
    };
  }, [featured.length]);

  return (
    <section
      id="projects"
      ref={rootRef}
      className="relative z-[1] overflow-hidden border-t border-(--border) bg-(--bg) py-24 md:py-32"
    >
      {/* Soft atmosphere — not flat */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 70% 50% at 10% 20%, color-mix(in oklab, var(--sage) 16%, transparent), transparent 60%), radial-gradient(ellipse 50% 40% at 90% 70%, color-mix(in oklab, #31a8ff 10%, transparent), transparent 55%)",
        }}
      />

      <div className="site-container relative">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
          <div>
            <p
              data-projects-kicker
              className="text-[11px] uppercase tracking-[0.34em] text-(--sage-bright)"
            >
              Selected work
            </p>
            <h2
              data-projects-title
              className="mt-5 font-[family-name:var(--font-display)] text-4xl font-extrabold leading-[0.92] tracking-[-0.04em] text-(--fg) sm:text-5xl md:text-6xl lg:text-[4.25rem]"
            >
              <span className="block overflow-hidden">
                <span data-projects-title-line className="inline-block">
                  Projects that
                </span>
              </span>
              <span className="mt-1 block overflow-hidden">
                <span
                  data-projects-title-line
                  className="inline-block text-(--fg-muted)"
                >
                  move with you
                </span>
              </span>
            </h2>
          </div>

          <div className="flex flex-col gap-6 lg:items-end lg:text-right">
            <p
              data-projects-sub
              className="max-w-sm text-sm leading-relaxed text-(--fg-muted) md:text-base"
            >
              Scroll to glide through Behance work — branding, social, and
              campaign design for companies.
            </p>
            <div
              data-projects-link
              className="flex flex-wrap items-center gap-x-6 gap-y-2 lg:justify-end"
            >
              <Link
                href="/work"
                className="group inline-flex items-center gap-2 text-sm text-(--fg) transition-colors hover:text-(--sage-bright)"
              >
                All projects
                <span
                  aria-hidden
                  className="transition-transform duration-300 group-hover:translate-x-1"
                >
                  →
                </span>
              </Link>
              <a
                href={behanceProfileUrl}
                target="_blank"
                rel="noreferrer"
                className="text-sm text-(--fg-muted) transition-colors hover:text-(--fg)"
              >
                Behance
              </a>
            </div>
          </div>
        </div>
      </div>

      <div ref={pinRef} className="relative mt-14 md:mt-20">
        <div className="site-container mb-8 flex items-center justify-between gap-6">
          <div className="flex items-baseline gap-2 font-[family-name:var(--font-display)] tabular-nums">
            <span
              ref={indexRef}
              className="text-2xl tracking-tight text-(--fg) md:text-3xl"
            >
              01
            </span>
            <span className="text-sm text-(--fg-muted)">
              / {String(featured.length).padStart(2, "0")}
            </span>
          </div>
          <div
            aria-hidden
            className="h-px flex-1 origin-left overflow-hidden bg-(--fg)/10"
          >
            <div
              data-projects-progress
              className="h-full w-full scale-x-0 bg-(--fg)/55"
            />
          </div>
          <p className="hidden text-[10px] uppercase tracking-[0.28em] text-(--fg-muted) sm:block">
            Scroll
          </p>
        </div>

        {/* Edge fades for a modern cinema rail */}
        <div className="relative">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-y-0 left-0 z-[1] w-10 bg-gradient-to-r from-(--bg) to-transparent md:w-16"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-y-0 right-0 z-[1] w-10 bg-gradient-to-l from-(--bg) to-transparent md:w-16"
          />

          <div className="overflow-hidden pb-6">
            <div
              ref={trackRef}
              className="flex w-max items-start gap-6 will-change-transform md:gap-10"
              style={{
                paddingInline:
                  "max(1.5rem, calc((100vw - 1280px) / 2 + 1.5rem))",
              }}
            >
              {featured.map((item, index) => {
                if (!item) return null;
                const rhythm = CARD_RHYTHM[index % CARD_RHYTHM.length];
                const num = String(index + 1).padStart(2, "0");

                return (
                  <Link
                    key={item.slug}
                    href={`/work/${item.slug}`}
                    data-project-card
                    className="group relative shrink-0"
                    style={{
                      width: rhythm.width,
                      marginTop: rhythm.offset,
                    }}
                  >
                    <div
                      className={`relative overflow-hidden bg-(--bg-elevated) ${rhythm.aspect}`}
                    >
                      <Image
                        data-project-media
                        src={item.cover}
                        alt={item.title}
                        fill
                        sizes="(max-width: 768px) 78vw, 420px"
                        className="object-cover will-change-transform transition duration-700 ease-out group-hover:scale-[1.04]"
                      />
                      {/* Minimal top meta — no heavy bottom overlay */}
                      <div className="absolute left-0 top-0 flex w-full items-start justify-between p-4 md:p-5">
                        <span className="font-[family-name:var(--font-display)] text-xs tracking-[0.2em] text-(--fg) mix-blend-difference">
                          {num}
                        </span>
                        <span className="translate-y-1 text-sm text-(--fg) opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 mix-blend-difference">
                          →
                        </span>
                      </div>
                    </div>

                    <div className="mt-4 space-y-1.5">
                      <p className="text-[10px] uppercase tracking-[0.24em] text-(--fg-muted)">
                        {item.category}
                        <span className="mx-2 text-(--fg)/25">/</span>
                        {item.year}
                      </p>
                      <h3 className="font-[family-name:var(--font-display)] text-xl tracking-tight text-(--fg) transition-colors duration-300 group-hover:text-(--sage-bright) md:text-2xl">
                        {item.title}
                      </h3>
                    </div>
                  </Link>
                );
              })}

              <Link
                href="/work"
                data-project-card
                className="group flex w-[min(70vw,280px)] shrink-0 flex-col justify-between self-stretch border border-(--border) bg-(--bg-soft)/80 p-6 backdrop-blur-sm md:w-[260px] md:p-8"
                style={{ marginTop: "1.5rem", minHeight: "320px" }}
              >
                <p className="font-[family-name:var(--font-display)] text-4xl tracking-tight text-(--fg)/20">
                  {String(workItems.length).padStart(2, "0")}
                </p>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.24em] text-(--sage-bright)">
                    Archive
                  </p>
                  <h3 className="mt-3 font-[family-name:var(--font-display)] text-2xl tracking-tight text-(--fg)">
                    Full gallery
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-(--fg-muted)">
                    Design, branding, and marketing — open the complete set.
                  </p>
                  <span className="mt-8 inline-flex items-center gap-2 text-sm text-(--fg) transition-transform duration-300 group-hover:translate-x-1">
                    Open /work <span aria-hidden>→</span>
                  </span>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
