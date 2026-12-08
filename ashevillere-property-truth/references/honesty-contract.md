# The honesty contract

This skill's value is that a user can check it. That only holds if its output
never claims more than a source actually returned.

## The four statuses

| status | Produced by | Report as |
|---|---|---|
| `result` | A real query, real data | The value, with its source |
| `no-match` | A real query, zero rows | "No record found", with the caveat |
| `unavailable` | The query did not succeed | "Could not check", with the agency's URL |
| `out-of-scope` | Address outside Buncombe County | The coverage limit |

## The classification trap

The dangerous mistake is collapsing `no-match` and `unavailable` into "none."

- A timeout on the damage table is **not** "no damage record."
- A 500 from FEMA is **not** "no flood zone."
- An unreadable body is **not** "no school assignment."

Each of those is a failure to check, and the user must be told the check did
not happen. Saying otherwise is fabricating a property finding about a real
address — the exact failure mode this tool was built to avoid.

`verify.mjs` enforces this in one place: an HTTP 200 response carrying an
ArcGIS `{ error }` envelope is treated as a failure, because ArcGIS reports
query errors inside a successful HTTP response. Removing that check would let
a failed query masquerade as an empty result set.

## The negative-result caveat

Even a genuine `no-match` is not proof of absence:

- **Damage:** the dataset reflects what was reported to the county. Unreported
  damage is invisible.
- **Parcel match:** the county files some addresses under a different street
  suffix or town name, so a real property can fail to match.
- **Flood:** no polygon can mean unmapped, not safe.

Always attach the corresponding caveat. It is in the panel message already —
do not strip it.

## What never to invent

- Permit or rebuild activity. The county publishes address, parcel, and damage
  tables, not per-address permits. Any rebuild-activity claim would be invented.
- A flood zone for a point outside the effective map.
- A school assignment inferred from a nearby neighborhood.
- A property valuation, price, or market estimate. This tool has no MLS data and
  no sales feed.
- An STR permit number or a statement that a permit is available.

## Tone

Helene touched real property loss. Keep recovery findings factual and flat. No
dramatic language, no speculation about what a damage record implies about the
current condition of a structure.
