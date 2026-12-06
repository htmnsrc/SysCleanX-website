// The site's backdrop, as drawing code: large panes of frosted glass, tilted, each with one
// clean steel-blue sheen, and the palette (shared with the --color-sky-* tokens in
// app/globals.css). scripts/art.mjs draws the wallpapers with it, and scripts/share.mjs
// the link preview.
//
// Everything is measured in the picture's height (u), so a pane or a light keeps its
// size whether the picture is a wide panorama or a tall card.

// A small seeded random generator, so every run draws the same pictures.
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

// The palette, shared with the --color-sky-* tokens in app/globals.css: graphite that
// cools to a deep slate, lit by a desaturated steel blue that pales to platinum.
export const SKY = { ink: "#030407", deep: "#05070c", navy: "#0a0f18", dusk: "#111a28", blue: "#2e4d78", bright: "#6d8fbd", glow: "#c6d5e8" };
export const NIGHT = { top: "#020305", high: "#04060a", low: "#080c14", horizon: "#0e1522" };
export const DARK = [[0, SKY.ink], [0.5, SKY.deep], [0.85, SKY.navy], [1, SKY.dusk]];

const n = (v) => (+v).toFixed(1);

/** The light in the room: a few wide, soft pools (the floor light under the window). */
function lights(w, h, list) {
  const defs = list
    .map(
      (l, i) =>
        `<radialGradient id="lg${i}" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${l.color}" stop-opacity="${l.opacity}"/><stop offset="0.45" stop-color="${l.color}" stop-opacity="${(l.opacity * 0.42).toFixed(3)}"/><stop offset="1" stop-color="${l.color}" stop-opacity="0"/></radialGradient>`,
    )
    .join("");
  const shapes = list
    .map((l, i) => {
      const x = l.x * w;
      const y = l.y * h;
      const turn = l.angle ? ` transform="rotate(${l.angle} ${n(x)} ${n(y)})"` : "";
      return `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(l.rx * h)}" ry="${n((l.ry ?? l.rx) * h)}" fill="url(#lg${i})"${turn}/>`;
    })
    .join("");
  return { defs, shapes };
}

/**
 * A pane of glass: a frosted slab with one clean sheen across it (light at the top
 * corner, `flip` for the other one), a lit rim that is brightest on two opposite
 * corners, a soft glow just inside the rim, and the slab's thickness showing as a
 * second, fainter edge. No spots of light: the glass stays clean.
 */
function pane(id, w, h, p) {
  const u = h;
  const pw = p.w * u;
  const ph = p.h * u;
  const r = (p.r ?? 0.06) * u;
  const t = `translate(${n(p.x * w)} ${n(p.y * h)}) rotate(${p.angle ?? 0})`;
  const rect = (extra = "", dx = 0, dy = 0) => `<rect x="${n(-pw / 2 + dx)}" y="${n(-ph / 2 + dy)}" width="${n(pw)}" height="${n(ph)}" rx="${n(r)}" ${extra}/>`;
  const rim = p.rim ?? 1;
  const sheen = p.sheen ?? 1;
  const line = Math.max(1.6, u * 0.0016);
  const lit = (o) => (o * rim).toFixed(3);
  return {
    defs: `
    <clipPath id="${id}c">${rect(`transform="${t}"`)}</clipPath>
    <linearGradient id="${id}rim" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity="${lit(0.85)}"/>
      <stop offset="0.22" stop-color="#fff" stop-opacity="${lit(0.24)}"/>
      <stop offset="0.55" stop-color="#fff" stop-opacity="${lit(0.06)}"/>
      <stop offset="0.82" stop-color="#fff" stop-opacity="${lit(0.18)}"/>
      <stop offset="1" stop-color="#fff" stop-opacity="${lit(0.55)}"/>
    </linearGradient>
    <linearGradient id="${id}tint" x1="${p.flip ? 1 : 0}" y1="0" x2="${p.flip ? 0.4 : 0.6}" y2="1">
      <stop offset="0" stop-color="${SKY.bright}" stop-opacity="${(0.58 * sheen).toFixed(3)}"/>
      <stop offset="0.4" stop-color="${SKY.blue}" stop-opacity="${(0.3 * sheen).toFixed(3)}"/>
      <stop offset="1" stop-color="${SKY.navy}" stop-opacity="0.2"/>
    </linearGradient>
    <linearGradient id="${id}frost" x1="0" y1="0" x2="0.35" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity="0.07"/>
      <stop offset="0.5" stop-color="#fff" stop-opacity="0.022"/>
      <stop offset="1" stop-color="#fff" stop-opacity="0.04"/>
    </linearGradient>
    <linearGradient id="${id}edge" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${SKY.glow}" stop-opacity="0.04"/>
      <stop offset="1" stop-color="${SKY.glow}" stop-opacity="${lit(0.34)}"/>
    </linearGradient>`,
    body: `
  <g transform="${t}" opacity="${p.shadow ?? 0.55}" filter="url(#shadow)">${rect('fill="#000"', u * 0.02, u * 0.05)}</g>
  <g transform="${t}">${rect(`fill="${SKY.navy}" stroke="url(#${id}edge)" stroke-width="${n(line)}"`, 0, (p.thick ?? 0.018) * u)}</g>
  <g clip-path="url(#${id}c)">
    <g transform="${t}">${rect(`fill="#090d14"`)}${rect(`fill="url(#${id}tint)"`)}${rect(`fill="url(#${id}frost)"`)}</g>
    <g transform="${t}" filter="url(#inner)">${rect(`fill="none" stroke="#fff" stroke-opacity="${lit(0.12)}" stroke-width="${n(u * 0.02)}"`)}</g>
  </g>
  <g transform="${t}">${rect(`fill="none" stroke="url(#${id}rim)" stroke-width="${n(line)}"`)}</g>`,
  };
}

/**
 * A wallpaper: the sky's gradient, its light, a few faint stars if asked, the panes over
 * them, and a whisper of grain so the dark gradients never band.
 */
export function wallpaper({ w, h, sky, light = [], panes = [], stars = 0, seed = 1, grain = 0.035 }) {
  const u = h;
  const L = lights(w, h, light);
  const P = panes.map((p, i) => pane(`p${i}`, w, h, p));
  const rand = random(seed + 999);
  const dots = Array.from({ length: stars }, () => {
    const y = rand() ** 1.6 * 0.8 * h;
    const r = 0.5 + rand() ** 3 * 1.4;
    return `<circle cx="${n(rand() * w)}" cy="${n(y)}" r="${r.toFixed(2)}" fill="#fff" opacity="${(0.08 + rand() * 0.45 * (1 - y / h)).toFixed(2)}"/>`;
  }).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">${sky.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join("")}</linearGradient>
    ${L.defs}
    <g id="lights">${L.shapes}</g>
    <filter id="shadow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="${n(u * 0.04)}"/></filter>
    <filter id="inner" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="${n(u * 0.012)}"/></filter>
    <filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="${seed}" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 ${grain} 0"/></filter>
    ${P.map((p) => p.defs).join("")}
  </defs>
  <rect width="${w}" height="${h}" fill="url(#sky)"/>
  <use href="#lights"/>
  ${dots}
  ${P.map((p) => p.body).join("")}
  ${grain ? `<rect width="${w}" height="${h}" filter="url(#grain)"/>` : ""}
</svg>`;
}
