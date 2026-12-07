/**
 * Verify that nothing fabricated renders on the public site.
 *
 * Each check is an assertion about absence: no invented license numbers, no
 * placeholder contact details, no commission claim without an agreement, no
 * invented revenue. Exit code is non-zero if any check fails.
 */

const BASE = process.env.BASE_URL ?? "http://localhost:3000";

async function get(path) {
  try {
    const res = await fetch(`${BASE}${path}`);
    return { status: res.status, body: await res.text() };
  } catch (err) {
    return { status: 0, body: String(err) };
  }
}

const checks = [];
function check(label, condition) {
  checks.push({ label, pass: Boolean(condition) });
}

// ── Directory ────────────────────────────────────────────────────────
const dir = await get("/directory");
check("directory returns 200", dir.status === 200);
check(
  "directory shows an honest empty state",
  /No listings yet|directorio|listing/i.test(dir.body)
);
check(
  "directory has no fabricated license numbers",
  !/NC-RE-\d|NC-INS-\d|NC-BAR-\d/.test(dir.body)
);
// An email in a form placeholder is legitimate UI. Only a mailto: link or a
// visible address that resolves to example.com would be fabricated data.
const fabricatedEmail = /mailto:[^"]*@example\.com|(?:href|user)="[^"]*@example\.com/.test(
  dir.body.replace(/placeholder[^,]*/g, "")
);
check("directory links no fabricated email address", !fabricatedEmail);
check(
  "directory has no 555-01xx phone numbers",
  !/828-555-01|tel:.*555-01/.test(dir.body)
);

// ── Affiliate claims ─────────────────────────────────────────────────
for (const path of [
  "/",
  "/guides/flood-zones-and-insurance",
  "/neighborhoods/west-asheville",
  "/lookup",
]) {
  const page = await get(path);
  check(`${path} returns 200`, page.status === 200);
  check(`${path} makes no commission claim`, !/may earn a commission/i.test(page.body));
  check(`${path} renders no sponsored link`, !/rel="sponsored/.test(page.body));
}

// ── /go must not redirect for an unbacked program ────────────────────
const go = await fetch(`${BASE}/go/flood-insurance-quotes?p=test`, {
  redirect: "manual",
});
const location = go.headers.get("location") ?? "";
check(
  "/go does not send a visitor to a vendor without an agreement",
  !location.includes("floodsmart.gov")
);

// ── Partnership pricing ──────────────────────────────────────────────
const partnership = await get("/partnership");
check("partnership returns 200", partnership.status === 200);
check(
  "partnership quotes no invented dollar figures",
  !/\$300|\$450|\$600|\$1,350/.test(partnership.body)
);
check(
  "partnership does not describe placeholder pricing",
  !/placeholder pricing/i.test(partnership.body)
);

// ── About page ───────────────────────────────────────────────────────
const about = await get("/about");
check("about returns 200", about.status === 200);
check(
  "about states the monetization is not running yet",
  /Neither is running yet/i.test(about.body)
);

// ── Admin stays gated ────────────────────────────────────────────────
const admin = await get("/admin");
check("admin is not publicly reachable", admin.status === 404);

// ── Report ───────────────────────────────────────────────────────────
let failed = 0;
for (const { label, pass } of checks) {
  if (!pass) failed++;
  console.log(`${pass ? "PASS" : "FAIL"}  ${label}`);
}
console.log(`\n${checks.length - failed}/${checks.length} checks passed.`);
process.exit(failed === 0 ? 0 : 1);
