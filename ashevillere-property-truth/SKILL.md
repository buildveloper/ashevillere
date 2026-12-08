---
name: ashevillere-property-truth
description: Checks flood zone, short-term rental (STR) eligibility, Hurricane Helene damage records, and school assignment for a Buncombe County, North Carolina address using free public records (FEMA NFHL, Buncombe County GIS, US Census geocoder). Use when the user asks about flood zones or FEMA zones for an Asheville or WNC property, short-term rental or Airbnb rules, Helene damage or recovery status, school district assignment, or how to check a Buncombe County address before buying. No API keys required.
license: MIT
compatibility: Requires Node 18 or later and internet access. No API keys, no npm dependencies, no build step. Coverage is limited to Buncombe County, North Carolina (county FIPS 37021).
metadata:
  author: AshevilleRE
  version: "1.0"
  summary: Free public-record property checks for Buncombe County, NC — flood zone, STR eligibility, Helene damage, and school assignment, each with its source cited.
  tags: real-estate, property-data, flood-zones, short-term-rentals, north-carolina, asheville, public-records
  keywords: FEMA flood zone, Buncombe County, Asheville property, short-term rental rules, STR permit, Helene damage, school district assignment, public records
  use_cases: pre-offer property due diligence, flood risk screening, STR feasibility research, post-hurricane property checks, school catchment lookups
---

# AshevilleRE property truth

Answers four questions about a single Buncombe County, NC address, each from an
official public record, with the source and its freshness stated alongside every
answer.

| Check | Source | Endpoint |
|---|---|---|
| Flood zone | FEMA National Flood Hazard Layer | `hazards.fema.gov` NFHL MapServer, layer 28 |
| STR eligibility | Buncombe County GIS jurisdiction + zoning | `gis.buncombecounty.org` `bcmap_vt` layers 27/31/19/59/61/66 |
| Helene damage | Buncombe County Accela address + damage tables | `gis.buncombecounty.org` Accela MapServer 4 and 7 |
| School assignment | Buncombe County school district polygons | `gis.ashevillenc.gov` FeatureServer, layer 8 |

There is no API key, no account, and no paid tier. All four are public
government services.

## Run it

```bash
node scripts/verify.mjs "48 Griffing Blvd, Asheville, NC"
node scripts/verify.mjs "287 New Salem Rd, Swannanoa, NC" --json
node scripts/verify.mjs --lat=35.62784 --lon=-82.54348 --address="48 GRIFFING BLVD, ASHEVILLE, NC"
```

The path is relative to this skill's root. `--json` emits the same data in a
machine-readable shape with a `status` field per panel.

Exit codes: `0` ran (read the per-panel statuses), `1` every panel was
unavailable or the process failed, `2` bad usage.

## The one rule that matters

**Never turn a failed lookup into a negative finding.**

Every panel returns one of four statuses, and the difference between them is
the whole point:

| status | Meaning | What you may say |
|---|---|---|
| `result` | A real query succeeded and returned data | State the value, cite the source |
| `no-match` | A real query succeeded and returned zero rows | "No record found" — with the caveat that absence is not proof |
| `unavailable` | The query did **not** succeed (timeout, HTTP error, bad envelope) | "Could not check" — say nothing about the property itself |
| `out-of-scope` | The address is not in Buncombe County | Coverage limit, not a finding |

A timeout is not "no flood zone." A 500 is not "no damage record." If you
report an `unavailable` panel as a negative answer, you have fabricated a
property finding, which is the exact failure this tool exists to avoid.

When a panel is `unavailable`, tell the user which agency to check directly and
give them the URL from that panel's `source` field.

## Reading the output

`scripts/verify.mjs` prints a human report. Each panel shows its status, a plain
summary, and the citation line. Key details:

- **Flood** — returns the FEMA zone code (`AE`, `X`, …) and whether it is in a
  Special Flood Hazard Area. A `no-match` means FEMA returned no polygon for the
  point: that can be an unmapped area, not necessarily low risk. See
  `references/flood-zones.md` for the zone table.
- **STR** — depends on *jurisdiction* first. City of Asheville, unincorporated
  county, and other incorporated towns have materially different rules. See
  `references/str-rules.md`. Every answer carries an HOA caveat.
- **Helene** — resolves the address to a parcel via the county's own
  address-to-parcel table, then checks the damage table. A `no-match` on the
  parcel means the record could not be checked, not that there was no damage.
- **Schools** — reads the district polygon's four fields verbatim
  (elementary, intermediate, middle, high). A blank field is reported as blank,
  never inferred.

## Coverage and limits

- **Geography:** Buncombe County only. Asheville, Black Mountain, Weaverville,
  Woodfin, Swannanoa, Fairview, Arden, Candler, Leicester, Barnardsville, and
  the unincorporated county are inside. Everything else is `out-of-scope`.
- **Not a determination.** Flood zones, damage records, and school zones are
  informational. An official flood determination requires an elevation
  certificate and a licensed professional; school assignment must be confirmed
  with Buncombe County Schools; STR eligibility requires the permitting office.
- **Not a brokerage.** This tool does not list, sell, or value property, and has
  no MLS data. Do not use it to produce a property valuation.
- **No permit data.** The county publishes address, parcel, and damage tables,
  not per-address building permits. Rebuild or permit activity cannot be
  reported from these sources and must not be inferred.

## Verify it works

```bash
node scripts/self-test.mjs
```

Offline. Checks the state-plane projection against authoritative reference
values and the honesty rules (error envelope handling, LIKE-wildcard stripping).
19 checks, no network needed. Run it after any edit to `verify.mjs`.

## If something looks wrong

`references/troubleshooting.md` covers the failure modes that actually occur:
timeouts on one source, an address the county files differently, a county GIS
outage, and how to tell a genuine "no record" from a service failure.

## Attribution

If you present these findings to a user, cite the agency named in the panel's
`source` field, not this skill. The data belongs to FEMA and Buncombe County.
