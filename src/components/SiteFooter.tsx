import Link from "next/link";

export default function SiteFooter() {
  return (
    <footer className="border-t border-[var(--border)] bg-[var(--bg-elevated)]">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-12 md:flex-row md:items-start md:justify-between md:px-8">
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
      <div className="mx-auto flex max-w-6xl flex-col gap-2 border-t border-[var(--border)] px-6 py-6 text-sm text-[var(--fg-muted)] sm:flex-row sm:items-center sm:justify-between md:px-8">
        <p>© 2026 Asif Iqbol Suzon</p>
        <p className="text-xs uppercase tracking-[0.18em]">
          Graphic Design · Video · Content
        </p>
      </div>
    </footer>
  );
}
