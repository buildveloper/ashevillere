/**
 * Production end-to-end verification.
 *
 * Checks the deployed site the way a visitor and a search engine would, then
 * checks that the operational paths actually work: the lookup returns real
 * data, redirects resolve, admin is gated, and no fabricated content shipped.
 *
 * Read-only except for one lead submission and one newsletter signup, which are
 * labelled with a test address so they are easy to identify afterwards.
 */

const BASE = "https://ashevillere.com";
let pass = 0;
let fail = 0;
const failures = [];

function check(label, condition, detail = "") {
  if (condition) {
    pass++;
    console.log(`PASS  ${label}${detail ? `  (${detail})` : ""}`);
  } else {
    fail++;
    failures.push(label);
    console.log(`FAIL  ${label}${detail ? `  (${detail})` : ""}`);
  }
}

async function page(path) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "cache-control": "no-cache" },
  });
  return { status: res.status, body: await res.text(), headers: res.headers };
}

console.log("=== PAGES ===\n");

const routes = [
  ["/", "home"],
  ["/lookup", "lookup"],
  ["/neighborhoods", "neighborhoods index"],
  ["/neighborhoods/west-asheville", "neighborhood detail"],
  ["/guides", "guides index"],
  ["/guides/flood-zones-and-insurance", "guide detail"],
  ["/directory", "directory"],
  ["/blog", "blog index"],
  ["/methodology", "methodology"],
  ["/about", "about"],
  ["/contact", "contact"],
  ["/partnership", "partnership"],
  ["/privacy", "privacy"],
  ["/terms", "terms"],
  ["/es", "Spanish home"],
  ["/es/guides/flood-zones-and-insurance", "Spanish guide"],
  ["/sitemap.xml", "sitemap"],
  ["/robots.txt", "robots"],
];

const bodies = {};
for (const [path, label] of routes) {
  const p = await page(path);
  bodies[path] = p.body;
  check(`${label} (${path}) responds 200`, p.status === 200, String(p.status));
}

console.log("\n=== SEO ===\n");

const home = bodies["/"];
check("home is server-painted with an H1", /<h1[^>]*>/.test(home));
check("home carries JSON-LD", home.includes("application/ld+json"));
check("home has exactly one canonical", (home.match(/rel="canonical"/g) ?? []).length === 1);
check("home has hreflang alternates", /hrefLang="es"/i.test(home));
check("home has an OG image", home.includes("/og/og-image.png"));
check("Spanish home declares lang=es", /lang="es"/.test(bodies["/es"]));

const nb = bodies["/neighborhoods/west-asheville"];
check("neighborhood page has Place schema", nb.includes('"@type":"Place"'));
check("neighborhood page has FAQPage schema", nb.includes('"@type":"FAQPage"'));
check("neighborhood page carries the appraisal disclaimer", /not an appraisal/i.test(nb));

const guide = bodies["/guides/flood-zones-and-insurance"];
check("guide renders a comparison table", /<table/.test(guide));
check("guide lists cited sources", /Sources/.test(guide));
check(
  "Spanish guide renders Spanish copy",
  /zonas de inundaci/i.test(bodies["/es/guides/flood-zones-and-insurance"])
);

const sitemap = bodies["/sitemap.xml"];
check("sitemap is valid XML", sitemap.trimStart().startsWith('<?xml'));
check("sitemap has hreflang alternates", sitemap.includes("hreflang"));
const sitemapCount = (sitemap.match(/<url>/g) ?? []).length;
check("sitemap lists many pages", sitemapCount > 40, `${sitemapCount} urls`);

const robots = bodies["/robots.txt"];
check("robots disallows /admin", robots.includes("/admin"));
check("robots disallows /go/", robots.includes("/go/"));

console.log("\n=== RETIRED PRO ===\n");

for (const path of ["/pro", "/pro/dashboard", "/es/pro"]) {
  const res = await fetch(`${BASE}${path}`, { redirect: "manual" });
  const loc = res.headers.get("location") ?? "";
  check(
    `${path} redirects permanently`,
    res.status === 308 && loc.includes("methodology"),
    `${res.status} -> ${loc.replace(BASE, "")}`
  );
}

