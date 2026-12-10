// Everything here comes from data/, which `npm run sync` fills from the app repo and GitHub.
import artJson from "@/data/art.json";
import contributorsJson from "@/data/contributors.json";
import releasesJson from "@/data/releases.json";
import repoJson from "@/data/repo.json";
import screenshotsJson from "@/data/screenshots.json";
import targetsJson from "@/data/targets.json";
import { site } from "@/lib/site";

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

const isSetupExe = (a: Asset) => /setup/i.test(a.name) && a.name.endsWith(".exe");
const isPortableExe = (a: Asset) => !/setup/i.test(a.name) && a.name.endsWith(".exe");
const hasBothExes = (r: Release) => r.assets.some(isSetupExe) && r.assets.some(isPortableExe);

const fallbackRelease: Release = {
  tag: "v0.0.0",
  version: "0.0.0",
  name: "SysCleanX",
  date: new Date(0).toISOString(),
  url: site.releases,
  prerelease: false,
  notes: "",
  assets: [],
};

export const releases = releasesJson as Release[];
export const latest =
  releases.find((r) => !r.prerelease && hasBothExes(r)) ??
  releases.find((r) => !r.prerelease) ??
  releases.find(hasBothExes) ??
  releases[0] ??
  fallbackRelease;

export const installer: Asset = latest.assets.find(isSetupExe) ?? {
  name: `SysCleanX-Setup-${latest.version}.exe`,
  size: 0,
  url: latest.url,
  sha256: null,
};

export const portable: Asset = latest.assets.find(isPortableExe) ?? {
  name: `SysCleanX-${latest.version}-Portable.exe`,
  size: 0,
  url: latest.url,
  sha256: null,
};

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
