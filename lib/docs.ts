// The documentation, built at build time from the app's own README (copied into
// data/readme.md by `npm run sync`), so the docs never drift from the app.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { marked } from "marked";
import { site } from "@/lib/site";

export type DocTopic = {
  slug: string;
  title: string;
  /** One sentence: the card on the index, and the page's description. */
  summary: string;
  /** The README heading the page is cut from. */
  heading?: string;
  /** A topic that lives elsewhere on the site. */
  href?: string;
};

export const topics: readonly DocTopic[] = [
  { slug: "getting-started", title: "Getting started", heading: "Download and install", summary: "Install SysCleanX or run the portable app, and what your PC needs." },
  { slug: "clean", title: "Clean", heading: "Clean", summary: "Presets, categories, safety levels and what happens when you press Clean now." },
  { slug: "apps", title: "Apps", heading: "Apps", summary: "Uninstall programs completely, and remove preinstalled Store apps." },
  { slug: "startup", title: "Startup", heading: "Startup", summary: "See and switch what starts with Windows, the way Task Manager does." },
  { slug: "tools", title: "Tools", heading: "Tools", summary: "Repair broken leftovers, see what fills your drive and find duplicate files." },
  { slug: "settings", title: "Settings", heading: "Settings", summary: "Theme, accent colour, restore points, exclusions and your data." },
  { slug: "safety", title: "Safety", heading: "How SysCleanX keeps your PC safe", summary: "The rules that keep cleaning from ever breaking Windows or touching your files." },
  { slug: "your-data", title: "Your data", heading: "Where SysCleanX stores its data", summary: "Settings, logs and backups: what SysCleanX keeps, and where." },
  { slug: "custom-targets", title: "Custom targets", heading: "Custom cleaning targets", summary: "Teach SysCleanX to clean more with a small TOML file." },
  { slug: "faq", title: "FAQ", heading: "FAQ", summary: "Answers to the questions people ask most." },
  { slug: "building", title: "Building from source", heading: "Building from source", summary: "Build SysCleanX and its installer yourself." },
  { slug: "what-it-cleans", title: "What it cleans", href: "/#cleans", summary: "All the cleaning targets, searchable, with what each one removes." },
];

export const pages = topics.filter((t) => !t.href);
export const docPath = (slug: string) => `/docs/${slug}`;

