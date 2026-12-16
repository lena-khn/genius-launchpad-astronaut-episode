/* Presenter lesson graphics — transparent 1920x1080 overlay frames at 30 fps, timed to her take.
   Layout follows the editor's references (Tora-style): teacher centred, letter row top-left,
   object + word top-right, logo bottom-left. Usage:
     node lesson_overlay.js <outDir> [--from 0] [--to 120.9] [--only 32.5,53.3]
   Every cue time below is in SOURCE seconds of copy_CFDC723A…mov (see Presenter_cue_sheet).        */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { Resvg } = require(process.env.RESVG_PATH || '@resvg/resvg-js');
const HERE = __dirname, W = 1920, H = 1080, FPS = 30, DUR = 120.9;
const uri = f => 'data:image/png;base64,' + fs.readFileSync(path.join(HERE, f)).toString('base64');
const IM = {
  nose: [uri('cards/card_ant_on_nose_disp.png'), 700, 626], ride: [uri('cards/card_ride_alligator_helped_disp.png'), 900, 543],
  gator: [uri('cards/card_alligator_disp.png'), 500, 304], astro: [uri('cards/card_astronaut_disp.png'), 400, 753],
  ant: [uri('cards/card_ant_disp.png'), 360, 252], logo: [uri('cards/logo_genius_launchpad.png'), 500, 200]
};
const WORDS = JSON.parse(fs.readFileSync(path.join(HERE, '../02_presenter_lesson/presenter_transcript_words_AUTO.json'), 'utf8')).flatMap(s => s.words);

/* ---------- palette & type ---------- */
const OL = '#1E1A1C', YEL = '#FFD84A', RED = '#C62828', INK = '#1E1A1C', CARD = '#FFFFFF', WARM = '#FFF8EC';
const FONT = 'Andika';   // single-storey a (matches the hand-drawn glyph) — confirm a-form with the teacher

/* ---------- presenter placement (portrait source centred, full height) ---------- */
const PW = 1080 * H / 1920, PX = (W - PW) / 2;           // 607.5 wide, x 656
const SRC = (nx, ny) => [PX + nx * PW, ny * H];

/* ---------- easing ---------- */
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const backOut = t => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const io = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
/* scale of an element that pops in at t0 and leaves at t1 (0 when hidden) */
function life(t, t0, t1 = 1e9, inDur = 0.32, outDur = 0.22) {
  if (t < t0 || t > t1 + outDur) return 0;
  const a = backOut(clamp((t - t0) / inDur));
  const b = t > t1 ? 1 - io(clamp((t - t1) / outDur)) : 1;
  return Math.max(0, a * b);
}
const q = v => Math.round(v * 1000) / 1000;   // quantise → identical frames dedupe
const g = (cx, cy, s, inner) => s <= 0.001 ? '' : `<g transform="translate(${q(cx)},${q(cy)}) scale(${q(s)})">${inner}</g>`;

