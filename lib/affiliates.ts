/**
 * Affiliate programs — pure, unit-tested.
 *
 * Affiliate links are a separate revenue line from placements. A vendor pays
 * a commission when a visitor buys their product (insurance, mortgage, moving,
 * warranty, STR operations). That is a product commission, not a real-estate
 * referral fee, so the NC G.S. 93A constraint on paying unlicensed parties for
 * client referrals does not apply to it.
 *
 * Two rules every consumer of this module must honor:
 *   1. Label the block. "Affiliate" or "Sponsored", visibly.
 *   2. Add rel="sponsored nofollow noopener" to the rendered link.
 *
 * The URL builder routes through /go/[slug] so destinations stay editable in
 * the database and every click is attributable without client-side JS.
 */

export type AffiliateCategory =
  | "mortgage"
  | "insurance"
  | "warranty"
  | "moving"
  | "str_tools"
  | "inspection"
  | "travel";

export type PlacementSurface =
  | "hero"
  | "result"
  | "neighborhood"
  | "guide"
  | "directory"
  | "footer";

export interface AffiliateProgram {
  slug: string;
  name: string;
  category: AffiliateCategory;
  /**
   * Destination. `{subid}` is replaced with the click's attribution token so
   * the vendor's own reporting can tie a conversion back to this site and
   * placement. A template without the token still works — it just cannot be
   * attributed vendor-side.
   */
  urlTemplate: string;
  disclosure?: string;
  priority: number;
  active: boolean;
  /**
   * Whether a real affiliate agreement is in force with this vendor.
   *
   * This gate exists because the disclosure text ("we may earn a commission")
   * is a factual claim about a material connection. Rendering it for a vendor
   * with no agreement is false advertising, not a placeholder. Until the owner
   * has joined a program and has a real tracking URL, `partnered` stays false
   * and the block does not render at all.
   */
  partnered: boolean;
}

export const AFFILIATE_CATEGORY_LABELS: Record<AffiliateCategory, string> = {
  mortgage: "Mortgage",
  insurance: "Insurance",
  warranty: "Home warranty",
  moving: "Moving",
  str_tools: "STR operations",
  inspection: "Inspection",
  travel: "Travel",
};

/**
 * Program configuration.
 *
 * Every entry ships with `active: true` but `partnered: false`, which means no
 * affiliate block renders and no commission claim is shown anywhere. The
 * inventory exists so the owner can join a program, drop in the real tracking
 * URL, and flip both flags — rather than the site publishing a claim it cannot
 * substantiate.
 *
 * Destinations are the vendors' public pages and are deliberately unadorned:
 * a URL carrying a tracking parameter before an agreement exists would be
 * meaningless at best and misleading at worst.
 */
export const DEFAULT_PROGRAMS: AffiliateProgram[] = [
  {
    slug: "flood-insurance-quotes",
    name: "Compare flood insurance quotes",
    category: "insurance",
    urlTemplate: "https://www.floodsmart.gov/",
    disclosure:
      "FloodSmart is FEMA's official flood insurance resource — no affiliate relationship is involved in this link.",
    priority: 10,
    active: true,
    partnered: false,
  },
  {
    slug: "home-insurance-quotes",
    name: "Compare homeowners insurance",
    category: "insurance",
    urlTemplate: "https://www.insure.com/home-insurance/",
    priority: 20,
    active: true,
    partnered: false,
  },
  {
    slug: "mortgage-rate-compare",
    name: "Compare mortgage rates",
    category: "mortgage",
    urlTemplate: "https://www.bankrate.com/mortgages/",
    priority: 30,
    active: true,
    partnered: false,
  },
  {
    slug: "home-warranty-compare",
    name: "Compare home warranties",
    category: "warranty",
    urlTemplate: "https://www.thisoldhouse.com/home-warranty/",
    priority: 40,
    active: true,
    partnered: false,
  },
  {
    slug: "moving-quotes",
    name: "Get moving quotes",
    category: "moving",
    urlTemplate: "https://www.moving.com/",
    priority: 50,
    active: true,
    partnered: false,
  },
  {
    slug: "str-management-tools",
    name: "Short-term rental operations",
    category: "str_tools",
    urlTemplate: "https://www.guesty.com/",
    priority: 60,
    active: true,
    partnered: false,
  },
  {
    slug: "home-inspection-book",
    name: "Book a home inspection",
    category: "inspection",
    urlTemplate: "https://www.inspectorseek.com/",
    priority: 70,
    active: true,
    partnered: false,
  },
  {
    slug: "asheville-experiences",
    name: "Asheville tours and experiences",
    category: "travel",
    urlTemplate: "https://www.viator.com/Asheville/d22370-ttd",
    priority: 80,
    active: true,
    partnered: false,
  },
];

/**
 * Which program category belongs on which surface. Keeps the choices
 * contextual rather than spraying every link everywhere.
 */
export const SURFACE_CATEGORIES: Record<PlacementSurface, AffiliateCategory[]> = {
  hero: [],
  result: ["insurance", "inspection"],
  neighborhood: ["moving", "insurance", "travel"],
  guide: ["insurance", "mortgage", "warranty", "str_tools", "moving"],
  directory: [],
  footer: ["travel"],
};

/**
 * Programs that may render: enabled AND backed by a real agreement.
 *
 * `partnered` is not a nicety. The rendered block asserts a material
 * connection with the vendor; showing that assertion without an agreement is a
 * false statement to the reader. Both flags must be true.
 */
export function programsFor(
  category: AffiliateCategory,
  programs: AffiliateProgram[] = DEFAULT_PROGRAMS
): AffiliateProgram[] {
  return programs
    .filter((p) => p.active && p.partnered && p.category === category)
    .sort((a, b) => a.priority - b.priority || a.slug.localeCompare(b.slug));
}

/** Active programs appropriate for a surface, across its categories. */
export function programsForSurface(
  surface: PlacementSurface,
  programs: AffiliateProgram[] = DEFAULT_PROGRAMS
): AffiliateProgram[] {
  const categories = SURFACE_CATEGORIES[surface] ?? [];
  const out: AffiliateProgram[] = [];
  for (const category of categories) {
    out.push(...programsFor(category, programs));
  }
  return out.sort((a, b) => a.priority - b.priority || a.slug.localeCompare(b.slug));
}

/**
 * A stable, anonymous attribution token. It is derived from the placement and
 * surface so the vendor-side report can be segmented, and it deliberately
 * contains nothing that identifies a person or a session.
 */
export function subidFor(placement: string, surface: string): string {
  const safe = (s: string) =>
    s
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40);
  return `avr-${safe(surface)}-${safe(placement)}`;
}

/**
 * Internal redirect path for a program. Every consumer should link here rather
 * than to the vendor, so the click is recorded server-side and the destination
 * stays editable in the database.
 */
export function affiliateHref(programSlug: string, placement: string): string {
  const q = new URLSearchParams({ p: placement });
  return `/go/${programSlug}?${q.toString()}`;
}

/** Expansion of a program's URL template with a substitution token. */
export function resolveDestination(
  program: AffiliateProgram,
  subid: string
): string {
  return program.urlTemplate.replace("{subid}", encodeURIComponent(subid));
}

/** rel attribute every affiliate link must carry. */
export const AFFILIATE_REL = "sponsored nofollow noopener noreferrer";

/**
 * Validate a destination so a misconfigured programme cannot produce a
 * javascript: or data: redirect on /go/[slug].
 */
export function isSafeDestination(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}
