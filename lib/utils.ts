import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { routing } from "../i18n/routing";

/** Merge conditional class names, letting later Tailwind utilities win. */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/** ISO date (YYYY-MM-DD) in UTC — the format used throughout the content modules. */
export function isoDay(d: Date = new Date()): string {
  return d.toISOString().slice(0, 10);
}

/** Compact USD from cents, e.g. 25000 → "$250". */
export function usdFromCents(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100);
}

/** Human date for citations, e.g. "December 7, 2026". */
export function longDate(iso: string): string {
  const d = new Date(`${iso}T12:00:00Z`);
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(d);
}

/**
 * Locale-aware canonical path.
 *
 * `localePrefix: "as-needed"` puts English at the bare path and Spanish under
 * /es. A Spanish page must canonicalise to its *own* URL, not to the English
 * one — otherwise it declares itself a duplicate and Google drops it from the
 * index, making the whole Spanish tree invisible.
 *
 * The hreflang alternates still point at both versions, which is what tells a
 * search engine they are equivalents rather than duplicates.
 */
export function canonicalPath(path: string, locale: string): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  if (locale === routing.defaultLocale) return clean;
  return clean === "/" ? `/${locale}` : `/${locale}${clean}`;
}

/**
 * hreflang map for a path that exists in every locale.
 *
 * Derived from `routing.locales` so adding a locale cannot leave a page
 * declaring an incomplete alternate set. `x-default` points at the default
 * locale's URL, matching Google's guidance for a language selector.
 */
export function languageAlternates(path: string): Record<string, string> {
  const map: Record<string, string> = {};
  for (const locale of routing.locales) {
    map[locale] = canonicalPath(path, locale);
  }
  map["x-default"] = canonicalPath(path, routing.defaultLocale);
  return map;
}
