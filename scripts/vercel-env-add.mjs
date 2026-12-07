/**
 * Add the environment variables the new features require, without touching
 * anything already configured.
 *
 * Idempotent: for each key it reads the project's existing vars, works out
 * which targets are missing, and creates only those. Existing values are never
 * overwritten — a working production secret is worth more than a tidy list.
 *
 * Values are read from .env.local and are never printed.
 */

import { readFileSync } from "node:fs";

const TEAM = "team_IQyoZllvpQh1UWTRFC5sztXg";
const PROJECT = "ashevillere";
const TARGETS = ["production", "preview", "development"];

function readEnvLocal() {
  const text = readFileSync(".env.local", "utf8");
  const out = {};
  for (const line of text.split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z0-9_-]+)\s*=\s*"?([^"]*)"?\s*$/);
    if (m && !out[m[1]]) out[m[1]] = m[2];
  }
  return out;
}

const local = readEnvLocal();
const token = local["vercel-token"];
if (!token) {
  console.error("vercel-token missing from .env.local");
  process.exit(1);
}

const headers = {
  Authorization: `Bearer ${token}`,
  "Content-Type": "application/json",
};

/** The variables the new code reads. `secret: true` selects the sensitive type. */
const REQUIRED = [
  { key: "ADMIN_EMAILS", secret: false },
  { key: "LEAD_NOTIFICATION_EMAIL", secret: false },
  { key: "IP_HASH_SALT", secret: true },
  { key: "NEWSLETTER_CONFIRM_SECRET", secret: true },
  // Auth.js infers trustHost on Vercel, but an explicit value removes the
  // ambiguity for previews and any future non-Vercel host. Only production is
  // missing, so it is created there.
  { key: "AUTH_TRUST_HOST", secret: false, fallback: "true" },
];

// ── Read what already exists ─────────────────────────────────────────
const listRes = await fetch(
  `https://api.vercel.com/v9/projects/${PROJECT}/env?teamId=${TEAM}&decrypt=false`,
  { headers }
);
if (!listRes.ok) {
  console.error("list failed:", listRes.status, await listRes.text());
  process.exit(1);
}
const existing = (await listRes.json()).envs ?? [];

/** Map of key -> Set of targets already configured. */
const existingTargets = new Map();
for (const v of existing) {
  if (!existingTargets.has(v.key)) existingTargets.set(v.key, new Set());
  for (const t of v.target ?? []) existingTargets.get(v.key).add(t);
}

// ── Create only the gaps ─────────────────────────────────────────────
let created = 0;
let skipped = 0;

for (const { key, secret, fallback } of REQUIRED) {
  const value = local[key] ?? fallback;
  if (!value) {
    console.log(`SKIP   ${key.padEnd(28)} not set in .env.local`);
    skipped++;
    continue;
  }

  const have = existingTargets.get(key) ?? new Set();
  const missing = TARGETS.filter((t) => !have.has(t));

  if (missing.length === 0) {
    console.log(`EXISTS ${key.padEnd(28)} all targets already set`);
    skipped++;
    continue;
  }

  const res = await fetch(
    `https://api.vercel.com/v10/projects/${PROJECT}/env?teamId=${TEAM}`,
    {
      method: "POST",
      headers,
      body: JSON.stringify({
        key,
        // encrypted: stored encrypted, works in every target, and remains
        // readable through the CLI so a future owner can audit it.
        type: "encrypted",
        value,
        target: missing,
        comment: secret
          ? "Signing/salt secret — rotate by generating a new random value."
          : "Operator configuration for the AshevilleRE admin.",
      }),
    }
  );

  if (res.ok) {
    console.log(`ADDED  ${key.padEnd(28)} -> ${missing.join(", ")}`);
    created++;
  } else {
    const body = await res.text();
    console.log(`FAILED ${key.padEnd(28)} ${res.status}: ${body.slice(0, 200)}`);
  }
}

console.log(`\n${created} created, ${skipped} skipped.`);
console.log("Existing values were not modified.");
