import type { Metadata } from "next";
import share from "@/data/share.json";
import { site } from "@/lib/site";

// The link preview, drawn by scripts/share.mjs, with its fingerprint in the address.
const image = { url: share.image, width: 1280, height: 640, alt: "SysCleanX, a fast and safe PC cleaner for Windows, in its light and dark themes" };

/**
 * A page's metadata with its own share card. A page that sets openGraph replaces the
 * layout's whole object, so the title, description and image are all given here.
 */
export function pageMeta({ title, description, path }: { title: string; description: string; path: string }): Metadata {
  const full = `${title} · ${site.name}`;
  return {
    title,
    description,
    alternates: { canonical: path, types: { "application/rss+xml": "/changelog.xml" } },
    openGraph: { type: "website", siteName: site.name, title: full, description, url: path, locale: "en_US", images: [image] },
    twitter: { card: "summary_large_image", title: full, description, images: [image.url] },
  };
}
