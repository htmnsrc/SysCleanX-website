// The site's sky, as drawing code: silk ribbons, the sky they hang in, and the palette
// (shared with the --color-sky-* tokens in app/globals.css). scripts/art.mjs draws the
// wallpapers with it, and scripts/share.mjs the link preview.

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

// Catmull-Rom spline through the control points: position and direction at t in [0, 1].
function spline(points, t) {
  const n = points.length - 1;
  const f = Math.min(n - 1e-9, Math.max(0, t * n));
  const i = Math.floor(f);
  const u = f - i;
  const p0 = points[Math.max(0, i - 1)];
  const p1 = points[i];
  const p2 = points[i + 1];
  const p3 = points[Math.min(n, i + 2)];
  const at = (k) =>
    0.5 *
    (2 * p1[k] + (-p0[k] + p2[k]) * u + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * u * u + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * u * u * u);
  const d = (k) =>
    0.5 * (-p0[k] + p2[k] + 2 * (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * u + 3 * (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * u * u);
  return { x: at(0), y: at(1), dx: d(0), dy: d(1) };
}

/**
 * A silk ribbon: `strands` fine threads that follow one curve and twist around it,
 * so they cross where the ribbon turns edge-on. A blurred copy of its body glows.
 */
export function ribbon(id, w, h, r) {
  const rand = random(r.seed);
  const pts = r.points.map(([x, y]) => [x * w, y * h]);
  const steps = 180;
  const strands = [];
  const jitter = Array.from({ length: r.strands }, () => rand() * Math.PI * 2);
  for (let i = 0; i < r.strands; i++) {
    const u = i / (r.strands - 1) - 0.5;
    let d = "";
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const p = spline(pts, t);
      const len = Math.hypot(p.dx, p.dy) || 1;
      const nx = -p.dy / len;
      const ny = p.dx / len;
      const twist = Math.cos(Math.PI * r.twists * t + r.phase);
      const spread = r.thickness * (r.taper ? Math.sin(Math.PI * Math.min(1, Math.max(0, t * 1.05))) ** 0.6 : 1);
      const off = u * spread * twist + Math.sin(t * 9 + jitter[i]) * r.thickness * 0.012;
      d += `${s ? "L" : "M"}${(p.x + nx * off).toFixed(1)} ${(p.y + ny * off).toFixed(1)}`;
    }
    strands.push(d);
  }
  const first = pts[0];
  const last = pts[pts.length - 1];
  const stops = r.colors.map((c, i) => `<stop offset="${i / (r.colors.length - 1)}" stop-color="${c}"/>`).join("");
  const band = (lo, hi) => strands.filter((_, i) => Math.abs(i / (r.strands - 1) - 0.5) * 2 >= lo && Math.abs(i / (r.strands - 1) - 0.5) * 2 < hi);
  const lines = (list, opacity, extra = "") =>
    `<g fill="none" stroke="url(#${id})" stroke-width="${r.line}" stroke-linecap="round" opacity="${opacity}" ${extra}>${list.map((d) => `<path d="${d}"/>`).join("")}</g>`;
  const edges = [strands[0], strands[1], strands[r.strands - 2], strands[r.strands - 1]];
  const edge = (k) => strands[k].replace(/^M/, "");
  // The ribbon's body: down one edge and back along the other.
  const body = `M${edge(0)} L${strands[r.strands - 1].slice(1).split("L").reverse().join("L")} Z`;
  return `
  <defs>
    <linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${first[0]}" y1="${first[1]}" x2="${last[0]}" y2="${last[1]}">${stops}</linearGradient>
    <filter id="${id}-glow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="${r.thickness * 0.35}"/></filter>
    ${r.blur ? `<filter id="${id}-dof" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${r.blur}"/></filter>` : ""}
  </defs>
  <g ${r.blur ? `filter="url(#${id}-dof)"` : ""}>
    <path d="${body}" fill="url(#${id})" opacity="${r.glow}" filter="url(#${id}-glow)"/>
    <path d="${body}" fill="url(#${id})" opacity="${r.body}"/>
    ${lines(band(0, 0.5), r.opacity * 0.55)}
    ${lines(band(0.5, 0.85), r.opacity)}
    ${lines(band(0.85, 1.01), Math.min(1, r.opacity * 1.9))}
    <g fill="none" stroke="#fff" stroke-width="${r.line * 1.2}" stroke-linecap="round" opacity="${r.edge}">${edges.map((d) => `<path d="${d}"/>`).join("")}</g>
  </g>`;
}

// The palette, shared with the --color-sky-* tokens in app/globals.css.
export const SKY = { ink: "#02060e", deep: "#051026", navy: "#0a1d40", dusk: "#0e2b5e", blue: "#0b63ce", bright: "#3d9bff", glow: "#a5d4ff" };
export const NIGHT = { top: "#02050b", high: "#050d1e", low: "#0a1a37", horizon: "#13305f" };
// The silk: Windows blue at one end, burning white at the other.
export const SILK = [SKY.blue, SKY.bright, "#cfe7ff", "#ffffff"];
export const SILVER = ["#e3ebf7", "#b2c5e1", "#7c97c0", "#4f6b99"];

export function wallpaper({ w, h, sky, glows = [], ribbons = [], stars = 0, seed = 1, vignette = 0 }) {
  const glowDefs = glows
    .map(
      (g, i) =>
        `<radialGradient id="g${i}" cx="${g.x}" cy="${g.y}" r="${g.r}" gradientUnits="objectBoundingBox"><stop offset="0" stop-color="${g.color}" stop-opacity="${g.opacity}"/><stop offset="1" stop-color="${g.color}" stop-opacity="0"/></radialGradient>`,
    )
    .join("");
  // Stars: mostly faint pin-pricks, thinning out towards the horizon.
  const rand = random(seed + 999);
  const dots = Array.from({ length: stars }, () => {
    const y = rand() ** 1.6 * 0.78 * h;
    const r = 0.5 + rand() ** 3 * 1.6;
    return `<circle cx="${(rand() * w).toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}" fill="#fff" opacity="${(0.15 + rand() * 0.7 * (1 - y / h)).toFixed(2)}"/>`;
  }).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs>${glowDefs}
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">${sky.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join("")}</linearGradient>
    <radialGradient id="vig" cx="0.5" cy="0.45" r="0.75"><stop offset="0.55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="${vignette}"/></radialGradient>
  </defs>
  <rect width="${w}" height="${h}" fill="url(#sky)"/>
  ${glows.map((_, i) => `<rect width="${w}" height="${h}" fill="url(#g${i})"/>`).join("")}
  ${dots}
  ${ribbons.map((r, i) => ribbon(`r${i}`, w, h, r)).join("")}
  ${vignette ? `<rect width="${w}" height="${h}" fill="url(#vig)"/>` : ""}
</svg>`;
}

// Silk: fine threads of light, a faint body, and a bloom under it as on a dark screen.
export const R = { strands: 120, twists: 1.6, phase: 0.4, line: 1.3, opacity: 0.5, body: 0.14, glow: 0.42, edge: 0.45, taper: true, colors: SILK };
// The same ribbon, wide and out of focus, for depth behind the sharp ones: blue light
// only, so it reads as glow rather than fog.
export const haze = { ...R, strands: 36, opacity: 0.22, body: 0.26, glow: 0.45, edge: 0, blur: 26, colors: [SKY.blue, SKY.bright, SKY.blue] };
export const DARK = [[0, SKY.ink], [0.4, SKY.deep], [0.76, SKY.navy], [1, SKY.dusk]];
