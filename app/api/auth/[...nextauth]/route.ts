import { handlers } from "@/auth";
import { checkRateLimit } from "@/lib/auth-rate-limit";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Auth route handlers.
 *
 * Rate limiting lives here rather than in proxy.ts because this route runs on
 * the Node runtime, where @libsql/client works. The proxy runs on the edge
 * runtime and silently failed to load the database client, so a limiter there
 * never engaged.
 *
 * Two independent limits:
 *   - Per-IP HTTP limit here, durable in Turso.
 *   - Per-account lockout in the credentials provider (lib/password.ts), which
 *     an attacker cannot evade by changing IP.
 */

export const runtime = "nodejs";

const SIGNIN_LIMIT = 10;
const CREDENTIALS_LIMIT = 20;
const WINDOW_MS = 60_000;

function clientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return req.headers.get("x-real-ip")?.trim() || "unknown";
}

async function limited(req: NextRequest): Promise<NextResponse | null> {
  const path = req.nextUrl.pathname;

  // Only the endpoints that cost something: an email send or a bcrypt compare.
  // csrf and session are excluded so ordinary page loads are not penalised.
  const isSignin = path.startsWith("/api/auth/signin");
  const isCredentials = path.includes("/callback/credentials");
  if (!isSignin && !isCredentials) return null;

  const ip = clientIp(req);
  // Separate buckets: password guesses must not consume the budget that
  // protects against email bombing, or vice versa.
  const key = isCredentials ? `credentials:${ip}` : `signin:${ip}`;
  const limit = isCredentials ? CREDENTIALS_LIMIT : SIGNIN_LIMIT;

  const decision = await checkRateLimit(key, limit, WINDOW_MS);
  if (decision.allowed) return null;

  return NextResponse.json(
    { error: "Too many attempts — try again shortly." },
    {
      status: 429,
      headers: { "Retry-After": String(decision.retryAfterSeconds) },
    }
  );
}

export async function GET(req: NextRequest) {
  return handlers.GET(req);
}

export async function POST(req: NextRequest) {
  const blocked = await limited(req);
  if (blocked) return blocked;
  return handlers.POST(req);
}