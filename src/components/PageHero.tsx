type PageHeroProps = {
  eyebrow: string;
  title: string;
  description?: string;
};

export default function PageHero({
  eyebrow,
  title,
  description,
}: PageHeroProps) {
  return (
    <div className="border-b border-[var(--border)] bg-[var(--bg)] pt-28 pb-14 md:pt-36 md:pb-20">
      <div className="mx-auto max-w-6xl px-6 md:px-8">
        <p className="text-xs uppercase tracking-[0.28em] text-[var(--sage-bright)]">
          {eyebrow}
        </p>
        <h1 className="mt-4 max-w-3xl font-[family-name:var(--font-display)] text-4xl tracking-tight text-[var(--fg)] md:text-6xl">
          {title}
        </h1>
        {description ? (
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-[var(--fg-muted)] md:text-lg">
            {description}
          </p>
        ) : null}
      </div>
    </div>
  );
}
