import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import { personal } from "@/lib/personal";

export const metadata: Metadata = {
  title: "About",
  description:
    "About Asif Iqbol Suzon — digital marketing, graphic design, video, UI/UX, and branding for companies.",
};

const skills = [
  "Brand identity",
  "Social & ad creatives",
  "Packaging & print",
  "Digital marketing",
  "UI/UX & SaaS",
  "Reels & promo video",
  "Motion graphics",
  "Campaign strategy",
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About"
        title="Design with clarity. Edit with rhythm."
        description={`${personal.name} — ${personal.role}. I help companies look sharp and stay consistent online.`}
      />

      <section className="bg-(--bg) py-16 md:py-24">
        <div className="site-container grid gap-12 md:grid-cols-[0.9fr_1.1fr] md:items-center md:gap-16">
          <div className="relative aspect-[4/5] overflow-hidden bg-(--bg-elevated)">
            <Image
              src="/images/asif-portrait.jpg"
              alt={personal.name}
              fill
              sizes="(max-width: 768px) 100vw, 40vw"
              className="object-cover object-top"
            />
          </div>
          <div className="space-y-6 text-base leading-relaxed text-(--fg-muted) md:text-lg">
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
            <ul className="space-y-2 text-sm text-(--fg)">
              <li>
                <span className="text-(--fg-muted)">Availability — </span>
                {personal.availability}
              </li>
              <li>
                <span className="text-(--fg-muted)">Location — </span>
                {personal.location}
              </li>
              <li>
                <span className="text-(--fg-muted)">Languages — </span>
                {personal.languages.join(" · ")}
              </li>
              <li>
                <span className="text-(--fg-muted)">Online — </span>
                <span className="inline-flex flex-wrap gap-x-3 gap-y-1">
                  {personal.socials.map((item) => (
                    <a
                      key={item.href}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-(--sage-bright) underline"
                    >
                      {item.label}
                    </a>
                  ))}
                </span>
              </li>
            </ul>
            <Link
              href="/contact"
              className="inline-flex items-center bg-(--sage) px-6 py-3 text-sm font-medium tracking-wide text-[#e8e4dc] transition-colors hover:bg-(--sage-bright)"
            >
              Start a project
            </Link>
          </div>
        </div>
      </section>

      <section className="border-t border-(--border) bg-(--bg-elevated) py-16 md:py-24">
        <div className="site-container">
          <h2 className="font-[family-name:var(--font-display)] text-3xl text-(--fg) md:text-4xl">
            What I work on
          </h2>
          <ul className="mt-8 grid gap-3 sm:grid-cols-2 md:grid-cols-4">
            {skills.map((skill) => (
              <li
                key={skill}
                className="border border-(--border) bg-(--bg) px-4 py-4 text-sm text-(--fg)"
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
