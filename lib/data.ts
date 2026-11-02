// Everything here comes from data/, which `npm run sync` fills from the app repo and GitHub.
import artJson from "@/data/art.json";
import contributorsJson from "@/data/contributors.json";
import releasesJson from "@/data/releases.json";
import repoJson from "@/data/repo.json";
import screenshotsJson from "@/data/screenshots.json";
import targetsJson from "@/data/targets.json";

export type Level = "safe" | "recommended" | "expert";

export type Target = {
  id: string;
  name: string;
  group: string;
  level: Level;
  description: string;
  admin: boolean;
  defaultOn: boolean;
  /** Set on the entries generated for every Chromium browser. */
  family?: "chromium-cache" | "chromium-history" | "chromium-cookies";
};

export type Asset = { name: string; size: number; url: string; sha256: string | null };

export type Release = {
  tag: string;
  version: string;
  name: string;
  date: string;
  url: string;
  prerelease: boolean;
  notes: string;
  assets: Asset[];
};

export const releases = releasesJson as Release[];
export const latest = releases.find((r) => !r.prerelease) ?? releases[0];
export const installer = latest.assets.find((a) => /setup/i.test(a.name) && a.name.endsWith(".exe"))!;
export const portable = latest.assets.find((a) => !/setup/i.test(a.name) && a.name.endsWith(".exe"))!;

export const repo = repoJson as { stars: number; forks: number; license: string | null };

/** People who have contributed, with small avatars inlined (no requests to GitHub from the page). */
export const contributors = contributorsJson as { login: string; url: string; contributions: number; avatar: string | null }[];

export const catalog = targetsJson as unknown as { count: number; groups: string[]; browsers: string[]; targets: Target[] };

export const screenshots = screenshotsJson as Record<string, { width: number; height: number }>;

/** The site's wallpapers (scripts/art.mjs). */
export const art = artJson;

/** The one-line summary the app shows under each category (cleaner.rs, group_blurb). */
export const groupBlurbs: Record<string, string> = {
  System: "Temp files, update caches, error reports and logs",
  Browsers: "Caches of every browser profile",
  Applications: "Caches and logs of apps like Discord, Spotify and Steam",
  Developer: "Package manager and build caches",
  "Deep Clean": "Auto-detected app caches, stray temp and old log files",
  Privacy: "Browsing history, cookies and recent-file lists",
  Advanced: "Powerful system cleanups for experienced users",
};

// The categories the app shows first on its Clean page.
const DEMO_GROUPS = ["System", "Browsers", "Applications", "Developer", "Deep Clean"];

/** What the demo window shows: the app's first categories, with the real selection counts. */
export const demoWindow = {
  groups: DEMO_GROUPS.map((name) => {
    const list = catalog.targets.filter((t) => t.group === name);
    return { name, blurb: groupBlurbs[name], picked: list.filter((t) => t.defaultOn).length, total: list.length };
  }),
  selected: catalog.targets.filter((t) => t.defaultOn).length,
  total: catalog.count,
};

export const levels: Record<Level, { label: string; color: string; text: string }> = {
  safe: { label: "Safe", color: "var(--color-safe)", text: "Pure caches and temp files. Apps and Windows rebuild them automatically." },
  recommended: {
    label: "Recommended",
    color: "var(--color-recommended)",
    text: "Safe to remove, with a small trade-off, like logs you might want when troubleshooting.",
  },
  expert: {
    label: "Expert",
    color: "var(--color-expert)",
    text: "Powerful cleanups with real trade-offs. Never selected for you, always confirmed separately.",
  },
};
