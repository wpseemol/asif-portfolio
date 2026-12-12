"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import MagneticButton from "./MagneticButton";
import ThemeToggle from "./ThemeToggle";
import { SERVICE_ICON_MAP } from "./ServiceIcons";
import { heroServices } from "@/lib/hero-services";

const links = [
  { href: "/work", label: "Work" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export default function SiteHeader() {
  const pathname = usePathname();
  const headerRef = useRef<HTMLElement>(null);
  const servicesPanelRef = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const lastY = useRef(0);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const openServices = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setServicesOpen(true);
  };

  const scheduleCloseServices = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setServicesOpen(false), 160);
  };

  useEffect(() => {
    lastY.current = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      if (open || servicesOpen) {
        setHidden(false);
        lastY.current = y;
        return;
      }
      if (y < 48) {
        setHidden(false);
      } else if (y > lastY.current + 8) {
        setHidden(true);
      } else if (y < lastY.current - 8) {
        setHidden(false);
      }
      lastY.current = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [open, servicesOpen]);

  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    gsap.to(el, {
      yPercent: hidden ? -110 : 0,
      duration: 0.45,
      ease: hidden ? "power3.in" : "power3.out",
      overwrite: true,
    });
  }, [hidden]);

  useEffect(() => {
    setOpen(false);
    setServicesOpen(false);
    setHidden(false);
  }, [pathname]);

  useEffect(() => {
    const panel = servicesPanelRef.current;
    if (!panel || !servicesOpen) return;
    gsap.fromTo(
      panel,
      { opacity: 0, y: -12 },
      { opacity: 1, y: 0, duration: 0.32, ease: "power2.out" },
    );
    gsap.fromTo(
      panel.querySelectorAll("[data-nav-service]"),
      { y: 18, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.4,
        stagger: 0.05,
        ease: "power2.out",
        delay: 0.05,
      },
    );
  }, [servicesOpen]);

  useEffect(() => {
    return () => {
      if (closeTimer.current) clearTimeout(closeTimer.current);
    };
  }, []);

  const servicesActive =
    pathname === "/services" || pathname.startsWith("/services/");

  return (
    <header
      ref={headerRef}
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,backdrop-filter] duration-500 ${
        scrolled || open || servicesOpen
          ? "bg-[color-mix(in_oklab,var(--bg)_92%,transparent)] backdrop-blur-md"
          : "bg-transparent"
      }`}
    >
      <div className="site-container flex h-16 items-center justify-between md:h-20">
        <Link
          href="/"
          className="font-[family-name:var(--font-display)] text-lg tracking-wide text-(--fg) md:text-xl"
        >
          Asif Iqbol Suzon
        </Link>

        <nav className="hidden items-center gap-7 text-sm text-(--fg-muted) md:flex">
          <div
            onMouseEnter={openServices}
            onMouseLeave={scheduleCloseServices}
            onFocusCapture={openServices}
            onBlurCapture={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                scheduleCloseServices();
              }
            }}
          >
            <Link
              href="/services"
              aria-expanded={servicesOpen}
              aria-haspopup="true"
              className={`inline-flex cursor-pointer items-center gap-1.5 transition-colors hover:text-(--fg) ${
                servicesActive || servicesOpen ? "text-(--fg)" : ""
              }`}
            >
              Services
              <span
                aria-hidden
                className={`text-[10px] transition-transform duration-300 ${
                  servicesOpen ? "rotate-180" : ""
                }`}
              >
                ▾
              </span>
            </Link>
          </div>

          {links.map((link) => {
            const active =
              pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`transition-colors hover:text-(--fg) ${
                  active ? "text-(--fg)" : ""
                }`}
              >
                {link.label}
              </Link>
            );
          })}
          <ThemeToggle />
          <MagneticButton
            href="https://www.linkedin.com/in/ashif-iqbol-suzon/"
            variant="soft"
            className="px-3 py-1.5 text-sm"
            strength={14}
          >
            LinkedIn
          </MagneticButton>
        </nav>

        <div className="flex items-center gap-3 md:hidden">
          <ThemeToggle />
          <button
            type="button"
            aria-expanded={open}
            aria-label="Toggle menu"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex size-9 items-center justify-center border border-(--border) text-(--fg)"
          >
            <span className="sr-only">Menu</span>
            <span className="flex w-4 flex-col gap-1">
              <span
                className={`h-px w-full bg-current transition ${open ? "translate-y-[5px] rotate-45" : ""}`}
              />
              <span
                className={`h-px w-full bg-current transition ${open ? "opacity-0" : ""}`}
              />
              <span
                className={`h-px w-full bg-current transition ${open ? "-translate-y-[5px] -rotate-45" : ""}`}
              />
            </span>
          </button>
        </div>
      </div>

      {/* Full-width Services mega menu */}
      {servicesOpen ? (
        <div
          ref={servicesPanelRef}
          className="hidden border-t border-(--border) md:block"
          onMouseEnter={openServices}
          onMouseLeave={scheduleCloseServices}
        >
          <div className="bg-(--bg-elevated)/96 backdrop-blur-md">
            <div className="site-container py-8 md:py-10">
              <div className="mb-7 flex items-end justify-between gap-6">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.3em] text-(--sage-bright)">
                    Services
                  </p>
                  <p className="mt-2 max-w-lg font-[family-name:var(--font-display)] text-2xl tracking-tight text-(--fg) md:text-3xl">
                    Design craft for every channel
                  </p>
                </div>
                <Link
                  href="/services"
                  className="shrink-0 text-sm text-(--fg-muted) transition-colors hover:text-(--fg)"
                >
                  View all details →
                </Link>
              </div>

              <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
                {heroServices.map((service) => {
                  const Icon =
                    SERVICE_ICON_MAP[
                      service.slug as keyof typeof SERVICE_ICON_MAP
                    ];
                  return (
                    <li key={service.slug}>
                      <Link
                        href={`/services#${service.slug}`}
                        data-nav-service
                        className="group flex h-full flex-col border border-(--border) bg-(--bg) p-5 transition duration-300 hover:-translate-y-1 hover:border-(--fg)/25"
                      >
                        <span
                          className="inline-flex size-11 items-center justify-center rounded-md border"
                          style={{
                            color: service.tone,
                            borderColor: `color-mix(in oklab, ${service.tone} 42%, transparent)`,
                            background: `color-mix(in oklab, ${service.tone} 12%, transparent)`,
                          }}
                        >
                          {Icon ? <Icon className="size-5" /> : null}
                        </span>
                        <span className="mt-5 font-[family-name:var(--font-display)] text-[11px] tracking-[0.22em] text-(--fg-muted)">
                          {service.number}
                        </span>
                        <span className="mt-2 font-[family-name:var(--font-display)] text-lg leading-snug tracking-tight text-(--fg) transition-colors group-hover:text-(--sage-bright)">
                          {service.title}
                        </span>
                        <span className="mt-3 flex-1 text-[13px] leading-relaxed text-(--fg-muted)">
                          {service.blurb}
                        </span>
                        <span className="mt-5 text-xs text-(--fg)/70 transition-transform duration-300 group-hover:translate-x-1">
                          Explore →
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>
      ) : null}

      {open ? (
        <div className="border-t border-(--border) bg-(--bg) px-6 py-5 md:hidden">
          <nav className="flex flex-col gap-5 text-base text-(--fg-muted)">
            <p className="text-[10px] uppercase tracking-[0.28em] text-(--sage-bright)">
              Services
            </p>
            {heroServices.map((service) => {
              const Icon =
                SERVICE_ICON_MAP[
                  service.slug as keyof typeof SERVICE_ICON_MAP
                ];
              return (
                <Link
                  key={service.slug}
                  href={`/services#${service.slug}`}
                  className="flex gap-3 hover:text-(--fg)"
                  onClick={() => setOpen(false)}
                >
                  <span
                    className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-md border"
                    style={{
                      color: service.tone,
                      borderColor: `color-mix(in oklab, ${service.tone} 40%, transparent)`,
                      background: `color-mix(in oklab, ${service.tone} 12%, transparent)`,
                    }}
                  >
                    {Icon ? <Icon className="size-4" /> : null}
                  </span>
                  <span>
                    <span className="block text-(--fg)">{service.title}</span>
                    <span className="mt-1 block text-xs leading-relaxed text-(--fg-muted)">
                      {service.blurb}
                    </span>
                  </span>
                </Link>
              );
            })}
            <Link href="/services" className="text-(--sage-bright)">
              All services →
            </Link>
            <span className="my-1 h-px bg-(--border)" />
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="hover:text-(--fg)"
              >
                {link.label}
              </Link>
            ))}
            <a
              href="https://www.linkedin.com/in/ashif-iqbol-suzon/"
              target="_blank"
              rel="noopener noreferrer"
              className="pt-2 text-(--sage-bright)"
            >
              LinkedIn
            </a>
            <a
              href="https://vimeo.com/asifiqbalsuzon"
              target="_blank"
              rel="noopener noreferrer"
              className="text-(--sage-bright)"
            >
              Vimeo
            </a>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
