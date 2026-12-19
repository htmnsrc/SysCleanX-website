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
  { slug: "apps", title: "Apps", heading: "Apps", summary: "Uninstall programs with leftovers, remove Store bloat and toggle 30 reversible Windows tweaks." },
  { slug: "startup", title: "Startup", heading: "Startup", summary: "See and switch what starts with Windows, the way Task Manager does." },
  { slug: "services", title: "Services", heading: "Services", summary: "Pause unnecessary Windows background services with plain-English roles, hard locks and snapshot rollback." },
  { slug: "tools", title: "Tools", heading: "Tools", summary: "Repair broken leftovers, see what fills your drive and find duplicate files." },
  { slug: "settings", title: "Settings", heading: "Settings", summary: "Theme, five accents, in-app updates, restore points, exclusions and your data." },
  { slug: "safety", title: "Safety", heading: "How SysCleanX keeps your PC safe", summary: "The rules that keep cleaning from ever breaking Windows or touching your files." },
  { slug: "your-data", title: "Your data", heading: "Where SysCleanX stores its data", summary: "Settings, logs, service & tweak backups, and profiles: what SysCleanX keeps, and where." },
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

export type Heading = { id: string; title: string; depth: number };

/** A doc page: its HTML (headings given ids and moved up to start at h2) and its outline. */
export function docPage(topic: DocTopic) {
  const { level, body } = section(readme(), topic.heading ?? topic.title);
  // The section's own heading is the page title, so its sub-headings become h2, h3...
  const shifted = body.replace(/^(#{3,6}) /gm, (_, hashes: string) => `${"#".repeat(Math.max(2, hashes.length - (level - 1)))} `);
  const headings: Heading[] = [];
  const used = new Set<string>();
  const html = (marked.parse(relink(shifted), { async: false }) as string).replace(/<h([23])>(.*?)<\/h\1>/g, (_, depth: string, inner: string) => {
    let id = slugify(inner) || "section";
    while (used.has(id)) id += "-";
    used.add(id);
    headings.push({ id, title: inner.replace(/<[^>]+>/g, ""), depth: Number(depth) });
    return `<h${depth} id="${id}">${inner}</h${depth}>`;
  });
  return { html, headings };
}
