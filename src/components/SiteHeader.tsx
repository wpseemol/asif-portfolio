"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import MagneticButton from "./MagneticButton";
import ThemeToggle from "./ThemeToggle";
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
    closeTimer.current = setTimeout(() => setServicesOpen(false), 140);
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
    if (!panel) return;
    if (servicesOpen) {
      gsap.fromTo(
        panel,
        { opacity: 0, y: -8 },
        { opacity: 1, y: 0, duration: 0.28, ease: "power2.out" },
      );
      gsap.fromTo(
        panel.querySelectorAll("[data-nav-service]"),
        { y: 12, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.35,
          stagger: 0.04,
          ease: "power2.out",
          delay: 0.04,
        },
      );
    }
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
          ? "bg-[color-mix(in_oklab,var(--bg)_90%,transparent)] backdrop-blur-md"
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
          {/* Services — cursor pointer panel */}
          <div
            className="relative"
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

            {servicesOpen ? (
              <div
                ref={servicesPanelRef}
                className="absolute left-1/2 top-full z-50 w-[min(92vw,560px)] -translate-x-1/2 pt-4"
              >
                <div className="overflow-hidden border border-(--border) bg-(--bg-elevated)/95 shadow-[0_24px_60px_color-mix(in_oklab,var(--bg)_55%,transparent)] backdrop-blur-md">
                  <div className="flex items-center justify-between border-b border-(--border) px-5 py-3">
                    <p className="text-[10px] uppercase tracking-[0.28em] text-(--fg-muted)">
                      What I offer
                    </p>
                    <Link
                      href="/services"
                      className="text-xs text-(--sage-bright) transition-colors hover:text-(--fg)"
                    >
                      All services →
                    </Link>
                  </div>
                  <ul className="grid gap-0 sm:grid-cols-2">
                    {heroServices.map((service) => (
                      <li key={service.slug}>
                        <Link
                          href={`/services#${service.slug}`}
                          data-nav-service
                          className="group flex gap-3 border-b border-(--border) px-5 py-4 transition-colors hover:bg-(--bg) sm:border-r sm:odd:border-r sm:[&:nth-child(2n)]:border-r-0"
                        >
                          <span
                            className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-md border text-[10px] font-bold"
                            style={{
                              color: service.tone,
                              borderColor: `color-mix(in oklab, ${service.tone} 40%, transparent)`,
                              background: `color-mix(in oklab, ${service.tone} 12%, transparent)`,
                            }}
                          >
                            {service.badge}
                          </span>
                          <span className="min-w-0">
                            <span className="block font-[family-name:var(--font-display)] text-sm tracking-tight text-(--fg) transition-colors group-hover:text-(--sage-bright)">
                              {service.title}
                            </span>
                            <span className="mt-1 line-clamp-2 block text-[12px] leading-relaxed text-(--fg-muted)">
                              {service.blurb}
                            </span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : null}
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
            href="https://www.facebook.com/asif.iqbol.suzon.2025"
            variant="soft"
            className="px-3 py-1.5 text-sm"
            strength={14}
          >
            Facebook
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

      {open ? (
        <div className="border-t border-(--border) bg-(--bg) px-6 py-5 md:hidden">
          <nav className="flex flex-col gap-4 text-base text-(--fg-muted)">
            <p className="text-[10px] uppercase tracking-[0.28em] text-(--sage-bright)">
              Services
            </p>
            {heroServices.map((service) => (
              <Link
                key={service.slug}
                href={`/services#${service.slug}`}
                className="pl-1 hover:text-(--fg)"
                onClick={() => setOpen(false)}
              >
                {service.title}
              </Link>
            ))}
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
              href="https://www.facebook.com/asif.iqbol.suzon.2025"
              target="_blank"
              rel="noopener noreferrer"
              className="pt-2 text-(--sage-bright)"
            >
              Facebook
            </a>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
