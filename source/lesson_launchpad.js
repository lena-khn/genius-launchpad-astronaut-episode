/* Lesson v6 graphics — Launchpad background version. Transparent 1920x1080 overlay frames at 30 fps, timed to her
   ORIGINAL take (source seconds, never re-timed). She is the RVM cut-out, big half-body right of centre: scale 0.95 → 1026x1824 at (757,-190).
   During the word list the camera (bg + her) zooms toward her on the right; that zoom is done in the ffmpeg comp
   (CAM below is shared by lesson_launchpad_build.ps1 — keep them in step).
   Usage: node lesson_launchpad.js <outDir> [--only 26,32.2]                                                       */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { Resvg } = require(process.env.RESVG_PATH || '@resvg/resvg-js');
const HERE = __dirname, W = 1920, H = 1080, FPS = 30, DUR = 120.9;
const png = f => 'data:image/png;base64,' + fs.readFileSync(path.join(HERE, f)).toString('base64');
const svgU = f => 'data:image/svg+xml;base64,' + fs.readFileSync(path.join(HERE, f)).toString('base64');
const PIC = {   // [href, w, h] of each object picture
  ant: [svgU('assets/sticker_Ant_supplied.svg'), 400, 294], alligator: [svgU('assets/sticker_Alligator_supplied.svg'), 430, 238],
  apple: [svgU('assets/sticker_Apple_supplied.svg'), 330, 368], astronaut: [png('assets/launchpad/obj_astronaut.png'), 375, 724],
  sun: [png('assets/launchpad/obj_sun.png'), 0, 0], fish: [png('assets/launchpad/obj_fish.png'), 0, 0] };
for (const k of ['sun', 'fish']) { const b = fs.readFileSync(path.join(HERE, `assets/launchpad/obj_${k}.png`)); PIC[k][1] = b.readUInt32BE(16); PIC[k][2] = b.readUInt32BE(20); }
const OL = '#1E1A1C', YEL = '#FFD84A', RED = '#C62828', INK = '#1E1A1C', PILL = '#FFE07A', FONT = 'Andika';
/* her placement (source 1080x1920 frame → screen) */
const TS = 0.95, TX = 757, TY = -190, SRC = (nx, ny) => [TX + nx * 1080 * TS, TY + ny * 1920 * TS];
const V1 = (x, y) => SRC((x - 656) / 607.5, y / 1080);    // re-map a v1-layout screen point near her into this layout
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const backOut = t => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const io = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
const smooth = u => { u = clamp(u); return u * u * u * (u * (u * 6 - 15) + 10); };
function life(t, t0, t1 = 1e9, inDur = 0.32, outDur = 0.22) {
  if (t < t0 || t > t1 + outDur) return 0;
  return Math.max(0, backOut(clamp((t - t0) / inDur)) * (t > t1 ? 1 - io(clamp((t - t1) / outDur)) : 1));
}
const q = v => Math.round(v * 1000) / 1000;
const g = (cx, cy, s, inner, op = 1) => s <= 0.02 ? '' : `<g transform="translate(${q(cx)},${q(cy)}) scale(${q(s)})"${op < 1 ? ` opacity="${q(op)}"` : ''}>${inner}</g>`;
/* camera: 0 → 1 while the word list is up (bg + her zoom 1.2x and slide right) */
const CAM = { in0: 24.2, in1: 24.85, out0: 32.75, out1: 33.4, Z: 0.1, DX: 90 };
const camE = t => smooth((t - CAM.in0) / (CAM.in1 - CAM.in0)) - smooth((t - CAM.out0) / (CAM.out1 - CAM.out0));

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
/* word with its first letter cross-fading black → red (red = 0..1) */
function word(txt, size, red, anchor = 'start') {
  const a = `<text x="0" y="0" font-family="${FONT}" font-weight="700" font-size="${size}" text-anchor="${anchor}" fill="${INK}">${txt}</text>`;
  if (red <= 0) return a;
  return a + `<text x="0" y="0" font-family="${FONT}" font-weight="700" font-size="${size}" text-anchor="${anchor}" opacity="${q(red)}"><tspan fill="${RED}">${txt[0]}</tspan><tspan fill="${INK}" fill-opacity="0">${txt.slice(1)}</tspan></text>`;
}
function pic(key, h, bw = 1e9) { const [href, w0, h0] = PIC[key]; let w = w0 * h / h0; if (w > bw) { h = h * bw / w; w = bw; } return `<image href="${href}" x="${q(-w / 2)}" y="${q(-h / 2)}" width="${q(w)}" height="${q(h)}"/>`; }
const textW = (txt, size) => txt.length * size * 0.47;   // Andika Bold average advance (lowercase)
function pill(txt, size, op) { if (op <= 0.01) return ''; const w = textW(txt, size) + size * 0.55, h = size * 0.95; return `<rect x="${q(-size * 0.27)}" y="${q(-size * 0.75)}" width="${q(w)}" height="${q(h)}" rx="${q(h / 2)}" fill="${PILL}" opacity="${q(op)}"/>`; }

/* ---------- cue times (source seconds, from her take) ---------- */
const CU = [41.567, 44.1];
const LIST = [['ant', 24.5, 25.2], ['alligator', 25.64, 26.5], ['astronaut', 26.9, 27.8]];   // [word, said, end]
const LIST_OUT = 32.75, A_SOUND = 32.0;
const HAND = [[50.6, 0.10, 0.50], [51.0, 0.09, 0.48], [51.4, 0.09, 0.51], [52.2, 0.09, 0.51], [52.6, 0.08, 0.54], [53.0, 0.18, 0.30],
  [53.3, 0.36, 0.36], [53.6, 0.27, 0.40], [53.9, 0.17, 0.30], [54.2, 0.16, 0.27], [54.6, 0.25, 0.36], [55.0, 0.25, 0.36]];
