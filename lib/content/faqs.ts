/**
 * FAQ content, as structured data.
 *
 * The same array feeds the visible accordion and the FAQPage JSON-LD, which is
 * the whole point: a page that shows one set of questions and marks up a
 * different set is a structured-data violation, not a growth hack.
 */

export type FaqScope =
  | "home"
  | "lookup"
  | "flood"
  | "str"
  | "recovery"
  | "schools"
  | "directory"
  | "pricing";

export interface Faq {
  q: string;
  a: string;
}

export const FAQS: Record<FaqScope, Faq[]> = {
  home: [
    {
      q: "Is this actually free?",
      a: "Yes. The address lookup costs nothing, requires no account, and has no usage limit beyond a rate limit that exists to stop automated abuse. Every dataset behind it is a free public record, which is why it can stay free.",
    },
    {
      q: "Where does the data come from?",
      a: "FEMA's National Flood Hazard Layer for flood zones, Buncombe County's GIS for zoning, parcels, and effective flood layers, Buncombe County's open data for Helene damage records, the U.S. Census Bureau geocoder for coordinates, and the county's school district boundary data. Each result panel names its source and the date it was last updated.",
    },
    {
      q: "What happens if a data source is down?",
      a: "The panel says so and links you to the official source. It does not show an estimate, a default value, or a guess. A tool that invents an answer when its source fails is worse than one that admits the failure.",
    },
    {
      q: "Is AshevilleRE a real estate brokerage?",
      a: "No. AshevilleRE is an independent information site. It does not list properties for sale, represent buyers or sellers, or negotiate transactions. It publishes public records and a directory of independent local businesses.",
    },
    {
      q: "Do you sell my information?",
      a: "No. The lookup stores no address, no coordinates, and no identity — only anonymous aggregate counts by ZIP. Lead forms ask for your contact details only when you choose to submit one, and that submission goes to the local professional you asked about.",
    },
    {
      q: "Can I trust a flood zone from a website?",
      a: "Treat it as a starting point, not a determination. The panel reads the current effective FEMA map and the county's layers, and cites both, but an official flood determination comes from FEMA and a lender's requirement is decided by the lender. The disclaimer on every panel says exactly that.",
    },
  ],
  lookup: [
    {
      q: "Which addresses are covered?",
      a: "Any address inside Buncombe County, NC. Scope is decided by a real point-in-polygon check against the county's GIS boundary, not by a ZIP code guess, so addresses near the county line are handled by location rather than by assumption.",
    },
    {
      q: "Why can't it find my address?",
      a: "The geocoder matches against the U.S. Census address range file and the county's parcel address table. New construction, rural route addresses, and unusual street names sometimes fall outside both. Try adding the city or ZIP, or check the county's own GIS.",
    },
    {
      q: "What does 'unavailable' mean on a panel?",
      a: "The upstream data source did not respond, or responded with an error. The tool deliberately does not substitute a default value in that case. The panel links you to the official source so you can check it directly.",
    },
    {
      q: "Why is the recovery panel sometimes empty?",
      a: "The county publishes Helene damage records by parcel, and the tool matches a parcel by its address record. If the address cannot be resolved to a county parcel, the panel says so rather than guessing at a nearby one. Matching a neighbor's parcel would be worse than admitting the gap.",
    },
    {
      q: "Is the school assignment official?",
      a: "It comes from the county's school district boundary dataset, served through the city's GIS mirror. Attendance zones change, and the district is the authority for enrollment. The panel says this on every result.",
    },
  ],
  flood: [
    {
      q: "Does Zone X mean no flood risk?",
      a: "No. Zone X means moderate-to-low risk outside the mapped Special Flood Hazard Area — not zero risk. Shaded Zone X marks the 0.2% annual chance area, which is moderate rather than negligible. In mountain terrain, drainage and slope can create exposure that the zone letter does not describe.",
    },
    {
      q: "Do I need flood insurance outside a flood zone?",
      a: "It is not required by a lender outside a Special Flood Hazard Area, but it is frequently worth pricing — particularly near a drainage, at the base of a slope, or with a basement. Hurricane Helene caused damage in places the mapped zones did not fully anticipate.",
    },
    {
      q: "What is a LOMA?",
      a: "A Letter of Map Amendment. It is the formal process a property owner uses to correct a flood designation that the map got wrong, typically because the structure sits on natural high ground the map's resolution missed. A lender will generally accept a LOMA as evidence that mandatory insurance does not apply.",
    },
    {
      q: "Why do FEMA and the county show different things?",
      a: "They are different datasets maintained on different cycles. FEMA publishes the National Flood Hazard Layer nationally; Buncombe County maintains its own effective DFIRM and NC FRIS layers locally. When they differ, the panel shows what each source returned rather than picking one silently.",
    },
  ],
  str: [
    {
      q: "Can I rent my house on Airbnb in Asheville?",
      a: "If the property is inside Asheville city limits, whole-home short-term rentals are generally prohibited outside designated resort districts under the 2018 ordinance. Owner-occupied homestays — renting one or two rooms while you live there — may be permitted in residential zones with a city permit.",
    },
    {
      q: "Is it different in the county?",
      a: "Yes. Unincorporated Buncombe County's rules are materially different from the city's and generally more permissive. The separate incorporated towns — Black Mountain, Weaverville, Woodfin, Montreat — each set their own rules entirely.",
    },
    {
      q: "Can the tool tell me if a permit exists?",
      a: "No. The City of Asheville's permit registry is not published in a form that can be reliably queried, so the panel says permit status must be confirmed directly with the city rather than reporting an inferred answer.",
    },
    {
      q: "What about my HOA?",
      a: "HOA covenants can prohibit rentals regardless of what zoning permits, and no public dataset captures every covenant in the county. The panel states this on every result. Read the covenants for the specific property.",
    },
  ],
  recovery: [
    {
      q: "What does the Helene damage record actually show?",
      a: "Buncombe County publishes per-parcel records of reported damage from its Accela permitting system. The lookup checks whether the parcel appears in that dataset and reports the county's damage type when it does.",
    },
    {
      q: "Does no record mean the property had no damage?",
      a: "No. The dataset reflects records reported to the county. A parcel with no row may simply not have been reported or entered. The panel says this explicitly rather than implying a clean bill of health.",
    },
    {
      q: "Why couldn't it match my parcel?",
      a: "The tool matches an address against the county's parcel address table, not by drawing a polygon around a geocoded point. If the address does not resolve to a county parcel record, it reports the gap instead of guessing at a nearby parcel — checking a neighbor's property would be worse than saying nothing.",
    },
  ],
  schools: [
    {
      q: "How is the school assignment determined?",
      a: "The lookup checks a point against the county's school district boundary polygons, which carry assignments for elementary, intermediate, middle, and high school across both Buncombe County Schools and Asheville City Schools.",
    },
    {
      q: "Is it official?",
      a: "It reflects the published boundary dataset, but attendance zones change and the district is the authority for enrollment. The panel says to verify with the district directly, and it is not saying that as boilerplate.",
    },
    {
      q: "Why does the county's own page not work?",
      a: "The county's own school-district copy has been returning errors. The tool uses the City of Asheville's GIS mirror of the same county dataset, and the methodology page documents this substitution rather than hiding it.",
    },
  ],
  directory: [
    {
      q: "Is AshevilleRE a brokerage?",
      a: "No. AshevilleRE is not a real estate brokerage. It does not list properties, represent buyers or sellers, or negotiate transactions. The directory lists independent local businesses, and agents display their NC license numbers.",
    },
    {
      q: "How do placements work?",
      a: "Featured and spotlight positions are flat-fee placements for a fixed time window. The fee is the same whether a placement generates no inquiries or a hundred. AshevilleRE does not receive a referral fee, a commission, or any payment tied to a lead or a transaction.",
    },
    {
      q: "Are free listings available?",
      a: "Yes. Basic directory listings are free. Paid tiers buy ordering and a richer profile, not the ability to be listed at all.",
    },
    {
      q: "Do you verify licenses?",
      a: "Agents are listed with the NC license number they provide, and the North Carolina Real Estate Commission maintains the authoritative license lookup. Verify any license you intend to rely on with the Commission directly.",
    },
  ],
  pricing: [
    {
      q: "Is the address lookup free?",
      a: "Yes, permanently. No account, no subscription, no usage cap beyond the abuse rate limit.",
    },
    {
      q: "What do the paid placements cost?",
      a: "They are quoted per placement window and vary by tier and duration. Every placement is a flat fee agreed up front — never a per-lead or per-transaction arrangement, which North Carolina law prohibits for unlicensed parties.",
    },
    {
      q: "Do affiliate links cost me anything?",
      a: "No. An affiliate link may earn the site a commission from the vendor if you buy, but the price you pay is the same. Every affiliate block is labeled and uses a sponsored link attribute.",
    },
  ],
};

/** FAQ list for a scope, falling back to an empty array for unknown scopes. */
export function faqsFor(scope: FaqScope): Faq[] {
  return FAQS[scope] ?? [];
}
