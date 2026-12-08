# Expected output

Captured verbatim from real runs. Nothing here is illustrative or edited.

## Why three panels show UNAVAILABLE in the capture below

The machine this was captured on could not reach `gis.buncombecounty.org` or
`hazards.fema.gov` (egress restrictions in that sandbox), while
`gis.ashevillenc.gov` and the Census geocoder were reachable. That is a network
condition of the capture environment, **not** a defect: the script reported each
unreachable source honestly instead of inventing a flood zone or a damage record.

This output is kept as the example precisely *because* it shows the contract
working. A tool that silently filled those panels in would be unsafe to use.

On an unrestricted network all four panels return `CHECKED` or an honest
`NO MATCH`. Re-run `node scripts/verify.mjs "<address>"` to see current values —
the point of this file is the *shape* and the *status semantics*, not the
particulars of one run.

## Command

```bash
node scripts/verify.mjs "48 Griffing Blvd, Asheville, NC"
```

## Output

```
ASHEVILLERE PROPERTY TRUTH — Buncombe County, NC
Address: 48 Griffing Blvd, Asheville, NC
Matched: 48 GRIFFING BLVD, ASHEVILLE, NC, 28804
Point:   35.62784, -82.54348  ZIP 28804
Geocode: in-scope-unverified
         Buncombe County's boundary service was unreachable, so county membership could not be confirmed.

── FLOOD ZONE ──────────────────────────────────── UNAVAILABLE
   FEMA's flood map service did not respond (network). No zone is being claimed.
   Source: FEMA National Flood Hazard Layer — https://www.fema.gov/flood-maps/national-flood-hazard-layer (Current effective FIRMs)

── STR ELIGIBILITY ─────────────────────────────── UNAVAILABLE
   Buncombe County's jurisdiction layer did not respond (timeout). Eligibility is not being claimed.
   Source: Buncombe County GIS — jurisdiction — https://gis.buncombecounty.org (County-maintained)

── HELENE RECOVERY ─────────────────────────────── UNAVAILABLE
   Buncombe County's parcel records did not respond. No record is being claimed either way.
   Source: Buncombe Co. open data — Helene damage parcels — https://data.buncombenc.gov/ (County-maintained)

── SCHOOL ASSIGNMENT ───────────────────────────── CHECKED
   Elementary: ASHEVILLE CITY. Middle: ASHEVILLE MIDDLE. High: ASHEVILLE HIGH. No intermediate name published for this point. Attendance zones change — verify with Buncombe County Schools before relying on it.
   Source: Buncombe County school districts (City of Asheville mirror) — https://gis.ashevillenc.gov/server/rest/services/Boundaries/BuncombeCountySchoolDistricts/FeatureServer/8 (No edit date published by the mirror)

Every panel above reports only what its source returned. UNAVAILABLE means the
source did not answer — it is not a negative finding. Verify anything you rely on
with the cited agency. This is not legal, insurance, or financial advice.
```

## What each line demonstrates

- **`Geocode: in-scope-unverified`** — the address matched, the county boundary
  service did not answer, so county membership is stated as unconfirmed rather
  than assumed. The lookup still runs.
- **`UNAVAILABLE` + a stated reason** — each failure names the source's failure
  mode (`network`, `timeout`) and explicitly says no value is being claimed.
- **`CHECKED` + a real value** — the school panel actually succeeded, and the
  blank `intermediate` field is reported as blank rather than inferred.
- **A citation on every panel, including failures** — so a user can verify
  manually when the tool could not.
- **The footer restates the contract** — "UNAVAILABLE means the source did not
  answer — it is not a negative finding."

## The JSON form

```bash
node scripts/verify.mjs "48 Griffing Blvd, Asheville, NC" --json
```

```json
{
  "address": "48 Griffing Blvd, Asheville, NC",
  "geocode": {
    "status": "in-scope-unverified",
    "matchedAddress": "48 GRIFFING BLVD, ASHEVILLE, NC, 28804",
    "latitude": 35.627842303875,
    "longitude": -82.543478974663,
    "zip": "28804",
    "city": "ASHEVILLE",
    "message": "Buncombe County's boundary service was unreachable, so county membership could not be confirmed."
  },
  "panels": {
    "flood": {
      "status": "unavailable",
      "message": "FEMA's flood map service did not respond (network). No zone is being claimed.",
      "source": {
        "label": "FEMA National Flood Hazard Layer",
        "url": "https://www.fema.gov/flood-maps/national-flood-hazard-layer",
        "lastUpdated": "Current effective FIRMs"
      },
      "disclaimer": "Public-record information only. Not an official determination, not legal or insurance advice. Verify with the cited agency before relying on it."
    },
    "str": {
      "status": "unavailable",
      "message": "Buncombe County's jurisdiction layer did not respond (timeout). Eligibility is not being claimed.",
      "source": {
        "label": "Buncombe County GIS — jurisdiction",
        "url": "https://gis.buncombecounty.org",
        "lastUpdated": "County-maintained"
      },
      "disclaimer": "Public-record information only. Not an official determination, not legal or insurance advice. Verify with the cited agency before relying on it."
    },
    "recovery": {
      "status": "unavailable",
      "message": "Buncombe County's parcel records did not respond. No record is being claimed either way.",
      "source": {
        "label": "Buncombe Co. open data — Helene damage parcels",
        "url": "https://data.buncombenc.gov/",
        "lastUpdated": "County-maintained"
      },
      "disclaimer": "Public-record information only. Not an official determination, not legal or insurance advice. Verify with the cited agency before relying on it."
    },
    "schools": {
      "status": "result",
      "message": "Elementary: ASHEVILLE CITY. Middle: ASHEVILLE MIDDLE. High: ASHEVILLE HIGH. No intermediate name published for this point. Attendance zones change — verify with Buncombe County Schools before relying on it.",
      "source": {
        "label": "Buncombe County school districts (City of Asheville mirror)",
        "url": "https://gis.ashevillenc.gov/server/rest/services/Boundaries/BuncombeCountySchoolDistricts/FeatureServer/8",
        "lastUpdated": "No edit date published by the mirror"
      },
      "disclaimer": "Public-record information only. Not an official determination, not legal or insurance advice. Verify with the cited agency before relying on it."
    }
  }
}
```

Branch on `panels[key].status`, never on the wording of `message`.

## Usage error

```bash
node scripts/verify.mjs
```

```
Usage: node scripts/verify.mjs "<street address, city, NC>"
       node scripts/verify.mjs --lat=<lat> --lon=<lon> [--address="<matched address>"] [--json]
```

Exit code `2`.
