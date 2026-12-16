/* The Astronaut's Accidental Landing — full cartoon v2 (review revisions).
   Intro + scenes 1–6 + end card, 1920x1080. episodeFrame(t) → SVG for episode time t (seconds). Deterministic.
   Characters: astronaut = client's Astronaut-Apple.svg head on the articulated rig (scene_log.js); red ant; client apple.
   Supplied art: space scene, top-down lily swamp, sky, water-splash frames, trees.                                   */
const fs = require('fs'), path = require('path');
const S = require('./scene_log.js'), L = S.lib, C = L.C;
const { appleArt } = require('./apple_art.js');
const SPLASH = require('./assets_splash.js');
const { clamp, lerp, n1, pt, rp, dirA } = L;
const W = 1920, H = 1080, FPS = 30, END = 113.0;
const io = L.E.io, outE = L.E.out, inE = L.E.in, back = L.E.back;
const T = keys => L.track(keys);
const seg = (t, a, b) => clamp((t - a) / (b - a));
const cam = (cx, cy, z) => `<g transform="translate(${W / 2} ${H / 2}) scale(${n1(z * 1000) / 1000}) translate(${n1(-cx)} ${n1(-cy)})">`;
const UA = 48, FA = 44;
const uri = (f, mime) => `data:${mime};base64,` + fs.readFileSync(path.join(__dirname, f)).toString('base64');
const IMG = { space: uri('assets/bg_space_supplied.jpg', 'image/jpeg'), swampTop: uri('assets/bg_swamp_topdown_supplied.jpg', 'image/jpeg') };

/* narration (TEMP voice) + the supplied ElevenLabs exclamation; picture is timed to these */
const NARR = { n01: 5.6, n02: 9.5, n03: 14.8, n04: 18.0, n05: 21.3, n06: 25.0, n07: 29.4, n08: 32.0, n09: 35.0, n10: 41.0, n11: 45.3, n12: 50.0,
  n13: 54.8, n14: 57.0, n15: 58.25, n17: 63.4, n18: 71.0, n19: 77.0, n20: 81.8, n21: 85.5, n22: 95.0, n23: 98.0, n24: 103.3, n25: 104.3 };
const ELEVEN_AT = 60.33;   // "Aaah? … ALLIGATOR!" (ElevenLabs sample) — stressed syllable lands on the jump apex
/* log-scene time warp: episode seconds → approved acting-test key (24 fps units) */
const WARP = [[54.6, 0], [57.9, 79], [59.45, 79.6], [60.2, 95], [61.5, 96], [62.0, 106], [62.4, 116], [62.9, 128], [66.0, 159], [67.2, 160], [68.4, 178], [70.6, 191]];
function logKey(t) { if (t <= WARP[0][0]) return 0; for (let i = 1; i < WARP.length; i++) if (t <= WARP[i][0]) { const [a, ka] = WARP[i - 1], [b, kb] = WARP[i]; return lerp(ka, kb, (t - a) / (b - a)); } return 191; }

