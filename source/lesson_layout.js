// Lesson layout preview (presenter section). Usage:
//   node lesson_layout.js <presenterFrame.png> <out.png> <glyphCount 1|3> [wallHex]
// Presenter (portrait 1080x1920 source) is scaled to frame height and centred; letters left, apple right.
// Single-storey lowercase a is drawn as editable strokes — CONFIRM single vs double storey with the teacher.
const fs = require('fs');
const { Resvg } = require(process.env.RESVG_PATH || '@resvg/resvg-js');
const [, , frame, out, countArg, wall = '#ECEBE7'] = process.argv;
const W = 1920, H = 1080, count = +(countArg || 3);
const img = 'data:image/png;base64,' + fs.readFileSync(frame).toString('base64');
const OL = '#1E1A1C', YEL = '#FFD84A';
// lowercase single-storey a: bowl + stem, drawn as black under-stroke + yellow over-stroke
function aGlyph(x, y, s) {
  const bowl = `M ${x + 62 * s} ${y - 46 * s} A ${54 * s} ${58 * s} 0 1 0 ${x + 62 * s} ${y + 38 * s}`;
  const stem = `M ${x + 66 * s} ${y - 66 * s} L ${x + 66 * s} ${y + 56 * s}`;
  const d = `${bowl} ${stem}`;
  return `<path d="${d}" fill="none" stroke="${OL}" stroke-width="${46 * s}" stroke-linecap="round" stroke-linejoin="round"/>` +
         `<path d="${d}" fill="none" stroke="${YEL}" stroke-width="${30 * s}" stroke-linecap="round" stroke-linejoin="round"/>`;
}
function apple(x, y, s) {
  return `<g transform="translate(${x},${y}) scale(${s})">
  <ellipse cx="0" cy="118" rx="96" ry="14" fill="#3B2242" opacity="0.12"/>
  <path d="M-6 -82 C-40 -112 -112 -96 -116 -20 C-120 52 -70 118 -22 112 C-8 110 4 104 14 110 C64 122 116 48 108 -26 C100 -96 36 -110 -6 -82Z" fill="#E33937" stroke="#3B2242" stroke-width="7" stroke-linejoin="round"/>
  <path d="M60 -70 C96 -50 104 2 92 40 C78 84 50 104 26 106 C70 70 82 4 60 -70Z" fill="#B82A2C" opacity="0.75"/>
  <path d="M-74 -54 C-90 -36 -94 -10 -88 10" stroke="#FFB4A6" stroke-width="12" fill="none" stroke-linecap="round"/>
  <path d="M-6 -82 C-8 -100 -4 -116 8 -130" stroke="#6B4226" stroke-width="10" fill="none" stroke-linecap="round"/>
  <path d="M8 -116 C30 -150 74 -150 92 -128 C70 -104 30 -100 8 -116Z" fill="#61AC65" stroke="#3B2242" stroke-width="6" stroke-linejoin="round" transform="rotate(-8 8 -116)"/>
  <path d="M16 -118 C40 -128 62 -130 82 -128" stroke="#3F8A47" stroke-width="4" fill="none" stroke-linecap="round" transform="rotate(-8 8 -116)"/></g>`;
}
const pw = 1080 * H / 1920, px = (W - pw) / 2;
let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs><linearGradient id="fl" x1="0" x2="1"><stop offset="0" stop-color="${wall}"/><stop offset="0.06" stop-color="${wall}" stop-opacity="0"/><stop offset="0.94" stop-color="${wall}" stop-opacity="0"/><stop offset="1" stop-color="${wall}"/></linearGradient></defs>
<rect width="${W}" height="${H}" fill="${wall}"/>
<image href="${img}" x="${px}" y="0" width="${pw}" height="${H}" preserveAspectRatio="xMidYMid slice"/>
<rect x="${px}" y="0" width="${pw}" height="${H}" fill="url(#fl)"/>`;
const xs = count === 3 ? [130, 290, 450] : [250];
const sc = count === 3 ? 1.05 : 1.9;
xs.forEach(x => { svg += aGlyph(x, 520, sc); });
svg += apple(1610, 540, 1.55);
svg += `</svg>`;
fs.writeFileSync(out, new Resvg(svg, { fitTo: { mode: 'width', value: W } }).render().asPng());
console.log('wrote', out);
