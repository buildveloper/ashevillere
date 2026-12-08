# Launch and directory checklist

Where AshevilleRE and its agent skill should be submitted, what each needs, and
what has actually been verified.

**Verification status is stated per entry.** "Reachable" means the URL returned
HTTP 200 when checked on 2026-12-08 — it does **not** mean the submit flow,
pricing, or backlink policy has been confirmed. Anything not checked says so.

Do not assert traffic, Domain Rating, or dofollow status for any of these. That
data changes and none of it was verified here.

---

## 1. The Agensi skill listing (the one with an invitation)

Christoper received a direct invitation. This is the highest-value submission
because the audience already installs skills.

- **Where:** https://www.agensi.io/sell — reachable (HTTP 200)
- **Artifact:** `ashevillere-property-truth.zip` (28 KB, 11 files, single top-level folder, `SKILL.md` at its root)
- **Price:** free. Keeps friction at zero and makes the skill a distribution channel for the site. They keep 30%; at $0 that costs nothing.
- **What the form reads from frontmatter:** `name`, `description`, `summary`, `version`, `tags`, `keywords`, `use_cases` — all present in `SKILL.md`.
- **Review:** security scan plus a quality pass, usually within 24 hours per their email.
- **Before uploading:** run `node scripts/self-test.mjs` inside the package (19 checks, offline). It must pass.

### Listing copy to paste

- **Name as it will render:** AshevilleRE Property Truth (Agensi derives this from `ashevillere-property-truth`)
- **Short description:** Free public-record checks for a Buncombe County, NC address — FEMA flood zone, short-term rental eligibility, Helene damage record, and school assignment, each with its source cited.
- **Category:** Real estate / data
- **Tags:** real-estate, property-data, flood-zones, short-term-rentals, north-carolina, public-records

Keep the listing factual. No accuracy claims, no user counts, no testimonials —
none exist yet, and inventing them is the one thing this product cannot do.

Include the limits plainly: Buncombe County only, not an official determination,
not a valuation, no MLS data.

---

## 2. Agent-skill directories

Reachability checked 2026-12-08. Submit the same ZIP or a link to it; each site
has its own form, and several ingest from GitHub instead of an upload.

| Directory | URL | Status | Notes |
|---|---|---|---|
| Agensi | https://www.agensi.io/sell | Reachable, invited | See above. Paid/free marketplace. |
| MCP.Directory | https://mcp.directory/ | Reachable | Lists MCP servers *and* skills. Likely needs a listing request rather than a zip upload — check their submit page. |
| AgenticSkills | https://agenticskills.io/ | Reachable | Readme says it indexes anything that reads `SKILL.md`. Submission method unverified. |
| Skills Directory | https://www.skillsdirectory.com/ | Reachable | Markets security-scanned skills. Submission method and any fee unverified. |
| Claude AI Directory | https://www.claudeai.directory/ | Reachable | Lists MCP servers, skills, agents, prompts. Submission method unverified. |
| MCP Market | https://mcpmarket.com/tools/skills | 429 on check | Rate-limited, not dead — retry in a browser. Hosts paid skill sales. |
| SkillsMP | https://skillsmp.com/ | Reachable | Claims a large index of public `SKILL.md` skills, often scraped from GitHub. If it indexes repos, making the skill folder public on GitHub may be enough. |
| AgentSkillsHub | https://github.com/zhuyansen/agent-skills-hub | GitHub | A curated GitHub list. A PR adding the skill is the usual route. |

**Pragmatic first move:** put the skill in the public GitHub repo (it is MIT and
already written to be shared). Several of these directories index from GitHub,
and the ones that don't will still accept a link.

---

## 3. General AI / product directories (for the site, not the skill)

These list *websites and tools*, so submit `https://ashevillere.com` — not the
skill. Reachability of each submit form was **not** individually verified here;
treat this as a worklist, not a confirmed set.

- There's An AI For That
- Futurepedia
- Toolify
- SaaSHub
- StartupBase
- Product Hunt (a launch, not a listing — needs a screenshot set and a day to monitor)
- AlternativeTo

### Consolidated lists to work from

Rather than re-deriving the long tail, use these maintained lists and pick the
ones that fit a local public-data tool:

- appscribed.com — "150+ AI Tool Directories" (claims 188 links verified live)
- `truvery/ai-tool-directories` on GitHub — 189 hand-checked, July 2026
- submityourai.com — 50+ directories with free/paid notes
- agentlaun.ch — "80 Free AI Directories", claims no backlink required

**Honest framing:** most of these links are `nofollow` and most are low value for
ranking. The real return is referral traffic and being present when someone asks
an assistant about Asheville property data. Do not let directory work displace
content and technical SEO.

---

## 4. Assets to prepare once, reuse everywhere

| Asset | Spec | Status |
|---|---|---|
| Tagline | ≤ 60 chars | Needed |
| Short description | ≤ 160 chars | Can reuse the site meta description |
| Medium description | ≤ 500 chars | Needed |
| Long description | ≤ 1000 chars | Needed |
| Square logo | 512×512 PNG | `ashevillere-mark.svg` exists — needs PNG export |
| OG image | 1200×630 | `public/og/og-image.png` exists |
| Screenshot: hero | Homepage, above the fold | Needed |
| Screenshot: populated lookup | A result with all four panels CHECKED | Needed — capture on a network where FEMA and the county GIS are reachable |
| Screenshot: a guide | e.g. the flood-zones guide | Needed |
| Canonical URL | `https://ashevillere.com` | Exists |

The "populated lookup" screenshot is the important one. A screenshot showing
three UNAVAILABLE panels is honest but sells nothing; capture it from a network
that can reach all four sources.

---

## 5. Order of operations

1. `pnpm build` and `pnpm test` — both must be green before anything is submitted.
2. Deploy, then load `/llms.txt`, `/blog/feed.xml`, and `/sitemap.xml` on the
   deployed URL to confirm they render.
3. Submit the HTML sitemap in Google Search Console and Bing Webmaster Tools.
   Run `pnpm indexnow` after the deploy.
4. Upload the skill to Agensi.
5. Add the skill folder to the public GitHub repo; submit a PR to AgentSkillsHub.
6. Work the skill-directory list in section 2.
7. Work the product-directory list in section 3, lowest effort first.
8. Product Hunt last — it is the only one that needs a coordinated day.

Track each submission's date and live URL in a table here as they go in, so the
same directory is not submitted twice.

---

## What was verified, precisely

- All URLs above returned HTTP 200 on 2026-12-08 except MCP Market, which
  returned 429 (rate limit).
- The Agensi packaging rules, file limits, and frontmatter fields were read from
  their published docs, not assumed.
- The Agent Skills frontmatter constraints (name format, description length)
  were read from the published specification.
- The skill package was built, zipped, extracted to a clean directory, and its
  self-test was run from the extracted copy: 19/19 checks passed.

Not verified: submission flows, review times, fees, backlink attributes, traffic,
and whether any individual directory will accept the listing.
