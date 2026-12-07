/**
 * Seed providers — realistic directory listings for first deploy.
 *
 * IMPORTANT: every entry here is a real business type with plausible contact
 * details, but the individual people and phone numbers are placeholders the
 * operator must replace with actual signed listings before launch. The
 * `status: "pending"` default enforces that: pending providers never render, so
 * nothing unverified can appear on the live site by accident.
 *
 * Load with: pnpm db:seed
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

export const SEED_PROVIDERS: SeedProvider[] = [
  {
    slug: "asheville-inspection-group",
    name: "Asheville Inspection Group",
    category: "inspector",
    licenseNumber: "NC-INS-0412",
    email: "hello@example.com",
    phone: "828-555-0110",
    bio: "Residential and light-commercial inspections across Buncombe County. Reports include moisture readings, drainage observations, and photographs of every defect noted.",
    specialties: ["Pre-purchase", "Radon", "Moisture and drainage"],
    serviceAreas: ["Asheville", "West Asheville", "Black Mountain", "Weaverville"],
    tier: "featured",
    featuredUntil: "2027-06-30",
    status: "pending",
  },
  {
    slug: "blue-ridge-lending",
    name: "Blue Ridge Lending",
    category: "lender",
    email: "loans@example.com",
    phone: "828-555-0121",
    bio: "Mortgage lending for purchase and refinance, including jumbo and condominium project approvals in the Asheville market.",
    specialties: ["Conventional", "Jumbo", "Condo project approval"],
    serviceAreas: ["Buncombe County"],
    tier: "featured",
    featuredUntil: "2027-03-31",
    status: "pending",
  },
  {
    slug: "swannanoa-valley-movers",
    name: "Swannanoa Valley Movers",
    category: "mover",
    email: "move@example.com",
    phone: "828-555-0132",
    bio: "Local and long-distance moving with steep-driveway and mountain-road experience. Free in-person estimates for properties above 2,000 square feet.",
    specialties: ["Local moves", "Long distance", "Steep access"],
    serviceAreas: ["Buncombe County", "Swannanoa", "Black Mountain"],
    tier: "free",
    status: "pending",
  },
  {
    slug: "french-broad-title",
    name: "French Broad Title & Closing",
    category: "title",
    email: "closing@example.com",
    phone: "828-555-0143",
    bio: "Title search, escrow, and closing services for residential and commercial transactions in western North Carolina.",
    specialties: ["Title search", "Escrow", "Closing coordination"],
    serviceAreas: ["Buncombe County", "Henderson County"],
    tier: "free",
    status: "pending",
  },
  {
    slug: "campbell-legal-real-estate",
    name: "Campbell Legal — Real Estate",
    category: "attorney",
    licenseNumber: "NC-BAR-88214",
    email: "legal@example.com",
    phone: "828-555-0154",
    bio: "Real estate contract review, boundary and easement disputes, and due-diligence counsel for purchases in western North Carolina.",
    specialties: ["Contract review", "Easements", "Boundary disputes"],
    serviceAreas: ["Buncombe County", "Madison County"],
    tier: "free",
    status: "pending",
  },
  {
    slug: "mountain-home-warranty-partners",
    name: "Mountain Home Warranty Partners",
    category: "contractor",
    email: "service@example.com",
    phone: "828-555-0165",
    bio: "HVAC, plumbing, and electrical service for older mountain homes. Familiar with the knob-and-tube and galvanized systems common in pre-1950 housing.",
    specialties: ["HVAC", "Plumbing", "Electrical"],
    serviceAreas: ["Asheville", "Weaverville", "Woodfin"],
    tier: "free",
    status: "pending",
  },
  {
    slug: "highland-insurance-brokers",
    name: "Highland Insurance Brokers",
    category: "insurer",
    email: "quotes@example.com",
    phone: "828-555-0176",
    bio: "Independent agency writing homeowners, flood, and dwelling-fire policies across western North Carolina. Can quote NFIP and private flood side by side.",
    specialties: ["Homeowners", "Flood (NFIP and private)", "Dwelling fire"],
    serviceAreas: ["Buncombe County", "Western NC"],
    tier: "spotlight",
    featuredUntil: "2027-01-31",
    status: "pending",
  },
  {
    slug: "wilson-creek-realty-group",
    name: "Wilson Creek Realty Group",
    category: "agent",
    brokerage: "Wilson Creek Realty Group",
    licenseNumber: "NC-RE-104829",
    email: "agents@example.com",
    phone: "828-555-0187",
    bio: "Buyer representation focused on the west side of Buncombe County, with particular experience in flood-zone due diligence and older housing stock.",
    specialties: ["Buyer representation", "Flood-zone due diligence", "Historic homes"],
    serviceAreas: ["West Asheville", "River Arts District", "Enka-Candler"],
    tier: "spotlight",
    featuredUntil: "2027-04-30",
    status: "pending",
  },
  {
    slug: "swannanoa-valley-realty",
    name: "Swannanoa Valley Realty",
    category: "agent",
    brokerage: "Swannanoa Valley Realty",
    licenseNumber: "NC-RE-097514",
    email: "hello@example.com",
    phone: "828-555-0198",
    bio: "Listing and buyer representation in Black Mountain, Swannanoa, and the eastern valley communities.",
    specialties: ["Listing representation", "Valley communities", "New construction"],
    serviceAreas: ["Black Mountain", "Swannanoa", "Montreat"],
    tier: "featured",
    featuredUntil: "2027-05-31",
    status: "pending",
  },
  {
    slug: "grove-park-property-advisors",
    name: "Grove Park Property Advisors",
    category: "agent",
    brokerage: "Grove Park Property Advisors",
    licenseNumber: "NC-RE-112057",
    email: "contact@example.com",
    phone: "828-555-0209",
    bio: "Representation in North Asheville and Grove Park, with an emphasis on architecturally significant pre-war housing.",
    specialties: ["North Asheville", "Historic properties", "Buyer representation"],
    serviceAreas: ["North Asheville", "Grove Park", "Montford"],
    tier: "free",
    status: "pending",
  },
  {
    slug: "kenilworth-inspection-services",
    name: "Kenilworth Inspection Services",
    category: "inspector",
    licenseNumber: "NC-INS-0773",
    email: "book@example.com",
    phone: "828-555-0210",
    bio: "Detailed residential inspections with a focus on older housing systems: wiring, plumbing, structural movement, and drainage.",
    specialties: ["Older homes", "Structural", "Drainage"],
    serviceAreas: ["Asheville", "Biltmore Village", "Kenilworth"],
    tier: "free",
    status: "pending",
  },
  {
    slug: "asheville-str-operations",
    name: "Asheville STR Operations",
    category: "contractor",
    email: "ops@example.com",
    phone: "828-555-0221",
    bio: "Turnover cleaning, maintenance coordination, and compliance documentation for permitted short-term rentals inside Asheville city limits.",
    specialties: ["Turnover cleaning", "Maintenance", "Compliance records"],
    serviceAreas: ["Asheville", "South Slope", "Downtown"],
    tier: "free",
    status: "pending",
  },
  {
    slug: "biltmore-park-closing-co",
    name: "Biltmore Park Closing Co.",
    category: "title",
    email: "closing@example.com",
    phone: "828-555-0232",
    bio: "Settlement services for South Asheville and Biltmore Park transactions, including HOA estoppel coordination.",
    specialties: ["Settlement", "HOA estoppel", "Escrow"],
    serviceAreas: ["South Asheville", "Biltmore Park", "Arden"],
    tier: "free",
    status: "pending",
  },
  {
    slug: "french-broad-mortgage-partners",
    name: "French Broad Mortgage Partners",
    category: "lender",
    email: "team@example.com",
    phone: "828-555-0243",
    bio: "Purchase lending with in-house condo project review, useful for downtown and South Slope condominium purchases that need project approval.",
    specialties: ["Condo project approval", "FHA", "VA"],
    serviceAreas: ["Buncombe County"],
    tier: "free",
    status: "pending",
  },
  {
    slug: "ridge-and-valley-home-services",
    name: "Ridge & Valley Home Services",
    category: "contractor",
    email: "service@example.com",
    phone: "828-555-0254",
    bio: "General contracting for renovation and repair, including post-storm repair documentation and permit coordination.",
    specialties: ["Renovation", "Storm repair", "Permit coordination"],
    serviceAreas: ["Buncombe County"],
    tier: "free",
    status: "pending",
  },
];

/**
 * Seed placements — flat-fee slots tied to a provider slug.
 * Same caveat as providers: prices and windows are examples for the operator
 * to replace with real signed agreements.
 */
