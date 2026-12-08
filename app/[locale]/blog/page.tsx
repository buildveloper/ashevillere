import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import Link from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import JsonLd from "@/components/seo/JsonLd";
import { canonicalPath, languageAlternates } from "@/lib/utils";
import {
  BLOG_POSTS,
  CATEGORY_LABELS,
  POSTS_BY_DATE,
  type BlogCategory,
} from "@/lib/content/blog";
import { breadcrumbSchema, graph, itemListSchema } from "@/lib/schema";
import { socialMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return {
    ...socialMetadata({
      title: "Field notes — flood, STR rules, and the Asheville market",
      description: "Plain-language notes on Buncombe County flood zones, short-term rental rules, property tax, and Hurricane Helene recovery — every claim sourced.",
      path: "/blog",
      locale,
    }),
    title: "Field notes — flood, STR rules, and the Asheville market",
    description:
      "Plain-language notes on Buncombe County flood zones, short-term rental rules, property tax, and Hurricane Helene recovery — every claim sourced.",
    alternates: {
      canonical: canonicalPath("/blog", locale),
      languages: languageAlternates("/blog"),
    },
  };
}

export default async function BlogIndex({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const categories = Object.keys(CATEGORY_LABELS) as BlogCategory[];

  return (
    <>
      <JsonLd
        data={graph([
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Field notes", path: "/blog" },
          ]),
          itemListSchema({
            name: "AshevilleRE field notes",
            items: POSTS_BY_DATE.map((p) => ({ name: p.title, path: `/blog/${p.slug}` })),
          }),
        ])}
      />
      <main className="mx-auto w-full max-w-4xl px-6 pb-24 pt-32">
        <p className="font-mono text-[11px] tracking-[0.18em] text-muted uppercase">
          Field notes
        </p>
        <h1 className="mt-3 font-display text-4xl font-medium leading-tight text-ink sm:text-5xl">
          What the records actually say.
        </h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-secondary">
          {BLOG_POSTS.length} notes on flood zones, rental rules, property tax,
          and recovery — each with its sources listed at the bottom.
        </p>

        <div className="mt-8 flex flex-wrap gap-2">
          {categories.map((category) => (
            <span
              key={category}
              className="rounded-full border border-line px-3 py-1 font-mono text-[10px] tracking-[0.12em] text-muted uppercase"
            >
              {CATEGORY_LABELS[category]}
            </span>
          ))}
        </div>

        <div className="mt-12 space-y-4">
          {POSTS_BY_DATE.map((post) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="group block rounded-xl border border-line bg-surface p-6 transition-all duration-300 hover:border-river/40 hover:shadow-float"
            >
              <p className="font-mono text-[10px] tracking-[0.16em] text-muted uppercase">
                {CATEGORY_LABELS[post.category]} · {post.date}
              </p>
              <h2 className="mt-2 font-display text-2xl font-medium leading-snug text-ink group-hover:text-river">
                {post.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-secondary">
                {post.excerpt}
              </p>
              <span className="mt-3 inline-block font-mono text-[10px] tracking-[0.14em] text-muted uppercase">
                {post.sources.length} sources →
              </span>
            </Link>
          ))}
        </div>
      </main>
    </>
  );
}
