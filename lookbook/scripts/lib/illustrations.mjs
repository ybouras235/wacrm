/**
 * Placeholder editorial illustrations (SVG).
 *
 * These stand in for the brand's photography until real shoots are
 * delivered: each look variant is rendered as a *pre-composed* image of the
 * model wearing an exact combination of garments, exactly like a photo
 * would be. Replace the files (or the URLs in the back-office) with real
 * photos — the front-end does not depend on this module.
 */

const SKIN = "#E3C4A8";
const SKIN_SHADE = "#D2AE91";
const HAIR = "#3A2A21";

/** Mix a hex color with black (amount < 0) or white (amount > 0). */
export function shade(hex, amount) {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255;
  let g = (n >> 8) & 255;
  let b = n & 255;
  const t = amount < 0 ? 0 : 255;
  const p = Math.abs(amount);
  r = Math.round((t - r) * p + r);
  g = Math.round((t - g) * p + g);
  b = Math.round((t - b) * p + b);
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

let gradientSeq = 0;
function fabric(defs, color) {
  const gid = `f${++gradientSeq}`;
  defs.push(
    `<linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${shade(color, 0.08)}"/><stop offset="0.55" stop-color="${color}"/><stop offset="1" stop-color="${shade(color, -0.12)}"/></linearGradient>`,
  );
  return `url(#${gid})`;
}

const fold = (d, color, w = 1.4) =>
  `<path d="${d}" fill="none" stroke="${shade(color, -0.22)}" stroke-opacity="0.55" stroke-width="${w}" stroke-linecap="round"/>`;

const mirror = (pts) => pts.map(([x, y]) => [600 - x, y]);
const poly = (pts) => `M ${pts.map(([x, y]) => `${x} ${y}`).join(" L ")} Z`;

// ---------------------------------------------------------------- figure parts

const ARM_L = [
  [247, 197],
  [229, 305],
  [223, 412],
  [240, 414],
  [250, 312],
  [268, 222],
];
const SLEEVE_L = [
  [244, 194],
  [225, 305],
  [219, 404],
  [243, 407],
  [253, 314],
  [271, 222],
];

function arms(defs, sleeveColor) {
  const out = [];
  out.push(`<path d="${poly(ARM_L)}" fill="${SKIN}"/>`, `<path d="${poly(mirror(ARM_L))}" fill="${SKIN}"/>`);
  out.push(
    `<ellipse cx="231" cy="425" rx="9" ry="15" fill="${SKIN_SHADE}"/>`,
    `<ellipse cx="369" cy="425" rx="9" ry="15" fill="${SKIN_SHADE}"/>`,
  );
  if (sleeveColor) {
    const fill = fabric(defs, sleeveColor);
    out.push(`<path d="${poly(SLEEVE_L)}" fill="${fill}"/>`, `<path d="${poly(mirror(SLEEVE_L))}" fill="${fill}"/>`);
    out.push(fold("M 240 300 Q 236 330 233 370", sleeveColor), fold("M 360 300 Q 364 330 367 370", sleeveColor));
  }
  return out.join("");
}

function torsoSkin() {
  return `<path d="M 288 160 L 312 160 L 314 186 Q 340 190 352 198 L 344 262 L 256 262 L 248 198 Q 260 190 286 186 Z" fill="${SKIN}"/>`;
}

function top(defs, kind, color) {
  const fill = fabric(defs, color);
  switch (kind) {
    case "camisole":
      return [
        `<path d="M 270 226 Q 300 238 330 226 L 336 262 Q 333 300 331 342 L 269 342 Q 267 300 264 262 Z" fill="${fill}"/>`,
        `<path d="M 274 228 L 280 192" stroke="${shade(color, -0.2)}" stroke-width="2"/>`,
        `<path d="M 326 228 L 320 192" stroke="${shade(color, -0.2)}" stroke-width="2"/>`,
        fold("M 288 250 Q 292 290 286 330", color),
        fold("M 314 252 Q 310 292 316 332", color),
      ].join("");
    case "tank":
      return [
        `<path d="M 262 200 Q 278 222 300 224 Q 322 222 338 200 L 342 262 Q 335 300 332 342 L 268 342 Q 265 300 258 262 Z" fill="${fill}"/>`,
        ...[270, 280, 290, 300, 310, 320, 330].map((x) => fold(`M ${x} 236 L ${x + (x - 300) * 0.04} 336`, color, 0.8)),
      ].join("");
    case "knit":
      return [
        `<path d="M 248 196 Q 270 188 288 186 Q 300 194 312 186 Q 330 188 352 196 L 344 264 Q 338 304 334 346 L 266 346 Q 262 304 256 264 Z" fill="${fill}"/>`,
        `<path d="M 266 334 L 334 334 L 334 346 L 266 346 Z" fill="${shade(color, -0.08)}"/>`,
        fold("M 300 196 Q 302 260 298 330", color, 1),
      ].join("");
    case "shirt":
    default:
      return [
        `<path d="M 248 196 Q 272 186 290 184 L 300 208 L 310 184 Q 328 186 352 196 L 344 264 Q 338 304 334 346 L 266 346 Q 262 304 256 264 Z" fill="${fill}"/>`,
        `<path d="M 288 182 L 300 210 L 280 204 Z" fill="${shade(color, -0.06)}"/>`,
        `<path d="M 312 182 L 300 210 L 320 204 Z" fill="${shade(color, -0.06)}"/>`,
        `<path d="M 300 210 L 300 340" stroke="${shade(color, -0.18)}" stroke-width="1"/>`,
        ...[232, 262, 292, 322].map((y) => `<circle cx="304" cy="${y}" r="2" fill="${shade(color, -0.3)}"/>`),
      ].join("");
  }
}

function legs() {
  return [
    `<path d="M 272 440 L 298 440 L 294 704 L 280 704 Z" fill="${SKIN}"/>`,
    `<path d="M 302 440 L 328 440 L 320 704 L 306 704 Z" fill="${SKIN}"/>`,
  ].join("");
}

function bottom(defs, kind, color) {
  const fill = fabric(defs, color);
  if (kind === "skirt") {
    return [
      `<path d="M 268 334 L 332 334 Q 348 430 370 604 Q 300 616 230 604 Q 252 430 268 334 Z" fill="${fill}"/>`,
      `<path d="M 268 334 L 332 334 L 333 350 L 267 350 Z" fill="${shade(color, -0.08)}"/>`,
      fold("M 284 356 Q 274 480 262 600", color),
      fold("M 300 356 L 300 608", color),
      fold("M 316 356 Q 326 480 338 600", color),
    ].join("");
  }
  return [
    `<path d="M 267 334 L 333 334 L 348 430 L 374 708 L 308 708 L 300 468 L 292 708 L 226 708 L 252 430 Z" fill="${fill}"/>`,
    `<path d="M 267 334 L 333 334 L 334 350 L 266 350 Z" fill="${shade(color, -0.08)}"/>`,
    fold("M 282 352 Q 270 520 252 704", color),
    fold("M 318 352 Q 330 520 348 704", color),
    fold("M 300 352 L 300 466", color, 1),
  ].join("");
}

function shoes(defs, kind, color, withTrousers) {
  const y = withTrousers ? 708 : 700;
  const fill = fabric(defs, color);
  if (kind === "sandals") {
    return [
      `<path d="M 262 ${y} L 296 ${y} L 300 ${y + 18} L 258 ${y + 18} Z" fill="${SKIN}"/>`,
      `<path d="M 304 ${y} L 338 ${y} L 342 ${y + 18} L 300 ${y + 18} Z" fill="${SKIN}"/>`,
      `<path d="M 256 ${y + 16} L 302 ${y + 16} L 302 ${y + 22} L 256 ${y + 22} Z" fill="${fill}"/>`,
      `<path d="M 298 ${y + 16} L 344 ${y + 16} L 344 ${y + 22} L 298 ${y + 22} Z" fill="${fill}"/>`,
      `<path d="M 264 ${y + 8} L 296 ${y + 6}" stroke="${shade(color, -0.2)}" stroke-width="4"/>`,
      `<path d="M 304 ${y + 6} L 336 ${y + 8}" stroke="${shade(color, -0.2)}" stroke-width="4"/>`,
    ].join("");
  }
  const toe = kind === "loafers" ? 6 : 10;
  return [
    `<path d="M 260 ${y} L 298 ${y} Q 302 ${y + 14} 296 ${y + 22} L 254 ${y + 22} Q ${254 - toe} ${y + 18} 260 ${y} Z" fill="${fill}"/>`,
    `<path d="M 302 ${y} L 340 ${y} Q ${346 + toe} ${y + 18} 346 ${y + 22} L 304 ${y + 22} Q 298 ${y + 14} 302 ${y} Z" fill="${fill}"/>`,
    kind === "mules"
      ? `<path d="M 262 ${y + 4} L 296 ${y + 4} M 304 ${y + 4} L 338 ${y + 4}" stroke="${SKIN}" stroke-width="5"/>`
      : `<path d="M 266 ${y + 8} L 290 ${y + 8} M 310 ${y + 8} L 334 ${y + 8}" stroke="${shade(color, 0.25)}" stroke-width="2"/>`,
  ].join("");
}

function jacket(defs, kind, color) {
  const fill = fabric(defs, color);
  const dark = shade(color, -0.1);
  const hem = kind === "trench" ? 612 : kind === "overshirt" ? 436 : 478;
  const flare = kind === "trench" ? 30 : 6;
  const left = [
    [244, 194],
    [290, 188],
    [kind === "overshirt" ? 296 : 293, kind === "overshirt" ? 220 : 300],
    [288, hem],
    [240 - flare, hem],
    [246, 340],
    [240, 262],
  ];
  const out = [`<path d="${poly(left)}" fill="${fill}"/>`, `<path d="${poly(mirror(left))}" fill="${fill}"/>`];
  if (kind === "overshirt") {
    out.push(
      `<path d="M 290 186 L 296 222 L 272 206 Z" fill="${dark}"/>`,
      `<path d="M 310 186 L 304 222 L 328 206 Z" fill="${dark}"/>`,
    );
    out.push(...[250, 300, 350, 400].map((y) => `<circle cx="294" cy="${y}" r="2.4" fill="${shade(color, -0.35)}"/>`));
    out.push(`<path d="M 252 262 L 282 262 L 282 290 L 252 290 Z" fill="none" stroke="${shade(color, -0.2)}" stroke-width="1.2"/>`);
  } else {
    // notched lapels
    out.push(
      `<path d="M 290 188 L 293 300 L 266 236 L 276 218 Z" fill="${dark}"/>`,
      `<path d="M 310 188 L 307 300 L 334 236 L 324 218 Z" fill="${dark}"/>`,
    );
    out.push(fold("M 262 360 Q 258 420 254 470", color), fold("M 338 360 Q 342 420 346 470", color));
    out.push(`<circle cx="289" cy="330" r="3" fill="${shade(color, -0.35)}"/>`);
  }
  if (kind === "trench") {
    out.push(
      `<path d="M 238 336 L 362 336 L 362 352 L 238 352 Z" fill="${shade(color, -0.06)}"/>`,
      `<path d="M 318 350 Q 326 400 316 440 M 326 350 Q 340 396 336 430" stroke="${shade(color, -0.12)}" stroke-width="7" fill="none" stroke-linecap="round"/>`,
      fold("M 250 380 Q 236 500 222 606", color),
      fold("M 350 380 Q 364 500 378 606", color),
    );
  }
  return out.join("");
}

function bag(defs, kind, color) {
  const fill = fabric(defs, color);
  const strap = shade(color, -0.2);
  switch (kind) {
    case "clutch":
      return [
        `<path d="M 198 410 L 252 404 L 256 440 L 202 446 Z" fill="${fill}"/>`,
        `<path d="M 198 410 L 252 404 L 238 426 L 212 429 Z" fill="${shade(color, -0.1)}"/>`,
      ].join("");
    case "shoulder":
      return [
        `<path d="M 340 196 Q 380 250 392 300" stroke="${strap}" stroke-width="3" fill="none"/>`,
        `<path d="M 366 296 Q 392 290 414 300 L 410 348 Q 388 356 364 348 Z" fill="${fill}"/>`,
        `<path d="M 366 296 Q 392 290 414 300 L 412 318 Q 390 312 366 318 Z" fill="${shade(color, -0.1)}"/>`,
      ].join("");
    case "tote":
    default:
      return [
        `<path d="M 380 360 Q 384 300 396 300 Q 408 300 412 360" stroke="${strap}" stroke-width="4" fill="none"/>`,
        `<path d="M 364 362 L 428 362 L 436 452 L 356 452 Z" fill="${fill}"/>`,
        fold("M 372 372 L 368 446", color, 1),
        fold("M 420 372 L 424 446", color, 1),
      ].join("");
  }
}

function head(hairStyle = "chignon") {
  const out = [];
  out.push(`<path d="M 290 150 L 310 150 L 312 188 L 288 188 Z" fill="${SKIN_SHADE}"/>`);
  out.push(`<ellipse cx="300" cy="128" rx="25" ry="32" fill="${SKIN}"/>`);
  if (hairStyle === "long") {
    out.push(
      `<path d="M 272 126 Q 270 90 300 92 Q 332 90 330 126 L 334 210 Q 322 214 318 200 L 322 128 Q 312 104 284 112 L 280 200 Q 276 214 266 210 Z" fill="${HAIR}"/>`,
    );
  } else {
    out.push(
      `<path d="M 274 132 Q 270 92 300 94 Q 332 92 328 132 Q 324 108 296 106 Q 282 110 274 132 Z" fill="${HAIR}"/>`,
      `<ellipse cx="300" cy="96" rx="16" ry="11" fill="${HAIR}"/>`,
    );
  }
  return out.join("");
}

function accessory(defs, kind, color) {
  switch (kind) {
    case "hat":
      return [
        `<ellipse cx="300" cy="104" rx="86" ry="15" fill="${fabric(defs, color)}"/>`,
        `<path d="M 268 104 Q 268 66 300 64 Q 332 66 332 104 Z" fill="${shade(color, -0.04)}"/>`,
        `<path d="M 268 96 Q 300 102 332 96 L 332 104 Q 300 110 268 104 Z" fill="${shade(color, -0.45)}"/>`,
      ].join("");
    case "scarf":
      return [
        `<path d="M 280 178 Q 300 196 320 178 L 324 192 Q 300 214 276 192 Z" fill="${fabric(defs, color)}"/>`,
        `<path d="M 296 198 L 286 262 L 300 258 L 306 200 Z" fill="${shade(color, -0.08)}"/>`,
        `<path d="M 304 198 L 318 250 L 306 252 Z" fill="${shade(color, 0.06)}"/>`,
      ].join("");
    case "sunglasses":
      return [
        `<rect x="279" y="118" width="18" height="12" rx="5" fill="${color}"/>`,
        `<rect x="303" y="118" width="18" height="12" rx="5" fill="${color}"/>`,
        `<path d="M 297 123 L 303 123" stroke="${color}" stroke-width="2"/>`,
      ].join("");
    default:
      return "";
  }
}

/**
 * Render a full-length look.
 * @param {object} o
 * @param {string} o.accent background accent
 * @param {Record<string,{kind:string,color:string}>} o.outfit keyed by category
 */
export function renderLook({ accent, outfit, hair = "chignon", label = "" }) {
  const defs = [];
  const bg = shade(accent, 0.78);
  const arch = shade(accent, 0.55);
  const parts = [];

  const hasTrousers = outfit.bottom && outfit.bottom.kind !== "skirt";
  const sleeveColor = outfit.jacket
    ? outfit.jacket.color
    : outfit.top && ["shirt", "knit"].includes(outfit.top.kind)
      ? outfit.top.color
      : null;

  parts.push(torsoSkin());
  if (!hasTrousers) parts.push(legs());
  if (outfit.shoes) parts.push(shoes(defs, outfit.shoes.kind, outfit.shoes.color, hasTrousers));
  if (outfit.top) parts.push(top(defs, outfit.top.kind, outfit.top.color));
  if (outfit.bottom) parts.push(bottom(defs, outfit.bottom.kind, outfit.bottom.color));
  parts.push(arms(defs, sleeveColor));
  if (outfit.jacket) parts.push(jacket(defs, outfit.jacket.kind, outfit.jacket.color));
  if (outfit.accessory?.kind === "scarf") parts.push(accessory(defs, "scarf", outfit.accessory.color));
  parts.push(head(hair));
  if (outfit.accessory && outfit.accessory.kind !== "scarf")
    parts.push(accessory(defs, outfit.accessory.kind, outfit.accessory.color));
  if (outfit.bag) parts.push(bag(defs, outfit.bag.kind, outfit.bag.color));

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800" role="img" aria-label="${escapeXml(label)}">
<defs>${defs.join("")}<radialGradient id="glow" cx="0.5" cy="0.35" r="0.7"><stop offset="0" stop-color="#ffffff" stop-opacity="0.55"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient></defs>
<rect width="600" height="800" fill="${bg}"/>
<path d="M 130 800 L 130 290 A 170 170 0 0 1 470 290 L 470 800 Z" fill="${arch}" opacity="0.55"/>
<rect width="600" height="800" fill="url(#glow)"/>
<rect x="0" y="736" width="600" height="64" fill="${shade(accent, 0.6)}" opacity="0.5"/>
<ellipse cx="300" cy="734" rx="130" ry="12" fill="#3a2a21" opacity="0.1"/>
${parts.join("\n")}
</svg>`;
}

// ---------------------------------------------------------------- product flats

const FLATS = {
  jacket: {
    blazer: (d, c) => `
      <path d="M 120 110 L 180 92 L 200 230 L 220 92 L 280 110 L 300 280 L 276 290 L 268 200 L 262 400 L 138 400 L 132 200 L 124 290 L 100 280 Z" fill="${fabric(d, c)}"/>
      <path d="M 180 92 L 200 230 L 168 150 Z M 220 92 L 200 230 L 232 150 Z" fill="${shade(c, -0.12)}"/>
      <path d="M 200 230 L 200 400" stroke="${shade(c, -0.25)}" stroke-width="1.5"/>
      <circle cx="206" cy="270" r="4" fill="${shade(c, -0.35)}"/><circle cx="206" cy="320" r="4" fill="${shade(c, -0.35)}"/>`,
    trench: (d, c) => `
      <path d="M 120 100 L 180 84 L 200 200 L 220 84 L 280 100 L 300 290 L 276 300 L 270 210 L 290 430 L 110 430 L 130 210 L 124 300 L 100 290 Z" fill="${fabric(d, c)}"/>
      <path d="M 180 84 L 200 200 L 158 140 Z M 220 84 L 200 200 L 242 140 Z" fill="${shade(c, -0.12)}"/>
      <path d="M 128 250 L 272 250 L 272 266 L 128 266 Z" fill="${shade(c, -0.08)}"/>
      <path d="M 200 200 L 200 430" stroke="${shade(c, -0.25)}" stroke-width="1.5"/>`,
    overshirt: (d, c) => `
      <path d="M 120 110 L 180 96 Q 200 112 220 96 L 280 110 L 300 280 L 276 288 L 268 200 L 266 380 L 134 380 L 132 200 L 124 288 L 100 280 Z" fill="${fabric(d, c)}"/>
      <path d="M 180 96 L 200 130 L 160 120 Z M 220 96 L 200 130 L 240 120 Z" fill="${shade(c, -0.12)}"/>
      <path d="M 200 130 L 200 380" stroke="${shade(c, -0.25)}" stroke-width="1.5"/>
      <rect x="146" y="170" width="38" height="40" fill="none" stroke="${shade(c, -0.2)}" stroke-width="1.5"/>
      ${[170, 220, 270, 320].map((y) => `<circle cx="206" cy="${y}" r="3.5" fill="${shade(c, -0.35)}"/>`).join("")}`,
  },
  top: {
    camisole: (d, c) => `
      <path d="M 150 130 L 158 200 M 250 130 L 242 200" stroke="${shade(c, -0.25)}" stroke-width="2.5"/>
      <path d="M 150 200 Q 200 220 250 200 L 262 380 Q 200 392 138 380 Z" fill="${fabric(d, c)}"/>`,
    tank: (d, c) => `
      <path d="M 150 120 Q 172 170 200 172 Q 228 170 250 120 L 262 200 L 258 380 L 142 380 L 138 200 Z" fill="${fabric(d, c)}"/>
      ${[160, 180, 200, 220, 240].map((x) => `<path d="M ${x} 190 L ${x} 376" stroke="${shade(c, -0.15)}" stroke-width="1"/>`).join("")}`,
    knit: (d, c) => `
      <path d="M 140 120 Q 170 108 186 106 Q 200 118 214 106 Q 230 108 260 120 L 316 300 L 292 312 L 252 200 L 254 370 L 146 370 L 148 200 L 108 312 L 84 300 Z" fill="${fabric(d, c)}"/>
      <rect x="146" y="352" width="108" height="18" fill="${shade(c, -0.1)}"/>`,
    shirt: (d, c) => `
      <path d="M 140 120 L 182 100 L 200 130 L 218 100 L 260 120 L 316 300 L 292 312 L 252 200 L 254 380 L 146 380 L 148 200 L 108 312 L 84 300 Z" fill="${fabric(d, c)}"/>
      <path d="M 182 100 L 200 130 L 170 126 Z M 218 100 L 200 130 L 230 126 Z" fill="${shade(c, -0.08)}"/>
      <path d="M 200 130 L 200 380" stroke="${shade(c, -0.2)}" stroke-width="1.2"/>
      ${[160, 210, 260, 310].map((y) => `<circle cx="206" cy="${y}" r="3" fill="${shade(c, -0.3)}"/>`).join("")}`,
  },
  bottom: {
    trousers: (d, c) => `
      <path d="M 146 80 L 254 80 L 270 200 L 296 440 L 220 440 L 200 190 L 180 440 L 104 440 L 130 200 Z" fill="${fabric(d, c)}"/>
      <rect x="146" y="80" width="108" height="20" fill="${shade(c, -0.08)}"/>
      <path d="M 172 100 L 140 436 M 228 100 L 260 436" stroke="${shade(c, -0.2)}" stroke-width="1.2"/>`,
    skirt: (d, c) => `
      <path d="M 150 90 L 250 90 Q 280 250 310 430 Q 200 446 90 430 Q 120 250 150 90 Z" fill="${fabric(d, c)}"/>
      <rect x="150" y="90" width="100" height="20" fill="${shade(c, -0.08)}"/>
      <path d="M 175 112 Q 160 270 140 430 M 200 112 L 200 438 M 225 112 Q 240 270 260 430" stroke="${shade(c, -0.2)}" stroke-width="1.2" fill="none"/>`,
  },
  shoes: {
    mules: (d, c) => `
      <path d="M 70 300 Q 80 250 150 246 L 190 250 Q 196 290 186 316 L 80 316 Q 66 312 70 300 Z" fill="${fabric(d, c)}"/>
      <path d="M 210 300 Q 220 250 290 246 L 330 250 Q 336 290 326 316 L 220 316 Q 206 312 210 300 Z" fill="${fabric(d, c)}"/>
      <path d="M 80 316 L 190 316 M 220 316 L 330 316" stroke="${shade(c, -0.3)}" stroke-width="6"/>`,
    loafers: (d, c) => `
      <path d="M 64 300 Q 70 240 140 236 L 196 250 L 196 316 L 78 316 Q 60 312 64 300 Z" fill="${fabric(d, c)}"/>
      <path d="M 204 300 Q 210 240 280 236 L 336 250 L 336 316 L 218 316 Q 200 312 204 300 Z" fill="${fabric(d, c)}"/>
      <path d="M 96 262 L 150 252 M 236 262 L 290 252" stroke="${shade(c, 0.3)}" stroke-width="3"/>`,
    sandals: (d, c) => `
      <path d="M 70 304 L 196 304 L 196 316 L 70 316 Z M 210 304 L 336 304 L 336 316 L 210 316 Z" fill="${fabric(d, c)}"/>
      <path d="M 90 300 Q 120 250 170 300 M 230 300 Q 260 250 310 300" stroke="${shade(c, -0.15)}" stroke-width="8" fill="none"/>`,
  },
  bag: {
    tote: (d, c) => `
      <path d="M 150 190 Q 150 90 200 90 Q 250 90 250 190" stroke="${shade(c, -0.2)}" stroke-width="10" fill="none"/>
      <path d="M 104 180 L 296 180 L 316 410 L 84 410 Z" fill="${fabric(d, c)}"/>
      <path d="M 120 196 L 106 396 M 280 196 L 294 396" stroke="${shade(c, -0.2)}" stroke-width="1.5"/>`,
    shoulder: (d, c) => `
      <path d="M 120 220 Q 200 40 280 220" stroke="${shade(c, -0.2)}" stroke-width="6" fill="none"/>
      <path d="M 110 220 Q 200 200 290 220 L 282 360 Q 200 380 118 360 Z" fill="${fabric(d, c)}"/>
      <path d="M 110 220 Q 200 200 290 220 L 286 272 Q 200 256 114 272 Z" fill="${shade(c, -0.1)}"/>
      <rect x="190" y="262" width="20" height="14" rx="3" fill="#C9A66B"/>`,
    clutch: (d, c) => `
      <path d="M 80 200 L 320 200 L 320 330 L 80 330 Z" fill="${fabric(d, c)}"/>
      <path d="M 80 200 L 320 200 L 200 280 Z" fill="${shade(c, -0.1)}"/>
      <circle cx="200" cy="276" r="6" fill="#C9A66B"/>`,
  },
  accessory: {
    hat: (d, c) => `
      <ellipse cx="200" cy="280" rx="160" ry="44" fill="${fabric(d, c)}"/>
      <path d="M 130 280 Q 130 170 200 166 Q 270 170 270 280 Z" fill="${shade(c, -0.04)}"/>
      <path d="M 130 258 Q 200 270 270 258 L 270 280 Q 200 292 130 280 Z" fill="${shade(c, -0.45)}"/>`,
    scarf: (d, c) => `
      <path d="M 80 120 L 320 120 L 320 360 L 80 360 Z" fill="${fabric(d, c)}" transform="rotate(8 200 240)"/>
      <path d="M 104 144 L 296 144 L 296 336 L 104 336 Z" fill="none" stroke="${shade(c, 0.4)}" stroke-width="3" transform="rotate(8 200 240)"/>
      <path d="M 130 170 L 270 310 M 270 170 L 130 310" stroke="${shade(c, -0.15)}" stroke-width="2" transform="rotate(8 200 240)"/>`,
    sunglasses: (d, c) => `
      <rect x="70" y="210" width="110" height="74" rx="30" fill="${fabric(d, c)}"/>
      <rect x="220" y="210" width="110" height="74" rx="30" fill="${fabric(d, c)}"/>
      <path d="M 180 230 Q 200 214 220 230" stroke="${c}" stroke-width="8" fill="none"/>
      <path d="M 70 222 L 40 210 M 330 222 L 360 210" stroke="${c}" stroke-width="7"/>`,
  },
};

export function renderProduct({ category, kind, color, label = "" }) {
  const defs = [];
  const draw = FLATS[category]?.[kind];
  if (!draw) throw new Error(`No flat for ${category}/${kind}`);
  const body = draw(defs, color);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500" role="img" aria-label="${escapeXml(label)}">
<defs>${defs.join("")}</defs>
<rect width="400" height="500" fill="#F4EEE4"/>
<ellipse cx="200" cy="462" rx="130" ry="10" fill="#3a2a21" opacity="0.06"/>
${body}
</svg>`;
}

/** Macro "matière" detail: woven texture in the product color. */
export function renderTexture({ color, label = "" }) {
  const lines = [];
  for (let i = 0; i < 60; i++) {
    const y = i * 9;
    lines.push(
      `<path d="M 0 ${y} Q 100 ${y + (i % 2 ? 3 : -3)} 200 ${y} T 400 ${y}" stroke="${shade(color, i % 3 ? -0.08 : 0.1)}" stroke-width="4" fill="none" opacity="0.7"/>`,
    );
  }
  for (let i = 0; i < 46; i++) {
    lines.push(`<path d="M ${i * 9} 0 L ${i * 9 + 4} 500" stroke="${shade(color, -0.14)}" stroke-width="1" opacity="0.35"/>`);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500" role="img" aria-label="${escapeXml(label)}">
<rect width="400" height="500" fill="${color}"/>${lines.join("")}
<rect width="400" height="500" fill="url(#v)"/><defs><radialGradient id="v"><stop offset="0.6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.12"/></radialGradient></defs>
</svg>`;
}

/** Abstract editorial still life: draped fabric in brand tones. */
export function renderDrape({ colors, label = "", width = 1200, height = 1500 }) {
  const [a, b, c, d] = colors;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeXml(label)}">
<defs>
<linearGradient id="d1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${shade(a, 0.15)}"/><stop offset="1" stop-color="${shade(a, -0.1)}"/></linearGradient>
<linearGradient id="d2" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(b, 0.12)}"/><stop offset="1" stop-color="${shade(b, -0.15)}"/></linearGradient>
<linearGradient id="d3" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="${shade(c, -0.1)}"/><stop offset="1" stop-color="${shade(c, 0.15)}"/></linearGradient>
</defs>
<rect width="${width}" height="${height}" fill="${d}"/>
<path d="M 0 ${height * 0.18} C ${width * 0.3} ${height * 0.05}, ${width * 0.55} ${height * 0.45}, ${width} ${height * 0.3} L ${width} ${height * 0.62} C ${width * 0.6} ${height * 0.8}, ${width * 0.3} ${height * 0.4}, 0 ${height * 0.58} Z" fill="url(#d1)"/>
<path d="M 0 ${height * 0.5} C ${width * 0.35} ${height * 0.35}, ${width * 0.6} ${height * 0.85}, ${width} ${height * 0.6} L ${width} ${height * 0.86} C ${width * 0.55} ${height * 1.02}, ${width * 0.3} ${height * 0.66}, 0 ${height * 0.84} Z" fill="url(#d2)" opacity="0.92"/>
<path d="M ${width * 0.1} ${height} C ${width * 0.3} ${height * 0.7}, ${width * 0.7} ${height * 0.95}, ${width * 0.9} ${height * 0.72} L ${width} ${height} Z" fill="url(#d3)" opacity="0.9"/>
${Array.from({ length: 14 }, (_, i) => `<path d="M 0 ${height * (0.2 + i * 0.045)} C ${width * 0.3} ${height * (0.08 + i * 0.045)}, ${width * 0.58} ${height * (0.48 + i * 0.04)}, ${width} ${height * (0.32 + i * 0.04)}" stroke="#ffffff" stroke-opacity="0.12" stroke-width="2" fill="none"/>`).join("")}
</svg>`;
}

function escapeXml(s) {
  return String(s).replace(/[<>&"]/g, (ch) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;" })[ch]);
}