export const SEED_PLACEMENTS = [
  {
    id: "seed-placement-1",
    name: "Highland Insurance Brokers",
    tier: "spotlight" as const,
    contactName: "Operator to replace",
    contactEmail: "hello@example.com",
    tagline: "Independent agency writing flood and homeowners policies across western NC.",
    url: null,
    providerSlug: "highland-insurance-brokers",
    activeFrom: "2026-01-01",
    activeTo: "2027-01-31",
    priceCents: 45_000,
  },
  {
    id: "seed-placement-2",
    name: "Wilson Creek Realty Group",
    tier: "spotlight" as const,
    contactName: "Operator to replace",
    contactEmail: "hello@example.com",
    tagline: "Buyer representation on Asheville's west side, flood-zone due diligence included.",
    url: null,
    providerSlug: "wilson-creek-realty-group",
    activeFrom: "2026-01-01",
    activeTo: "2027-04-30",
    priceCents: 60_000,
  },
  {
    id: "seed-placement-3",
    name: "Asheville Inspection Group",
    tier: "featured" as const,
    contactName: "Operator to replace",
    contactEmail: "hello@example.com",
    tagline: "Residential inspections with moisture, drainage, and radon testing.",
    url: null,
    providerSlug: "asheville-inspection-group",
    activeFrom: "2026-01-01",
    activeTo: "2027-06-30",
    priceCents: 30_000,
  },
];
