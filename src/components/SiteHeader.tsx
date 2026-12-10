"use client";

import { useEffect, useState } from "react";

const links = [
  { href: "#services", label: "Services" },
  { href: "#about", label: "About" },
  { href: "#contact", label: "Contact" },
];

export default function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        scrolled
          ? "bg-[color-mix(in_oklab,var(--ink)_88%,transparent)] backdrop-blur-md"
          : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6 md:h-20 md:px-8">
        <a
          href="#top"
          className="font-[family-name:var(--font-display)] text-lg tracking-wide text-[var(--cream)] md:text-xl"
        >
          Asif Iqbol Suzon
        </a>
        <nav className="flex items-center gap-6 text-sm text-[var(--cream-muted)] md:gap-8">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="transition-colors hover:text-[var(--cream)]"
            >
              {link.label}
            </a>
          ))}
          <a
            href="https://www.facebook.com/asif.iqbol.suzon.2025"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden rounded-sm border border-[var(--sage)]/40 px-3 py-1.5 text-[var(--sage-bright)] transition-colors hover:border-[var(--sage-bright)] hover:bg-[var(--sage)]/15 sm:inline-block"
          >
            Facebook
          </a>
        </nav>
      </div>
    </header>
  );
}
