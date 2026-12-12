import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  behanceProfileUrl,
  getWorkBySlug,
  workItems,
} from "@/lib/work";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return workItems.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const item = getWorkBySlug(slug);
  if (!item) return { title: "Project" };
  return {
    title: item.title,
    description: item.summary,
  };
}

export default async function WorkProjectPage({ params }: PageProps) {
  const { slug } = await params;
  const item = getWorkBySlug(slug);
  if (!item) notFound();

  const index = workItems.findIndex((w) => w.slug === item.slug);
  const prev = index > 0 ? workItems[index - 1] : null;
  const next =
    index >= 0 && index < workItems.length - 1 ? workItems[index + 1] : null;

  return (
    <>
      <section className="border-b border-(--border) bg-(--bg) pt-28 pb-12 md:pt-36 md:pb-16">
        <div className="site-container">
          <Link
            href="/work"
            className="text-xs uppercase tracking-[0.22em] text-(--fg-muted) transition-colors hover:text-(--fg)"
          >
            ← All work
          </Link>
          <p className="mt-8 text-xs uppercase tracking-[0.28em] text-(--sage-bright)">
            {item.category} · {item.year}
          </p>
          <h1 className="mt-4 max-w-3xl font-[family-name:var(--font-display)] text-4xl tracking-tight text-(--fg) md:text-6xl">
            {item.title}
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-(--fg-muted) md:text-lg">
            {item.summary}
          </p>
          <ul className="mt-6 flex flex-wrap gap-x-4 gap-y-2 text-[11px] uppercase tracking-[0.18em] text-(--fg-muted)">
            {item.tags.map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-(--bg-soft) py-10 md:py-14">
        <div className="site-container space-y-6 md:space-y-8">
          {item.images.map((src, i) => (
            <figure
              key={src}
              className="relative overflow-hidden bg-(--bg-elevated)"
            >
              <Image
                src={src}
                alt={`${item.title} — frame ${i + 1}`}
                width={1600}
                height={1200}
                sizes="(max-width: 1280px) 100vw, 1200px"
                className="h-auto w-full object-contain"
                priority={i === 0}
              />
            </figure>
          ))}
        </div>
      </section>

      <section className="border-t border-(--border) bg-(--bg) py-12 md:py-16">
        <div className="site-container flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-4">
            {prev ? (
              <Link
                href={`/work/${prev.slug}`}
                className="text-sm text-(--fg-muted) transition-colors hover:text-(--fg)"
              >
                ← {prev.title}
              </Link>
            ) : (
              <span />
            )}
            {next ? (
              <Link
                href={`/work/${next.slug}`}
                className="text-sm text-(--fg-muted) transition-colors hover:text-(--fg)"
              >
                {next.title} →
              </Link>
            ) : null}
          </div>
          <div className="flex flex-wrap gap-4">
            <a
              href={behanceProfileUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center border border-(--border) px-5 py-2.5 text-sm text-(--fg) transition-colors hover:border-(--fg-muted)"
            >
              Behance
            </a>
            <Link
              href="/contact"
              className="inline-flex items-center bg-(--sage) px-5 py-2.5 text-sm font-medium tracking-wide text-[#f2f4f6] transition-colors hover:bg-(--sage-bright)"
            >
              Start a project
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
