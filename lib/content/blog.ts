/**
 * Field notes — flood / STR / recovery / tax explainers for Buncombe County.
 *
 * Every claim here is grounded in docs/rebuild-spec.md, the methodology
 * page, the verified behavior of the data layer (lib/flood.ts, lib/str.ts,
 * lib/recovery.ts), or the official sources cited on the post itself. No
 * unsourced specifics: if a dataset can't support a claim, the post says so
 * plainly instead of filling the gap.
 */

export type BlogCategory = "flood" | "str" | "recovery" | "tax" | "market";

export const CATEGORY_LABELS: Record<BlogCategory, string> = {
  flood: "Flood",
  str: "STR rules",
  recovery: "Recovery",
  tax: "Property tax",
  market: "Market",
};

export interface SourceCitation {
  label: string;
  url: string;
  lastUpdated: string;
}

export interface BlogSection {
  heading?: string;
  body: string[];
  bullets?: string[];
}

export interface BlogPost {
  slug: string;
  title: string;
  category: BlogCategory;
  /** ISO date, used for both display and ordering. */
  date: string;
  excerpt: string;
  sections: BlogSection[];
  sources: SourceCitation[];
  /** Optional per-post disclaimer; falls back to the template default. */
  disclaimer?: string;
  /** Optional Spanish body. When absent, the /es route shows a language notice. */
  es?: {
    title: string;
    excerpt: string;
    sections: BlogSection[];
  };
}

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "what-your-zillow-flood-score-isnt-telling-you",
    title: "What your Zillow flood score isn’t telling you",
    category: "flood",
    date: "2026-08-21",
    excerpt:
      "The big portals all show the same algorithmic flood score from one licensed feed. The official record — FEMA’s zone letters, LOMA/LOMR, and NC’s floodplain data — is a different, checkable story.",
    sections: [
      {
        heading: "One score, one vendor",
        body: [
          "Redfin, Zillow, and Realtor.com draw their flood risk from the same algorithmic score, licensed from a single vendor. The big portals are useful for browsing; they just aren’t the full record.",
          "That matters in this market. Homeowners near Asheville have publicly disputed scores that don’t match what their neighbors see, even when their properties are side by side. A score is an estimate. It isn’t a determination.",
        ],
      },
      {
        heading: "What the official record says",
        body: [
          "The federal record is the FEMA National Flood Hazard Layer (NFHL): zone letters like AE, AO, and X that say whether a property sits in a Special Flood Hazard Area, and what that means for mortgage-backed flood insurance. FEMA also keeps the formal mechanism property owners use to correct a designation that’s wrong — Letters of Map Amendment (LOMA) and Letters of Map Revision (LOMR).",
          "North Carolina’s own Floodplain Mapping Program (NC FRIS) often carries more current or more granular data than the federal layer alone, and Buncombe County publishes the effective flood layers through its GIS.",
          "When the layers disagree, the official determination is what insurance decisions follow — not the score.",
        ],
      },
      {
        heading: "What AshevilleRE does differently",
        body: [
          "Look up any Buncombe County address and the flood panel returns the official zone from the current effective flood layers, checks for a LOMA/LOMR on file, and cross-references NC FRIS — with the source and last-updated date on the panel.",
          "If a portal score conflicts with the official zone, we don’t argue with the score. We surface the sourced local context and link you to the official maps so you can draw your own conclusion.",
        ],
        bullets: [
          "Source and last-updated date on every data panel",
          "Link to the official FEMA map and NC FRIS on every result",
          "If FEMA and county services are unreachable, the panel says so — it never guesses",
        ],
      },
    ],
    sources: [
      { label: "FEMA National Flood Hazard Layer", url: "https://www.fema.gov/flood-maps/national-flood-hazard-layer", lastUpdated: "Current effective FIRMs" },
      { label: "NC Flood Risk Information System (FRIS)", url: "https://fris.nc.gov", lastUpdated: "State-maintained" },
      { label: "Buncombe County GIS", url: "https://gis.buncombecounty.org", lastUpdated: "Effective DFIRM/FRIS" },
    ],
  },
  {
    slug: "short-term-rentals-in-asheville-in-plain-language",
    title: "Short-term rentals in Asheville, in plain language",
    category: "str",
    date: "2026-08-21",
    excerpt:
      "Whether a property can legally be a short-term rental changes entirely at the Asheville city line. Here’s the distinction that matters, and the one thing the tool can’t check for you.",
    sections: [
      {
        heading: "City limits vs. the county — this changes everything",
        body: [
          "The first question for any STR is jurisdiction: is the property inside Asheville city limits or in unincorporated Buncombe County? The rules are materially different, and the county’s are generally more permissive.",
          "The lookup resolves jurisdiction from county GIS first, then applies the rule set. It should be the easiest part of the answer, not an afterthought — a wrong assumption here is an expensive one.",
        ],
      },
      {
        heading: "Inside Asheville: whole-home vs. homestay",
        body: [
          "Renting an entire home for under 30 days is generally prohibited inside city limits outside designated resort zoning districts, under the city’s 2018 ordinance.",
          "Owner-occupied homestays — renting 1–2 rooms while you live there — may be permitted in residential zones with a city permit.",
          "One honest limit: if a reliable public registry of active homestay permits isn’t available, the tool says permit status must be confirmed directly with the City of Asheville. It won’t guess.",
        ],
      },
      {
        heading: "Outside city limits",
        body: [
          "Unincorporated Buncombe County has a different, generally more permissive rule set. The panel flags the distinction clearly and points you at the current county rules — check them before relying on anything.",
        ],
      },
      {
        heading: "The HOA overlay",
        body: [
          "HOA covenants can further restrict short-term rentals independent of city or county zoning — and no public record reliably covers every covenant. The tool states this on every STR panel.",
        ],
      },
    ],
    sources: [
      { label: "Buncombe County GIS (jurisdiction + zoning)", url: "https://gis.buncombecounty.org", lastUpdated: "Current zoning overlay" },
      { label: "City of Asheville open data portal", url: "https://data.ashevillenc.gov", lastUpdated: "City-maintained" },
    ],
  },
  {
    slug: "flood-zones-explained",
    title: "Flood zones, explained",
    category: "flood",
    date: "2026-08-21",
    excerpt:
      "AE, AO, X — the letters on FEMA’s flood maps look like alphabet soup. Here’s what each one means for a property and its insurance.",
    sections: [
      {
        heading: "The letters",
        body: [
          "FEMA’s National Flood Hazard Layer labels every parcel with a zone. The letters that trigger the highest stakes are the Special Flood Hazard Areas (SFHA): zones A, AE, AH, AO, AR, A99, V, and VE. For federally backed mortgages, flood insurance is required when a property sits in one of these.",
          "Zone AE is the most common high-risk zone in Buncombe County — high flood risk with a base flood elevation. Zones AH and AO are shallow-flooding variants. Zone V is the coastal counterpart, which matters less here but means the same in insurance terms.",
          "Zone X means moderate-to-low flood risk, and insurance is not federally required. Zone X (shaded) is listed separately at 0.2% annual chance — moderate, not zero. Zone D means undetermined: a gap in the data, which is worth knowing before you buy.",
        ],
      },
      {
        heading: "What the panel shows",
        body: [
          "The flood panel returns the zone from the current effective flood layers — FEMA NFHL first, Buncombe County’s DFIRM/FRIS layers as the canonical fallback — then cross-references NC’s Floodplain Mapping data, which is often more current.",
          "It also checks for LOMA/LOMR cases: the formal corrections property owners file when a designation is wrong. A LOMA can matter more than the letter on the map.",
          "If a lookup comes back without a designation, the panel treats the area as moderate-to-low risk (Zone X) and says to verify with the official map — it won’t invent a flood zone.",
        ],
        bullets: [
          "Every panel cites its source and last-updated date",
          "FEMA and county services unreachable? The panel says so instead of guessing",
          "Flood risk here is informational — an official flood determination comes from FEMA",
        ],
      },
    ],
    sources: [
      { label: "FEMA National Flood Hazard Layer", url: "https://www.fema.gov/flood-maps/national-flood-hazard-layer", lastUpdated: "Current effective FIRMs" },
      { label: "NC Flood Risk Information System (FRIS)", url: "https://fris.nc.gov", lastUpdated: "State-maintained" },
      { label: "Buncombe County GIS", url: "https://gis.buncombecounty.org", lastUpdated: "Effective DFIRM/FRIS" },
    ],
  },
  {
    slug: "helene-recovery-context-and-how-to-read-it",
    title: "Helene recovery context — and how to read it",
    category: "recovery",
    date: "2026-08-21",
    excerpt:
      "What the county’s damage records can and can’t tell you about a property after Hurricane Helene — with no invented numbers.",
    sections: [
      {
        heading: "What the tool checks",
        body: [
          "For a matched address, the recovery panel resolves the parcel via Buncombe County’s own address-to-parcel records, then checks it against the county-published Helene damage parcels dataset. If a record exists, the panel shows the county’s damage type. It also notes when post-Helene county aerial imagery is available for the area.",
          "The county’s records are matched by address only. A street-centerline geocode point isn’t reliably inside a parcel polygon, so the tool deliberately avoids the nearest-parcel guess: checking a neighbor’s property would be worse than saying no parcel match.",
        ],
      },
      {
        heading: "What it won’t do",
        body: [
          "Buncombe County does not publish a queryable public API of per-address building permits, so permit activity is never reported or invented — an honest limit, stated plainly.",
          "And a missing row in the damage dataset is not a guarantee that nothing happened. The dataset reflects records reported to the county, and the panel says exactly that.",
        ],
      },
      {
        heading: "The recovery picture",
        body: [
          "Recovery funding flows through federal channels like CDBG-DR and through North Carolina’s Department of Public Safety response and recovery programs that affect Buncombe County. The tool links to those official programs rather than tracking dollar figures it can’t source.",
          "Helene touched real property loss and real loss of life. The panel stays factual and neutral — this is context for a decision, not a narrative.",
        ],
      },
    ],
    sources: [
      { label: "Buncombe Co. open data — Helene damage parcels", url: "https://data.buncombenc.gov/", lastUpdated: "County-maintained" },
      { label: "Buncombe County GIS (Accela address records)", url: "https://gis.buncombecounty.org", lastUpdated: "County-maintained" },
      { label: "NC Department of Public Safety", url: "https://www.ncdps.gov", lastUpdated: "Ongoing" },
    ],
  },
  {
    slug: "buncombe-county-2026-property-tax-bill",
    title:
      "Buncombe property taxes: your 2026 bill uses 2021 values, appeals close Dec 31, interest starts Jan 6",
    category: "tax",
    date: "2026-10-30",
    excerpt:
      "Buncombe County’s 2026 bills use 2021 values, not the reappraisal on hold until 2027. Here are the rates, the dates, the appeal deadline, and where to get help.",
    disclaimer:
      "Disclaimer: this explainer is informational, not tax advice, and not a substitute for an official bill, assessment, or professional advice. Rates and deadlines can change — verify with the Buncombe County Tax Department and the cited official sources before making decisions about a property.",
    sections: [
      {
        heading: "The short version",
        body: [
          "Buncombe County’s 2026 property tax bills are calculated on the county’s 2021 assessed values. The county rate is 61.54 cents per $100 of assessed value.",
          "A new state law — Session Law 2026-8 — put the 2026 reappraisal on hold until January 1, 2027. Reappraised values take effect in 2027, so the value that decides this year’s bill is the 2021 value on the record — not the reappraised value you received in the mail earlier this year.",
        ],
      },
      {
        heading: "If you already appealed, your appeal is still on file",
        body: [
          "Appeals already filed on 2026 reappraisal values are not canceled. They are on hold, county staff continues to review pending appeals, and the outcome will apply once reappraised values take effect in 2027. The county says owners will receive a notice in the mail in early 2027. A pending appeal does not change the 2026 bill.",
          "The deadline to appeal the value used on the current bill is December 31, 2026, per the county’s August 20, 2026 release.",
        ],
      },
      {
        heading: "A lower reappraised value doesn’t guarantee a lower bill",
        body: [
          "A bill can rise even when the reappraised value is lower than the 2021 value it replaces. The county’s Tax Department says whether it does depends on the rates each jurisdiction sets.",
          "Buncombe County’s 61.54-cent rate is only the county’s share. City, school, fire district, and downtown district rates are set separately and apply where they apply.",
        ],
      },
      {
        heading: "The rates, and where they come from",
        body: [
          "The county rate is 61.54 cents per $100 of assessed value, applied to 2021 values, per the Buncombe County Tax Department.",
          "Other towns in Buncombe County set their own rates. Those rates are not listed here and are not included in the figures above. Confirm the rate and the bill that apply to a specific property with the Buncombe County Tax Department.",
          "Local news reported these additional rates in July 2026 — as reported July 2026; may have changed; confirm with your jurisdiction.",
        ],
        bullets: [
          "Unified fire district: 17.38 cents",
          "Asheville City Schools supplement: 11.75 cents",
          "City of Asheville: 50.78 cents",
          "Downtown district: 8.77 cents",
        ],
      },
      {
        heading: "The dates that matter",
        body: [
          "The 2026 bill was due September 1. Payments received or postmarked by January 5, 2027 avoid interest; interest accrues from January 6, 2027.",
          "The deadline to appeal the values used for the current bill is December 31, 2026, per the county’s August 20, 2026 release.",
        ],
        bullets: [
          "September 1, 2026 — 2026 bills were due.",
          "December 31, 2026 — deadline to appeal the values used for the current bill.",
          "January 1, 2027 — the reappraisal moratorium ends under Session Law 2026-8; reappraised values take effect in 2027.",
          "January 5, 2027 — payments received or postmarked by this date avoid interest.",
          "January 6, 2027 — interest begins to accrue; bills become delinquent and collection actions may begin.",
        ],
      },
      {
        heading: "Find and pay your bill",
        body: [
          "Buncombe County’s tax portal is tax.buncombenc.gov. Owners can find and pay their bill there.",
          "The county’s Tax Collections team is also running community tax help desks at library branches through November. Staff can help with paying online, payment arrangements, important deadlines, and reading a bill, and can point owners toward valuation, reappraisal, and tax relief questions. The county’s announcement lists the full schedule and addresses; confirm with the county before attending. The November stops are:",
        ],
        bullets: [
          "East Asheville Library — Nov. 3–5, 10 a.m.–noon, 3 Avon Rd.",
          "Enka-Candler Library — Nov. 10 and 12, 10 a.m.–noon, 1404 Sand Hill Rd.",
          "Skyland/South Buncombe Library — Nov. 17–19, 10 a.m.–noon, 260 Overlook Rd.",
        ],
      },
      {
        heading: "What this post won’t tell you",
        body: [
          "It won’t predict 2027 values or 2027 rates. The reappraisal takes effect in 2027, and those figures are not part of this post.",
          "It won’t list every rate. Towns set their own, and rates reported in July 2026 may have since changed.",
          "It won’t calculate an individual bill or estimate what anyone owes.",
          "This is informational, not tax advice. Confirm anything that affects a bill with the Buncombe County Tax Department and the official sources cited below.",
        ],
      },
    ],
    sources: [
      {
        label: "Buncombe County Tax Department",
        url: "https://www.buncombenc.gov/581/Tax-Department",
        lastUpdated: "As of October 2026",
      },
      {
        label:
          "Buncombe County newsflash — What new state laws mean for your property tax values",
        url: "https://www.buncombenc.gov/m/newsflash/Home/Detail/1102",
        lastUpdated: "Posted August 14, 2026",
      },
      {
        label:
          "Buncombe County newsflash — 2026 tax bills in the mail (August 20, 2026)",
        url: "https://www.buncombenc.gov/m/newsflash/Home/Detail/1107",
        lastUpdated: "Posted August 20, 2026",
      },
      {
        label:
          "Buncombe County newsflash — Tax Collections offers community help desk at your local library",
        url: "https://www.buncombenc.gov/m/newsflash/Home/Detail/1179",
        lastUpdated: "Posted October 7, 2026",
      },
      {
        label: "Buncombe County — MyValueBC 2026 reappraisal",
        url: "https://www.buncombenc.gov/588/MyValueBC-2026-Reappraisal",
        lastUpdated: "As of October 2026",
      },
      {
        label: "Buncombe County tax portal",
        url: "https://tax.buncombenc.gov",
        lastUpdated: "As of October 2026",
      },
      {
        label:
          "Asheville.com — Buncombe County sets 61.54-cent tax rate using 2021 property values",
        url: "https://www.asheville.com/news/2026/07/buncombe-county-sets-61-54-cent-tax-rate-using-2021-property-values/",
        lastUpdated:
          "As reported July 2026; may have changed; confirm with your jurisdiction",
      },
      {
        label:
          "Mountain Xpress — Asheville City Council amends tax rate in response to new state laws",
        url: "https://mountainx.com/news/local-government/asheville-city-council-amends-tax-rate-in-response-to-new-state-laws/",
        lastUpdated:
          "As reported July 2026; may have changed; confirm with your jurisdiction",
      },
    ],
  },
  {
    slug: "how-to-check-a-property-before-you-make-an-offer",
    title:
      "The five-minute check before you make an offer on a Buncombe County house",
    category: "market",
    date: "2026-11-18",
    excerpt:
      "Flood zone, rental jurisdiction, county damage records, school assignment, and assessed value — all public, all free, and all checkable before you write an offer.",
    sections: [
      {
        heading: "Why this matters more here than in most places",
        body: [
          "In a flat metro, a buyer can often reason about a property from the street and the listing. Buncombe County does not work that way. A parcel can sit outside a mapped flood zone while the bottom of its driveway is inside one, a house can be in unincorporated county territory while its mailing address says Asheville, and two houses on the same block can be assigned to different school districts.",
          "None of that is hidden. It is published by the county, the state, and FEMA. It is just spread across four different systems that were not designed to be read together.",
        ],
      },
      {
        heading: "1. The flood zone",
        body: [
          "Pull the FEMA zone for the specific address, then cross-check it against the county's effective DFIRM and NC FRIS layers. When they agree, that is a strong signal. When they disagree, the county layers are often more current for this area.",
          "If the parcel is in a Special Flood Hazard Area, get an insurance quote before you make an offer. Not after the offer is accepted — before. The premium is part of the monthly cost of the house, and it can change what you can afford.",
        ],
      },
      {
        heading: "2. The rental jurisdiction",
        body: [
          "If you are buying with any intention of renting, resolve the jurisdiction first: Asheville city limits, unincorporated county, or one of the incorporated towns. Inside the city, whole-home short-term rentals are generally prohibited outside resort districts. In the county the rules are materially different. In Black Mountain, Weaverville, Woodfin, and Montreat they are set by each town.",
          "The mailing address is not reliable for this. A property with an Asheville mailing address can sit in unincorporated county territory, and the rules that apply are the county's.",
        ],
      },
      {
        heading: "3. The county damage records",
        body: [
          "Buncombe County publishes per-parcel records of reported damage after Hurricane Helene. Checking whether the parcel appears in that dataset is the fastest way to learn whether the county has a documented event at the address.",
          "A missing record is not proof the property was undamaged — the dataset reflects what was reported. But a record that exists is a specific, documented fact worth asking the seller about directly.",
        ],
      },
      {
        heading: "4. The school assignment",
        body: [
          "Confirm the assignment for the specific address rather than for the neighborhood. The boundary between Asheville City Schools and Buncombe County Schools runs through several neighborhoods street by street, and it does not follow any obvious geographic feature.",
          "The district is the authority for enrollment, and attendance zones change. The boundary data is a starting point, not a guarantee.",
        ],
      },
      {
        heading: "5. The assessed value",
        body: [
          "Buncombe County's tax portal shows the assessed value the county uses for the current tax bill. Note the distinction: the 2026 bills are calculated on 2021 values because the reappraisal was postponed to 2027, so the assessed value on the record is not a current market value.",
          "It is still useful. A large gap between the assessed value and the asking price is worth understanding, and the county's own record is the authoritative number for the tax side of the carrying cost.",
        ],
      },
      {
        heading: "What none of this replaces",
        body: [
          "An inspection, an appraisal, and a conversation with a licensed professional. Public records tell you what the government knows about a parcel. They do not tell you the condition of the roof, the state of the wiring, or whether the basement took water in a storm that predates the dataset.",
          "The value of the five-minute check is that it tells you which questions to ask — and occasionally tells you to walk away before you spend money on an inspection.",
        ],
      },
    ],
    sources: [
      {
        label: "FEMA National Flood Hazard Layer",
        url: "https://www.fema.gov/flood-maps/national-flood-hazard-layer",
        lastUpdated: "Current effective FIRMs",
      },
      {
        label: "Buncombe County GIS",
        url: "https://gis.buncombecounty.org",
        lastUpdated: "County-maintained",
      },
      {
        label: "Buncombe County Tax Department",
        url: "https://www.buncombenc.gov/581/Tax-Department",
        lastUpdated: "As of December 2026",
      },
      {
        label: "Buncombe County open data — Helene damage parcels",
        url: "https://data.buncombenc.gov/",
        lastUpdated: "County-maintained",
      },
    ],
  },
  {
    slug: "insurance-after-helene-what-changed",
    title: "What changed in home insurance after Helene",
    category: "recovery",
    date: "2026-11-04",
    excerpt:
      "Insurers are underwriting flood exposure and prior claims history more carefully than they were before September 2024. What that means for a buyer.",
    sections: [
      {
        heading: "The short version",
        body: [
          "Hurricane Helene caused severe flooding across western North Carolina in September 2024. Since then, carriers writing in the region have become more attentive to flood exposure and to a property's prior claims history, and in some areas more selective about new policies.",
          "For a buyer, that changes insurability from a formality into a due-diligence item. It is now worth confirming that a property can be insured, at a price you can carry, before you remove contingencies.",
        ],
      },
      {
        heading: "Flood is a separate policy, and that has not changed",
        body: [
          "A standard homeowners policy excludes flood. In a FEMA Special Flood Hazard Area, a federally backed mortgage requires a separate flood policy. Outside an SFHA, flood coverage is optional — and increasingly worth pricing anyway.",
          "What changed is the attention paid to it. A property near a drainage, at the base of a slope, or with a basement is more likely to draw underwriting questions than it would have a few years ago.",
        ],
      },
      {
        heading: "Prior claims follow the property",
        body: [
          "Claims history attaches to the property, not only to the owner. A house that has had a significant flood claim may be harder or more expensive to insure regardless of who buys it next.",
          "Ask the seller about prior claims, and ask an agent to check before you commit. This is one of the few due-diligence items that can change a purchase decision outright.",
        ],
      },
      {
        heading: "What to do about it",
        body: [
          "Get quotes on the specific address with the actual roof age and systems history, not on the ZIP code with default assumptions. Use an independent agent who writes in western North Carolina and can place with multiple carriers.",
          "Raise unusual features up front — a slate roof, a wood heating system, a steep private drive. Finding an underwriting problem before the offer is a much better outcome than finding it during closing.",
        ],
      },
    ],
    sources: [
      {
        label: "North Carolina Department of Insurance",
        url: "https://www.ncdoi.gov",
        lastUpdated: "Current",
      },
      {
        label: "FEMA National Flood Hazard Layer",
        url: "https://www.fema.gov/flood-maps/national-flood-hazard-layer",
        lastUpdated: "Current effective FIRMs",
      },
      {
        label: "NC Department of Public Safety",
        url: "https://www.ncdps.gov",
        lastUpdated: "Ongoing",
      },
    ],
  },
  {
    slug: "why-your-mailing-address-doesnt-tell-you-the-rules",
    title: "Your mailing address says Asheville. The rules might not.",
    category: "str",
    date: "2026-10-22",
    excerpt:
      "An Asheville mailing address is not the same as Asheville city limits. For rental rules, zoning, and taxes, the difference decides everything.",
    sections: [
      {
        heading: "Two different things wearing the same name",
        body: [
          "A large amount of Buncombe County property carries an Asheville mailing address while sitting outside Asheville city limits. The postal service assigns addresses by delivery route, not by municipal boundary, and the two do not line up.",
          "This matters because the rules that govern a property — zoning, short-term rental eligibility, who provides services, and which tax rates stack — are set by the jurisdiction the property is actually in, not by the city name in its address.",
        ],
      },
      {
        heading: "Where it bites hardest",
        body: [
          "Short-term rentals are the clearest example. Inside Asheville city limits, the 2018 ordinance generally prohibits whole-home short-term rentals outside designated resort districts. In unincorporated Buncombe County the rules are materially different and generally more permissive.",
          "A buyer who assumes an Asheville mailing address means Asheville rules can end up with a property they cannot rent the way they planned — or one they avoided unnecessarily because they assumed rules that did not apply.",
        ],
      },
      {
        heading: "Zoning and taxes follow the same logic",
        body: [
          "Zoning is set by the jurisdiction, so the same assumption error affects what can be built, added, or subdivided. Taxes stack differently too: the county rate applies countywide, but city rates and special district rates apply only where they apply.",
          "School assignment follows a third boundary entirely, drawn by the two school systems rather than by any municipal line.",
        ],
      },
      {
        heading: "How to check",
        body: [
          "The only reliable answer is to check the property's actual point against the jurisdiction boundary. The lookup does this from county GIS for a specific address, resolves whether the point is inside Asheville city limits, in unincorporated county territory, or inside one of the incorporated towns, and applies the matching rule set.",
          "It takes a few seconds and it is the difference between a plan that works and a plan that does not.",
        ],
      },
    ],
    sources: [
      {
        label: "Buncombe County GIS (jurisdiction boundaries)",
        url: "https://gis.buncombecounty.org",
        lastUpdated: "Current zoning overlay",
      },
      {
        label: "City of Asheville — Short-term rentals",
        url: "https://www.ashevillenc.gov",
        lastUpdated: "City-maintained",
      },
      {
        label: "Buncombe County Tax Department",
        url: "https://www.buncombenc.gov/581/Tax-Department",
        lastUpdated: "As of December 2026",
      },
    ],
  },
];

/** All posts, newest first. */
export const POSTS_BY_DATE = [...BLOG_POSTS].sort(
  (a, b) => (a.date < b.date ? 1 : -1)
);

export function getPost(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((p) => p.slug === slug);
}