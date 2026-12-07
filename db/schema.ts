import { sql } from "drizzle-orm";
import { index, integer, primaryKey, sqliteTable, text } from "drizzle-orm/sqlite-core";

/**
 * Turso (libSQL) schema.
 *
 * Auth tables follow the Auth.js Drizzle adapter's expected shape
 * (SQLite variant) so DrizzleAdapter(db) works out of the box:
 *   https://authjs.dev/getting-started/adapters/drizzle
 *
 * Monetization is flat-fee placement only — see lib/monetization-schema.ts
 * for the NC G.S. 93A-2(a) / 93A-6(a)(9) reasoning. Nothing here ties money
 * to a lead, referral, or transaction.
 */

/* ------------------------------------------------------------------ */
/* Auth.js core tables                                                 */
/* ------------------------------------------------------------------ */

export const users = sqliteTable("user", {
  id: text("id").primaryKey(),
  name: text("name"),
  email: text("email").notNull().unique(),
  emailVerified: integer("emailVerified", { mode: "timestamp" }),
  image: text("image"),
  /**
   * bcrypt hash of the admin password. Null for magic-link-only accounts,
   * which is the default state — a password exists only because the operator
   * set one with scripts/set-admin-password.mjs.
   *
   * Never logged, never serialized into a session, never returned by any
   * route. Selecting this column is limited to auth.ts.
   */
  passwordHash: text("password_hash"),
  /** Consecutive failed sign-in attempts. Reset to 0 on success. */
  failedAttempts: integer("failed_attempts").notNull().default(0),
  /** Time before which sign-in is refused. Null means not locked. */
  lockedUntil: integer("locked_until", { mode: "timestamp" }),
});

export const accounts = sqliteTable("account", {
  id: text("id").primaryKey(),
  userId: text("userId")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  type: text("type").notNull(),
  provider: text("provider").notNull(),
  providerAccountId: text("providerAccountId").notNull(),
  refresh_token: text("refresh_token"),
  access_token: text("access_token"),
  expires_at: integer("expires_at"),
  token_type: text("token_type"),
  scope: text("scope"),
  id_token: text("id_token"),
  session_state: text("session_state"),
});

export const sessions = sqliteTable("session", {
  id: text("id").primaryKey(),
  userId: text("userId")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  sessionToken: text("sessionToken").notNull().unique(),
  expires: integer("expires", { mode: "timestamp" }).notNull(),
});

export const verificationTokens = sqliteTable(
  "verificationToken",
  {
    identifier: text("identifier").notNull(),
    token: text("token").notNull(),
    expires: integer("expires", { mode: "timestamp" }).notNull(),
  },
  (t) => ({
    // Composite PK — Auth.js expects it as a pair.
    pk: primaryKey(t.identifier, t.token),
  })
);

/* ------------------------------------------------------------------ */
/* Flat-fee placement inventory                                        */
/* ------------------------------------------------------------------ */
/*
 * A placement is visibility for a flat fee over a date window. It is never
 * tied to a lead, a referral, or an outcome — see lib/monetization-schema.ts.
 * price_cents is the booked revenue the admin dashboard reports.
 */
export const sponsors = sqliteTable("sponsors", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  tier: text("tier", { enum: ["spotlight", "featured", "directory"] }).notNull(),
  contactName: text("contact_name").notNull(),
  contactEmail: text("contact_email").notNull(),
  contactPhone: text("contact_phone"),
  tagline: text("tagline"),
  url: text("url"),
  /** Optional link to a directory profile so the slot can deep-link. */
  providerId: text("provider_id"),
  activeFrom: text("active_from").notNull(), // ISO date (inclusive)
  activeTo: text("active_to").notNull(), // ISO date (inclusive)
  priceCents: integer("price_cents").notNull(), // flat fee, not per lead
  createdAt: text("created_at").notNull().default(sql`(datetime('now'))`),
});

/* ------------------------------------------------------------------ */
/* Directory — providers                                               */
/* ------------------------------------------------------------------ */
/*
 * Local agents, brokers, inspectors, insurers, lenders, attorneys, movers,
 * and contractors. AshevilleRE is not a brokerage and does not list or
 * negotiate property transactions; this is a directory of independent
 * businesses. Free listings are allowed; paid tiers get ordering + richer
 * placement (flat fee only).
 */
