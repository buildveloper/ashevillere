import { getLocale, getTranslations } from "next-intl/server";

/**
 * Shown on English-only long-form editorial when a Spanish visitor lands on
 * the /es route. Honest about the gap instead of pretending the page is
 * translated or machine-translating it.
 */
export default async function LanguageNotice() {
  const locale = await getLocale();
  if (locale !== "es") return null;

  const t = await getTranslations("language");

  return (
    <div className="rounded-xl border border-dashed border-line bg-surface p-4">
      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
        EN · ES
      </p>
      <p className="mt-1 text-sm leading-relaxed text-secondary">
        {t("notice")}
      </p>
    </div>
  );
}
