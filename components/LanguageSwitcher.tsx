"use client";

import { useLocale } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { LOCALE_LABELS, routing, type Locale } from "@/i18n/routing";

/** Cookie name shared with proxy.ts — an explicit choice outranks detection. */
const LOCALE_COOKIE = "NEXT_LOCALE";

/**
 * Swaps the locale prefix on the current pathname without losing the page.
 * Uses next-intl's locale-aware router so `as-needed` routing keeps English
 * unprefixed and Spanish under /es.
 *
 * The choice is persisted in NEXT_LOCALE. proxy.ts treats that cookie as
 * authoritative and stops auto-detecting, so a visitor who manually picks
 * English is no longer redirected back to /es on the next navigation.
 */
export default function LanguageSwitcher() {
  const active = useLocale();
  const pathname = usePathname();
  const router = useRouter();

  return (
    <div
      role="group"
      aria-label="Language"
      className="flex items-center rounded-full border border-line p-0.5"
    >
      {routing.locales.map((locale: Locale) => {
        const current = locale === active;
        return (
          <button
            key={locale}
            type="button"
            onClick={() => {
              if (current) return;
              document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=${
                60 * 60 * 24 * 365
              }; samesite=lax`;
              router.replace(pathname, { locale });
            }}
            aria-current={current ? "true" : undefined}
            lang={locale}
            className={`rounded-full px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors duration-200 ${
              current
                ? "bg-brand text-card"
                : "text-muted hover:text-ink"
            }`}
          >
            {locale.toUpperCase()}
            <span className="sr-only"> — {LOCALE_LABELS[locale]}</span>
          </button>
        );
      })}
    </div>
  );
}
