import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import ContactForm from "@/components/ContactForm";
import PageHero from "@/components/PageHero";
import { personal } from "@/lib/personal";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact Asif Iqbol Suzon for graphic design, video editing, and content creation — personal details and project form.",
};

export default function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Let's talk about your company project"
        description="Share a brief below or message me on Facebook. I reply with clear next steps for design, video, or content work."
      />

      <section className="bg-[var(--bg)] py-16 md:py-24">
        <div className="mx-auto grid max-w-6xl gap-12 px-6 md:grid-cols-[0.95fr_1.05fr] md:gap-16 md:px-8">
          <div>
            <div className="relative mb-8 aspect-[4/5] max-w-xs overflow-hidden bg-[var(--bg-elevated)]">
              <Image
                src="/images/asif-portrait.jpg"
                alt={personal.name}
                fill
                sizes="320px"
                className="object-cover object-top"
              />
            </div>
            <h2 className="font-[family-name:var(--font-display)] text-2xl text-[var(--fg)] md:text-3xl">
              {personal.name}
            </h2>
            <p className="mt-2 text-[var(--sage-bright)]">{personal.role}</p>

            <ul className="mt-8 space-y-6 text-[var(--fg-muted)]">
              <li>
                <p className="text-xs uppercase tracking-[0.2em]">Facebook</p>
                <a
                  href={personal.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-block text-[var(--fg)] underline decoration-[var(--border)] underline-offset-4 hover:text-[var(--sage-bright)]"
                >
                  {personal.facebookHandle}
                </a>
              </li>
              <li>
                <p className="text-xs uppercase tracking-[0.2em]">Location</p>
                <p className="mt-2 text-[var(--fg)]">{personal.location}</p>
              </li>
              <li>
                <p className="text-xs uppercase tracking-[0.2em]">Availability</p>
                <p className="mt-2 text-[var(--fg)]">{personal.availability}</p>
              </li>
              <li>
                <p className="text-xs uppercase tracking-[0.2em]">Response</p>
                <p className="mt-2 text-[var(--fg)]">{personal.responseTime}</p>
              </li>
              <li>
                <p className="text-xs uppercase tracking-[0.2em]">Languages</p>
                <p className="mt-2 text-[var(--fg)]">
                  {personal.languages.join(" · ")}
                </p>
              </li>
              <li>
                <p className="text-xs uppercase tracking-[0.2em]">Focus</p>
                <ul className="mt-2 space-y-1 text-[var(--fg)]">
                  {personal.focus.map((item) => (
                    <li key={item}>– {item}</li>
                  ))}
                </ul>
              </li>
            </ul>

            <div className="mt-8 flex flex-wrap gap-3 text-sm">
              <Link
                href="/services"
                className="text-[var(--sage-bright)] hover:text-[var(--fg)]"
              >
                View services →
              </Link>
              <Link
                href="/work"
                className="text-[var(--sage-bright)] hover:text-[var(--fg)]"
              >
                See work →
              </Link>
            </div>
          </div>

          <div>
            <h3 className="font-[family-name:var(--font-display)] text-xl text-[var(--fg)]">
              Project form
            </h3>
            <p className="mt-2 mb-6 text-sm text-[var(--fg-muted)]">
              Demo form for now — for fastest reply, also ping me on Facebook
              with your company name and deadline.
            </p>
            <ContactForm />
          </div>
        </div>
      </section>
    </>
  );
}
