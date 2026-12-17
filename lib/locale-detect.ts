/**
 * Pure locale-detection logic. No Next imports, so it is unit-testable without
 * the edge runtime.
 *
 * Policy: browser language is the primary signal; the IP country is a fallback
 * used only when the browser expressed no usable preference. A tie or an
 * English-first header keeps the default English root — an ambiguous signal
 * must never trigger a redirect.
 */

/** Countries where Spanish is the dominant language (ISO 3166-1 alpha-2). */
export const SPANISH_COUNTRIES: ReadonlySet<string> = new Set([
  "AR", "BO", "CL", "CO", "CR", "CU", "DO", "EC", "ES", "GT", "HN", "MX",
  "NI", "PA", "PE", "PR", "PY", "SV", "UY", "VE",
]);

/**
 * Crawlers that must never be geo-redirected. An IP-based redirect can make an
 * alternate-language tree undiscoverable, so bots always get plain routing and
 * hreflang does the cross-referencing.
 */
export const BOT_PATTERN =
  /bot|crawler|spider|crawling|slurp|googlebot|bingbot|yandex|baidu|duckduckbot|applebot|gptbot|claudebot|perplexitybot|google-extended|facebookexternalhit|ia_archiver|lighthouse|pingdom|uptime/i;

export interface LangPreference {
  tag: string;
  q: number;
}

/** Parse Accept-Language into ranked tags, honoring q-values. */
export function parseAcceptLanguage(header: string | null): LangPreference[] {
  if (!header) return [];
  return header
    .split(",")
    .map((part) => {
      const [tag, ...params] = part.trim().split(";");
      const qParam = params.find((p) => p.trim().startsWith("q="));
      const q = qParam ? Number(qParam.split("=")[1]) : 1;
      return {
        tag: (tag ?? "").trim().toLowerCase(),
        q: Number.isFinite(q) ? q : 1,
      };
    })
    .filter((entry) => entry.tag.length > 0);
}

function languageScore(prefs: LangPreference[], prefix: string): number {
  return prefs
    .filter((p) => p.tag === prefix || p.tag.startsWith(`${prefix}-`))
    .reduce((best, p) => Math.max(best, p.q), 0);
}

/**
 * Whether the browser prefers Spanish over English. Requires Spanish to be
 * strictly higher-scored, so a tie keeps the English root and no redirect loop
 * is possible.
 */
export function prefersSpanish(header: string | null): boolean {
  const prefs = parseAcceptLanguage(header);
  if (prefs.length === 0) return false;
  const es = languageScore(prefs, "es");
  const en = languageScore(prefs, "en");
  return es > 0 && es > en;
}

/** Whether the browser explicitly asked for English at all. */
export function mentionsEnglish(header: string | null): boolean {
  return languageScore(parseAcceptLanguage(header), "en") > 0;
}

export interface LocaleDecisionInput {
  /** Incoming Accept-Language header. */
  acceptLanguage: string | null;
  /** ISO country from the CDN, when available. */
  country: string | null | undefined;
  userAgent: string;
  pathname: string;
  method: string;
  /** Whether a locale cookie is already present (an explicit prior choice). */
  hasLocaleCookie: boolean;
}

export interface LocaleDecision {
  /** Whether the request should be redirected to the Spanish tree. */
  redirectToSpanish: boolean;
  reason:
    | "bot"
    | "cookie"
    | "already-spanish"
    | "not-navigation"
    | "language"
    | "country"
    | "default";
}

/**
 * Decide whether a first-time visitor should be sent to /es.
 *
 * Every guard here exists to keep a detectable signal from overriding an
 * explicit one, and to keep crawlers on the default tree.
 */
export function decideLocale(input: LocaleDecisionInput): LocaleDecision {
  const {
    acceptLanguage,
    country,
    userAgent,
    pathname,
    method,
    hasLocaleCookie,
  } = input;

  const isNavigation =
    (method === "GET" || method === "HEAD") && !pathname.startsWith("/api");
  if (!isNavigation) return { redirectToSpanish: false, reason: "not-navigation" };

  // An explicit prior choice always wins, permanently.
  if (hasLocaleCookie) return { redirectToSpanish: false, reason: "cookie" };

  if (pathname === "/es" || pathname.startsWith("/es/")) {
    return { redirectToSpanish: false, reason: "already-spanish" };
  }

  if (BOT_PATTERN.test(userAgent)) {
    return { redirectToSpanish: false, reason: "bot" };
  }

  if (prefersSpanish(acceptLanguage)) {
    return { redirectToSpanish: true, reason: "language" };
  }

  const normalized = country?.toUpperCase();
  if (
    normalized &&
    SPANISH_COUNTRIES.has(normalized) &&
    !mentionsEnglish(acceptLanguage)
  ) {
    return { redirectToSpanish: true, reason: "country" };
  }

  return { redirectToSpanish: false, reason: "default" };
}

/**
 * Build the Spanish equivalent of an unprefixed pathname.
 *
 * `/en` is the default locale's optional prefix (localePrefix: "as-needed").
 * It is stripped rather than nested, so `/en/guides` becomes `/es/guides` and
 * not the non-existent `/es/en/guides`.
 */
export function spanishPathname(pathname: string): string {
  if (pathname === "/" || pathname === "/en") return "/es";
  if (pathname.startsWith("/en/")) return `/es${pathname.slice(3)}`;
  return `/es${pathname}`;
}
