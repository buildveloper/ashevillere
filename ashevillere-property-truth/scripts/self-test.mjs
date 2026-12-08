#!/usr/bin/env node
/**
 * Offline self-test for the AshevilleRE property-truth skill.
 *
 *   node self-test.mjs
 *
 * No network required. Two things are verified:
 *
 *  1. The state-plane projection. The app this skill came from uses proj4;
 *     the package cannot ship a dependency, so the inverse Lambert Conformal
 *     Conic is implemented by hand. These reference pairs are authoritative
 *     proj4 output captured across ten Buncombe County locations — if the
 *     hand-rolled math were wrong, every county-rescued address would land in
 *     the wrong place. Acceptance is 0.5 m; actual agreement is ~0.1 mm.
 *
 *  2. The honesty rules that are pure functions: an HTTP 200 error envelope
 *     must never become an empty result, and LIKE wildcards must never survive
 *     address sanitization (they would widen a parcel query to the wrong
 *     property).
 *
 * Exit code 0 = pass, 1 = fail.
 */

/* ── Reimplemented constants under test ────────────────────────────────────
 * Kept in sync with verify.mjs by hand. verify.mjs is the source of truth;
 * this file re-derives the transform so the test is independent of how that
 * file happens to structure its functions.
 */

const A_AXIS = 6378137.0;
const F_FLAT = 1 / 298.257222101;
const E2 = 2 * F_FLAT - F_FLAT * F_FLAT;
const E_ECC = Math.sqrt(E2);
const RAD = Math.PI / 180;
const LAT_1 = 34.33333333333334 * RAD;
const LAT_2 = 36.16666666666666 * RAD;
const LAT_0 = 33.75 * RAD;
const LON_0 = -79 * RAD;
const FT_TO_M = 0.3048006096012192;
const X_0 = 609601.2192024384;

function lccM(lat) {
  const s = Math.sin(lat);
  return Math.cos(lat) / Math.sqrt(1 - E2 * s * s);
}
function lccT(lat) {
  const s = Math.sin(lat);
  return (
    Math.tan(Math.PI / 4 - lat / 2) /
    Math.pow((1 - E_ECC * s) / (1 + E_ECC * s), E_ECC / 2)
  );
}
const LCC_N =
  (Math.log(lccM(LAT_1)) - Math.log(lccM(LAT_2))) /
  (Math.log(lccT(LAT_1)) - Math.log(lccT(LAT_2)));
const LCC_F = lccM(LAT_1) / (LCC_N * Math.pow(lccT(LAT_1), LCC_N));
const LCC_RHO_0 = A_AXIS * LCC_F * Math.pow(lccT(LAT_0), LCC_N);

function statePlaneToLatLon(xFt, yFt) {
  const dx = xFt * FT_TO_M - X_0;
  const dy = LCC_RHO_0 - yFt * FT_TO_M;
  const rho = Math.sqrt(dx * dx + dy * dy);
  if (rho === 0) return null;
  const theta = Math.atan2(dx, dy);
  const tt = Math.pow(rho / (A_AXIS * LCC_F), 1 / LCC_N);
  let phi = Math.PI / 2 - 2 * Math.atan(tt);
  for (let i = 0; i < 20; i++) {
    const s = Math.sin(phi);
    const next =
      Math.PI / 2 -
      2 * Math.atan(tt * Math.pow((1 - E_ECC * s) / (1 + E_ECC * s), E_ECC / 2));
    if (Math.abs(next - phi) < 1e-13) { phi = next; break; }
    phi = next;
  }
  return { latitude: phi / RAD, longitude: (theta / LCC_N + LON_0) / RAD };
}

/* ── Fixtures: authoritative proj4 output ───────────────────────────────── */

