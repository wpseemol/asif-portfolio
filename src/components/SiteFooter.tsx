import Link from "next/link";

export default function SiteFooter() {
  return (
    <footer className="border-t border-[var(--border)] bg-[var(--bg-elevated)]">
      <div className="site-container flex flex-col gap-8 py-12 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="font-[family-name:var(--font-display)] text-xl text-[var(--fg)]">
            Asif Iqbol Suzon
          </p>
          <p className="mt-2 max-w-xs text-sm text-[var(--fg-muted)]">
            Graphic design, video editing, and content creation for companies.
          </p>
        </div>
        <div className="flex flex-wrap gap-x-8 gap-y-3 text-sm text-[var(--fg-muted)]">
          <Link href="/services" className="hover:text-[var(--fg)]">
            Services
          </Link>
          <Link href="/work" className="hover:text-[var(--fg)]">
            Work
          </Link>
          <Link href="/about" className="hover:text-[var(--fg)]">
            About
          </Link>
          <Link href="/contact" className="hover:text-[var(--fg)]">
            Contact
          </Link>
        </div>
      </div>
      <div className="site-container flex flex-col gap-2 border-t border-[var(--border)] py-6 text-sm text-[var(--fg-muted)] sm:flex-row sm:items-center sm:justify-between">
        <p>© 2026 Asif Iqbol Suzon</p>
        <p className="text-xs uppercase tracking-[0.18em]">
          Graphic Design · Video · Content
        </p>
      </div>
    </footer>
  );
}
