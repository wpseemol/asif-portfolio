"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import SoftScrollPanel from "@/components/demos/SoftScrollPanel";
import { services, type Service } from "@/lib/services";

type Tool = "photoshop" | "illustrator" | "premiere";

const copy = {
  photoshop: {
    title: "Need real Photoshop work?",
    contactHref: "/services",
    bottom: "Prime Services · graphic · video · content",
  },
  illustrator: {
    title: "Need a real logo system?",
    contactHref: "/services",
    bottom: "Prime Services · logos · icons · vectors",
  },
  premiere: {
    title: "Need a real video edit?",
    contactHref: "/services",
    bottom: "Prime Services · reels · ads · captions",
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

type AdSlot = {
  service: Service;
  toneIndex: number;
};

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

/** `>` when open (collapse to the right); `<` when closed (expand) */
function CollapseChevron({ open }: { open: boolean }) {
  return (
    <svg
      viewBox="0 0 16 16"
      className="size-3.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden
    >
      {open ? (
        <path d="M6 3.5 10.5 8 6 12.5" strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <path d="M10 3.5 5.5 8 10 12.5" strokeLinecap="round" strokeLinejoin="round" />
      )}
    </svg>
  );
}

function PrimeServicesButton({
  href,
  className = "",
  compact = false,
}: {
  href: string;
  className?: string;
  compact?: boolean;
}) {
  if (compact) {
    return (
      <Link
        href={href}
        aria-label="Prime Services"
        title="Prime Services"
        className={`inline-flex size-8 items-center justify-center rounded-sm bg-white text-[#0a0a0a] transition hover:bg-white/90 ${className}`}
      >
        <PremiumIcon className="size-3.5" />
      </Link>
    );
  }

  return (
    <Link
      href={href}
      aria-label="Prime Services"
      className={`demo-primary-cta inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-sm bg-white px-2.5 text-[11px] font-semibold tracking-wide text-[#0a0a0a] no-underline transition hover:bg-white/90 ${className}`}
    >
      <PremiumIcon className="size-3 shrink-0" />
      <span className="leading-none">Prime Services</span>
    </Link>
  );
}

function pickAdBatch(prevSlugs: string[]): AdSlot[] {
  const count = services.length;
  if (count === 0) return [];

  const wantTwo = count > 1 && Math.random() < 0.45;
  const size = wantTwo ? 2 : 1;
  const picked: AdSlot[] = [];
  const used = new Set<number>();

  while (picked.length < size) {
    let idx = Math.floor(Math.random() * count);
    let guard = 0;
    while (
      (used.has(idx) || (picked.length === 0 && prevSlugs.includes(services[idx].slug) && count > 1)) &&
      guard < 12
    ) {
      idx = (idx + 1) % count;
      guard += 1;
    }
    used.add(idx);
    picked.push({ service: services[idx], toneIndex: idx % AD_TONES.length });
  }

  return picked;
}

function ServiceAdCard({
  slot,
  delayMs,
}: {
  slot: AdSlot;
  delayMs: number;
}) {
  const { service, toneIndex } = slot;
  const tone = AD_TONES[toneIndex];
  const pack = service.packages[0];

  return (
    <Link
      href={`/services#${service.slug}`}
      className="demo-service-ad-from-right group relative block overflow-hidden rounded-sm border border-white/10 no-underline shadow-[0_12px_40px_rgba(0,0,0,0.35)]"
      style={{
        background: tone.bg,
        animationDelay: `${delayMs}ms`,
      }}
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
        <p className="mt-1.5 line-clamp-2 text-[11px] leading-snug text-white/70">
          {service.tagline}
        </p>
        {pack ? (
          <p className="mt-2.5 text-[11px] font-semibold text-white">
            {pack.price}
            <span className="ml-1 font-normal text-white/50">· {pack.name}</span>
          </p>
        ) : null}
        <span
          className="mt-2.5 inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.16em] transition group-hover:gap-1.5"
          style={{ color: tone.glow }}
        >
          View service
          <span aria-hidden>→</span>
        </span>
      </div>
    </Link>
  );
}

function ServiceAdRotator({ tool }: { tool: Tool }) {
  const [batch, setBatch] = useState<AdSlot[]>(() => [
    { service: services[0], toneIndex: 0 },
  ]);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (services.length < 1) return;
    const id = window.setInterval(() => {
      setBatch((prev) => pickAdBatch(prev.map((s) => s.service.slug)));
      setTick((t) => t + 1);
    }, 4800);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="space-y-2">
      <p className="text-[10px] uppercase tracking-[0.18em] text-white/40">
        Sponsored · my services
      </p>
      <div key={tick} className="flex flex-col gap-2.5">
        {batch.map((slot, i) => (
          <ServiceAdCard
            key={`${slot.service.slug}-${tick}-${i}`}
            slot={slot}
            delayMs={i * 120}
          />
        ))}
      </div>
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
        aria-label={open ? "Collapse services panel" : "Expand services panel"}
        title={open ? "Collapse" : "Expand"}
        onClick={() => setOpen((v) => !v)}
        className={`flex h-9 w-full items-center border-b border-white/10 text-white/55 hover:bg-white/5 hover:text-white ${
          open ? "justify-end px-2" : "justify-center"
        }`}
      >
        <CollapseChevron open={open} />
      </button>

      {open ? (
        <SoftScrollPanel accent={accent} className="min-h-0 flex-1">
          <div className="flex min-h-0 flex-col gap-4 p-3 pb-6">
            <ServiceAdRotator tool={tool} />

            <div className="mt-auto border-t border-white/10 pt-3">
              <p className="text-sm leading-snug text-white/85">{data.title}</p>
              <div className="mt-3">
                <PrimeServicesButton
                  href={data.contactHref}
                  className="w-full"
                />
              </div>
            </div>
          </div>
        </SoftScrollPanel>
      ) : (
        <div className="flex flex-1 flex-col items-center gap-2 py-3">
          <PrimeServicesButton href={data.contactHref} compact />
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
          aria-label={open ? "Collapse service bar" : "Expand service bar"}
          title={open ? "Collapse" : "Expand"}
          onClick={() => setOpen((v) => !v)}
          className="flex size-7 shrink-0 items-center justify-center rounded-sm text-white/55 hover:bg-white/10 hover:text-white"
        >
          <CollapseChevron open={open} />
        </button>

        <p className="min-w-0 flex-1 truncate text-[11px] text-white/55">
          {data.bottom}
        </p>

        <PrimeServicesButton href={data.contactHref} />
      </div>

      {open ? (
        <div className="border-t border-white/5 px-3 pb-2.5 pt-2 lg:hidden">
          <ServiceAdRotator tool={tool} />
        </div>
      ) : null}
    </div>
  );
}
