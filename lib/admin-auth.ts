import { auth } from "@/auth";
import { isAdminEmail } from "@/lib/admin-allowlist";

/**
 * Server-side admin gating. Kept separate from lib/admin-allowlist.ts so the
 * pure allowlist logic can be tested without importing next-auth and the
 * database.
 *
 * Every admin page AND every server action must call `requireAdmin()`. Gating
 * only the layout would leave the mutations exposed, because a server action is
 * a POST endpoint reachable without ever rendering the page that contains it.
 */

export interface AdminSession {
  email: string;
  userId: string;
}

/**
 * Resolve the current admin, or null. Returns null for a signed-in non-admin
 * too, so an authenticated stranger cannot distinguish "not signed in" from
 * "not permitted".
 */
export async function getAdmin(): Promise<AdminSession | null> {
  const session = await auth();
  const email = session?.user?.email;
  if (!email || !isAdminEmail(email)) return null;
  return { email, userId: session?.user?.id ?? "" };
}

/** Throwing variant for server actions, which must fail closed. */
export async function requireAdmin(): Promise<AdminSession> {
  const admin = await getAdmin();
  if (!admin) throw new Error("Not authorized.");
  return admin;
}
