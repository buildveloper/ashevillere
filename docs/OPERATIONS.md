# Operations

Everything an operator or a future owner needs to run, edit, and hand off this site. Keep this file in sync with `.env.example`.

---

## What this site is

An independent property-information site for Buncombe County, NC. The free address lookup reads FEMA, Buncombe County, and U.S. Census public data and returns flood zone, short-term rental eligibility, Helene recovery context, and school assignment. Around it sit neighborhood guides, market/legal guides, and a directory of independent local businesses.

**It is not a brokerage.** It does not list properties, represent anyone, or negotiate transactions. The operator is not a licensed NC real estate agent or broker.

---

## Stack

| Layer | Choice | Notes |
|---|---|---|
| Framework | Next.js 16 (App Router) | `proxy.ts`, not `middleware.ts` — Next 16 renamed the convention |
| Language | TypeScript, strict | |
| Styling | Tailwind CSS v4 | Tokens in `app/globals.css`; `DESIGN.md` at repo root is the source of truth |
| Database | Drizzle ORM + Turso (libSQL) | There is **no** Convex. Do not add one. |
| Auth | Auth.js v5, Resend magic links | Admin only. No consumer accounts. |
| i18n | next-intl, `localePrefix: "as-needed"` | English at `/`, Spanish at `/es/*` |
| Maps | MapLibre GL JS + OpenFreeMap | No token, no cost |
| Animation | GSAP + ScrollTrigger + Lenis | No second animation library |

---

## Environment variables

Copy `.env.example` to `.env.local` and fill in. On Vercel, set the same names in Project Settings → Environment Variables.

### Required

| Name | What it is |
|---|---|
| `TURSO_DATABASE_URL` | libSQL/Turso connection URL |
| `TURSO_AUTH_TOKEN` | Turso auth token |
| `AUTH_SECRET` | Auth.js secret. Generate: `node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"` |
| `AUTH_RESEND_KEY` | Resend API key. Used for magic links **and** lead notifications **and** newsletter confirmations |
| `EMAIL_FROM` | Verified sender, e.g. `AshevilleRE <magic@ashevillere.com>` |
| `AUTH_TRUST_HOST` | `true` off the production domain |
| `ADMIN_EMAILS` | Comma-separated allowlist for `/admin`. Defaults to `buildveloper@gmail.com` |
| `LEAD_NOTIFICATION_EMAIL` | Where new-lead notifications go. Same as the Resend account owner |
| `IP_HASH_SALT` | Salt for the one-way IP hash stored with leads. Never the raw IP |
| `NEWSLETTER_CONFIRM_SECRET` | Signs confirm/unsubscribe links. Rotating it invalidates outstanding links |

### Optional

| Name | What it is |
|---|---|
| `LOOKUP_PROBE_SECRET` | Lets a probe hit production without writing to `lookup_events` and returns timing headers |
| `INDEXNOW_HOST` | Defaults to `https://ashevillere.com` |
| `DATABASE_PATH` | Override the local SQLite file (default `scripts/db/local.db`) |

**Security:** `.env.local` is gitignored and is never committed. Only `.env.example` is tracked. If you ever suspect a token leaked, rotate it in Turso / Resend / Auth secret immediately.

### Auditing the deployed environment

```bash
node scripts/vercel-env-audit.mjs    # read-only
```

Checks that every variable the app reads is present in production, lists optional ones, and flags leftover variables from earlier builds. Read-only — it never modifies anything.

To add the variables a fresh environment needs:

```bash
node scripts/vercel-env-add.mjs
```

Idempotent: it creates only the missing key/target combinations and never overwrites an existing value. Both scripts read the API token from `vercel-token` in `.env.local`, or `VERCEL_TOKEN` from the environment.

**Note on Vercel variable types.** Values stored as `sensitive` cannot be read back through the API, by design. A `GET` with `decrypt=true` returns an empty string for them, which looks like a missing value but is not. New variables created by the script above use `encrypted`, which stays readable so a future owner can audit the configuration.

---

## Database

```bash
pnpm db:migrate    # apply drizzle/*.sql to Turso (or local file if no TURSO_* set)
pnpm db:seed       # loads affiliate program inventory only; providers and placements are empty
pnpm db:studio     # browse and edit rows
pnpm db:generate   # generate a new migration from db/schema.ts (requires a TTY)
```

`scripts/apply-db.mjs` reads `.env.local` the same way `scripts/seed.mjs` does, so migrate and seed always target the same database.

### Tables

