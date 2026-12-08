# Troubleshooting

Failure modes that actually occur, and how to tell them apart.

## One panel is `unavailable` and the others are fine

Normal. The four checks hit three different hosts with independent timeouts
(flood 10 s, schools 3 s, county layers 8–10 s). One slow service does not
affect the others — the skill runs them concurrently and each degrades on its
own.

Tell the user which check did not complete and give them that panel's source URL.
Do not re-run in a loop hoping for a different answer; report it.

## Every panel is `unavailable`

Usually a network or DNS problem on the machine, not an upstream outage. The
script exits with code `1` in this case. Check connectivity first:

```bash
curl -s -o /dev/null -w "%{http_code}\n" https://geocoding.geo.census.gov/geocoder/locations/onelineaddress?address=48+Griffing+Blvd&format=json
```

If that returns `200`, the geocoder is reachable and the problem is specific to
the county hosts.

## Geocode status is `no-match`

The Census geocoder found nothing **and** the county address table found nothing.
Common causes:

- The address is incomplete — try adding the city or ZIP.
- The county files it under a different suffix ("WOODFIN ST" vs "WOODFIN PL") or
  a different town name.
- The street number does not exist.

This is a genuine no-match, not a service failure. Point the user at Buncombe
County GIS to look it up manually.

## Geocode status is `in-scope-unverified`

The Census geocoder matched, but the county boundary service was unreachable, so
county membership could not be confirmed. The lookup proceeds. Say so plainly:
the point is very likely in Buncombe County, but that specific check did not
complete.

## The address resolves but the recovery panel says it could not match a parcel

The county's address-to-parcel table did not find the matched street line even
though the geocoder did. This is common for:

- rural routes and private drives
- addresses the county records under a different town
- new construction not yet in the county table

Do not retry with a fuzzy variant and do not fall back to a nearest-parcel
lookup — a street-centerline point often sits between parcels, and silently
checking a neighbour's damage record is worse than reporting no match. Tell the
user to verify directly with the county.

## Flood returns `no-match`

FEMA returned no polygon at the point. See `flood-zones.md` — this is not zone X
and must not be reported as such.

## Results disagree with another website

Very common, and usually not a bug:

- Portals use licensed commercial flood scores, not the NFHL polygons.
- The effective FIRM may lag a LOMR/LOMA the parcel has on file.
- NC FRIS can differ from the FEMA layer.
- Zoning and jurisdiction change; cached data elsewhere may be stale.

Cite the source the skill read, state its freshness, and point the user at the
agency. Do not adjudicate between two sources on the user's behalf.

## County GIS is down entirely

`gis.buncombecounty.org` occasionally returns 5xx or times out. When it does,
the STR, recovery, and any county rescue paths all degrade to `unavailable`
together — that pattern (several panels down at once, all county-sourced) is the
signature of a county-side outage rather than a user problem. Flood and schools
are hosted elsewhere and may still succeed.

## Checking a response by hand

Every panel result is plain JSON with `--json`, so a specific claim can be
re-derived:

```bash
node scripts/verify.mjs "48 Griffing Blvd, Asheville, NC" --json
```

Then hit the panel's `source.url` directly if a value looks surprising. The
endpoints are all in `data-sources.md`.
