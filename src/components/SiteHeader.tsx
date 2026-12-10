"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import MagneticButton from "./MagneticButton";
import ThemeToggle from "./ThemeToggle";

const links = [
  { href: "/services", label: "Services" },
  { href: "/work", label: "Work" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export default function SiteHeader() {
  const pathname = usePathname();
  const headerRef = useRef<HTMLElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const lastY = useRef(0);

  useEffect(() => {
    lastY.current = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      if (open) {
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
  }, [open]);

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
    setHidden(false);
  }, [pathname]);

  return (
    <header
      ref={headerRef}
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,backdrop-filter] duration-500 ${
        scrolled || open
          ? "bg-[color-mix(in_oklab,var(--bg)_90%,transparent)] backdrop-blur-md"
          : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6 md:h-20 md:px-8">
        <Link
          href="/"
          className="font-[family-name:var(--font-display)] text-lg tracking-wide text-[var(--fg)] md:text-xl"
        >
          Asif Iqbol Suzon
        </Link>

        <nav className="hidden items-center gap-7 text-sm text-[var(--fg-muted)] md:flex">
          {links.map((link) => {
            const active =
              pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`transition-colors hover:text-[var(--fg)] ${
                  active ? "text-[var(--fg)]" : ""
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
            className="inline-flex size-9 items-center justify-center border border-[var(--border)] text-[var(--fg)]"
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
        <div className="border-t border-[var(--border)] bg-[var(--bg)] px-6 py-5 md:hidden">
          <nav className="flex flex-col gap-4 text-base text-[var(--fg-muted)]">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="hover:text-[var(--fg)]"
              >
                {link.label}
              </Link>
            ))}
            <a
              href="https://www.facebook.com/asif.iqbol.suzon.2025"
              target="_blank"
              rel="noopener noreferrer"
              className="pt-2 text-[var(--sage-bright)]"
            >
              Facebook
            </a>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