const BITE = 53.32;
function handAt(t) {
  for (let i = 1; i < HAND.length; i++) if (t <= HAND[i][0]) { const a = HAND[i - 1], b = HAND[i], k = io((t - a[0]) / (b[0] - a[0])); return SRC(lerp(a[1], b[1], k), lerp(a[2], b[2], k)); }
  return SRC(HAND[HAND.length - 1][1], HAND[HAND.length - 1][2]);
}
const GAME = [['apple', 75.06, 75.66, true], ['sun', 78.56, 79.36, false], ['alligator', 84.76, 85.5, true], ['fish', 87.4, 88.2, false], ['astronaut', 92.84, 93.8, true]];
const SONG = [100.2, 109.87];
const WORDS = JSON.parse(fs.readFileSync(path.join(HERE, '../02_presenter_lesson/presenter_transcript_words_AUTO.json'), 'utf8')).flatMap(s => s.words);
const SONG_TOK = WORDS.filter(w => w.s >= 100.2 && w.s < 109.8).map(w => ({ w: w.w.trim().toLowerCase().replace(/[^a-z]/g, ''), s: w.s, e: w.e }));
function songFace(t) {
  let open = 0, crunch = 0, leaf = -8, bounce = 0;
  for (const k of SONG_TOK) {
    if (t < k.s || t > k.e + 0.08) continue;
    const u = (t - k.s) / Math.max(0.12, k.e - k.s);
    if (k.w === 'ah' || k.w === 'a') open = Math.sin(clamp(u) * Math.PI) * 0.9 + 0.1;
    else if (k.w === 'apple') open = u < 0.35 ? Math.sin(u / 0.35 * Math.PI / 2) : u < 0.55 ? 0 : 0.35;
    else if (k.w === 'goes') open = 0.45;
    else if (k.w.startsWith('crunch')) { open = u < 0.4 ? 0.6 : 0; crunch = u >= 0.4 ? 1 : 0; }
  }
  for (const k of SONG_TOK) { const d = t - k.s; if (d >= 0 && d < 0.3) { leaf = -8 - 18 * Math.sin(d / 0.3 * Math.PI); bounce = Math.sin(d / 0.3 * Math.PI); } }
  return { open, crunch, leaf, blink: (t > 104.2 && t < 104.32) ? 1 : 0, smile: t > 109.2 ? clamp((t - 109.2) / 0.3) : 0.3, bounce, squash: crunch ? 0.9 : 1 };
}
function songFrame(t) {   // separate clip: the talking apple sings (presenter off screen)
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
  // 3 the word list: picture pops, then its word; a yellow pill while she says it; the a's turn red on "the sound a"
  LIST.forEach(([w, t0, t1], i) => {
    const y = 300 + i * 225, out = clamp((t - (LIST_OUT + i * 0.07)) / 0.3), outS = 1 - io(out);
    if (t < t0 || out >= 1) return;
    const kp = backOut(clamp((t - t0) / 0.38)) * outS, kw = backOut(clamp((t - t0 - 0.1) / 0.38)) * outS, sw = 1 - io(clamp((t - t0 - 0.1) / 0.3));
    const red = smooth((t - A_SOUND - i * 0.08) / 0.25), pulse = 1 + 0.12 * Math.sin(clamp((t - A_SOUND - i * 0.08) / 0.5) * Math.PI);
    const pillOp = smooth((t - t0) / 0.15) * (1 - smooth((t - t1 - 0.25) / 0.3));
    s += g(150, y, kp, pic(w, w === 'astronaut' ? 200 : 165, 220));
    s += `<g transform="translate(${q(300 - 60 * sw)},${y + 40})">${g(0, 0, kw, pill(w, 118, pillOp) + `<g transform="scale(${q(pulse)})">${word(w, 118, red)}</g>`, smooth((t - t0 - 0.1) / 0.15))}</g>`;
  });
  // 4 "the sound a" — one big a (after the list leaves)
  s += g(300, 500, life(t, 33.0, 41.45, 0.4) * 2.1, aGlyph(1));
  // 5 apple in her hand as she "eats" it (bitten at mouth contact)
  if (t >= 50.6 && t < 55.02) { const [hx, hy] = handAt(t); s += g(hx, hy + 45, 0.36 * TS / 0.5625 * backOut(clamp((t - 50.6) / 0.3)), apple(t >= BITE)); }
  // 6 capital A where she points
  { const [ax, ay] = V1(1300, 290); s += g(Math.min(1800, ax + 20), ay - 40, life(t, 57.6, 61.4), capA(1.5)); }
  // 7 the game: picture + word pop up at her side as she says each one; initial a red on the a-words
  GAME.forEach(([w, t0, t1, isA], i) => {
    const tEnd = (GAME[i + 1] ? GAME[i + 1][1] : 97.4) - 0.15, k = life(t, t0, tEnd, 0.38), kw = life(t, t0 + 0.1, tEnd, 0.38);
    const pillOp = smooth((t - t0) / 0.15) * (1 - smooth((t - t1 - 0.25) / 0.3)), size = 110, tw = textW(w, size);
    s += g(400, 420, k, pic(w, w === 'astronaut' ? 330 : 260, 400));
    s += g(400 - tw / 2, 710, kw, pill(w, size, pillOp) + word(w, size, isA ? 1 : 0));
  });
  // 8 "Now a is going to make a song" — a talking apple comes on screen
  s += g(420, 520, life(t, 98.9, 100.2, 0.45), apple(false, { open: (t > 99.5 && t < 99.75) ? 0.5 : 0, crunch: 0, leaf: -8, blink: 0, smile: 1 }));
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
module.exports = { frameSVG, CAM, camE, TS, TX, TY };
