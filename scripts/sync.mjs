// Copies everything the site shows about the app into this folder, so `next build`
// works offline and the site always matches the app:
//
//   data/targets.json      the cleaning list, from crates/core/src/targets.toml
//   data/releases.json     GitHub releases: versions, notes, download links, checksums
//   data/repo.json         stars and license
//   data/screenshots.json  screenshot sizes (for layout without jumps)
//   data/readme.md         the app's README, which the docs pages are built from
//   data/contributors.json who has contributed, with small avatars inlined
//   public/screenshots/    app screenshots as WebP, 1600 and 800 px wide
//   app/icon.png, app/apple-icon.png, app/favicon.ico
//   app/opengraph-image.jpg, app/twitter-image.jpg   the link preview, drawn by scripts/share.mjs
//
// Reads the app repo next to this folder (../SysCleanX, or $SYSCLEANX_REPO) and falls back
// to GitHub. Run it after every app release, then build and deploy:
//   npm run sync
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { parse } from "smol-toml";

const REPO = "htmnsrc/SysCleanX";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const appRepo = path.resolve(root, process.env.SYSCLEANX_REPO ?? "../SysCleanX");
const useLocal = existsSync(path.join(appRepo, "crates/core/src/targets.toml"));

const SCREENSHOTS = ["clean", "clean-details", "clean-light", "apps", "store", "startup", "services", "repair", "disk", "duplicates", "settings"];

