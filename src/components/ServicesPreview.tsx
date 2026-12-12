"use client";

import Link from "next/link";
import { useEffect, useRef, type CSSProperties } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { services } from "@/lib/services";

/** Adobe-style app badges — vertical icon rail for the services section */
const SERVICE_ICONS: Record<
  string,
  { label: string; tone: string; deep: string }
> = {
  "digital-marketing": { label: "Dm", tone: "#31a8ff", deep: "#001e36" },
  "graphic-design": { label: "Ps", tone: "#31a8ff", deep: "#001e36" },
  "video-production": { label: "Pr", tone: "#9999ff", deep: "#00005b" },
  "ui-ux-design": { label: "Xd", tone: "#ff61f6", deep: "#2e001e" },
  branding: { label: "Ai", tone: "#ff9a00", deep: "#330000" },
};

/** Home shows a focused set; full list lives on /services */
const HOME_SERVICE_SLUGS = [
  "digital-marketing",
  "graphic-design",
  "video-production",
  "branding",
] as const;

export default function ServicesPreview() {
  const rootRef = useRef<HTMLElement>(null);

  const preview = HOME_SERVICE_SLUGS.map((slug) =>
    services.find((s) => s.slug === slug),
  ).filter(Boolean);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const root = rootRef.current;
    if (!root) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      const title = gsap.timeline({
        scrollTrigger: {
          trigger: root,
          start: "top 75%",
        },
      });

      title
        .from("[data-services-kicker]", {
          y: 18,
          opacity: 0,
          duration: 0.55,
          ease: "power3.out",
        })
        .from(
          "[data-services-title]",
          {
            y: 42,
            opacity: 0,
            duration: 0.9,
            ease: "power3.out",
          },
          "-=0.25",
        )
        .from(
          "[data-services-sub]",
          {
            y: 20,
            opacity: 0,
            duration: 0.65,
            ease: "power3.out",
          },
          "-=0.45",
        )
        .from(
          "[data-services-all]",
          {
            y: 12,
            opacity: 0,
            duration: 0.5,
            ease: "power2.out",
          },
          "-=0.35",
        );

      gsap.from("[data-service]", {
        y: 56,
        opacity: 0,
        duration: 0.85,
        stagger: 0.12,
        ease: "power3.out",
        scrollTrigger: {
          trigger: "[data-services-list]",
          start: "top 78%",
        },
      });

      gsap.from("[data-service-icon]", {
        y: 28,
        scale: 0.85,
        opacity: 0,
        duration: 0.7,
        stagger: 0.1,
        ease: "back.out(1.4)",
        scrollTrigger: {
          trigger: "[data-services-list]",
          start: "top 78%",
        },
      });
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={rootRef}
      className="relative overflow-hidden border-t border-(--border) bg-(--bg) py-24 md:py-32"
    >
      {/* Soft Adobe wash — atmosphere only */}
      <div
        aria-hidden
        className="pointer-events-none absolute -left-24 top-1/3 size-72 rounded-full opacity-40 blur-3xl"
        style={{
          background:
            "radial-gradient(circle, color-mix(in oklab, #31a8ff 28%, transparent), transparent 70%)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-16 bottom-1/4 size-64 rounded-full opacity-35 blur-3xl"
        style={{
          background:
            "radial-gradient(circle, color-mix(in oklab, #ff9a00 22%, transparent), transparent 70%)",
        }}
      />

      <div className="site-container relative">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p
              data-services-kicker
              className="text-xs uppercase tracking-[0.28em] text-(--sage-bright)"
            >
              Services
            </p>
            <h2
              data-services-title
              className="mt-4 font-[family-name:var(--font-display)] text-4xl tracking-tight text-(--fg) md:text-5xl"
            >
              What I make for your company
            </h2>
            <p
              data-services-sub
              className="mt-4 max-w-lg text-(--fg-muted)"
            >
              Marketing, design, video, and branding — shaped with the same
              Adobe craft you see in the demos. Pick a line, or open the full
              list.
            </p>
          </div>
          <Link
            data-services-all
            href="/services"
            className="inline-flex items-center gap-2 text-sm text-(--sage-bright) transition-colors hover:text-(--fg)"
          >
            All services
            <span aria-hidden>→</span>
          </Link>
        </div>

        <ul
          data-services-list
          className="mt-16 divide-y divide-(--border) border-y border-(--border)"
        >
          {preview.map((service) => {
            if (!service) return null;
            const icon = SERVICE_ICONS[service.slug] ?? {
              label: service.number,
              tone: "#5a8f78",
              deep: "#142018",
            };

            return (
              <li
                key={service.slug}
                data-service
                className="group grid gap-5 py-10 md:grid-cols-[4.5rem_1fr_1.35fr_auto] md:items-center md:gap-10"
              >
                {/* Vertical Adobe-style app icon */}
                <Link
                  href={`/services#${service.slug}`}
                  aria-label={`${service.title} details`}
                  className="justify-self-start"
                >
                  <span
                    data-service-icon
                    className="inline-flex size-14 flex-col items-center justify-center rounded-[0.65rem] border text-sm font-bold tracking-wide shadow-[0_12px_28px_color-mix(in_oklab,var(--tone)_22%,transparent)] transition duration-500 group-hover:-translate-y-1 md:size-16 md:text-base"
                    style={
                      {
                        ["--tone" as string]: icon.tone,
                        color: icon.tone,
                        background: `linear-gradient(160deg, ${icon.deep} 0%, color-mix(in oklab, ${icon.deep} 70%, black) 100%)`,
                        borderColor: `color-mix(in oklab, ${icon.tone} 45%, transparent)`,
                      } as CSSProperties
                    }
                  >
                    {icon.label}
                  </span>
                </Link>

                <div>
                  <p className="font-[family-name:var(--font-display)] text-[11px] tracking-[0.28em] text-(--fg-muted)">
                    {service.number}
                  </p>
                  <h3 className="mt-2 font-[family-name:var(--font-display)] text-2xl tracking-tight text-(--fg) transition-colors group-hover:text-(--sage-bright) md:text-3xl">
                    <Link href={`/services#${service.slug}`}>
                      {service.title}
                    </Link>
                  </h3>
                  <p className="mt-2 text-sm text-(--sage-bright)">
                    {service.tagline}
                  </p>
                </div>

                <p className="leading-relaxed text-(--fg-muted)">
                  {service.summary}
                </p>

                <Link
                  href={`/services#${service.slug}`}
                  className="text-sm text-(--fg-muted) transition-colors hover:text-(--fg)"
                >
                  Details →
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="mt-12 flex flex-col items-start gap-4 border-t border-(--border) pt-10 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-md text-sm text-(--fg-muted)">
            UI/UX, packages, and full deliverables are on the services page —
            including pricing ranges for each line.
          </p>
          <Link
            href="/services"
            className="inline-flex items-center bg-(--sage) px-6 py-3 text-sm font-medium tracking-wide text-[#f2f4f6] transition-colors hover:bg-(--sage-bright)"
          >
            Visit all services
          </Link>
        </div>
      </div>
    </section>
  );
}
