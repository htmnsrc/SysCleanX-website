// Submits every URL in out/sitemap.xml to IndexNow (Bing, DuckDuckGo, Yandex, Seznam, Naver)
// so search engines re-crawl immediately after a deploy.
//   node scripts/indexnow.mjs
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const KEY = "c8a4f21d9e6b4037a1d5e89c4f02b761";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://syscleanx.web.app").replace(/\/$/, "");
const host = new URL(siteUrl).host;

const xml = await readFile(path.join(root, "out/sitemap.xml"), "utf8");
const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
if (urlList.length === 0) throw new Error("No <loc> entries found in out/sitemap.xml");

const body = {
  host,
  key: KEY,
  keyLocation: `${siteUrl}/${KEY}.txt`,
  urlList,
};

const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify(body),
});

console.log(`IndexNow     HTTP ${res.status} (${urlList.length} URLs submitted for ${host})`);
if (!res.ok) {
  console.error(await res.text());
  process.exit(1);
}