/** A file from the app repo: the local clone when there is one, otherwise GitHub. */
async function appFile(rel) {
  if (useLocal) return readFile(path.join(appRepo, rel));
  const res = await fetch(`https://raw.githubusercontent.com/${REPO}/main/${rel}`);
  if (!res.ok) throw new Error(`${rel}: HTTP ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
}

async function github(endpoint) {
  const headers = { Accept: "application/vnd.github+json", "User-Agent": "syscleanx-website-sync" };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const res = await fetch(`https://api.github.com/repos/${REPO}${endpoint}`, { headers });
  if (!res.ok) throw new Error(`GitHub ${endpoint}: HTTP ${res.status}`);
  return res.json();
}

async function writeJson(rel, value) {
  await mkdir(path.dirname(path.join(root, rel)), { recursive: true });
  await writeFile(path.join(root, rel), JSON.stringify(value, null, 2) + "\n");
}

/** The cleaning list, expanded the same way the app does it (see targets.rs). */
function buildTargets(toml) {
  const file = parse(toml);
  const fromFile = (file.target ?? []).map((t) => ({
    id: t.id,
    name: t.name,
    group: t.group,
    level: t.level,
    description: t.description ?? "",
    admin: Boolean(t.admin),
    defaultOn: t.default_on ?? t.level !== "expert",
  }));
  // Each Chromium browser becomes a cache, a history and a cookies target.
  const chromium = (file.chromium ?? []).flatMap((c) => [
    {
      id: c.id,
      name: c.name,
      group: "Browsers",
      level: "safe",
      description: `${c.name} cache, code cache, GPU and shader caches for every profile.`,
      admin: false,
      defaultOn: true,
      family: "chromium-cache",
    },
    {
      id: `${c.id}-history`,
      name: `${c.name} browsing history`,
      group: "Privacy",
      level: "recommended",
      description: "Visited pages, typed URLs and top sites. Bookmarks and passwords are kept.",
      admin: false,
      defaultOn: false,
      family: "chromium-history",
    },
    {
      id: `${c.id}-cookies`,
      name: `${c.name} cookies`,
      group: "Privacy",
      level: "expert",
      description: "Signs you out of websites.",
      admin: false,
      defaultOn: false,
      family: "chromium-cookies",
    },
  ]);
  const browsers = (file.chromium ?? []).map((c) => c.name);
  const groups = [...new Set([...fromFile, ...chromium].map((t) => t.group))];
  // Within a group the generated browser entries come first, like the README table.
  const targets = groups.flatMap((g) => [...chromium, ...fromFile].filter((t) => t.group === g));
  return { count: targets.length, groups, browsers, targets };
}

function release(r) {
  return {
    tag: r.tag_name,
    version: r.tag_name.replace(/^v/, ""),
    name: r.name || r.tag_name,
    date: r.published_at,
    url: r.html_url,
    prerelease: r.prerelease,
    notes: r.body ?? "",
    assets: r.assets.map((a) => ({
      name: a.name,
      size: a.size,
      url: a.browser_download_url,
      sha256: a.digest?.startsWith("sha256:") ? a.digest.slice(7) : null,
    })),
  };
}

/** A .ico holding PNG images (supported since Windows Vista and by every browser). */
function ico(pngs) {
  const header = Buffer.alloc(6 + 16 * pngs.length);
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(pngs.length, 4);
  let offset = header.length;
  pngs.forEach(({ size, data }, i) => {
    const e = 6 + 16 * i;
    header.writeUInt8(size >= 256 ? 0 : size, e);
    header.writeUInt8(size >= 256 ? 0 : size, e + 1);
    header.writeUInt16LE(1, e + 4); // colour planes
    header.writeUInt16LE(32, e + 6); // bits per pixel
    header.writeUInt32LE(data.length, e + 8);
    header.writeUInt32LE(offset, e + 12);
    offset += data.length;
  });
  return Buffer.concat([header, ...pngs.map((p) => p.data)]);
}

async function syncImages() {
  await mkdir(path.join(root, "public/screenshots"), { recursive: true });
  const sizes = {};
  for (const name of SCREENSHOTS) {
    const png = await appFile(`docs/screenshots/${name}.png`);
    const { width, height } = await sharp(png).metadata();
    sizes[name] = { width, height };
    for (const w of [1600, 800]) {
      const resized = sharp(png).resize({ width: w });
      await resized.clone().avif({ quality: 68, effort: 6 }).toFile(path.join(root, `public/screenshots/${name}-${w}.avif`));
      await resized.clone().webp({ quality: 84 }).toFile(path.join(root, `public/screenshots/${name}-${w}.webp`));
    }
  }
  await writeJson("data/screenshots.json", sizes);

  const icon = await appFile("crates/gui/assets/icon.png");
  await writeFile(path.join(root, "app/icon.png"), icon);
  await sharp(icon).resize(64, 64).webp({ quality: 90 }).toFile(path.join(root, "public/logo-64.webp"));
  await sharp(icon).resize(180).flatten({ background: "#0c0e12" }).png().toFile(path.join(root, "app/apple-icon.png"));
  const small = await Promise.all([16, 32, 48].map(async (size) => ({ size, data: await sharp(icon).resize(size).png().toBuffer() })));
  await writeFile(path.join(root, "app/favicon.ico"), ico(small));
  await sharp(icon).resize(192).png().toFile(path.join(root, "public/icon-192.png"));
  return Object.keys(sizes).length;
}

console.log(`Reading the app from ${useLocal ? appRepo : `github.com/${REPO}`}`);

const targets = buildTargets((await appFile("crates/core/src/targets.toml")).toString("utf8"));
await writeJson("data/targets.json", targets);
console.log(`targets      ${targets.count} cleaning targets in ${targets.groups.length} groups`);

try {
  const releases = (await github("/releases?per_page=30")).filter((r) => !r.draft).map(release);
  await writeJson("data/releases.json", releases);
  const latestRel = releases.find((r) => !r.prerelease) ?? releases[0];
  const instAsset = latestRel?.assets.find((a) => /setup/i.test(a.name) && a.name.endsWith(".exe"));
  const portAsset = latestRel?.assets.find((a) => !/setup/i.test(a.name) && a.name.endsWith(".exe"));
  if (instAsset && portAsset) {
    await writeJson("data/download.json", { installerSize: instAsset.size, portableSize: portAsset.size });
  }
  console.log(`releases     ${releases.map((r) => r.tag).join(", ")}`);
  const repo = await github("");
  await writeJson("data/repo.json", { stars: repo.stargazers_count, forks: repo.forks_count, license: repo.license?.spdx_id ?? null });
  console.log(`repo         ${repo.stargazers_count} stars`);

  // Contributors, bots left out. Avatars are inlined so pages load nothing from GitHub.
  const people = (await github("/contributors?per_page=100")).filter((p) => p.type !== "Bot" && !p.login.endsWith("[bot]"));
  const contributors = [];
  for (const p of people) {
    const res = await fetch(`${p.avatar_url}${p.avatar_url.includes("?") ? "&" : "?"}s=96`);
    const avatar = res.ok ? await sharp(Buffer.from(await res.arrayBuffer())).resize(64, 64).webp({ quality: 80 }).toBuffer() : null;
    contributors.push({ login: p.login, url: p.html_url, contributions: p.contributions, avatar: avatar ? `data:image/webp;base64,${avatar.toString("base64")}` : null });
  }
  await writeJson("data/contributors.json", contributors);
  console.log(`contributors ${contributors.map((c) => c.login).join(", ")}`);
} catch (e) {
  // Offline: keep the data from the last sync so the site still builds.
  console.warn(`GitHub data not updated (${e.message}); keeping the previous files.`);
}

console.log(`screenshots  ${await syncImages()} images and icons`);

// The link preview shows the app's screenshots, so it is drawn again from the new ones.
await import("./share.mjs");

await writeFile(path.join(root, "data/readme.md"), await appFile("README.md"));
console.log("readme       copied for the docs");