/* ---------- kit ---------- */
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
const apple = (bites = 0, k = 1, side = 'L', face = null) => appleArt({ bites, side, k, face, id: L.uid('ap') });
function aGlyph(s = 1) {
  const d = `M ${22 * s} ${-46 * s} A ${54 * s} ${58 * s} 0 1 0 ${22 * s} ${38 * s} M ${26 * s} ${-66 * s} L ${26 * s} ${56 * s}`;
  return `<g transform="translate(${-22 * s},0)"><path d="${d}" fill="none" stroke="#1E1A1C" stroke-width="${46 * s}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#FFD84A" stroke-width="${30 * s}" stroke-linecap="round" stroke-linejoin="round"/></g>`;
}
function shipE(x, y, k, rot, o = {}) {
  const hatch = o.hatch || 0, part = o.part || 'all';
  let s = `<g transform="translate(${n1(x)},${n1(y)}) rotate(${n1(rot)}) scale(${n1(k * 1000) / 1000})">`;
  const hull = `<path d="M0 -130 C70 -110 92 -10 78 70 Q0 104 -78 70 C-92 -10 -70 -110 0 -130Z" fill="${C.ship}" stroke="${C.ol}" stroke-width="6"/><path d="M40 -100 C76 -60 84 10 74 66 Q40 82 24 84 C52 30 54 -40 40 -100Z" fill="${C.ship2}"/>`;
  const win = `<circle cx="0" cy="-16" r="34" fill="${C.win}" stroke="${C.ol}" stroke-width="7"/><path d="M-18 -30 q10 -12 26 -10" stroke="${C.visorHi}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
  const water = o.water ? `<path d="M-96 ${o.water} L96 ${o.water} L88 ${o.water + 60} Q0 ${o.water + 80} -88 ${o.water + 60}Z" fill="${C.water}" opacity="0.88"/><path d="M-120 ${o.water} q60 -8 120 0 q60 8 120 0" stroke="${C.waterHi}" stroke-width="6" fill="none" stroke-linecap="round"/>` : '';
  if (part !== 'front') {
    if (o.flame) { const fl = o.flame * (0.85 + 0.15 * Math.sin((o.t || 0) * 40)); s += `<path d="M-44 84 Q0 ${n1(84 + 150 * fl)} 44 84Z" fill="#FFB347" stroke="${C.ol}" stroke-width="5"/><path d="M-24 84 Q0 ${n1(84 + 90 * fl)} 24 84Z" fill="#FFF3A0"/>`; }
    s += `<path d="M-70 40 L-112 92 L-60 80Z" fill="${C.fin}" stroke="${C.ol}" stroke-width="6" stroke-linejoin="round"/><path d="M70 40 L112 92 L60 80Z" fill="${C.fin}" stroke="${C.ol}" stroke-width="6" stroke-linejoin="round"/>` + hull;
    if (hatch > 0) s += `<ellipse cx="0" cy="-76" rx="56" ry="13" fill="#3B2242" stroke="${C.ol}" stroke-width="5"/>`;
    s += `<g transform="rotate(${n1(125 * hatch)} 58 -76)"><path d="M0 -130 C-30 -122 -50 -100 -58 -76 L58 -76 C50 -100 30 -122 0 -130Z" fill="${C.fin}" stroke="${C.ol}" stroke-width="6" stroke-linejoin="round"/></g>`;
    s += win;
    if (o.face) s += `<circle cx="2" cy="-14" r="18" fill="#FFF" stroke="${C.ol}" stroke-width="3"/><circle cx="6" cy="-12" r="11" fill="#ffc386"/><path d="M-6 -22 q8 -8 18 -2" stroke="#aa511c" stroke-width="6" fill="none"/><circle cx="3" cy="-13" r="1.8" fill="${C.ol}"/><circle cx="10" cy="-14" r="1.8" fill="${C.ol}"/>`;
    s += water;
  } else {
    s += `<defs><clipPath id="shipFrontClip"><rect x="-140" y="-76" width="280" height="260"/></clipPath></defs><g clip-path="url(#shipFrontClip)">${hull}${win}</g><path d="M-56 -76 A56 13 0 0 0 56 -76" fill="none" stroke="${C.ol}" stroke-width="5"/>` + water;
  }
  return s + '</g>';
}
const antHelmet = (AO = {}, k = 1.35) => `<g transform="translate(20,-104) rotate(-4)">${L.ant(0, k, AO)}</g>`;
const antNose = (AO = {}, k = 0.95) => `<g transform="translate(40,12) rotate(-24)">${L.ant(0, k, AO)}</g>`;
const HEAD = { mouth: [45, 44], nose: [43, 16], top: [20, -104], chin: [30, 100] };
function shoulders(P) {
  const top = -L.TH * P.squash;
  const nn = rp(P.hip, P.lean, [14, top + 24 + P.shUp]); nn[1] += P.shUp;
  const f = rp(P.hip, P.lean, [-22, top + 26 + P.shUp]); f[1] += P.shUp;
  return { n: nn, f };
}
function armIK(sh, tg) {
  let dx = tg[0] - sh[0], dy = tg[1] - sh[1], d = Math.hypot(dx, dy); const max = UA + FA - 0.5;
  if (d > max) { dx *= max / d; dy *= max / d; d = max; }
  const a0 = Math.atan2(dx, dy) * 180 / Math.PI, al = Math.acos(clamp((UA * UA + d * d - FA * FA) / (2 * UA * d), -1, 1)) * 180 / Math.PI;
  let best = null;
  for (const sg of [1, -1]) { const a = a0 + sg * al, el = [sh[0] + dirA(a)[0] * UA, sh[1] + dirA(a)[1] * UA]; const b = Math.atan2(sh[0] + dx - el[0], sh[1] + dy - el[1]) * 180 / Math.PI; if (!best || el[1] > best.ey) best = { a, e: b - a, ey: el[1] }; }
  return [best.a, best.e];
}
function basePose(over = {}) { const p = L.astroState(0); return Object.assign(p, { look: [0.3, 0], antSVGHelmet: antHelmet({}), surf: L.GROUND, mouth: 'happy', mo: 1, brows: [2, 0.1, 2, 0.1] }, over); }
const lookAt = (from, to) => { let dx = to[0] - from[0], dy = to[1] - from[1]; const d = Math.hypot(dx, dy) || 1; return [dx / d, dy / d]; };
const holdAt = (pos, bites, k, side = 'L') => () => `<g transform="translate(${pt(pos)})">${apple(bites, k, side)}</g><g transform="translate(${n1(pos[0] + 10)},${n1(pos[1] + 18 * k / 0.2)})"><path d="M-14 0 q4 -10 10 0 q4 -10 10 0 q4 -10 10 0" fill="${C.glove}" stroke="${C.ol}" stroke-width="4" stroke-linejoin="round"/></g>`;
function splashSprite(t, t0, x, y, k = 1.7) {
  const u = t - t0; if (u < 0 || u > 1.3) return '';
  const fi = Math.min(5, Math.floor(u / 0.13)), F = SPLASH[fi], op = u > 0.95 ? 1 - (u - 0.95) / 0.35 : 1;
  return `<image href="${F.uri}" x="${n1(x - F.ax * k)}" y="${n1(y - F.ay * k)}" width="${n1(F.w * k)}" height="${n1(F.h * k)}" opacity="${n1(op)}"/>`;
}
function rings(t, t0, x, y, k = 1) { let s = ''; for (let i = 0; i < 3; i++) { const q = t - t0 - i * 0.25; if (q > 0 && q < 1.4) { const rx = (60 + 380 * outE(q / 1.4)) * k; s += `<ellipse cx="${x}" cy="${y + 6}" rx="${n1(rx)}" ry="${n1(rx * 0.15)}" fill="none" stroke="#fff" stroke-width="${n1(6 * (1 - q / 1.4) + 1)}" opacity="${n1(1 - q / 1.4)}"/>`; } } return s; }
function droplets(t, t0, x, y, k = 1) { const u = t - t0; if (u < 0 || u > 1.1) return ''; const r = rng(11); let s = ''; for (let i = 0; i < 14; i++) { const vx = (r() - 0.5) * 620 * k, vy = -(300 + r() * 420) * k, px = x + vx * u, py = y + vy * u + 900 * u * u; if (py < y + 6) s += `<ellipse cx="${n1(px)}" cy="${n1(py)}" rx="${n1(7 + r() * 5)}" ry="${n1(9 + r() * 5)}" fill="#7FDBF7" stroke="${C.ol}" stroke-width="2"/>`; } return s; }
function spaceImg(t, panX = 0, k = 1) { return `<image href="${IMG.space}" x="${n1(-480 - panX)}" y="-180" width="${n1(2880 * k)}" height="${n1(1440 * k)}"/>`; }

/* ---------- INTRO ---------- */
const LOGO = (() => {
  const src = fs.readFileSync(path.join(__dirname, 'assets/Genius-Launchpad-Layered.svg'), 'utf8');
  const iD = src.indexOf('<defs>'), iDe = src.indexOf('</defs>') + 7, iY = src.indexOf('<g id="Yellow-Circle"'), iR = src.indexOf('<g id="Rocket">'), iT = src.indexOf('<g id="Text">'), iE = src.lastIndexOf('</svg>');
  return { defs: src.slice(iD, iDe), yellow: src.slice(iY, iR), rocket: src.slice(iR, iT), text: src.slice(iT, iE) };
})();
function intro(t) {
  let s = `<rect width="${W}" height="${H}" fill="#FFF8E7"/>`;
  const r = rng(3);
  for (let i = 0; i < 22; i++) { const x = r() * W, y = r() * H, c = ['#FFD84A', '#FF6FB5', '#5CD3FF', '#62D16A', '#FF9F1C'][i % 5], ph = r() * 6; s += `<circle cx="${n1(x)}" cy="${n1(y + Math.sin(t * 1.5 + ph) * 6)}" r="${n1(5 + r() * 7)}" fill="${c}" opacity="0.3"/>`; }
  const k = 1.05, ox = (W - 1355 * k) / 2, oy = (H - 539 * k) / 2 - 10;
  const yc = back(seg(t, 0.2, 0.75)), tx = outE(seg(t, 0.3, 1.4)), ra = seg(t, 1.2, 2.7), out = io(seg(t, 4.35, 4.95));
  s += `<g transform="translate(${n1(ox)},${n1(oy)}) scale(${k})" opacity="${n1(1 - out)}">${LOGO.defs}`;
  if (yc > 0.03) s += `<g transform="translate(678,210) scale(${n1(yc)}) translate(-678,-210)">${t < 2.7 ? LOGO.yellow.replace(' mask="url(#clearance)"', '') : LOGO.yellow}</g>`;
  if (t > 0.3) { const dx = -1500 * (1 - tx), dy = 120 * (1 - tx) - 80 * Math.sin(Math.PI * tx); s += `<g transform="translate(${n1(dx)},${n1(dy)})">${LOGO.text}</g>`; }
  if (t > 1.2) {
    const u = ra < 1 ? back(ra) : 1, dx = 1000 * (1 - u), dy = 760 * (1 - u) - 160 * Math.sin(Math.PI * Math.min(1, ra)), rot = 22 * (1 - Math.min(1, u));
    if (ra < 1) for (let i = 1; i <= 7; i++) { const q = clamp(ra - i * 0.05); const sx = 690 + 1000 * (1 - back(q)) + 30, sy = 470 + 760 * (1 - back(q)) - 160 * Math.sin(Math.PI * q); s += `<circle cx="${n1(sx)}" cy="${n1(sy)}" r="${n1(14 + i * 5)}" fill="#FFFFFF" stroke="#E6DCCB" stroke-width="3" opacity="${n1(0.75 - i * 0.09)}"/>`; }
    s += `<g transform="translate(${n1(dx)},${n1(dy)}) rotate(${n1(rot)} 690 240)">${LOGO.rocket}</g>`;
  }
  if (t > 2.7 && t < 3.5) { const u = seg(t, 2.7, 3.5); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.3, rr = 100 + 150 * outE(u); s += `<path d="M${n1(690 + Math.cos(a) * rr)} ${n1(150 + Math.sin(a) * rr)} l7 -7 l7 7 l-7 7z" fill="#FFD84A" stroke="${C.ol}" stroke-width="3" opacity="${n1(1 - u)}"/>`; } }
  s += '</g>';
  if (t > 4.35) s += `<g opacity="${n1(out)}"><rect width="${W}" height="${H}" fill="#1A1440"/>${spaceImg(t, 0)}</g>`;
  return s;
}

/* ---------- COCKPIT ---------- */
const SEAT_HIP = [800, 662], FLOOR = 760;
function cockpit(t, drift, spring = 0) {
  let s = `<defs><linearGradient id="ckw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF1D6"/><stop offset="1" stop-color="#F7DDB0"/></linearGradient><clipPath id="portc"><circle cx="1330" cy="420" r="196"/></clipPath></defs>`;
  s += `<rect x="-200" y="-200" width="2400" height="1500" fill="url(#ckw)"/>`;
  for (let x = 120; x < 2000; x += 260) s += `<path d="M${x} -200 L${x} ${FLOOR}" stroke="#EBCB95" stroke-width="6"/>`;
  [[560, 260, 1], [980, 200, 0.8], [1040, 330, 0.6], [470, 400, 0.7], [1650, 230, 0.9]].forEach(([x, y, k]) => { s += `<path d="M${x} ${n1(y - 22 * k)} l${n1(6 * k)} ${n1(14 * k)} ${n1(16 * k)} ${n1(2 * k)} ${n1(-12 * k)} ${n1(10 * k)} ${n1(4 * k)} ${n1(16 * k)} ${n1(-14 * k)} ${n1(-8 * k)} ${n1(-14 * k)} ${n1(8 * k)} ${n1(4 * k)} ${n1(-16 * k)} ${n1(-12 * k)} ${n1(-10 * k)} ${n1(16 * k)} ${n1(-2 * k)}z" fill="#FFD84A" stroke="${C.ol}" stroke-width="3" stroke-linejoin="round"/>`; });
  s += `<g transform="translate(880,300) rotate(-4)"><rect x="-70" y="-60" width="140" height="120" rx="10" fill="#7A5230" stroke="${C.ol}" stroke-width="5"/><rect x="-56" y="-46" width="112" height="92" fill="#24264F"/><circle r="34" fill="#4FB7F0" stroke="${C.ol}" stroke-width="3"/><path d="M-20 -14 q14 -10 24 4 q10 4 6 18 q-14 6 -20 -6 q-12 -4 -10 -16z M8 -26 q10 2 12 12" fill="#62D16A" stroke="none"/></g>`;
  s += `<g clip-path="url(#portc)"><image href="${IMG.space}" x="${n1(1000 - (drift * 0.4) % 900)}" y="180" width="1440" height="720"/><image href="${IMG.space}" x="${n1(1000 - (drift * 0.4) % 900 + 1440)}" y="180" width="1440" height="720"/></g>`;
  s += `<circle cx="1330" cy="420" r="200" fill="none" stroke="${C.fin}" stroke-width="34"/><circle cx="1330" cy="420" r="218" fill="none" stroke="${C.ol}" stroke-width="5"/><circle cx="1330" cy="420" r="183" fill="none" stroke="${C.ol}" stroke-width="5"/>`;
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; s += `<circle cx="${n1(1330 + Math.cos(a) * 200)}" cy="${n1(420 + Math.sin(a) * 200)}" r="6" fill="#FFF3E0" stroke="${C.ol}" stroke-width="3"/>`; }
  s += `<path d="M1180 300 q40 -40 90 -50" stroke="#FFFFFF" stroke-width="14" fill="none" stroke-linecap="round" opacity="0.5"/>`;
  { const sw = 6 * Math.sin(t * 1.1); s += `<g transform="rotate(${n1(sw)} 1080 -40)"><path d="M1080 -40 L1080 120 M1000 120 L1160 120 M1000 120 L1000 170 M1160 120 L1160 160 M1080 120 L1080 200" stroke="#8B6A4A" stroke-width="4"/><circle cx="1000" cy="190" r="20" fill="#FF8FA3" stroke="${C.ol}" stroke-width="4"/><circle cx="1160" cy="178" r="16" fill="#62D16A" stroke="${C.ol}" stroke-width="4"/><g transform="translate(1080,222)"><ellipse rx="34" ry="8" fill="none" stroke="#FFB347" stroke-width="6"/><circle r="20" fill="#FFD84A" stroke="${C.ol}" stroke-width="4"/></g></g>`; }
  s += `<rect x="-200" y="${FLOOR}" width="2400" height="600" fill="#C9A06A"/><rect x="-200" y="${FLOOR}" width="2400" height="16" fill="#B08654"/>`;
  s += `<path d="M1010 ${FLOOR} L1040 650 Q1050 630 1080 630 L1760 630 L1780 ${FLOOR}Z" fill="#7FA7D9" stroke="${C.ol}" stroke-width="6" stroke-linejoin="round"/><path d="M1040 650 Q1050 630 1080 630 L1760 630 L1764 652 L1040 652Z" fill="#9CC0EE"/>`;
  [[1250, 700, '#FF4D6D'], [1310, 700, '#FFD23F'], [1370, 700, '#62D16A'], [1430, 700, '#5CD3FF']].forEach(([x, y, c], i) => { const on = Math.sin(t * 1.6 + i * 1.7) > 0.7; s += `<circle cx="${x}" cy="${y}" r="18" fill="${c}" stroke="${C.ol}" stroke-width="5"/>${on ? `<circle cx="${x - 5}" cy="${y - 5}" r="6" fill="#fff" opacity="0.8"/>` : ''}`; });
  s += `<rect x="1490" y="666" width="180" height="70" rx="14" fill="#24264F" stroke="${C.ol}" stroke-width="5"/><circle cx="1580" cy="701" r="20" fill="#62D16A"/><path d="M1500 720 Q1580 ${n1(690 + Math.sin(t * 3) * 10)} 1660 720" stroke="#FFDB78" stroke-width="4" fill="none"/>`;
  s += `<path d="M1180 640 L1180 590" stroke="${C.ol}" stroke-width="8" stroke-linecap="round"/><circle cx="1180" cy="582" r="14" fill="#FF4D6D" stroke="${C.ol}" stroke-width="5"/>`;
  s += `<path d="M1640 632 L1640 520" stroke="#8B6A4A" stroke-width="6"/><g transform="translate(1640,522) skewY(${n1(3 * Math.sin(t * 2))})"><rect x="0" y="0" width="80" height="54" fill="#E8432F" stroke="${C.ol}" stroke-width="4"/><circle cx="40" cy="27" r="13" fill="#7FD4FF" stroke="${C.ol}" stroke-width="3"/><ellipse cx="40" cy="27" rx="22" ry="5" fill="none" stroke="#FFD84A" stroke-width="3"/></g>`;
  s += `<g transform="translate(1720,630)"><path d="M-26 0 L26 0 L20 34 L-20 34Z" fill="#3A86FF" stroke="${C.ol}" stroke-width="5" transform="translate(0,-34)"/><path d="M0 -36 q-30 -30 -14 -70 M0 -36 q6 -40 26 -60 M0 -36 q-6 -34 4 -80" stroke="#2F8A3E" stroke-width="8" fill="none" stroke-linecap="round"/><circle cx="4" cy="-118" r="9" fill="#FF8FC7" stroke="${C.ol}" stroke-width="3"/></g>`;
  s += `<rect x="1090" y="606" width="80" height="34" rx="8" fill="#5C83C2" stroke="${C.ol}" stroke-width="5"/><g transform="translate(1130,592)">${apple(0, 0.3)}</g>`;
  const coil = 20 - 8 * spring;
  s += `<path d="M790 ${FLOOR} l0 -16 ${[...Array(6)].map((_, i) => `l${i % 2 ? -26 : 26} ${n1(-coil * 0.5)}`).join(' ')}" stroke="#9AA3B5" stroke-width="10" fill="none" stroke-linejoin="round"/>`;
  s += `<rect x="640" y="${n1(440 + 8 * spring)}" width="70" height="230" rx="30" fill="${C.fin}" stroke="${C.ol}" stroke-width="6"/>`;
  s += `<rect x="690" y="${n1(664 + 8 * spring)}" width="210" height="44" rx="20" fill="${C.fin}" stroke="${C.ol}" stroke-width="6"/>`;
  return s;
}
function seatedPose(over = {}) { return basePose(Object.assign({ hip: SEAT_HIP.slice(), lean: 6, nf: [915, FLOOR, 0], ff: [872, FLOOR, 0], na: [30, 80], fa: [20, 60], tilt: 0, surf: FLOOR, look: [0.6, -0.1] }, over)); }
function scene1and2(t) {
  if (t < 8.0) {
    const u = seg(t, 5.0, 8.0), x = lerp(-150, 1050, io(u)), y = lerp(900, 420, io(u)) - 60 * Math.sin(u * Math.PI), k = lerp(0.45, 1.9, inE(u));
    let s = spaceImg(t, (t - 5) * 40);
    for (let i = 1; i < 7; i++) s += `<path d="M${n1(x - 100 * k - i * 40)} ${n1(y + 60 * k + i * 22)} l-90 40" stroke="#FFDB78" stroke-width="${8 - i}" stroke-linecap="round" opacity="${n1(0.6 - i * 0.08)}"/>`;
    return s + shipE(x, y, k, 52, { flame: 1, t, face: true });
  }
  if (t >= 20.9) return null;
  const spring = T([[8, 0], [11.9, 0], [12.0, 0.6, 'out'], [12.4, 0]])(t);
  const P = seatedPose({ antSVGHelmet: '', hip: [SEAT_HIP[0], SEAT_HIP[1] + 6 * spring] });
  const sh = shoulders(P), H0 = L.helmetCenter(P), rot0 = P.lean;
  const mouthW = rp(H0, rot0, HEAD.mouth);
  const rest = [sh.n[0] + 70, sh.n[1] + 40];
  const up = T([[8, 0], [10.6, 0], [11.75, 1, 'io'], [12.1, 1], [12.7, 0, 'io']])(t);
  const appleK = 0.3, applePos = [lerp(rest[0], mouthW[0] + 36, up), lerp(rest[1], mouthW[1] - 4, up)];
  P.na = armIK(sh.n, [applePos[0] + 14, applePos[1] + 32]);
  P.fa = armIK(sh.f, [sh.f[0] + 60, sh.f[1] + 70]);
  const bites = t >= 11.95 ? 1 : 0;
  P.hold = holdAt(applePos, bites, appleK, 'L');
  P.look = t < 9.6 ? [0.8, -0.35] : lookAt(rp(H0, rot0, [30, 0]), applePos);
  P.tilt = T([[8, -4], [9.6, -4], [10.2, 6], [11.6, 4], [12.7, 0], [14.6, 4]])(t);
  P.mouth = 'happy'; P.mo = 1;
  if (t >= 11.5 && t < 11.95) { P.mouth = 'ah'; P.mo = 1; }
  if (t >= 11.95 && t < 13.4) { const c = Math.sin((t - 11.95) / 1.45 * 2 * Math.PI * 2 - Math.PI / 2); P.cheek = 1.5 + 0.14 * c; P.cheekDy = 1.5 * c; P.mouth = 'chew'; P.mo = 0.5 + 0.5 * c; }
  if (t >= 13.4 && t < 14.6) { P.mouth = 'happy'; P.lid = T([[13.45, 0], [13.6, 1, 'in'], [13.85, 1], [14.0, 0]])(t); }
  if (t >= 13.95 && t < 14.6) P.look = [0.95, 0.3];
  if (t > 9.5 && t < 11.4) { const ph = (t - 9.5) * 6; P.mouth = Math.sin(ph) > 0.3 ? 'ah' : 'happy'; P.mo = 0.6; }
  let antWorld = '';
  if (t >= 14.6) {
    const A = L.astronaut(0, false, Object.assign({}, P, { antSVGHelmet: '', hold: null }));
    const wr = A.hands.near, el = [sh.n[0] + dirA(P.na[0])[0] * UA, sh.n[1] + dirA(P.na[0])[1] * UA];
    const biteEdge = [applePos[0] - 27, applePos[1] - 2], appleTop = [applePos[0] - 6, applePos[1] - 40];
    const path = [appleTop, [applePos[0] - 36, applePos[1] + 8], wr, el, sh.n, rp(H0, rot0, HEAD.chin), rp(H0, rot0, [70, 70]), rp(H0, rot0, HEAD.nose)];
    let antPos = null;
    if (t < 17.9) {
      const ant1 = seg(t, 15.2, 15.7), body = seg(t, 15.7, 16.1), climb = seg(t, 16.6, 17.6);
      if (ant1 > 0.05) {
        if (body < 0.05) {
          antWorld = `<g transform="translate(${pt(biteEdge)})">${[0, 1].map(i => `<path d="M0 0 q${-4 - 3 * i} ${n1(-10 * ant1)} ${n1(-10 - 4 * i + 4 * Math.sin(t * 14 + i))} ${n1(-20 * ant1)}" stroke="${C.antDark}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`).join('')}</g>`;
        } else {
          const p0 = [lerp(biteEdge[0], biteEdge[0] - 4, body), lerp(biteEdge[1] + 10, biteEdge[1], body)];
          antPos = climb > 0 ? [lerp(p0[0], appleTop[0], climb), lerp(p0[1], appleTop[1], climb)] : p0;
          antWorld = `<g transform="translate(${pt(antPos)}) scale(-1,1) rotate(${n1(-20 * climb)}) scale(${n1(0.5 + 0.6 * body)})">${L.ant(0, 1.15, { al: t > 16.1 && t < 16.6 ? 0.8 : 0.2, wob: Math.sin(t * 12) * 10, step: climb > 0 && climb < 1 ? t * 30 : 0, smile: true })}</g>`;
        }
      }
    } else if (t < 20.5) {
      let len = 0; const segs = [];
      for (let i = 1; i < path.length; i++) { const d = Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]); segs.push(d); len += d; }
      let u = clamp((t - 17.9) / 2.6) * len, i = 0; while (i < segs.length - 1 && u > segs[i]) { u -= segs[i]; i++; }
      const a = path[i], b = path[i + 1], kk = clamp(u / segs[i]);
      antPos = [lerp(a[0], b[0], kk), lerp(a[1], b[1], kk)]; const dir = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
      const flip = Math.abs(dir) > 90;
      antWorld = `<g transform="translate(${pt(antPos)}) rotate(${n1(flip ? dir + 180 : dir)}) scale(${flip ? -1 : 1},1)">${L.ant(0, 1.15, { step: t * 36, wob: Math.sin(t * 10) * 6, al: 0.3, smile: true })}</g>`;
    } else P.antSVGHelmet = antNose({ wob: Math.sin(t * 24) * 14 });
    if (antPos) P.look = lookAt(rp(H0, rot0, [30, 0]), antPos);
    else if (t >= 15.0) P.look = lookAt(rp(H0, rot0, [30, 0]), biteEdge);
  }
  const tight = t >= 14.6;
  let s = tight ? cam(880, 480, 2.35) : cam(960, 500, 1.75);
  s += cockpit(t, (t - 5) * 200, spring) + L.astronaut(0, false, P).svg + antWorld + '</g>';
  return s;
}
function sneezeCloseUp(t) {
  const P = seatedPose({ look: [0.5, 0.6] });
  const inh = [25.12, 25.9, 26.79], hang = [27.25, 27.56], ach = 27.56;
  P.tilt = T([[20.9, 2], [25.0, 2], [25.4, -8], [26.2, -14], [27.1, -22], [27.55, -23], [27.64, 20, 'out'], [27.95, 10], [28.6, 2]])(t);
  P.squash = T([[20.9, 1], [25.1, 1.04], [25.9, 1.08], [26.8, 1.12], [27.55, 1.13], [27.64, 0.86, 'out'], [28.0, 0.97], [28.5, 1]])(t);
  P.lean = T([[20.9, 6], [27.55, -8], [27.64, 16, 'out'], [28.4, 6]])(t);
  P.shUp = T([[20.9, 0], [25.0, -3], [27.55, -12], [27.64, 5, 'out'], [28.4, 0]])(t);
  if (t > hang[0] && t < hang[1]) P.tilt += 0.6 * Math.sin(t * 90);
  P.look = [0.6, 0.85]; P.look2 = [-0.6, 0.85];
  if (t > 21.4 && t < 23.6) { P.noseS = 1.12 + 0.08 * Math.sin(t * 28); P.noseRot = 8 * Math.sin(t * 17); }
  P.brows = t < 23.6 ? [3, 0.5, 3, 0.5] : [-3, -0.4, -3, -0.4];
  P.lid = t >= 23.0 && t < 23.6 ? (t - 23.0) / 0.6 * 0.7 : 0;
  P.squeeze = t >= 23.6 && t < 28.3 ? 1 : 0;
  P.mouth = 'hmm'; P.mo = 1;
  inh.forEach((ti, i) => { if (t >= ti && t < (i < 2 ? inh[i + 1] - 0.1 : hang[0])) { P.mouth = 'ah'; P.mo = 0.35 + 0.32 * i; } });
  if (t >= hang[0] && t < ach) { P.mouth = 'ah'; P.mo = 1; }
  if (t >= ach && t < ach + 0.6) { P.mouth = 'achoo'; P.mo = 1; }
  if (t >= 28.3) { P.mouth = 'happy'; P.lid = T([[28.3, 1], [28.6, 0]])(t); }
  if (t < 26.95) P.antSVGHelmet = antNose({ wob: Math.sin(t * 22) * 16, al: 0.2 });
  else if (t < 28.4) { const u = seg(t, 26.95, 27.2); const lag = t > ach ? 40 * Math.sin((t - ach) * 18) * Math.exp(-(t - ach) * 3) : 0; P.antSVGHelmet = `<g transform="translate(${n1(lerp(40, 100, u))},${n1(lerp(12, -20, u))}) rotate(${n1(lerp(-24, 70, u))})">${L.ant(0, 0.95, { cr: 1, lag, al: 1 })}</g>`; }
  else { const u = seg(t, 28.4, 28.95); P.antSVGHelmet = `<g transform="translate(${n1(lerp(100, 20, u))},${n1(lerp(-20, -104, u))}) rotate(${n1(lerp(70, -4, u))})">${L.ant(0, lerp(0.95, 1.35, u), { step: u < 1 ? t * 30 : 0, smile: true })}</g>`; }
  P.na = [30, 80]; P.hold = (wr, ang) => `<g transform="translate(${n1(wr[0] + 10)},${n1(wr[1] + 2)})">${apple(1, 0.3, 'L')}</g>`;
  const A = L.astronaut(0, false, P), hc = A.helm, spring = T([[27.5, 0], [27.64, 1, 'out'], [28.2, 0]])(t);
  let s = cam(hc[0] + 30, hc[1] + 20, 2.9) + cockpit(t, (t - 5) * 200, spring) + A.svg;
  if (t >= ach && t < ach + 0.9) {
    const u = seg(t, ach, ach + 0.9), m = rp(hc, P.lean + P.tilt, HEAD.mouth);
    for (let i = 0; i < 9; i++) { const a = (-25 + i * 7) * Math.PI / 180, d = 30 + 140 * outE(u) * (0.7 + (i % 3) * 0.15); s += `<circle cx="${n1(m[0] + Math.cos(a) * d)}" cy="${n1(m[1] + Math.sin(a) * d)}" r="${n1(5 * (1 - u) + 1)}" fill="#BDEBFF" stroke="${C.ol}" stroke-width="1.5" opacity="${n1(1 - u)}"/>`; }
  }
  return s + '</g>';
}

/* ---------- SCENE 3 ---------- */
const IMP = 33.9, IMPX = 1250;
function scene3(t) {
  if (t < 30.8) {
    const u = seg(t, 29.0, 30.8), x = lerp(760, 1180, u), y = lerp(430, 980, inE(u)), rot = 52 + 1000 * io(seg(t, 29.25, 30.8)) + (t < 29.3 ? 8 * Math.sin(t * 60) : 0);
    let s = spaceImg(t, 300 + (t - 29) * 60);
    if (t < 29.6) { const q = seg(t, 29.0, 29.6); s += `<circle cx="${n1(x + 30)}" cy="${n1(y - 50)}" r="${n1(30 + 70 * q)}" fill="#E9F6FF" opacity="${n1(0.8 * (1 - q))}"/>`; }
    for (let i = 0; i < 3; i++) { const a = (rot + i * 120) * Math.PI / 180; s += `<path d="M${n1(x + Math.cos(a) * 150)} ${n1(y + Math.sin(a) * 150)} a150 150 0 0 1 ${n1(-Math.sin(a) * 60)} ${n1(Math.cos(a) * 60)}" stroke="#FFDB78" stroke-width="6" fill="none" stroke-linecap="round" opacity="0.7"/>`; }
    return s + shipE(x, y, 0.9, rot, { flame: 0.4, t });
  }
  if (t < 31.6) {
    const u = seg(t, 30.8, 31.6); let s = `<defs><linearGradient id="cp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7EC8F2"/><stop offset="1" stop-color="#CFEFFF"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#cp)"/>`;
    const r = rng(4); for (let i = 0; i < 9; i++) { const x = r() * W, y0 = r() * H * 1.6 + 300, y = y0 - u * 1800, k = 0.8 + r() * 1.2; s += `<g transform="translate(${n1(x)},${n1(y)}) scale(${n1(k)})"><path d="M-110 30 Q-120 -10 -80 -14 Q-70 -60 -20 -50 Q10 -86 56 -56 Q104 -60 104 -14 Q140 -8 128 30 Z" fill="#fff" opacity="0.92"/></g>`; }
    return s + shipE(960, 540 + 40 * Math.sin(u * 6), 0.9, 1052 + 400 * u, {});
  }
  if (t < 33.0) {
    const u = seg(t, 31.6, 33.0), z = lerp(1.0, 1.9, inE(u)), k = lerp(0.9, 0.35, u);
    let s = `<g transform="translate(960,540) scale(${n1(z)}) translate(-1120,-630)"><image href="${IMG.swampTop}" x="0" y="0" width="2240" height="1260"/></g>`;
    s += `<ellipse cx="960" cy="560" rx="${n1(60 + 80 * u)}" ry="${n1(40 + 50 * u)}" fill="#0B3B2A" opacity="${n1(0.15 + 0.35 * u)}"/>`;
    return s + shipE(960, 540, k, 1452 + 500 * u, {});
  }
  let s = cam(870, 500, 1.15) + L.background(0, false);
  let shipSVG = '';
  if (t < IMP) { const u = seg(t, 33.0, IMP), y = lerp(-200, L.WL - 40, inE(u)); shipSVG = shipE(IMPX, y, 0.85, 1952 + 400 * u, {}); }
  else {
    const d = io(seg(t, 34.6, 40.0)), bob = 6 * Math.sin((t - IMP) * 3) * Math.exp(-(t - IMP) * 0.4) + 3 * Math.sin(t * 1.4);
    const x = lerp(IMPX, 1430, d), y = lerp(L.WL - 70, 652, d) + bob, k = lerp(0.85, 0.36, d), rot = lerp(-12, 9, d) + 4 * Math.sin(t * 1.1);
    shipSVG = shipE(x, y, k, rot, { hatch: io(seg(t, IMP + 0.05, IMP + 0.25)), water: 62 });
    if (t < IMP + 0.6) { const q = seg(t, IMP + 0.05, IMP + 0.4); s += `<g transform="translate(${IMPX},${n1(L.WL - 160 - 140 * outE(q))})"><path d="M0 60 ${[...Array(6)].map((_, i) => `l${i % 2 ? -18 : 18} ${n1(-10 - 10 * q)}`).join(' ')}" stroke="#9AA3B5" stroke-width="8" fill="none"/><rect x="-50" y="${n1(-60 - 60 * q)}" width="100" height="26" rx="12" fill="${C.fin}" stroke="${C.ol}" stroke-width="5" opacity="${n1(1 - seg(t, IMP + 0.4, IMP + 0.6))}"/></g>`; }
  }
  s += shipSVG + L.gator(0, null, false, { gs: L.gatorState(0), look: [0, 0], reveal: 0, leaf: true, leafKey: 0 });
  s += splashSprite(t, IMP, IMPX, L.WL + 6, 1.9) + rings(t, IMP, IMPX, L.WL, 0.9) + droplets(t, IMP + 0.05, IMPX, L.WL - 10, 1);
  s += L.island();
  let P;
  if (t >= IMP + 0.15) {
    const fly = seg(t, IMP + 0.15, 35.4);
    if (fly < 1) {
      const x = lerp(IMPX, 590, fly), y = lerp(560, 600, fly) - 330 * Math.sin(fly * Math.PI);
      P = basePose({ hip: [x, y], rot: -360 * io(fly), nf: [x + 30, y + 70, 30], ff: [x - 12, y + 66, 20], na: [150, -10], fa: [170, -10], mouth: 'O', mo: 1, eyeScale: 1.3, noShadow: true, antSVGHelmet: antHelmet({ cr: 1, lag: 30 * Math.sin(t * 20) }) });
    } else {
      const crouch = T([[35.4, 1], [35.75, 1], [36.3, 0, 'io']])(t);
      const lean = T([[35.4, 8], [36.3, 0], [42.4, 0], [43.0, 12, 'io'], [43.6, 12], [44.3, 2, 'io']])(t);
      P = basePose({ hip: [590 + lean * 1.2, 556 + 62 * crouch], lean, nf: [618, 716, 0], ff: [560, 716, 0],
        squash: T([[35.4, 0.86], [35.6, 0.9], [36.3, 1.02], [36.5, 1]])(t), na: [lerp(-6, 60, crouch), 20], fa: [lerp(4, 70, crouch), 16],
        look: t < 37.8 ? [Math.sin(t * 6) * 0.6, Math.cos(t * 6) * 0.4] : t < 40.7 ? [Math.sin(t * 1.5) * 0.8, 0] : t < 41.9 ? [1, -0.15] : [0.55, 0.9],
        tilt: t < 37.6 ? 6 * Math.sin(t * 5) : t < 41.9 ? 0 : 8, mouth: t < 37.8 ? 'hmm' : t < 40.7 ? 'happy' : 'O', mo: 0.5, brows: t > 40.7 ? [6, 0.6, 6, 0.6] : [1, 0, 1, 0] });
      if (t < 37.6) P._dizzy = true;
    }
  }
  if (P) {
    const A = L.astronaut(0, false, P);
    if (t >= 35.4 && t < 35.9) { const q = seg(t, 35.4, 35.9); s += `<ellipse cx="590" cy="718" rx="${n1(60 + 60 * q)}" ry="${n1(10 + 6 * q)}" fill="#C9E7A8" opacity="${n1(0.7 * (1 - q))}"/>`; }
    s += A.svg;
    if (P._dizzy) for (let i = 0; i < 3; i++) { const a = t * 4 + i * 2.09; s += `<path d="M${n1(A.helm[0] + Math.cos(a) * 90)} ${n1(A.helm[1] - 110 + Math.sin(a) * 18)} l6 -12 l6 12 l-12 -8 l12 0z" fill="#FFD23F" stroke="${C.ol}" stroke-width="2"/>`; }
  }
  return s + '</g>';
}

