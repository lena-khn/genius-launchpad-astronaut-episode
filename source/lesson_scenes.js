/* Lesson v3 — "teacher in the scene" opening (Tora-the-Teacher style), 1920x1080, 30 fps.
   0.00–11.50  she sits in a white circle over the cartoon's ant-to-nose shot   ("who tickled his nose? … an ant")
   11.50       red barn doors slam shut and swing open
   11.50–18.40 the circle over the alligator ride                            ("who helped him into the spaceship? … an alligator")
   18.40       doors again, back to the lesson layout
   This script draws the overlay art (circle shadow, circle rim, door frames) as transparent PNGs.
   The video comp is lesson_scenes_build.ps1.  Lesson time = her original take time (never re-timed).
   node lesson_scenes.js <outDir>                                                                     */
const fs = require('fs'), path = require('path');
const { Resvg } = require(process.env.RESVG_PATH || '@resvg/resvg-js');
const W = 1920, H = 1080;
const CIRC = { cx: 1530, cy: 560, r: 285 };          // her circle (diameter 570)
const DOORS = [11.50, 18.40];                           // instant the doors are fully shut (the scene swaps here)
const OL = '#4A2A1A';
const clamp = x => Math.max(0, Math.min(1, x));
const outBack = u => { const c = 1.9; u = clamp(u) - 1; return 1 + (c + 1) * u * u * u + c * u * u; };
const inCubic = u => { u = clamp(u); return u * u * u; };

function panel(x0, w, side) {   // one barn door: red boards, white frame + X brace, handle at the seam
  const b = 34, inner = `M${x0 + b} ${b} L${x0 + w - b} ${b} L${x0 + w - b} ${H - b} L${x0 + b} ${H - b}Z`;
  let s = `<rect x="${x0}" y="0" width="${w}" height="${H}" fill="#D93A35"/>`;
  for (let i = 1; i < 8; i++) { const x = x0 + (w * i) / 8; s += `<path d="M${x} 0 L${x} ${H}" stroke="#B82C28" stroke-width="5"/>`; }
  s += `<path d="${inner}" fill="none" stroke="#FFF6EE" stroke-width="${b * 1.4}" stroke-linejoin="round"/>`;
  s += `<path d="M${x0 + b * 1.6} ${b * 1.6} L${x0 + w - b * 1.6} ${H - b * 1.6} M${x0 + w - b * 1.6} ${b * 1.6} L${x0 + b * 1.6} ${H - b * 1.6}" stroke="#FFF6EE" stroke-width="${b * 1.15}" stroke-linecap="round"/>`;
  s += `<rect x="${x0}" y="0" width="${w}" height="${H}" fill="none" stroke="${OL}" stroke-width="8"/>`;
  const hx = side === 'L' ? x0 + w - 30 : x0 + 30;
  s += `<rect x="${hx - 9}" y="${H / 2 - 70}" width="18" height="140" rx="9" fill="#C9CED6" stroke="${OL}" stroke-width="5"/>`;
  return s;
}
/* door closure 0..1 → frame. Doors swing in from the sides (scaled from their hinge), overshoot a touch, then swing back out. */
function doorFrame(c, shake = 0) {
  if (c <= 0.001) return null;
  const w = (W / 2) * Math.min(1.0, c);
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><g transform="translate(${shake},0)">`;
  s += `<rect x="${w - 6}" y="0" width="40" height="${H}" fill="#000" opacity="${0.18 * (c < 1 ? 1 : 0)}"/><rect x="${W - w - 34}" y="0" width="40" height="${H}" fill="#000" opacity="${0.18 * (c < 1 ? 1 : 0)}"/>`;
  s += `<g transform="scale(${(w / (W / 2)).toFixed(4)},1)">${panel(0, W / 2, 'L')}</g>`;
  s += `<g transform="translate(${W},0) scale(${(-w / (W / 2)).toFixed(4)},1)"><g transform="translate(${W / 2},0) scale(-1,1)">${panel(0, W / 2, 'R')}</g></g>`;
  return s + '</g></svg>';
}
function closure(t, T) {   // 0.34 s to shut (accelerating), 0.22 s hold, 0.42 s to open (spring)
  const a = T - 0.34, b = T + 0.22, e = b + 0.42;
  if (t < a || t > e) return [0, 0];
  if (t <= T) return [inCubic((t - a) / 0.34), 0];
  if (t <= b) { const u = (t - T) / 0.22; return [1, Math.round(Math.sin(u * 40) * 9 * (1 - u))]; }
  return [1 - outBack((t - b) / 0.42) , 0];
}

if (require.main === module) {
  const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
  const png = svg => new Resvg(svg, { fitTo: { mode: 'width', value: W } }).render().asPng();
  const { cx, cy, r } = CIRC;
  fs.writeFileSync(path.join(out, 'circle_shadow.png'), png(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs><filter id="b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="16"/></filter></defs><circle cx="${cx}" cy="${cy + 14}" r="${r + 10}" fill="#2A1A30" opacity="0.32" filter="url(#b)"/></svg>`));
  fs.writeFileSync(path.join(out, 'circle_rim.png'), png(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><circle cx="${cx}" cy="${cy}" r="${r + 5}" fill="none" stroke="#FFFFFF" stroke-width="16"/></svg>`));
  fs.writeFileSync(path.join(out, 'circle_mask.png'), png(`<svg xmlns="http://www.w3.org/2000/svg" width="${2 * r}" height="${2 * r}"><rect width="100%" height="100%" fill="#000"/><circle cx="${r}" cy="${r}" r="${r - 1}" fill="#fff"/></svg>`));
  // door frames, every frame of each transition, named by lesson frame number
  let n = 0;
  for (const T of DOORS) for (let f = Math.round((T - 0.4) * 30); f <= Math.round((T + 0.7) * 30); f++) {
    const [c, sh] = closure(f / 30, T), svg = doorFrame(c, sh);
    const blank = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"></svg>`;
    fs.writeFileSync(path.join(out, `door_${String(f).padStart(5, '0')}.png`), png(svg || blank)); n++;
  }
  console.log('door frames', n, JSON.stringify(CIRC));
}
module.exports = { CIRC, DOORS };