console.log("\n=== NO FABRICATED CONTENT ===\n");

const all = Object.values(bodies).join("\n");
check("no fabricated license numbers", !/NC-RE-\d|NC-INS-\d|NC-BAR-\d/.test(all));
check("no placeholder phone numbers", !/828-555-01/.test(all));
check("no example.com mailto links", !/mailto:[^"]*@example\.com/i.test(all));
check("no unbacked commission claims", !/may earn a commission/i.test(all));
check("no sponsored rel without a partner", !/rel="sponsored/.test(all));

const dir = bodies["/directory"];
check("directory shows an honest empty state", /No listings yet/i.test(dir));

console.log("\n=== ADMIN GATING ===\n");

const admin = await fetch(`${BASE}/admin`, { redirect: "manual" });
check("anonymous /admin is not accessible", admin.status === 404, String(admin.status));

const exp = await fetch(`${BASE}/api/admin/export/leads`, { redirect: "manual" });
check("anonymous lead export is not accessible", exp.status === 404, String(exp.status));

console.log("\n=== LIVE LOOKUP ===\n");

// Geocode a known-good address, then run the full lookup the way the UI does.
const geo = await fetch(
  `${BASE}/api/geocode?address=${encodeURIComponent("48 Griffing Blvd, Asheville")}`
);
const geoData = await geo.json();
check("geocode resolves an Asheville address", geoData.status === "in-scope", geoData.status);

if (geoData.status === "in-scope") {
  const params = new URLSearchParams({
    lat: String(geoData.latitude),
    lon: String(geoData.longitude),
    zip: geoData.zip ?? "",
    address: geoData.matchedAddress ?? "",
  });
  const lk = await fetch(`${BASE}/api/lookup?${params}`);
  const lkData = await lk.json();

  for (const key of ["flood", "str", "recovery", "schools"]) {
    const panel = lkData[key];
    check(
      `lookup ${key} panel resolved`,
      panel && (panel.status === "result" || panel.status === "unavailable"),
      panel?.status
    );
  }
  check(
    "flood panel returned a real zone",
    lkData.flood?.status === "result",
    lkData.flood?.value
  );
  check(
    "every resolved panel cites a source",
    ["flood", "str", "recovery", "schools"].every((k) => {
      const p = lkData[k];
      return p?.status !== "result" || Boolean(p.source?.label && p.source?.url);
    })
  );
  check(
    "every resolved panel carries a disclaimer",
    ["flood", "str", "recovery", "schools"].every((k) => {
      const p = lkData[k];
      return p?.status !== "result" || Boolean(p.disclaimer);
    })
  );
}

console.log("\n=== LEAD CAPTURE ===\n");

const leadRes = await fetch(`${BASE}/api/lead`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    email: "e2e-verify@ashevillere.com",
    name: "Production verification",
    message:
      "Automated end-to-end check after the rebuild deploy. Safe to delete.",
    source: "footer_contact",
    consent: true,
  }),
});
const leadBody = await leadRes.json().catch(() => ({}));
check(
  "lead submission is accepted and persisted",
  leadRes.status === 200 && leadBody.ok === true,
  `${leadRes.status} ${JSON.stringify(leadBody)}`
);

const badLead = await fetch(`${BASE}/api/lead`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email: "not-an-email", source: "guide" }),
});
check("invalid lead is rejected", badLead.status === 400, String(badLead.status));

console.log("\n=== AFFILIATE GATE ===\n");

const go = await fetch(`${BASE}/go/flood-insurance-quotes?p=e2e`, {
  redirect: "manual",
});
const goLoc = go.headers.get("location") ?? "";
check(
  "unpartnered affiliate does not redirect to the vendor",
  !goLoc.includes("floodsmart.gov"),
  goLoc.replace(BASE, "") || "(no location)"
);

console.log(`\n${"=".repeat(50)}`);
console.log(`${pass} passed, ${fail} failed`);
if (fail > 0) {
  console.log(`\nFailures:\n${failures.map((f) => `  - ${f}`).join("\n")}`);
}
process.exit(fail === 0 ? 0 : 1);
