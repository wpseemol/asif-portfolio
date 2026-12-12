"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  behanceProfileUrl,
  workCategories,
  workItems,
  type WorkCategory,
} from "@/lib/work";

export default function WorkGallery() {
  const [active, setActive] = useState<WorkCategory | "All">("All");

  const filtered = useMemo(() => {
    if (active === "All") return workItems;
    return workItems.filter((item) => item.category === active);
  }, [active]);

  return (
    <div>
      <div className="flex flex-col gap-6 border-b border-(--border) pb-8 md:flex-row md:items-end md:justify-between">
        <div
          role="tablist"
          aria-label="Filter projects by category"
          className="flex flex-wrap gap-x-5 gap-y-2"
        >
          {workCategories.map((category) => {
            const isActive = active === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActive(category)}
                className={`text-xs uppercase tracking-[0.22em] transition-colors ${
                  isActive
                    ? "text-(--fg)"
                    : "text-(--fg-muted) hover:text-(--fg)"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
        <a
          href={behanceProfileUrl}
          target="_blank"
          rel="noreferrer"
          className="text-sm text-(--sage-bright) transition-colors hover:text-(--fg)"
        >
          View Behance profile →
        </a>
      </div>

      <ul className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((item) => (
          <li key={item.slug}>
            <Link
              href={`/work/${item.slug}`}
              className="group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--sage)"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-(--bg-elevated)">
                <Image
                  src={item.cover}
                  alt={item.title}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition duration-700 ease-out group-hover:scale-[1.04]"
                />
                <div
                  aria-hidden
                  className="absolute inset-0 bg-gradient-to-t from-(--bg)/80 via-transparent to-transparent opacity-80 transition group-hover:opacity-95"
                />
                <p className="absolute bottom-3 left-3 text-[10px] uppercase tracking-[0.2em] text-(--fg)">
                  {item.category}
                </p>
              </div>
              <div className="mt-4">
                <h2 className="font-[family-name:var(--font-display)] text-xl tracking-tight text-(--fg) transition-colors group-hover:text-(--sage-bright) md:text-2xl">
                  {item.title}
                </h2>
                <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-(--fg-muted)">
                  {item.summary}
                </p>
                <p className="mt-3 text-[11px] uppercase tracking-[0.18em] text-(--fg-muted)">
                  {item.year} · {item.images.length} frames
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ul>

      {filtered.length === 0 ? (
        <p className="mt-16 text-center text-(--fg-muted)">
          More {active.toLowerCase()} case studies coming soon.
        </p>
      ) : null}
    </div>
  );
}
