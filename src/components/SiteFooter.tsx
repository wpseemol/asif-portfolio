import Link from "next/link";
import { personal } from "@/lib/personal";

export default function SiteFooter() {
  return (
    <footer className="border-t border-(--border) bg-(--bg-elevated)">
      <div className="site-container flex flex-col gap-8 py-12 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="font-[family-name:var(--font-display)] text-xl text-(--fg)">
            {personal.name}
          </p>
          <p className="mt-2 max-w-xs text-sm text-(--fg-muted)">
            Digital marketing, design, video, UI/UX, and branding for companies.
          </p>
          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-(--fg-muted)">
            {personal.socials.map((item) => (
              <a
                key={item.href}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-(--fg)"
              >
                {item.label}
              </a>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap gap-x-8 gap-y-3 text-sm text-(--fg-muted)">
          <Link href="/services" className="hover:text-(--fg)">
            Services
          </Link>
          <Link href="/work" className="hover:text-(--fg)">
            Work
          </Link>
          <Link href="/about" className="hover:text-(--fg)">
            About
          </Link>
          <Link href="/contact" className="hover:text-(--fg)">
            Contact
          </Link>
        </div>
      </div>
      <div className="site-container flex flex-col gap-2 border-t border-(--border) py-6 text-sm text-(--fg-muted) sm:flex-row sm:items-center sm:justify-between">
        <p>© 2026 {personal.name}</p>
        <p className="text-xs uppercase tracking-[0.18em]">
          Marketing · Design · Video · UI/UX · Branding
        </p>
      </div>
    </footer>
  );
}
