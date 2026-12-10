"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import MagneticButton from "@/components/MagneticButton";
import SoftScrollPanel from "@/components/demos/SoftScrollPanel";
import { services } from "@/lib/services";

type Tool = "photoshop" | "illustrator" | "premiere";

const copy = {
  photoshop: {
    title: "Need real Photoshop work?",
    primary: "Graphic Design",
    items: [
      { href: "/services#graphic-design", label: "Graphic Design" },
      { href: "/services#graphic-design", label: "Photo retouch" },
      { href: "/contact", label: "Book an edit" },
    ],
    bottom: "Primary · Graphic Design · grade · crop · composites",
    contactHref: "/contact",
    ctaHref: "/services",
    ctaLabel: "All services",
  },
  illustrator: {
    title: "Need a real logo system?",
    primary: "Graphic Design",
    items: [
      { href: "/services#graphic-design", label: "Logo & identity" },
      { href: "/services#graphic-design", label: "Brand marks" },
      { href: "/contact", label: "Start branding" },
    ],
    bottom: "Primary · Graphic Design · logos · icons · vectors",
    contactHref: "/contact",
    ctaHref: "/services",
    ctaLabel: "All services",
  },
  premiere: {
    title: "Need a real video edit?",
    primary: "Video Editing",
    items: [
      { href: "/contact", label: "Video Editing" },
      { href: "/contact", label: "Content Creator" },
      { href: "/contact", label: "Book an edit" },
    ],
    bottom: "Primary · Video Editing · reels · ads · captions",
    contactHref: "/contact",
    ctaHref: "/contact",
    ctaLabel: "All services",
  },
} as const;

const ACCENT: Record<Tool, string> = {
  photoshop: "#31a8ff",
  illustrator: "#5eead4",
  premiere: "#a5b4fc",
};

const AD_TONES = [
  { bg: "linear-gradient(145deg, #0c2a1a 0%, #163d28 55%, #0a1f14 100%)", glow: "#34d399" },
  { bg: "linear-gradient(145deg, #0b1f3a 0%, #163a66 55%, #081628 100%)", glow: "#60a5fa" },
  { bg: "linear-gradient(145deg, #2a1408 0%, #5a2e12 55%, #1a0c05 100%)", glow: "#fb923c" },
  { bg: "linear-gradient(145deg, #1a1030 0%, #3b2466 55%, #10081f 100%)", glow: "#c4b5fd" },
] as const;

function PremiumIcon({ className = "size-3.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden>
      <path
        d="M12 2.5 14.2 8.3 20.5 9l-4.4 4.1 1.2 6.1L12 16.4 6.7 19.2l1.2-6.1L3.5 9l6.3-.7L12 2.5Z"
        fill="currentColor"
      />
    </svg>
  );
}

