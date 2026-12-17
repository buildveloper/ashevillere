import { describe, expect, it } from "vitest";
import {
  BOT_PATTERN,
  SPANISH_COUNTRIES,
  decideLocale,
  mentionsEnglish,
  parseAcceptLanguage,
  prefersSpanish,
  spanishPathname,
  type LocaleDecisionInput,
} from "./locale-detect";

describe("parseAcceptLanguage", () => {
  it("parses tags and q-values", () => {
    expect(parseAcceptLanguage("es-MX,es;q=0.9,en;q=0.8")).toEqual([
      { tag: "es-mx", q: 1 },
      { tag: "es", q: 0.9 },
      { tag: "en", q: 0.8 },
    ]);
  });

  it("defaults a missing q to 1", () => {
    expect(parseAcceptLanguage("en-US")).toEqual([{ tag: "en-us", q: 1 }]);
  });

  it("returns an empty list for a null or blank header", () => {
    expect(parseAcceptLanguage(null)).toEqual([]);
    expect(parseAcceptLanguage("")).toEqual([]);
  });

  it("ignores an unparseable q rather than producing NaN", () => {
    expect(parseAcceptLanguage("es;q=oops")[0].q).toBe(1);
  });
});

describe("prefersSpanish", () => {
  it("is true when Spanish outranks English", () => {
    expect(prefersSpanish("es-MX,es;q=0.9,en;q=0.8")).toBe(true);
  });

  it("is true for a Spanish-only header", () => {
    expect(prefersSpanish("es-CO")).toBe(true);
  });

  it("is false when English outranks Spanish", () => {
    expect(prefersSpanish("en-US,en;q=0.9,es;q=0.8")).toBe(false);
  });

  it("is false on a tie, so the English root is never abandoned", () => {
    expect(prefersSpanish("es;q=0.9,en;q=0.9")).toBe(false);
  });

  it("is false when Spanish is absent or the header is missing", () => {
    expect(prefersSpanish("en-US,fr;q=0.5")).toBe(false);
    expect(prefersSpanish(null)).toBe(false);
    expect(prefersSpanish("")).toBe(false);
  });

  it("does not treat a tag like 'est' as Spanish", () => {
    expect(prefersSpanish("est,en")).toBe(false);
  });
});

describe("mentionsEnglish", () => {
  it("detects English anywhere in the list", () => {
    expect(mentionsEnglish("fr-FR,en;q=0.5")).toBe(true);
    expect(mentionsEnglish("en-GB")).toBe(true);
  });

  it("is false when English is absent", () => {
    expect(mentionsEnglish("es-MX")).toBe(false);
    expect(mentionsEnglish(null)).toBe(false);
  });
});

describe("spanishPathname", () => {
  it("maps the root to /es and prefixes everything else", () => {
    expect(spanishPathname("/")).toBe("/es");
    expect(spanishPathname("/guides")).toBe("/es/guides");
    expect(spanishPathname("/neighborhoods/west-asheville")).toBe(
      "/es/neighborhoods/west-asheville"
    );
  });

  it("strips the default-locale prefix instead of nesting it", () => {
    expect(spanishPathname("/en")).toBe("/es");
    expect(spanishPathname("/en/guides")).toBe("/es/guides");
  });
});

const base: LocaleDecisionInput = {
  acceptLanguage: "en-US,en;q=0.9",
  country: "US",
  userAgent: "Mozilla/5.0 (Macintosh) Chrome/140",
  pathname: "/",
  method: "GET",
  hasLocaleCookie: false,
};

describe("decideLocale", () => {
  it("keeps an English-preferring visitor on the root", () => {
    expect(decideLocale(base)).toEqual({
      redirectToSpanish: false,
      reason: "default",
    });
  });

  it("redirects when the browser prefers Spanish", () => {
    expect(
      decideLocale({ ...base, acceptLanguage: "es-MX,es;q=0.9,en;q=0.4" })
    ).toEqual({ redirectToSpanish: true, reason: "language" });
  });

  it("never overrides an explicit locale cookie", () => {
    const out = decideLocale({
      ...base,
      acceptLanguage: "es-MX",
      hasLocaleCookie: true,
    });
    expect(out.redirectToSpanish).toBe(false);
    expect(out.reason).toBe("cookie");
  });

  it("never redirects a request already on the Spanish tree", () => {
    const out = decideLocale({
      ...base,
      acceptLanguage: "es-MX",
      pathname: "/es/guides",
    });
    expect(out.redirectToSpanish).toBe(false);
    expect(out.reason).toBe("already-spanish");
  });

  it("never geo-redirects a crawler — /es must stay indexable", () => {
    for (const ua of [
      "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
      "GPTBot/1.0",
      "ClaudeBot/1.0",
      "PerplexityBot/1.0",
      "bingbot/2.0",
    ]) {
      const out = decideLocale({
        ...base,
        acceptLanguage: "es-ES",
        country: "ES",
        userAgent: ua,
      });
      expect(out.redirectToSpanish, ua).toBe(false);
      expect(out.reason).toBe("bot");
    }
  });

  it("redirects a Spanish-country visitor with no language preference", () => {
    const out = decideLocale({
      ...base,
      acceptLanguage: null,
      country: "MX",
    });
    expect(out).toEqual({ redirectToSpanish: true, reason: "country" });
  });

  it("does not trap an English-speaking visitor in Mexico", () => {
    const out = decideLocale({
      ...base,
      acceptLanguage: "en-US,en;q=0.9",
      country: "MX",
    });
    expect(out.redirectToSpanish).toBe(false);
  });

  it("does not redirect a US visitor who prefers Spanish", () => {
    // Language beats country: a Spanish speaker in the US still gets Spanish.
    expect(
      decideLocale({ ...base, acceptLanguage: "es-US", country: "US" })
        .redirectToSpanish
    ).toBe(true);
  });

  it("ignores the country signal for a country with no rule", () => {
    const out = decideLocale({ ...base, acceptLanguage: null, country: "JP" });
    expect(out.redirectToSpanish).toBe(false);
  });

  it("does not redirect non-navigation requests", () => {
    expect(decideLocale({ ...base, method: "POST", pathname: "/api/lead" }).reason).toBe(
      "not-navigation"
    );
    expect(decideLocale({ ...base, pathname: "/api/lookup" }).reason).toBe(
      "not-navigation"
    );
  });
});

describe("constants", () => {
  it("covers the major Spanish-speaking countries", () => {
    for (const country of ["MX", "ES", "CO", "AR", "PE", "CL"]) {
      expect(SPANISH_COUNTRIES.has(country)).toBe(true);
    }
    expect(SPANISH_COUNTRIES.has("US")).toBe(false);
  });

  it("the bot pattern matches the crawlers listed in robots.ts", () => {
    for (const ua of ["GPTBot", "ClaudeBot", "Google-Extended", "PerplexityBot", "Googlebot"]) {
      expect(BOT_PATTERN.test(ua), ua).toBe(true);
    }
  });

  it("the bot pattern does not match an ordinary browser", () => {
    expect(
      BOT_PATTERN.test(
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/140.0 Safari/537.36"
      )
    ).toBe(false);
  });
});
