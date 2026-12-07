import NextAuth from "next-auth";
import Resend from "next-auth/providers/resend";
import Credentials from "next-auth/providers/credentials";
import { DrizzleAdapter } from "@auth/drizzle-adapter";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { isAdminEmail } from "@/lib/admin-allowlist";
import {
  isLocked,
  nextLockState,
  shouldAuthorize,
  verifyPassword,
} from "@/lib/password";

/**
 * Auth.js (v5). Two providers, both for the operator account only:
 *
 *   - Resend magic link: the fallback and the recovery path.
 *   - Credentials: email + password, so sign-in does not depend on an email
 *     arriving. Guarded by a durable per-account lockout.
 *
 * There is no public signup. ADMIN_EMAILS decides who may reach /admin; a
 * password authenticates but does not authorize.
 *
 * The credentials provider REQUIRES session.strategy === "jwt" (Auth.js cannot
 * use database sessions with it). Do not switch that without removing the
 * provider.
 */
export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: DrizzleAdapter(db),
  // Vercel sets VERCEL=1, which Auth.js uses to infer trustHost. Setting it
  // explicitly means a self-hosted or preview deploy does not silently fail.
  trustHost:
    process.env.AUTH_TRUST_HOST === "true" ||
    process.env.AUTH_TRUST_HOST === "1" ||
    Boolean(process.env.VERCEL),
  providers: [
    Resend({
      from: process.env.EMAIL_FROM ?? "AshevilleRE <magic@ashevillere.com>",
    }),
    Credentials({
      name: "Password",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(raw) {
        const email = String(raw?.email ?? "")
          .trim()
          .toLowerCase();
        const password = String(raw?.password ?? "");
        if (!email || !password) return null;

        // Read the auth-only columns. Nothing outside this file selects
        // password_hash.
        const row = await db
          .select({
            id: users.id,
            email: users.email,
            name: users.name,
            passwordHash: users.passwordHash,
            failedAttempts: users.failedAttempts,
            lockedUntil: users.lockedUntil,
          })
          .from(users)
          .where(eq(users.email, email))
          .limit(1)
          .then((r) => r[0]);

        const now = new Date();

        // Run the comparison unconditionally. verifyPassword falls back to a
        // fixed dummy hash when there is no stored one, so an unknown email
        // costs the same as a known one and timing does not reveal which
        // accounts exist.
        const passwordOk = await verifyPassword(password, row?.passwordHash ?? null);

        const allowed = shouldAuthorize({
          passwordOk,
          hasPassword: Boolean(row?.passwordHash),
          isAdmin: isAdminEmail(email),
          locked: isLocked(row?.lockedUntil, now),
        });

        if (!allowed) {
          // Record the failure against a real account only. Writing a row for
          // an unknown email would let an attacker probe existence by timing
          // the write, and there is nothing to lock for an account that does
          // not exist.
          if (row) {
            const next = nextLockState(row.failedAttempts, now);
            try {
              await db
                .update(users)
                .set({
                  failedAttempts: next.failedAttempts,
                  lockedUntil: next.lockedUntil,
                })
                .where(eq(users.id, row.id));
            } catch (err) {
              // A failed bookkeeping write must not become a 500 that
              // distinguishes this path from a normal rejection.
              console.error("[auth] failed to record sign-in attempt:", err);
            }
          }
          return null;
        }

        // Success clears the counter so a legitimate operator is never one
        // typo away from a lockout carried over from months ago.
        await db
          .update(users)
          .set({ failedAttempts: 0, lockedUntil: null })
          .where(eq(users.id, row.id));

        return { id: row.id, email: row.email, name: row.name ?? undefined };
      },
    }),
  ],
  pages: {
    signIn: "/login",
  },
  session: { strategy: "jwt" },
  callbacks: {
    session({ session, token }) {
      if (!session.user) return session;
      return {
        ...session,
        user: { ...session.user, id: token.sub ?? "" },
      };
    },
  },
});