| Table | Purpose |
|---|---|
| `user`, `account`, `session`, `verificationToken` | Auth.js core |
| `sponsors` | Flat-fee placements. `price_cents` is booked revenue. |
| `providers` | Directory listings. `status = active` renders publicly. |
| `leads` | Captured inquiries. **No price/value/commission column, by design.** |
| `affiliate_programs` | Link destinations + disclosure, editable without a deploy |
| `affiliate_clicks` | One row per `/go/[slug]` click |
| `newsletter_subscribers` | Double opt-in. Only `confirmed_at` rows count. |
| `lookup_events` | Anonymous lookup rollups. No address, no coordinates, no IP. |

---

## Day-to-day operations

### Activate a directory listing

The directory ships **empty on purpose**. Listing a business is a factual claim about a real, licensed entity, so nothing appears until you have verified it.

1. Confirm the business exists and that the contact details actually reach it.
2. For agents, brokers, inspectors, and attorneys, look the license number up with the state board — **never transcribe a number you have not checked.**
3. `pnpm db:studio` → `providers` → add the row with `status = "active"`.
4. Set `tier` to `featured` or `spotlight` and `featured_until` to the paid window's end, or leave it `free`.

Seeded placeholder listings were removed because they carried invented license numbers. There is no seed command that recreates them.

### Enable an affiliate program

Nothing renders, and `/go/[slug]` refuses to redirect, until a program has a **real agreement**. The `partnered` flag gates this.

1. Join the vendor's affiliate program and obtain your tracking URL.
2. `pnpm db:studio` → `affiliate_programs`.
3. Set `url_template` to the real tracking URL (keep `{subid}` if the vendor supports it).
4. Set `disclosure` to a sentence that is true — e.g. "We earn a commission if you buy through this link."
5. Set `partnered = 1`.

Until step 5, no block renders and no commission claim appears anywhere. That gate exists because the disclosure text asserts a material connection; showing it without an agreement would be a false statement to the reader.

### Add or change a placement

A placement row carries a booked fee that the admin reports as revenue, so only create one for a real agreement.

1. `pnpm db:studio` → `sponsors`
2. Set `active_from` / `active_to` (inclusive ISO dates) and `price_cents` (the actual agreed flat fee)
3. Set `tier` to `spotlight`, `featured`, or `directory`
4. Set `contact_name` and `contact_email` to the real counterparty
5. Optionally set `provider_id` to deep-link to a directory profile

The placement disappears from the site and from booked revenue the day `active_to` passes.

### Change an affiliate destination

`pnpm db:studio` → `affiliate_programs`. Edit `url_template` and `priority`. The `/go/[slug]` route reads the database first and falls back to the shipped defaults in `lib/affiliates.ts`, so a change takes effect without a deploy.

Keep `{subid}` in the template if the vendor supports it — that is how a conversion gets attributed back to this site.

### Change the admin email

Set `ADMIN_EMAILS` in the environment (comma-separated) and redeploy. There is no role table to migrate, which is deliberate.

### Set or reset the admin password

```bash
pnpm admin:set-password
```

- Reads the email from the first entry in `ADMIN_EMAILS`.
- Reads the password from stdin, hidden, never from an argument (which would land in shell history).
- Creates the user row if it does not exist, since the allowlist is configuration rather than data.
- Clears any lockout.
- Prints only the target address and which database it wrote to.

**This is the only reset flow.** There is no set-password web endpoint, because one would be an attack surface for the single credential that guards every lead and every export. Forgotten password = re-run the script.

**There is no signup page.** Access is limited to the allowlist. `/login` accepts a password (primary) or a magic link (fallback).

### Sign-in security model

| Control | Where | Notes |
|---|---|---|
| Email + password | `auth.ts` credentials provider | bcrypt cost 12, 12-character minimum |
| Magic link | `auth.ts` Resend provider | Fallback and recovery path |
| Per-account lockout | `lib/password.ts` + `user.locked_until` | 5 failures → 15 minutes, in the database |
| Per-IP HTTP limit | `app/api/auth/[...nextauth]/route.ts` | 10 magic-link sends or 20 password attempts per minute |
| Allowlist | `ADMIN_EMAILS` | A valid password for a non-allowlisted email grants nothing |

Two things to know before changing any of this:

1. **The rate limiter must stay in the route handler, not the proxy.** It lived in `proxy.ts` twice and never worked — the proxy runs on the edge runtime where `@libsql/client` cannot load, so the import fails silently.
2. **Credentials requires JWT sessions.** Switching `session.strategy` to `"database"` silently breaks password sign-in.

If you lose access entirely: run `pnpm admin:set-password`, then sign in. That same script clears a lockout.

### Export data

Sign in at `/login` with an allowlisted address, then open `/admin/reports`.

| Export | Contents |
|---|---|
| Leads | Every lead with contact details, source, status |
| Clicks | Every affiliate click with program and placement |
| Placements | Every placement with window and flat fee |
| Subscribers | Every subscriber with confirmed/pending state |
| Lookups | Lookup volume aggregated by ZIP (last 90 days) |

