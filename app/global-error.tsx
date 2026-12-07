"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="min-h-full bg-canvas font-sans text-ink antialiased">
        <main className="mx-auto flex min-h-screen max-w-2xl flex-col items-start justify-center px-6 py-24">
          <p className="font-mono text-[11px] tracking-[0.18em] text-muted uppercase">
            Error
          </p>
          <h1 className="mt-3 font-display text-4xl font-medium leading-tight md:text-5xl">
            Something went wrong.
          </h1>
          <p className="mt-4 max-w-prose text-base leading-relaxed text-secondary">
            The page didn&apos;t load. The rest of AshevilleRE is still up —
            try again, or head back to the home page.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => reset()}
              className="inline-flex items-center rounded-full bg-brand px-5 py-2.5 text-sm font-medium text-card transition-colors duration-200 hover:bg-brand-hover"
            >
              Try again
            </button>
            <a
              href="/"
              className="inline-flex items-center rounded-full border border-line px-5 py-2.5 text-sm font-medium transition-colors duration-200 hover:border-line-strong"
            >
              Back to home
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}
