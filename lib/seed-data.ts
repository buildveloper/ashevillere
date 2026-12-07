/**
 * Directory seed — deliberately EMPTY.
 *
 * This file previously contained 15 invented businesses with fabricated NC
 * license numbers (`NC-RE-104829`, `NC-INS-0412`, `NC-BAR-88214`), fake phone
 * numbers in the 555-01xx range, and `example.com` addresses. They were marked
 * `active`, which put them on the live site. That is exactly the fabrication
 * this project forbids: a reader could have relied on a license number that
 * does not exist.
 *
 * Nothing here invents a business. A directory listing is a factual claim about
 * a real, licensed entity, so the operator adds listings they have actually
 * verified — with the license number checked against the NC licensing board —
 * in Drizzle Studio or through the admin.
 *
 * See docs/OPERATIONS.md for the steps.
 */

import type { ProviderCategory, ProviderTier, ProviderStatus } from "@/lib/directory";

export interface SeedProvider {
  slug: string;
  name: string;
  category: ProviderCategory;
  brokerage?: string;
  licenseNumber?: string;
  email?: string;
  phone?: string;
  website?: string;
  bio?: string;
  specialties?: string[];
  serviceAreas?: string[];
  tier: ProviderTier;
  featuredUntil?: string;
  status: ProviderStatus;
}

/**
 * Intentionally empty. Add listings only after verifying the business exists,
 * the contact details reach it, and any license number matches the North
 * Carolina licensing board record.
 */
export const SEED_PROVIDERS: SeedProvider[] = [];

/**
 * Placements seed — also empty.
 *
 * A placement row carries a booked flat fee, and the previous seed contained
 * three placements worth $1,350 whose contact was literally "Operator to
 * replace". Reporting that as revenue would be inventing money. A placement is
 * created when a real business has agreed a real fee for a real window.
 */
export const SEED_PLACEMENTS: {
  id: string;
  name: string;
  tier: "spotlight" | "featured" | "directory";
  contactName: string;
  contactEmail: string;
  tagline?: string;
  url?: string | null;
  providerSlug?: string;
  activeFrom: string;
  activeTo: string;
  priceCents: number;
}[] = [];
