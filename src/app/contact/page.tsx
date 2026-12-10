import type { Metadata } from "next";
import ContactForm from "@/components/ContactForm";
import PageHero from "@/components/PageHero";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact Asif Iqbol Suzon for graphic design, video editing, and content creation.",
};

export default function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Tell me about your company project"
        description="Share a short brief and I’ll follow up. You can also message me directly on Facebook."
      />

      <section className="bg-[var(--bg)] py-16 md:py-24">
        <div className="mx-auto grid max-w-6xl gap-12 px-6 md:grid-cols-[0.9fr_1.1fr] md:gap-16 md:px-8">
          <div>
            <h2 className="font-[family-name:var(--font-display)] text-2xl text-[var(--fg)] md:text-3xl">
              Direct links
            </h2>
            <ul className="mt-8 space-y-6 text-[var(--fg-muted)]">
              <li>
                <p className="text-xs uppercase tracking-[0.2em]">Facebook</p>
                <a
                  href="https://www.facebook.com/asif.iqbol.suzon.2025"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-block text-[var(--fg)] underline decoration-[var(--border)] underline-offset-4 hover:text-[var(--sage-bright)]"
                >
                  asif.iqbol.suzon.2025
                </a>
              </li>
              <li>
                <p className="text-xs uppercase tracking-[0.2em]">Services</p>
                <p className="mt-2 text-[var(--fg)]">
                  Graphic Design · Video Editing · Content Creator
                </p>
              </li>
              <li>
                <p className="text-xs uppercase tracking-[0.2em]">Response</p>
                <p className="mt-2 text-[var(--fg)]">
                  Usually within 1–2 business days
                </p>
              </li>
            </ul>
          </div>

          <ContactForm />
        </div>
      </section>
    </>
  );
}
