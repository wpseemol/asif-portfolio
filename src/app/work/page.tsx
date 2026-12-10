import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import { workItems } from "@/lib/work";

export const metadata: Metadata = {
  title: "Work",
  description:
    "Selected demo projects in graphic design, video editing, and content creation by Asif Iqbol Suzon.",
};

export default function WorkPage() {
  return (
    <>
      <PageHero
        eyebrow="Work"
        title="Selected projects"
        description="Demo case studies showing the kind of design, video, and content work I deliver for companies."
      />

      <section className="bg-(--bg) py-16 md:py-24">
        <div className="site-container">
          <ul className="divide-y divide-(--border) border-y border-(--border)">
            {workItems.map((item) => (
              <li
                key={item.slug}
                className="grid gap-3 py-8 md:grid-cols-[1.3fr_0.7fr_0.5fr_1.5fr] md:items-baseline md:gap-8"
              >
                <h2 className="font-[family-name:var(--font-display)] text-2xl text-(--fg) md:text-3xl">
                  {item.title}
                </h2>
                <p className="text-sm text-(--sage-bright)">
                  {item.category}
                </p>
                <p className="text-sm text-(--fg-muted)">
                  {item.client} · {item.year}
                </p>
                <p className="text-(--fg-muted)">{item.summary}</p>
              </li>
            ))}
          </ul>

          <div className="mt-14 flex flex-wrap gap-4">
            <Link
              href="/services"
              className="inline-flex items-center border border-(--border) px-6 py-3 text-sm text-(--fg) transition-colors hover:border-(--fg-muted)"
            >
              View services
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center bg-(--sage) px-6 py-3 text-sm font-medium tracking-wide text-[#e8e4dc] transition-colors hover:bg-(--sage-bright)"
            >
              Start a project
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
