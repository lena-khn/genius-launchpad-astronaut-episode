/* The Astronaut's Accidental Landing — full cartoon (intro + scenes 1–6 + end card), 1920x1080.
   episodeFrame(t) returns the SVG for episode time t (seconds). Deterministic.
   All timings follow the TEMP narration timing board (see EPISODE_TIMING in README / NARR below).
   Shared character models come from scene_log.js (lib).                                            */
const fs = require('fs'), path = require('path');
const S = require('./scene_log.js'), L = S.lib, C = L.C;
const { clamp, lerp, n1, pt, rp, dirA } = L;
const W = 1920, H = 1080, FPS = 30, END = 113.0;
const io = L.E.io, outE = L.E.out, inE = L.E.in, back = L.E.back;
const T = keys => L.track(keys);                       // keyframes in SECONDS
const seg = (t, a, b) => clamp((t - a) / (b - a));
const cam = (cx, cy, z) => `<g transform="translate(${W / 2} ${H / 2}) scale(${n1(z * 1000) / 1000}) translate(${n1(-cx)} ${n1(-cy)})">`;
const UA = 48, FA = 44;

/* ---------- narration placement (TEMP voice) ---------- */
const NARR = { n01: 5.6, n02: 9.5, n03: 14.8, n04: 18.0, n05: 21.3, n06: 25.0, n07: 29.4, n08: 32.0, n09: 35.0, n10: 41.0, n11: 45.3, n12: 50.0,
  n13: 54.8, n14: 57.0, n15: 58.25, n16: 61.4, n17: 63.4, n18: 71.0, n19: 77.0, n20: 81.8, n21: 85.5, n22: 95.0, n23: 98.0, n24: 103.3, n25: 104.3 };

