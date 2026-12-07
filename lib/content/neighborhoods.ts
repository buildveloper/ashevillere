/**
 * Neighborhood content — the editorial backbone of the site.
 *
 * Everything here is written to be true and checkable. Two rules govern the
 * whole file:
 *
 * 1. No invented numbers. There is no fabricated median price, no made-up
 *    "average days on market", no invented school rating. Price context is
 *    descriptive and qualitative, always paired with the note that it is not
 *    an appraisal. Buyers can get real numbers from the county's own records.
 *
 * 2. No invented geography. `center` is a map center point, not a boundary.
 *    Buncombe County has no canonical, legally-defined "neighborhood"
 *    polygons for most of these areas — drawing one would be fabrication.
 *
 * Flood and STR notes are written to match the behavior of lib/flood.ts and
 * lib/str.ts: they describe what the rules ARE and point the reader at the
 * lookup for their specific address, rather than asserting a verdict for an
 * area the tool has not checked.
 */

export type NeighborhoodRegion =
  | "city"
  | "north"
  | "south"
  | "east"
  | "west"
  | "valley";

export interface NeighborhoodFaq {
  q: string;
  a: string;
}

export interface Neighborhood {
  slug: string;
  name: string;
  region: NeighborhoodRegion;
  /** Short label shown on cards, e.g. "West Asheville". */
  shortName: string;
  /** [lng, lat] map center. A center point only — never a boundary. */
  center: [number, number];
  zoom: number;
  zipCodes: string[];
  /** One-sentence positioning line used in listings. */
  summary: string;
  /** 2–3 paragraph overview, hand-written. */
  character: string[];
  lifestyle: string[];
  homeTypes: string[];
  priceContext: {
    band: string;
    drivers: string[];
  };
  floodNote: string;
  strNote: string;
  amenities: string[];
  schoolsNote: string;
  walkability: string;
  transitNote?: string;
  relatedSlugs: string[];
  faqs: NeighborhoodFaq[];
}

export const REGION_LABELS: Record<NeighborhoodRegion, string> = {
  city: "Central Asheville",
  north: "North Buncombe",
  south: "South Buncombe",
  east: "East Buncombe",
  west: "West Buncombe",
  valley: "Swannanoa Valley",
};

