import Link from "@/i18n/navigation";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[70vh] w-full max-w-2xl flex-col justify-center px-6 py-24">
      <p className="font-mono text-[11px] tracking-[0.18em] text-muted uppercase">
        404
      </p>
      <h1 className="mt-3 font-display text-4xl font-medium leading-tight text-ink sm:text-5xl">
        That page doesn&apos;t exist.
      </h1>
      <p className="mt-4 max-w-md text-base leading-relaxed text-secondary">
        The link may be outdated, or the page may have moved. The address lookup
        and the neighborhood guides are still where you left them.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          href="/"
          className="inline-flex items-center rounded-full bg-brand px-5 py-2.5 text-sm font-medium text-card transition-colors hover:bg-brand-hover"
        >
          Back to the lookup
        </Link>
        <Link
          href="/neighborhoods"
          className="inline-flex items-center rounded-full border border-line px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:border-line-strong"
        >
          Neighborhoods
        </Link>
      </div>
    </main>
  );
}
