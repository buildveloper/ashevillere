import { POSTS_BY_DATE } from "@/lib/content/blog";

const SITE_URL = "https://ashevillere.com";

/** Escape the five XML entities that can appear in editorial copy. */
function xml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/**
 * RSS 2.0 feed for the field notes.
 *
 * Built from POSTS_BY_DATE so ordering matches the index page. Dates are the
 * posts' own publication dates — no build-time value, so the feed does not
 * advertise freshness the content does not have.
 */
export function GET() {
  const items = POSTS_BY_DATE.map((post) => {
    const url = `${SITE_URL}/blog/${post.slug}`;
    const pubDate = new Date(`${post.date}T12:00:00Z`).toUTCString();
    return [
      "    <item>",
      `      <title>${xml(post.title)}</title>`,
      `      <link>${url}</link>`,
      `      <guid isPermaLink="true">${url}</guid>`,
      `      <pubDate>${pubDate}</pubDate>`,
      `      <category>${xml(post.category)}</category>`,
      `      <description>${xml(post.excerpt)}</description>`,
      "    </item>",
    ].join("\n");
  }).join("\n");

  const lastBuild = POSTS_BY_DATE[0]
    ? new Date(`${POSTS_BY_DATE[0].date}T12:00:00Z`).toUTCString()
    : new Date(0).toUTCString();

  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "  <channel>",
    "    <title>AshevilleRE — Field notes</title>",
    `    <link>${SITE_URL}/blog</link>`,
    "    <description>Plain-language notes on Buncombe County flood zones, short-term rental rules, property tax, and Hurricane Helene recovery — every claim sourced.</description>",
    "    <language>en-us</language>",
    `    <lastBuildDate>${lastBuild}</lastBuildDate>`,
    `    <atom:link href="${SITE_URL}/blog/feed.xml" rel="self" type="application/rss+xml" />`,
    items,
    "  </channel>",
    "</rss>",
  ].join("\n");

  return new Response(body, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
