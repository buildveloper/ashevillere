/**
 * Monetization data model + the compliance reasoning behind it.
 *
 * Legal model: North Carolina's Real Estate License Law (G.S. 93A-2(a)
 * defines brokerage activity; G.S. 93A-6(a)(9) gives the Real Estate
 * Commission disciplinary power over a licensee who compensates an
 * unlicensed person in violation of the License Law) makes paying an
 * unlicensed party for referring a client to a licensed broker illegal —
 * for both sides of the arrangement.
 *
 * This project therefore has exactly ONE revenue shape:
 *
 *   Flat-fee placement. A provider pays a fixed amount for a fixed window
 *   of visibility. The fee is booked on the placement, is the same whether
 *   the slot generates zero inquiries or a hundred, and is never attached to
 *   any individual lead or transaction.
 *
 * Leads are still captured and routed — they are how a provider can tell the
 * placement is working, and they are the proof of demand a buyer evaluates.
 * But a lead row has no price, no value, and no commission field, and the
 * schema deliberately cannot express one. If someone asks to add per-lead
 * economics, that is a legal question, not a product decision.
 *
 * Affiliate links are a separate revenue line: the site earns a commission
 * from a product vendor (insurance, mortgage, moving, warranty, STR tools)
 * for a purchase, which is not a real-estate referral fee. Every affiliate
 * block is labeled and carries rel="sponsored".
 */

/* ------------------------------------------------------------------ */
/* Placements                                                          */
/* ------------------------------------------------------------------ */

export type SponsorTier =
  | "spotlight" // top slot: hero-adjacent or results-page feature
  | "featured" // standard placement panel
  | "directory"; // listing in a directory section

export interface Sponsor {
  id: string;
  /** Business name shown on the placement. */
  name: string;
  tier: SponsorTier;
  /** Contact for the sponsorship agreement (not displayed publicly). */
  contact: {
    name: string;
    email: string;
    phone?: string;
  };
  /** Display copy the sponsor provides. */
  tagline?: string;
  /** Where the placement links. */
  url?: string;
  /** Optional directory profile this slot deep-links to. */
  providerId?: string;
  /** Active window — placement is only rendered inside this range. */
  activeFrom: string; // ISO date (inclusive)
  activeTo: string; // ISO date (inclusive)
  /** Flat fee agreed for the placement window, in USD cents. */
  priceCents: number;
  createdAt: string; // ISO timestamp
}

/* ------------------------------------------------------------------ */
/* Reference: SQL DDL (kept in sync with db/schema.ts)                  */
/* ------------------------------------------------------------------ */

export const PLACEMENT_DDL = `
-- Compliance (NC G.S. 93A-2(a), G.S. 93A-6(a)(9)): no payment is tied to a
-- lead, referral, or outcome. Sponsors pay a flat fee for visibility over a
-- date window. There is no column for lead value anywhere in this schema.

CREATE TABLE sponsors (
  id            TEXT PRIMARY KEY,
  name          TEXT NOT NULL,
  tier          TEXT NOT NULL CHECK (tier IN ('spotlight', 'featured', 'directory')),
  contact_name  TEXT NOT NULL,
  contact_email TEXT NOT NULL,
  contact_phone TEXT,
  tagline       TEXT,
  url           TEXT,
  provider_id   TEXT,
  active_from   TEXT NOT NULL,
  active_to     TEXT NOT NULL,
  price_cents   INTEGER NOT NULL CHECK (price_cents >= 0), -- flat fee, not per lead
  created_at    TEXT NOT NULL DEFAULT (datetime('now'))
);
`;