/* ---------- SCENE 4 ---------- */
function scene4(t) {
  if (t >= 51.6 && t < 53.6) {
    let s = cam(980, 730, 2.3) + L.background(0, true) + L.gator(0, null, false, { gs: L.gatorState(0), look: [0, 0], reveal: 0, leaf: true, leafKey: 0 }) + rings(t, 52.5, 1080, L.WL, 0.35) + L.island();
    return s + '</g>';
  }
  const key = logKey(t);
  L.setOpts({});
  if (t >= ELEVEN_AT && t < ELEVEN_AT + 3.1) {
    const u = t - ELEVEN_AT; let m = ['O', 0.35];
    if (u >= 0.16 && u < 0.71) m = ['O', 0.5 + 0.5 * Math.sin((u - 0.16) / 0.55 * Math.PI)];
    for (const g of [0.78, 1.3, 1.66]) if (u >= g && u < g + 0.1) m = ['O', 0.8];
    if (u >= 2.07 && u < 2.46) m = ['ah', 1]; else if (u >= 2.46 && u < 2.6) m = ['ee', 0.8]; else if (u >= 2.6 && u < 2.8) m = ['ah', 1]; else if (u >= 2.8 && u < 3.05) m = ['oo', 1];
    L.setOpts({ mouth: m });
  }
  let s = cam(860, 525, 1.38) + L.background(0, true);
  if (t < 54.6) {
    const P = basePose({});
    const sh = shoulders(P), hc = L.helmetCenter(P);
    const scr = seg(t, 45.3, 45.7) * (1 - seg(t, 46.7, 47.1));
    if (scr > 0) { const st = (t - 45.7) / 0.5, stroke = st > 0 && st < 2 ? Math.sin(st * Math.PI) : 0; const tg = rp(hc, 0, [-100, -30 - 26 * stroke]); const rest = [sh.n[0] + 10, sh.n[1] + 90]; P.na = armIK(sh.n, [lerp(rest[0], tg[0], scr), lerp(rest[1], tg[1], scr)]); }
    P.look = t < 47.6 ? [-0.2, -0.6] : t < 48.8 ? [1, -0.15] : t < 50.4 ? [0.6, 0.85] : [0.55, 0.9];
    P.tilt = t < 47.6 ? -6 : t < 50.4 ? 4 : 10;
    P.brows = t < 50 ? [-2, -0.3, 9, 0.3] : [1, 0.2, 1, 0.2];
    P.shUp = t > 48.6 && t < 49.4 ? -8 * Math.sin(seg(t, 48.6, 49.4) * Math.PI) : 0;
    P.mouth = t < 50 ? 'hmm' : 'neutral'; P.mo = 1;
    P.lean = T([[50, 0], [51.3, 6], [53.8, 6], [54.6, 0]])(t);
    P.antSVGHelmet = antHelmet({ wob: Math.sin(t * 3) * 8, smile: true });
    s += L.ripples(0, false) + L.gator(0, null, false, { gs: L.gatorState(0), look: [0, 0], reveal: 0, leaf: true, leafKey: 0 }) + L.ripples(0, true) + L.island() + L.astronaut(0, false, P).svg;
  } else {
    const astro = L.astronaut(key, false);
    s += L.ripples(key, false) + L.gator(key, astro.state, false) + L.ripples(key, true) + L.island() + astro.svg;
  }
  L.setOpts({});
  return s + '</g>';
}

