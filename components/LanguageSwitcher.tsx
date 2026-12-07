"use client";

import { useLocale } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { LOCALE_LABELS, isLocale, type Locale } from "@/i18n/routing";

const LOCALES: Locale[] = ["en", "es"];

/**
 * Swaps the locale prefix on the current pathname without losing the page.
 * Uses next-intl's locale-aware router so `as-needed` routing keeps English
 * unprefixed and Spanish under /es.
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
      {LOCALES.map((locale) => {
        const current = locale === active;
        return (
          <button
            key={locale}
            type="button"
            onClick={() => {
              if (current || !isLocale(locale)) return;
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
            {locale === "en" ? "EN" : "ES"}
            <span className="sr-only"> — {LOCALE_LABELS[locale]}</span>
          </button>
        );
      })}
    </div>
  );
}
