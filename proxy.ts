import { NextResponse, type NextRequest } from "next/server";
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";
import { decideLocale, spanishPathname } from "./lib/locale-detect";

/**
 * Edge proxy (Next 16's replacement for the deprecated `middleware`
 * convention). Its only job now is locale routing.
 *
 * ── Why rate limiting is NOT here ──────────────────────────────────────────
 * It was, twice, and neither version worked:
 *
 *   1. As an in-memory Map. The module is re-instantiated per request in dev
 *      and per instance on serverless, so the counter always read zero.
 *   2. Against the database. The proxy runs in the edge runtime, which cannot
 *      load @libsql/client — the import failed silently and the fail-open
 *      catch let every request through.
 *
 * The limiter now lives in lib/auth-rate-limit.ts and is called from the
 * Node-runtime auth route handler, where the database client works. This file
 * is stripped back to locale routing so it has no database dependency at all.
 */

const LOCALE_COOKIE = "NEXT_LOCALE";

const handleI18nRouting = createMiddleware(routing);

// Crawlers must never be redirected by cookie or Accept-Language state. The
// proxy's own decision skips them, and this no-detection instance guarantees
// next-intl cannot issue a second, independent locale redirect for them.
const handleI18nRoutingForBots = createMiddleware({
  ...routing,
  localeDetection: false,
});

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Auth endpoints are passed straight through: they are handled by the Node
  // route handler, which does its own rate limiting before doing any work.
  if (pathname.startsWith("/api/")) {
    return NextResponse.next();
  }

  // ── Locale routing ────────────────────────────────────────────────
  const decision = decideLocale({
    acceptLanguage: req.headers.get("accept-language"),
    country: req.headers.get("x-vercel-ip-country"),
    userAgent: req.headers.get("user-agent") ?? "",
    pathname,
    method: req.method,
    hasLocaleCookie: Boolean(req.cookies.get(LOCALE_COOKIE)?.value),
  });

  if (!decision.redirectToSpanish) {
    return decision.reason === "bot"
      ? handleI18nRoutingForBots(req)
      : handleI18nRouting(req);
  }

  const url = req.nextUrl.clone();
  url.pathname = spanishPathname(pathname);

  // 307: temporary and method-preserving, so a stale preference is never
  // permanently cached in a browser.
  const res = NextResponse.redirect(url, 307);
  res.cookies.set(LOCALE_COOKIE, "es", {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });
  // The decision depends on these headers, so caches must key on them.
  res.headers.set("Vary", "Accept-Language, User-Agent, X-Vercel-IP-Country");
  return res;
}

export const config = {
  // Page routes only. /api is excluded here and relies on per-route limiting.
  matcher: ["/((?!api|_next|_vercel|go|.*\\..*).*)"],
};