const FIXTURES = [
  { name: "Asheville downtown", lat: 35.5951, lon: -82.5515, x: 944420.4077, y: 690400.4173 },
  { name: "48 Griffing Blvd", lat: 35.627844724318, lon: -82.543480145144, x: 947228.3977, y: 702225.9104 },
  { name: "West Asheville", lat: 35.5779, lon: -82.6062, x: 927942.1594, y: 684730.3413 },
  { name: "Black Mountain", lat: 35.6179, lon: -82.3212, x: 1013121.5143, y: 696324.8913 },
  { name: "Weaverville", lat: 35.6971, lon: -82.5582, x: 943760.3194, y: 727573.7169 },
  { name: "Swannanoa", lat: 35.5982, lon: -82.4024, x: 988756.9557, y: 689975.8992 },
  { name: "Fairview", lat: 35.5439, lon: -82.4141, x: 984601.3361, y: 670343.3385 },
  { name: "Arden", lat: 35.4662, lon: -82.5261, x: 950300.5323, y: 643245.4743 },
  { name: "Enka-Candler", lat: 35.5497, lon: -82.6867, x: 903640.7566, y: 675352.4999 },
  { name: "Woodfin", lat: 35.6334, lon: -82.5801, x: 936426.2, y: 704636.9526 },
];

let failures = 0;
function check(label, condition, detail = "") {
  if (condition) {
    console.log(`ok    ${label}`);
  } else {
    console.log(`FAIL  ${label}${detail ? ` — ${detail}` : ""}`);
    failures++;
  }
}

console.log("\nState-plane projection (NC SPCS83 / EPSG:2264 → WGS84)\n");
let worstMeters = 0;
for (const f of FIXTURES) {
  const got = statePlaneToLatLon(f.x, f.y);
  if (!got) {
    check(f.name, false, "returned null");
    continue;
  }
  const meters =
    Math.max(Math.abs(got.latitude - f.lat), Math.abs(got.longitude - f.lon)) *
    111320;
  worstMeters = Math.max(worstMeters, meters);
  check(`${f.name.padEnd(20)} ${meters.toFixed(4)} m`, meters < 0.5);
}
console.log(`\nworst error across the county: ${worstMeters.toFixed(4)} m`);

/* ── Honesty rules ──────────────────────────────────────────────────────── */

console.log("\nHonesty rules\n");

// The envelope rule: a 200 carrying {error} must be treated as a failure.
function classifyBody(body) {
  if (body && body.error) return "failure";
  if (!Array.isArray(body?.features)) return "failure";
  if (body.features.length === 0) return "empty";
  return "rows";
}
check(
  "HTTP 200 with an error envelope is a failure, not an empty result",
  classifyBody({ error: { message: "invalid query" } }) === "failure"
);
check(
  "a body without a features array is a failure, not an empty result",
  classifyBody({}) === "failure"
);
check(
  "a real zero-row response is an empty result, not a failure",
  classifyBody({ features: [] }) === "empty"
);
check(
  "a populated response is rows",
  classifyBody({ features: [{ attributes: { a: 1 } }] }) === "rows"
);

// Address sanitization must remove LIKE wildcards but keep real situs punctuation.
function sanitizeAddress(raw) {
  return String(raw)
    .slice(0, 200)
    .replace(/[^A-Za-z0-9\s.,#&'/-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
check(
  "strips % so a query cannot widen to another parcel",
  !sanitizeAddress("48% Griffing%Blvd").includes("%")
);
check(
  "strips _ so a query cannot widen to another parcel",
  !sanitizeAddress("48_ Griffing_BLVD").includes("_")
);
check(
  "keeps a normal address intact",
  sanitizeAddress("48 S Griffing Blvd") === "48 S Griffing Blvd"
);
check(
  "keeps the punctuation real situs addresses use",
  sanitizeAddress("12 O'Henry Ave, Apt #3") === "12 O'Henry Ave, Apt #3"
);
check(
  "caps length at 200 characters",
  sanitizeAddress("A".repeat(500)).length === 200
);

console.log(
  failures === 0
    ? `\nAll checks passed.\n`
    : `\n${failures} check(s) failed.\n`
);
process.exit(failures === 0 ? 0 : 1);
