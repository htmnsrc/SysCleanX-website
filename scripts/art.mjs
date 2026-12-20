// Grades the site's subtle Nordic twilight wallpapers and writes AVIF and WebP versions
// to public/art/, with sizes in data/art.json. Every image comes from the same calm dark
// twilight fjord scene (scripts/nordic-twilight.jpg), softened and tone-mapped into the
// site's obsidian palette so typography and dark app panels always stay crisp.
// Run only when changing the art:
//   node scripts/art.mjs            (writes the images)
//   node scripts/art.mjs --preview  (also writes a contact sheet to art-preview.png)
import { mkdir, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { backdrop } from "./sky.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const ART = {
  // Hero & Download header: deep quiet sky overhead, subtle misty basalt horizon & dark
  // water whispering behind the floating app window.
  hero: {
    w: 2560,
    h: 1700,
    widths: [840, 1280, 1920],
    crop: { x: 0.0, y: 0.0, w: 1.0, h: 1.0 },
    position: "south",
    brightness: 0.62,
    saturation: 0.72,
    topDark: 0.56,
    midDark: 0.24,
    bottomDark: 0.36,
    vignette: 0.44,
    seed: 4,
  },
  // Open-source night band: deeper midnight twilight under a whisper of distant stars.
  night: {
    w: 2560,
    h: 1440,
    widths: [840, 1280, 1920],
    crop: { x: 0.0, y: 0.0, w: 1.0, h: 0.98 },
    mirror: true,
    brightness: 0.52,
    saturation: 0.68,
    topDark: 0.64,
    midDark: 0.32,
    bottomDark: 0.48,
    vignette: 0.46,
    stars: 95,
    seed: 3,
  },
  // Wide tour stage: calm dark twilight framing the floating tab bar and app screenshots.
  wide: {
    w: 2400,
    h: 1350,
    widths: [840, 1200, 2400],
    crop: { x: 0.04, y: 0.04, w: 0.92, h: 0.94 },
    brightness: 0.58,
    saturation: 0.7,
    topDark: 0.62,
    midDark: 0.28,
    bottomDark: 0.4,
    vignette: 0.44,
    seed: 5,
  },
};

// Feature card stages: 6 distinct, softly defocused atmospheric slices of the same
// twilight fjord so no two cards match while every panel reads cleanly on top.
const CARD = { w: 1600, h: 1100, widths: [512, 800, 1600] };
const CARDS = [
  { crop: { x: 0.0, y: 0.14, w: 0.58, h: 0.86 }, mirror: false, brightness: 0.58, topDark: 0.5, midDark: 0.28, bottomDark: 0.36, seed: 11 },
  { crop: { x: 0.22, y: 0.12, w: 0.56, h: 0.88 }, mirror: false, brightness: 0.56, topDark: 0.52, midDark: 0.28, bottomDark: 0.38, seed: 12 },
  { crop: { x: 0.42, y: 0.14, w: 0.58, h: 0.86 }, mirror: false, brightness: 0.58, topDark: 0.5, midDark: 0.26, bottomDark: 0.36, seed: 13 },
  { crop: { x: 0.08, y: 0.16, w: 0.58, h: 0.84 }, mirror: true, brightness: 0.56, topDark: 0.52, midDark: 0.28, bottomDark: 0.38, seed: 14 },
  { crop: { x: 0.34, y: 0.16, w: 0.62, h: 0.84 }, mirror: true, brightness: 0.58, topDark: 0.5, midDark: 0.26, bottomDark: 0.36, seed: 15 },
  { crop: { x: 0.16, y: 0.18, w: 0.64, h: 0.82 }, mirror: false, brightness: 0.55, topDark: 0.54, midDark: 0.3, bottomDark: 0.4, seed: 16 },
];

// Clear out the old pictures first: every file in public/art comes from this script.
const out = path.join(root, "public/art");
await mkdir(out, { recursive: true });
for (const f of await readdir(out)) await rm(path.join(out, f));

const sizes = {};
const previews = [];
const save = async (name, png, spec) => {
  for (const w of spec.widths) {
    const img = sharp(png).resize({ width: w });
    await img.clone().avif({ quality: 62, effort: 6 }).toFile(path.join(out, `${name}-${w}.avif`));
    await img.clone().webp({ quality: 82 }).toFile(path.join(out, `${name}-${w}.webp`));
  }
  sizes[name] = { width: spec.w, height: spec.h, widths: spec.widths };
  console.log(`${name.padEnd(8)} ${spec.w}x${spec.h}`);
};

for (const [name, spec] of Object.entries(ART)) {
  const png = await backdrop(spec);
  await save(name, png, spec);
  previews.push({ name, png });
}

for (let i = 0; i < CARDS.length; i++) {
  const png = await backdrop({
    ...CARD,
    ...CARDS[i],
    saturation: 0.68,
    blur: 1.6,
    vignette: 0.42,
    grain: 0.024,
  });
  await save(`sky-${i + 1}`, png, CARD);
  previews.push({ name: `sky-${i + 1}`, png });
}

await writeFile(path.join(root, "data/art.json"), JSON.stringify(sizes, null, 2) + "\n");

if (process.argv.includes("--preview")) {
  const tiles = await Promise.all(previews.map(({ png }) => sharp(png).resize(480, 320, { fit: "cover" }).png().toBuffer()));
  const cols = 3;
  await sharp({ create: { width: cols * 480, height: Math.ceil(tiles.length / cols) * 320, channels: 3, background: "#000" } })
    .composite(tiles.map((input, i) => ({ input, left: (i % cols) * 480, top: Math.floor(i / cols) * 320 })))
    .png()
    .toFile(path.join(root, "art-preview.png"));
  console.log("preview: art-preview.png");
}
