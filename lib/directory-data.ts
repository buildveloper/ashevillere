import { db } from "@/db";
import { providers } from "@/db/schema";
import {
  effectiveTier,
  parseList,
  type Provider,
  type ProviderCategory,
  type ProviderStatus,
  type ProviderTier,
} from "@/lib/directory";

/**
 * Directory data access.
 *
 * Fails soft: if the providers table is unreachable or empty, pages render the
 * honest empty state rather than erroring. A directory that 500s because the
 * database is cold is worse than one that says "no listings yet".
 */

export async function loadProviders(): Promise<Provider[]> {
  try {
    const rows = await db.select().from(providers);
    return rows.map(toProvider);
  } catch (err) {
    console.error("[directory] provider query failed:", err);
    return [];
  }
}

function toProvider(row: {
  slug: string;
  name: string;
  category: string;
  brokerage: string | null;
  licenseNumber: string | null;
  email: string | null;
  phone: string | null;
  website: string | null;
  photoUrl: string | null;
  bio: string | null;
  specialties: string | null;
  serviceAreas: string | null;
  tier: string;
  featuredUntil: string | null;
  status: string;
}): Provider {
  return {
    slug: row.slug,
    name: row.name,
    category: row.category as ProviderCategory,
    brokerage: row.brokerage,
    licenseNumber: row.licenseNumber,
    email: row.email,
    phone: row.phone,
    website: row.website,
    photoUrl: row.photoUrl,
    bio: row.bio,
    specialties: parseList(row.specialties),
    serviceAreas: parseList(row.serviceAreas),
    tier: row.tier as ProviderTier,
    featuredUntil: row.featuredUntil,
    status: row.status as ProviderStatus,
  };
}

export { effectiveTier };