export const NEIGHBORHOODS: Neighborhood[] = [
  {
    slug: "downtown-asheville",
    name: "Downtown Asheville",
    shortName: "Downtown",
    region: "city",
    center: [-82.5516, 35.5951],
    zoom: 14,
    zipCodes: ["28801"],
    summary:
      "The commercial core — dense, walkable, and almost entirely built from the 1890s through the 1920s.",
    character: [
      "Downtown Asheville is the tightest, most walkable part of the county. Pack Square sits at the middle of a street grid that runs from the Art Deco and Beaux-Arts commercial blocks on Biltmore Avenue up through the Grove Arcade and into the warehouse edge of the River Arts District.",
      "Living here means choosing density over yard. Most residential inventory is condominiums and loft conversions in buildings that were offices, hotels, or warehouses a century ago. It is the one part of Buncombe County where you can genuinely own a home without owning a car.",
      "The trade-off is predictable: limited parking, higher HOA dues in converted buildings, and a short-term rental market that is heavily regulated — one of the most regulated in the state.",
    ],
    lifestyle: [
      "Restaurants, galleries, and music venues within walking distance",
      "Farmers markets and the Friday-night street closures",
      "Professional offices, courthouse, and city government nearby",
    ],
    homeTypes: [
      "Condominiums in converted commercial buildings",
      "Loft apartments in the 1920s warehouse stock",
      "A small number of single-family houses on the periphery",
    ],
    priceContext: {
      band: "The county's highest per-square-foot pricing, concentrated in condominiums",
      drivers: [
        "Walkability and limited supply",
        "HOA dues that vary widely by building age and amenities",
        "Building condition — 1920s masonry needs different maintenance than 2005 construction",
      ],
    },
    floodNote:
      "Downtown sits above the French Broad and Swannanoa confluence, but low blocks near the river corridor and the Amboy Road edge do appear in mapped flood zones. The pattern is block-by-block, not area-wide — a specific address is the only meaningful check. The lookup reads the FEMA zone and the county's effective DFIRM layers for the parcel you enter.",
    strNote:
      "Downtown is inside Asheville city limits, so the 2018 ordinance governs. Whole-home short-term rentals are generally prohibited outside designated resort districts, while owner-occupied homestays may be permitted in some residential zones with a city permit. Some downtown buildings also carry covenants that restrict rentals independently of zoning.",
    amenities: [
      "Pack Square Park and the adjacent cultural district",
      "Grove Arcade and the Asheville City Market",
      "Buncombe County Public Library, Pack Memorial",
    ],
    schoolsNote:
      "Downtown addresses generally fall within Asheville City Schools attendance zones. Zones are drawn by street block and change periodically — the lookup returns the current mapped assignment, and the district is the authority for enrollment.",
    walkability:
      "The most walkable area in the county. Most errands are doable on foot, and sidewalks are continuous through the core grid.",
    transitNote:
      "Asheville Rides Transit (ART) routes converge downtown, which makes it the one place in the county where bus service is genuinely practical for daily use.",
    relatedSlugs: ["south-slope", "river-arts-district", "montford"],
    faqs: [
      {
        q: "Can I buy a house with a yard downtown?",
        a: "Rarely. Downtown inventory is overwhelmingly condominiums and loft conversions. The closest single-family stock sits at the edges — Montford to the north, South Slope to the south — and those are separate neighborhoods with their own character and price levels.",
      },
      {
        q: "Is downtown in a flood zone?",
        a: "Not uniformly. The higher blocks sit well above the river, but parcels near the French Broad corridor and along Amboy Road can fall inside mapped Special Flood Hazard Areas. Check the specific address with the lookup rather than assuming an area-wide answer.",
      },
      {
        q: "Do downtown condos allow short-term rentals?",
        a: "Usually not without meeting the city's rules. Downtown is inside Asheville city limits, where the 2018 ordinance restricts whole-home short-term rentals outside resort districts. Individual buildings may also prohibit rentals in their covenants, which the city's zoning rules cannot override.",
      },
    ],
  },
  {
    slug: "west-asheville",
    name: "West Asheville",
    shortName: "West Asheville",
    region: "west",
    center: [-82.5955, 35.5766],
    zoom: 14,
    zipCodes: ["28806"],
    summary:
      "A former streetcar suburb turned the county's most active walkable neighborhood, with the housing stock to match its history.",
    character: [
      "West Asheville was built as a streetcar suburb in the 1910s and 1920s, and the bones of that period are still what defines it: small lots, shallow setbacks, porches, and a commercial spine along Haywood Road that has filled back in over the last two decades.",
      "It is the neighborhood people move to when they want walkability without downtown's condominium format. The housing stock is mostly bungalows, foursquares, and mid-century ranches, with newer infill townhomes appearing on the larger lots.",
      "The trade-off is competitive. Demand has been strong for a long time, and the affordable end of the market moves fast. Buyers who want a specific street should expect to be patient.",
    ],
    lifestyle: [
      "Haywood Road's restaurants, breweries, and independent retail",
      "Carrier Park and the French Broad River greenway access",
      "A strong block-level community identity — the West Asheville Neighborhood Association is active",
    ],
    homeTypes: [
      "1920s bungalows and foursquare houses",
      "Mid-century ranches on the deeper lots",
      "Newer infill townhomes and small multi-family buildings",
    ],
    priceContext: {
      band: "Broad range, with renovated bungalows at the upper end and smaller older homes at the entry point",
      drivers: [
        "Walking distance to Haywood Road",
        "Renovation status — original systems matter more than square footage here",
        "Lot size and whether the parcel can support an accessory unit",
      ],
    },
    floodNote:
      "The French Broad River forms the northern and western edge of West Asheville, and the floodplain follows it. Low-lying parcels near the river, along the greenway, and in the older bottomland streets can carry Special Flood Hazard designations. The upland interior of the neighborhood generally does not. Because the line follows the terrain closely, adjacent parcels can differ — check the address.",
    strNote:
      "West Asheville is inside Asheville city limits. The 2018 ordinance restricts whole-home short-term rentals outside resort districts; West Asheville has no resort districts, so whole-home STRs are generally prohibited here. Owner-occupied homestays may be permitted in residential zones with a city permit.",
    amenities: [
      "Haywood Road commercial district",
      "Carrier Park and the French Broad River greenway",
      "West Asheville Library",
    ],
    schoolsNote:
      "West Asheville addresses fall within Asheville City Schools zones for most streets, with some edge streets in Buncombe County Schools. The dividing line is not intuitive — the lookup returns the mapped assignment for a specific address.",
    walkability:
      "Very walkable along and near Haywood Road, and progressively less so as you move west toward the county line. Sidewalks are continuous through the historic core but fragment on the edges.",
    transitNote:
      "ART bus routes run Haywood Road into downtown, which makes a car-free commute feasible for some households.",
    relatedSlugs: ["river-arts-district", "downtown-asheville", "biltmore-park"],
    faqs: [
      {
        q: "Why is West Asheville more expensive than nearby areas?",
        a: "Because it delivers something the county has very little of: a walkable commercial street surrounded by single-family houses. That combination is scarce, and scarcity is what drives the premium rather than any single amenity.",
      },
      {
        q: "Is the whole neighborhood in a flood zone?",
        a: "No. The floodplain follows the French Broad along the northern and western edge. Interior upland streets are typically outside Special Flood Hazard Areas, while bottomland parcels near the river and greenway may be inside them. Check the specific address.",
      },
      {
        q: "Can I add an accessory dwelling unit?",
        a: "Sometimes. Asheville's development rules allow accessory units in many residential districts, but lot size, setback, and existing structure coverage all constrain what is possible on a given parcel. Confirm with the city's planning department before you rely on it in an offer.",
      },
    ],
  },
  {
    slug: "montford",
    name: "Montford",
    shortName: "Montford",
    region: "city",
    center: [-82.5616, 35.6089],
    zoom: 15,
    zipCodes: ["28801", "28804"],
    summary:
      "Asheville's oldest intact residential district — a National Register historic neighborhood of Victorian and Arts-and-Crafts houses.",
    character: [
      "Montford is the best-preserved nineteenth-century neighborhood in the county, and it is listed as a National Register historic district. The housing stock is large Victorian and Arts-and-Crafts houses on tree-canopied streets, many of them converted to professional offices along Montford Avenue.",
      "Living here is a deliberate trade: you get the largest, most architecturally significant houses within walking distance of downtown, and in exchange you take on the maintenance obligations that come with 1890s construction and historic-district review.",
      "The neighborhood is quiet and residential in a way that downtown is not, but the walk into the city core is genuinely short — fifteen to twenty minutes on foot.",
    ],
    lifestyle: [
      "Historic architecture and mature streetscape",
      "Walking distance to downtown and the River Arts District",
      "Montford Park and the community association's long-standing social calendar",
    ],
    homeTypes: [
      "Victorian and Queen Anne houses from the 1890s",
      "Arts-and-Crafts foursquares from the 1910s",
      "A smaller number of mid-century infill houses",
    ],
    priceContext: {
      band: "Premium, driven by size, period detail, and historic designation",
      drivers: [
        "Square footage — these are the largest houses on the market near downtown",
        "Restoration quality and whether systems have been updated",
        "Historic-district review obligations that affect renovation scope",
      ],
    },
    floodNote:
      "Montford sits on rising ground above the French Broad, and most of the district is outside mapped Special Flood Hazard Areas. The low streets at the neighborhood's southern edge near the river corridor are the exception. The terrain changes quickly, so a parcel-level check is more useful than a neighborhood-level assumption.",
    strNote:
      "Montford is inside Asheville city limits and has no resort districts, so whole-home short-term rentals are generally prohibited under the 2018 ordinance. Owner-occupied homestays may be permitted with a city permit. Several properties have been converted to professional offices, which is a separate use category from residential rental.",
    amenities: [
      "Montford Park and the recreation fields",
      "Proximity to downtown's Pack Square district",
      "The Riverside Cemetery and its historic grounds",
    ],
    schoolsNote:
      "Montford addresses generally fall within Asheville City Schools attendance zones. Because the district boundaries follow street segments rather than whole neighborhoods, the lookup is the reliable way to confirm a specific property.",
    walkability:
      "Very walkable to downtown, with continuous sidewalks along Montford Avenue and the connecting streets. The interior residential blocks are steep in places.",
    relatedSlugs: ["downtown-asheville", "north-asheville", "grove-park"],
    faqs: [
      {
        q: "What does historic-district designation actually change?",
        a: "It adds a design review step for exterior changes — alterations, additions, and demolitions — through the city's historic resources process. It does not prevent renovation, but it does mean the scope and materials of a project have to be approved before work starts.",
      },
      {
        q: "Are Montford houses hard to insure?",
        a: "Older houses can be, and it is usually about specific systems rather than age alone: knob-and-tube wiring, original plumbing, slate or cedar roofs, and unreinforced masonry all affect underwriting. An inspection that documents what has been updated is worth having before you request quotes.",
      },
      {
        q: "Is Montford walkable to downtown?",
        a: "Yes. The walk from most of Montford into the Pack Square area is roughly fifteen to twenty minutes, and the route is continuous sidewalk. It is one of the few single-family neighborhoods in the county where that is true.",
      },
    ],
  },
  {
    slug: "north-asheville",
    name: "North Asheville",
    shortName: "North Asheville",
    region: "north",
    center: [-82.5486, 35.6197],
    zoom: 13,
    zipCodes: ["28804"],
    summary:
      "Established residential streets north of downtown, ranging from 1920s cottages to larger houses on the ridge lines.",
    character: [
      "North Asheville is a broad, established residential area that runs from the edge of downtown up toward Beaverdam and the Elk Mountain ridge. It is not one neighborhood so much as a set of them, and the character changes street by street.",
      "The closer-in blocks near Charlotte Street and Kimberly Avenue have 1920s and 1930s cottages and Tudor-influenced houses on small lots. Further out, lots get larger and the housing shifts toward mid-century ranches and newer construction on wooded parcels.",
      "It is a car-oriented part of the city in the practical sense, but the closer-in streets have sidewalks and a short drive or a long walk into downtown.",
    ],
    lifestyle: [
      "Mature tree canopy and quiet residential streets",
      "Proximity to Beaver Lake and the North Asheville commercial nodes",
      "Easy access to the Blue Ridge Parkway via Elk Mountain Scenic Highway",
    ],
    homeTypes: [
      "1920s–1940s cottages and Tudor Revival houses near downtown",
      "Mid-century ranches on larger lots further north",
      "Newer custom construction on ridge and infill parcels",
    ],
    priceContext: {
      band: "Upper-middle to high, with the widest spread of any close-in area",
      drivers: [
        "Proximity to downtown versus lot size further out",
        "View and ridge position on the western edge",
        "Condition — the 1920s stock varies enormously from updated to untouched",
      ],
    },
    floodNote:
      "Most of North Asheville sits on higher ground well outside mapped flood zones, and Beaver Lake's impoundment is not a Special Flood Hazard Area in the usual riverine sense. The exceptions are the low streets near the French Broad at the neighborhood's southern and western edges. Check the address rather than assuming.",
    strNote:
      "North Asheville is inside Asheville city limits. There are no resort districts here, so whole-home short-term rentals are generally prohibited under the 2018 ordinance. Owner-occupied homestays may be permitted in residential zones with a city permit, subject to the city's rules.",
    amenities: [
      "Beaver Lake and its walking path",
      "North Asheville Library",
      "Elk Mountain Scenic Highway access to the Blue Ridge Parkway",
    ],
    schoolsNote:
      "North Asheville is split between Asheville City Schools and Buncombe County Schools depending on the street. The line runs through the middle of the area, so two houses a few blocks apart can be assigned to different districts. Use the lookup for a specific address.",
    walkability:
      "Mixed. The closer-in streets near Charlotte Street are walkable with sidewalks; the northern streets are hilly and largely without them.",
    transitNote:
      "ART routes serve the Charlotte Street corridor, with coverage thinning as you move north.",
    relatedSlugs: ["grove-park", "montford", "weaverville"],
    faqs: [
      {
        q: "Which school district is North Asheville in?",
        a: "It depends on the street. The area straddles the boundary between Asheville City Schools and Buncombe County Schools, and the dividing line does not follow an obvious geographic feature. The lookup returns the mapped assignment for a specific address.",
      },
      {
        q: "Is North Asheville a good area for a first home?",
        a: "It depends which part. The closer-in cottage stock is smaller and often more attainable than the larger ridge properties, but condition varies widely in the 1920s housing. That makes the inspection more important than the neighborhood label.",
      },
      {
        q: "Does North Asheville flood?",
        a: "Most of it does not — the area sits on higher ground well above the river corridors. The low streets near the French Broad at the southern and western edges are the exception, and those parcels can carry flood designations.",
      },
    ],
  },
  {
    slug: "grove-park",
    name: "Grove Park",
    shortName: "Grove Park",
    region: "north",
    center: [-82.5396, 35.6234],
    zoom: 15,
    zipCodes: ["28804"],
    summary:
      "The Grove Park Inn's surrounding streets — large early-twentieth-century houses on wooded lots.",
    character: [
      "Grove Park is defined by a single landmark: the Grove Park Inn, opened in 1913, sits at the top of the hill and the neighborhood radiates down from it. The housing stock is correspondingly grand — large houses built between roughly 1910 and 1940 on generous, wooded lots.",
      "It is the quietest of the close-in neighborhoods and the most expensive per square foot after downtown. Streets are narrow, curved, and follow the terrain rather than a grid, which is part of the appeal.",
      "Buyers here are usually trading walkability for space and privacy while staying inside the city. Downtown is a short drive rather than a walk.",
    ],
    lifestyle: [
      "Wooded lots and mature landscaping",
      "The Grove Park Inn's restaurants and spa as a neighborhood anchor",
      "Quiet, low-traffic streets with a strong sense of enclosure",
    ],
    homeTypes: [
      "Large 1910s–1930s houses in Tudor, Colonial Revival, and Arts-and-Crafts styles",
      "Mid-century houses on the downhill edges",
      "A limited number of newer custom builds on subdivided parcels",
    ],
    priceContext: {
      band: "The highest single-family pricing in the county",
      drivers: [
        "House size and lot size together",
        "Original architectural detail and its condition",
        "Elevation and privacy — the streets climb steeply and views vary by parcel",
      ],
    },
    floodNote:
      "Grove Park sits high above the river corridors and is essentially outside mapped Special Flood Hazard Areas. Steep slopes and drainage are the more relevant site concerns here than riverine flooding, and those are a question for a site visit and a survey rather than a flood map.",
    strNote:
      "Grove Park is inside Asheville city limits with no resort districts, so whole-home short-term rentals are generally prohibited under the 2018 ordinance. Owner-occupied homestays may be permitted with a city permit. Several properties carry deed restrictions or HOA covenants that add further limits.",
    amenities: [
      "The Grove Park Inn and its grounds",
      "Proximity to Beaver Lake and North Asheville retail",
      "Quick access to the Blue Ridge Parkway",
    ],
    schoolsNote:
      "Grove Park addresses generally fall within Asheville City Schools zones. Because the boundaries follow street segments and the streets here are irregular, confirm a specific address with the lookup rather than assuming from the neighborhood name.",
    walkability:
      "Low. The streets are narrow, steep, and largely without sidewalks. This is a car-dependent neighborhood by design.",
    relatedSlugs: ["north-asheville", "montford", "weaverville"],
    faqs: [
      {
        q: "Why are Grove Park houses so expensive?",
        a: "Three things compound: house size, lot size, and scarcity. These are large houses on wooded lots in a fully built-out neighborhood inside the city, so new supply essentially cannot be added. Scarcity on all three dimensions is what sets the price level.",
      },
      {
        q: "Are there HOA restrictions in Grove Park?",
        a: "Some streets have them and some do not, and the covenants vary by subdivision plat. This is one of the areas where reading the deed restrictions before making an offer is genuinely necessary rather than a formality.",
      },
      {
        q: "Is steep terrain a problem for insurance?",
        a: "It can affect both homeowners insurance and any required flood coverage, because slope and drainage change how water moves across a parcel. Insurers underwrite on the specific site, so quotes on two neighboring houses can differ.",
      },
    ],
  },
  {
    slug: "river-arts-district",
    name: "River Arts District",
    shortName: "RAD",
    region: "west",
    center: [-82.5666, 35.5828],
    zoom: 15,
    zipCodes: ["28801", "28806"],
    summary:
      "The former industrial riverfront — working studios, warehouses, and a fast-changing residential edge.",
    character: [
      "The River Arts District runs along the French Broad just west of downtown, in what was the city's industrial corridor. The old warehouses and mills now hold working artist studios, galleries, and restaurants, and the greenway runs along the water through the middle of it.",
      "Residential inventory is the smallest of any neighborhood on this list and the most recently built. What exists is largely new apartment and townhome construction on former industrial parcels, with a handful of live-work conversions.",
      "This is the part of the county changing fastest. Buyers should expect construction noise, evolving streetscape, and a neighborhood identity that is still being decided.",
    ],
    lifestyle: [
      "Working artist studios and open-studio weekends",
      "The French Broad River greenway",
      "Restaurants and breweries in converted industrial buildings",
    ],
    homeTypes: [
      "New apartment and townhome construction",
      "Live-work conversions in former industrial buildings",
      "A small number of older houses on the neighborhood's edges",
    ],
    priceContext: {
      band: "Wide, concentrated in newer construction; little resale history to compare against",
      drivers: [
        "Newness of construction and building amenities",
        "River proximity and greenway access",
        "Future development on adjacent parcels — an unusual amount of the district is still in transition",
      ],
    },
    floodNote:
      "This is the most flood-exposed neighborhood in the county. The district occupies the French Broad's historic floodplain, and substantial parts of it carry Special Flood Hazard designations. Riverfront parcels and the low warehouse blocks are the most affected. Any address here should be checked individually, and flood insurance should be priced before an offer rather than after.",
    strNote:
      "The River Arts District is inside Asheville city limits. There are no resort districts in the district, so whole-home short-term rentals are generally prohibited under the 2018 ordinance. Newer buildings may also carry covenants restricting rentals, and those apply on top of the zoning rules.",
    amenities: [
      "French Broad River greenway and the paddle access points",
      "Artist studios and gallery open houses",
      "Restaurants and breweries along the riverfront",
    ],
    schoolsNote:
      "Residential addresses in the district generally fall within Asheville City Schools zones. The district's small residential footprint and recent construction mean the lookup is the fastest way to confirm a specific building.",
    walkability:
      "Improving but uneven. The greenway is excellent for walking and cycling; the street grid between studios is still industrial in character and not consistently pedestrian-friendly.",
    transitNote:
      "ART routes connect the district to downtown, and the greenway provides a car-free route for cyclists.",
    relatedSlugs: ["west-asheville", "downtown-asheville", "south-slope"],
    faqs: [
      {
        q: "Is the River Arts District in a flood zone?",
        a: "Substantially, yes. The district occupies the French Broad's historic floodplain, and large parts of it are mapped as Special Flood Hazard Areas. Riverfront parcels and the low warehouse blocks are the most exposed. Every address here should be checked individually, and flood insurance should be quoted before an offer.",
      },
      {
        q: "Can I live in the River Arts District?",
        a: "Yes, though the residential inventory is small and mostly new. Housing is primarily apartment and townhome construction on former industrial parcels, with some live-work conversions. It is not a neighborhood of single-family houses.",
      },
      {
        q: "Is it noisy?",
        a: "Often. The district is actively under construction and still has working industrial uses among the studios. Buyers considering a unit should visit at different times of day and look at what is planned for the adjacent parcels.",
      },
    ],
  },
  {
    slug: "south-slope",
    name: "South Slope",
    shortName: "South Slope",
    region: "south",
    center: [-82.5517, 35.5866],
    zoom: 15,
    zipCodes: ["28801"],
    summary:
      "The hillside immediately south of downtown — breweries, new apartments, and older houses on the side streets.",
    character: [
      "South Slope is the wedge of hillside between downtown and the hospital district. Over the last fifteen years it has become the county's densest concentration of breweries, and a substantial amount of new apartment construction has followed.",
      "The residential stock is genuinely mixed: new mid-rise apartments on the main corridors, and a surviving grid of small older houses and duplexes on the side streets. That mix is what makes the neighborhood interesting and also what makes it inconsistent block to block.",
      "It is the closest thing the county has to a neighborhood where you can walk to both downtown and a dozen taprooms, and the pricing reflects that.",
    ],
    lifestyle: [
      "Breweries and restaurants within walking distance",
      "Short walk to downtown and the Pack Square district",
      "Proximity to Mission Hospital for healthcare workers",
    ],
    homeTypes: [
      "New mid-rise apartment buildings",
      "1920s–1950s houses and duplexes on the side streets",
      "Small multi-family buildings and converted houses",
    ],
    priceContext: {
      band: "Upper-middle, with a sharp split between new construction and older houses",
      drivers: [
        "Newness of construction on the main corridors",
        "Side-street houses priced on renovation potential",
        "Walking distance to downtown and the brewery district",
      ],
    },
    floodNote:
      "South Slope sits on rising ground above the French Broad and is largely outside mapped Special Flood Hazard Areas. The low streets at the neighborhood's western edge near the river corridor are the exception. Terrain is the determining factor here, so check the specific parcel.",
    strNote:
      "South Slope is inside Asheville city limits and has no resort districts, so whole-home short-term rentals are generally prohibited under the 2018 ordinance. Owner-occupied homestays may be permitted with a city permit. Newer apartment buildings frequently prohibit rentals in their covenants as well.",
    amenities: [
      "The brewery district along Coxe and Buxton Avenue",
      "Walkability to downtown restaurants and venues",
      "Mission Hospital and the surrounding medical district",
    ],
    schoolsNote:
      "South Slope addresses generally fall within Asheville City Schools attendance zones. The neighborhood's small size and mixed housing types mean confirming a specific address is quick with the lookup.",
    walkability:
      "Very walkable to downtown and within the neighborhood. Sidewalks are continuous on the main corridors and patchier on the steep side streets.",
    relatedSlugs: ["downtown-asheville", "kenilworth", "river-arts-district"],
    faqs: [
      {
        q: "Is South Slope a good place to buy a house rather than a condo?",
        a: "It can be, if you want an older house within walking distance of downtown. The side streets still have 1920s through 1950s houses and duplexes, though condition varies widely and the stock is limited. New construction in the neighborhood is almost entirely apartments.",
      },
      {
        q: "Is the brewery district loud at night?",
        a: "On the main corridors, sometimes. The side streets set back from Coxe and Buxton are noticeably quieter. As with any mixed-use district, visiting at different times is more informative than any description.",
      },
      {
        q: "Does South Slope flood?",
        a: "Mostly not. The neighborhood sits above the French Broad on rising ground. The low streets at the western edge near the river corridor are the exception, and those can carry flood designations.",
      },
    ],
  },
  {
    slug: "biltmore-village",
    name: "Biltmore Village",
    shortName: "Biltmore Village",
    region: "south",
    center: [-82.5411, 35.5661],
    zoom: 15,
    zipCodes: ["28803"],
    summary:
      "The Biltmore Estate's planned village — Tudor-style commercial buildings with housing on the surrounding streets.",
    character: [
      "Biltmore Village was laid out in the 1890s as the estate's own village, and the Tudor Revival commercial core is still intact and still functioning as a retail district. It is one of the few genuinely planned historic environments in the county.",
      "Residential housing sits on the streets surrounding the commercial core, and it is a mix of older houses, newer townhomes, and apartment buildings. The neighborhood is small and bounded by the estate, the river, and the highway interchange.",
      "The location is the selling point: walking distance to the village core, a short drive to downtown, and direct access to the Biltmore Estate entrance.",
    ],
    lifestyle: [
      "The historic village commercial district",
      "Biltmore Estate access and the estate's grounds",
      "Close to the South Asheville retail corridor",
    ],
    homeTypes: [
      "Older houses on the surrounding streets",
      "Newer townhomes and small apartment buildings",
      "A limited number of historic properties near the village core",
    ],
    priceContext: {
      band: "Upper-middle, with new townhome construction at the higher end",
      drivers: [
        "Walking distance to the village core",
        "Newness of construction",
        "Proximity to the estate and the south Asheville corridor",
      ],
    },
    floodNote:
      "Biltmore Village has a real and documented flood history. The Swannanoa River runs along the village's northern edge, and low parcels near the river and the interchange carry Special Flood Hazard designations. The village core itself has flooded in major events. This is an area where checking the specific address and pricing flood insurance before an offer is not optional.",
    strNote:
      "Biltmore Village is inside Asheville city limits. There are no resort districts here, so whole-home short-term rentals are generally prohibited under the 2018 ordinance. Owner-occupied homestays may be permitted with a city permit, and some buildings carry covenants that restrict rentals further.",
    amenities: [
      "The historic village retail and restaurant district",
      "Biltmore Estate entrance and grounds",
      "Proximity to the South Asheville commercial corridor",
    ],
    schoolsNote:
      "Biltmore Village addresses generally fall within Asheville City Schools zones. The neighborhood is small and bounded, so the lookup resolves a specific address quickly.",
    walkability:
      "Walkable within the village core and the immediately surrounding streets. Beyond that, the highway interchange and the estate boundary cut off pedestrian routes.",
    relatedSlugs: ["kenilworth", "south-slope", "biltmore-park"],
    faqs: [
      {
        q: "Did Biltmore Village flood during Helene?",
        a: "The village sits along the Swannanoa River and has a long documented flood history, including major events. The county's post-Helene damage records are what the lookup checks for a specific parcel — it reports whether the county has a damage record on file and says plainly when it does not, rather than inferring.",
      },
      {
        q: "Is Biltmore Village walkable?",
        a: "Within the village core and the immediately surrounding residential streets, yes. The highway interchange and the estate boundary limit how far that extends, so most errands beyond the village require a car.",
      },
      {
        q: "Are there restrictions on renovating a house near the village?",
        a: "Some properties fall within historic review areas and some do not, and the boundaries are specific. Confirm with the city's historic resources office for the individual parcel before planning exterior work.",
      },
    ],
  },
  {
    slug: "kenilworth",
    name: "Kenilworth",
    shortName: "Kenilworth",
    region: "south",
    center: [-82.5358, 35.5747],
    zoom: 15,
    zipCodes: ["28803"],
    summary:
      "A quiet, established neighborhood between downtown and Biltmore, with large lots and mature trees.",
    character: [
      "Kenilworth sits on the ridge between downtown and Biltmore Village, and it is one of the quieter close-in neighborhoods in the city. The housing stock runs from 1910s and 1920s houses near the northern edge to mid-century ranches further south.",
      "Lots are generous by city standards, and the tree canopy is mature. The result is a neighborhood that feels further from downtown than it is — the drive is short, but the streets are slow and residential.",
      "It is a neighborhood people tend to stay in. Turnover is lower than in the more active areas to the west.",
    ],
    lifestyle: [
      "Quiet residential streets with mature trees",
      "Close to both downtown and Biltmore Village",
      "Kenilworth Park and the surrounding green space",
    ],
    homeTypes: [
      "1910s–1930s houses near the northern edge",
      "Mid-century ranches on the deeper lots",
      "A limited number of newer custom builds on subdivided parcels",
    ],
    priceContext: {
      band: "Upper-middle to high, driven by lot size and condition",
      drivers: [
        "Lot size — the deeper parcels command a premium here",
        "Condition of the older housing stock",
        "Proximity to both downtown and Biltmore Village",
      ],
    },
    floodNote:
      "Kenilworth sits on higher ground between the French Broad and Swannanoa drainages and is largely outside mapped Special Flood Hazard Areas. The low streets at the neighborhood's edges near the river corridors are the exception. Slope and drainage matter more here than riverine flooding.",
    strNote:
      "Kenilworth is inside Asheville city limits with no resort districts, so whole-home short-term rentals are generally prohibited under the 2018 ordinance. Owner-occupied homestays may be permitted with a city permit. Some streets have active neighborhood covenants that add further limits.",
    amenities: [
      "Kenilworth Park",
      "Proximity to Biltmore Village retail",
      "Short drive to downtown",
    ],
    schoolsNote:
      "Kenilworth addresses generally fall within Asheville City Schools attendance zones. Boundaries follow street segments, so a specific address check is the reliable answer.",
    walkability:
      "Moderate. The streets are pleasant to walk but there is no commercial district inside the neighborhood, so errands require a short drive.",
    relatedSlugs: ["biltmore-village", "south-slope", "biltmore-park"],
    faqs: [
      {
        q: "How is Kenilworth different from Biltmore Village?",
        a: "Biltmore Village is a compact historic commercial district with housing around its edges. Kenilworth is a purely residential neighborhood on the ridge behind it, with larger lots and no commercial core of its own. They are adjacent and often mentioned together, but they function very differently day to day.",
      },
      {
        q: "Are the lots in Kenilworth large enough to subdivide?",
        a: "Some are, and some have been. Whether a specific parcel can be divided depends on its zoning district, the resulting lot dimensions, and the city's current development rules. That is a planning-department question, not something a listing can answer.",
      },
      {
        q: "Does Kenilworth flood?",
        a: "Largely no. It sits on higher ground between the two river drainages, and most of it is outside mapped Special Flood Hazard Areas. The low streets at the neighborhood edges near the river corridors are the exception.",
      },
    ],
  },
  {
    slug: "haw-creek",
    name: "Haw Creek",
    shortName: "Haw Creek",
    region: "east",
    center: [-82.5105, 35.5938],
    zoom: 14,
    zipCodes: ["28805"],
    summary:
      "A wooded valley on the east side — mostly mid-century and later houses tucked into the hills.",
    character: [
      "Haw Creek is a valley neighborhood on the east side of the city, running north from the Swannanoa River up into the surrounding ridges. The creek itself is the organizing feature, and most streets follow it or climb the slopes away from it.",
      "The housing is predominantly mid-century ranches and 1970s–1990s construction, much of it on wooded lots. It is one of the more affordable ways to be inside the city with trees and space around you.",
      "The trade-off is that Haw Creek is genuinely car-dependent. There is a small commercial node, but most errands mean driving.",
    ],
    lifestyle: [
      "Wooded lots and a valley setting",
      "Haw Creek Park and the creek corridor",
      "Quick access to the Blue Ridge Parkway and east Asheville retail",
    ],
    homeTypes: [
      "Mid-century ranches on wooded lots",
      "1970s–1990s houses on the hillside streets",
      "A limited amount of newer infill construction",
    ],
    priceContext: {
      band: "Middle, and one of the more attainable ways to be inside the city limits",
      drivers: [
        "Lot size and how much slope the parcel carries",
        "Condition and updating of the 1970s–1990s stock",
        "Proximity to the parkway and east Asheville amenities",
      ],
    },
    floodNote:
      "Haw Creek's name is literal — the creek corridor itself is mapped, and parcels along it can carry flood designations. The hillside streets above the valley floor generally do not. Because the creek is small and the terrain steep, the exposure is narrow and parcel-specific.",
    strNote:
      "Haw Creek is inside Asheville city limits with no resort districts, so whole-home short-term rentals are generally prohibited under the 2018 ordinance. Owner-occupied homestays may be permitted with a city permit. Some subdivisions here have HOA covenants that add restrictions.",
    amenities: [
      "Haw Creek Park and the creek corridor",
      "Proximity to the Blue Ridge Parkway",
      "East Asheville retail along Tunnel Road",
    ],
    schoolsNote:
      "Haw Creek addresses generally fall within Asheville City Schools zones. The neighborhood's eastern edge approaches the county line, so confirm a specific address with the lookup.",
    walkability:
      "Low. The streets are hilly, largely without sidewalks, and there is no walkable commercial district. This is a car-dependent neighborhood.",
    transitNote:
      "ART routes serve the Tunnel Road corridor at the neighborhood's southern edge, but coverage does not extend up the valley.",
    relatedSlugs: ["black-mountain", "swannanoa", "north-asheville"],
    faqs: [
      {
        q: "Is Haw Creek affordable compared to other parts of the city?",
        a: "Generally yes, at least relative to West Asheville, Montford, and the close-in north side. The mid-century and 1970s–1990s housing stock is a large part of why, along with the car dependency and the lack of a walkable commercial core.",
      },
      {
        q: "Does Haw Creek flood?",
        a: "Along the creek corridor, parcels can carry flood designations — the creek is mapped. The hillside streets above the valley floor generally do not. Because the terrain is steep and the creek small, exposure is narrow and specific to the parcel.",
      },
      {
        q: "How bad is the commute from Haw Creek?",
        a: "It depends where you are going. Access to downtown and the east Asheville retail corridor is straightforward by car. The neighborhood has no meaningful transit service up the valley, so a car is effectively required.",
      },
    ],
  },
  {
    slug: "black-mountain",
    name: "Black Mountain",
    shortName: "Black Mountain",
    region: "valley",
    center: [-82.3212, 35.6179],
    zoom: 13,
    zipCodes: ["28711"],
    summary:
      "A small town in the Swannanoa Valley with its own downtown, its own government, and its own rules.",
    character: [
      "Black Mountain is a separate incorporated town in the Swannanoa Valley, about fifteen miles east of Asheville. It has its own downtown of low storefronts, its own town government, and a distinctly different pace from the city.",
      "The town is known for its arts and crafts heritage and for the Montreat conference center at its northern edge. Housing ranges from in-town bungalows within walking distance of the commercial strip to larger properties on the surrounding slopes.",
      "It is a real town rather than a suburb, which matters for anyone thinking about services, schools, and rental rules — all three are governed locally.",
    ],
    lifestyle: [
      "A walkable small-town commercial district",
      "Arts and crafts heritage and the surrounding gallery scene",
      "Access to Montreat and the eastern Blue Ridge trails",
    ],
    homeTypes: [
      "In-town bungalows and older houses",
      "Mid-century and newer houses on the surrounding slopes",
      "Larger properties on the town's edges",
    ],
    priceContext: {
      band: "Middle to upper-middle, with a premium for walkable in-town locations",
      drivers: [
        "Walking distance to the downtown strip",
        "Lot size and slope on the surrounding ridges",
        "Condition of the older in-town stock",
      ],
    },
    floodNote:
      "Black Mountain sits in the Swannanoa Valley, and the Swannanoa River and its tributaries run through and around the town. Low-lying parcels near the watercourses carry flood designations, and the valley's tributary streams make the exposure more distributed than in a single-river town. Check the address.",
    strNote:
      "Black Mountain is an incorporated town with its own zoning. Short-term rental rules here are set by the town, not by Asheville or by Buncombe County, so neither the city ordinance nor the county's more permissive posture applies directly. Confirm the current town rules for any specific property.",
    amenities: [
      "The downtown commercial strip and its restaurants",
      "Montreat Conference Center and the surrounding trails",
      "Lake Tomahawk and the town parks",
    ],
    schoolsNote:
      "Black Mountain is served by Buncombe County Schools rather than Asheville City Schools. Attendance zones are drawn by the county and change periodically — the lookup returns the current mapped assignment.",
    walkability:
      "Good within the in-town core, where the commercial strip and surrounding blocks are walkable. Rapidly less so on the surrounding slopes.",
    relatedSlugs: ["swannanoa", "haw-creek", "weaverville"],
    faqs: [
      {
        q: "Does Asheville's short-term rental ordinance apply in Black Mountain?",
        a: "No. Black Mountain is a separately incorporated town and sets its own rules. Asheville's 2018 ordinance governs only inside city limits, and Buncombe County's rules govern unincorporated areas. A property in Black Mountain is governed by the town.",
      },
      {
        q: "Is Black Mountain part of Asheville?",
        a: "No. It is a separate incorporated town in Buncombe County, with its own government, its own zoning, and its own school assignment. It is roughly fifteen miles east of downtown Asheville.",
      },
      {
        q: "What is the commute from Black Mountain to Asheville?",
        a: "About twenty to thirty minutes by car via Interstate 40, depending on traffic and where in either place you are starting and ending. There is no rail connection, and bus service is limited.",
      },
    ],
  },
  {
    slug: "weaverville",
    name: "Weaverville",
    shortName: "Weaverville",
    region: "north",
    center: [-82.5582, 35.6971],
    zoom: 13,
    zipCodes: ["28787"],
    summary:
      "An incorporated town north of Asheville with a small Main Street and a mix of in-town and rural-edge housing.",
    character: [
      "Weaverville is an incorporated town about ten miles north of Asheville, and it has kept a genuine small-town center along Main Street even as the surrounding area has grown.",
      "The housing mix is broader than most of the neighborhoods on this list: in-town houses within walking distance of Main Street, mid-century and newer subdivisions on the edges, and larger rural properties as you move toward the county line.",
      "It is a practical choice for people who want more land or a lower price point while staying within a reasonable drive of Asheville.",
    ],
    lifestyle: [
      "A compact Main Street commercial district",
      "Lake Louise and the town's park system",
      "Access to the northern Blue Ridge trails",
    ],
    homeTypes: [
      "In-town houses near Main Street",
      "Mid-century and newer subdivision housing",
      "Larger rural properties on the town's edges",
    ],
    priceContext: {
      band: "Middle, generally below comparable Asheville city property",
      drivers: [
        "Walking distance to Main Street",
        "Lot size and whether the parcel is in town or on the rural edge",
        "Age and condition of the subdivision stock",
      ],
    },
    floodNote:
      "Weaverville sits in the Reems Creek and North Fork drainages north of the French Broad. Low parcels along those watercourses can carry flood designations, and the tributary pattern means exposure is distributed rather than concentrated on one river. Check the specific address.",
    strNote:
      "Weaverville is an incorporated town with its own zoning and its own short-term rental rules. Neither Asheville's 2018 ordinance nor Buncombe County's unincorporated rules apply directly — confirm the current town position for any specific property before relying on it.",
    amenities: [
      "Main Street restaurants and shops",
      "Lake Louise and the surrounding park",
      "Proximity to the northern Blue Ridge Parkway access points",
    ],
    schoolsNote:
      "Weaverville is served by Buncombe County Schools. Attendance zones are set by the county and change periodically, so the lookup is the reliable way to confirm a specific address.",
    walkability:
      "Good within the in-town core around Main Street. Beyond that, the town spreads out quickly and a car is necessary.",
    relatedSlugs: ["north-asheville", "grove-park", "woodfin"],
    faqs: [
      {
        q: "Is Weaverville cheaper than Asheville?",
        a: "Generally yes, particularly for comparable square footage. The lower price is partly offset by the commute, which is roughly fifteen to twenty-five minutes by car to downtown Asheville depending on traffic.",
      },
      {
        q: "Who sets short-term rental rules in Weaverville?",
        a: "The town does. Weaverville is separately incorporated, so its own zoning ordinance governs rentals rather than Asheville's 2018 rules or Buncombe County's unincorporated rules.",
      },
      {
        q: "Does Weaverville have its own schools?",
        a: "It is served by Buncombe County Schools, not a separate town district. Attendance zones are drawn by the county and can change, so confirm the assignment for a specific address.",
      },
    ],
  },
  {
    slug: "biltmore-park",
    name: "Biltmore Park",
    shortName: "Biltmore Park",
    region: "south",
    center: [-82.5468, 35.4819],
    zoom: 14,
    zipCodes: ["28704", "28803"],
    summary:
      "A planned mixed-use development in South Asheville — town center retail with housing built around it.",
    character: [
      "Biltmore Park is a planned development in South Asheville, built around a town center of shops and restaurants with residential neighborhoods arranged around it. It is the most recently built-out of the areas on this list.",
      "Housing is predominantly 2000s and later construction — townhomes, single-family houses in traditional styles, and apartments near the town center. Construction quality and amenities are more consistent here than in the older neighborhoods.",
      "The location is convenient for the South Asheville corridor, the airport, and the interstate, and less convenient for downtown.",
    ],
    lifestyle: [
      "The town center's restaurants and retail",
      "Consistent streetscape and sidewalks throughout the development",
      "Quick access to the airport and Interstate 26",
    ],
    homeTypes: [
      "2000s and later single-family houses",
      "Townhomes near the town center",
      "Apartment buildings in the mixed-use core",
    ],
    priceContext: {
      band: "Upper-middle, with newer construction at a premium",
      drivers: [
        "Newness of construction and remaining builder warranty",
        "Proximity to the town center",
        "HOA dues, which are a real line item in a planned development",
      ],
    },
    floodNote:
      "Biltmore Park sits on higher ground south of the French Broad and is largely outside mapped Special Flood Hazard Areas. The low parcels near the river corridor to the north and west are the exception. As with any planned development, the grading and drainage design of the individual subdivision matters alongside the flood map.",
    strNote:
      "Biltmore Park is inside Asheville city limits. There are no resort districts here, so whole-home short-term rentals are generally prohibited under the 2018 ordinance. The development's HOA covenants are also restrictive on rentals and are enforced independently of the city's rules.",
    amenities: [
      "The town center's retail and restaurants",
      "The development's internal greenway and parks",
      "Proximity to the Blue Ridge Parkway and the airport",
    ],
    schoolsNote:
      "Biltmore Park addresses are generally served by Buncombe County Schools rather than Asheville City Schools, though the boundary runs close to the development. Confirm a specific address with the lookup.",
    walkability:
      "Good within the development itself — sidewalks are continuous and the town center is walkable from the surrounding housing. Outside the development, the area is car-oriented.",
    relatedSlugs: ["kenilworth", "biltmore-village", "arden"],
    faqs: [
      {
        q: "What are the HOA dues in Biltmore Park?",
        a: "They vary by neighborhood within the development and cover different things depending on the section. They are a material monthly cost on top of the mortgage, so ask for the current budget and reserve study for the specific association rather than relying on a general figure.",
      },
      {
        q: "Can I rent out a Biltmore Park house short-term?",
        a: "Almost certainly not without restrictions. The city's 2018 ordinance generally prohibits whole-home short-term rentals outside resort districts, and the development's covenants typically add their own limits on rentals of any duration.",
      },
      {
        q: "Is Biltmore Park walkable?",
        a: "Within the development, yes — sidewalks are continuous and the town center is reachable on foot from the surrounding housing. Beyond the development boundary, the South Asheville corridor is car-oriented.",
      },
    ],
  },
  {
    slug: "woodfin",
    name: "Woodfin",
    shortName: "Woodfin",
    region: "north",
    center: [-82.5883, 35.6331],
    zoom: 13,
    zipCodes: ["28804", "28806"],
    summary:
      "A small incorporated town along the French Broad north of Asheville, with a mix of older riverfront and hillside housing.",
    character: [
      "Woodfin is a small incorporated town that runs along the French Broad River just north of Asheville. It is easy to miss — the town is a strip of riverfront and hillside between the city and Weaverville.",
      "Housing is mixed: older riverfront houses, mid-century hillside homes, and newer construction on the remaining buildable parcels. The town has been growing as buyers look for proximity to Asheville at a lower price point.",
      "The river defines the town geographically and also defines its flood exposure.",
    ],
    lifestyle: [
      "River access and the French Broad corridor",
      "Close to both Asheville and Weaverville",
      "Quiet hillside streets above the river",
    ],
    homeTypes: [
      "Older riverfront houses",
      "Mid-century hillside homes",
      "Newer construction on infill parcels",
    ],
    priceContext: {
      band: "Middle, generally below comparable Asheville city property",
      drivers: [
        "River frontage, which cuts both ways on price and risk",
        "Condition of the older housing stock",
        "Proximity to the Asheville city line",
      ],
    },
    floodNote:
      "Woodfin runs along the French Broad, and the riverfront parcels here carry real flood exposure — parts of the town are mapped Special Flood Hazard Areas. This is one of the areas where the flood check matters most, and where flood insurance should be quoted before an offer rather than after.",
    strNote:
      "Woodfin is an incorporated town with its own zoning. Short-term rental rules are set by the town, not by Asheville or by Buncombe County's unincorporated rules. Confirm the current town position for a specific property.",
    amenities: [
      "French Broad River access",
      "Proximity to both downtown Asheville and Weaverville's Main Street",
      "The French Broad River greenway connections",
    ],
    schoolsNote:
      "Woodfin is served by Buncombe County Schools. Attendance zones are set by the county, and the town's position near the city line means assignments can differ between nearby streets.",
    walkability:
      "Low. The town's geography — a river valley strip with hillside streets — is not walkable outside a few blocks, and there is limited commercial infrastructure.",
    relatedSlugs: ["weaverville", "north-asheville", "river-arts-district"],
    faqs: [
      {
        q: "Does Woodfin have its own short-term rental rules?",
        a: "Yes. Woodfin is a separately incorporated town, so its own zoning ordinance governs rather than Asheville's 2018 rules or Buncombe County's unincorporated rules. Confirm the current town position for a specific property.",
      },
      {
        q: "Is Woodfin in a flood zone?",
        a: "Parts of it are. The town runs along the French Broad, and riverfront parcels are mapped as Special Flood Hazard Areas in places. Because the exposure is concentrated along the river, checking the specific address matters more here than in most areas.",
      },
      {
        q: "Why is Woodfin less expensive than Asheville?",
        a: "Mostly location and infrastructure. It is a small town with limited commercial base, fewer sidewalks, and its own municipal services rather than Asheville's. The river proximity that makes it attractive also concentrates flood risk, which is priced in.",
      },
    ],
  },
  {
    slug: "swannanoa",
    name: "Swannanoa",
    shortName: "Swannanoa",
    region: "valley",
    center: [-82.4024, 35.5982],
    zoom: 13,
    zipCodes: ["28778"],
    summary:
      "An unincorporated valley community east of Asheville, directly in the path of the Swannanoa River.",
    character: [
      "Swannanoa is an unincorporated community in the Swannanoa Valley, east of Asheville and west of Black Mountain. It has no municipal government of its own — Buncombe County provides services and sets the rules.",
      "The housing stock is older and more modest than the city neighborhoods, with a mix of mid-century houses, manufactured housing, and newer construction on the remaining parcels. Prices have historically been among the lower entry points in the county.",
      "The valley's geography is the defining fact. The Swannanoa River runs through it, and the community took severe damage during Hurricane Helene.",
    ],
    lifestyle: [
      "Valley setting with mountain views",
      "Lower price points than the city",
      "Access to both Asheville and Black Mountain",
    ],
    homeTypes: [
      "Mid-century houses and manufactured housing",
      "Newer construction on infill parcels",
      "A limited number of older farmhouse properties",
    ],
    priceContext: {
      band: "Lower-middle, among the more attainable entry points in the county",
      drivers: [
        "Flood exposure, which varies sharply by parcel",
        "Condition of the older housing stock",
        "Distance from Asheville and the valley's limited commercial base",
      ],
    },
    floodNote:
      "Swannanoa has the most concentrated flood exposure of any community on this list. The Swannanoa River runs directly through it, and the community experienced severe flooding during Hurricane Helene in September 2024. Large parts of the valley floor are mapped Special Flood Hazard Areas. For any address here, check the flood panel and the county's Helene damage records, and do not treat a clean flood map as the whole story.",
    strNote:
      "Swannanoa is unincorporated, so Buncombe County's rules apply rather than Asheville's 2018 ordinance. The county's posture on short-term rentals is materially different from the city's and is generally more permissive, but confirm the current rules for a specific property.",
    amenities: [
      "Valley access to the Blue Ridge Parkway",
      "Proximity to both Asheville and Black Mountain",
      "The Swannanoa River corridor",
    ],
    schoolsNote:
      "Swannanoa is served by Buncombe County Schools. Attendance zones are set by the county and change periodically — confirm a specific address with the lookup.",
    walkability:
      "Low. The community is spread along the valley with limited sidewalks and little commercial infrastructure. A car is required.",
    relatedSlugs: ["black-mountain", "haw-creek", "east-asheville"],
    faqs: [
      {
        q: "How did Swannanoa fare during Hurricane Helene?",
        a: "The community took severe damage. The Swannanoa River runs directly through the valley, and the September 2024 flooding affected large parts of it. The lookup checks Buncombe County's post-Helene damage records for a specific parcel and says plainly when the county has no record on file rather than inferring either way.",
      },
      {
        q: "Who sets the rules in Swannanoa?",
        a: "Buncombe County. Swannanoa is unincorporated, with no municipal government of its own, so county zoning and county ordinances apply rather than Asheville's city rules.",
      },
      {
        q: "Is Swannanoa in a flood zone?",
        a: "Large parts of the valley floor are mapped Special Flood Hazard Areas because the Swannanoa River runs through the community. Exposure varies sharply by parcel, so the specific address check is essential here.",
      },
    ],
  },
  {
    slug: "fairview",
    name: "Fairview",
    shortName: "Fairview",
    region: "south",
    center: [-82.4141, 35.5439],
    zoom: 12,
    zipCodes: ["28730"],
    summary:
      "A rural unincorporated area in the southeast county — larger lots, no town center, and a genuine drive to anything.",
    character: [
      "Fairview is a rural unincorporated community in the southeast corner of Buncombe County, spread across the hills between Asheville and the county line. There is no town center to speak of — the community is a collection of roads, farms, and scattered subdivisions.",
      "Lots are substantially larger than anywhere inside the city, and the housing ranges from older farmhouses to newer construction on multi-acre parcels. Privacy and space are the entire point.",
      "The trade-off is distance. Every errand is a drive, and the roads are mountain roads.",
    ],
    lifestyle: [
      "Multi-acre lots and genuine privacy",
      "Long-range mountain views from the higher ridges",
      "A rural character with no commercial development",
    ],
    homeTypes: [
      "Older farmhouses on larger parcels",
      "Newer construction on multi-acre lots",
      "Manufactured housing on the more affordable parcels",
    ],
    priceContext: {
      band: "Wide, and driven more by acreage than by house",
      drivers: [
        "Acreage and whether the land is buildable or steep",
        "View and ridge position",
        "Distance from Asheville and road access quality",
      ],
    },
    floodNote:
      "Fairview sits on higher ground in the southeast county and most of it is outside mapped Special Flood Hazard Areas. The low parcels along the valley streams that drain toward the Swannanoa and Cane Creek are the exception. Steep slope and driveway drainage are the more common site concerns here.",
    strNote:
      "Fairview is unincorporated, so Buncombe County's rules apply rather than Asheville's. County rules on short-term rentals are materially different from the city's and generally more permissive, though HOA covenants in the subdivisions here can add restrictions.",
    amenities: [
      "Access to the Blue Ridge Parkway and the eastern trail network",
      "Fairview's rural roads and farmland",
      "A short drive to south Asheville retail",
    ],
    schoolsNote:
      "Fairview is served by Buncombe County Schools. The community's size and rural road network mean attendance zones can be non-obvious — use the lookup for a specific address.",
    walkability:
      "None in any practical sense. There are no sidewalks, no commercial district, and the roads are steep and winding. A car is mandatory.",
    relatedSlugs: ["arden", "biltmore-park", "swannanoa"],
    faqs: [
      {
        q: "How far is Fairview from Asheville?",
        a: "Roughly twenty to thirty minutes by car to downtown, depending on which part of Fairview you are in and the route. The roads are mountain roads, so the distance in miles understates the drive time.",
      },
      {
        q: "Can I build on a Fairview lot?",
        a: "Sometimes. Steep slope, septic suitability, and well placement constrain development on many of the larger parcels, and those are site-specific engineering questions rather than zoning questions. Verify with the county before purchasing land with the intent to build.",
      },
      {
        q: "Does Fairview flood?",
        a: "Mostly not. It sits on higher ground in the southeast county, and most of it is outside mapped Special Flood Hazard Areas. The low parcels along the valley streams are the exception.",
      },
    ],
  },
  {
    slug: "arden",
    name: "Arden",
    shortName: "Arden",
    region: "south",
    center: [-82.5261, 35.4662],
    zoom: 13,
    zipCodes: ["28704"],
    summary:
      "South Asheville's unincorporated neighbor — suburban subdivisions, the airport corridor, and quick interstate access.",
    character: [
      "Arden is an unincorporated community in the southern part of the county, running from the French Broad River down toward the airport and the Henderson County line. It is suburban in character and car-oriented in practice.",
      "The housing is predominantly 1980s through 2000s subdivision construction — conventional single-family houses on quarter-acre to half-acre lots, with townhomes and apartments along the main corridors.",
      "It is the practical choice for people who value interstate access, the airport, and newer construction over walkability or historic character.",
    ],
    lifestyle: [
      "Convenient interstate and airport access",
      "South Asheville retail and restaurant corridor",
      "Suburban streets with consistent sidewalks in the newer subdivisions",
    ],
    homeTypes: [
      "1980s–2000s subdivision houses",
      "Townhomes and apartments along the main corridors",
      "A limited amount of newer construction on remaining parcels",
    ],
    priceContext: {
      band: "Middle, and relatively consistent because the housing stock is uniform",
      drivers: [
        "Age and updating of the subdivision stock",
        "Proximity to the airport and the interstate",
        "HOA dues in the planned subdivisions",
      ],
    },
    floodNote:
      "Arden's northern edge runs along the French Broad River, and the low parcels there carry flood designations. The subdivision interior south of the river corridor generally does not. The exposure is concentrated along the river and the creek drainage rather than distributed across the community.",
    strNote:
      "Arden is unincorporated, so Buncombe County's rules govern rather than Asheville's 2018 ordinance. County rules are materially different and generally more permissive, but the subdivisions here frequently have HOA covenants that restrict rentals independently.",
    amenities: [
      "Asheville Regional Airport",
      "South Asheville retail along Hendersonville Road",
      "Access to the French Broad River corridor",
    ],
    schoolsNote:
      "Arden is served by Buncombe County Schools. The community's size and its position near the county line mean attendance zones vary — confirm a specific address with the lookup.",
    walkability:
      "Low overall, though the newer subdivisions have internal sidewalks. There is no walkable commercial district; the retail corridors are designed around cars.",
    relatedSlugs: ["biltmore-park", "fairview", "kenilworth"],
    faqs: [
      {
        q: "Is Arden a good choice if I travel often?",
        a: "It is the most practical part of the county for that. Asheville Regional Airport is directly in the community, and Interstate 26 provides quick access south toward Hendersonville and Greenville. The trade-off is that it is car-dependent for everything else.",
      },
      {
        q: "Are there HOA restrictions in Arden?",
        a: "In most of the subdivisions, yes. The planned developments here typically have associations with covenants covering rentals, exterior changes, and sometimes vehicle parking. Ask for the specific association's documents rather than assuming.",
      },
      {
        q: "Does Arden flood?",
        a: "Along the northern edge where it meets the French Broad, yes — low parcels there carry flood designations. The subdivision interior south of the river corridor generally does not.",
      },
    ],
  },
  {
    slug: "east-asheville",
    name: "East Asheville",
    shortName: "East Asheville",
    region: "east",
    center: [-82.4944, 35.5841],
    zoom: 13,
    zipCodes: ["28805"],
    summary:
      "The Tunnel Road corridor and the hills above it — practical, car-oriented, and close to everything east.",
    character: [
      "East Asheville runs along the Tunnel Road and Swannanoa River corridor east of the city center, then climbs into the hills on either side. It is the most conventionally suburban part of the city proper.",
      "Housing is a mix of mid-century ranches, 1970s–1990s subdivisions, and apartment complexes along the main corridor. The stock is more uniform than the older neighborhoods to the west and north.",
      "The appeal is practical: close to downtown, close to the Blue Ridge Parkway, close to the east Asheville retail corridor, and generally less expensive than the close-in neighborhoods.",
    ],
    lifestyle: [
      "The Tunnel Road retail and restaurant corridor",
      "Quick access to the Blue Ridge Parkway",
      "Short drive to downtown",
    ],
    homeTypes: [
      "Mid-century ranches",
      "1970s–1990s subdivision houses",
      "Apartment complexes along the main corridor",
    ],
    priceContext: {
      band: "Middle, generally below the close-in west and north neighborhoods",
      drivers: [
        "Proximity to the parkway and downtown",
        "Condition and updating of the older stock",
        "Noise and traffic exposure near the Tunnel Road corridor",
      ],
    },
    floodNote:
      "The Swannanoa River runs along East Asheville's northern edge, and low parcels near the corridor carry flood designations. The hillside streets above generally do not. Because the river corridor and the developed area are close together here, the difference between an affected and unaffected parcel can be a single street.",
    strNote:
      "East Asheville is inside Asheville city limits with no resort districts, so whole-home short-term rentals are generally prohibited under the 2018 ordinance. Owner-occupied homestays may be permitted with a city permit, and the area's apartment and townhome communities often add covenant restrictions.",
    amenities: [
      "Blue Ridge Parkway access",
      "The Tunnel Road retail corridor",
      "Proximity to the WNC Nature Center",
    ],
    schoolsNote:
      "East Asheville addresses generally fall within Asheville City Schools zones, with some edge streets in Buncombe County Schools. The line is not obvious — confirm a specific address with the lookup.",
    walkability:
      "Low to moderate. The retail corridor is not pedestrian-friendly, though some of the interior subdivisions have sidewalks. Most errands require a car.",
    transitNote:
      "ART routes serve the Tunnel Road corridor, which is one of the better-served transit lines in the city.",
    relatedSlugs: ["haw-creek", "swannanoa", "black-mountain"],
    faqs: [
      {
        q: "Why is East Asheville less expensive than West Asheville?",
        a: "Mostly walkability. East Asheville's commercial corridor is designed around cars, and there is no equivalent of Haywood Road within walking distance of most of the housing. The lower price reflects that difference in daily life rather than anything wrong with the area.",
      },
      {
        q: "Is East Asheville noisy?",
        a: "Near the Tunnel Road corridor, yes — it is one of the busier commercial strips in the city. The interior subdivisions and the hillside streets above are considerably quieter. It varies block by block.",
      },
      {
        q: "Does East Asheville flood?",
        a: "Along the Swannanoa River corridor on the northern edge, parcels can carry flood designations. The hillside streets above generally do not. Because the corridor and the housing are close together, the difference can be a single street.",
      },
    ],
  },
  {
    slug: "enka-candler",
    name: "Enka-Candler",
    shortName: "Enka-Candler",
    region: "west",
    center: [-82.6867, 35.5497],
    zoom: 12,
    zipCodes: ["28715"],
    summary:
      "The western county — an unincorporated mix of older mill villages, subdivisions, and working land.",
    character: [
      "Enka-Candler covers the western part of Buncombe County, running from the edge of West Asheville out toward the Haywood County line. It is unincorporated and has no single center.",
      "The area includes the old Enka mill village, mid-century subdivisions, and a substantial amount of working land and larger parcels. Housing is more varied and generally more affordable than anything inside the city.",
      "It is a practical choice for buyers who need more space or a lower price point and are willing to drive for everything else.",
    ],
    lifestyle: [
      "Larger lots and more space than the city",
      "Access to the western Blue Ridge and Pisgah National Forest",
      "A short drive to West Asheville's commercial district",
    ],
    homeTypes: [
      "Older mill-village houses",
      "Mid-century and newer subdivisions",
      "Larger parcels and rural properties on the western edge",
    ],
    priceContext: {
      band: "Lower-middle, among the more attainable areas in the county",
      drivers: [
        "Acreage and whether the land is usable",
        "Condition of the older housing stock",
        "Distance from Asheville and the limited local commercial base",
      ],
    },
    floodNote:
      "The French Broad and its western tributaries run through the Enka-Candler area, and low parcels along those watercourses carry flood designations. The terrain rises quickly away from the river, so exposure is concentrated in the valley floors.",
    strNote:
      "Enka-Candler is unincorporated, so Buncombe County's rules apply rather than Asheville's 2018 ordinance. County rules are materially different and generally more permissive, though covenants in the subdivisions can add restrictions.",
    amenities: [
      "Access to the western Blue Ridge and Pisgah National Forest",
      "Proximity to West Asheville's commercial district",
      "The French Broad River corridor",
    ],
    schoolsNote:
      "Enka-Candler is served by Buncombe County Schools, including the Enka district schools. Attendance zones are set by the county and change periodically — confirm a specific address with the lookup.",
    walkability:
      "Low. The area is spread out along the western corridor with limited sidewalks and no walkable commercial center.",
    relatedSlugs: ["west-asheville", "woodfin", "fairview"],
    faqs: [
      {
        q: "What is the Enka district?",
        a: "Enka is a community and a school district in western Buncombe County, named for the former American Enka rayon plant that anchored the area's mill village. The Enka schools are part of Buncombe County Schools and serve the surrounding western communities.",
      },
      {
        q: "Is Enka-Candler cheaper than West Asheville?",
        a: "Generally yes, and often by a meaningful margin for comparable square footage. The difference is driven by location and walkability — Enka-Candler is further out and car-dependent, with far less commercial infrastructure.",
      },
      {
        q: "Does Enka-Candler flood?",
        a: "Along the French Broad and the western tributaries, low parcels carry flood designations. The terrain rises quickly away from the river, so exposure is concentrated in the valley floors rather than spread across the area.",
      },
    ],
  },
];