/* ---------- drawn pieces ---------- */
function aGlyph(s = 1) {    // lowercase single-storey a, centred
  const d = `M ${22 * s} ${-46 * s} A ${54 * s} ${58 * s} 0 1 0 ${22 * s} ${38 * s} M ${26 * s} ${-66 * s} L ${26 * s} ${56 * s}`;
  return `<g transform="translate(${-22 * s},0)"><path d="${d}" fill="none" stroke="${OL}" stroke-width="${46 * s}" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="${d}" fill="none" stroke="${YEL}" stroke-width="${30 * s}" stroke-linecap="round" stroke-linejoin="round"/></g>`;
}
function capA(s = 1) {
  const d = `M ${-52 * s} ${62 * s} L 0 ${-66 * s} L ${52 * s} ${62 * s} M ${-30 * s} ${14 * s} L ${30 * s} ${14 * s}`;
  return `<path d="${d}" fill="none" stroke="${OL}" stroke-width="${44 * s}" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="${d}" fill="none" stroke="${YEL}" stroke-width="${28 * s}" stroke-linecap="round" stroke-linejoin="round"/>`;
}
function apple(bitten = false, face = null) {   // episode apple model (tomato red, one tilted leaf), ~230 px tall at scale 1
  const leafRot = face ? face.leaf : -8;
  let s = `<ellipse cx="0" cy="118" rx="96" ry="14" fill="#3B2242" opacity="0.12"/>` +
    `<path d="M-6 -82 C-40 -112 -112 -96 -116 -20 C-120 52 -70 118 -22 112 C-8 110 4 104 14 110 C64 122 116 48 108 -26 C100 -96 36 -110 -6 -82Z" fill="#E33937" stroke="#3B2242" stroke-width="7" stroke-linejoin="round"/>` +
    `<path d="M60 -70 C96 -50 104 2 92 40 C78 84 50 104 26 106 C70 70 82 4 60 -70Z" fill="#B82A2C" opacity="0.75"/>` +
    `<path d="M-74 -54 C-90 -36 -94 -10 -88 10" stroke="#FFB4A6" stroke-width="12" fill="none" stroke-linecap="round"/>`;
  if (bitten) s += `<path d="M120 -40 Q92 -40 94 -14 Q74 -6 88 18 Q76 36 104 46 L140 46 L140 -40Z" fill="#FFF3D6" stroke="#3B2242" stroke-width="7" stroke-linejoin="round"/>` +
    `<path d="M118 -44 L150 -44 L150 52 L104 52" fill="none" stroke="none"/>`;
  s += `<path d="M-6 -82 C-8 -100 -4 -116 8 -130" stroke="#6B4226" stroke-width="10" fill="none" stroke-linecap="round"/>` +
    `<g transform="rotate(${leafRot} 8 -116)"><path d="M8 -116 C30 -150 74 -150 92 -128 C70 -104 30 -100 8 -116Z" fill="#61AC65" stroke="#3B2242" stroke-width="6" stroke-linejoin="round"/>` +
    `<path d="M16 -118 C40 -128 62 -130 82 -128" stroke="#3F8A47" stroke-width="4" fill="none" stroke-linecap="round"/></g>`;
  if (face) {   // singing face: eyes, cheeks, mouth (open = vowel, 0 = lips closed for p)
    const o = face.open, sm = face.smile;
    s += `<ellipse cx="-34" cy="-14" rx="11" ry="${q(14 - 10 * face.blink)}" fill="#fff" stroke="#3B2242" stroke-width="4"/><circle cx="-31" cy="-12" r="${q(6 * (1 - face.blink))}" fill="#3B2242"/>` +
      `<ellipse cx="30" cy="-14" rx="11" ry="${q(14 - 10 * face.blink)}" fill="#fff" stroke="#3B2242" stroke-width="4"/><circle cx="33" cy="-12" r="${q(6 * (1 - face.blink))}" fill="#3B2242"/>` +
      `<ellipse cx="-58" cy="18" rx="14" ry="9" fill="#FF8FA3" opacity="0.8"/><ellipse cx="54" cy="18" rx="14" ry="9" fill="#FF8FA3" opacity="0.8"/>`;
    if (o > 0.05) s += `<path d="M-24 22 Q0 ${q(24 + 52 * o)} 24 22 Q0 ${q(14 - 4 * o)} -24 22Z" fill="#7A1F3D" stroke="#3B2242" stroke-width="4.5" stroke-linejoin="round"/><ellipse cx="0" cy="${q(22 + 30 * o)}" rx="${q(10 * o + 3)}" ry="${q(5 * o + 1)}" fill="#FF7A8A"/>`;
    else s += `<path d="M-22 ${q(24 - 4 * sm)} Q0 ${q(34 + 8 * sm)} 22 ${q(24 - 4 * sm)}" stroke="#3B2242" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    if (face.crunch > 0) s += `<path d="M-16 30 l8 -8 l8 8 l8 -8 l8 8" stroke="#fff" stroke-width="5" fill="none" stroke-linejoin="round" opacity="${q(face.crunch)}"/>`;
  }
  return s;
}
function card(imgKey, w, h, extra = '') {   // rounded picture card centred on 0,0
  const [u, iw, ih] = IM[imgKey], k = Math.max(w / iw, h / ih);
  const id = 'c' + imgKey + w;
  return `<defs><clipPath id="${id}"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="34"/></clipPath></defs>` +
    `<rect x="${-w / 2 + 8}" y="${-h / 2 + 12}" width="${w}" height="${h}" rx="34" fill="#000" opacity="0.10"/>` +
    `<g clip-path="url(#${id})"><image href="${u}" x="${-iw * k / 2}" y="${-ih * k / 2}" width="${iw * k}" height="${ih * k}"/></g>` +
    `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="34" fill="none" stroke="#FFFFFF" stroke-width="12"/>` +
    `<rect x="${-w / 2 - 6}" y="${-h / 2 - 6}" width="${w + 12}" height="${h + 12}" rx="38" fill="none" stroke="${OL}" stroke-width="4"/>` + extra;
}
function word(txt, size, redFirst, anchor = 'middle', whiteHalo = true) {   // red initial a (client rule) — later a's stay black
  const first = txt[0], rest = txt.slice(1);
  const col = redFirst ? RED : INK;
  const t = `<tspan fill="${col}">${first}</tspan><tspan fill="${INK}">${rest}</tspan>`;
  const halo = whiteHalo ? `<text x="0" y="0" font-family="${FONT}" font-weight="700" font-size="${size}" text-anchor="${anchor}" stroke="#fff" stroke-width="${size * 0.16}" stroke-linejoin="round" fill="#fff">${txt}</text>` : '';
  return halo + `<text x="0" y="0" font-family="${FONT}" font-weight="700" font-size="${size}" text-anchor="${anchor}">${t}</text>`;
}
function snowflake() {
  let s = '';
  for (let i = 0; i < 6; i++) s += `<g transform="rotate(${i * 60})"><path d="M0 0 L0 -58 M0 -36 L-14 -50 M0 -36 L14 -50" stroke="#3A86FF" stroke-width="10" stroke-linecap="round" fill="none"/></g>`;
  return s + `<circle r="9" fill="#3A86FF"/>`;
}
function ring(t, t0) {   // pulse ring to point at the answer
  if (t < t0 || t > t0 + 1.6) return '';
  const u = (t - t0) % 0.8 / 0.8;
  return `<circle r="${q(40 + 40 * u)}" fill="none" stroke="${YEL}" stroke-width="${q(12 * (1 - u) + 2)}" opacity="${q(1 - u)}"/>`;
}

/* ---------- cue timeline (source seconds) ---------- */
const CU = [41.567, 44.1];   // extreme close-up of her mouth: no graphics
const ROW = [[32.0, 41.45], [44.1, 100.2]];                  // lowercase letter row on screen
const ROW_POPS = [32.0, 37.48, 38.36];                        // "the sound a" + "I say a, a"
const FINAL_POPS = [117.8, 118.42, 119.28];                   // "find the sound a, a, a"
const HAND = [[50.6, 0.10, 0.50], [51.0, 0.09, 0.48], [51.4, 0.09, 0.51], [52.2, 0.09, 0.51], [52.6, 0.08, 0.54], [53.0, 0.18, 0.30],
  [53.3, 0.36, 0.36], [53.6, 0.27, 0.40], [53.9, 0.17, 0.30], [54.2, 0.16, 0.27], [54.6, 0.25, 0.36], [55.0, 0.25, 0.36]];
const BITE = 53.32;
function handAt(t) {
  for (let i = 1; i < HAND.length; i++) if (t <= HAND[i][0]) { const a = HAND[i - 1], b = HAND[i], k = io((t - a[0]) / (b[0] - a[0])); return SRC(lerp(a[1], b[1], k), lerp(a[2], b[2], k)); }
  return SRC(HAND[HAND.length - 1][1], HAND[HAND.length - 1][2]);
}
const GAME = [['apple', 75.0, true], ['sun', 79.0, false], ['alligator', 84.6, true], ['Fish', 86.9, false], ['astronaut', 92.6, true]];
const SONG = [100.2, 109.87];

/* ---------- singing apple: mouth from her actual syllable times ---------- */
const SONG_TOK = WORDS.filter(w => w.s >= 100.2 && w.s < 109.8).map(w => ({ w: w.w.trim().toLowerCase().replace(/[^a-z]/g, ''), s: w.s, e: w.e }));
function songFace(t) {
  let open = 0, crunch = 0, leaf = -8, bounce = 0;
  for (const k of SONG_TOK) {
    if (t < k.s || t > k.e + 0.08) continue;
    const u = (t - k.s) / Math.max(0.12, k.e - k.s);
    if (k.w === 'ah' || k.w === 'a') open = Math.sin(clamp(u) * Math.PI) * 0.9 + 0.1;
    else if (k.w === 'apple') open = u < 0.35 ? Math.sin(u / 0.35 * Math.PI / 2) : u < 0.55 ? 0 : 0.35;   // a-p(lips closed)-ple
    else if (k.w === 'goes') open = 0.45;
    else if (k.w.startsWith('crunch')) { open = u < 0.4 ? 0.6 : 0; crunch = u >= 0.4 ? 1 : 0; }
  }
  for (const k of SONG_TOK) { const d = t - k.s; if (d >= 0 && d < 0.3) { leaf = -8 - 18 * Math.sin(d / 0.3 * Math.PI); bounce = Math.sin(d / 0.3 * Math.PI); } }
  const blink = (t > 104.2 && t < 104.32) ? 1 : 0;
  const smile = t > 109.2 ? clamp((t - 109.2) / 0.3) : 0.3;
  return { open, crunch, leaf, blink, smile, bounce, squash: crunch ? 0.9 : 1 };
}
function songFrame(t) {
  const f = songFace(t);
  let s = `<defs><linearGradient id="sbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFD9EC"/><stop offset="1" stop-color="#FFB3D1"/></linearGradient></defs>` +
    `<rect width="${W}" height="${H}" fill="url(#sbg)"/>` +
    `<path d="M0 760 Q320 680 640 740 Q960 800 1280 720 Q1600 650 1920 730 L1920 1080 L0 1080Z" fill="#FF9EC6"/>` +
    `<path d="M0 860 Q400 800 800 850 Q1200 900 1600 830 Q1760 810 1920 840 L1920 1080 L0 1080Z" fill="#FF86B8"/>`;
  s += g(240, 210, 1, aGlyph(1.05));                                    // the school letter stays visible
  const sq = f.squash, by = -22 * f.bounce;
  s += `<g transform="translate(960,${q(560 + by)}) scale(${q(2.3 / Math.sqrt(sq))},${q(2.3 * sq)})">${apple(false, f)}</g>`;
  return s;
}

/* ---------- one overlay frame ---------- */
function frameSVG(t) {
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`;
  const end = () => s + '</svg>';
  if (t >= SONG[0] && t < SONG[1]) { s += songFrame(t); return end(); }
  // logo (bottom-left), always except the close-up
  const inCU = t >= CU[0] && t < CU[1];
  if (!inCU) s += `<image href="${IM.logo[0]}" x="34" y="968" width="${q(80 * 2.5)}" height="80" opacity="0.95"/>`;
  if (inCU) return end();

  // P03/P04 recall: who tickled his nose? → ant
  s += g(1590, 400, life(t, 7.0, 11.4), card('nose', 520, 466, `<g transform="translate(${30},${40})">${ring(t, 10.46)}</g>`));
  s += g(1590, 740, life(t, 10.46, 11.4), word('ant', 120, true));
  // P05/P06 recall: who helped him to the spaceship? → alligator
  s += g(1590, 400, life(t, 13.6, 17.3), card('ride', 580, 350, `<g transform="translate(${170},${110})">${ring(t, 15.96)}</g>`));
  s += g(1590, 700, life(t, 15.96, 17.3), word('alligator', 110, true));
  // P07/P08: pictures then words in a column, initial letters aligned; shared initial turns red together
  const rows = [['ant', 'ant', 24.5], ['gator', 'alligator', 25.64], ['astro', 'astronaut', 26.9]];
  const red = t >= 27.95;
  rows.forEach(([img, w, tw], i) => {
    const y = 330 + i * 200;
    const pic = img === 'astro' ? card('astro', 120, 160) : card(img, 160, 130);
    s += g(110, y, life(t, 18.7 + i * 0.18, 31.5), pic);
    const pulse = red && t < 28.5 ? 1 + 0.12 * Math.sin((t - 27.95) / 0.55 * Math.PI) : 1;
    s += g(205, y + 34, life(t, tw, 31.5) * pulse, word(w, 88, red, 'start'));
  });
  // letter row (top-left): a ... a a  (one glyph per spoken "a")
  for (const [r0, r1] of ROW) if (t >= r0 - 0.01 && t < r1 + 0.3) ROW_POPS.forEach((p, i) => {
    const t0 = r0 === 32.0 ? p : r0;   // after the close-up the row is simply back
    s += g(130 + i * 175, 170, life(t, t0, r1, r0 === 32.0 ? 0.32 : 0.2), aGlyph(0.95));
  });
  // P12: apple + word top-right; P13: apple flies into her raised hand, bite at mouth contact
  const flyT = clamp((t - 50.3) / 0.3);
  if (t < 50.3) s += g(1590, 330, life(t, 48.6, 55.0), apple());
  else if (t < 55.02) {
    const [hx, hy] = handAt(t);
    const x = lerp(1590, hx, io(flyT)), y = lerp(330, hy - 10, io(flyT)), sc = lerp(1, 0.36, io(flyT));
    s += g(x, y, sc, apple(t >= BITE));
  }
  s += g(1590, 560, life(t, 48.6, 55.0), word('apple', 120, true));
  // P14/P15: capital A just beyond her pointing fingertip
  s += g(1300, 290, life(t, 57.6, 61.4), capA(1.15));
  // P17: game rule — begins with a → do the action; doesn't → freeze
  s += g(1590, 330, life(t, 66.36, 74.6), `<rect x="-200" y="-110" width="400" height="220" rx="36" fill="${WARM}" stroke="${OL}" stroke-width="5"/>` +
    `<g transform="translate(-90,0)">${aGlyph(0.8)}</g><g transform="translate(95,8) scale(0.55)">${apple()}</g>`);
  s += g(1590, 640, life(t, 72.2, 74.6), `<rect x="-200" y="-110" width="400" height="220" rx="36" fill="#E8F4FF" stroke="${OL}" stroke-width="5"/>${snowflake()}`);
  // P18–P22: spot-the-sound words, one at a time
  GAME.forEach(([w, t0, isA], i) => {
    const t1 = (GAME[i + 1] ? GAME[i + 1][1] : 97.4) - 0.15;
    s += g(1590, 520, life(t, t0, t1), `<rect x="-300" y="-160" width="600" height="320" rx="44" fill="${WARM}" stroke="${OL}" stroke-width="5"/><g transform="translate(0,52)">${word(w, w.length > 6 ? 100 : 150, isA, 'middle', false)}</g>`);
  });
  // P23: a smiling apple enters before the song
  s += g(1590, 520, life(t, 99.0, 100.2, 0.45), apple(false, { open: 0, crunch: 0, leaf: -8, blink: 0, smile: 1 }));
  // P25: "What sound have we learnt today? … a!"
  s += g(330, 520, life(t, 113.52, 117.6, 0.4) * 1.9, aGlyph(1));
  // P26: "find the sound a, a, a — apple"
  FINAL_POPS.forEach((p, i) => { s += g(130 + i * 175, 170, life(t, p), aGlyph(0.95)); });
  s += g(1590, 330, life(t, 119.84), apple());
  s += g(1590, 560, life(t, 119.84), word('apple', 120, true));
  return end();
}

/* ---------- render (dedupe identical frames) ---------- */
if (require.main === module) {
  const args = process.argv.slice(2), out = args[0]; fs.mkdirSync(out, { recursive: true });
  const opt = n => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
  const font = { fontFiles: [path.join(HERE, 'fonts/Andika-Bold.ttf')], loadSystemFonts: false, defaultFontFamily: FONT };
  let frames = [...Array(Math.round(DUR * FPS)).keys()];
  if (opt('--only')) frames = opt('--only').split(',').map(x => Math.round(+x * FPS));
  const cache = new Map(); let uniq = 0;
  for (const i of frames) {
    const svg = frameSVG(i / FPS), key = crypto.createHash('md5').update(svg).digest('hex');
    const file = path.join(out, `o${String(i).padStart(5, '0')}.png`);
    if (cache.has(key)) fs.copyFileSync(cache.get(key), file);
    else { fs.writeFileSync(file, new Resvg(svg, { font, fitTo: { mode: 'width', value: W } }).render().asPng()); cache.set(key, file); uniq++; }
  }
  console.log(`overlay frames: ${frames.length}, unique renders: ${uniq}`);
}
module.exports = { frameSVG, W, H, FPS };
