# AGENTS.md

## What this project is
AshevilleRE — a hyperlocal property-truth and real estate resource site for Buncombe County, NC. The core feature is an address lookup returning flood risk, short-term rental (STR) eligibility, Hurricane Helene recovery context, and school assignment, built entirely on free public data. Around it: neighborhood guides, market/legal guides, and a flat-fee provider directory. Full feature spec: `docs/rebuild-spec.md`. Full visual/motion system: `DESIGN.md` (repo root). Operational handover: `docs/OPERATIONS.md`. This file is about how to work in the repo — not what to build.

Note: this is a ground-up rebuild from an empty scaffold. The previous codebase was intentionally archived and wiped — there is nothing to migrate or reference from it. Build fresh, on a branch, without touching the live production domain until it's explicitly ready to replace what's currently there.

## Setup
- `pnpm install`
- `pnpm dev` for local development
- No paid API keys required. All data sources (FEMA, NC flood mapping, Buncombe County GIS, US Census geocoder) are free and public — exact endpoints are in `docs/rebuild-spec.md`.

## Build, lint, test
- Run `pnpm build` before considering any task finished.
- Run `pnpm lint` and fix errors (warnings are a judgment call).
- If TypeScript is configured, run the typecheck script too.
- Run `pnpm test` — 393 tests currently, all must stay green. If a change touches parcel resolution, geocoding, or any rule-based logic (flood, STR, recovery, affiliate attribution, lead routing), add or update tests in the same commit, not after.
- `pnpm i18n:status` reports Spanish coverage: message-catalog key parity (fails on divergence) plus per-module content counts. Use it before and after any translation work.
- `node ashevillere-property-truth/scripts/self-test.mjs` — 19 offline checks for the Agensi skill package. Run it after any change to the skill's `verify.mjs`. See `docs/OPERATIONS.md` for the app↔skill parity table.

## Stack and conventions
- Next.js (App Router), TypeScript, scaffolded fresh via `create-next-app` — this is a ground-up rebuild, not an extension of prior code.
- Data: Drizzle ORM against Turso (libSQL). Auth is Auth.js v5 magic links via Resend. There is no Convex — don't add one.
- i18n: `next-intl` with `localePrefix: "as-needed"` — English at `/`, Spanish at `/es/*`. Never change the prefix mode without an explicit decision, because it would break every existing canonical URL.
- Styling: Tailwind CSS v4 with the design tokens from `DESIGN.md` as theme values (colors, fonts, spacing) rather than hardcoded utility classes with raw hex/px values. Don't introduce a second styling system alongside it.
- Motion: GSAP + ScrollTrigger for scroll-driven animation, Lenis for smooth scroll. Current package is `lenis` with the `lenis/react` import — not `@studio-freight/react-lenis`, which is deprecated. Don't add a second animation library (Framer Motion, anime.js, AOS) on top of these.
- Maps: MapLibre GL JS + OpenFreeMap. No Mapbox token — the budget is $0.
- Design tokens, type scale, and motion timing live in `DESIGN.md` — pull values from there rather than inventing new ones inline.

## Hard constraints (do not violate)
- No paid dependencies or API keys without flagging it to the user first — this project has a $0 infrastructure budget.
- Never fetch, cache, or display live individual MLS listings. That requires a data license through the Land of the Sky Association of REALTORS (LOTSAR) that this project doesn't have. Public records only.
- Every panel showing flood/STR/recovery data must display a visible source + last-updated citation and the required disclaimer (see `docs/rebuild-spec.md`) — don't ship a data panel without both.
- Respect `prefers-reduced-motion` on every animation added, no exceptions.
- **No compensation tied to a lead, referral, or transaction.** NC G.S. 93A-2(a) / 93A-6(a)(9) makes paying an unlicensed party for referring a client to a licensed broker illegal on both sides. Monetization is flat-fee placement only. Never add a price, value, or outcome field to a lead row.
- **No fabricated data, ever.** If a source is unreachable, the UI says so and links to the official source. This applies to lookup panels, neighborhood price context, and admin analytics alike.
- **No invented businesses, license numbers, or signals.** A directory listing asserts a real licensed entity exists; a commission disclosure asserts a real agreement. Both are gated in code (`providers.status`, `affiliate_programs.partnered`). Never ship a plausible-looking placeholder — an empty state is correct, a fake listing is not.
- Never remove, disable, or architecturally replace a feature outside what the current prompt explicitly scopes — including something that appears broken or not worth the cost. If something seems like it should be cut or changed beyond scope, stop, report exactly what you found and why, and propose the change. Wait for it to be confirmed before acting on it. This applies even under `--yolo`/background mode — autonomy on execution within scope is not the same as authority to change scope.

## Commits
- Imperative mood, one line: `Add FEMA flood zone lookup to address panel`.
- Keep each PR scoped to one phase/feature at a time rather than mixing unrelated changes.