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
 * Seed programs. These are configuration, not claims: the admin can add,
 * disable, or reprioritize them without a deploy. Destinations point at the
 * vendor's public site — the affiliate network's tracking parameters are
 * appended by the owner in admin once the program is approved.
 */
export const DEFAULT_PROGRAMS: AffiliateProgram[] = [
  {
    slug: "flood-insurance-quotes",
    name: "Compare flood insurance quotes",
    category: "insurance",
    urlTemplate: "https://www.floodsmart.gov/?subid={subid}",
    disclosure:
      "FloodSmart is FEMA's official flood insurance resource. We may earn a commission from a participating carrier.",
    priority: 10,
    active: true,
  },
  {
    slug: "home-insurance-quotes",
    name: "Compare homeowners insurance",
    category: "insurance",
    urlTemplate: "https://www.insure.com/home-insurance/?subid={subid}",
    disclosure: "We may earn a commission if you request a quote.",
    priority: 20,
    active: true,
  },
  {
    slug: "mortgage-rate-compare",
    name: "Compare mortgage rates",
    category: "mortgage",
    urlTemplate: "https://www.bankrate.com/mortgages/?subid={subid}",
    disclosure: "We may earn a commission if you apply through this link.",
    priority: 30,
    active: true,
  },
  {
    slug: "home-warranty-compare",
    name: "Compare home warranties",
    category: "warranty",
    urlTemplate: "https://www.thisoldhouse.com/home-warranty/?subid={subid}",
    disclosure: "We may earn a commission if you purchase a plan.",
    priority: 40,
    active: true,
  },
  {
    slug: "moving-quotes",
    name: "Get moving quotes",
    category: "moving",
    urlTemplate: "https://www.moving.com/?subid={subid}",
    disclosure: "We may earn a commission if you book through this link.",
    priority: 50,
    active: true,
  },
  {
    slug: "str-management-tools",
    name: "Short-term rental operations",
    category: "str_tools",
    urlTemplate: "https://www.guesty.com/?subid={subid}",
    disclosure: "We may earn a commission if you subscribe.",
    priority: 60,
    active: true,
  },
  {
    slug: "home-inspection-book",
    name: "Book a home inspection",
    category: "inspection",
    urlTemplate: "https://www.inspectorseek.com/?subid={subid}",
    disclosure: "We may earn a commission if you book an inspection.",
    priority: 70,
    active: true,
  },
  {
    slug: "asheville-experiences",
    name: "Asheville tours and experiences",
    category: "travel",
    urlTemplate: "https://www.viator.com/Asheville/d22370-ttd?subid={subid}",
    disclosure: "We may earn a commission if you book an experience.",
    priority: 80,
    active: true,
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

/** Active programs of a category, highest priority first. */
export function programsFor(
  category: AffiliateCategory,
  programs: AffiliateProgram[] = DEFAULT_PROGRAMS
): AffiliateProgram[] {
  return programs
    .filter((p) => p.active && p.category === category)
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
