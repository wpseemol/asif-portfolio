"use client";

import Link from "next/link";
import MagneticButton from "@/components/MagneticButton";

type Tool = "photoshop" | "illustrator" | "premiere";

const copy = {
  photoshop: {
    title: "Need real Photoshop work?",
    items: [
      { href: "/services#graphic-design", label: "Graphic Design" },
      { href: "/services#graphic-design", label: "Photo retouch" },
      { href: "/contact", label: "Book an edit" },
    ],
    bottom: "Primary: Graphic Design · color grade · crop · composites",
    ctaHref: "/services",
    ctaLabel: "All services",
  },
  illustrator: {
    title: "Need a real logo system?",
    items: [
      { href: "/services#graphic-design", label: "Logo & identity" },
      { href: "/services#graphic-design", label: "Brand marks" },
      { href: "/contact", label: "Start branding" },
    ],
    bottom: "Primary: Graphic Design · logos · icons · vectors",
    ctaHref: "/services",
    ctaLabel: "All services",
  },
  premiere: {
    title: "Need a real video edit?",
    items: [
      { href: "/contact", label: "Video Editing" },
      { href: "/contact", label: "Content Creator" },
      { href: "/contact", label: "Book an edit" },
    ],
    bottom: "Primary: Video Editing · reels · ads · captions",
    ctaHref: "/contact",
    ctaLabel: "Contact me",
  },
} as const;

export function DemoServiceAside({ tool }: { tool: Tool }) {
  const data = copy[tool];
  return (
    <aside className="demo-service-aside hidden w-[190px] shrink-0 border-l border-white/10 bg-black/40 p-4 xl:block">
      <p className="text-[10px] uppercase tracking-[0.22em] text-white/45">
        Services
      </p>
      <p className="mt-2 text-sm leading-snug text-white/85">{data.title}</p>
      <ul className="mt-4 space-y-2">
        {data.items.map((item) => (
          <li key={item.label}>
            <Link
              href={item.href}
              className="block border border-white/10 px-3 py-2 text-xs text-white/80 transition-colors hover:border-white/30 hover:text-white"
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
      <MagneticButton
        href={data.ctaHref}
        variant="stroke"
        className="mt-5 w-full px-3 py-2 text-xs"
      >
        {data.ctaLabel}
      </MagneticButton>
    </aside>
  );
}

export function DemoServiceBottom({ tool }: { tool: Tool }) {
  const data = copy[tool];
  return (
    <div className="demo-service-bottom flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-black/50 px-4 py-3">
      <p className="text-[11px] text-white/55">{data.bottom}</p>
      <div className="flex flex-wrap gap-2">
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
      </div>
    </div>
  );
}