function CollapseIcon({ open }: { open: boolean }) {
  return (
    <svg
      viewBox="0 0 16 16"
      className={`size-3.5 transition-transform ${open ? "" : "-rotate-90"}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
    >
      <path d="M4 6l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function PrimaryContactButton({
  href,
  primary,
  className = "",
  compact = false,
}: {
  href: string;
  primary: string;
  className?: string;
  compact?: boolean;
}) {
  if (compact) {
    return (
      <Link
        href={href}
        aria-label={`Book ${primary}`}
        title={`Book ${primary}`}
        className={`inline-flex size-8 items-center justify-center rounded-sm bg-white text-[#0a0a0a] transition hover:bg-white/90 ${className}`}
      >
        <PremiumIcon className="size-3.5" />
      </Link>
    );
  }

  return (
    <Link
      href={href}
      aria-label={`Hire for ${primary}`}
      className={`demo-primary-cta inline-flex h-8 shrink-0 items-center gap-1.5 rounded-sm bg-white px-2.5 text-[11px] font-semibold tracking-wide text-[#0a0a0a] no-underline transition hover:bg-white/90 ${className}`}
    >
      <PremiumIcon className="size-3 shrink-0" />
      <span className="max-w-[9.5rem] truncate leading-none">{primary}</span>
    </Link>
  );
}

function ServiceAdRotator({ tool }: { tool: Tool }) {
  const [index, setIndex] = useState(0);
  const [tick, setTick] = useState(0);
  const count = services.length;

  useEffect(() => {
    if (count < 2) return;
    const id = window.setInterval(() => {
      // Pick another service at random (never the same ad twice in a row)
      setIndex((current) => {
        let next = Math.floor(Math.random() * count);
        if (next === current) next = (current + 1) % count;
        return next;
      });
      setTick((t) => t + 1);
    }, 4200);
    return () => window.clearInterval(id);
  }, [count]);

  const service = services[index] ?? services[0];
  const tone = AD_TONES[index % AD_TONES.length];
  const pack = service.packages[0];

  return (
    <div className="space-y-2">
      <p className="text-[10px] uppercase tracking-[0.18em] text-white/40">
        Sponsored · my services
      </p>
      <Link
        key={`${service.slug}-${tick}`}
        href={`/services#${service.slug}`}
        className="demo-service-ad-enter group relative block overflow-hidden rounded-sm border border-white/10 no-underline shadow-[0_12px_40px_rgba(0,0,0,0.35)]"
        style={{ background: tone.bg }}
      >
        <div
          className="pointer-events-none absolute -right-6 -top-6 size-20 rounded-full opacity-40 blur-2xl"
          style={{ background: tone.glow }}
          aria-hidden
        />
        <div className="relative p-3">
          <p className="text-[10px] uppercase tracking-[0.2em]" style={{ color: tone.glow }}>
            {service.number} · Service
          </p>
          <p className="mt-1.5 font-[family-name:var(--font-display)] text-base leading-tight text-white">
            {service.title}
          </p>
          <p className="mt-1.5 line-clamp-3 text-[11px] leading-snug text-white/70">
            {service.tagline}
          </p>
          {pack ? (
            <p className="mt-3 text-[11px] font-semibold text-white">
              {pack.price}
              <span className="ml-1 font-normal text-white/50">· {pack.name}</span>
            </p>
          ) : null}
          <span
            className="mt-3 inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.16em] transition group-hover:gap-1.5"
            style={{ color: tone.glow }}
          >
            View service
            <span aria-hidden>→</span>
          </span>
        </div>
      </Link>
      <div className="flex justify-center gap-1 pt-0.5" aria-hidden>
        {services.map((s, i) => (
          <span
            key={s.slug}
            className={`h-1 rounded-full transition-all ${
              i === index ? "w-3 bg-white/70" : "w-1 bg-white/25"
            }`}
          />
        ))}
      </div>
      <p className="text-center text-[9px] uppercase tracking-[0.14em] text-white/30">
        Next ad in a few seconds
      </p>
      <span className="sr-only">{ACCENT[tool]}</span>
    </div>
  );
}

export function DemoServiceAside({ tool }: { tool: Tool }) {
  const data = copy[tool];
  const [open, setOpen] = useState(true);
  const accent = ACCENT[tool];

  return (
    <aside
      className={`demo-service-aside relative hidden shrink-0 border-l border-white/10 bg-black/45 lg:flex lg:flex-col ${
        open ? "w-[200px]" : "w-11"
      }`}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-label={open ? "Hide services panel" : "Show services panel"}
        title={open ? "Collapse" : "Expand services"}
        onClick={() => setOpen((v) => !v)}
        className="flex h-9 w-full items-center justify-between gap-1 border-b border-white/10 px-2 text-[10px] uppercase tracking-[0.18em] text-white/55 hover:bg-white/5 hover:text-white"
      >
        {open ? <span>Services</span> : <span className="sr-only">Services</span>}
        <CollapseIcon open={open} />
      </button>

      {open ? (
        <SoftScrollPanel accent={accent} className="min-h-0 flex-1">
          <div className="flex min-h-0 flex-col gap-4 p-3 pb-6">
            <ServiceAdRotator tool={tool} />

            <div className="border-t border-white/10 pt-3">
              <p className="text-sm leading-snug text-white/85">{data.title}</p>
              <p className="mt-2 text-[10px] uppercase tracking-[0.16em] text-white/40">
                Primary · {data.primary}
              </p>
              <ul className="mt-3 space-y-2">
                {data.items.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className="block truncate border border-white/10 px-2.5 py-2 text-xs text-white/80 transition-colors hover:border-white/30 hover:text-white"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex flex-col gap-2">
                <PrimaryContactButton
                  href={data.contactHref}
                  primary={data.primary}
                  className="w-full justify-center"
                />
                <MagneticButton
                  href={data.ctaHref}
                  variant="stroke"
                  className="w-full px-3 py-2 text-xs"
                >
                  {data.ctaLabel}
                </MagneticButton>
              </div>
            </div>
          </div>
        </SoftScrollPanel>
      ) : (
        <div className="flex flex-1 flex-col items-center gap-2 py-3">
          <PrimaryContactButton
            href={data.contactHref}
            primary={data.primary}
            compact
          />
        </div>
      )}
    </aside>
  );
}

export function DemoServiceBottom({ tool }: { tool: Tool }) {
  const data = copy[tool];
  const [open, setOpen] = useState(true);

  return (
    <div className="demo-service-bottom shrink-0 border-t border-white/10 bg-black/55">
      <div className="flex items-center gap-2 px-3 py-2">
        <button
          type="button"
          aria-expanded={open}
          aria-label={open ? "Hide service bar" : "Show service bar"}
          title={open ? "Collapse" : "Expand"}
          onClick={() => setOpen((v) => !v)}
          className="flex size-7 shrink-0 items-center justify-center rounded-sm text-white/55 hover:bg-white/10 hover:text-white"
        >
          <CollapseIcon open={open} />
        </button>

        <p className="min-w-0 flex-1 truncate text-[11px] text-white/55">
          {data.bottom}
        </p>

        <PrimaryContactButton
          href={data.contactHref}
          primary={data.primary}
        />

        {!open ? (
          <MagneticButton
            href={data.ctaHref}
            variant="stroke"
            className="hidden shrink-0 px-3 py-1.5 text-[11px] sm:inline-flex"
          >
            {data.ctaLabel}
          </MagneticButton>
        ) : null}
      </div>

      {open ? (
        <div className="flex flex-wrap items-center gap-2 border-t border-white/5 px-3 pb-2.5 pt-1">
          {data.items.map((item) => (
            <MagneticButton
              key={`b-${item.label}`}
              href={item.href}
              variant="stroke"
              className="px-3 py-1.5 text-[11px]"
            >
              {item.label}
            </MagneticButton>
          ))}
          <MagneticButton
            href={data.ctaHref}
            variant="stroke"
            className="px-3 py-1.5 text-[11px]"
          >
            {data.ctaLabel}
          </MagneticButton>
        </div>
      ) : null}
    </div>
  );
}