/* ---------- SCENES 5–6 ---------- */
const VT = (() => { const v = T([[78.4, 0], [81.4, 260], [84.6, 950], [92.8, 950], [95.0, 0, 'out']]); const tab = []; let x = 0; for (let t = 70; t <= 114; t += 1 / 120) { tab.push(x); x += v(t) / 120; } return { v, at: t => tab[Math.max(0, Math.min(tab.length - 1, Math.round((t - 70) * 120)))] }; })();
const RIDE_GS = { sink: 0, lift: -5, lidN: 0, lidF: 0, openN: 1, openF: 1, lowerLid: 0.15, grin: 0.7 };
function ridePose(t, dx, dy, gs, lean = 14) {
  const P = basePose({ hip: [880 + dx, 708 + dy], lean, nf: [925 + dx, 772 + dy, 40], ff: [900 + dx, 770 + dy, 30], hideFarLeg: true, noShadow: true, look: [1, -0.1], mouth: 'happy', mo: 1, eyeScale: 1.08 });
  const sh = shoulders(P), swap = t > 73.4 && t < 74.0, nb = t < 73.7 ? 930 : 958, fb = 894;
  P.na = armIK(sh.n, [nb + dx, L.contourY(nb, gs, null) - 2 + dy - (swap ? 26 * Math.sin(seg(t, 73.4, 74.0) * Math.PI) : 0)]);
  P.fa = armIK(sh.f, [fb + dx, L.contourY(fb, gs, null) - 2 + dy]);
  return P;
}
function scene5and6(t) {
  const sc = VT.at(t), v = VT.v(t);
  const dxRide = 60 * clamp(v / 950), bob = 4 * Math.sin(t * 2.1) + (v > 100 ? 3 * Math.sin(t * 9) : 0);
  const gs = Object.assign({}, RIDE_GS, { sink: bob * 0.5 + (t > 70.6 && t < 72.4 ? 6 * Math.sin(seg(t, 70.6, 72.4) * Math.PI) : 0) });
  const tailAmp = t < 77.2 ? 0 : (10 + 14 * clamp(v / 950)) * seg(t, 77.2, 78.0) * (t > 94.6 ? 1 - seg(t, 94.6, 95.6) : 1);
  const tail = { amp: tailAmp, ph: (t - 77.2) * (4 + v / 110) };
  const dx = dxRide, dy = bob * 0.5;
  const wake = () => { if (v < 20) return ''; const k = clamp(v / 950); let w = ''; for (let i = 0; i < 7; i++) { const ph = ((t * (1 + v / 300) + i / 7) % 1); const x0 = 1190 + dx - ph * 720, spread = 10 + ph * 150 * k; w += `<path d="M${n1(x0)} ${n1(L.WL + 4 - spread * 0.15)} l-60 ${n1(-spread * 0.12)} M${n1(x0)} ${n1(L.WL + 8 + spread * 0.32)} l-60 ${n1(spread * 0.22)}" stroke="#fff" stroke-width="${n1(5 * (1 - ph) + 1)}" stroke-linecap="round" opacity="${n1(1 - ph)}"/>`; } return w; };
  const tailSplash = () => { if (!tailAmp) return ''; const r = rng(Math.floor(t * 10)); let w = ''; for (let i = 0; i < 4; i++) w += `<circle cx="${n1(600 + dx + r() * 90)}" cy="${n1(L.WL - 6 - r() * 30)}" r="${n1(3 + r() * 5)}" fill="#E9FBF4" stroke="${C.ol}" stroke-width="2"/>`; return w; };
  const riderLean = T([[72.4, 14], [78.4, 14], [79.4, 2, 'io'], [80.6, 2], [81.8, 22, 'io'], [92.8, 22], [95.0, 12]])(t);
  const gatorLookRide = t < 71.6 ? [-0.8, -0.3] : [1, -0.1];
  if (t < 85.3) {
    let s = cam(930, 600, 1.3) + L.background(sc, false) + L.island(-sc) + wake();
    let P;
    if (t < 72.4) {
      const step = seg(t, 71.0, 71.6), sit = seg(t, 71.6, 72.4);
      if (sit <= 0) { const x = lerp(586, 820, io(step)), y = lerp(561, 600, step) - 70 * Math.sin(step * Math.PI); P = basePose({ hip: [x, y], nf: [x + 34, lerp(716, 720, step) + (step > 0 && step < 1 ? -40 * Math.sin(step * Math.PI) : 0), 0], ff: [lerp(560, 790, io(step)), step < 0.6 ? 716 : 722, 0], na: [40, 30], fa: [60, 10], look: [0.6, 0.7], noShadow: step > 0, mouth: 'happy' }); }
      else { const R = ridePose(t, dx, dy, gs, riderLean); const swing = Math.sin(sit * Math.PI);
        P = Object.assign(R, { hip: [lerp(820, R.hip[0], io(sit)), lerp(600, R.hip[1], io(sit))], nf: [R.nf[0] + 10 - 40 * swing, R.nf[1] - 90 * swing, 40 + 30 * swing], hideFarLeg: sit > 0.5 }); }
    } else P = ridePose(t, dx, dy, gs, riderLean);
    if (t > 81.8) P.eyeScale = 1.2;
    P.antSVGHelmet = antHelmet({ smile: true, lag: v > 100 ? -32 - 8 * Math.sin(t * 14) : 0, al: 0.4 });
    s += L.gator(0, null, false, { gs, look: gatorLookRide, dx, dy, tail, reveal: 1, after: tailSplash() }) + L.astronaut(0, false, P).svg;
    return s + '</g>';
  }
  if (t < 92.8) {
    const P = ridePose(t, dx, dy, gs, riderLean);
    const lagW = Math.sin((t - 0.08) * 46);
    P.cheek = 1.3; P.cheekDy = 4.5 * lagW; P.mouth = 'happy'; P.eyeScale = 1.15; P.look = [1, -0.2];
    P.antSVGHelmet = `<g transform="translate(20,-104) rotate(-4)">${L.ant(0, 1.35, { smile: true, lag: -42 - 10 * Math.sin(t * 16), al: 0.6, cr: 0.3 })}</g>`;
    const A = L.astronaut(0, false, P), hc = A.helm;
    let s = cam(hc[0] + 150, hc[1] + 80, 2.0) + L.background(sc, false) + wake() + L.gator(0, null, false, { gs, look: [1, -0.1], dx, dy, tail, reveal: 1 }) + A.svg;
    for (let i = 0; i < 6; i++) { const ph = (t * 2.2 + i / 6) % 1, y = hc[1] - 130 + i * 36; s += `<path d="M${n1(hc[0] + 200 - ph * 420)} ${n1(y)} l-60 0" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="${n1(0.9 * (1 - ph))}"/>`; }
    return s + '</g>';
  }
  const SX = 1380, SY = 648, SK = 1.2, hatchY = SY - 76 * SK, shipX = SX + (VT.at(95.0) - sc);
  const rock = t < 95 ? 0 : 3 * Math.sin((t - 95) * 2.2) * Math.exp(-(t - 95) * 0.3);
  const offBack = seg(t, 98.9, 99.6);
  const gs6 = Object.assign({}, gs, { sink: gs.sink + T([[98.4, 0], [98.9, 8, 'out'], [99.6, -2], [100.4, 0]])(t),
    lift: T([[95, -5], [101.4, -5], [102.1, -42], [103.5, -42], [104.4, -12]])(t), grin: T([[95, 0.6], [101.4, 0.3], [103.8, 0.3], [104.9, 1.0, 'out']])(t), lowerLid: T([[95, 0.15], [104.3, 0.15], [104.9, 0.32]])(t) });
  const jaw = T([[95, 0], [101.7, 0], [102.2, 1.0, 'out'], [102.95, 1.0], [103.12, 0, 'in'], [103.5, 0], [103.65, 0.25], [103.8, 0]])(t);
  const headRot = T([[95, 0], [101.4, 0], [102.1, -3.5], [103.4, -3.5], [104.3, 0]])(t);
  let s = cam(1070, 570, 1.22) + L.background(sc, false) + L.island(-sc) + wake();
  s += shipE(shipX, SY, SK, rock, { hatch: io(seg(t, 96.0, 96.6)), water: 62 });
  const pivot = [980 + dx, 770];
  const mouthPt = rp(pivot, headRot, [L.gx(1440) + dx - pivot[0], 752 + gs6.lift * 0.9 + 14 - pivot[1]]);
  let appleIn = '';
  if (t >= 102.8 && t < 103.12) { const u = seg(t, 102.8, 103.06), from = [mouthPt[0] + 30, mouthPt[1] - 90]; appleIn = `<g transform="translate(${n1(lerp(from[0], mouthPt[0], inE(u)))},${n1(lerp(from[1], mouthPt[1] - 6, inE(u)))})">${apple(0, 0.2 * (1 - 0.3 * u))}</g>`; }
  const cheekPuff = t > 103.12 && t < 104.0 ? `<ellipse cx="${n1(mouthPt[0] - 60)}" cy="${n1(mouthPt[1] - 4)}" rx="${n1(26 + 6 * Math.sin((t - 103.12) * 14))}" ry="18" fill="${C.gator}" stroke="${C.ol}" stroke-width="4"/>` : '';
  s += `<g transform="rotate(${n1(headRot)} ${pt(pivot)})">${L.gator(0, null, false, { gs: gs6, look: t < 101.2 ? [1, -0.3] : [0.75, -0.75], dx, dy: dy - 4 * offBack, jaw, reveal: 1 })}</g>` + appleIn + cheekPuff;
  if (t < 98.4) { const P = ridePose(t, dx, dy, gs6, riderLean); P.antSVGHelmet = antHelmet({ smile: true }); P.look = [1, -0.4]; s += L.astronaut(0, false, P).svg; }
  else if (t < 99.6) {
    const rim = [shipX - 50, hatchY + 6];
    const hip = [lerp(880 + dx, shipX - 10, io(seg(t, 98.9, 99.55))), lerp(650 + dy, hatchY + 60, seg(t, 98.9, 99.55)) - 70 * Math.sin(seg(t, 98.9, 99.55) * Math.PI)];
    const P = basePose({ hip, lean: 18, nf: [hip[0] + 20, Math.min(hip[1] + 150, 712 + dy), 10], ff: [lerp(860 + dx, hip[0] - 30, seg(t, 98.9, 99.4)), Math.min(lerp(712 + dy, hip[1] + 130, seg(t, 98.9, 99.4)), 712 + dy), -20], look: lookAt(hip, rim), mouth: 'happy', noShadow: true, antSVGHelmet: antHelmet({ smile: true }) });
    const sh = shoulders(P); P.na = armIK(sh.n, seg(t, 98.5, 98.8) > 0 ? rim : [sh.n[0] + 50, sh.n[1] + 40]); P.fa = armIK(sh.f, [rim[0] - 20, rim[1] + 4]);
    s += L.astronaut(0, false, P).svg + shipE(shipX, SY, SK, rock, { part: 'front', water: 62 });
  } else {
    const hip = [shipX, hatchY + 72];
    const P = basePose({ hip, noLegs: true, lean: T([[99.6, 0], [101.3, 0], [101.9, 24], [103.0, 24], [103.6, 6]])(t), look: t < 100 ? [0.8, 0.2] : t < 101.1 ? [0.2, 0.9] : [0.75, 0.6], mouth: 'happy', mo: 1, antSVGHelmet: antHelmet({ smile: true, al: t > 103.4 ? 1 : 0.3 }) });
    P.squash = T([[99.6, 0.9], [99.8, 1.04], [100, 1]])(t);
    const sh = shoulders(P);
    const reach = T([[99.6, 0], [100.0, 0], [100.5, 1], [100.9, 1], [101.3, 0]])(t), give = T([[101.2, 0], [101.9, 1], [102.75, 1], [103.2, 0.2]])(t);
    let tg = [sh.n[0] + 40, sh.n[1] + 70];
    tg = [lerp(tg[0], sh.n[0] + 30, reach), lerp(tg[1], hatchY + 60, reach)];
    tg = [lerp(tg[0], sh.n[0] + 88, give), lerp(tg[1], sh.n[1] + 30, give)];
    P.na = armIK(sh.n, tg); P.fa = [10, 30];
    if (t >= 100.9 && t < 102.8) P.hold = (wr, ang) => `<g transform="translate(${n1(wr[0] + dirA(ang)[0] * 18)},${n1(wr[1] + dirA(ang)[1] * 18 - 4)})">${apple(0, 0.2)}</g>`;
    if (t > 105.3) { const w = Math.sin((t - 105.3) * 8); P.na = [150 + 15 * w, -10]; }
    s += `<g transform="translate(${2 * hip[0]},0) scale(-1,1)">` + L.astronaut(0, false, P).svg + '</g>' + shipE(shipX, SY, SK, rock, { part: 'front', water: 62 });
    if (t >= 103.2 && t < 104.0) { const u = seg(t, 103.2, 104.0), r = rng(5); for (let i = 0; i < 8; i++) { const vx = (r() - 0.5) * 260, vy = -140 - r() * 180; s += `<rect x="${n1(mouthPt[0] + vx * u)}" y="${n1(mouthPt[1] + vy * u + 500 * u * u)}" width="11" height="9" rx="3" fill="${i % 2 ? '#FFF6DF' : '#F2231F'}" stroke="${C.ol}" stroke-width="2" opacity="${n1(1 - u)}"/>`; } }
  }
  return s + '</g>';
}

