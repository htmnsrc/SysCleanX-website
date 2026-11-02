// Draws the site's wallpapers and writes AVIF and WebP versions to public/art/, with
// sizes in data/art.json. They are all one sky, in the manner of Windows 11's dark theme:
// near-black navy, lit by silk ribbons of Windows blue that burn white where they turn,
// and the same sky at night with silver light and stars. Every feature card is cut from
// one long panorama of it, so the cards read as windows onto the same sky. One palette
// for every picture keeps the page calm; the only other colours on the site belong to the
// app, inside its pictures. Everything is drawn here, so there is nothing to license or
// credit. Run only when changing the art:
//   node scripts/art.mjs            (writes the images)
//   node scripts/art.mjs --preview  (also writes a contact sheet to art-preview.png)
import { mkdir, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { DARK, NIGHT, R, SILK, SILVER, SKY, haze, ribbon, wallpaper } from "./sky.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const ART = {
  // The hero: dark overhead for the headline; silk rises up both sides and sweeps across
  // the bottom, through the blue light the product window floats in.
  hero: {
    w: 2560,
    h: 1700,
    widths: [1280, 1920],
    sky: DARK,
    glows: [
      { x: 0.5, y: 0.95, r: 0.62, color: SKY.blue, opacity: 0.5 },
      { x: 0.5, y: -0.1, r: 0.5, color: SKY.bright, opacity: 0.07 },
    ],
    ribbons: [
      { ...haze, seed: 12, points: [[-0.1, 0.8], [0.3, 0.92], [0.7, 0.84], [1.1, 0.97]], thickness: 440 },
      { ...R, seed: 1, points: [[-0.12, 1.02], [0.25, 0.9], [0.6, 0.83], [0.86, 0.6], [0.97, 0.3], [1.06, -0.05]], thickness: 290, twists: 2.2 },
      { ...R, seed: 2, points: [[-0.08, 0.08], [0.06, 0.4], [0.14, 0.7], [0.45, 0.95], [1.12, 0.88]], thickness: 210, twists: 2.4, phase: 1.2, opacity: 0.4, colors: [...SILK].reverse() },
    ],
  },
  // The same sky at night, for the section that closes the page.
  night: {
    w: 2560,
    h: 1440,
    widths: [1280, 1920],
    sky: [[0, NIGHT.top], [0.45, NIGHT.high], [0.8, NIGHT.low], [1, NIGHT.horizon]],
    stars: 320,
    seed: 3,
    glows: [{ x: 0.5, y: 1.05, r: 0.6, color: "#2a5aa8", opacity: 0.35 }],
    ribbons: [
      { ...haze, colors: SILVER, seed: 13, points: [[-0.1, 0.92], [0.45, 0.84], [1.1, 0.96]], thickness: 300, opacity: 0.18, body: 0.16 },
      { ...R, colors: SILVER, seed: 3, points: [[-0.1, 0.78], [0.25, 0.66], [0.55, 0.74], [0.8, 0.6], [1.1, 0.66]], thickness: 220, twists: 1.8, opacity: 0.34, glow: 0.18, edge: 0.3 },
    ],
  },
  // Wide, for the screenshot tour.
  wide: {
    w: 2400,
    h: 1350,
    widths: [1200, 2400],
    sky: DARK,
    glows: [{ x: 0.5, y: 0.8, r: 0.6, color: SKY.blue, opacity: 0.42 }],
    ribbons: [
      { ...haze, seed: 14, points: [[-0.1, 0.6], [0.5, 0.48], [1.1, 0.66]], thickness: 420 },
      { ...R, seed: 10, points: [[-0.1, 0.42], [0.3, 0.22], [0.6, 0.38], [1.1, 0.12]], thickness: 270, twists: 1.6 },
      { ...R, seed: 11, points: [[-0.1, 0.95], [0.4, 0.8], [0.75, 0.9], [1.1, 0.74]], thickness: 190, twists: 2.4, opacity: 0.34, colors: [...SILK].reverse() },
    ],
  },
};

// The panorama the feature cards are cut from: one long stretch of sky with a ribbon
// that weaves along it and pools of haze at different places, so no two cards match
// but all of them share the same light.
const PANORAMA = {
  w: 9600,
  h: 1100,
  sky: [[0, SKY.deep], [0.6, SKY.navy], [1, SKY.dusk]],
  glows: [0.07, 0.24, 0.41, 0.58, 0.75, 0.92].map((x, i) => ({ x, y: [0.7, 0.35, 0.8, 0.5, 0.25, 0.65][i], r: 0.1, color: SKY.blue, opacity: 0.42 })),
  ribbons: [
    { ...haze, seed: 40, points: [[-0.02, 0.3], [0.12, 0.75], [0.3, 0.4], [0.46, 0.8], [0.62, 0.3], [0.8, 0.72], [1.02, 0.35]], thickness: 340, opacity: 0.18, body: 0.2 },
    { ...R, seed: 41, points: [[-0.02, 0.8], [0.12, 0.55], [0.26, 0.66], [0.4, 0.36], [0.55, 0.58], [0.7, 0.4], [0.85, 0.68], [1.02, 0.42]], thickness: 220, twists: 4, taper: false, opacity: 0.4, glow: 0.32, edge: 0.4 },
  ],
};
const CARDS = 6;
const CARD = { w: 1600, h: 1100, widths: [800, 1600] };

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

// The hero also comes apart into layers so the page can float its two sharp ribbons on
// their own currents. Everything that does not move (the sky, the haze and the hazy
// ribbon) is baked into one opaque background, so the browser composites just three
// images. They stop at 1920 px: these are soft pictures, and smaller layers keep the
// GPU's memory (and the re-decoding when scrolling back up) small.
{
  const spec = ART.hero;
  const [hazy, ...silk] = spec.ribbons;
  const layers = {
    bg: wallpaper({ ...spec, ribbons: [hazy] }),
    ...Object.fromEntries(
      silk.map((r, i) => [
        ["a", "b"][i],
        `<svg xmlns="http://www.w3.org/2000/svg" width="${spec.w}" height="${spec.h}" viewBox="0 0 ${spec.w} ${spec.h}">${ribbon(`l${i}`, spec.w, spec.h, r)}</svg>`,
      ]),
    ),
  };
  for (const [layer, svg] of Object.entries(layers)) {
    const png = await sharp(Buffer.from(svg)).png().toBuffer();
    await save(`hero-${layer}`, png, spec, { alphaQuality: 90 });
  }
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
