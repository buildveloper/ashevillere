import NextAuth from "next-auth";
import Resend from "next-auth/providers/resend";
import { DrizzleAdapter } from "@auth/drizzle-adapter";
import { db } from "@/db";

/**
 * Auth.js (v5) magic-link authentication.
 *
 * Email provider = Resend (AUTH_RESEND_KEY). No passwords, no OAuth.
 * Users are persisted in Turso via @auth/drizzle-adapter. Sessions are JWT
 * (default strategy); the session table exists for a future database-session
 * switch but is not required by the JWT strategy.
 */
export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: DrizzleAdapter(db),
  // Vercel sets VERCEL=1, which Auth.js uses to infer trustHost. Setting it
  // explicitly here means a self-hosted or preview deploy does not silently
  // fail magic-link sign-in because the inference did not apply.
  trustHost:
    process.env.AUTH_TRUST_HOST === "true" ||
    process.env.AUTH_TRUST_HOST === "1" ||
    Boolean(process.env.VERCEL),
  providers: [
    Resend({
      from: process.env.EMAIL_FROM ?? "AshevilleRE <magic@ashevillere.com>",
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