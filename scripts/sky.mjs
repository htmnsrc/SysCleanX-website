// The site's backdrop, graded from a single moody Nordic twilight fjord plate
// (scripts/nordic-twilight.jpg) so every wallpaper on the site — hero, feature cards,
// tour, open-source night band, and link preview — shares one calm, restrained obsidian
// atmosphere. scripts/art.mjs writes the site wallpapers with it, and scripts/share.mjs
// draws the social preview card.
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const dir = path.dirname(fileURLToPath(import.meta.url));
export const SOURCE = path.join(dir, "nordic-twilight.jpg");

// A small seeded random generator, so every run draws identical stars.
export function random(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Palette tokens shared with --color-sky-* in app/globals.css.
export const SKY = { ink: "#030407", deep: "#05070c", navy: "#0a0f18", dusk: "#111a28", blue: "#2e4d78", bright: "#6d8fbd", glow: "#c6d5e8" };
export const NIGHT = { top: "#020305", high: "#04060a", low: "#080c14", horizon: "#0e1522" };
export const DARK = [[0, SKY.ink], [0.5, SKY.deep], [0.85, SKY.navy], [1, SKY.dusk]];

const n = (v) => (+v).toFixed(1);

let metaPromise;
const sourceMeta = () => (metaPromise ??= sharp(SOURCE).metadata());

/**
 * Grades a slice of the Nordic twilight photograph into a quiet, low-contrast obsidian
 * backdrop with soft top/edge falloff and fine film grain so dark tones never band.
 */
export async function backdrop({
  w,
  h,
  crop = { x: 0, y: 0, w: 1, h: 1 },
  position = "centre",
  mirror = false,
  brightness = 0.64,
  saturation = 0.72,
  blur = 0,
  topDark = 0.56,
  midDark = 0.24,
  bottomDark = 0.34,
  vignette = 0.42,
  stars = 0,
  seed = 1,
  grain = 0.024,
}) {
  const { width: srcW, height: srcH } = await sourceMeta();
  const left = Math.max(0, Math.min(srcW - 1, Math.round(crop.x * srcW)));
  const top = Math.max(0, Math.min(srcH - 1, Math.round(crop.y * srcH)));
  const width = Math.max(1, Math.min(srcW - left, Math.round(crop.w * srcW)));
  const height = Math.max(1, Math.min(srcH - top, Math.round(crop.h * srcH)));

  let base = sharp(SOURCE).extract({ left, top, width, height });
  if (mirror) base = base.flop();
  base = base.resize({ width: w, height: h, fit: "cover", position, kernel: sharp.kernel.lanczos3 });
  base = base.modulate({ brightness, saturation });
  if (blur > 0) base = base.blur(blur);

  const rand = random(seed + 999);
  const dots = Array.from({ length: stars }, () => {
    const y = rand() ** 1.7 * 0.62 * h;
    const r = 0.45 + rand() ** 3 * 1.15;
    return `<circle cx="${n(rand() * w)}" cy="${n(y)}" r="${r.toFixed(2)}" fill="#dbe4f0" opacity="${(0.06 + rand() * 0.34 * (1 - y / h)).toFixed(2)}"/>`;
  }).join("");

  const veil = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs>
    <linearGradient id="v" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#050608" stop-opacity="${topDark}"/>
      <stop offset="0.48" stop-color="#050608" stop-opacity="${midDark}"/>
      <stop offset="0.82" stop-color="#050608" stop-opacity="${(midDark * 0.85).toFixed(3)}"/>
      <stop offset="1" stop-color="#08090c" stop-opacity="${bottomDark}"/>
    </linearGradient>
    <radialGradient id="vig" cx="0.5" cy="0.58" r="0.68">
      <stop offset="0.4" stop-color="#050608" stop-opacity="0"/>
      <stop offset="1" stop-color="#050608" stop-opacity="${vignette}"/>
    </radialGradient>
    ${grain ? `<filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="${seed}" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 ${grain} 0"/></filter>` : ""}
  </defs>
  <rect width="${w}" height="${h}" fill="url(#v)"/>
  <rect width="${w}" height="${h}" fill="url(#vig)"/>
  ${dots}
  ${grain ? `<rect width="${w}" height="${h}" filter="url(#grain)"/>` : ""}
</svg>`;

  return base
    .composite([{ input: Buffer.from(veil) }])
    .png()
    .toBuffer();
}