All CSVs are UTF-8 with a BOM and RFC 4180 quoting, so Excel and Sheets open them correctly.

### Run a content change

Neighborhoods, guides, FAQs, and blog posts live in `lib/content/*.ts` as typed arrays. Edit the module, run `pnpm build`, deploy. They are statically generated, so there is no CMS and no runtime database read.

To add Spanish to a guide, populate its `es` object. Without one, the `/es` route renders the English body under a visible language notice — never a machine translation.

Run `pnpm i18n:status` to see current coverage. It reports message-catalog key parity between `en.json` and `es.json` (fails the command if they diverge) and the count of content items with a Spanish body, per module. Missing content is reported as a backlog; it does not fail.

The flood, STR, recovery, and schools panel copy stays English on `/es` on purpose. Those strings are the legal disclaimers and the data claims they qualify; machine- or ad-hoc translating them would misstate them. A Spanish visitor sees `LanguageNotice` on the results surface explaining the gap.

---

## Indexable property pages

`/property/[slug]` server-renders the four panels so the data is in the HTML rather than behind an XHR. `revalidate = 21600` (6 hours) keeps it from hitting FEMA and the county GIS per request.

**The indexability gate is in `lib/property-page.ts` and is not negotiable.** A page is indexable only when the geocode landed `in-scope` **and** all four panels returned `result`. Anything else renders honestly (unavailable states plus official-source links) but carries `robots: noindex, follow`. This is deliberate: submitting hundreds of 200-status pages with no substantive data is the "plausible-looking placeholder" failure the product is built against.

`PROPERTIES` in `lib/content/properties.ts` ships **empty**. It controls sitemap submission, not correctness — the page gate protects indexing independently. To add an entry, verify the address first:

1. Look the address up in the county's own records and confirm the parcel exists:
   `https://gis.buncombecounty.org/arcgis/rest/services/Accela/MapServer/4/query?where=UPPER(FullAddress) LIKE '%<NUMBER> <STREET>%'&outFields=ParcelNumber,FullAddress&f=json`
2. Run the lookup against a deployed preview and confirm all four panels report `result`, not `unavailable`.
3. Only then add `{ slug, address, verifiedOn, officialSourceUrl }`. The `verifiedOn` date is the day you actually checked — never a placeholder.

A page whose live data degrades removes itself from the index on its next revalidation. No manual cleanup needed.

---

## Redirects

All redirect rules live in `lib/redirects.ts` and are returned by `next.config.ts`.

- Every rule points straight at a final page that returns 200 in one hop. Never point an old URL at another redirecting URL — that is how Search Console ends up reporting "Redirect error".
- The retired Pro tier is matched as a wildcard: `/pro` and every `/pro/*` subpath redirect to `/methodology` (and `/es/pro/*` to `/es/methodology`).
- Pre-rebuild URLs with a genuine current equivalent are in `LEGACY_REDIRECTS`. Removed pages with no replacement are left as 404s on purpose; do not redirect them to an unrelated page, which would create a soft 404.
- `www.ashevillere.com` 308s to the apex host.
- `localePrefix: "as-needed"` must not change. Crawlers skip locale-based redirects; they reach the Spanish tree only through explicit `/es` URLs and hreflang.

When Search Console reports a redirect error, pull the affected URL from Page indexing → Redirect error, trace it with `curl.exe -sSIL --max-redirs 10` under a Googlebot user agent and no Accept-Language header, compare it with the four documented triggers (loop, chain too long, over-long URL, bad/empty URL), then validate the fix in Search Console after deploy.

---

## The Agensi skill package

`ashevillere-property-truth/` is a standalone agent skill published on Agensi. `ashevillere-property-truth.zip` is the upload artifact (single top-level folder, `SKILL.md` at its root).

It is a **port**, not a build output — `scripts/verify.mjs` is plain Node 18 with no imports and no dependencies, so it runs on a buyer's machine without this app. That duplication is the main maintenance hazard. When you change any of the following in `lib/`, change the matching logic in the skill in the same commit:

| App source | Skill copy |
|---|---|
| `lib/flood.ts` `ZONE_LABELS`, `SFHA_ZONES` | `scripts/verify.mjs` constants + `references/flood-zones.md` |
| `lib/str.ts` `RESORT_DISTRICTS`, `RESIDENTIAL_DISTRICTS`, `applyStrRules` | `scripts/verify.mjs` + `references/str-rules.md` |
| `lib/recovery.ts` `streetSignature`, `matchCountyAddress`, `sanitizeAddressInput` | `scripts/verify.mjs` |
| `lib/schools.ts` `buildSchoolMessage` | `scripts/verify.mjs` `schoolsPanel` |
| `lib/geocode.ts` state-plane transform | `scripts/verify.mjs` inline inverse LCC |
| `lib/sources.ts` | `references/data-sources.md` |

