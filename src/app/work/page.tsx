import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import WorkGallery from "@/components/WorkGallery";
import { behanceProfileUrl, workItems } from "@/lib/work";

export const metadata: Metadata = {
  title: "Work",
  description:
    "Selected projects by Asif Iqbol Suzon — graphic design, branding, digital marketing, video, and UI/UX from Behance.",
};

export default function WorkPage() {
  return (
    <>
      <PageHero
        eyebrow="Work"
        title="Selected projects"
        description={`Real client and campaign work across design, branding, and marketing — ${workItems.length} projects from Behance, presented for companies ready to hire.`}
      />

      <section className="bg-(--bg) py-16 md:py-24">
        <div className="site-container">
          <WorkGallery />

          <div className="mt-16 flex flex-wrap gap-4 border-t border-(--border) pt-10">
            <Link
              href="/services"
              className="inline-flex items-center border border-(--border) px-6 py-3 text-sm text-(--fg) transition-colors hover:border-(--fg-muted)"
            >
              View services
            </Link>
            <a
              href={behanceProfileUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center border border-(--border) px-6 py-3 text-sm text-(--fg) transition-colors hover:border-(--fg-muted)"
            >
              Open Behance
            </a>
            <Link
              href="/contact"
              className="inline-flex items-center bg-(--sage) px-6 py-3 text-sm font-medium tracking-wide text-[#f2f4f6] transition-colors hover:bg-(--sage-bright)"
            >
              Start a project
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