/* ---------- END CARD (v3: sticker-book "a" page on the supplied pastel clouds) ----------
   Everything pops in one after another with a damped spring, then idles (bob, sway, twinkle).
   Cue times (episode s) are shared with audio_episode.py: EC.*                                  */
const EC = { start: 106.8, a: 107.05, apple: 107.75, astro: 108.3, gator: 108.85, ant: 109.4, lab: 0.22 };
IMG.clouds = uri('assets/bg_pastel_clouds_supplied.jpg', 'image/jpeg');
/* supplied sticker art (already has its white sticker edge): drawn centred on the anchor */
const SUP = {}; for (const [k, w, h] of [['Apple', 330, 368], ['Alligator', 430, 238], ['Ant', 400, 294]]) SUP[k] = (sc, flip = false) => `<g transform="scale(${flip ? -sc : sc},${sc})"><image href="${uri('assets/sticker_' + k + '_supplied.svg', 'image/svg+xml')}" x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}"/></g>`;
/* smooth spring: 0 → overshoot ~1.12 → settles at 1 */
const spring = u => u <= 0 ? 0 : u >= 1.6 ? 1 : 1 - Math.exp(-5.2 * u) * Math.cos(9.5 * u);
const smooth = u => { u = clamp(u); return u * u * u * (u * (u * 6 - 15) + 10); };   // smootherstep
const STK = `<filter id="stk" x="-25%" y="-25%" width="150%" height="150%" color-interpolation-filters="sRGB">
  <feMorphology in="SourceAlpha" operator="dilate" radius="11" result="d"/>
  <feFlood flood-color="#FFFFFF"/><feComposite in2="d" operator="in" result="w"/>
  <feGaussianBlur in="d" stdDeviation="7" result="b"/><feOffset in="b" dy="9" result="o"/>
  <feFlood flood-color="#6B4A5E" flood-opacity="0.28"/><feComposite in2="o" operator="in" result="sh"/>
  <feMerge><feMergeNode in="sh"/><feMergeNode in="w"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="shd" x="-25%" y="-25%" width="150%" height="150%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="7"/><feOffset dy="9" result="o"/><feFlood flood-color="#6B4A5E" flood-opacity="0.28"/><feComposite in2="o" operator="in" result="sh"/><feMerge><feMergeNode in="sh"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
function star4(x, y, r, col, op = 1) {
  return `<path d="M${n1(x)} ${n1(y - r)} Q${n1(x + r * 0.18)} ${n1(y - r * 0.18)} ${n1(x + r)} ${n1(y)} Q${n1(x + r * 0.18)} ${n1(y + r * 0.18)} ${n1(x)} ${n1(y + r)} Q${n1(x - r * 0.18)} ${n1(y + r * 0.18)} ${n1(x - r)} ${n1(y)} Q${n1(x - r * 0.18)} ${n1(y - r * 0.18)} ${n1(x)} ${n1(y - r)}Z" fill="${col}" opacity="${n1(op)}"/>`;
}
function label(txt, x, y, t, t0) {
  const u = t - t0; if (u <= 0) return '';
  const k = spring(u * 1.15), op = smooth(u / 0.18), dy = 26 * (1 - smooth(u / 0.45));
  return `<g transform="translate(${x},${n1(y + dy)}) scale(${n1(k * 1000) / 1000})" opacity="${n1(op)}"><text x="0" y="0" font-family="Andika" font-weight="700" font-size="96" text-anchor="middle" fill="#3A2618" stroke="#FFFFFF" stroke-width="18" stroke-linejoin="round" paint-order="stroke">${txt}</text></g>`;
}
/* one sticker: pops at t0 around its anchor, then bobs gently; outline added by the shared filter */
function sticker(t, t0, x, y, inner, o = {}) {
  const u = t - t0; if (u <= 0) return '';
  const k = spring(u), op = smooth(u / 0.12), ph = o.ph || 0, idle = smooth((u - 0.6) / 0.8);
  const bob = Math.sin((t - t0) * 2.2 + ph) * 7 * idle, rot = (o.rot || 0) + Math.sin((t - t0) * 1.6 + ph) * 2.2 * idle + (1 - smooth(u / 0.5)) * (o.spin || -10);
  return `<g transform="translate(${x},${n1(y + bob)}) rotate(${n1(rot)}) scale(${n1(k * 1000) / 1000})" opacity="${n1(op)}"><g filter="url(#${o.own ? 'shd' : 'stk'})">${inner}</g></g>`;
}
function burst(t, t0, x, y, r0, n, col) {   // little dash rays that fly out on a pop
  const u = (t - t0) / 0.55; if (u <= 0 || u >= 1) return '';
  let s = ''; const e = 1 - Math.pow(1 - u, 3);
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + 0.4, r1 = r0 + 70 * e, r2 = r1 + 36 * (1 - u);
    s += `<path d="M${n1(x + Math.cos(a) * r1)} ${n1(y + Math.sin(a) * r1)} L${n1(x + Math.cos(a) * r2)} ${n1(y + Math.sin(a) * r2)}" stroke="${col}" stroke-width="${n1(11 * (1 - u) + 2)}" stroke-linecap="round" opacity="${n1(1 - u * u)}"/>`; }
  return s;
}
function endCard(t) {
  const fin = smooth(seg(t, EC.start, EC.start + 0.45));
  let s = '';
  if (fin < 1) s += scene5and6(Math.min(t, EC.start - 0.001));                    // soft cross-fade out of the cartoon
  const zoom = 1.06 - 0.06 * smooth(seg(t, EC.start, EC.start + 6.2)), sz = 1920 * zoom;
  s += `<defs>${STK}<radialGradient id="ecGlow"><stop offset="0" stop-color="#FFFDF6" stop-opacity="0.95"/><stop offset="0.6" stop-color="#FFFDF6" stop-opacity="0.55"/><stop offset="1" stop-color="#FFFDF6" stop-opacity="0"/></radialGradient></defs>`;
  s += `<g opacity="${n1(fin)}"><image href="${IMG.clouds}" x="${n1(960 - sz / 2)}" y="${n1(540 - sz / 2 + 60)}" width="${n1(sz)}" height="${n1(sz)}" preserveAspectRatio="none"/>`;
  s += `<ellipse cx="960" cy="540" rx="560" ry="470" fill="url(#ecGlow)"/>`;
  // twinkles (yellow like the reference + soft white)
  [[150, 120, 26, '#FFC93C', 0], [1010, 90, 22, '#FFC93C', 1.3], [880, 860, 22, '#FFC93C', 2.1], [1830, 430, 24, '#FFC93C', 0.7], [95, 560, 20, '#FFC93C', 2.8], [700, 160, 15, '#FFFFFF', 1.9], [1290, 130, 16, '#FFFFFF', 0.4], [1240, 990, 15, '#FFFFFF', 2.5], [600, 1000, 14, '#FFFFFF', 3.3], [1760, 1020, 18, '#FFC93C', 1.1]]
    .forEach(([x, y, r, c, ph], i) => { const ap = smooth(seg(t, EC.a + 0.15 + i * 0.07, EC.a + 0.55 + i * 0.07)); if (ap > 0) s += star4(x, y, r * ap * (0.8 + 0.25 * Math.sin(t * 3.1 + ph * 2)), c, ap * (0.75 + 0.25 * Math.sin(t * 2.3 + ph))); });
  // the big a — spring pop with a little squash, a gentle breathe afterwards
  const ua = t - EC.a;
  if (ua > 0) {
    const k = spring(ua * 0.9), br = 1 + 0.025 * Math.sin(ua * 2.4) * smooth((ua - 0.8) / 0.8), sq = 1 + 0.08 * Math.sin(ua * 9.5) * Math.exp(-4 * ua);
    s += burst(t, EC.a + 0.12, 960, 520, 290, 10, '#FF7A59');
    s += `<g transform="translate(960,528) scale(${n1(2.75 * k * br * sq * 1000) / 1000},${n1(2.75 * k * br / sq * 1000) / 1000})" opacity="${n1(smooth(ua / 0.12))}">`
      + `<g transform="translate(5,7)" opacity="0.9">${aGlyph(1).replace(/#FFD84A/g, '#F0A92B').replace(/#1E1A1C/g, '#E39A22')}</g>${aGlyph(1)}`
      + `<path d="M4 -52 L4 -14" stroke="#FFF4B8" stroke-width="7" fill="none" stroke-linecap="round" opacity="0.85"/></g>`;
  }
  // apple (top left) + label
  const blink = ph => ((t + ph) % 3.4) < 0.13 ? 1 : 0;
  s += burst(t, EC.apple + 0.05, 360, 290, 150, 8, '#FFC93C');
  s += sticker(t, EC.apple, 360, 290, SUP.Apple(0.82), { ph: 0.2, rot: -4, spin: -14, own: 1 });
  s += label('apple', 360, 515, t, EC.apple + EC.lab);
  // astronaut (top right), waving + label
  if (t > EC.astro) { const P = basePose({ hip: [0, 0], nf: [28, 160, 0], ff: [-30, 160, 0], na: [96 + 14 * Math.sin((t - EC.astro) * 5.5), -6], fa: [10, 20], look: [1, 0.25], mouth: 'happy', mo: 1, noShadow: true, antSVGHelmet: '', lid: blink(1.1) });
    s += burst(t, EC.astro + 0.05, 1570, 270, 170, 8, '#FFC93C');
    s += sticker(t, EC.astro, 1570, 300, `<g transform="scale(-0.84,0.84) translate(0,-8)">${L.astronaut(0, false, P).svg}</g>`, { ph: 1.4, rot: 8, spin: 14 }); }
  s += label('astronaut', 1570, 515, t, EC.astro + EC.lab);
  // alligator (bottom left — where the reference has the rocket) + label
  s += burst(t, EC.gator + 0.05, 380, 765, 220, 8, '#7ED957');
  s += sticker(t, EC.gator, 380, 765, SUP.Alligator(1.1), { ph: 2.6, rot: -3, spin: -12, own: 1 });
  s += label('alligator', 390, 1012, t, EC.gator + EC.lab);
  // ant (bottom right) + label
  s += burst(t, EC.ant + 0.05, 1570, 770, 170, 8, '#FF7A59');
  s += sticker(t, EC.ant, 1570, 770, SUP.Ant(0.92, true), { ph: 3.3, rot: 0, spin: 12, own: 1 });
  s += label('ant', 1570, 1012, t, EC.ant + EC.lab);
  return s + '</g>';
}

