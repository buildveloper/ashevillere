/**
 * Vercel environment audit.
 *
 * Lists what is configured on the project, checks that every variable the app
 * actually reads is present in production, and flags variables nothing reads.
 * Safe: read-only.
 *
 * Usage: node scripts/vercel-env-audit.mjs
 *
 * Reads the API token from `vercel-token` in .env.local (gitignored). If the
 * token is absent, set VERCEL_TOKEN in the environment instead.
 */

import { readFileSync } from "node:fs";

const TEAM = "team_IQyoZllvpQh1UWTRFC5sztXg";
const PROJECT = "ashevillere";

function loadEnvLocal() {
  const out = {};
  try {
    const text = readFileSync(".env.local", "utf8");
    for (const line of text.split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Za-z0-9_-]+)\s*=\s*"?([^"]*)"?\s*$/);
      if (m && !out[m[1]]) out[m[1]] = m[2];
    }
  } catch {
    // No .env.local — fall back to the process environment.
  }
  return out;
}

const local = loadEnvLocal();
const token = process.env.VERCEL_TOKEN ?? local["vercel-token"];
if (!token) {
  console.error("No token: set VERCEL_TOKEN or add vercel-token to .env.local");
  process.exit(1);
}

/**
 * Every variable the application reads, with whether it is required.
 * Keep this in sync with .env.example and docs/OPERATIONS.md.
 */
const REQUIRED = [
  "TURSO_DATABASE_URL",
  "TURSO_AUTH_TOKEN",
  "AUTH_SECRET",
  "AUTH_RESEND_KEY",
  "EMAIL_FROM",
  "AUTH_TRUST_HOST",
  "ADMIN_EMAILS",
  "LEAD_NOTIFICATION_EMAIL",
  "IP_HASH_SALT",
  "NEWSLETTER_CONFIRM_SECRET",
];

const OPTIONAL = [
  "LOOKUP_PROBE_SECRET",
  "INDEXNOW_HOST",
  "FORMSUBMIT_EMAIL", // legacy name still read by lib/lead.ts as a fallback
];

/**
 * Known-unused variables from earlier builds. Reported so they can be retired,
 * never deleted automatically.
 */
const LEGACY = [
  "UPSTASH_REDIS_REST_URL_KV_REST_API_READ_ONLY_TOKEN",
  "UPSTASH_REDIS_REST_URL_KV_REST_API_TOKEN",
  "UPSTASH_REDIS_REST_URL_KV_REST_API_URL",
  "UPSTASH_REDIS_REST_URL_KV_URL",
  "UPSTASH_REDIS_REST_URL_REDIS_URL",
  "GROQ_API_KEY",
  "GROQ_MODEL",
  "BLOB_READ_WRITE_TOKEN",
  "BLOB_STORE_ID",
  "BLOB_WEBHOOK_PUBLIC_KEY",
  "ADMIN_PASSWORD",
  "NEXT_PUBLIC_GA_ID",
  "RESEND_API_KEY",
];

const res = await fetch(
  `https://api.vercel.com/v9/projects/${PROJECT}/env?teamId=${TEAM}&decrypt=false`,
  { headers: { Authorization: `Bearer ${token}` } }
);
if (!res.ok) {
  console.error("List failed:", res.status, await res.text());
  process.exit(1);
}
const envs = (await res.json()).envs ?? [];

/** key -> Set of targets. A key may be stored as several rows. */
const state = new Map();
for (const v of envs) {
  if (!state.has(v.key)) state.set(v.key, new Set());
  for (const t of v.target ?? []) state.get(v.key).add(t);
}

console.log(`Vercel project: ${PROJECT}`);
console.log(`Variables:      ${state.size} keys across ${envs.length} records\n`);

console.log("Required (must be in production):");
let missing = 0;
for (const key of REQUIRED) {
  const targets = state.get(key);
  const inProd = targets?.has("production") ?? false;
  const all = targets ? ["production", "preview", "development"].every((t) => targets.has(t)) : false;
  console.log(
    `  ${key.padEnd(28)} ${inProd ? "production ok" : "MISSING IN PRODUCTION"}` +
      `${!all && inProd ? "  (not in every target)" : ""}`
  );
  if (!inProd) missing++;
}

console.log("\nOptional:");
for (const key of OPTIONAL) {
  console.log(
    `  ${key.padEnd(28)} ${state.has(key) ? [...state.get(key)].join(", ") : "not set"}`
  );
}

const legacyPresent = LEGACY.filter((k) => state.has(k));
console.log(`\nLegacy, unreferenced by the app: ${legacyPresent.length}`);
for (const key of legacyPresent) {
  console.log(`  ${key.padEnd(52)} ${[...state.get(key)].join(", ")}`);
}

const unknown = [...state.keys()].filter(
  (k) => !REQUIRED.includes(k) && !OPTIONAL.includes(k) && !LEGACY.includes(k)
);
if (unknown.length) {
  console.log("\nNot classified (review):");
  for (const key of unknown) {
    console.log(`  ${key.padEnd(52)} ${[...state.get(key)].join(", ")}`);
  }
}

console.log(
  missing === 0
    ? "\nAll required variables are set in production."
    : `\n${missing} required variable(s) missing from production.`
);
process.exit(missing === 0 ? 0 : 1);
