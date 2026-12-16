/* Presenter lesson — ONLY the client's requested edits, timed to her take (source seconds).
   Transparent 1920x1080 overlay frames at 30 fps. Usage: node lesson_client.js <outDir> [--only 9.5,53.3]
   1 recall picture: ant tickling his nose      2 recall picture: alligator helping him to the spaceship
   3 words ant / alligator / astronaut          4 lowercase a pops up on "the sound a"
   5 apple in her hand, bitten as she "eats"    6 capital A pops up where she points
   7 game words appear as she says them (initial a red, rest black)
   8 talking apple enters, then a separate full-screen singing clip (her own voice)                    */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { Resvg } = require(process.env.RESVG_PATH || '@resvg/resvg-js');
const HERE = __dirname, W = 1920, H = 1080, FPS = 30, DUR = 122.9;   // +2 s end tail
const uri = f => 'data:image/png;base64,' + fs.readFileSync(path.join(HERE, f)).toString('base64');
const IM = { nose: uri('cards/recall_ant_tickles_nose_v2.png'), ride: uri('cards/recall_alligator_helps_v2.png') };
const { appleArt } = require('./apple_art.js'); let AID = 0;
const WORDS = JSON.parse(fs.readFileSync(path.join(HERE, '../02_presenter_lesson/presenter_transcript_words_AUTO.json'), 'utf8')).flatMap(s => s.words);
const OL = '#1E1A1C', YEL = '#FFD84A', RED = '#C62828', INK = '#1E1A1C', WARM = '#FFF8EC', FONT = 'Andika';
const PX = 656, PY = 150, PW = 608, PH = 1080, SRC = (nx, ny) => [PX + nx * PW, PY + ny * PH];   // cut-out presenter, full height (1080x1920 source scaled 0.5625), lowered 90 px for room above her head
const OBJ = {}; for (const k of ['apple', 'sun', 'alligator', 'fish', 'astronaut', 'ant']) { const b = fs.readFileSync(path.join(HERE, 'cards/objects/' + k + '.png')); OBJ[k] = { uri: 'data:image/png;base64,' + b.toString('base64'), w: b.readUInt32BE(16), h: b.readUInt32BE(20) }; }
function objPic(k, hgt) { const o = OBJ[k], w = o.w * hgt / o.h; return `<image href="${o.uri}" x="${q(-w / 2)}" y="${q(-hgt / 2)}" width="${q(w)}" height="${q(hgt)}"/>`; }
function objPop(t, t0, t1, k, txt, isA, x, y, hgt = 190, size = 84, redOnly = false) {   // picture with its word underneath (reference style), popping in on the word
  const L = life(t, t0, t1, 0.34, 0.2); if (L <= 0.02) return '';
  const wob = t < t0 + 0.6 ? 6 * Math.sin((t - t0) * 18) * (1 - (t - t0) / 0.6) : 0;
  const wd = redOnly ? `<text x="0" y="0" font-family="${FONT}" font-weight="700" font-size="${size}" text-anchor="middle"><tspan fill="${RED}">${txt[0]}</tspan><tspan fill="${INK}" fill-opacity="0">${txt.slice(1)}</tspan></text>` : word(txt, size, isA);
  return g(x, y, L, `<g transform="rotate(${q(wob)})">${redOnly ? '' : objPic(k, hgt)}</g><g transform="translate(0,${q(hgt / 2 + size * 0.95)})"><text x="0" y="0" font-family="${FONT}" font-weight="700" font-size="${size}" text-anchor="middle" fill="#fff" stroke="#fff" stroke-width="16" stroke-linejoin="round">${redOnly ? `<tspan>${txt[0]}</tspan><tspan fill-opacity="0" stroke-opacity="0">${txt.slice(1)}</tspan>` : txt}</text>${wd}</g>`);
}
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
function apple(bites = 0, face = null) { return appleArt({ bites, side: 'R', k: 1, face, id: 'la' + (AID++) }); }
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
const HAND = JSON.parse(fs.readFileSync(path.join(HERE, 'assets/hand_track_auto.json'), 'utf8'));   // per-frame skin-blob track of her hand (30 fps), smoothed over 3 frames
const APPLE_ON = [[50.15, 55.03]];   // appears in her open hand on 'hold your apple' (first frame after the 50.10 cut)
const BITES = [[53.32, 1]];   // one bite at her closest approach to the mouth   // first bite on the 'eating an apple' mime, second at her closest approach to the mouth
function handAt(t) {
  for (let i = 1; i < HAND.length; i++) if (t <= HAND[i][0]) { const a = HAND[i - 1], b = HAND[i]; if (b[0] - a[0] > 0.2) return SRC(b[1], b[2]); const k = (t - a[0]) / (b[0] - a[0]); return SRC(lerp(a[1], b[1], k), lerp(a[2], b[2], k)); }
  return SRC(HAND[HAND.length - 1][1], HAND[HAND.length - 1][2]);
}
const GAME = [['apple', 75.0, true], ['sun', 79.0, false], ['alligator', 84.6, true], ['Fish', 86.9, false], ['astronaut', 92.6, true]];
const SONG = [100.2, 109.87];
const CU = [41.567, 44.1];
const SONG_TOK = WORDS.filter(w => w.s >= 100.2 && w.s < 109.8).map(w => ({ w: w.w.trim().toLowerCase().replace(/[^a-z]/g, ''), s: w.s, e: w.e }));
function songFace(t) {
  let open = 0, crunch = 0, leaf = 0, bounce = 0, brow = 0.3, k = -1;
  for (const w of SONG_TOK) {
    if (t < w.s || t > w.e + 0.08) continue;
    const u = (t - w.s) / Math.max(0.12, w.e - w.s);
    if (w.w === 'ah' || w.w === 'a') { open = Math.sin(clamp(u) * Math.PI) * 0.9 + 0.1; brow = 0.8; }
    else if (w.w === 'apple') open = u < 0.35 ? Math.sin(u / 0.35 * Math.PI / 2) : u < 0.55 ? 0 : 0.35;
    else if (w.w === 'goes') open = 0.45;
    else if (w.w.startsWith('crunch')) { k = SONG_TOK.filter(x => x.w.startsWith('crunch')).indexOf(w); open = u < 0.35 ? 0.7 : 0; crunch = u >= 0.35 ? 1 : 0; brow = -0.5 + k * 0.6; }
  }
  for (const w of SONG_TOK) { const d = t - w.s; if (d >= 0 && d < 0.3) { leaf = -22 * Math.sin(d / 0.3 * Math.PI); bounce = Math.sin(d / 0.3 * Math.PI); } }
  const blink = [101.9, 104.05, 106.0].some(b => t > b && t < b + 0.12) ? 1 : 0;
  const smile = t > 109.2 ? clamp((t - 109.2) / 0.3) : 0.4;
  return { open, crunch, leaf, blink, smile, bounce, brow, squash: crunch ? [0.9, 0.86, 0.82][Math.max(0, k)] : 1 + 0.04 * bounce, tilt: crunch ? [-6, 6, -8][Math.max(0, k)] : 0 };
}
function songFrame(t) {   // separate clip: the talking apple sings (presenter off screen); school letter stays visible
  const f = songFace(t);
  let s = `<defs><linearGradient id="sbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BFE9FF"/><stop offset="1" stop-color="#E9F8FF"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#sbg)"/>` +
    `<path d="M0 780 Q320 700 640 760 Q960 820 1280 740 Q1600 670 1920 750 L1920 1080 L0 1080Z" fill="#8FE08A"/><path d="M0 880 Q400 820 800 870 Q1200 920 1600 850 Q1760 830 1920 860 L1920 1080 L0 1080Z" fill="#62D16A"/>`;
  for (let i = 0; i < 6; i++) { const x = 200 + i * 300, y = 160 + (i % 2) * 70; s += `<path d="M${x} ${y} q12 -20 24 0 q12 -20 24 0" stroke="#FFFFFF" stroke-width="10" fill="none" stroke-linecap="round" opacity="0.7"/>`; }
  s += g(230, 220, 1, aGlyph(1.1));
  { const ap = SONG_TOK.filter(w => w.w === 'apple').map(w => w.s); const k = ap.filter(x => t >= x).length; if (k) { const t0 = ap[k - 1], pp = 1 + 0.12 * Math.sin(clamp((t - t0) / 0.3) * Math.PI); s += g(1460, 230, pp, objPop(t, ap[0], 1e9, 'apple', 'apple', true, 0, 0, 200, 80)); } }
  const sq = f.squash, by = -22 * f.bounce, grow = clamp((t - 100.2) / 0.35), gx = lerp(1524, 960, io(grow)), gy = lerp(520, 560, io(grow)), gk = lerp(1.0, 2.4, io(grow));
  s += `<g transform="translate(${q(gx)},${q(gy + by)}) rotate(${q(f.tilt)}) scale(${q(gk / Math.sqrt(sq))},${q(gk * sq)})">${apple(0, f)}</g>`;
  return s;
}

