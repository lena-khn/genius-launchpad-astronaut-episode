/* Presenter lesson — ONLY the client's requested edits, timed to her take (source seconds).
   Transparent 1920x1080 overlay frames at 30 fps. Usage: node lesson_client.js <outDir> [--only 9.5,53.3]
   1 recall picture: ant tickling his nose      2 recall picture: alligator helping him to the spaceship
   3 words ant / alligator / astronaut          4 lowercase a pops up on "the sound a"
   5 apple in her hand, bitten as she "eats"    6 capital A pops up where she points
   7 game words appear as she says them (initial a red, rest black)
   8 talking apple enters, then a separate full-screen singing clip (her own voice)                    */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { Resvg } = require(process.env.RESVG_PATH || '@resvg/resvg-js');
const HERE = __dirname, W = 1920, H = 1080, FPS = 30, DUR = 120.9;
const uri = f => 'data:image/png;base64,' + fs.readFileSync(path.join(HERE, f)).toString('base64');
const IM = { nose: uri('cards/recall_ant_tickles_nose.png'), ride: uri('cards/recall_alligator_helps.png') };
const WORDS = JSON.parse(fs.readFileSync(path.join(HERE, '../02_presenter_lesson/presenter_transcript_words_AUTO.json'), 'utf8')).flatMap(s => s.words);
const OL = '#1E1A1C', YEL = '#FFD84A', RED = '#C62828', INK = '#1E1A1C', WARM = '#FFF8EC', FONT = 'Andika';
const PW = 1080 * H / 1920, PX = (W - PW) / 2, SRC = (nx, ny) => [PX + nx * PW, ny * H];
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const backOut = t => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const io = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
function life(t, t0, t1 = 1e9, inDur = 0.32, outDur = 0.22) {
  if (t < t0 || t > t1 + outDur) return 0;
  return Math.max(0, backOut(clamp((t - t0) / inDur)) * (t > t1 ? 1 - io(clamp((t - t1) / outDur)) : 1));
}
const q = v => Math.round(v * 1000) / 1000;
const g = (cx, cy, s, inner) => s <= 0.02 ? '' : `<g transform="translate(${q(cx)},${q(cy)}) scale(${q(s)})">${inner}</g>`;
function aGlyph(s = 1) {
  const d = `M ${22 * s} ${-46 * s} A ${54 * s} ${58 * s} 0 1 0 ${22 * s} ${38 * s} M ${26 * s} ${-66 * s} L ${26 * s} ${56 * s}`;
  return `<g transform="translate(${-22 * s},0)"><path d="${d}" fill="none" stroke="${OL}" stroke-width="${46 * s}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${YEL}" stroke-width="${30 * s}" stroke-linecap="round" stroke-linejoin="round"/></g>`;
}
function capA(s = 1) {
  const d = `M ${-52 * s} ${62 * s} L 0 ${-66 * s} L ${52 * s} ${62 * s} M ${-30 * s} ${14 * s} L ${30 * s} ${14 * s}`;
  return `<path d="${d}" fill="none" stroke="${OL}" stroke-width="${44 * s}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${YEL}" stroke-width="${28 * s}" stroke-linecap="round" stroke-linejoin="round"/>`;
}
function apple(bitten = false, face = null) {   // same apple model as the cartoon
  let s = `<path d="M-6 -82 C-40 -112 -112 -96 -116 -20 C-120 52 -70 118 -22 112 C-8 110 4 104 14 110 C64 122 116 48 108 -26 C100 -96 36 -110 -6 -82Z" fill="#E33937" stroke="#2B1B3A" stroke-width="7" stroke-linejoin="round"/>` +
    `<path d="M60 -70 C96 -50 104 2 92 40 C78 84 50 104 26 106 C70 70 82 4 60 -70Z" fill="#B82A2C" opacity="0.75"/><path d="M-74 -54 C-90 -36 -94 -10 -88 10" stroke="#FFB4A6" stroke-width="12" fill="none" stroke-linecap="round"/>`;
  if (bitten) s += `<path d="M120 -40 Q92 -40 94 -14 Q74 -6 88 18 Q76 36 104 46 L140 46 L140 -40Z" fill="#FFF3D6" stroke="#2B1B3A" stroke-width="7" stroke-linejoin="round"/>`;
  const leaf = face ? face.leaf : -8;
  s += `<path d="M-6 -82 C-8 -100 -4 -116 8 -130" stroke="#6B4226" stroke-width="10" fill="none" stroke-linecap="round"/><g transform="rotate(${q(leaf)} 8 -116)"><path d="M8 -116 C30 -150 74 -150 92 -128 C70 -104 30 -100 8 -116Z" fill="#61AC65" stroke="#2B1B3A" stroke-width="6" stroke-linejoin="round"/></g>`;
  if (face) {
    const o = face.open, sm = face.smile;
    s += `<ellipse cx="-34" cy="-14" rx="11" ry="${q(14 - 10 * face.blink)}" fill="#fff" stroke="#2B1B3A" stroke-width="4"/><circle cx="-31" cy="-12" r="${q(6 * (1 - face.blink))}" fill="#2B1B3A"/>` +
      `<ellipse cx="30" cy="-14" rx="11" ry="${q(14 - 10 * face.blink)}" fill="#fff" stroke="#2B1B3A" stroke-width="4"/><circle cx="33" cy="-12" r="${q(6 * (1 - face.blink))}" fill="#2B1B3A"/>` +
      `<ellipse cx="-58" cy="18" rx="14" ry="9" fill="#FF8FA3" opacity="0.8"/><ellipse cx="54" cy="18" rx="14" ry="9" fill="#FF8FA3" opacity="0.8"/>`;
    if (o > 0.05) s += `<path d="M-24 22 Q0 ${q(24 + 52 * o)} 24 22 Q0 ${q(14 - 4 * o)} -24 22Z" fill="#7A1F3D" stroke="#2B1B3A" stroke-width="4.5" stroke-linejoin="round"/><ellipse cx="0" cy="${q(22 + 30 * o)}" rx="${q(10 * o + 3)}" ry="${q(5 * o + 1)}" fill="#FF7A8A"/>`;
    else s += `<path d="M-22 ${q(24 - 4 * sm)} Q0 ${q(34 + 8 * sm)} 22 ${q(24 - 4 * sm)}" stroke="#2B1B3A" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    if (face.crunch > 0) s += `<path d="M-16 30 l8 -8 l8 8 l8 -8 l8 8" stroke="#fff" stroke-width="5" fill="none" stroke-linejoin="round"/>`;
  }
  return s;
}
function word(txt, size, redFirst, anchor = 'middle', redOn = true) {
  const col = redFirst && redOn ? RED : INK;
  return `<text x="0" y="0" font-family="${FONT}" font-weight="700" font-size="${size}" text-anchor="${anchor}"><tspan fill="${col}">${txt[0]}</tspan><tspan fill="${INK}">${txt.slice(1)}</tspan></text>`;
}
function picture(key, w, h) {   // real frame from the cartoon, rounded card
  const id = 'pc' + key;
  return `<defs><clipPath id="${id}"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="30"/></clipPath></defs>` +
    `<rect x="${-w / 2 + 8}" y="${-h / 2 + 12}" width="${w}" height="${h}" rx="30" fill="#000" opacity="0.12"/>` +
    `<g clip-path="url(#${id})"><image href="${IM[key]}" x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"/></g>` +
    `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="30" fill="none" stroke="#fff" stroke-width="12"/><rect x="${-w / 2 - 6}" y="${-h / 2 - 6}" width="${w + 12}" height="${h + 12}" rx="34" fill="none" stroke="${OL}" stroke-width="4"/>`;
}

/* ---------- cue times (source seconds, from her take) ---------- */
const CU = [41.567, 44.1];
const HAND = [[50.6, 0.10, 0.50], [51.0, 0.09, 0.48], [51.4, 0.09, 0.51], [52.2, 0.09, 0.51], [52.6, 0.08, 0.54], [53.0, 0.18, 0.30],
  [53.3, 0.36, 0.36], [53.6, 0.27, 0.40], [53.9, 0.17, 0.30], [54.2, 0.16, 0.27], [54.6, 0.25, 0.36], [55.0, 0.25, 0.36]];
const BITE = 53.32;
function handAt(t) {
  for (let i = 1; i < HAND.length; i++) if (t <= HAND[i][0]) { const a = HAND[i - 1], b = HAND[i], k = io((t - a[0]) / (b[0] - a[0])); return SRC(lerp(a[1], b[1], k), lerp(a[2], b[2], k)); }
  return SRC(HAND[HAND.length - 1][1], HAND[HAND.length - 1][2]);
}
const GAME = [['apple', 75.0, true], ['sun', 79.0, false], ['alligator', 84.6, true], ['Fish', 86.9, false], ['astronaut', 92.6, true]];
const SONG = [100.2, 109.87];
const SONG_TOK = WORDS.filter(w => w.s >= 100.2 && w.s < 109.8).map(w => ({ w: w.w.trim().toLowerCase().replace(/[^a-z]/g, ''), s: w.s, e: w.e }));
function songFace(t) {
  let open = 0, crunch = 0, leaf = -8, bounce = 0;
  for (const k of SONG_TOK) {
    if (t < k.s || t > k.e + 0.08) continue;
    const u = (t - k.s) / Math.max(0.12, k.e - k.s);
    if (k.w === 'ah' || k.w === 'a') open = Math.sin(clamp(u) * Math.PI) * 0.9 + 0.1;              // open for each short a
    else if (k.w === 'apple') open = u < 0.35 ? Math.sin(u / 0.35 * Math.PI / 2) : u < 0.55 ? 0 : 0.35;   // lips close on the p
    else if (k.w === 'goes') open = 0.45;
    else if (k.w.startsWith('crunch')) { open = u < 0.4 ? 0.6 : 0; crunch = u >= 0.4 ? 1 : 0; }
  }
  for (const k of SONG_TOK) { const d = t - k.s; if (d >= 0 && d < 0.3) { leaf = -8 - 18 * Math.sin(d / 0.3 * Math.PI); bounce = Math.sin(d / 0.3 * Math.PI); } }
  return { open, crunch, leaf, blink: (t > 104.2 && t < 104.32) ? 1 : 0, smile: t > 109.2 ? clamp((t - 109.2) / 0.3) : 0.3, bounce, squash: crunch ? 0.9 : 1 };
}
function songFrame(t) {   // separate clip: the talking apple sings (presenter off screen); school letter stays visible
  const f = songFace(t);
  let s = `<defs><linearGradient id="sbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BFE9FF"/><stop offset="1" stop-color="#E9F8FF"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#sbg)"/>` +
    `<path d="M0 780 Q320 700 640 760 Q960 820 1280 740 Q1600 670 1920 750 L1920 1080 L0 1080Z" fill="#8FE08A"/><path d="M0 880 Q400 820 800 870 Q1200 920 1600 850 Q1760 830 1920 860 L1920 1080 L0 1080Z" fill="#62D16A"/>`;
  for (let i = 0; i < 6; i++) { const x = 200 + i * 300, y = 160 + (i % 2) * 70; s += `<path d="M${x} ${y} q12 -20 24 0 q12 -20 24 0" stroke="#FFFFFF" stroke-width="10" fill="none" stroke-linecap="round" opacity="0.7"/>`; }
  s += g(230, 220, 1, aGlyph(1.1));
  const sq = f.squash, by = -22 * f.bounce;
  s += `<g transform="translate(960,${q(560 + by)}) scale(${q(2.4 / Math.sqrt(sq))},${q(2.4 * sq)})">${apple(false, f)}</g>`;
  return s;
}

function frameSVG(t) {
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`;
  if (t >= SONG[0] && t < SONG[1]) return s + songFrame(t) + '</svg>';
  if (t >= CU[0] && t < CU[1]) return s + '</svg>';
  // 1 "And who tickled his nose?" — picture of the ant tickling his nose (from the cartoon)
  s += g(1590, 470, life(t, 6.4, 11.3), picture('nose', 520, 520));
  // 2 "And who helped him to the spaceship?" — picture of the alligator ride with the ship
  s += g(1590, 470, life(t, 12.4, 17.3), picture('ride', 560, 400));
  // 3 ant / alligator / astronaut as she says them; shared initial a revealed together afterwards
  [['ant', 24.5], ['alligator', 25.64], ['astronaut', 26.9]].forEach(([w, tw], i) => {
    const red = t >= 27.95, pulse = red && t < 28.5 ? 1 + 0.1 * Math.sin((t - 27.95) / 0.55 * Math.PI) : 1;
    s += g(70, 360 + i * 170, life(t, tw, 31.5) * pulse, word(w, 104, true, 'start', red));
  });
  // 4 "Today we are learning the sound a" — one big a
  s += g(330, 500, life(t, 32.0, 41.45, 0.4) * 2.1, aGlyph(1));
  // 5 apple in her hand as she "eats" it (bitten at mouth contact)
  if (t >= 50.6 && t < 55.02) { const [hx, hy] = handAt(t); s += g(hx, hy - 10, 0.36 * backOut(clamp((t - 50.6) / 0.3)), apple(t >= BITE)); }
  // 6 capital A where she points
  s += g(1300, 290, life(t, 57.6, 61.4), capA(1.2));
  // 7 the game: each word pops up as she says it — initial a red, rest black (warm white field)
  GAME.forEach(([w, t0, isA], i) => {
    const t1 = (GAME[i + 1] ? GAME[i + 1][1] : 97.4) - 0.15;
    s += g(1590, 520, life(t, t0, t1), `<rect x="-300" y="-150" width="600" height="300" rx="44" fill="${WARM}" stroke="${OL}" stroke-width="5"/><g transform="translate(0,50)">${word(w, w.length > 6 ? 104 : 150, isA)}</g>`);
  });
  // 8 "Now a is going to make a song" — a talking apple comes on screen
  s += g(1590, 520, life(t, 98.9, 100.2, 0.45), apple(false, { open: (t > 99.5 && t < 99.75) ? 0.5 : 0, crunch: 0, leaf: -8, blink: 0, smile: 1 }));
  return s + '</svg>';
}
if (require.main === module) {
  const args = process.argv.slice(2), out = args[0]; fs.mkdirSync(out, { recursive: true });
  const opt = n => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
  const font = { fontFiles: [path.join(HERE, 'fonts/Andika-Bold.ttf')], loadSystemFonts: false, defaultFontFamily: FONT };
  let frames = [...Array(Math.round(DUR * FPS)).keys()];
  if (opt('--only')) frames = opt('--only').split(',').map(x => Math.round(+x * FPS));
  const cache = new Map(); let uniq = 0;
  for (const i of frames) {
    const svg = frameSVG(i / FPS), key = crypto.createHash('md5').update(svg).digest('hex'), file = path.join(out, `o${String(i).padStart(5, '0')}.png`);
    if (cache.has(key)) fs.copyFileSync(cache.get(key), file);
    else { fs.writeFileSync(file, new Resvg(svg, { font, fitTo: { mode: 'width', value: W } }).render().asPng()); cache.set(key, file); uniq++; }
  }
  console.log(`overlay frames: ${frames.length}, unique renders: ${uniq}`);
}
module.exports = { frameSVG, GAME, BITE };