export const providers = sqliteTable(
  "providers",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    name: text("name").notNull(),
    category: text("category", {
      enum: [
        "agent",
        "inspector",
        "insurer",
        "lender",
        "attorney",
        "title",
        "mover",
        "contractor",
      ],
    }).notNull(),
    /** Brokerage or firm the provider operates under, if any. */
    brokerage: text("brokerage"),
    /** NC real estate license number — displayed for agents/brokers. */
    licenseNumber: text("license_number"),
    email: text("email"),
    phone: text("phone"),
    website: text("website"),
    photoUrl: text("photo_url"),
    bio: text("bio"),
    /** JSON array of specialty strings. */
    specialties: text("specialties"),
    /** JSON array of area names or ZIPs served. */
    serviceAreas: text("service_areas"),
    tier: text("tier", { enum: ["free", "featured", "spotlight"] })
      .notNull()
      .default("free"),
    /** ISO date after which a paid tier stops being honored. Null = no expiry. */
    featuredUntil: text("featured_until"),
    status: text("status", { enum: ["active", "pending", "hidden"] })
      .notNull()
      .default("active"),
    createdAt: text("created_at").notNull().default(sql`(datetime('now'))`),
    updatedAt: text("updated_at").notNull().default(sql`(datetime('now'))`),
  },
  (t) => [
    index("providers_category_idx").on(t.category),
    index("providers_status_idx").on(t.status),
  ]
);

/* ------------------------------------------------------------------ */
/* Leads — the revenue-proof record                                    */
/* ------------------------------------------------------------------ */
/*
 * A lead is a consumer inquiry captured on the site. It is stored so the
 * owner can prove demand and route it to a paying featured provider.
 *
 * Deliberately absent: any price, value, commission, or outcome field.
 * NC G.S. 93A-2(a) / 93A-6(a)(9) prohibits compensation tied to referring a
 * client to a licensed broker while unlicensed. Revenue is booked on the
 * placement (sponsors.price_cents), never on a lead row.
 *
 * ip_hash is a salted one-way hash used only for abuse triage. The raw IP is
 * never stored. See the privacy page.
 */
export const leads = sqliteTable(
  "leads",
  {
    id: text("id").primaryKey(),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
    name: text("name"),
    email: text("email").notNull(),
    phone: text("phone"),
    message: text("message"),
    source: text("source", {
      enum: [
        "address_result",
        "neighborhood",
        "guide",
        "directory_profile",
        "footer_contact",
        "insurance_quote",
        "moving_help",
        "partnership",
      ],
    }).notNull(),
    /** Path the submission came from, for attribution. */
    sourcePath: text("source_path"),
    address: text("address"),
    zip: text("zip"),
    /** JSON array of panel keys that had real results when the lead was captured. */
    contextPanels: text("context_panels"),
    /** Set when the lead was submitted from a specific provider profile. */
    providerId: text("provider_id"),
    status: text("status", { enum: ["new", "routed", "contacted", "closed"] })
      .notNull()
      .default("new"),
    consentAt: integer("consent_at", { mode: "timestamp" }),
    ipHash: text("ip_hash"),
  },
  (t) => [
    index("leads_created_at_idx").on(t.createdAt),
    index("leads_source_idx").on(t.source),
    index("leads_status_idx").on(t.status),
    index("leads_provider_idx").on(t.providerId),
  ]
);

/* ------------------------------------------------------------------ */
/* Affiliate programs + click attribution                              */
/* ------------------------------------------------------------------ */

