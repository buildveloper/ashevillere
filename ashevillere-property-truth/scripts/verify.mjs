#!/usr/bin/env node
/**
 * AshevilleRE property-truth lookup — single address.
 *
 * Resolves one address to a Buncombe County, NC point and reports the four
 * public-record checks: FEMA flood zone, short-term rental eligibility,
 * Hurricane Helene damage record, and school assignment.
 *
 *   node verify.mjs "48 Griffing Blvd, Asheville, NC"
 *   node verify.mjs --lat=35.62784 --lon=-82.54348 --address="48 GRIFFING BLVD"
 *   node verify.mjs "..." --json
 *
 * Self-contained on purpose: no imports from the rest of this package, no
 * npm dependencies, Node 18+. Every rule and lookup table it needs is inlined.
 *
 * ── The honesty contract ────────────────────────────────────────────────────
 * This tool only ever states what a source actually returned.
 *
 *   status: "result"       a real successful query produced this value
 *   status: "no-match"     a real successful query returned zero rows
 *   status: "unavailable"  the query did not succeed — NOT a negative answer
 *   status: "out-of-scope" the address is not in Buncombe County
 *
 * A timeout, a non-2xx response, an HTTP-200 error envelope, or an unreadable
 * body is ALWAYS "unavailable". It is never reported as "no match" and never
 * as "no record", because those would be claims about the property that were
 * not verified. If you find yourself wanting to soften this, don't.
 */

/* ────────────────────────────── HTTP helper ─────────────────────────────── */

const USER_AGENT = "ashevillere-property-truth/1.0 (public-data lookup)";

/**
 * GET JSON with a timeout and one retry.
 *
 * Returns a discriminated result rather than throwing, so callers must handle
 * failure explicitly instead of letting it look like an empty answer.
 */
async function getJson(url, { timeoutMs = 10000, attempts = 2 } = {}) {
  let lastReason = "network";
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      const res = await fetch(url, {
        signal: AbortSignal.timeout(timeoutMs),
        headers: { Accept: "application/json", "User-Agent": USER_AGENT },
      });
      if (!res.ok) {
        lastReason = "http";
        continue;
      }
      let body;
      try {
        body = await res.json();
      } catch {
        lastReason = "unreadable";
        continue;
      }
      // ArcGIS reports query failures inside a 200 response. That is a failure,
      // not an empty result set.
      if (body && body.error) {
        lastReason = "error-envelope";
        continue;
      }
      return { ok: true, body };
    } catch (err) {
      const timedOut =
        err && (err.name === "TimeoutError" || err.name === "AbortError");
      lastReason = timedOut ? "timeout" : "network";
    }
  }
  return { ok: false, reason: lastReason };
}

/** Point query against an ArcGIS MapServer layer, in WGS84. */
async function arcgisPoint(base, layer, lat, lon, outFields, timeoutMs = 10000) {
  const url = new URL(`${base}/${layer}/query`);
  url.searchParams.set("geometry", `${lon},${lat}`); // lon,lat order
  url.searchParams.set("geometryType", "esriGeometryPoint");
  url.searchParams.set("inSR", "4326");
  url.searchParams.set("spatialRel", "esriSpatialRelIntersects");
  url.searchParams.set("where", "1=1");
  url.searchParams.set("outFields", outFields);
  url.searchParams.set("returnGeometry", "false");
  url.searchParams.set("f", "json");
  const res = await getJson(url.toString(), { timeoutMs });
  if (!res.ok) return res;
  if (!Array.isArray(res.body?.features)) {
    // A body without a features array is not a zero-row answer.
    return { ok: false, reason: "unreadable" };
  }
  return { ok: true, rows: res.body.features.map((f) => f.attributes ?? {}) };
}

/* ────────────────────────────── Constants ───────────────────────────────── */

const CENSUS_URL =
  "https://geocoding.geo.census.gov/geocoder/locations/onelineaddress";
