import { defineRouting } from "next-intl/routing";

/**
 * Locale routing.
 *
 * `localePrefix: "as-needed"` is load-bearing: English renders at the bare
 * root (`/`, `/blog`, `/guides`) exactly as it does today, and Spanish lives
 * under `/es/*`. Switching to "always" would move every existing URL under
 * `/en` and break every canonical link already indexed. Do not change it
 * without an explicit decision.
 */
export const routing = defineRouting({
  locales: ["en", "es"],
  defaultLocale: "en",
  localePrefix: "as-needed",
  localeDetection: true,
});

export type Locale = (typeof routing.locales)[number];

export const LOCALE_LABELS: Record<Locale, string> = {
  en: "English",
  es: "Español",
};

export function isLocale(value: string | undefined): value is Locale {
  return (routing.locales as readonly string[]).includes(value ?? "");
}
