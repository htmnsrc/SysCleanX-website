// Draws the link preview: the card that shows when the site is shared (Open Graph and
// X), in the site's own style. The sky from scripts/sky.mjs, the app's icon and name, and
// the app itself in its light and dark themes, from the synced screenshots, in Windows 11
// frames. Writes app/opengraph-image.jpg and app/twitter-image.jpg at 1280 x 640 (also the
// size GitHub asks for in a repository's social preview), and the card's fingerprint to
// data/share.json. The sync runs it after copying new screenshots; to run it alone:
//   node scripts/share.mjs
import { createHash } from "node:crypto";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DARK, R, SILK, SKY, haze, wallpaper } from "./sky.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

// The text is set in Geist, the site's typeface. sharp draws text through fontconfig, which
// only finds the font if told where it is, and reads that when it first sets any text.
const fonts = path.join(root, "node_modules/geist/dist/fonts/geist-sans");
const conf = path.join(os.tmpdir(), "syscleanx-share-fonts.conf");
await writeFile(
  conf,
  `<?xml version="1.0"?><!DOCTYPE fontconfig SYSTEM "fonts.dtd"><fontconfig><dir>${fonts}</dir><cachedir>${path.join(os.tmpdir(), "syscleanx-share-fontcache")}</cachedir></fontconfig>`,
);
process.env.FONTCONFIG_FILE = conf;
const { default: sharp } = await import("sharp");

// Laid out at 1280 x 640 and drawn at twice that, for fine lines and sharp type.
const W = 1280;
const H = 640;
const S = 2;

const dataUri = (buf) => `data:image/png;base64,${buf.toString("base64")}`;
const icon = await readFile(path.join(root, "app/icon.png"));

// The sky: silk rising up both sides of the title, and blue light pooling under the windows.
const sky = await sharp(
  Buffer.from(
    wallpaper({
      w: W * S,
      h: H * S,
      sky: DARK,
      glows: [
        { x: 0.5, y: 1.05, r: 0.6, color: SKY.blue, opacity: 0.6 },
        { x: 0.5, y: -0.25, r: 0.5, color: SKY.bright, opacity: 0.06 },
      ],
      ribbons: [
        { ...haze, seed: 21, points: [[-0.1, 0.6], [0.3, 0.78], [0.7, 0.7], [1.1, 0.86]], thickness: 420 },
        { ...R, seed: 22, points: [[-0.08, 1.05], [0.01, 0.7], [0.08, 0.36], [0.17, -0.08]], thickness: 280, twists: 2 },
        { ...R, seed: 23, points: [[1.08, 1.05], [0.99, 0.7], [0.92, 0.36], [0.83, -0.08]], thickness: 280, twists: 2.2, colors: [...SILK].reverse() },
      ],
    }),
  ),
)
  .png()
  .toBuffer();

/**
 * A window in Windows 11's frame: its title bar (icon, name, the three buttons), the
 * screenshot under it, rounded corners and a soft shadow. `light` picks the theme.
 */
async function windowSvg({ id, x, y, w, shot, light }) {
  const png = await sharp(path.join(root, `public/screenshots/${shot}-1600.webp`)).resize({ width: Math.round(w * S) }).png().toBuffer();
  const { height } = await sharp(png).metadata();
  const bar = 26;
  const h = bar + height / S;
  const ink = light ? "#1b1b1b" : "#ececec";
  const glyph = (cx) => `translate(${x + w - cx} ${y + bar / 2})`;
  return `
  <defs>
    <clipPath id="${id}-clip"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9"/></clipPath>
    <filter id="${id}-shadow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="24"/></filter>
  </defs>
  <rect x="${x}" y="${y + 20}" width="${w}" height="${h}" rx="9" fill="#000" opacity="0.6" filter="url(#${id}-shadow)"/>
  <g clip-path="url(#${id}-clip)">
    <rect x="${x}" y="${y}" width="${w}" height="${bar}" fill="${light ? "#f3f3f3" : "#202020"}"/>
    <image href="${dataUri(icon)}" x="${x + 10}" y="${y + 6}" width="14" height="14"/>
    <text x="${x + 31}" y="${y + 17}" font-family="Geist" font-size="11.5" fill="${ink}">SysCleanX</text>
    <g fill="none" stroke="${ink}" stroke-width="1" opacity="0.85">
      <path transform="${glyph(103)}" d="M-5 0H5"/>
      <rect transform="${glyph(69)}" x="-4.5" y="-4.5" width="9" height="9" rx="1"/>
      <path transform="${glyph(23)}" d="M-4.5 -4.5L4.5 4.5M4.5 -4.5L-4.5 4.5"/>
    </g>
    <image href="${dataUri(png)}" x="${x}" y="${y + bar}" width="${w}" height="${height / S}" preserveAspectRatio="none"/>
  </g>
  <rect x="${x + 0.5}" y="${y + 0.5}" width="${w - 1}" height="${h - 1}" rx="9" fill="none" stroke="${light ? "rgb(0 0 0 / 0.18)" : "rgb(255 255 255 / 0.16)"}"/>`;
}