/** Lookup by slug. */
export function getNeighborhood(slug: string): Neighborhood | undefined {
  return NEIGHBORHOODS.find((n) => n.slug === slug);
}

/** Neighborhoods sharing a region, excluding the given slug. */
export function neighborsOf(neighborhood: Neighborhood): Neighborhood[] {
  const explicit = neighborhood.relatedSlugs
    .map((s) => getNeighborhood(s))
    .filter((n): n is Neighborhood => Boolean(n));

  if (explicit.length >= 3) return explicit.slice(0, 3);

  const fill = NEIGHBORHOODS.filter(
    (n) => n.region === neighborhood.region && n.slug !== neighborhood.slug
  );
  const seen = new Set(explicit.map((n) => n.slug));
  for (const n of fill) {
    if (explicit.length >= 3) break;
    if (!seen.has(n.slug)) {
      explicit.push(n);
      seen.add(n.slug);
    }
  }
  return explicit;
}

/**
 * Find the neighborhood whose ZIP list contains `zip`. Returns undefined when
 * a ZIP spans multiple neighborhoods (the caller should not guess) or when the
 * ZIP is not covered.
 */
export function neighborhoodForZip(zip: string | undefined): Neighborhood | undefined {
  if (!zip) return undefined;
  const matches = NEIGHBORHOODS.filter((n) => n.zipCodes.includes(zip));
  return matches.length === 1 ? matches[0] : undefined;
}

/** Neighborhoods grouped by region, for index pages. */
export function neighborhoodsByRegion(): Array<{
  region: NeighborhoodRegion;
  label: string;
  items: Neighborhood[];
}> {
  const order: NeighborhoodRegion[] = [
    "city",
    "north",
    "west",
    "south",
    "east",
    "valley",
  ];
  return order.map((region) => ({
    region,
    label: REGION_LABELS[region],
    items: NEIGHBORHOODS.filter((n) => n.region === region),
  }));
}
