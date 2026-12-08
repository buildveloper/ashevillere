#!/usr/bin/env node
/**
 * i18n coverage report.
 *
 * Reads the real sources rather than trusting a doc: the message catalogs for
 * UI chrome parity, and each content module's optional `es` body for editorial
 * coverage. Prints one table and exits non-zero only when a key exists in one
 * catalog but not the other — missing *content* is reported, not failed,
 * because it is a tracked editorial backlog.
 *
 *   pnpm i18n:status
 */
import { readFileSync } from "node:fs";

const ROOT = process.cwd();

function readJson(path) {
  return JSON.parse(readFileSync(`${ROOT}/${path}`, "utf8"));
}

/** Flatten a nested catalog to dotted leaf keys. */
function leafKeys(obj, prefix = "") {
  const out = [];
  for (const [key, value] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === "object" && !Array.isArray(value)) {
      out.push(...leafKeys(value, path));
    } else {
      out.push(path);
    }
  }
  return out;
}

const en = readJson("messages/en.json");
const es = readJson("messages/es.json");
const enKeys = new Set(leafKeys(en));
const esKeys = new Set(leafKeys(es));

const missingInEs = [...enKeys].filter((k) => !esKeys.has(k)).sort();
const missingInEn = [...esKeys].filter((k) => !enKeys.has(k)).sort();

/**
 * Editorial coverage is measured by importing the content modules. They are
 * TypeScript, so this reads the compiled-free shape instead: count the `slug:`
 * entries and the `es: {` bodies in each file. That is deliberately a
 * source-shape count, not a content diff — it cannot verify translation
 * *quality*, only presence.
 */
function countCoverage(file, slugPattern, esPattern) {
  const src = readFileSync(`${ROOT}/${file}`, "utf8");
  const slugs = (src.match(slugPattern) ?? []).length;
  const withEs = (src.match(esPattern) ?? []).length;
  return { slugs, withEs };
}

const content = [
  {
    label: "Neighborhood guides",
    ...countCoverage(
      "lib/content/neighborhoods.ts",
      /^\s{4}slug:\s*"/gm,
      /^\s{4}es:\s*\{/gm
    ),
  },
  {
    label: "Guides",
    ...countCoverage(
      "lib/content/guides.ts",
      /^\s{4}slug:\s*"/gm,
      /^\s{4}es:\s*\{/gm
    ),
  },
  {
    label: "Field notes (blog)",
    ...countCoverage(
      "lib/content/blog.ts",
      /^\s{4}slug:\s*"/gm,
      /^\s{4}es:\s*\{/gm
    ),
  },
];

const pct = (a, b) => (b === 0 ? "—" : `${Math.round((a / b) * 100)}%`);

console.log("\nMESSAGE CATALOGS (UI chrome)");
console.log(`  en keys: ${enKeys.size}   es keys: ${esKeys.size}`);
if (missingInEs.length === 0 && missingInEn.length === 0) {
  console.log("  parity: OK");
} else {
  if (missingInEs.length) {
    console.log(`  missing in es (${missingInEs.length}):`);
    for (const key of missingInEs) console.log(`    - ${key}`);
  }
  if (missingInEn.length) {
    console.log(`  missing in en (${missingInEn.length}):`);
    for (const key of missingInEn) console.log(`    - ${key}`);
  }
}

console.log("\nEDITORIAL CONTENT (Spanish bodies present)");
for (const { label, slugs, withEs } of content) {
  console.log(
    `  ${label.padEnd(24)} ${String(withEs).padStart(3)} / ${String(slugs).padEnd(3)} ${pct(withEs, slugs)}`
  );
}

console.log("");

if (missingInEs.length || missingInEn.length) {
  console.error("FAILED: message catalog keys are not at parity.\n");
  process.exit(1);
}
