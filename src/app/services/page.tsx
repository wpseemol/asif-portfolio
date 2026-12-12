import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import VipToolSections from "@/components/VipToolSections";
import { services } from "@/lib/services";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Digital marketing, graphic design, video production, UI/UX, and branding packages for companies — with deliverables and demo pricing.",
};

export default function ServicesPage() {
  return (
    <>
      <PageHero
        eyebrow="Services"
        title="Marketing, design, video, UI/UX & branding"
        description="Five service lines for companies — from campaigns and creatives to product UI and full brand identity. Final pricing depends on brief, volume, and timeline."
      />

      <VipToolSections />

      <div className="bg-(--bg)">
        {services.map((service, index) => (
          <section
            key={service.slug}
            id={service.slug}
            className={`scroll-mt-24 border-t border-(--border) py-20 md:py-28 ${
              index % 2 === 1 ? "bg-(--bg-elevated)" : "bg-(--bg)"
            }`}
          >
            <div className="site-container">
              <div className="grid gap-10 md:grid-cols-[0.85fr_1.15fr] md:gap-16">
                <div>
                  <p className="font-[family-name:var(--font-display)] text-sm tracking-widest text-(--sage)">
                    {service.number}
                  </p>
                  <h2 className="mt-3 font-[family-name:var(--font-display)] text-3xl tracking-tight text-(--fg) md:text-5xl">
                    {service.title}
                  </h2>
                  <p className="mt-3 text-(--sage-bright)">
                    {service.tagline}
                  </p>
                  <p className="mt-5 leading-relaxed text-(--fg-muted)">
                    {service.description}
                  </p>
                  <div className="mt-8">
                    <p className="text-xs uppercase tracking-[0.2em] text-(--fg-muted)">
                      Tools
                    </p>
                    <p className="mt-2 text-sm text-(--fg)">
                      {service.tools.join(" · ")}
                    </p>
                  </div>
                </div>

                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-(--fg-muted)">
                    Deliverables
                  </p>
                  <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                    {service.deliverables.map((item) => (
                      <li
                        key={item}
                        className="border border-(--border) px-4 py-3 text-sm text-(--fg)"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-16">
                <p className="text-xs uppercase tracking-[0.2em] text-(--fg-muted)">
                  Demo packages
                </p>
                <div className="mt-6 grid gap-4 md:grid-cols-3">
                  {service.packages.map((pkg) => (
                    <div
                      key={pkg.name}
                      className="border border-(--border) bg-(--bg) p-6"
                    >
                      <h3 className="font-[family-name:var(--font-display)] text-xl text-(--fg)">
                        {pkg.name}
                      </h3>
                      <p className="mt-2 text-2xl text-(--sage-bright)">
                        {pkg.price}
                      </p>
                      <p className="mt-1 text-sm text-(--fg-muted)">
                        {pkg.timeline}
                      </p>
                      <ul className="mt-5 space-y-2 text-sm text-(--fg-muted)">
                        {pkg.includes.map((line) => (
                          <li key={line} className="flex gap-2">
                            <span className="text-(--sage)">–</span>
                            <span>{line}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-16">
                <p className="text-xs uppercase tracking-[0.2em] text-(--fg-muted)">
                  Demo projects
                </p>
                <ul className="mt-6 divide-y divide-(--border) border-y border-(--border)">
                  {service.demoProjects.map((project) => (
                    <li
                      key={project.title}
                      className="grid gap-2 py-5 md:grid-cols-[1.2fr_0.8fr_1.2fr] md:gap-8"
                    >
                      <p className="font-medium text-(--fg)">
                        {project.title}
                      </p>
                      <p className="text-sm text-(--fg-muted)">
                        {project.client}
                      </p>
                      <p className="text-sm text-(--fg-muted)">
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

      <div className="border-t border-(--border) bg-(--bg-elevated) py-16">
        <div className="site-container flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <p className="max-w-xl font-[family-name:var(--font-display)] text-2xl text-(--fg) md:text-3xl">
            Ready to brief a project?
          </p>
          <Link
            href="/contact"
            className="inline-flex items-center bg-(--sage) px-7 py-3.5 text-sm font-medium tracking-wide text-[#e8e4dc] transition-colors hover:bg-(--sage-bright)"
          >
            Contact Asif
          </Link>
        </div>
      </div>
    </>
  );
}
