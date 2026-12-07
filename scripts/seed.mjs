/**
 * Seed script — loads example providers and placements.
 *
 * Safe to re-run: every insert is an upsert-by-slug/id. Providers ship with
 * status = "pending", so loading the seed does NOT make them appear on the
 * public site until the operator reviews and activates them in admin or
 * Drizzle Studio.
 *
 * Usage: pnpm db:seed
 */

import { createClient } from "@libsql/client";
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";

function loadEnvLocal() {
  try {
    const text = readFileSync(".env.local", "utf8");
    for (const line of text.split(/\r?\n/)) {
      const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*"?([^"]*)"?\s*$/);
      if (match && !process.env[match[1]]) {
        process.env[match[1]] = match[2];
      }
    }
  } catch {
    // No .env.local — rely on the process environment or the local file DB.
  }
}

loadEnvLocal();

const url = process.env.TURSO_DATABASE_URL ?? "file:./scripts/db/local.db";
const authToken = process.env.TURSO_AUTH_TOKEN;

const db = createClient({ url, authToken });

// Imported dynamically so the script runs before the TS content modules are
// compiled into any bundle.
async function main() {
  const { SEED_PROVIDERS, SEED_PLACEMENTS } = await import("../lib/seed-data.ts");
  const { DEFAULT_PROGRAMS } = await import("../lib/affiliates.ts");

  let programsInserted = 0;
  for (const p of DEFAULT_PROGRAMS) {
    await db.execute({
      sql: `INSERT INTO affiliate_programs
              (id, slug, name, category, url_template, disclosure, priority, active, partnered)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(slug) DO UPDATE SET
              name = excluded.name,
              category = excluded.category,
              url_template = excluded.url_template,
              disclosure = excluded.disclosure,
              priority = excluded.priority,
              active = excluded.active,
              partnered = excluded.partnered`,
      args: [
        randomUUID(),
        p.slug,
        p.name,
        p.category,
        p.urlTemplate,
        p.disclosure ?? null,
        p.priority,
        p.active ? 1 : 0,
        p.partnered ? 1 : 0,
      ],
    });
    programsInserted += 1;
  }

  let providersInserted = 0;
  for (const p of SEED_PROVIDERS) {
    await db.execute({
      sql: `INSERT INTO providers
              (id, slug, name, category, brokerage, license_number, email, phone,
               website, photo_url, bio, specialties, service_areas, tier,
               featured_until, status, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
            ON CONFLICT(slug) DO UPDATE SET
              name = excluded.name,
              category = excluded.category,
              brokerage = excluded.brokerage,
              license_number = excluded.license_number,
              email = excluded.email,
              phone = excluded.phone,
              bio = excluded.bio,
              specialties = excluded.specialties,
              service_areas = excluded.service_areas,
              tier = excluded.tier,
              featured_until = excluded.featured_until,
              updated_at = datetime('now')`,
      args: [
        randomUUID(),
        p.slug,
        p.name,
        p.category,
        p.brokerage ?? null,
        p.licenseNumber ?? null,
        p.email ?? null,
        p.phone ?? null,
        p.website ?? null,
        null,
        p.bio ?? null,
        JSON.stringify(p.specialties ?? []),
        JSON.stringify(p.serviceAreas ?? []),
        p.tier,
        p.featuredUntil ?? null,
        p.status,
      ],
    });
    providersInserted += 1;
  }

  let placementsInserted = 0;
  for (const p of SEED_PLACEMENTS) {
    await db.execute({
      sql: `INSERT INTO sponsors
              (id, name, tier, contact_name, contact_email, contact_phone,
               tagline, url, provider_id, active_from, active_to, price_cents)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET
              name = excluded.name,
              tier = excluded.tier,
              tagline = excluded.tagline,
              provider_id = excluded.provider_id,
              active_from = excluded.active_from,
              active_to = excluded.active_to,
              price_cents = excluded.price_cents`,
      args: [
        p.id,
        p.name,
        p.tier,
        p.contactName,
        p.contactEmail,
        null,
        p.tagline ?? null,
        p.url ?? null,
        p.providerSlug,
        p.activeFrom,
        p.activeTo,
        p.priceCents,
      ],
    });
    placementsInserted += 1;
  }

  console.log(
    `Seeded ${programsInserted} affiliate programs, ${providersInserted} providers and ${placementsInserted} placements.`
  );
  console.log(
    'Providers load as "pending" so nothing unverified renders publicly. ' +
      'Activate them in Drizzle Studio once you have reviewed each listing.'
  );
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
