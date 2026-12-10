import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import { personal } from "@/lib/personal";

export const metadata: Metadata = {
  title: "About",
  description:
    "About Asif Iqbol Suzon — graphic designer, video editor, and content creator for companies.",
};

const skills = [
  "Brand identity",
  "Social creatives",
  "Print & packaging",
  "Short-form video",
  "Promo ads",
  "Captions & motion",
  "Content calendars",
  "Campaign storytelling",
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About"
        title="Design with clarity. Edit with rhythm."
        description={`${personal.name} — ${personal.role}. I help companies look sharp and stay consistent online.`}
      />

      <section className="bg-[var(--bg)] py-16 md:py-24">
        <div className="mx-auto grid max-w-6xl gap-12 px-6 md:grid-cols-[0.9fr_1.1fr] md:items-center md:gap-16 md:px-8">
          <div className="relative aspect-[4/5] overflow-hidden bg-[var(--bg-elevated)]">
            <Image
              src="/images/asif-portrait.jpg"
              alt={personal.name}
              fill
              sizes="(max-width: 768px) 100vw, 40vw"
              className="object-cover object-top"
            />
          </div>
          <div className="space-y-6 text-base leading-relaxed text-[var(--fg-muted)] md:text-lg">
            <p>
              I focus on three things companies need most: clear visual design,
              video that holds attention, and content that is ready to publish.
            </p>
            <p>
              On this site you can try Photoshop-style color grades, build a
              logo with icons and text, and scrub a Premiere-style timeline —
              then download what you make. That&apos;s how I prove the craft
              before we work together.
            </p>
            <ul className="space-y-2 text-sm text-[var(--fg)]">
              <li>
                <span className="text-[var(--fg-muted)]">Availability — </span>
                {personal.availability}
              </li>
              <li>
                <span className="text-[var(--fg-muted)]">Location — </span>
                {personal.location}
              </li>
              <li>
                <span className="text-[var(--fg-muted)]">Languages — </span>
                {personal.languages.join(" · ")}
              </li>
              <li>
                <span className="text-[var(--fg-muted)]">Facebook — </span>
                <a
                  href={personal.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--sage-bright)] underline"
                >
                  {personal.facebookHandle}
                </a>
              </li>
            </ul>
            <Link
              href="/contact"
              className="inline-flex items-center bg-[var(--sage)] px-6 py-3 text-sm font-medium tracking-wide text-[#e8e4dc] transition-colors hover:bg-[var(--sage-bright)]"
            >
              Start a project
            </Link>
          </div>
        </div>
      </section>

      <section className="border-t border-[var(--border)] bg-[var(--bg-elevated)] py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-6 md:px-8">
          <h2 className="font-[family-name:var(--font-display)] text-3xl text-[var(--fg)] md:text-4xl">
            What I work on
          </h2>
          <ul className="mt-8 grid gap-3 sm:grid-cols-2 md:grid-cols-4">
            {skills.map((skill) => (
              <li
                key={skill}
                className="border border-[var(--border)] bg-[var(--bg)] px-4 py-4 text-sm text-[var(--fg)]"
              >
                {skill}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
