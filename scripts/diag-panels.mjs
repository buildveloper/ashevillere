/** Which resolved panel is missing its disclaimer? */

const BASE = "https://ashevillere.com";

const geo = await fetch(
  `${BASE}/api/geocode?address=${encodeURIComponent("48 Griffing Blvd, Asheville")}`
).then((r) => r.json());

const params = new URLSearchParams({
  lat: String(geo.latitude),
  lon: String(geo.longitude),
  zip: geo.zip ?? "",
  address: geo.matchedAddress ?? "",
});

const data = await fetch(`${BASE}/api/lookup?${params}`).then((r) => r.json());

for (const key of ["flood", "str", "recovery", "schools"]) {
  const p = data[key] ?? {};
  console.log(`\n--- ${key} ---`);
  console.log("status     :", p.status);
  console.log("value      :", p.value ?? "—");
  console.log("source     :", p.source?.label ?? "MISSING");
  console.log("disclaimer :", p.disclaimer ? `${p.disclaimer.slice(0, 70)}…` : "MISSING");
  console.log("message    :", p.message ? `${p.message.slice(0, 90)}…` : "—");
}
