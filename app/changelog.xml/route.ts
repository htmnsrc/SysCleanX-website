import { marked } from "marked";
import { releases } from "@/lib/data";
import { highlight, whatsNew } from "@/lib/notes";
import { site } from "@/lib/site";

export const dynamic = "force-static";

const escape = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** The changelog as an RSS 2.0 feed, written at build from the same releases the page shows. */
export function GET() {
  const page = `${site.url}/changelog`;
  const items = releases
    .map((r) => {
      const url = `${page}#v${r.version}`;
      const html = (marked.parse(whatsNew(r.notes), { async: false }) as string).replace(/\]\]>/g, "]]]]><![CDATA[>");
      return `    <item>
      <title>${escape(`${site.name} ${r.version}`)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${new Date(r.date).toUTCString()}</pubDate>
      <description>${escape(highlight(r.notes) ?? `${site.name} ${r.version}`)}</description>
      <content:encoded><![CDATA[${html}]]></content:encoded>
    </item>`;
    })
    .join("\n");

  const feed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>${escape(`${site.name} changelog`)}</title>
    <link>${page}</link>
    <atom:link href="${site.url}/changelog.xml" rel="self" type="application/rss+xml"/>
    <description>${escape(`New releases of ${site.name}, the fast, safe PC cleaner for Windows.`)}</description>
    <language>en</language>
${items}
  </channel>
</rss>
`;
  return new Response(feed, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