/* ---------- small drawing kit ---------- */
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
function apple(bites = 0, k = 1) {
  let s = `<g transform="scale(${k})"><path d="M-6 -82 C-40 -112 -112 -96 -116 -20 C-120 52 -70 118 -22 112 C-8 110 4 104 14 110 C64 122 116 48 108 -26 C100 -96 36 -110 -6 -82Z" fill="#E33937" stroke="${C.ol}" stroke-width="8" stroke-linejoin="round"/>` +
    `<path d="M60 -70 C96 -50 104 2 92 40 C78 84 50 104 26 106 C70 70 82 4 60 -70Z" fill="#B82A2C" opacity="0.75"/>` +
    `<path d="M-74 -54 C-90 -36 -94 -10 -88 10" stroke="#FFB4A6" stroke-width="12" fill="none" stroke-linecap="round"/>`;
  if (bites >= 1) s += `<path d="M122 -46 Q90 -44 92 -16 Q70 -6 86 20 Q74 40 104 50 L140 50 L140 -46Z" fill="#FFF3D6" stroke="${C.ol}" stroke-width="7" stroke-linejoin="round"/>`;
  if (bites >= 2) s += `<path d="M-122 -10 Q-96 -2 -100 22 Q-80 34 -96 56 L-130 56Z" fill="#FFF3D6" stroke="${C.ol}" stroke-width="7" stroke-linejoin="round"/>`;
  s += `<path d="M-6 -82 C-8 -100 -4 -116 8 -130" stroke="#6B4226" stroke-width="10" fill="none" stroke-linecap="round"/>` +
    `<g transform="rotate(-8 8 -116)"><path d="M8 -116 C30 -150 74 -150 92 -128 C70 -104 30 -100 8 -116Z" fill="#61AC65" stroke="${C.ol}" stroke-width="6" stroke-linejoin="round"/></g></g>`;
  return s;
}
function aGlyph(s = 1) {
  const d = `M ${22 * s} ${-46 * s} A ${54 * s} ${58 * s} 0 1 0 ${22 * s} ${38 * s} M ${26 * s} ${-66 * s} L ${26 * s} ${56 * s}`;
  return `<g transform="translate(${-22 * s},0)"><path d="${d}" fill="none" stroke="#1E1A1C" stroke-width="${46 * s}" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="${d}" fill="none" stroke="#FFD84A" stroke-width="${30 * s}" stroke-linecap="round" stroke-linejoin="round"/></g>`;
}
function shipE(x, y, k, rot, o = {}) {   // compact cream pod, coral fins, round window, buoyant hull; optional open hatch / flame / face
  const hatch = o.hatch || 0, part = o.part || 'all';
  let s = `<g transform="translate(${n1(x)},${n1(y)}) rotate(${n1(rot)}) scale(${n1(k * 1000) / 1000})">`;
  if (part !== 'front') {
    if (o.flame) { const fl = o.flame * (0.85 + 0.15 * Math.sin((o.t || 0) * 40)); s += `<path d="M-44 84 Q0 ${n1(84 + 150 * fl)} 44 84Z" fill="#FFB347" stroke="${C.ol}" stroke-width="5"/><path d="M-24 84 Q0 ${n1(84 + 90 * fl)} 24 84Z" fill="#FFF3A0"/>`; }
    s += `<path d="M-70 40 L-112 92 L-60 80Z" fill="${C.fin}" stroke="${C.ol}" stroke-width="6" stroke-linejoin="round"/>` +
      `<path d="M70 40 L112 92 L60 80Z" fill="${C.fin}" stroke="${C.ol}" stroke-width="6" stroke-linejoin="round"/>`;
    s += `<path d="M0 -130 C70 -110 92 -10 78 70 Q0 104 -78 70 C-92 -10 -70 -110 0 -130Z" fill="${C.ship}" stroke="${C.ol}" stroke-width="6"/>` +
      `<path d="M40 -100 C76 -60 84 10 74 66 Q40 82 24 84 C52 30 54 -40 40 -100Z" fill="${C.ship2}"/>`;
    if (hatch > 0) s += `<ellipse cx="0" cy="-76" rx="56" ry="13" fill="#3B2242" stroke="${C.ol}" stroke-width="5"/>`;
    s += `<g transform="rotate(${n1(-115 * hatch)} -58 -76)"><path d="M0 -130 C-30 -122 -50 -100 -58 -76 L58 -76 C50 -100 30 -122 0 -130Z" fill="${C.fin}" stroke="${C.ol}" stroke-width="6" stroke-linejoin="round"/></g>`;
    s += `<circle cx="0" cy="-16" r="34" fill="${C.win}" stroke="${C.ol}" stroke-width="7"/>`;
    if (o.face) s += `<circle cx="2" cy="-14" r="17" fill="#FFFBF0" stroke="${C.ol}" stroke-width="3"/><circle cx="6" cy="-12" r="10" fill="${C.skin}"/><circle cx="3" cy="-14" r="1.8" fill="${C.ol}"/><circle cx="10" cy="-14" r="1.8" fill="${C.ol}"/><path d="M3 -8 q4 3 8 0" stroke="${C.ol}" stroke-width="1.6" fill="none"/>`;
    s += `<path d="M-18 -30 q10 -12 26 -10" stroke="${C.visorHi}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
    if (o.water) s += `<path d="M-96 ${o.water} L96 ${o.water} L88 ${o.water + 60} Q0 ${o.water + 80} -88 ${o.water + 60}Z" fill="${C.water}" opacity="0.88"/><path d="M-120 ${o.water} q60 -8 120 0 q60 8 120 0" stroke="${C.waterHi}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  }
  if (part === 'front') {   // the hull below the hatch rim, redrawn over a passenger
    s += `<defs><clipPath id="shipFrontClip"><rect x="-140" y="-76" width="280" height="260"/></clipPath></defs><g clip-path="url(#shipFrontClip)">` +
      `<path d="M0 -130 C70 -110 92 -10 78 70 Q0 104 -78 70 C-92 -10 -70 -110 0 -130Z" fill="${C.ship}" stroke="${C.ol}" stroke-width="6"/>` +
      `<path d="M40 -100 C76 -60 84 10 74 66 Q40 82 24 84 C52 30 54 -40 40 -100Z" fill="${C.ship2}"/>` +
      `<circle cx="0" cy="-16" r="34" fill="${C.win}" stroke="${C.ol}" stroke-width="7"/><path d="M-18 -30 q10 -12 26 -10" stroke="${C.visorHi}" stroke-width="7" fill="none" stroke-linecap="round"/></g>` +
      `<path d="M-56 -76 A56 13 0 0 0 56 -76" fill="none" stroke="${C.ol}" stroke-width="5"/>`;
    if (o.water) s += `<path d="M-96 ${o.water} L96 ${o.water} L88 ${o.water + 60} Q0 ${o.water + 80} -88 ${o.water + 60}Z" fill="${C.water}" opacity="0.88"/><path d="M-120 ${o.water} q60 -8 120 0 q60 8 120 0" stroke="${C.waterHi}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  }
  return s + '</g>';
}
function antHelmet(AO = {}, k = 1.35) { return `<g transform="translate(-14,-86) rotate(-8)">${L.ant(0, k, AO)}</g>`; }
function shoulders(P) {
  const top = -L.TH * P.squash;
  const n = rp(P.hip, P.lean, [14, top + 24 + P.shUp]); n[1] += P.shUp;
  const f = rp(P.hip, P.lean, [-22, top + 26 + P.shUp]); f[1] += P.shUp;
  return { n, f };
}
function armIK(sh, tg) {   // returns [shoulderAngle, elbowBend] (dirA convention), elbow kept low
  let dx = tg[0] - sh[0], dy = tg[1] - sh[1], d = Math.hypot(dx, dy); const max = UA + FA - 0.5;
  if (d > max) { dx *= max / d; dy *= max / d; d = max; }
  const a0 = Math.atan2(dx, dy) * 180 / Math.PI;
  const al = Math.acos(clamp((UA * UA + d * d - FA * FA) / (2 * UA * d), -1, 1)) * 180 / Math.PI;
  let best = null;
  for (const sg of [1, -1]) {
    const a = a0 + sg * al, el = [sh[0] + dirA(a)[0] * UA, sh[1] + dirA(a)[1] * UA];
    const b = Math.atan2(sh[0] + dx - el[0], sh[1] + dy - el[1]) * 180 / Math.PI;
    if (!best || el[1] > best.ey) best = { a, e: b - a, ey: el[1] };
  }
  return [best.a, best.e];
}
function basePose(over = {}) {
  const p = L.astroState(0);
  return Object.assign(p, { look: [0.3, 0], antSVGHelmet: antHelmet({}), surf: L.GROUND, mouth: 'smile', mo: 0.6 }, over);
}
const holdApple = (bites, k = 0.24) => (wr, ang) => { const p = [wr[0] + dirA(ang)[0] * 16, wr[1] + dirA(ang)[1] * 16 - 6]; return `<g transform="translate(${pt(p)})">${apple(bites, k)}</g>`; };
function stars(t, seed, n, drift, w = 2600, h = 1500, x0 = -300, y0 = -200) {
  const r = rng(seed); let s = '';
  for (let i = 0; i < n; i++) {
    const x = r() * w, y = r() * h + y0, sz = 1.5 + r() * 4, ph = r() * 6.28, sp = 0.2 + r() * 0.8;
    const xx = ((x - drift * sp) % w + w) % w + x0, tw = 0.55 + 0.45 * Math.sin(t * 1.3 + ph);
    if (sz > 4.6) s += `<path d="M${n1(xx)} ${n1(y - sz * 2)} L${n1(xx + sz * 0.5)} ${n1(y - sz * 0.5)} L${n1(xx + sz * 2)} ${n1(y)} L${n1(xx + sz * 0.5)} ${n1(y + sz * 0.5)} L${n1(xx)} ${n1(y + sz * 2)} L${n1(xx - sz * 0.5)} ${n1(y + sz * 0.5)} L${n1(xx - sz * 2)} ${n1(y)} L${n1(xx - sz * 0.5)} ${n1(y - sz * 0.5)}Z" fill="#FFDB78" opacity="${n1(tw)}"/>`;
    else s += `<circle cx="${n1(xx)}" cy="${n1(y)}" r="${n1(sz * 0.6)}" fill="#FFDB78" opacity="${n1(tw * 0.9)}"/>`;
  }
  return s;
}
function spaceBG(t, drift) {
  let s = `<defs><linearGradient id="spc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#24264F"/><stop offset="1" stop-color="#3A3F86"/></linearGradient></defs>`;
  s += `<rect x="-400" y="-400" width="2800" height="2000" fill="url(#spc)"/>`;
  s += stars(t, 7, 160, drift);
  const px = 1550 - drift * 0.05;
  s += `<g transform="translate(${n1(px)},250)"><ellipse rx="230" ry="40" fill="none" stroke="#FFB347" stroke-width="16" transform="rotate(-14)"/><circle r="120" fill="#FF8FA3" stroke="${C.ol}" stroke-width="6"/><path d="M-110 -30 Q0 -60 110 -30" stroke="#FFB3C4" stroke-width="18" fill="none"/><path d="M-118 20 Q0 -6 118 20" stroke="#E7738B" stroke-width="14" fill="none"/>` +
    `<path d="M-230 50 A230 40 0 0 0 230 -50" fill="none" stroke="#FFB347" stroke-width="16" transform="rotate(-14) scale(1,-1)" opacity="0"/></g>`;
  s += `<circle cx="${n1(260 - drift * 0.03)}" cy="820" r="70" fill="#9BE7FF" stroke="${C.ol}" stroke-width="6"/><circle cx="${n1(240 - drift * 0.03)}" cy="800" r="14" fill="#7FD0EC"/><circle cx="${n1(290 - drift * 0.03)}" cy="845" r="9" fill="#7FD0EC"/>`;
  return s;
}

/* ---------- INTRO: The Genius Launchpad logo ---------- */
const LOGO = (() => {
  const src = fs.readFileSync(path.join(__dirname, 'assets/Genius-Launchpad-Layered.svg'), 'utf8');
  const iD = src.indexOf('<defs>'), iDe = src.indexOf('</defs>') + 7, iY = src.indexOf('<g id="Yellow-Circle"'), iR = src.indexOf('<g id="Rocket">'), iT = src.indexOf('<g id="Text">'), iE = src.lastIndexOf('</svg>');
  return { defs: src.slice(iD, iDe), yellow: src.slice(iY, iR), rocket: src.slice(iR, iT), text: src.slice(iT, iE) };
})();
function intro(t) {
  let s = `<rect width="${W}" height="${H}" fill="#FFF8E7"/>`;
  const r = rng(3);
  for (let i = 0; i < 26; i++) { const x = r() * W, y = r() * H, c = ['#FFD84A', '#FF6FB5', '#5CD3FF', '#62D16A', '#FF9F1C'][i % 5], ph = r() * 6; s += `<circle cx="${n1(x)}" cy="${n1(y + Math.sin(t * 1.5 + ph) * 6)}" r="${n1(5 + r() * 7)}" fill="${c}" opacity="0.35"/>`; }
  const k = 1.05, ox = (W - 1355 * k) / 2, oy = (H - 539 * k) / 2 - 10;
  // yellow circle pops, text arcs in, rocket catches up, brakes and docks
  const yc = back(seg(t, 0.25, 0.8)), tx = outE(seg(t, 0.35, 1.35)), ra = seg(t, 1.15, 2.6);
  const out = io(seg(t, 4.35, 4.95));
  s += `<g transform="translate(${n1(ox)},${n1(oy - out * 40)}) scale(${n1(k * (1 - out * 0.15))})" opacity="${n1(1 - out)}">${LOGO.defs}`;
  if (yc > 0.03) s += `<g transform="translate(678,210) scale(${n1(yc)}) translate(-678,-210)">${t < 2.6 ? LOGO.yellow.replace(' mask="url(#clearance)"', '') : LOGO.yellow}</g>`;
  if (t > 0.35) { const dx = -1500 * (1 - tx), dy = 130 * (1 - tx) - 90 * Math.sin(Math.PI * tx); s += `<g transform="translate(${n1(dx)},${n1(dy)})">${LOGO.text}</g>`; }
  if (t > 1.15) {
    // path: from lower right, overshoot past dock by 26 px, settle (brake) at 2.6 s
    const u = ra < 1 ? back(ra) : 1;
    const dx = 1100 * (1 - u), dy = 700 * (1 - u), rot = 24 * (1 - Math.min(1, u));
    s += `<g transform="translate(${n1(dx)},${n1(dy)}) rotate(${n1(rot)} 690 240)">`;
    if (ra < 1) for (let i = 1; i <= 5; i++) { const q = 1 - i * 0.07; s += `<circle cx="${n1(600 + i * 40)}" cy="${n1(440 + i * 34)}" r="${n1(26 - i * 4)}" fill="#FFD84A" opacity="${n1(0.5 * q * (1 - ra))}"/>`; }
    s += LOGO.rocket + '</g>';
  }
  if (t > 2.6 && t < 3.4) { const u = seg(t, 2.6, 3.4); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr = 90 + 160 * outE(u); s += `<path d="M${n1(690 + Math.cos(a) * rr)} ${n1(170 + Math.sin(a) * rr)} l8 -8 l8 8 l-8 8z" fill="#FFD84A" stroke="${C.ol}" stroke-width="3" opacity="${n1(1 - u)}"/>`; } }
  s += '</g>';
  if (t > 4.35) s += `<rect width="${W}" height="${H}" fill="#24264F" opacity="${n1(out)}"/>`;
  return s;
}

/* ---------- COCKPIT (scenes 1–2) ---------- */
const SEAT_HIP = [800, 648], FLOOR = 760;
function cockpit(t, drift) {
  let s = `<defs><linearGradient id="ckw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF1D6"/><stop offset="1" stop-color="#F7DDB0"/></linearGradient><radialGradient id="portg" cx="0.4" cy="0.35" r="0.8"><stop offset="0" stop-color="#3A3F86"/><stop offset="1" stop-color="#24264F"/></radialGradient></defs>`;
  s += `<rect x="-200" y="-200" width="2400" height="1500" fill="url(#ckw)"/>`;
  for (let x = 120; x < 2000; x += 260) s += `<path d="M${x} -200 L${x} ${FLOOR}" stroke="#EBCB95" stroke-width="6"/>`;
  // porthole view (no clipping): gradient disc, stars streaming past, a small ringed planet
  s += `<circle cx="1330" cy="420" r="200" fill="url(#portg)"/>`;
  { const r = rng(21); for (let i = 0; i < 46; i++) { const ang = r() * Math.PI * 2, rad = Math.sqrt(r()) * 185, sp = 0.4 + r() * 0.9; let x = 1330 + Math.cos(ang) * rad - drift * sp * 0.6, y = 420 + Math.sin(ang) * rad;
      x = ((x - 1145) % 370 + 370) % 370 + 1145; const d = Math.hypot(x - 1330, y - 420); if (d > 190) continue;
      const len = 6 + sp * 22; s += `<path d="M${n1(x)} ${n1(y)} l${n1(len)} 0" stroke="#FFDB78" stroke-width="${n1(2 + sp * 2)}" stroke-linecap="round" opacity="${n1(0.5 + 0.5 * sp / 1.3)}"/>`; } }
  { const px = 1250 + 40 * Math.sin(t * 0.3); s += `<g transform="translate(${n1(px)},380)"><ellipse rx="80" ry="15" fill="none" stroke="#FFB347" stroke-width="9" transform="rotate(-14)"/><circle r="44" fill="#FF8FA3" stroke="${C.ol}" stroke-width="4"/><path d="M-40 -10 Q0 -22 40 -10" stroke="#FFB3C4" stroke-width="8" fill="none"/></g>`; }
  s += `<circle cx="1330" cy="420" r="200" fill="none" stroke="${C.fin}" stroke-width="34"/><circle cx="1330" cy="420" r="218" fill="none" stroke="${C.ol}" stroke-width="5"/><circle cx="1330" cy="420" r="183" fill="none" stroke="${C.ol}" stroke-width="5"/>`;
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; s += `<circle cx="${n1(1330 + Math.cos(a) * 200)}" cy="${n1(420 + Math.sin(a) * 200)}" r="6" fill="#FFF3E0" stroke="${C.ol}" stroke-width="3"/>`; }
  s += `<path d="M1180 300 q40 -40 90 -50" stroke="#FFFFFF" stroke-width="14" fill="none" stroke-linecap="round" opacity="0.55"/>`;
  // floor + dashboard
  s += `<rect x="-200" y="${FLOOR}" width="2400" height="600" fill="#C9A06A"/><rect x="-200" y="${FLOOR}" width="2400" height="16" fill="#B08654"/>`;
  s += `<path d="M1010 ${FLOOR} L1040 650 Q1050 630 1080 630 L1760 630 L1780 ${FLOOR}Z" fill="#7FA7D9" stroke="${C.ol}" stroke-width="6" stroke-linejoin="round"/>`;
  s += `<path d="M1040 650 Q1050 630 1080 630 L1760 630 L1764 652 L1040 652Z" fill="#9CC0EE"/>`;
  [[1250, 700, '#FF4D6D'], [1310, 700, '#FFD23F'], [1370, 700, '#62D16A'], [1430, 700, '#5CD3FF']].forEach(([x, y, c], i) => { const on = Math.sin(t * 2.2 + i * 1.7) > 0.6; s += `<circle cx="${x}" cy="${y}" r="18" fill="${c}" stroke="${C.ol}" stroke-width="5"/>${on ? `<circle cx="${x - 5}" cy="${y - 5}" r="6" fill="#fff" opacity="0.8"/>` : ''}`; });
  s += `<rect x="1490" y="666" width="180" height="70" rx="14" fill="#24264F" stroke="${C.ol}" stroke-width="5"/><circle cx="1580" cy="701" r="20" fill="#62D16A"/><path d="M1500 720 Q1580 ${n1(690 + Math.sin(t * 3) * 10)} 1660 720" stroke="#FFDB78" stroke-width="4" fill="none"/>`;
  // spare apple in a cup holder on the dash (glimpsed in scene 1, given away in scene 6)
  s += `<rect x="1090" y="606" width="80" height="34" rx="8" fill="#5C83C2" stroke="${C.ol}" stroke-width="5"/><g transform="translate(1130,592)">${apple(0, 0.3)}</g>`;
  // seat on a spring
  s += `<path d="M720 ${FLOOR} l0 -20 ${[...Array(6)].map((_, i) => `l${i % 2 ? -26 : 26} -10`).join(' ')}" stroke="#9AA3B5" stroke-width="10" fill="none" stroke-linejoin="round" transform="translate(70,0)"/>`;
  s += `<rect x="640" y="440" width="70" height="230" rx="30" fill="${C.fin}" stroke="${C.ol}" stroke-width="6"/>`;
  s += `<rect x="690" y="650" width="210" height="44" rx="20" fill="${C.fin}" stroke="${C.ol}" stroke-width="6"/>`;
  return s;
}
function seatedPose(t, over = {}) {
  return basePose(Object.assign({ hip: SEAT_HIP.slice(), lean: -4, nf: [905, FLOOR, 0], ff: [865, FLOOR, 0], na: [30, 80], fa: [20, 60], tilt: 0, surf: FLOOR, look: [0.6, -0.1] }, over));
}
function scene1and2(t) {
  // --- poses for cockpit shots ---
  const lookT = T([[8, [0.8, -0.3]], [9.6, [0.5, 0.5]], [11.0, [0.3, 0.7]], [12.6, [0.7, -0.1]], [14.6, [0.7, 0.2]], [15.6, [0.4, 0.8]], [18.0, [0.5, 0.6]], [19.4, [0.6, 0.0]], [20.6, [0.4, 0.6]]]);
  const tilt = T([[8, -4], [9.6, 6], [11.4, 8], [12.6, 0], [14.6, 4], [15.6, 10], [19.6, 0]]);
  const P = seatedPose(t, { tilt: tilt(t), look: lookT(t), antSVGHelmet: '' });   // ant is still inside the apple
  const sh = shoulders(P);
  // apple: rest at chest → up to mouth (bite 11.95) → back down
  const hc = L.helmetCenter(P), mouthW = rp(hc, P.lean + P.tilt, [24, 34]);
  const rest = [sh.n[0] + 62, sh.n[1] + 40];
  const toMouth = T([[8, 0], [10.4, 0], [11.75, 1, 'io'], [12.05, 1], [12.75, 0, 'io']])(t);
  const tg = [lerp(rest[0], mouthW[0] + 30, toMouth), lerp(rest[1], mouthW[1] + 6, toMouth)];
  P.na = armIK(sh.n, tg);
  P.fa = [26, 58];
  const bites = t >= 11.95 ? 1 : 0;
  P.hold = holdApple(bites, 0.22);
  // chew + satisfied blink
  if (t >= 11.95 && t < 13.5) { const c = Math.sin((t - 11.95) * 9); P.cheek = 1.45 + 0.12 * c; P.mouth = 'chew'; P.mo = 0.5 + 0.5 * c; }
  else if (t >= 13.5 && t < 14.6) { P.mouth = 'smile'; P.mo = 1; P.lid = T([[13.5, 0], [13.65, 1, 'in'], [13.95, 1], [14.1, 0]])(t); }
  else { P.mouth = 'smile'; P.mo = 0.8; }
  if (t > 9.5 && t < 11.7) { const ph = (t - 9.5) * 7; P.mouth = Math.sin(ph) > 0 ? 'ah' : 'smile'; P.mo = 0.6; }   // munching along with the words
  // ant (scene 2): peeks from the bite hole, climbs out, marches up the arm to the nose
  let antWorld = '';
  if (t >= 14.6) {
    const A = L.astronaut(0, false, Object.assign({}, P, { antSVGHelmet: '' }));
    const wr = A.hands.near, ang = P.na[0] + P.na[1];
    const ap = [wr[0] + dirA(ang)[0] * 16, wr[1] + dirA(ang)[1] * 16 - 6];
    const el = [sh.n[0] + dirA(P.na[0])[0] * UA, sh.n[1] + dirA(P.na[0])[1] * UA];
    const rot = P.lean + P.tilt, H0 = A.helm;
    const path = [[ap[0] + 26, ap[1] - 4], [ap[0] + 6, ap[1] - 30], wr, el, sh.n, rp(H0, rot, [10, 82]), rp(H0, rot, [62, 40]), rp(H0, rot, [36, 22])];
    const peek = seg(t, 15.4, 16.2), walk = clamp((t - 17.9) / 2.6);
    if (t < 17.9) {
      const p = lerp(0, 1, seg(t, 16.3, 17.6));
      const pos = [lerp(path[0][0], path[1][0], p), lerp(path[0][1], path[1][1], p) + 10 * (1 - peek)];
      if (peek > 0.06) antWorld = `<g transform="translate(${pt(pos)}) rotate(${n1(-40 * p)}) scale(${n1(1.1 * peek)})">${L.ant(0, 1, { al: peek > 0.9 ? 0.6 : 0, wob: Math.sin(t * 12) * 10, step: p > 0 && p < 1 ? t * 30 : 0 })}</g>`;
    } else if (t < 20.6) {
      let len = 0; const segs = [];
      for (let i = 1; i < path.length; i++) { const d = Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]); segs.push(d); len += d; }
      let u = walk * len, i = 0; while (i < segs.length - 1 && u > segs[i]) { u -= segs[i]; i++; }
      const a = path[i], b = path[i + 1], k = clamp(u / segs[i]);
      const pos = [lerp(a[0], b[0], k), lerp(a[1], b[1], k)], dir = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
      antWorld = `<g transform="translate(${pt(pos)}) rotate(${n1(dir)})">${L.ant(0, 1.1, { step: t * 34, wob: Math.sin(t * 10) * 6, al: 0.3 })}</g>`;
    } else if (t < 20.9) {
      P.antSVGHelmet = `<g transform="translate(36,29) rotate(-6)">${L.ant(0, 0.95, { wob: Math.sin(t * 24) * 16 })}</g>`;
    }
    if (t >= 15.4 && t < 20.6) { P.look = t < 18 ? [0.3, 0.9] : [0.4, 0.4]; }
  }
  // ---- shot choice ----
  let s;
  if (t < 8.0) {   // 1a wide space: ship zooms across
    const u = seg(t, 5.0, 8.0), x = lerp(-250, 1400, u), y = 600 - 150 * Math.sin(u * Math.PI * 0.9) - 80 * u;
    s = cam(960, 540, 1) + spaceBG(t, (t - 5) * 260);
    for (let i = 1; i < 7; i++) s += `<path d="M${n1(x - 140 - i * 40)} ${n1(y + 30 + i * 6 - 40)} l-90 0" stroke="#FFDB78" stroke-width="${8 - i}" stroke-linecap="round" opacity="${n1(0.6 - i * 0.08)}"/>`;
    s += shipE(x, y, 0.95, 68, { flame: 1, t, face: true }) + '</g>';
    return s;
  }
  if (t >= 20.9) return null;                     // handled by close-up
  const tight = t >= 14.6;                         // scene 2: tighter on apple, arm and face
  s = tight ? cam(880, 540, 2.55) : cam(1010, 560, 1.95);
  s += cockpit(t, (t - 5) * 220);
  s += L.astronaut(0, false, P).svg + antWorld + '</g>';
  return s;
}
function sneezeCloseUp(t) {
  // 20.9 → 29.0 close-up on the face
  const P = seatedPose(t, { na: [30, 80], fa: [26, 58], look: [0.6, 0.6] });
  P.hold = holdApple(1, 0.22);
  const inh = [25.12, 25.9, 26.79], ach = 27.56;
  const tiltK = T([[20.9, 2], [24.9, 2], [25.3, -6], [26.1, -11], [26.95, -17], [27.5, -19], [27.62, 16, 'out'], [27.9, 10], [28.5, 2]]);
  P.tilt = tiltK(t);
  P.squash = T([[20.9, 1], [25.1, 1.02], [25.9, 1.05], [26.8, 1.08], [27.5, 1.09], [27.62, 0.9, 'out'], [27.9, 0.97], [28.4, 1]])(t);
  P.lean = T([[20.9, -4], [27.5, -10], [27.62, 12, 'out'], [28.3, 0]])(t);
  P.shUp = T([[20.9, 0], [25.0, -2], [27.5, -9], [27.62, 4, 'out'], [28.3, 0]])(t);
  // pupils converge on the ant, nose quivers, eyes squeeze, three growing inhales, sneeze
  P.look = [0.55, 0.85]; P.look2 = [-0.55, 0.85];
  if (t > 21.4 && t < 25.0) { P.noseS = 1.1 + 0.08 * Math.sin(t * 26); P.noseRot = 7 * Math.sin(t * 17); }
  P.brows = t < 23.6 ? [2, 0.4, 2, 0.4] : [-3, -0.3, -3, -0.3];
  P.squeeze = t >= 23.6 && t < 28.2 ? 1 : 0;
  P.mouth = 'hmm'; P.mo = 1;
  inh.forEach((ti, i) => { if (t >= ti && t < ti + 0.5) { P.mouth = 'ah'; P.mo = 0.5 + 0.25 * i; } });
  if (t >= ach && t < ach + 0.55) { P.mouth = 'achoo'; P.mo = 1; }
  if (t >= 28.2) { P.mouth = 'smile'; P.mo = 0.5; P.lid = T([[28.2, 1], [28.45, 0]])(t); }
  // the ant: tickles on the nose, grabs the helmet rim before the release, climbs up to the top after
  if (t < 26.55) P.antSVGHelmet = `<g transform="translate(36,29) rotate(-6)">${L.ant(0, 0.95, { wob: Math.sin(t * 24) * 16, al: 0.2 })}</g>`;
  else if (t < 28.3) { const u = seg(t, 26.55, 26.8); const lag = t > ach ? 35 * Math.sin((t - ach) * 18) * Math.exp(-(t - ach) * 3) : 0; P.antSVGHelmet = `<g transform="translate(${n1(lerp(36, 40, u))},${n1(lerp(29, -40, u))}) rotate(${n1(lerp(-6, 20, u))})">${L.ant(0, 0.95, { cr: 1, lag, al: 1 })}</g>`; }
  else { const u = seg(t, 28.3, 28.95); P.antSVGHelmet = `<g transform="translate(${n1(lerp(40, -14, u))},${n1(lerp(-40, -86, u))}) rotate(${n1(lerp(20, -8, u))})">${L.ant(0, lerp(0.95, 1.35, u), { step: u < 1 ? t * 30 : 0 })}</g>`; }
  const A = L.astronaut(0, false, P), hc = A.helm;
  let s = cam(hc[0] + 18, hc[1] + 12, 3.3) + cockpit(t, (t - 5) * 220) + A.svg;
  if (t >= ach && t < ach + 0.9) {   // sneeze spray
    const u = seg(t, ach, ach + 0.9), m = rp(hc, P.lean + P.tilt, [30, 40]);
    for (let i = 0; i < 9; i++) { const a = (-25 + i * 7) * Math.PI / 180, d = 30 + 140 * outE(u) * (0.7 + (i % 3) * 0.15); s += `<circle cx="${n1(m[0] + Math.cos(a) * d)}" cy="${n1(m[1] + Math.sin(a) * d)}" r="${n1(5 * (1 - u) + 1)}" fill="#BDEBFF" stroke="${C.ol}" stroke-width="1.5" opacity="${n1(1 - u)}"/>`; }
    s += `<path d="M${n1(m[0] + 40)} ${n1(m[1] - 30)} q40 -10 80 0 M${n1(m[0] + 46)} ${n1(m[1])} l90 0 M${n1(m[0] + 40)} ${n1(m[1] + 30)} q40 10 80 0" stroke="${C.ol}" stroke-width="3" fill="none" stroke-linecap="round" opacity="${n1(1 - u)}"/>`;
  }
  return s + '</g>';
}

/* ---------- SCENE 3: spin + splash + bounce to the island ---------- */
function splashFX(t, t0, x, y, big = 1) {
  if (t < t0 || t > t0 + 1.6) return '';
  const u = t - t0; let s = '';
  const col = Math.max(0, Math.sin(Math.min(1, u / 0.9) * Math.PI)) * 220 * big;
  s += `<path d="M${n1(x - 70 * big)} ${y} Q${n1(x - 40 * big)} ${n1(y - col)} ${x} ${n1(y - col * 1.1)} Q${n1(x + 40 * big)} ${n1(y - col)} ${n1(x + 70 * big)} ${y}Z" fill="#E9FBF4" stroke="${C.ol}" stroke-width="4" opacity="${n1(clamp(1.6 - u))}"/>`;
  const r = rng(11);
  for (let i = 0; i < 18; i++) {
    const vx = (r() - 0.5) * 700 * big, vy = -(300 + r() * 500) * big, px = x + vx * u, py = y + vy * u + 900 * u * u;
    if (py < y + 10) s += `<ellipse cx="${n1(px)}" cy="${n1(py)}" rx="${n1(9 + r() * 6)}" ry="${n1(12 + r() * 6)}" fill="#CFF4FF" stroke="${C.ol}" stroke-width="2.5"/>`;
  }
  for (let k = 0; k < 3; k++) { const q = u - k * 0.25; if (q > 0) { const rx = 80 + 420 * outE(clamp(q / 1.3)); s += `<ellipse cx="${x}" cy="${y + 6}" rx="${n1(rx)}" ry="${n1(rx * 0.16)}" fill="none" stroke="#fff" stroke-width="${n1(6 * (1 - q / 1.3) + 1)}" opacity="${n1(clamp(1 - q / 1.3))}"/>`; } }
  return s;
}
const GS_LOG = () => L.gatorState(0);
function scene3(t) {
  if (t < 31.6) {   // space: jolt + spin round and round, falling toward a planet
    const u = seg(t, 29.0, 31.6), x = lerp(760, 1250, u), y = lerp(480, 900, inE(u)), rot = 68 + 900 * io(seg(t, 29.25, 31.6)) + (t < 29.3 ? 8 * Math.sin(t * 60) : 0);
    let s = cam(960, 540, 1) + spaceBG(t, (t - 5) * 260);
    s += `<circle cx="1500" cy="1300" r="520" fill="#62D16A" stroke="${C.ol}" stroke-width="8"/><path d="M1100 1000 q160 -60 300 20 q120 70 300 -10" stroke="#3DB54A" stroke-width="40" fill="none"/>`;
    if (t < 29.5) { const q = seg(t, 29.0, 29.5); s += `<circle cx="${n1(x + 40)}" cy="${n1(y - 60)}" r="${n1(30 + 60 * q)}" fill="#BDEBFF" opacity="${n1(0.7 * (1 - q))}"/>`; }
    for (let i = 0; i < 3; i++) { const a = (rot + i * 120) * Math.PI / 180; s += `<path d="M${n1(x + Math.cos(a) * 150)} ${n1(y + Math.sin(a) * 150)} a150 150 0 0 1 ${n1(-Math.sin(a) * 60)} ${n1(Math.cos(a) * 60)}" stroke="#FFDB78" stroke-width="6" fill="none" stroke-linecap="round" opacity="0.7"/>`; }
    return s + shipE(x, y, 0.9, rot, { flame: 0.4, t }) + '</g>';
  }
  // swamp wide: falling ship, SPLASH, astronaut bounces out onto the island, ship drifts to the far side
  const IMP = 33.9;
  let s = cam(870, 500, 1.15) + L.background(0, false);
  const gs = GS_LOG();
  let shipSVG = '';
  if (t < IMP) {
    const u = seg(t, 31.6, IMP), x = lerp(1250, 900, u), y = lerp(-250, L.WL - 40, inE(u)), rot = 1000 + 720 * u;
    for (let i = 1; i < 6; i++) { const q = u - i * 0.04; if (q > 0) s += `<circle cx="${n1(lerp(1250, 900, q))}" cy="${n1(lerp(-250, L.WL - 40, inE(q)))}" r="${12 + i * 4}" fill="#FFFFFF" opacity="${n1(0.5 - i * 0.08)}"/>`; }
    shipSVG = shipE(x, y, 0.85, rot, {});
  } else {
    const d = io(seg(t, 34.6, 40.0)), bob = 6 * Math.sin((t - IMP) * 3) * Math.exp(-(t - IMP) * 0.4) + 3 * Math.sin(t * 1.4);
    const x = lerp(900, 1192, d), y = lerp(L.WL - 70, 660, d) + bob, k = lerp(0.85, 0.42, d), rot = lerp(-12, 9, d) + 4 * Math.sin(t * 1.1);
    shipSVG = shipE(x, y, k, rot, { hatch: io(seg(t, IMP + 0.05, IMP + 0.3)), water: 62 });
  }
  s += shipSVG;
  s += L.gator(0, null, false, { gs, look: [0, 0], reveal: 0 });
  s += splashFX(t, IMP, 900, L.WL, 1.2);
  s += L.island();
  // astronaut: tumbles out of the hatch on an arc, lands softly sitting, dizzy stars, stands up, looks at the ship
  let P;
  if (t >= IMP + 0.05) {
    const fly = seg(t, IMP + 0.05, 35.2);
    if (fly < 1) {
      const x = lerp(900, 572, fly), y = lerp(600, 702, fly) - 330 * Math.sin(fly * Math.PI);
      P = basePose({ hip: [x, y], rot: -360 * io(fly), nf: [x + 30, y + 70, 30], ff: [x - 12, y + 66, 20], na: [150, -10], fa: [170, -10], mouth: 'O', mo: 1, eyeScale: 1.3, noShadow: true, antSVGHelmet: antHelmet({ cr: 1, lag: 30 * Math.sin(t * 20) }) });
    } else {
      const up = io(seg(t, 38.5, 40.0));
      const sitHip = [572, 702], standHip = [590, 556];
      P = basePose({ hip: [lerp(sitHip[0], standHip[0], up), lerp(sitHip[1], standHip[1], up)], nf: [lerp(650, 618, up), 716, 0], ff: [lerp(622, 560, up), 716, 0],
        lean: lerp(-6, 0, up), squash: T([[35.2, 0.82], [35.45, 1.04], [35.7, 1]])(t),
        na: [lerp(-20, -6, up), 20], fa: [lerp(-30, 4, up), 16], look: t < 38.5 ? [Math.sin(t * 6) * 0.6, Math.cos(t * 6) * 0.4] : t > 41 ? [1, -0.15] : [0.6, 0], tilt: t < 38 ? 6 * Math.sin(t * 5) : 0,
        mouth: t < 38.5 ? 'hmm' : (t > 41 ? 'O' : 'smile'), mo: 0.5, brows: t > 41 ? [5, 0.6, 5, 0.6] : [0, 0, 0, 0] });
      if (t < 37.6) { const A0 = L.astronaut(0, false, P); P._dizzy = A0.helm; }
    }
  }
  if (P) { const A = L.astronaut(0, false, P); s += A.svg;
    if (P._dizzy) for (let i = 0; i < 3; i++) { const a = t * 4 + i * 2.09; s += `<path d="M${n1(P._dizzy[0] + Math.cos(a) * 80)} ${n1(P._dizzy[1] - 90 + Math.sin(a) * 18)} l6 -12 l6 12 l-12 -8 l12 0z" fill="#FFD23F" stroke="${C.ol}" stroke-width="2"/>`; } }
  return s + '</g>';
}

/* ---------- SCENE 4: the mysterious log (approved acting test, time-warped for narration) ---------- */
function logKey(t) {   // episode time → log-test key (24 fps units)
  let Ls;
  if (t < 54.6) Ls = 0; else if (t < 58.6) Ls = t - 54.6; else if (t < 60.2) Ls = 3.96; else Ls = Math.min(7.96, 3.96 + (t - 60.2));
  return Ls * 24;
}
function scene4(t) {
  const key = logKey(t);
  L.setOpts({});
  if (t >= 61.4 && t < 63.1) {   // lip-sync to TEMP narration "a, a, ALLIGATOR!"
    const b = [[61.52, 61.72, 'ah'], [61.91, 62.1, 'ah'], [62.31, 62.5, 'ah'], [62.5, 62.62, 'ee'], [62.62, 62.78, 'ah'], [62.78, 62.95, 'oo']];
    let m = ['O', 0.4]; for (const [a, z, sh] of b) if (t >= a && t < z) m = [sh, 1];
    L.setOpts({ mouth: m });
  }
  let s = cam(860, 525, 1.38) + L.background(0, true);
  if (t < 54.6) {   // scratches head, wonders how to get back, spots the log
    const P = basePose({});
    const sh = shoulders(P), hc = L.helmetCenter(P);
    const scr = seg(t, 45.4, 46.0) * (1 - seg(t, 48.2, 48.8));
    if (scr > 0) { const tg = rp(hc, 0, [-62 + 6 * Math.sin(t * 22), -44]); /* scratches the back of the helmet: face stays visible */ const rest = [sh.n[0] + 10, sh.n[1] + 90]; P.na = armIK(sh.n, [lerp(rest[0], tg[0], scr), lerp(rest[1], tg[1], scr)]); }
    P.look = t < 47.7 ? [0.2, -0.6] : t < 51.2 ? [1, -0.15] : [0.5, 0.9];
    P.tilt = t < 47.7 ? -6 : t < 51.2 ? 0 : io(seg(t, 51.2, 51.8)) * 10;
    P.brows = t < 50 ? [5, 0.6, 5, 0.6] : [1, 0.2, 1, 0.2];
    P.mouth = t < 50 ? 'hmm' : 'neutral'; P.mo = 1;
    P.antSVGHelmet = antHelmet({ wob: Math.sin(t * 3) * 8 });
    s += L.ripples(0, false) + L.gator(0, null, false, { gs: GS_LOG(), look: [0, 0], reveal: 0 }) + L.ripples(0, true) + L.island() + L.astronaut(0, false, P).svg;
  } else {
    const astro = L.astronaut(key, false);
    s += L.ripples(key, false) + L.gator(key, astro.state, false) + L.ripples(key, true) + L.island() + astro.svg;
    if (t > 64.2) { /* idle hold: slow friendly blink from the alligator handled by state */ }
  }
  L.setOpts({});
  return s + '</g>';
}

/* ---------- SCENES 5–6: the ride and the ending ---------- */
const VT = (() => {   // swim speed profile (px/s) → integrated scroll table
  const v = T([[78.4, 0], [81.4, 260], [84.6, 950], [92.8, 950], [95.0, 0, 'out']]);
  const tab = []; let x = 0;
  for (let t = 70; t <= 114; t += 1 / 120) { tab.push(x); x += v(t) / 120; }
  return { v, at: t => tab[Math.max(0, Math.min(tab.length - 1, Math.round((t - 70) * 120)))] };
})();
const RIDE_GS = { sink: 0, lift: -5, lidN: 0, lidF: 0, openN: 1, openF: 1, lowerLid: 0.12, grin: 0.6 };
function ridePose(t, dx, dy, gs) {
  const hip = [880 + dx, 708 + dy];
  const P = basePose({ hip, lean: 16, nf: [925 + dx, 772 + dy, 40], ff: [900 + dx, 770 + dy, 30], hideFarLeg: true, noShadow: true, look: [1, -0.1], mouth: 'grin', mo: 1, eyeScale: 1.08, brows: [3, 0, 3, 0] });
  const sh = shoulders(P);
  const swap = t > 73.4 && t < 74.0;     // changing grip: near hand lifts and re-grabs the next bump
  const nb = t < 73.7 ? 930 : 958, fb = 894;
  P.na = armIK(sh.n, [nb + dx, L.contourY(nb, gs, null) - 4 + dy - (swap ? 26 * Math.sin(seg(t, 73.4, 74.0) * Math.PI) : 0)]);
  P.fa = armIK(sh.f, [fb + dx, L.contourY(fb, gs, null) - 4 + dy]);
  return P;
}
function scene5and6(t) {
  const sc = VT.at(t), v = VT.v(t);
  const dxRide = 60 * clamp(v / 950), bob = 4 * Math.sin(t * 2.1) + (v > 100 ? 3 * Math.sin(t * 9) : 0);
  const gs = Object.assign({}, RIDE_GS, { sink: bob * 0.5 });
  const tailAmp = t < 77.2 ? 0 : 16 * seg(t, 77.2, 78.0) * (t > 94.6 ? 1 - seg(t, 94.6, 95.6) : 1);
  const tail = { amp: tailAmp, ph: (t - 77.2) * (3 + v / 120) };
  const dx = dxRide, dy = bob * 0.5;
  // wake behind the swimmer, spray at the snout
  const wake = () => { if (v < 20) return ''; const k = clamp(v / 950); let w = ''; for (let i = 0; i < 6; i++) { const ph = ((t * (1 + v / 300) + i / 6) % 1); const x0 = 1180 + dx - ph * 700, spread = 10 + ph * 120 * k; w += `<path d="M${n1(x0)} ${n1(L.WL + 4 - spread * 0.15)} l-60 ${n1(-spread * 0.1)} M${n1(x0)} ${n1(L.WL + 8 + spread * 0.3)} l-60 ${n1(spread * 0.2)}" stroke="#fff" stroke-width="${n1(5 * (1 - ph) + 1)}" stroke-linecap="round" opacity="${n1(1 - ph)}"/>`; } const r = rng(Math.floor(t * 12)); for (let i = 0; i < 6 * k; i++) w += `<circle cx="${n1(1215 + dx + r() * 40)}" cy="${n1(L.WL - 10 - r() * 40 * k)}" r="${n1(4 + r() * 5)}" fill="#E9FBF4" stroke="${C.ol}" stroke-width="2"/>`; return w; };
  const tailSplash = () => { if (!tailAmp) return ''; const r = rng(Math.floor(t * 10)); let w = ''; for (let i = 0; i < 5; i++) w += `<circle cx="${n1(600 + dx + r() * 90)}" cy="${n1(L.WL - 6 - r() * 30)}" r="${n1(3 + r() * 5)}" fill="#E9FBF4" stroke="${C.ol}" stroke-width="2"/>`; return w; };
  // ---- shot 5a/5c: wide ride ----
  if (t < 85.3 || (t >= 92.8 && t < 95.0)) {
    let s = cam(930, 600, 1.3) + L.background(sc, false);
    s += L.island(-sc);
    if (t >= 92.8) { const shipX = 1360 + (VT.at(95.0) - sc); s += shipE(shipX, 648, 1.2, 4 * Math.sin(t * 1.2), { hatch: 0, water: 62 }); }
    s += wake();
    let P;
    if (t < 71.8) {   // hop from the island onto its back
      const u = seg(t, 70.6, 71.6), start = [586, 561], end = [880 + dx, 708 + dy];
      const x = lerp(start[0], end[0], io(u)), y = lerp(start[1], end[1], u) - 140 * Math.sin(u * Math.PI);
      P = u < 1 ? basePose({ hip: [x, y], nf: [x + 26, y + 120, 20], ff: [x - 20, y + 116, 10], na: [120, 10], fa: [140, 0], look: [0.8, 0.6], mouth: 'O', mo: 0.6, noShadow: true }) : ridePose(t, dx, dy, gs);
    } else P = ridePose(t, dx, dy, gs);
    if (t > 81.8) { P.lean = 6; P.eyeScale = 1.2; }
    P.antSVGHelmet = antHelmet({ smile: true, lag: v > 100 ? -30 - 8 * Math.sin(t * 14) : 0, al: 0.4 });
    s += L.gator(0, null, false, { gs, look: [1, -0.1], dx, dy, tail, reveal: 1, after: tailSplash() });
    s += L.astronaut(0, false, P).svg;
    return s + '</g>';
  }
  // ---- shot 5b: close-up, cheeks wobble in the wind, ant enjoys the ride ----
  if (t < 92.8) {
    const P = ridePose(t, dx, dy, gs);
    P.lean = 6; P.cheek = 1.25; P.cheekDy = 4 * Math.sin(t * 52); P.mouth = 'grin'; P.eyeScale = 1.15; P.look = [1, -0.2];
    P.antSVGHelmet = `<g transform="translate(-14,-86) rotate(-8)">${L.ant(0, 1.35, { smile: true, lag: -38 - 10 * Math.sin(t * 16), al: 0.6, cr: 0.3 })}</g>`;
    const A = L.astronaut(0, false, P), hc = A.helm;
    let s = cam(hc[0] + 6, hc[1] - 18, 2.9) + L.background(sc, false) + wake() + L.gator(0, null, false, { gs, look: [1, -0.1], dx, dy, tail, reveal: 1 }) + A.svg;
    for (let i = 0; i < 6; i++) { const ph = (t * 2.2 + i / 6) % 1, y = hc[1] - 120 + i * 34; s += `<path d="M${n1(hc[0] + 160 - ph * 380)} ${n1(y)} l-60 0" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="${n1(0.9 * (1 - ph))}"/>`; }
    return s + '</g>';
  }
  // ---- scene 6: pull up beside the ship, climb aboard, give the apple, CRUNCH, smile ----
  const SX = 1360, SY = 648, SK = 1.2, hatchY = SY - 76 * SK;
  const gs6 = Object.assign({}, gs, { lift: T([[95, -5], [101.6, -5], [102.2, -40], [103.2, -40], [104.0, -12]])(t), grin: T([[95, 0.6], [101.6, 0.3], [103.6, 0.3], [104.9, 1.0, 'out']])(t), lowerLid: T([[95, 0.12], [104.3, 0.12], [104.9, 0.3]])(t) });
  const jaw = T([[95, 0], [101.8, 0], [102.25, 0.9, 'out'], [102.95, 0.9], [103.05, 0, 'in'], [103.25, 0.35], [103.45, 0], [103.65, 0.3], [103.85, 0]])(t);
  const headRot = T([[95, 0], [101.6, 0], [102.2, -8], [103.3, -8], [104.2, 0]])(t);
  let s = cam(1130, 560, 1.3) + L.background(VT.at(95), false) + L.island(-VT.at(95));
  s += shipE(SX, SY, SK, 4 * Math.sin(t * 1.2) * 0.5, { hatch: io(seg(t, 96.0, 96.6)), water: 62 });
  const gtxt = L.gator(0, null, false, { gs: gs6, look: t < 101.4 ? [1, -0.3] : [0.7, -0.8], dx, dy, jaw, reveal: 1 });
  s += `<g transform="rotate(${n1(headRot)} ${980 + dx} 770)">${gtxt}</g>`;
  // astronaut: astride → jumps up into the hatch → turns to face the alligator
  let A, P;
  if (t < 98.2) { P = ridePose(t, dx, dy, gs6); P.antSVGHelmet = antHelmet({ smile: true }); P.mouth = 'smile'; P.look = [1, -0.4]; s += L.astronaut(0, false, P).svg; }
  else if (t < 99.3) {
    const u = seg(t, 98.2, 99.3), st = [880 + dx, 708 + dy], en = [SX, hatchY + 70];
    const x = lerp(st[0], en[0], io(u)), y = lerp(st[1], en[1], u) - 200 * Math.sin(u * Math.PI);
    P = basePose({ hip: [x, y], nf: [x + 28, y + 80, 30], ff: [x - 14, y + 76, 20], na: [140, 10], fa: [160, 0], look: [0.8, -0.2], mouth: 'O', mo: 0.6, noShadow: true, antSVGHelmet: antHelmet({ cr: 1, lag: 20 }) });
    s += L.astronaut(0, false, P).svg + shipE(SX, SY, SK, 0, { part: 'front', water: 62 });
  } else {
    // in the hatch, facing LEFT toward the alligator (mirrored drawing = turned around)
    const hip = [SX, hatchY + 72];
    P = basePose({ hip, noLegs: true, lean: T([[99.3, 0], [101.3, 0], [101.9, 22], [103.0, 22], [103.6, 6]])(t), look: t < 100 ? [0.8, 0.2] : t < 101.2 ? [0.2, 0.9] : [0.7, 0.7], mouth: t > 103.4 ? 'grin' : 'smile', mo: 1, antSVGHelmet: antHelmet({ smile: true, al: t > 103.4 ? 1 : 0.3 }) });
    if (t > 103.6) P.mouth = 'grin';
    const sh = shoulders(P);
    const reach = T([[99.3, 0], [100.0, 0], [100.5, 1], [100.9, 1], [101.3, 0]])(t);
    const give = T([[101.2, 0], [101.9, 1], [102.75, 1], [103.2, 0.2]])(t);
    let tg = [sh.n[0] + 40, sh.n[1] + 70];
    tg = [lerp(tg[0], sh.n[0] + 30, reach), lerp(tg[1], hatchY + 60, reach)];
    tg = [lerp(tg[0], sh.n[0] + 88, give), lerp(tg[1], sh.n[1] + 24, give)];
    P.na = armIK(sh.n, tg); P.fa = [10, 30];
    const holding = t >= 100.9 && t < 102.8;
    if (holding) P.hold = holdApple(0, 0.22);
    const mir = `<g transform="translate(${2 * hip[0]},0) scale(-1,1)">`;
    A = L.astronaut(0, false, P);
    s += mir + A.svg + '</g>' + shipE(SX, SY, SK, 0, { part: 'front', water: 62 });
    // released apple drops into the open mouth; CRUNCH bits
    const mouthPt = rp([980 + dx, 770], headRot, [gx_(1200) - 980, 748 - 40 - 770 + 20]);
    if (t >= 102.8 && t < 103.05) {
      const handM = [2 * hip[0] - (A.hands.near[0]), A.hands.near[1]];
      const u = seg(t, 102.8, 103.05), x = lerp(handM[0], mouthPt[0], u), y = lerp(handM[1], mouthPt[1], u) - 60 * Math.sin(u * Math.PI);
      s += `<g transform="translate(${n1(x)},${n1(y)})">${apple(0, 0.22)}</g>`;
    }
    if (t >= 103.45 && t < 104.3) { const u = seg(t, 103.45, 104.3), r = rng(5); for (let i = 0; i < 8; i++) { const vx = (r() - 0.5) * 300, vy = -150 - r() * 200; s += `<rect x="${n1(mouthPt[0] + vx * u)}" y="${n1(mouthPt[1] + vy * u + 500 * u * u)}" width="12" height="10" rx="3" fill="${i % 2 ? '#FFF3D6' : '#E33937'}" stroke="${C.ol}" stroke-width="2" opacity="${n1(1 - u)}"/>`; } }
  }
  return s + '</g>';
}
const gx_ = x => L.gx(x);

/* ---------- END CARD: big lowercase a with apple, astronaut, alligator, ant ---------- */
function endCard(t) {
  let s = `<rect width="${W}" height="${H}" fill="#FFF8E7"/>`;
  const r = rng(9);
  for (let i = 0; i < 30; i++) { const x = r() * W, y = r() * H, c = ['#FFD84A', '#FF6FB5', '#5CD3FF', '#62D16A', '#FF9F1C'][i % 5]; s += `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(5 + r() * 8)}" fill="${c}" opacity="0.3"/>`; }
  const pop = (t0) => back(seg(t, t0, t0 + 0.4));
  const a = pop(107.0);
  if (a > 0.03) s += `<g transform="translate(960,540) scale(${n1(3.1 * a)})">${aGlyph(1)}</g>`;
  const ap = pop(107.5); if (ap > 0.03) s += `<g transform="translate(400,300) scale(${n1(ap * 1.0)}) rotate(${n1(4 * Math.sin(t * 2))})">${apple(0, 1)}</g>`;
  const as = pop(107.8); if (as > 0.03) {
    const P = basePose({ hip: [0, 0], nf: [28, 160, 0], ff: [-30, 160, 0], na: [140, -20], fa: [20, 20], look: [-0.6, 0.2], mouth: 'grin', mo: 1, noShadow: true, antSVGHelmet: '', lid: (t % 3.1) < 0.12 ? 1 : 0 });
    s += `<g transform="translate(1520,330) scale(${n1(as * 0.95)}) translate(0,-20)">${L.astronaut(0, false, P).svg}</g>`;
  }
  const gt = pop(108.1); if (gt > 0.03) {
    const gs = Object.assign({}, RIDE_GS, { grin: 1, lowerLid: 0.25 });
    s += `<defs><clipPath id="ecg"><rect x="900" y="560" width="440" height="240" rx="40"/></clipPath></defs>`;
    s += `<g transform="translate(400,800) scale(${n1(gt * 1.05)}) translate(-1110,-700)"><rect x="900" y="560" width="440" height="240" rx="40" fill="${C.water}" stroke="${C.ol}" stroke-width="6"/><g clip-path="url(#ecg)">${L.gator(0, null, false, { gs, look: [-0.5, -0.3], reveal: 1 })}</g><rect x="900" y="560" width="440" height="240" rx="40" fill="none" stroke="${C.ol}" stroke-width="6"/></g>`;
  }
  const an = pop(108.4); if (an > 0.03) s += `<g transform="translate(1530,800) scale(${n1(an * 5.2)})">${L.ant(0, 1, { smile: true, wob: Math.sin(t * 4) * 10, al: 0.3 })}</g>`;
  return s;
}

/* ---------- master ---------- */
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
module.exports = { episodeFrame, END, FPS, W, H, NARR, logKey };

if (require.main === module) {   // node episode.js <outDir> [--from s] [--to s] [--only t1,t2] [--fps 30]
  const { Resvg } = require(process.env.RESVG_PATH || '@resvg/resvg-js');
  const args = process.argv.slice(2), out = args[0]; fs.mkdirSync(out, { recursive: true });
  const opt = n => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
  const fps = +(opt('--fps') || FPS);
  let times;
  if (opt('--only')) times = opt('--only').split(',').map(Number).map(x => [x, Math.round(x * fps)]);
  else { const a = +(opt('--from') || 0), b = +(opt('--to') || END); times = []; for (let i = Math.round(a * fps); i < Math.round(b * fps); i++) times.push([i / fps, i]); }
  let done = 0;
  for (const [t, i] of times) { const file = path.join(out, `e${String(i).padStart(5, '0')}.png`); if (fs.existsSync(file)) continue;
    fs.writeFileSync(file, new Resvg(episodeFrame(t), { fitTo: { mode: 'width', value: W } }).render().asPng()); done++; }
  console.log('rendered', times.length);
}
