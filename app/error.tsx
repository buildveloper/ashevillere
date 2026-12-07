"use client";

import Link from "next/link";

export default function ErrorFallback({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-start justify-center px-6 py-24">
      <p className="font-mono text-[11px] tracking-[0.18em] text-muted uppercase">
        Error
      </p>
      <h1 className="mt-3 font-display text-4xl font-medium leading-tight text-ink md:text-5xl">
        Something went wrong on this page.
      </h1>
      <p className="mt-4 max-w-prose text-base leading-relaxed text-secondary">
        The page couldn&apos;t finish loading. Your other tabs and the rest of
        the site are unaffected. Try again, or head back to the home page.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => reset()}
          className="inline-flex items-center rounded-full bg-brand px-5 py-2.5 text-sm font-medium text-card transition-colors duration-200 hover:bg-brand-hover"
        >
          Try again
        </button>
        <Link
          href="/"
          className="inline-flex items-center rounded-full border border-line px-5 py-2.5 text-sm font-medium text-ink transition-colors duration-200 hover:border-line-strong"
        >
          Back to home
        </Link>
      </div>
    </main>
  );
}
