# Data sources

Every source this skill reads, with its endpoint and freshness. All are free,
public, and require no key.

## U.S. Census Bureau Geocoder

- **URL:** `https://geocoding.geo.census.gov/geocoder/locations/onelineaddress`
- **Role:** Resolves an address to coordinates. The first step for every lookup.
- **Freshness:** Continuously updated
- **Limits:** Needs a reasonably complete address. Rural or unusual street forms
  may return nothing — the skill then falls back to the county's address table.

## Buncombe County GIS — `bcmap_vt` MapServer

- **URL:** `https://gis.buncombecounty.org/arcgis/rest/services/bcmap_vt/MapServer`
- **Role:** County boundary and jurisdiction (layer 27), City of Asheville
  zoning (31), county zoning (19), other-town zoning (59/61/66).
- **Freshness:** County-maintained
- **Notes:** Layer 27 is also the point-in-polygon test for "is this in Buncombe
  County." A real boundary check, not a ZIP-code guess.

## Buncombe County Accela — address and damage tables

- **Address table:** `.../Accela/MapServer/4` — the county's own address-to-parcel
  link (`FullAddress` → `ParcelNumber`), plus the parcel point in NC state-plane
  feet.
- **Damage table:** `.../Accela/MapServer/7` — county-published per-parcel
  Hurricane Helene damage records (`pin`, `DamageType`).
- **Freshness:** County-maintained
- **Notes:** These are the only two Accela tables exposed. There is no
  per-address permit table.

## FEMA National Flood Hazard Layer

- **URL:** `https://hazards.fema.gov/arcgis/rest/services/public/NFHL/MapServer`
- **Role:** Effective flood zone designation (layer 28).
- **Freshness:** Current effective FIRMs
- **Official verification:** `https://www.fema.gov/flood-maps/national-flood-hazard-layer`

## Buncombe County school districts (city-hosted mirror)

- **URL:** `https://gis.ashevillenc.gov/server/rest/services/Boundaries/BuncombeCountySchoolDistricts/FeatureServer/8`
- **Role:** Attendance polygons carrying elementary, intermediate, middle, and
  high assignments for both Buncombe County Schools and Asheville City Schools.
- **Freshness:** No edit date published by the City of Asheville mirror
- **Official cross-check:** `https://gis.buncombenc.gov/schools/` — the county
  instructs users to verify attendance directly with Buncombe County Schools.

## None of these are authoritative determinations

They are the agencies' published data, read at a point. Official flood
determinations, STR permits, and school placements are issued by the agencies
themselves, and the skill always points there.