export const affiliatePrograms = sqliteTable("affiliate_programs", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  category: text("category", {
    enum: ["mortgage", "insurance", "warranty", "moving", "str_tools", "inspection", "travel"],
  }).notNull(),
  /** Destination template; {subid} is replaced with the click's attribution id. */
  urlTemplate: text("url_template").notNull(),
  /** One-line disclosure shown next to the block. */
  disclosure: text("disclosure"),
  /** Lower renders first. */
  priority: integer("priority").notNull().default(100),
  active: integer("active", { mode: "boolean" }).notNull().default(true),
  /**
   * Whether a real affiliate agreement is in force. A block only renders, and
   * /go only redirects, when this is true — the disclosure text asserts a
   * material connection, so showing it without an agreement would be a false
   * statement to the reader.
   */
  partnered: integer("partnered", { mode: "boolean" }).notNull().default(false),
  createdAt: text("created_at").notNull().default(sql`(datetime('now'))`),
});

export const affiliateClicks = sqliteTable(
  "affiliate_clicks",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    programId: text("program_id").notNull(),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
    /** Page the click originated from. */
    path: text("path"),
    /** Which block rendered the link: hero, result, neighborhood, guide, directory, footer. */
    placement: text("placement"),
    /** Rotating anonymous session marker — never a user id. */
    sessionHash: text("session_hash"),
    referrer: text("referrer"),
  },
  (t) => [
    index("affiliate_clicks_program_idx").on(t.programId),
    index("affiliate_clicks_created_at_idx").on(t.createdAt),
  ]
);

/* ------------------------------------------------------------------ */
/* Newsletter — double opt-in list                                     */
/* ------------------------------------------------------------------ */

export const newsletterSubscribers = sqliteTable(
  "newsletter_subscribers",
  {
    id: text("id").primaryKey(),
    email: text("email").notNull().unique(),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
    /** Null until the double opt-in link is clicked. Only confirmed addresses count. */
    confirmedAt: integer("confirmed_at", { mode: "timestamp" }),
    confirmToken: text("confirm_token").notNull(),
    unsubscribeToken: text("unsubscribe_token").notNull(),
    source: text("source"),
    zip: text("zip"),
  },
  (t) => [index("newsletter_confirmed_idx").on(t.confirmedAt)]
);

/* ------------------------------------------------------------------ */
/* Auth rate limiting                                                  */
/* ------------------------------------------------------------------ */
/*
 * One row per auth attempt, used to enforce a durable sliding window.
 *
 * The in-memory limiter this replaces never worked: the module was
 * re-instantiated per request in dev and per instance on serverless, so the
 * counter always read zero. This table is the persistence that makes the limit
 * real.
 *
 * `key` is a salted hash of the client IP, never the address itself. Rows are
 * pruned opportunistically after each window.
 */
export const authRateLimits = sqliteTable(
  "auth_rate_limits",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    key: text("key").notNull(),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  },
  (t) => [
    index("auth_rate_key_created_idx").on(t.key, t.createdAt),
    index("auth_rate_created_idx").on(t.createdAt),
  ]
);

/* ------------------------------------------------------------------ */
/* Anonymous lookup activity                                           */
/* ------------------------------------------------------------------ */
/*
 * One row per completed public lookup, storing ONLY non-identifying
 * dimensions for aggregate reporting: ZIP area, timestamp, which of the
 * four panels returned a real result, and the flood-zone / STR-jurisdiction
 * category when relevant. No street address, no coordinates, no IP, no
 * identity — see the methodology page's privacy disclosure. Populated
 * best-effort by lib/lookup-log.ts; never queried on the public path.
 */
export const lookupEvents = sqliteTable(
  "lookup_events",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    /** ZIP area (NULL when the geocoder returned none). Never a street address. */
    zip: text("zip"),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
    /** Whether each panel returned a real result for this lookup. */
    flood: integer("flood", { mode: "boolean" }).notNull().default(false),
    str: integer("str", { mode: "boolean" }).notNull().default(false),
    recovery: integer("recovery", { mode: "boolean" }).notNull().default(false),
    /** Flood zone category (e.g. "AE", "X") when the flood panel returned a result. */
    floodZone: text("flood_zone"),
    /** STR jurisdiction category ("city" | "county" | "other-town" | "unknown"). */
    strJurisdiction: text("str_jurisdiction"),
  },
  (t) => [
    index("lookup_events_zip_idx").on(t.zip),
    index("lookup_events_created_at_idx").on(t.createdAt),
  ]
);
