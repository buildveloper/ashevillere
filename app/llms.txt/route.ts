import { BLOG_POSTS } from "@/lib/content/blog";
import { GUIDES } from "@/lib/content/guides";
import { NEIGHBORHOODS } from "@/lib/content/neighborhoods";
import { DATA_SOURCES } from "@/lib/sources";

const SITE_URL = "https://ashevillere.com";

/**
 * llms.txt — the curated map of this site for language models and answer
 * engines (https://llmstxt.org).
 *
 * Generated from the same content modules the pages render, so it cannot drift
 * from what actually exists. Deliberately plain text with absolute links: the
 * format is a markdown document, not HTML.
 */
export function GET() {
  const lines: string[] = [];

  lines.push("# AshevilleRE");
  lines.push("");
  lines.push(
    "> Independent property-information resource for Buncombe County, North Carolina. Free address lookup for FEMA flood zone, short-term rental eligibility, Hurricane Helene recovery context, and school assignment, built entirely on free public records."
  );
  lines.push("");
  lines.push(
    "Coverage is limited to Buncombe County, NC (county FIPS 37021). AshevilleRE is not a real estate brokerage and does not list, sell, or negotiate property. It does not display MLS listings. Every data panel cites its source and the dataset's last-updated status; when a source is unreachable the panel reports that instead of substituting an estimate. Nothing on the site is legal, insurance, or financial advice."
  );
  lines.push("");

  lines.push("## Lookup");
  lines.push("");
  lines.push(
    `- [Address lookup](${SITE_URL}/lookup): Enter any Buncombe County address to check flood zone, short-term rental eligibility, Helene recovery context, and school assignment.`
  );
  lines.push(
    `- [Methodology and data sources](${SITE_URL}/methodology): Every dataset behind the lookup, how each classification is made, and what the tool refuses to guess.`
  );
  lines.push("");

  lines.push("## Guides");
  lines.push("");
  for (const guide of GUIDES) {
    lines.push(
      `- [${guide.title}](${SITE_URL}/guides/${guide.slug}): ${guide.answer}`
    );
  }
  lines.push("");

  lines.push("## Neighborhoods");
  lines.push("");
  for (const n of NEIGHBORHOODS) {
    lines.push(
      `- [${n.name}](${SITE_URL}/neighborhoods/${n.slug}): ${n.summary}`
    );
  }
  lines.push("");

  lines.push("## Field notes");
  lines.push("");
  for (const post of BLOG_POSTS) {
    lines.push(
      `- [${post.title}](${SITE_URL}/blog/${post.slug}): ${post.excerpt}`
    );
  }
  lines.push("");

  lines.push("## Data sources");
  lines.push("");
  for (const source of DATA_SOURCES) {
    lines.push(
      `- [${source.name}](${source.url}): ${source.role} Source: ${source.org}. Last updated: ${source.updated}.`
    );
  }
  lines.push("");

  lines.push("## Optional");
  lines.push("");
  lines.push(
    `- [About](${SITE_URL}/about): Who operates the site and how it is funded.`
  );
  lines.push(
    `- [Privacy](${SITE_URL}/privacy): What the lookup logs, what it deliberately does not, and retention.`
  );
  lines.push(
    `- [Terms](${SITE_URL}/terms): Informational-use terms and disclosures.`
  );
  lines.push(
    `- [Spanish site](${SITE_URL}/es): The same resource in Spanish (authored translation).`
  );
  lines.push("");

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      // Content changes when the content modules change, which is a deploy.
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
