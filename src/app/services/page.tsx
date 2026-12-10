import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import VipToolSections from "@/components/VipToolSections";
import { services } from "@/lib/services";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Graphic design, video editing, and content creation packages for companies — with demo deliverables and pricing.",
};

export default function ServicesPage() {
  return (
    <>
      <PageHero
        eyebrow="Services"
        title="Design, video, and content for your company"
        description="Demo packages and sample projects so you can see how the work is scoped. Final pricing depends on brief, volume, and timeline."
      />

      <VipToolSections />

      <div className="bg-[var(--bg)]">
        {services.map((service, index) => (
          <section
            key={service.slug}
            id={service.slug}
            className={`scroll-mt-24 border-t border-[var(--border)] py-20 md:py-28 ${
              index % 2 === 1 ? "bg-[var(--bg-elevated)]" : "bg-[var(--bg)]"
            }`}
          >
            <div className="mx-auto max-w-6xl px-6 md:px-8">
              <div className="grid gap-10 md:grid-cols-[0.85fr_1.15fr] md:gap-16">
                <div>
                  <p className="font-[family-name:var(--font-display)] text-sm tracking-widest text-[var(--sage)]">
                    {service.number}
                  </p>
                  <h2 className="mt-3 font-[family-name:var(--font-display)] text-3xl tracking-tight text-[var(--fg)] md:text-5xl">
                    {service.title}
                  </h2>
                  <p className="mt-3 text-[var(--sage-bright)]">
                    {service.tagline}
                  </p>
                  <p className="mt-5 leading-relaxed text-[var(--fg-muted)]">
                    {service.description}
                  </p>
                  <div className="mt-8">
                    <p className="text-xs uppercase tracking-[0.2em] text-[var(--fg-muted)]">
                      Tools
                    </p>
                    <p className="mt-2 text-sm text-[var(--fg)]">
                      {service.tools.join(" · ")}
                    </p>
                  </div>
                </div>

                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-[var(--fg-muted)]">
                    Deliverables
                  </p>
                  <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                    {service.deliverables.map((item) => (
                      <li
                        key={item}
                        className="border border-[var(--border)] px-4 py-3 text-sm text-[var(--fg)]"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-16">
                <p className="text-xs uppercase tracking-[0.2em] text-[var(--fg-muted)]">
                  Demo packages
                </p>
                <div className="mt-6 grid gap-4 md:grid-cols-3">
                  {service.packages.map((pkg) => (
                    <div
                      key={pkg.name}
                      className="border border-[var(--border)] bg-[var(--bg)] p-6"
                    >
                      <h3 className="font-[family-name:var(--font-display)] text-xl text-[var(--fg)]">
                        {pkg.name}
                      </h3>
                      <p className="mt-2 text-2xl text-[var(--sage-bright)]">
                        {pkg.price}
                      </p>
                      <p className="mt-1 text-sm text-[var(--fg-muted)]">
                        {pkg.timeline}
                      </p>
                      <ul className="mt-5 space-y-2 text-sm text-[var(--fg-muted)]">
                        {pkg.includes.map((line) => (
                          <li key={line} className="flex gap-2">
                            <span className="text-[var(--sage)]">–</span>
                            <span>{line}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-16">
                <p className="text-xs uppercase tracking-[0.2em] text-[var(--fg-muted)]">
                  Demo projects
                </p>
                <ul className="mt-6 divide-y divide-[var(--border)] border-y border-[var(--border)]">
                  {service.demoProjects.map((project) => (
                    <li
                      key={project.title}
                      className="grid gap-2 py-5 md:grid-cols-[1.2fr_0.8fr_1.2fr] md:gap-8"
                    >
                      <p className="font-medium text-[var(--fg)]">
                        {project.title}
                      </p>
                      <p className="text-sm text-[var(--fg-muted)]">
                        {project.client}
                      </p>
                      <p className="text-sm text-[var(--fg-muted)]">
                        {project.result}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        ))}
      </div>

      <div className="border-t border-[var(--border)] bg-[var(--bg-elevated)] py-16">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 md:flex-row md:items-center md:justify-between md:px-8">
          <p className="max-w-xl font-[family-name:var(--font-display)] text-2xl text-[var(--fg)] md:text-3xl">
            Ready to brief a project?
          </p>
          <Link
            href="/contact"
            className="inline-flex items-center bg-[var(--sage)] px-7 py-3.5 text-sm font-medium tracking-wide text-[#e8e4dc] transition-colors hover:bg-[var(--sage-bright)]"
          >
            Contact Asif
          </Link>
        </div>
      </div>
    </>
  );
}
