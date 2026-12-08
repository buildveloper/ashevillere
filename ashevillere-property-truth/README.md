# AshevilleRE property truth

Free public-record checks for a single Buncombe County, North Carolina address:

- **Flood zone** — FEMA National Flood Hazard Layer
- **Short-term rental eligibility** — county jurisdiction + zoning, by rule set
- **Hurricane Helene damage record** — county Accela parcel + damage tables
- **School assignment** — county school-district polygons

Every panel cites its source and reports its own failure honestly. No API keys,
no accounts, no paid tier.

## Install

Drop this directory into your agent's skills folder, or unzip the package and
point the agent at `SKILL.md`.

Requires **Node 18 or later**. No npm dependencies, no build step. The only
entry point is `scripts/verify.mjs`.

## Use

```bash
node scripts/verify.mjs "48 Griffing Blvd, Asheville, NC"
node scripts/verify.mjs "287 New Salem Rd, Swannanoa, NC" --json
node scripts/verify.mjs --lat=35.62784 --lon=-82.54348
```

Then run the offline self-test:

```bash
node scripts/self-test.mjs
```

## Coverage

Buncombe County, NC only — Asheville, Black Mountain, Weaverville, Woodfin,
Swannanoa, Fairview, Arden, Candler, Leicester, Barnardsville, and the
unincorporated county. Anything outside returns `out-of-scope`.

## What it deliberately will not do

- Report a failed lookup as a negative finding. `unavailable` means "could not
  check", never "none."
- Claim permit or rebuild activity — the county publishes no per-address permit
  table.
- Value a property or provide market estimates. There is no MLS data here.
- Return a flood zone for a point outside the effective map, or infer a school
  assignment from a nearby area.

See `references/honesty-contract.md` for the full rule and why it matters.

## Layout

```
SKILL.md                       agent instructions
scripts/verify.mjs             the lookup (self-contained, no imports)
scripts/self-test.mjs          19 offline checks: projection + honesty rules
references/data-sources.md     every endpoint, with freshness
references/flood-zones.md      zone code table and what no-match means
references/str-rules.md        the three jurisdictions and their rule sets
references/honesty-contract.md the status model and what never to invent
references/troubleshooting.md  the failures that actually happen
```

## License

MIT. The data belongs to FEMA, Buncombe County, the City of Asheville, and the
U.S. Census Bureau — cite the agency, not this package.

## Not legal or insurance advice

These are public records read at a point in time, not determinations. An official
flood determination needs an elevation certificate and a licensed professional;
school assignment must be confirmed with Buncombe County Schools; STR eligibility
needs the permitting office.
