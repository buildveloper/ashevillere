/**
 * Poll the live domain until the new build appears, or time out.
 *
 * Detects the new build by looking for routes that only exist post-merge
 * (/neighborhoods) and by the absence of /pro in the nav.
 */

const URL = "https://ashevillere.com";
const MARKER = "/neighborhoods";
const TIMEOUT_MS = 9 * 60 * 1000;
const INTERVAL_MS = 20_000;

const start = Date.now();
let attempt = 0;

async function probe() {
  const res = await fetch(URL, {
    headers: { "cache-control": "no-cache" },
  });
  const body = await res.text();
  return {
    status: res.status,
    cache: res.headers.get("x-vercel-cache") ?? "?",
    age: res.headers.get("age") ?? "-",
    hasNeighborhoods: body.includes(MARKER),
    hasPro: body.includes(">/pro<"),
    hasEs: /hreflang|hrefLang/i.test(body),
    hasDirectory: body.includes("/directory"),
    len: body.length,
  };
}

while (Date.now() - start < TIMEOUT_MS) {
  attempt++;
  try {
    const p = await probe();
    const elapsed = Math.round((Date.now() - start) / 1000);
    console.log(
      `[${String(elapsed).padStart(3)}s] ${p.status} cache=${p.cache.padEnd(9)} ` +
        `neighborhoods=${p.hasNeighborhoods} directory=${p.hasDirectory} ` +
        `hreflang=${p.hasEs} pro=${p.hasPro} len=${p.len}`
    );

    if (p.hasNeighborhoods && !p.hasPro) {
      console.log("\nNEW BUILD IS LIVE.");
      process.exit(0);
    }
  } catch (err) {
    console.log(`[${attempt}] fetch error: ${err.message}`);
  }
  await new Promise((r) => setTimeout(r, INTERVAL_MS));
}

console.log("\nTimed out waiting for the new build.");
process.exit(1);