// The title: the icon, then "Introducing" over the name, the whole group centred. The
// name is measured first, in the same type, so the group can be.
const NAME = { size: 108, spacing: -4.8 };
const measured = await sharp({
  text: { text: `<span letter_spacing="${Math.round(NAME.spacing * 1024)}">SysCleanX</span>`, font: `Geist SemiBold ${NAME.size}`, dpi: 72 },
}).metadata();
const ICON = 128;
const GAP = 30;
const left = Math.round((W - (ICON + GAP + measured.width)) / 2);
const text = left + ICON + GAP;

const overlay = `<svg xmlns="http://www.w3.org/2000/svg" width="${W * S}" height="${H * S}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="name" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0.3" stop-color="#ffffff"/>
      <stop offset="1" stop-color="${SKY.glow}"/>
    </linearGradient>
    <filter id="lift" x="-10%" y="-30%" width="120%" height="160%"><feGaussianBlur stdDeviation="16"/></filter>
  </defs>
  ${await windowSvg({ id: "light", x: 56, y: 236, w: 780, shot: "clean-light", light: true })}
  ${await windowSvg({ id: "dark", x: 498, y: 290, w: 726, shot: "clean", light: false })}
  <rect x="${left + 8}" y="70" width="${ICON - 16}" height="${ICON - 16}" rx="28" fill="${SKY.blue}" opacity="0.55" filter="url(#lift)"/>
  <image href="${dataUri(icon)}" x="${left}" y="52" width="${ICON}" height="${ICON}"/>
  <text x="${text}" y="86" font-family="Geist" font-weight="500" font-size="40" letter-spacing="-0.6" fill="#ffffff" fill-opacity="0.86">Introducing</text>
  <text x="${text - 4}" y="178" font-family="Geist" font-weight="600" font-size="${NAME.size}" letter-spacing="${NAME.spacing}" fill="url(#name)">SysCleanX</text>
</svg>`;

// Composited at full size first: sharp would otherwise shrink the sky before laying the rest on it.
const full = await sharp(sky)
  .composite([{ input: await sharp(Buffer.from(overlay)).png().toBuffer() }])
  .png()
  .toBuffer();
// WhatsApp leaves out preview images over about 300 KB, so the card is a JPEG kept under
// that, at the best quality that fits (full colour detail, for the small type in the windows).
let quality = 90;
let card;
do {
  card = await sharp(full).resize(W, H).jpeg({ quality, mozjpeg: true, chromaSubsampling: "4:4:4" }).toBuffer();
  quality -= 4;
} while (card.length > 280 * 1024 && quality >= 60);

await mkdir(path.join(root, "app"), { recursive: true });
for (const name of ["opengraph-image", "twitter-image"]) {
  await rm(path.join(root, `app/${name}.png`), { force: true });
  await writeFile(path.join(root, `app/${name}.jpg`), card);
  await writeFile(path.join(root, `app/${name}.alt.txt`), "SysCleanX, a fast and safe PC cleaner for Windows, in its light and dark themes");
}
// Pages link the card with its fingerprint, so apps that cached the old one fetch the new one.
const version = createHash("sha256").update(card).digest("hex").slice(0, 10);
await writeFile(path.join(root, "data/share.json"), JSON.stringify({ image: `/opengraph-image.jpg?v=${version}` }, null, 2) + "\n");
console.log(`share card   app/opengraph-image.jpg, ${W}x${H}, ${Math.round(card.length / 1024)} KB at quality ${quality + 4}`);