/** GitHub's anchor for a heading. */
const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/<[^>]+>/g, "")
    .replace(/&[a-z]+;|&#\d+;/g, "")
    .replace(/[^\w\- ]/g, "")
    .trim()
    .replace(/ /g, "-");

const readme = () => readFileSync(join(process.cwd(), "data/readme.md"), "utf8").replace(/\r\n/g, "\n");

/** The lines under a heading, up to the next heading of the same or a higher level. */
function section(md: string, heading: string) {
  const lines = md.split("\n");
  const start = lines.findIndex((l) => /^#{2,4} /.test(l) && l.replace(/^#+ /, "").trim() === heading);
  if (start < 0) return { level: 2, body: "" };
  const level = lines[start].match(/^#+/)![0].length;
  const end = lines.findIndex((l, i) => i > start && /^#{1,6} /.test(l) && l.match(/^#+/)![0].length <= level);
  return { level, body: lines.slice(start + 1, end < 0 ? undefined : end).join("\n").trim() };
}

/** README links made to work here: its own anchors go to the matching doc page, files go to GitHub. */
function relink(md: string) {
  const anchors = new Map<string, string>();
  for (const t of pages) if (t.heading) anchors.set(slugify(t.heading), docPath(t.slug));
  anchors.set("everything-syscleanx-can-clean", "/#cleans");
  return md
    .replace(/\]\(#([^)]+)\)/g, (_, a: string) => `](${anchors.get(a) ?? `${site.repo}#${a}`})`)
    .replace(/\]\((?!https?:|\/|#|mailto:)([^)]+)\)/g, (_, file: string) => `](${site.repo}/blob/main/${file})`)
    .replace(/src="docs\/screenshots\/([\w-]+)\.png"/g, 'src="/screenshots/$1-1600.webp"');
}

/** Decode common HTML entities emitted by `marked`. */
export function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex: string) => String.fromCodePoint(parseInt(hex, 16)));
}

function stripHtml(html: string): string {
  return decodeHtmlEntities(
    html
      .replace(/<\/(?:p|li|td|th|tr|div|h[1-6]|pre|blockquote|section|article|table|ul|ol)\b[^>]*>|<br\s*\/?>/gi, " ")
      .replace(/<[^>]+>/g, ""),
  )
    .replace(/\s+/g, " ")
    .trim();
}

export type Heading = { id: string; title: string; depth: number };

export type DocBlock =
  | { type: "html"; html: string }
  | { type: "code"; html: string; text: string };

export type DocSearchSection = {
  id: string;
  title: string;
  text: string;
};

export type DocSearchEntry = {
  slug: string;
  title: string;
  summary: string;
  href: string;
  sections: DocSearchSection[];
};

/** A doc page: its HTML (headings given ids and moved up to start at h2) and its outline. */
export function docPage(topic: DocTopic, md?: string) {
  const { level, body } = section(md ?? readme(), topic.heading ?? topic.title);
  // The section's own heading is the page title, so its sub-headings become h2, h3...
  const shifted = body.replace(/^(#{3,6}) /gm, (_, hashes: string) => `${"#".repeat(Math.max(2, hashes.length - (level - 1)))} `);
  const headings: Heading[] = [];
  const used = new Set<string>();
  const html = (marked.parse(relink(shifted), { async: false }) as string).replace(/<h([23])>(.*?)<\/h\1>/g, (_, depth: string, inner: string) => {
    let id = slugify(inner) || "section";
    while (used.has(id)) id += "-";
    used.add(id);
    headings.push({ id, title: decodeHtmlEntities(inner.replace(/<[^>]+>/g, "")), depth: Number(depth) });
    return `<h${depth} id="${id}">${inner}</h${depth}>`;
  });
  return { html, headings };
}

/** Split rendered doc HTML into plain HTML chunks and copyable `<pre>` code blocks. */
export function docBlocks(html: string): DocBlock[] {
  const parts = html.split(/(<pre(?:\s[^>]*)?>[\s\S]*?<\/pre>)/g);
  const blocks: DocBlock[] = [];
  for (const part of parts) {
    if (!part.trim()) continue;
    if (part.startsWith("<pre")) {
      const raw = part.replace(/^<pre(?:\s[^>]*)?>|<\/pre>$/g, "").replace(/<[^>]+>/g, "");
      blocks.push({ type: "code", html: part, text: decodeHtmlEntities(raw).replace(/\n$/, "") });
    } else {
      blocks.push({ type: "html", html: part });
    }
  }
  return blocks;
}

/** Build-time search index across every documentation topic and sub-section. */
export function docsIndex(): DocSearchEntry[] {
  const md = readme();
  return topics.map((t) => {
    if (t.href) {
      return {
        slug: t.slug,
        title: t.title,
        summary: t.summary,
        href: t.href,
        sections: [{ id: "", title: t.title, text: t.summary }],
      };
    }
    const { html } = docPage(t, md);
    const parts = html.split(/(<h[23] id="[^"]*">[\s\S]*?<\/h[23]>)/g);
    const sections: DocSearchSection[] = [];
    let currentId = "";
    let currentTitle = t.title;

    for (const part of parts) {
      const m = part.match(/^<h[23] id="([^"]*)">([\s\S]*?)<\/h[23]>$/);
      if (m) {
        currentId = m[1];
        currentTitle = stripHtml(m[2]) || t.title;
        continue;
      }
      const text = stripHtml(part);
      if (text || currentId) {
        sections.push({ id: currentId, title: currentTitle, text });
      }
    }

    if (!sections.length) {
      sections.push({ id: "", title: t.title, text: t.summary });
    }

    return {
      slug: t.slug,
      title: t.title,
      summary: t.summary,
      href: docPath(t.slug),
      sections,
    };
  });
}
