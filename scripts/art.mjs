// Draws the site's wallpapers and writes AVIF and WebP versions to public/art/, with
// sizes in data/art.json. They are all one scene: large panes of frosted glass, tilted,
// in a near-black room, each with one clean steel-blue sheen and a rim that catches the
// light, over a soft floor light. No spots or blobs of light: the glass stays clean.
// Every feature card is cut from one long panorama of it, so the cards read as windows
// onto the same room. One palette for every picture keeps the page calm; the only other
// colours on the site belong to the app, inside its pictures. Everything is drawn here, so
// there is nothing to license or credit. Run only when changing the art:
//   node scripts/art.mjs            (writes the images)
//   node scripts/art.mjs --preview  (also writes a contact sheet to art-preview.png)
import { mkdir, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { DARK, NIGHT, SKY, wallpaper } from "./sky.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

// Sizes of lights and panes are in the picture's height (see sky.mjs).
const ART = {
  // The hero: dark overhead for the headline, a pane leaning in from each side with light
  // behind it, and a pool of light low in the middle, where the product window floats.
  hero: {
    w: 2560,
    h: 1700,
    widths: [1280, 1920],
    sky: DARK,
    light: [
      { x: 0.5, y: 1.1, rx: 0.9, ry: 0.32, color: SKY.blue, opacity: 0.6 },
    ],
    panes: [
      { x: -0.06, y: 0.42, w: 0.9, h: 1.5, angle: 24, r: 0.08 },
      { x: 1.07, y: 0.5, w: 0.9, h: 1.6, angle: 24, r: 0.08, flip: true, sheen: 0.85 },
    ],
    seed: 4,
  },
  // The same room at night, for the section that closes the page: the words sit on the
  // left, one pane stands on the right in a cold, dim light, under a few faint stars.
  night: {
    w: 2560,
    h: 1440,
    widths: [1280, 1920],
    sky: [[0, NIGHT.top], [0.45, NIGHT.high], [0.8, NIGHT.low], [1, NIGHT.horizon]],
    stars: 140,
    seed: 3,
    light: [
      { x: 0.5, y: 1.1, rx: 0.9, ry: 0.32, color: SKY.blue, opacity: 0.4 },
    ],
    panes: [{ x: 0.92, y: 0.46, w: 0.75, h: 1.6, angle: -20, r: 0.07, flip: true, sheen: 0.7 }],
  },
  // Wide, for the screenshot tour: panes on both sides leaning the other way, and light
  // under the screenshot.
  wide: {
    w: 2400,
    h: 1350,
    widths: [1200, 2400],
    sky: DARK,
    light: [
      { x: 0.5, y: 1.05, rx: 0.9, ry: 0.35, color: SKY.blue, opacity: 0.5 },
    ],
    panes: [
      { x: -0.05, y: 0.55, w: 0.85, h: 1.6, angle: -22, r: 0.08, sheen: 0.85 },
      { x: 1.05, y: 0.45, w: 0.85, h: 1.6, angle: -22, r: 0.08, flip: true },
    ],
    seed: 5,
  },
};

// The panorama the feature cards are cut from: one long room, with a pane leaning into
// each card from the left, each at its own angle with its own clean sheen, so no two cards match but all of them share the same light. Each pane spills
// into the right-hand side of the card before it, as through neighbouring windows.
const CARDS = 6;
const CARD = { w: 1600, h: 1100, widths: [800, 1600] };
const PANORAMA = (() => {
  const w = CARD.w * CARDS;
  const h = CARD.h;
  const light = [];
  const panes = [];
  const angles = [20, 25, -18, -23, 26, 17];
  const offsets = [0.62, 0.55, 0.66, 0.58, 0.62, 0.56];
  const sheens = [1, 0.85, 0.95, 0.8, 1, 0.9];
  for (let i = 0; i < CARDS; i++) {
    const mid = (i + 0.5) / CARDS;
    const x = mid - (offsets[i] * h) / w;
    panes.push({ x, y: 0.5, w: 0.95, h: 2, angle: angles[i], r: 0.08, flip: angles[i] < 0, sheen: sheens[i] });
    light.push({ x: mid, y: 1.08, rx: 0.8, ry: 0.3, color: SKY.blue, opacity: 0.5 });
  }
  return { w, h, sky: [[0, SKY.ink], [0.55, SKY.deep], [1, SKY.navy]], light, panes, seed: 6 };
})();

// Clear out the old pictures first: every file in public/art comes from this script.
const out = path.join(root, "public/art");
await mkdir(out, { recursive: true });
for (const f of await readdir(out)) await rm(path.join(out, f));

const sizes = {};
const previews = [];
const save = async (name, png, spec, opts = {}) => {
  for (const w of spec.widths) {
    const img = sharp(png).resize({ width: w });
    await img.clone().avif({ quality: 60, effort: 6 }).toFile(path.join(out, `${name}-${w}.avif`));
    await img.clone().webp({ quality: 82, ...opts }).toFile(path.join(out, `${name}-${w}.webp`));
  }
  sizes[name] = { width: spec.w, height: spec.h, widths: spec.widths };
  console.log(`${name.padEnd(8)} ${spec.w}x${spec.h}`);
};

for (const [name, spec] of Object.entries(ART)) {
  const png = await sharp(Buffer.from(wallpaper(spec))).png().toBuffer();
  await save(name, png, spec);
  previews.push({ name, png });
}

const panorama = await sharp(Buffer.from(wallpaper(PANORAMA)), { limitInputPixels: false }).png().toBuffer();
for (let i = 0; i < CARDS; i++) {
  const left = Math.round((i * (PANORAMA.w - CARD.w)) / (CARDS - 1));
  const png = await sharp(panorama, { limitInputPixels: false }).extract({ left, top: 0, width: CARD.w, height: CARD.h }).png().toBuffer();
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
