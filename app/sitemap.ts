import type { MetadataRoute } from "next";
import { latest } from "@/lib/data";
import { docPath, pages } from "@/lib/docs";
import { site } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const released = new Date(latest.date);
  return [
    { url: site.url, lastModified: released, priority: 1 },
    { url: `${site.url}/download`, lastModified: released, priority: 0.9 },
    { url: `${site.url}/docs`, lastModified: released, priority: 0.8 },
    ...pages.map((t) => ({ url: `${site.url}${docPath(t.slug)}`, lastModified: released, priority: 0.7 })),
    { url: `${site.url}/changelog`, lastModified: released, priority: 0.6 },
    { url: `${site.url}/about`, priority: 0.5 },
    { url: `${site.url}/support`, priority: 0.5 },
    { url: `${site.url}/privacy`, priority: 0.3 },
    { url: `${site.url}/terms`, priority: 0.3 },
  ];
}
