"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import GravityBackground from "./GravityBackground";
import MagneticButton from "./MagneticButton";
import { heroRailServices } from "@/lib/hero-services";

/** Four services on the hero rail — full list in header + /services */
const RAIL = heroRailServices;

export default function Hero() {
  const rootRef = useRef<HTMLElement>(null);
  const activeRef = useRef(0);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const root = rootRef.current;
    if (!root) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const ctx = gsap.context(() => {
      if (!prefersReduced) {
        const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
        intro
          .from("[data-hero-portrait]", {
            scale: 1.08,
            opacity: 0,
            duration: 1.45,
            ease: "power2.out",
          })
          .from(
            "[data-hero-kicker]",
            { y: 16, opacity: 0, duration: 0.55 },
            0.2,
          )
          .from(
            "[data-hero-brand-line]",
            { y: "108%", duration: 1, stagger: 0.08 },
            0.28,
          )
          .from(
            "[data-hero-line]",
            { y: 24, opacity: 0, duration: 0.75 },
            "-=0.5",
          )
          .from(
            "[data-hero-sub]",
            { y: 18, opacity: 0, duration: 0.65 },
            "-=0.4",
          )
          .from(
            "[data-hero-cta]",
            { y: 14, opacity: 0, duration: 0.55 },
            "-=0.35",
          )
          .from(
            "[data-hero-service]",
            { x: 36, opacity: 0, duration: 0.7, stagger: 0.08 },
            0.45,
          );
      }

      const items = gsap.utils.toArray<HTMLElement>("[data-hero-service]");
      if (!items.length) return;

      const setActive = (index: number, animate: boolean) => {
        if (index === activeRef.current && animate) return;
        activeRef.current = index;

        items.forEach((el, i) => {
          const on = i === index;
          const detail = el.querySelector<HTMLElement>("[data-hero-service-detail]");
          const bar = el.querySelector<HTMLElement>("[data-hero-service-bar]");
          el.dataset.active = on ? "true" : "false";

          if (prefersReduced) {
            if (detail) detail.style.opacity = on ? "1" : "0";
            if (detail) detail.style.height = on ? "auto" : "0px";
            return;
          }

          gsap.to(el, {
            opacity: on ? 1 : 0.42,
            duration: animate ? 0.45 : 0,
            ease: "power2.out",
          });
          if (bar) {
            gsap.to(bar, {
              scaleY: on ? 1 : 0,
              duration: animate ? 0.45 : 0,
              ease: "power3.out",
            });
          }
          if (detail) {
            gsap.to(detail, {
              height: on ? "auto" : 0,
              opacity: on ? 1 : 0,
              duration: animate ? 0.5 : 0,
              ease: "power3.inOut",
            });
          }
        });
      };

      setActive(0, false);

      if (!prefersReduced) {
        ScrollTrigger.create({
          trigger: root,
          start: "top top",
          end: "bottom top",
          scrub: true,
          onUpdate: (self) => {
            const next = Math.min(
              RAIL.length - 1,
              Math.floor(self.progress * RAIL.length),
            );
            setActive(next, true);
          },
        });

        // Soft portrait drift while leaving the hero
        gsap.to("[data-hero-portrait]", {
          yPercent: 12,
          scale: 1.06,
          ease: "none",
          scrollTrigger: {
            trigger: root,
            start: "top top",
            end: "bottom top",
            scrub: 1.1,
          },
        });
      }
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="top"
      ref={rootRef}
      className="relative z-[2] min-h-[120svh] overflow-hidden bg-(--bg) md:min-h-[135svh]"
    >
      <div
        data-hero-portrait
        className="pointer-events-none absolute inset-0 z-0 will-change-transform"
      >
        <Image
          src="/images/asif-portrait.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-[center_18%] opacity-90 md:object-[72%_18%] md:opacity-100"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-r from-(--hero-scrim-from) via-(--overlay-mid) to-(--overlay-soft)"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-t from-(--hero-scrim-from) via-transparent to-(--overlay-soft)"
        />
        <div
          aria-hidden
          className="absolute inset-0 opacity-50"
          style={{
            background:
              "radial-gradient(50% 45% at 78% 30%, color-mix(in oklab, #31a8ff 14%, transparent), transparent 70%)",
          }}
        />
      </div>

      <GravityBackground />

      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[1] opacity-35 [background-image:radial-gradient(var(--dot)_1px,transparent_1px)] [background-size:26px_26px]"
      />

      <div className="site-container pointer-events-none relative z-10 flex min-h-[100svh] items-end pb-16 pt-28 md:min-h-[100svh] md:items-center md:pb-24 md:pt-24">
        <div className="grid w-full gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16">
          {/* Left — brand & content */}
          <div className="max-w-xl">
            <p
              data-hero-kicker
              className="text-[11px] uppercase tracking-[0.34em] text-(--sage-bright)"
            >
              Design · Marketing · Product
            </p>
            <p
              data-hero-brand
              className="mt-5 font-[family-name:var(--font-display)] text-5xl font-extrabold leading-[0.9] tracking-[-0.04em] text-(--fg) sm:text-6xl md:text-7xl lg:text-[5.5rem]"
            >
              <span className="block overflow-hidden">
                <span data-hero-brand-line className="inline-block">
                  Asif Iqbol
                </span>
              </span>
              <span className="mt-1 block overflow-hidden md:mt-2">
                <span data-hero-brand-line className="inline-block">
                  Suzon
                </span>
              </span>
            </p>
            <h1
              data-hero-line
              className="mt-7 max-w-md font-[family-name:var(--font-display)] text-xl font-medium leading-snug tracking-[-0.02em] text-(--fg)/90 md:text-2xl"
            >
              Design and campaigns that move your brand.
            </h1>
            <p
              data-hero-sub
              className="mt-4 max-w-sm text-sm leading-relaxed text-(--fg-muted) md:text-base"
            >
              Digital marketing, graphic design, video, UI/UX, and branding for
              companies that want a sharper presence.
            </p>
            <div
              data-hero-cta
              className="pointer-events-auto mt-8 flex flex-wrap gap-3"
            >
              <MagneticButton
                href="/contact"
                variant="fill"
                className="px-6 py-3 text-sm font-medium tracking-wide"
              >
                Work with me
              </MagneticButton>
              <MagneticButton
                href="/services"
                variant="stroke"
                className="px-6 py-3 text-sm tracking-wide"
                strength={20}
              >
                All services
              </MagneticButton>
            </div>
            <p
              data-hero-hint
              className="mt-10 text-[10px] uppercase tracking-[0.22em] text-(--fg-muted) md:text-xs"
            >
              Scroll — services shift · bubbles stay live · bottom 20% gun
            </p>
          </div>

          {/* Right — 4 services, active changes on scroll */}
          <div className="pointer-events-auto w-full max-w-md justify-self-end lg:max-w-none">
            <div className="mb-5 flex items-center justify-between gap-4">
              <p className="text-[11px] uppercase tracking-[0.3em] text-(--fg-muted)">
                Services
              </p>
              <Link
                href="/services"
                className="text-xs text-(--sage-bright) transition-colors hover:text-(--fg)"
              >
                View all →
              </Link>
            </div>

            <ul className="flex flex-col gap-1 border-y border-(--border)">
              {RAIL.map((service) => (
                <li key={service.slug}>
                  <Link
                    href={`/services#${service.slug}`}
                    data-hero-service
                    data-active="false"
                    className="group relative block py-4 pl-4 transition-colors md:py-5 md:pl-5"
                  >
                    <span
                      data-hero-service-bar
                      aria-hidden
                      className="absolute bottom-3 left-0 top-3 w-[2px] origin-top scale-y-0"
                      style={{ background: service.tone }}
                    />
                    <div className="flex items-start gap-3 md:gap-4">
                      <span
                        className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-md border text-[10px] font-bold tracking-wide md:size-10 md:text-[11px]"
                        style={{
                          color: service.tone,
                          borderColor: `color-mix(in oklab, ${service.tone} 40%, transparent)`,
                          background: `color-mix(in oklab, ${service.tone} 10%, transparent)`,
                        }}
                      >
                        {service.badge}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-3">
                          <h2 className="font-[family-name:var(--font-display)] text-lg tracking-tight text-(--fg) md:text-xl">
                            {service.title}
                          </h2>
                          <span className="shrink-0 font-[family-name:var(--font-display)] text-[11px] tracking-[0.18em] text-(--fg-muted)">
                            {service.number}
                          </span>
                        </div>
                        <div
                          data-hero-service-detail
                          className="overflow-hidden opacity-0"
                          style={{ height: 0 }}
                        >
                          <p className="pt-2 text-sm leading-relaxed text-(--fg-muted)">
                            {service.blurb}
                          </p>
                        </div>
                      </div>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