function frameSVG(t) {
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`;
  if (t >= SONG[0] && t < SONG[1]) return s + songFrame(t) + '</svg>';
  // 1 "And who tickled his nose?" — picture of the ant tickling his nose (from the cartoon)
  s += g(1530, 470, life(t, 9.35, 11.3), picture('nose', 540, 460));
  // 2 "And who helped him to the spaceship?" — picture of the alligator ride with the ship
  s += g(1530, 470, life(t, 14.85, 17.3), picture('ride', 540, 460));
  // 3 ant / alligator / astronaut as she says them; shared initial a revealed together afterwards
  [['ant', 24.5], ['alligator', 25.64], ['astronaut', 26.9]].forEach(([w, tw], i) => {
    const red = t >= 27.95, pulse = red && t < 28.5 ? 1 + 0.1 * Math.sin((t - 27.95) / 0.55 * Math.PI) : 1;
    s += g(110, 380 + i * 170, life(t, tw, 31.5) * pulse, word(w, 100, true, 'start', red));
  });
  // 4 "Today we are learning the sound a" — one big a
  s += g(340, 330, life(t, 32.0, 44.4, 0.4) * 2.0, aGlyph(1));
  // 5 apple in her hand as she "eats" it (bitten at mouth contact)
  // (drawn by apple_hand_pass.py: tracked to her hand, behind the whole hand)
  // 6 capital A where she points
  { const [ax, ay] = SRC(0.88, 0.21); s += g(ax, ay, life(t, 57.75, 61.4), capA(1.35)); }   // above her raised fingertip, nudged right so it clears her face (editor's note)
  // 7 the game: each word pops up as she says it — initial a red, rest black (warm white field)
  // picture + word pops at the editor's marked spots (above her head; alligator top-left)
  const HEADX = SRC(0.44, 0)[0], SPOT = { apple: [HEADX, 140], sun: [HEADX, 140], alligator: [740, 140], Fish: [HEADX, 140], astronaut: [HEADX, 140] };
  const KEY = { apple: 'apple', sun: 'sun', alligator: 'alligator', Fish: 'fish', astronaut: 'astronaut' };
  GAME.forEach(([w, t0, isA], i) => {
    const nx = GAME[i + 1], t1 = (nx ? nx[1] - (nx[0] === 'alligator' ? 1.1 : 0) : 97.4) - 0.25;
    const [x, y] = SPOT[w], hgt = { apple: 215, sun: 220, alligator: 190, Fish: 190, astronaut: 235 }[w];
    if (w === 'alligator') s += objPop(t, t0 - 1.1, t0 - 0.02, KEY[w], w, isA, x, y, hgt, 64, true);   // red a first, on her first 'a' sound
    s += objPop(t, t0, t1, KEY[w], w, isA, x, y, hgt, w.length > 6 ? 64 : 72);
  });
  // 8 "Now a is going to make a song" — a talking apple comes on screen
  s += g(1524, 520, life(t, 98.9, 100.25, 0.45, 0.01), apple(0, { open: (t > 99.5 && t < 99.75) ? 0.5 : 0, crunch: 0, leaf: 0, blink: 0, smile: 1, brow: 0.5 }));
  // end tail: small familiar apple + lowercase a while she smiles
  s += g(340, 330, life(t, 120.95) * 1.6, aGlyph(1)) + g(1524, 520, life(t, 121.1), apple(0, { open: 0, leaf: 0, blink: 0, smile: 1 }));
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
    if (fs.existsSync(path.join(out, `o${String(i).padStart(5, '0')}.png`)) && !opt('--only') && !opt('--force')) continue;
    const svg = frameSVG(i / FPS), key = crypto.createHash('md5').update(svg).digest('hex'), file = path.join(out, `o${String(i).padStart(5, '0')}.png`);
    if (cache.has(key)) fs.copyFileSync(cache.get(key), file);
    else { fs.writeFileSync(file, new Resvg(svg, { font, fitTo: { mode: 'width', value: W } }).render().asPng()); cache.set(key, file); uniq++; }
  }
  console.log(`overlay frames: ${frames.length}, unique renders: ${uniq}`);
}
module.exports = { frameSVG, GAME, BITES };
