import { defineConfig } from "drizzle-kit";

// Turso (libSQL). Locally, drizzle-kit falls back to a file database so
// `pnpm db:generate` and `db:studio` work without network access.
const url = process.env.TURSO_DATABASE_URL ?? "file:./scripts/db/local.db";
const authToken = process.env.TURSO_AUTH_TOKEN;

export default defineConfig({
  dialect: "sqlite",
  schema: "./db/schema.ts",
  out: "./drizzle",
  dbCredentials: { url, authToken } as { url: string },
  verbose: true,
  strict: true,
});
