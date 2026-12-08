import type { Metadata } from "next";

/**
 * Per-page social metadata.
 *
 * Without this, every route inherits the layout's `openGraph`/`twitter`
 * block: `og:url` stays "/" and the title/description stay the site tagline,
 * so a shared guide or neighborhood page resolves to the homepage. Each page
 * passes its own title, description and path here instead.
 */

const SITE_URL = "https://ashevillere.com";
const DEFAULT_OG_IMAGE = "/og/og-image.png";
const OG_IMAGE_WIDTH = 1200;
const OG_IMAGE_HEIGHT = 630;

/** openGraph locale codes (underscored), for the locales the site publishes. */
const OG_LOCALES: Record<string, string> = {
  en: "en_US",
  es: "es_US",
};

export interface SocialMetadataInput {
  title: string;
  description: string;
  /** Unprefixed canonical path, e.g. "/guides/flood-zones". */
  path: string;
  /** Active locale, used for og:locale. */
  locale: string;
  /** Optional per-page image; falls back to the site card. */
  image?: string;
}

export function socialMetadata({
  title,
  description,
  path,
  locale,
  image = DEFAULT_OG_IMAGE,
}: SocialMetadataInput): Pick<Metadata, "openGraph" | "twitter"> {
  const url = `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;

  return {
    openGraph: {
      type: "website",
      url,
      siteName: "AshevilleRE",
      locale: OG_LOCALES[locale] ?? OG_LOCALES.en,
      title,
      description,
      images: [
        {
          url: image,
          width: OG_IMAGE_WIDTH,
          height: OG_IMAGE_HEIGHT,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}