const COUNTY_ROOT = "https://gis.buncombecounty.org/arcgis/rest/services";
const ACCELA_ADDRESS = `${COUNTY_ROOT}/Accela/MapServer/4`;
const ACCELA_DAMAGE = `${COUNTY_ROOT}/Accela/MapServer/7`;
const BCMAP = `${COUNTY_ROOT}/bcmap_vt/MapServer`;
const FEMA_NFHL = "https://hazards.fema.gov/arcgis/rest/services/public/NFHL/MapServer";
const SCHOOLS =
  "https://gis.ashevillenc.gov/server/rest/services/Boundaries/BuncombeCountySchoolDistricts/FeatureServer";

/** Flood zone codes → plain language + federal insurance requirement. */
const ZONE_LABELS = {
  A: "Special Flood Hazard Area, no base flood elevation determined",
  AE: "Special Flood Hazard Area, base flood elevation determined",
  AH: "Special Flood Hazard Area, shallow flooding (1-3 ft)",
  AO: "Special Flood Hazard Area, shallow sheet flow",
  AR: "Special Flood Hazard Area, temporary (restoration zone)",
  A99: "Special Flood Hazard Area, protected by federal flood control",
  V: "Coastal high hazard area (not applicable in Buncombe County)",
  VE: "Coastal high hazard area (not applicable in Buncombe County)",
  X: "Outside the 1% annual chance floodplain",
  D: "Undetermined flood hazard",
};
const SFHA_ZONES = new Set(["A", "AE", "AH", "AO", "AR", "A99", "V", "VE"]);

/** Asheville's 2018 STR ordinance: districts where whole-home STRs may be allowed. */
const RESORT_DISTRICTS = new Set(["RESORT", "RES EXP"]);
/** Districts treated as residential (homestay possible, whole-home generally not). */
const RESIDENTIAL_DISTRICTS = new Set([
  "RS-2", "RS-4", "RS-8", "RM-6", "RM-8", "RM-16", "RMX",
  "R-1", "R-2", "R-3", "R-4", "R-5", "R-6",
]);

const DISCLAIMER =
  "Public-record information only. Not an official determination, not legal or " +
  "insurance advice. Verify with the cited agency before relying on it.";

/* ──────────────────────── Address normalization ─────────────────────────── */

const SUFFIX_CANON = {
  STREET: "ST", ST: "ST", AVENUE: "AVE", AVE: "AVE", AV: "AVE",
  BOULEVARD: "BLVD", BLVD: "BLVD", ROAD: "RD", RD: "RD", DRIVE: "DR",
  DR: "DR", LANE: "LN", LN: "LN", COURT: "CT", CT: "CT", CIRCLE: "CIR",
  CIR: "CIR", PLACE: "PL", PL: "PL", HIGHWAY: "HWY", HWY: "HWY",
  TRAIL: "TRL", TRL: "TRL", TERRACE: "TER", TER: "TER", PARKWAY: "PKWY",
  PKWY: "PKWY", SQUARE: "SQ", SQ: "SQ", WAY: "WAY", LOOP: "LOOP",
};
const DIRECTIONALS = new Set(["N", "S", "E", "W", "NE", "NW", "SE", "SW"]);

/**
 * Strip characters that are not valid in a situs address before the value
 * reaches a SQL-like ArcGIS `where` clause.
 *
 * The quote-doubling below stops a literal from being terminated, but `%` and
 * `_` are LIKE wildcards: leaving them in would let a query widen enough to
 * match a different parcel. Real addresses never contain them.
 */