The app is the source of truth. If they diverge, fix the skill — never the app — unless the app is wrong.

Two rules the skill must never lose, because they are what make it safe:

1. An HTTP 200 carrying an ArcGIS `{ error }` envelope is a **failure**, not an empty result.
2. `%` and `_` are stripped from addresses before they reach a `where` clause; they are LIKE wildcards and would widen a match to a different parcel.

Before re-uploading, from the skill directory:

```bash
node scripts/self-test.mjs      # 19 offline checks: projection + honesty rules
```

Then re-zip and confirm the archive has a single top-level folder with `SKILL.md` at its root.

---

## Marketplaces and directories

`docs/launch-checklist.md` tracks the AI/agent directories the site and the skill are listed in, with what each requires. Update it when a listing goes live so the same directory is not submitted twice.



---

## Localization

`localePrefix: "as-needed"` means **English is the bare root** and Spanish is `/es/*`. Changing this would move every indexed URL — do not change it without a deliberate redirect plan.

### Automatic locale detection

`proxy.ts` sends a first-time visitor to `/es` when:

- their `Accept-Language` header prefers Spanish, **or**
- they are in a Spanish-speaking country by IP **and** their browser did not ask for English.

It never does so when:

- a locale cookie is already set (an explicit choice always wins),
- the request is a crawler (IP-redirecting bots is a documented way to make `/es` unfindable),
- the path is already under `/es`.

Crawlers are excluded via a user-agent pattern. If you add a new major crawler, add it to `BOT_PATTERN` in `lib/locale-detect.ts`.

**This is language detection, not machine translation.** The Spanish copy is written, not generated. Auto-translating flood data or legal disclaimers would fabricate content.

---

## Compliance constraints

These are not style preferences. Breaking them is a legal or editorial failure.

1. **No compensation tied to a lead, referral, or transaction.** NC G.S. 93A-2(a) / 93A-6(a)(9) prohibits an unlicensed party from being paid for referring a client to a licensed broker. Revenue is booked on `sponsors.price_cents` (flat fee). A lead row has no price field and must never gain one. `lib/reports.test.ts` asserts this.

2. **No fabricated data.** Every data panel shows the source and last-updated date, or says the source is unavailable. Neighborhood price context is qualitative with an explicit "not an appraisal" note. Admin analytics report zero, never a projection.

3. **No invented businesses, license numbers, or credentials.** A directory listing asserts that a real, licensed entity exists. Verified only — the seed ships empty for this reason.

4. **No commission claim without an agreement.** The `partnered` flag gates both the rendered affiliate block and the `/go` redirect. `lib/affiliates.test.ts` asserts that nothing ships partnered.

5. **No MLS listings.** Displaying individual listings requires a LOTSAR data license this project does not have. Public records only.

6. **Disclaimers are mandatory** on every flood/STR/recovery surface, every guide, and in the footer. See `docs/rebuild-spec.md`.

7. **`prefers-reduced-motion` is respected** everywhere, including the map.

### Checking for regressions

```bash
node scripts/verify-honest.mjs     # against a running server
```

Asserts that no fabricated license number, placeholder contact detail, invented dollar figure, or unbacked commission claim appears on the public pages. Run it after any content or seed change.

---

## Deployment

Vercel. `vercel.json` carries the CSP, HSTS, and security headers, and allowlists the government GIS hosts and OpenFreeMap in `connect-src`.

```bash
pnpm db:migrate     # against Turso, before deploying
pnpm build          # must pass
git push            # Vercel deploys the branch
pnpm indexnow       # after deploy, submit URLs to IndexNow
```

If you add a new external data host, add it to both `connect-src` in `vercel.json` and `img-src` if it serves images, or the browser will block the request.

---

## What a buyer is acquiring

- A working free data tool with no paid dependency. Every source is a public agency.
- Independently recorded demand data: leads, affiliate clicks, lookup volume — all in the database, all exportable, none dependent on an analytics vendor.
- Flat-fee placement inventory with real booked revenue and expiry dates.
- A confirmed, double opt-in email list.
- Typed, documented content for 18 neighborhoods, 9 guides, and 8 blog posts.
- 340+ tests covering the data layer, the compliance rules, and the content invariants.

Handover steps: transfer the Turso database (or its token), the Resend account and sending domain, the Vercel project, and the domain. Update `ADMIN_EMAILS`, rotate `AUTH_SECRET`, `IP_HASH_SALT`, and `NEWSLETTER_CONFIRM_SECRET`, and the new owner is running.
