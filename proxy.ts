import { NextResponse, type NextRequest } from "next/server";
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";
import { decideLocale, spanishPathname } from "./lib/locale-detect";

/**
 * Edge proxy (Next 16's replacement for the deprecated `middleware`
 * convention). Two responsibilities, composed in order:
 *
 *   1. Rate-limit magic-link sign-in POSTs — unchanged from before.
 *   2. Locale routing plus first-visit locale detection.
 *
 * The detection policy lives in lib/locale-detect.ts so it is unit-testable
 * without the edge runtime. Read that file for why each guard exists; the
 * short version is that an explicit cookie or an English-first header must
 * never be overridden, and crawlers must never be geo-redirected or the
 * Spanish tree becomes undiscoverable.
 */

const LOCALE_COOKIE = "NEXT_LOCALE";

/* ------------------------------------------------------------------ */
/* 1. Sign-in rate limit (pre-existing behavior)                        */
/* ------------------------------------------------------------------ */

const WINDOW_MS = 60_000;
const SIGNIN_LIMIT = 10;
const hits = new Map<string, number[]>();

function rateLimited(key: string): { limited: boolean; retryAfter: number } {
  const now = Date.now();
  let list = hits.get(key);
  if (list) {
    list = list.filter((t) => now - t < WINDOW_MS);
    if (list.length === 0) {
      hits.delete(key);
      list = undefined;
    }
  }
  if (!list) {
    list = [];
    hits.set(key, list);
  }
  if (list.length >= SIGNIN_LIMIT) {
    const oldest = list[0];
    return {
      limited: true,
      retryAfter: Math.max(1, Math.ceil((oldest + WINDOW_MS - now) / 1000)),
    };
  }
  list.push(now);
  return { limited: false, retryAfter: 0 };
}

/* ------------------------------------------------------------------ */
/* 2. Locale routing + detection                                        */
/* ------------------------------------------------------------------ */

const handleI18nRouting = createMiddleware(routing);

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // ── Sign-in rate limit ─────────────────────────────────────────────
  if (req.method === "POST" && pathname.startsWith("/api/auth/signin")) {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
      req.headers.get("x-real-ip") ||
      "unknown";
    const { limited, retryAfter } = rateLimited(`signin:${ip}`);

    if (limited) {
      return new NextResponse(
        JSON.stringify({ error: "Too many sign-in attempts — try again shortly." }),
        {
          status: 429,
          headers: {
            "Content-Type": "application/json",
            "Retry-After": String(retryAfter),
          },
        }
      );
    }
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
    return handleI18nRouting(req);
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
  // Page routes only: skip API, Next internals, Vercel internals, the affiliate
  // redirect endpoint, and anything with a file extension.
  matcher: ["/((?!api|_next|_vercel|go|.*\\..*).*)"],
};