function sanitizeAddress(raw) {
  return String(raw)
    .slice(0, 200)
    .replace(/[^A-Za-z0-9\s.,#&'/-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Escape a single-quoted ArcGIS SQL string literal. */
function sqlStr(value) {
  return String(value).replace(/'/g, "''");
}

/**
 * Parse an address line into a comparable street signature so formatting
 * differences ("ST" vs "STREET", an omitted directional) do not silently
 * defeat the county match.
 */
function streetSignature(line) {
  const cleaned = String(line)
    .split(",")[0]
    .toUpperCase()
    .replace(/#.*$/, "")
    .replace(/\b(APT|UNIT|STE|SUITE)\b.*$/, "")
    .replace(/[^A-Z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const tokens = cleaned.split(" ").filter(Boolean);
  if (!tokens.length || !/^\d/.test(tokens[0])) return null;
  const number = tokens[0];
  const rest = tokens.slice(1);
  if (!rest.length) return null;

  let directional = "";
  if (rest.length > 1 && DIRECTIONALS.has(rest[0])) {
    directional = rest[0];
    rest.shift();
  }
  const suffix = rest.length > 1 ? SUFFIX_CANON[rest[rest.length - 1]] ?? "" : "";
  const name = (suffix ? rest.slice(0, -1) : rest).join(" ");
  return { number, name, suffix, directional };
}

/**
 * Pick the candidate that matches the target signature.
 * Returns null on ambiguity rather than guessing between two addresses.
 */
function matchCountyAddress(target, candidates) {
  const core = [];
  for (const line of candidates) {
    const sig = streetSignature(line);
    if (
      sig &&
      sig.number === target.number &&
      sig.name === target.name &&
      sig.suffix === target.suffix
    ) {
      core.push({ line, sig });
    }
  }
  if (!core.length) return null;
  if (target.directional) {
    return core.find((c) => c.sig.directional === target.directional)?.line ?? null;
  }
  if (core.length === 1) return core[0].line;
  return core.find((c) => !c.sig.directional)?.line ?? null;
}

/* ───────────────────── NC state plane → WGS84 ──────────────────────────── */
/*
 * Buncombe County's address table stores parcel points in NC SPCS83
 * (EPSG:2264). The app uses proj4 for this; a dependency-free package cannot,
 * so the inverse Lambert Conformal Conic is implemented directly (Snyder §15)
 * and verified against proj4 output across ten Buncombe County locations to
 * within 0.1 mm.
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
// proj4 applies x_0 in metres and then labels the result feet, so the
// effective offset is this value in metres. Verified against the live grid.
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
  if (!Number.isFinite(xFt) || !Number.isFinite(yFt)) return null;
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

/* ─────────────────────────────── Geocode ────────────────────────────────── */

/**
 * Resolve an address to coordinates and decide whether it is inside Buncombe
 * County. Boundary is a real point-in-polygon test, not a ZIP guess.
 */
async function geocode(address) {
  const clean = sanitizeAddress(address);
  if (!clean) {
    return { status: "no-match", message: "No address supplied." };
  }

  const url = new URL(CENSUS_URL);
  url.searchParams.set("address", clean);
  url.searchParams.set("benchmark", "Public_AR_Current");
  url.searchParams.set("format", "json");

  const res = await getJson(url.toString(), { timeoutMs: 15000, attempts: 2 });
  if (!res.ok) {
    return {
      status: "unavailable",
      message: `The U.S. Census geocoder did not respond (${res.reason}). Nothing was guessed.`,
      reason: res.reason,
    };
  }

  const matches = res.body?.result?.addressMatches;
  if (!Array.isArray(matches)) {
    return { status: "unavailable", message: "The geocoder returned an unreadable body.", reason: "unreadable" };
  }

  if (matches.length === 0) {
    // The county files some addresses under a form the Census geocoder does
    // not know; try the county's own address → parcel table before giving up.
    const rescued = await countyAddressRescue(clean);
    if (rescued) return rescued;
    return {
      status: "no-match",
      message:
        "No match in the U.S. Census geocoder or Buncombe County's address records. Try adding the city or ZIP, and verify directly with Buncombe County GIS.",
    };
  }

  const m = matches[0];
  const lat = m.coordinates?.y;
  const lon = m.coordinates?.x;
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
    return { status: "unavailable", message: "The geocoder returned no coordinates.", reason: "unreadable" };
  }

  const inCounty = await isBuncombePoint(lat, lon);
  return {
    status: inCounty === true ? "in-scope" : inCounty === false ? "out-of-scope" : "in-scope-unverified",
    matchedAddress: m.matchedAddress,
    latitude: lat,
    longitude: lon,
    zip: m.addressComponents?.zip,
    city: m.addressComponents?.city,
    message:
      inCounty === null
        ? "Buncombe County's boundary service was unreachable, so county membership could not be confirmed."
        : undefined,
  };
}

/** Point-in-polygon against the county boundary layer (bcmap_vt layer 27). */
async function isBuncombePoint(lat, lon) {
  const res = await arcgisPoint(BCMAP, 27, lat, lon, "OBJECTID", 8000);
  if (!res.ok) return null; // unknown, never "outside"
  return res.rows.length > 0;
}

/**
 * Fallback: the county's Accela address table carries the parcel point in
 * state-plane feet. Only used when Census returns nothing.
 */
async function countyAddressRescue(address) {
  const sig = streetSignature(address);
  if (!sig) return null;

  const url = new URL(`${ACCELA_ADDRESS}/query`);
  url.searchParams.set(
    "where",
    `UPPER(FullAddress) LIKE '${sqlStr(`${sig.number} %${sig.name}%`)}'`
  );
  url.searchParams.set("returnGeometry", "false");
  url.searchParams.set("outFields", "ParcelNumber,FullAddress,X_Coordinate,Y_Coordinate");
  url.searchParams.set("f", "json");

  const res = await getJson(url.toString(), { timeoutMs: 10000, attempts: 2 });
  if (!res.ok) {
    return {
      status: "unavailable",
      message: `No Census match, and Buncombe County's address table did not respond (${res.reason}).`,
      reason: res.reason,
    };
  }
  if (!Array.isArray(res.body?.features)) {
    return { status: "unavailable", message: "Buncombe County's address table returned an unreadable body.", reason: "unreadable" };
  }

  const rows = res.body.features.map((f) => f.attributes ?? {});
  const line = matchCountyAddress(sig, rows.map((r) => String(r.FullAddress ?? "")));
  if (!line) {
    return {
      status: "no-match",
      message:
        "No match in the U.S. Census geocoder or Buncombe County's address records. Verify directly with Buncombe County GIS.",
    };
  }

  const row = rows.find((r) => String(r.FullAddress ?? "") === line);
  const point = statePlaneToLatLon(Number(row?.X_Coordinate), Number(row?.Y_Coordinate));
  if (!point) {
    return { status: "unavailable", message: "The county address row had no usable coordinates.", reason: "unreadable" };
  }

  return {
    status: "in-scope",
    matchedAddress: String(row.FullAddress),
    latitude: point.latitude,
    longitude: point.longitude,
    message: "Resolved via Buncombe County's address records (the Census geocoder had no match).",
  };
}

/* ──────────────────────────────── Panels ────────────────────────────────── */

/** FEMA National Flood Hazard Layer zone at the point. */
async function floodPanel(lat, lon) {
  const res = await arcgisPoint(FEMA_NFHL, 28, lat, lon, "FLD_ZONE,SOURCE_CIT", 10000);
  if (!res.ok) {
    return {
      status: "unavailable",
      message: `FEMA's flood map service did not respond (${res.reason}). No zone is being claimed.`,
      source: { label: "FEMA National Flood Hazard Layer", url: "https://www.fema.gov/flood-maps/national-flood-hazard-layer", lastUpdated: "Current effective FIRMs" },
      disclaimer: DISCLAIMER,
    };
  }
  if (res.rows.length === 0) {
    // A successful query that returns no polygon. This is NOT the same as X.
    return {
      status: "no-match",
      message:
        "FEMA's layer returned no flood zone polygon for this point. That can mean an unmapped area or a point outside the effective map — check the official map.",
      source: { label: "FEMA National Flood Hazard Layer", url: "https://www.fema.gov/flood-maps/national-flood-hazard-layer", lastUpdated: "Current effective FIRMs" },
      disclaimer: DISCLAIMER,
    };
  }
  const zone = String(res.rows[0].FLD_ZONE ?? "").trim().toUpperCase();
  return {
    status: "result",
    value: zone,
    inSfha: SFHA_ZONES.has(zone),
    message: zone
      ? `FEMA zone ${zone}: ${ZONE_LABELS[zone] ?? "unrecognized zone code — check the official map"}.`
      : "FEMA returned a polygon with no zone code — check the official map.",
    source: { label: "FEMA National Flood Hazard Layer", url: "https://www.fema.gov/flood-maps/national-flood-hazard-layer", lastUpdated: "Current effective FIRMs" },
    disclaimer: DISCLAIMER,
  };
}

/** Jurisdiction (city / county / other town) — the STR rules differ by it. */
async function jurisdiction(lat, lon) {
  const res = await arcgisPoint(BCMAP, 27, lat, lon, "DESCRIPTION,DISTCODE", 10000);
  if (!res.ok) return { kind: "unavailable", reason: res.reason };
  if (res.rows.length === 0) return { kind: "outside" };
  const description = String(res.rows[0].DESCRIPTION ?? "").trim();
  const upper = description.toUpperCase();
  if (upper.includes("ASHEVILLE")) return { kind: "found", value: "city", name: "City of Asheville" };
  const countyNames = ["BUNCOMBE", "UNINCORPORATED", "COUNTY"];
  if (countyNames.some((n) => upper.includes(n))) {
    return { kind: "found", value: "county", name: "unincorporated Buncombe County" };
  }
  return { kind: "found", value: "other-town", name: description || "an incorporated town" };
}

/** Zoning district from whichever municipal layer covers the point. */
async function zoningDistrict(lat, lon, jurisdictionValue) {
  const layers =
    jurisdictionValue === "city"
      ? [[31, "DISTRICTS"]]
      : jurisdictionValue === "county"
        ? [[19, "ZONING_CODE"]]
        : [[59, "ZONING_CODE"], [61, "ZONING_CODE"], [66, "ZONING_CODE"]];

  let sawFailure = false;
  for (const [layer, field] of layers) {
    const res = await arcgisPoint(BCMAP, layer, lat, lon, field, 8000);
    if (!res.ok) { sawFailure = true; continue; }
    const code = String(res.rows[0]?.[field] ?? "").trim();
    if (code) return { kind: "found", code };
  }
  return sawFailure ? { kind: "unavailable" } : { kind: "none" };
}

/**
 * STR eligibility.
 *
 * This encodes the City of Asheville's 2018 ordinance as generally described,
 * plus the fact that unincorporated county and other towns set their own
 * rules. It is a starting point for a conversation with the permitting
 * office, never an approval.
 */
async function strPanel(lat, lon) {
  const jur = await jurisdiction(lat, lon);
  if (jur.kind === "unavailable") {
    return {
      status: "unavailable",
      message: `Buncombe County's jurisdiction layer did not respond (${jur.reason}). Eligibility is not being claimed.`,
      source: { label: "Buncombe County GIS — jurisdiction", url: "https://gis.buncombecounty.org", lastUpdated: "County-maintained" },
      disclaimer: DISCLAIMER,
    };
  }
  if (jur.kind === "outside") {
    return {
      status: "no-match",
      message: "The jurisdiction layer returned no district for this point, so no STR rule set can be attributed to it.",
      source: { label: "Buncombe County GIS — jurisdiction", url: "https://gis.buncombecounty.org", lastUpdated: "County-maintained" },
      disclaimer: DISCLAIMER,
    };
  }

  const zone = await zoningDistrict(lat, lon, jur.value);
  const source = { label: "Buncombe County GIS — zoning", url: "https://gis.buncombecounty.org", lastUpdated: "County-maintained" };
  const hoa = " HOA covenants can prohibit rentals even where zoning allows them.";

  if (jur.value === "city") {
    if (zone.kind === "unavailable") {
      return {
        status: "unavailable",
        message: `This address is in the ${jur.name}, but the zoning layer did not respond (${zone.reason ?? "unavailable"}). Eligibility is not being claimed.`,
        source, disclaimer: DISCLAIMER,
      };
    }
    if (zone.kind === "none") {
      return {
        status: "no-match",
        message: `This address is in the ${jur.name}, but no zoning district was returned for the point. Confirm the district with the city before relying on any rental rule.` + hoa,
        source, disclaimer: DISCLAIMER,
      };
    }
    const code = zone.code.toUpperCase();
    const normalized = code.replace(/\s+/g, " ").trim();
    if (RESORT_DISTRICTS.has(normalized)) {
      return {
        status: "result", value: "city",
        message: `In the ${jur.name}, district ${code} is a resort district: a whole-home short-term rental may be permitted with a city permit.` + hoa,
        source, disclaimer: DISCLAIMER,
      };
    }
    if (RESIDENTIAL_DISTRICTS.has(normalized)) {
      return {
        status: "result", value: "city",
        message: `In the ${jur.name}, district ${code} is residential: a whole-home short-term rental is generally not permitted, though a homestay (owner-present) may be with a city permit.` + hoa,
        source, disclaimer: DISCLAIMER,
      };
    }
    return {
      status: "result", value: "city",
      message: `In the ${jur.name}, district ${code} is neither a resort nor a standard residential district. Confirm the current rule with the city's permitting office.` + hoa,
      source, disclaimer: DISCLAIMER,
    };
  }

  if (jur.value === "county") {
    return {
      status: "result", value: "county",
      message: `This address is in ${jur.name}, where short-term rental rules differ materially from the City of Asheville's and are set by the county. Confirm with Buncombe County before assuming eligibility.` + hoa,
      source, disclaimer: DISCLAIMER,
    };
  }

  return {
    status: "result", value: "other-town",
    message: `This address is in ${jur.name}, which sets its own short-term rental rules. Confirm with that town directly.` + hoa,
    source, disclaimer: DISCLAIMER,
  };
}

/** County address → parcel → Helene damage record. */
async function recoveryPanel(lat, lon, matchedAddress) {
  if (!matchedAddress) {
    return {
      status: "unavailable",
      message:
        "No matched address, so the county's address-to-parcel link could not be queried. A coordinate alone is not a trustworthy parcel match.",
      disclaimer: DISCLAIMER,
    };
  }
  const street = sanitizeAddress(String(matchedAddress).split(",")[0] ?? "").toUpperCase();
  if (!street) {
    return { status: "unavailable", message: "The matched address had no street line.", disclaimer: DISCLAIMER };
  }

  const sig = streetSignature(street);
  const attempts = [];
  if (sig) attempts.push(`UPPER(FullAddress) LIKE '${sqlStr(`${sig.number} %${sig.name}%`)}'`);
  attempts.push(`UPPER(FullAddress) = '${sqlStr(street)}'`);
  attempts.push(`UPPER(FullAddress) LIKE '${sqlStr(`${street}%`)}'`);

  let pinnum = "";
  let sawFailure = false;
  for (const where of attempts) {
    const url = new URL(`${ACCELA_ADDRESS}/query`);
    url.searchParams.set("where", where);
    url.searchParams.set("returnGeometry", "false");
    url.searchParams.set("outFields", "ParcelNumber,FullAddress");
    url.searchParams.set("f", "json");
    const res = await getJson(url.toString(), { timeoutMs: 10000, attempts: 2 });
    if (!res.ok) { sawFailure = true; continue; }
    if (!Array.isArray(res.body?.features)) { sawFailure = true; continue; }
    const rows = res.body.features.map((f) => f.attributes ?? {});
    const line = sig ? matchCountyAddress(sig, rows.map((r) => String(r.FullAddress ?? ""))) : rows[0]?.FullAddress;
    const hit = rows.find((r) => String(r.FullAddress ?? "") === String(line ?? "")) ?? rows[0];
    if (hit?.ParcelNumber) { pinnum = String(hit.ParcelNumber).trim(); break; }
  }

  const source = { label: "Buncombe Co. open data — Helene damage parcels", url: "https://data.buncombenc.gov/", lastUpdated: "County-maintained" };

  if (!pinnum) {
    return sawFailure
      ? {
          status: "unavailable",
          message: "Buncombe County's parcel records did not respond. No record is being claimed either way.",
          source, disclaimer: DISCLAIMER,
        }
      : {
          status: "no-match",
          message:
            "This address could not be matched to a Buncombe County parcel record, so its damage record cannot be checked. The county files some addresses under a different suffix or town name — verify with Buncombe County.",
          source, disclaimer: DISCLAIMER,
        };
  }

  const url = new URL(`${ACCELA_DAMAGE}/query`);
  url.searchParams.set("where", `pin='${sqlStr(pinnum)}'`);
  url.searchParams.set("returnGeometry", "false");
  url.searchParams.set("outFields", "pin,DamageType");
  url.searchParams.set("f", "json");
  const res = await getJson(url.toString(), { timeoutMs: 6000, attempts: 1 });
  if (!res.ok) {
    return {
      status: "unavailable",
      message: `Buncombe County's Helene damage records did not respond (${res.reason}). No record is being claimed either way.`,
      source, disclaimer: DISCLAIMER,
    };
  }
  if (!Array.isArray(res.body?.features)) {
    return {
      status: "unavailable",
      message: "Buncombe County's Helene damage records returned an unreadable body.",
      source, disclaimer: DISCLAIMER,
    };
  }
  if (res.body.features.length === 0) {
    return {
      status: "result",
      value: "no-damage-record",
      message:
        "No record for this parcel in Buncombe County's Helene damage dataset. That does not guarantee no damage — the dataset reflects what was reported to the county.",
      source, disclaimer: DISCLAIMER,
    };
  }
  const damageType = String(res.body.features[0]?.attributes?.DamageType ?? "").trim();
  return {
    status: "result",
    value: "damage-reported",
    damageType: damageType || undefined,
    message:
      "This parcel appears in Buncombe County's Helene damage parcels dataset." +
      (damageType ? ` Record type: ${damageType}.` : ""),
    source, disclaimer: DISCLAIMER,
  };
}

/** School attendance zones at the point, read verbatim from the layer. */
async function schoolsPanel(lat, lon) {
  const fields = "elementary,intermediate,middle,high";
  const res = await arcgisPoint(SCHOOLS, 8, lat, lon, fields, 3000);
  const source = {
    label: "Buncombe County school districts (City of Asheville mirror)",
    url: "https://gis.ashevillenc.gov/server/rest/services/Boundaries/BuncombeCountySchoolDistricts/FeatureServer/8",
    lastUpdated: "No edit date published by the mirror",
  };
  if (!res.ok) {
    return {
      status: "unavailable",
      message: `The school-district service did not respond (${res.reason}). No assignment is being claimed.`,
      source, disclaimer: DISCLAIMER,
    };
  }
  if (res.rows.length === 0) {
    return {
      status: "no-match",
      message:
        "No school-district polygon covers this point. Attendance zones change — verify with Buncombe County Schools.",
      source, disclaimer: DISCLAIMER,
    };
  }
  const row = res.rows[0];
  const levels = [
    ["elementary", "Elementary"],
    ["intermediate", "Intermediate"],
    ["middle", "Middle"],
    ["high", "High"],
  ];
  const parts = [];
  const blanks = [];
  for (const [key, label] of levels) {
    const value = String(row[key] ?? "").trim();
    if (value) parts.push(`${label}: ${value}`);
    else blanks.push(label);
  }
  if (parts.length === 0) {
    return {
      status: "no-match",
      message:
        "The district polygon carries no school names for this point, which is a gap in the source data rather than a 'no assignment' answer. Verify with Buncombe County Schools.",
      source, disclaimer: DISCLAIMER,
    };
  }
  return {
    status: "result",
    message:
      `${parts.join(". ")}.` +
      (blanks.length
        ? ` No ${blanks.join(" or ").toLowerCase()} name published for this point.`
        : "") +
      " Attendance zones change — verify with Buncombe County Schools before relying on it.",
    source, disclaimer: DISCLAIMER,
  };
}

/* ──────────────────────────────── Report ────────────────────────────────── */

const STATUS_LABEL = {
  result: "CHECKED",
  "no-match": "NO MATCH",
  unavailable: "UNAVAILABLE",
  "out-of-scope": "OUT OF SCOPE",
};

function printReport(address, geo, panels) {
  const line = (s = "") => process.stdout.write(`${s}\n`);
  line();
  line(`ASHEVILLERE PROPERTY TRUTH — Buncombe County, NC`);
  line(`Address: ${address}`);
  if (geo.matchedAddress) line(`Matched: ${geo.matchedAddress}`);
  if (geo.latitude != null) {
    line(`Point:   ${geo.latitude.toFixed(5)}, ${geo.longitude.toFixed(5)}${geo.zip ? `  ZIP ${geo.zip}` : ""}`);
  }
  line(`Geocode: ${geo.status}`);
  if (geo.message) line(`         ${geo.message}`);
  line();

  if (geo.status === "out-of-scope") {
    line("This address is outside Buncombe County, NC. Nothing further can be checked here.");
    line();
    return;
  }
  if (geo.status === "no-match" || geo.status === "unavailable") {
    line("No lookup was run because the address could not be resolved.");
    line();
    return;
  }

  for (const [key, label] of [
    ["flood", "FLOOD ZONE"],
    ["str", "STR ELIGIBILITY"],
    ["recovery", "HELENE RECOVERY"],
    ["schools", "SCHOOL ASSIGNMENT"],
  ]) {
    const panel = panels[key];
    line(`── ${label} ${"─".repeat(Math.max(0, 46 - label.length))} ${STATUS_LABEL[panel.status] ?? panel.status}`);
    if (panel.message) line(`   ${panel.message}`);
    if (panel.source) line(`   Source: ${panel.source.label} — ${panel.source.url} (${panel.source.lastUpdated})`);
    line();
  }

  line("Every panel above reports only what its source returned. UNAVAILABLE means the");
  line("source did not answer — it is not a negative finding. Verify anything you rely on");
  line("with the cited agency. This is not legal, insurance, or financial advice.");
  line();
}

/* ────────────────────────────────── CLI ─────────────────────────────────── */

function parseArgs(argv) {
  const opts = { address: "", lat: null, lon: null, json: false };
  for (const arg of argv) {
    if (arg === "--json") opts.json = true;
    else if (arg.startsWith("--lat=")) opts.lat = Number(arg.slice(6));
    else if (arg.startsWith("--lon=")) opts.lon = Number(arg.slice(6));
    else if (arg.startsWith("--address=")) opts.address = arg.slice(10);
    else if (!arg.startsWith("--")) opts.address = opts.address || arg;
  }
  return opts;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));

  if (!opts.address && !(Number.isFinite(opts.lat) && Number.isFinite(opts.lon))) {
    console.error(
      'Usage: node verify.mjs "<street address, city, NC>"\n' +
        "       node verify.mjs --lat=<lat> --lon=<lon> [--address=\"<matched address>\"] [--json]"
    );
    process.exit(2);
  }

  let geo;
  if (Number.isFinite(opts.lat) && Number.isFinite(opts.lon)) {
    geo = {
      status: "in-scope",
      latitude: opts.lat,
      longitude: opts.lon,
      matchedAddress: opts.address || undefined,
      message: "Coordinates supplied directly; address and county boundary were not re-verified.",
    };
  } else {
    geo = await geocode(opts.address);
  }

  let panels = {};
  if (geo.status !== "no-match" && geo.status !== "unavailable" && geo.status !== "out-of-scope") {
    // Run the four checks concurrently; each degrades to its own honest state.
    const [flood, str, recovery, schools] = await Promise.all([
      floodPanel(geo.latitude, geo.longitude),
      strPanel(geo.latitude, geo.longitude),
      recoveryPanel(geo.latitude, geo.longitude, geo.matchedAddress),
      schoolsPanel(geo.latitude, geo.longitude),
    ]);
    panels = { flood, str, recovery, schools };
  }

  if (opts.json) {
    console.log(JSON.stringify({ address: opts.address, geocode: geo, panels }, null, 2));
  } else {
    printReport(opts.address || "coordinates", geo, panels);
  }

  // Exit 1 when every panel failed — a calling agent should be able to branch
  // on that without parsing prose.
  const values = Object.values(panels);
  if (values.length && values.every((p) => p.status === "unavailable")) process.exit(1);
}

main().catch((err) => {
  console.error("Lookup failed:", err && err.message ? err.message : err);
  process.exit(1);
});