function episodeFrame(t) {
  L.resetUID();
  let body;
  if (t < 5.0) body = intro(t);
  else if (t < 20.9) body = scene1and2(t);
  else if (t < 29.0) body = sneezeCloseUp(t);
  else if (t < 45.0) body = scene3(t);
  else if (t < 70.6) body = scene4(t);
  else if (t < 106.8) body = scene5and6(t);
  else body = endCard(t);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs><clipPath id="clipBack"><rect x="-500" y="${L.WL - 60}" width="3000" height="2000"/></clipPath><clipPath id="clipFront"><rect x="-500" y="${L.WL}" width="3000" height="2000"/></clipPath></defs>` + body + '</svg>';
  return L.finalize(svg);
}
module.exports = { episodeFrame, END, FPS, W, H, NARR, ELEVEN_AT, WARP, logKey };

if (require.main === module) {
  const { Resvg } = require(process.env.RESVG_PATH || '@resvg/resvg-js');
  const args = process.argv.slice(2), out = args[0]; fs.mkdirSync(out, { recursive: true });
  const opt = n => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
  const fps = +(opt('--fps') || FPS);
  let times;
  if (opt('--only')) times = opt('--only').split(',').map(Number).map(x => [x, Math.round(x * fps)]);
  else { const a = +(opt('--from') || 0), b = +(opt('--to') || END); times = []; for (let i = Math.round(a * fps); i < Math.round(b * fps); i++) times.push([i / fps, i]); }
  let done = 0;
  for (const [t, i] of times) { const file = path.join(out, `e${String(i).padStart(5, '0')}.png`); if (fs.existsSync(file) && !opt('--only')) continue;
    fs.writeFileSync(file, new Resvg(episodeFrame(t), { fitTo: { mode: 'width', value: W } }).render().asPng()); done++; }
  console.log('rendered', done);
}
