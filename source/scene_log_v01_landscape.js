/*  The Astronaut's Accidental Landing — Acting test: "The Mysterious Log"
    Episode clock 00:59–01:07  |  local frames 0–191 @ 24 fps  |  1920x1080
    Deterministic: renderFrame(f) always returns the same SVG for the same frame.
    Shared by render_log.js (Node → PNG → MP4) and player.html (browser preview).
    Everything editable lives in PALETTE, the *_KEYS tables and VO_CUES below.          */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SceneLog = factory();
}(typeof self !== 'undefined' ? self : this, function () {
'use strict';
const W = 1920, H = 1080, FPS = 24, FRAMES = 192;

/* ---------------- palette (brief colours first) ---------------- */
const C = {
  ol: '#3B2242',                          // soft dark plum outline
  skyTop: '#BFE3D5', skyBot: '#F8EDCC', cloud: '#FCF6E4',
  farTree: '#A9D3BE', farTree2: '#94C7AE', farBank: '#86C29B', reed: '#79B48C',
  water: '#92D6BF', water2: '#7FCBB2', waterHi: '#CFF1E5', ripple: '#E9FBF4',
  grass: '#8FCB6C', grass2: '#73B256', soil: '#BC8F63', soil2: '#9E734C',
  gator: '#61AC65', gator2: '#4D9452', gatorHi: '#86C681', gatorSpot: '#57A05B',
  eyeW: '#FFF8E6', iris: '#E9A23B', pupil: '#3B2242', mouthIn: '#6B2E4E', tooth: '#FFFBEF',
  suit: '#FFF4D9', suit2: '#EAD6AE', suitFar: '#EEDDBA', suitFar2: '#D9C397',
  boot: '#E8705E', boot2: '#C2564A', glove: '#E8705E',
  skin: '#F6CFA9', skin2: '#E8B38A', cheek: '#F29C8B', nose: '#EEAE86', hair: '#8A5536',
  visor: '#A9DBF0', visorHi: '#EEF9FE', rim: '#E6D8BD', star: '#FFDB78',
  ant: '#4A2A4F', antHi: '#7C5784', tongue: '#F08A8A',
  ship: '#FFF4D9', ship2: '#EAD6AE', fin: '#F2806B', fin2: '#D46753', win: '#A9DBF0',
  lily: '#68B06A', lily2: '#529957', flower: '#F7B9C6',
  silBg: '#F2EDE2', silInk: '#3B2242'
};
const WL = 772;          // water line
const GROUND = 716;      // island standing surface
const CONTACT_X = 745;   // where the boot lands on the "log"

/* ---------------- easing + keyframe tracks ---------------- */
const E = {
  lin: t => t,
  io: t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2,
  out: t => 1 - (1 - t) * (1 - t),
  in: t => t * t,
  out3: t => 1 - Math.pow(1 - t, 3),
  back: t => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
  step: t => 0
};
function track(keys) {
  return f => {
    if (f <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      const [f1, v1, e] = keys[i], [f0, v0] = keys[i - 1];
      if (f <= f1) {
        const k = E[e || 'io']((f - f0) / (f1 - f0));
        return Array.isArray(v0) ? v0.map((a, j) => a + (v1[j] - a) * k) : v0 + (v1 - v0) * k;
      }
    }
    return keys[keys.length - 1][1];
  };
}
function stepTrack(keys) { return f => { let r = keys[0]; for (const k of keys) if (f >= k[0]) r = k; return r; }; }
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const n1 = v => (Math.round(v * 10) / 10).toString();
const pt = p => n1(p[0]) + ' ' + n1(p[1]);
function rp(o, deg, p) { const r = deg * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); return [o[0] + p[0] * c - p[1] * s, o[1] + p[0] * s + p[1] * c]; }
const dirA = a => { const r = a * Math.PI / 180; return [Math.sin(r), Math.cos(r)]; };   // 0 = down, +90 = forward(right)

/* Twos for gentle acting, ones for the fast contacts / reveal / jump (skill: timing on twos & ones) */
const ONES = [[80, 96], [96, 136]];
const stepF = f => { for (const [a, b] of ONES) if (f >= a && f < b) return f; return f - (f % 2); };

/* ---------------- the "log" (alligator) top contour ---------------- */
const GK = [[600, 786], [650, 770], [700, 754], [760, 740], [840, 728], [940, 719], [1040, 717], [1120, 722],
  [1175, 727], [1215, 713], [1262, 697], [1320, 690], [1380, 695], [1432, 706], [1482, 714], [1522, 722],
  [1548, 736], [1556, 756], [1552, 790]];
/* camera: world point (cx,cy) is framed at screen centre, zoom z. Edit to reframe the whole shot. */
const CAM = { cx: 1030, cy: 520, z: 1.5 };
function crSample(pts, steps) {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let s = 0; s < steps; s++) {
      const t = s / steps, t2 = t * t, t3 = t2 * t;
      const f = k => 0.5 * ((2 * p1[k]) + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3);
      out.push([f(0), f(1)]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}
const G_BASE = crSample(GK, 10);
function baseTopY(x) {
  for (let i = 0; i < G_BASE.length - 1; i++) {
    const a = G_BASE[i], b = G_BASE[i + 1];
    if (x >= a[0] && x <= b[0]) return lerp(a[1], b[1], (x - a[0]) / (b[0] - a[0]));
  }
  return G_BASE[G_BASE.length - 1][1];
}

/* ---------------- ASTRONAUT keys (feet = sole contact points) ---------------- */
const A = {
  hip: track([[0, [590, 556]], [8, [588, 558]], [22, [580, 562]], [30, [620, 588]], [36, [656, 612], 'out'],
    [50, [666, 612]], [58, [670, 612], 'out'], [96, [670, 612]], [100, [672, 614], 'out'], [106, [662, 638], 'out'],
    [110, [640, 566], 'out'], [116, [626, 478], 'out'], [122, [606, 500], 'in'], [128, [582, 568], 'in'],
    [133, [582, 602], 'out'], [142, [584, 566]], [150, [586, 558]], [160, [586, 558]], [176, [586, 564]], [191, [586, 561]]]),
  lean: track([[0, 0], [8, 2], [22, -5], [30, 7], [36, 9], [50, 7], [58, 5], [96, 5], [100, 0, 'out'], [106, 12, 'out'],
    [110, -10, 'out'], [116, -14], [124, -4], [128, 4, 'in'], [133, 10, 'out'], [142, 1], [150, -2], [160, -2], [176, 2], [191, 1]]),
  squash: track([[0, 1], [96, 1], [100, 1.02], [106, 0.87, 'out'], [110, 1.08, 'out'], [116, 1], [128, 1], [132, 0.9, 'out'],
    [140, 1.03], [148, 1], [172, 1], [178, 0.97], [188, 1]]),
  tilt: track([[0, 0], [6, 10], [30, 6], [36, 12], [60, 12], [66, 15], [96, 15], [98, -6, 'out'], [106, -2], [116, -8],
    [128, 0], [133, 6, 'out'], [142, -5], [160, -5], [176, -2], [191, -3]]),
  shoulderUp: track([[0, 0], [60, -2], [79, -3], [96, -3], [98, -9, 'out'], [128, -6], [150, -8], [168, -8], [180, 3], [191, 0]]),
  helmetDrop: track([[0, 0], [100, 0], [106, 10, 'out'], [110, -6, 'out'], [118, 0], [128, 0], [132, 8, 'out'], [140, 0], [191, 0]]),
  nearFoot: track([[0, [618, 716, 0]], [12, [618, 716, 0]], [22, [634, 672, 10], 'out'], [30, [700, 706, 24]], [34, [736, 742, 10]]]),
  farFoot: [560, 716, 0],
  airNear: track([[112, [26, 74, 30]], [120, [22, 80, 22]], [126, [30, 136, 4], 'out'], [128, [30, 148, 0], 'in']]),
  airFar: track([[112, [-18, 70, 22]], [120, [-20, 76, 16]], [126, [-26, 134, 4], 'out'], [128, [-30, 148, 0], 'in']]),
  landNear: [612, 716, 0], landFar: [552, 716, 0],
  nearArm: track([[0, [-6, 14]], [10, [-6, 14]], [22, [-48, 30]], [30, [-30, 40]], [36, [-40, 36]], [58, [-20, 40]], [96, [-18, 42]],
    [98, [8, 70], 'out'], [106, [10, 72], 'out'], [110, [95, 10], 'out'], [118, [88, 28]], [126, [70, 30]], [133, [62, 30], 'out'],
    [144, [62, 30]], [149, [93, -4], 'out'], [166, [95, -6]], [178, [22, 20]], [191, [10, 18]]]),
  farArm: track([[0, [4, 16]], [10, [6, 16]], [22, [62, -10]], [30, [82, -6]], [36, [72, 0]], [58, [42, 14]], [96, [42, 14]],
    [98, [26, 64], 'out'], [106, [30, 66], 'out'], [110, [150, -10], 'out'], [118, [160, -20]], [126, [110, 0]], [133, [-30, 20], 'out'],
    [160, [-12, 20]], [178, [0, 16]], [191, [2, 16]]]),
  lookEarly: track([[0, [0.2, 0.1]], [2, [0.55, 0.9], 'out'], [30, [0.6, 0.9]], [36, [0.45, 1]], [58, [0.3, 1]], [64, [0.15, 1]], [96, [0.15, 1]]]),
  lid: track([[0, 0], [66, 0], [68, 1, 'in'], [70, 1], [73, 0, 'out'], [182, 0], [184, 0.9, 'in'], [188, 0, 'out']]),
  eyeScale: track([[0, 1], [96, 1], [98, 1.42, 'out'], [100, 1.33], [128, 1.3], [133, 1.2], [150, 1.28], [166, 1.24], [184, 1.02], [191, 1]]),
  brows: track([[0, [0, 0, 0, 0]], [8, [-1, 0.25, -1, 0.25]], [60, [-1, 0.2, -1, 0.2]], [64, [-4, -0.55, 4, 0.1]], [96, [-4, -0.55, 4, 0.1]],
    [98, [10, 0.2, 10, 0.2], 'out'], [128, [9, 0.3, 9, 0.3]], [140, [8, 0.6, 8, 0.6]], [168, [8, 0.6, 8, 0.6]], [182, [3, 0.2, 3, 0.2]], [191, [2, 0.1, 2, 0.1]]])
};
/* Mouth: step keys [frame, shape, open].  VO block 126–159 is timed to the TEMP scratch line
   (starts at local frame 124; bursts measured at 0.09/0.39/0.69/0.98/1.19 s). Re-time to the real narration. */
const VO_START = 124;
const MOUTH = stepTrack([[0, 'neutral', 0], [8, 'tongue', 1], [44, 'neutral', 0], [62, 'hmm', 1], [97, 'O', 0.45], [104, 'O', 0.7],
  [110, 'O', 1], [120, 'O', 0.8],
  [126, 'ah', 1], [130, 'O', 0.35], [133, 'ah', 1], [137, 'O', 0.35], [141, 'ah', 1], [145, 'O', 0.4],
  [147, 'ah', 1], [150, 'ee', 0.8], [152, 'ah', 1], [155, 'oo', 1], [159, 'O', 0.6],
  [166, 'O', 0.35], [172, 'neutral', 0], [178, 'smile', 0.5], [184, 'smile', 1]]);

/* ---------------- ALLIGATOR / ANT / FX keys ---------------- */
const G = {
  sink: track([[0, 0], [36, 0], [42, 8, 'out'], [50, 5], [58, 6], [96, 6], [104, 9], [108, 9], [114, -3, 'out'], [122, 1], [132, 0]]),
  lift: track([[0, 0], [86, 0], [100, -5], [191, -5]]),
  lidN: track([[0, 1], [80, 1], [83, 0, 'out']]),
  lidF: track([[0, 1], [83, 1], [86, 0, 'out']]),
  openN: track([[0, 0], [80, 0], [84, 1.2, 'out'], [88, 0.95], [91, 1]]),
  openF: track([[0, 0], [83, 0], [87, 1.2, 'out'], [91, 0.95], [94, 1]]),
  lowerLid: track([[0, 0], [166, 0], [180, 0.38]]),
  grin: track([[0, 0], [160, 0], [178, 1, 'out']])
};
const ANT = {
  crouch: track([[0, 0], [81, 0], [83, 1, 'out'], [96, 1], [120, 0.6], [160, 0.3], [176, 0]]),
  alert: track([[0, 0], [81, 0], [83, 1, 'out'], [150, 1], [166, 0.2], [191, 0]])
};
const RIPPLES = [[36, CONTACT_X, 1], [44, CONTACT_X, 0.8], [108, CONTACT_X, 0.9], [96, 1400, 0.45]];

/* ---------------- state evaluation ---------------- */
function gatorState(f) {
  const g = stepF(f);
  return { sink: G.sink(g), lift: G.lift(g), lidN: G.lidN(f), lidF: G.lidF(f), openN: G.openN(f), openF: G.openF(f),
    lowerLid: G.lowerLid(g), grin: G.grin(g) };
}
function gTop(x, gs) { return baseTopY(x) + gs.sink + gs.lift * sm(1150, 1260, x); }
function logFoot(f) {
  const gs = gatorState(f), y = gTop(CONTACT_X, gs);
  const a = Math.atan2(gTop(CONTACT_X + 20, gs) - gTop(CONTACT_X - 20, gs), 40) * 180 / Math.PI;
  return [CONTACT_X, y, a];
}
function astroState(f) {
  const a = stepF(f);
  const s = { hip: A.hip(a), lean: A.lean(a), squash: A.squash(a), tilt: A.tilt(a), shUp: A.shoulderUp(a), hDrop: A.helmetDrop(a),
    na: A.nearArm(a), fa: A.farArm(a), lid: A.lid(f), eyeScale: A.eyeScale(a), brows: A.brows(a) };
  // feet: planted → log contact (sole stays attached, rides the sink) → airborne (hip-relative) → landed
  if (a < 36) { s.nf = A.nearFoot(a); if (a > 34) { const L = logFoot(36); s.nf = A.nearFoot(34).map((v, i) => lerp(v, L[i], (a - 34) / 2)); } }
  else if (a < 108) s.nf = logFoot(a);
  else if (a < 128) s.nf = airFoot(a, s.hip, A.airNear, logFoot(107));
  else s.nf = A.landNear;
  if (a < 108) s.ff = A.farFoot; else if (a < 128) s.ff = airFoot(a, s.hip, A.airFar, A.farFoot); else s.ff = A.landFar;
  const m = MOUTH(f); s.mouth = m[1]; s.mo = m[2];
  return s;
}
function airFoot(a, hip, tr, startFoot) {
  const rel = tr(a);
  let p = [hip[0] + rel[0], hip[1] + rel[1], rel[2]];
  if (a < 112) { const t = E.out((a - 108) / 4); p = startFoot.map((v, i) => lerp(v, p[i], t)); }
  return p;
}

/* ---------------- drawing helpers ---------------- */
let UID = 0; const uid = p => p + (UID++);
function limb(points, w, fill, shade, olw = 5.5) {
  const d = 'M' + points.map(pt).join(' L');
  return `<path d="${d}" fill="none" stroke="${C.ol}" stroke-width="${w + olw * 2}" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="${d}" fill="none" stroke="${shade}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="${d}" fill="none" stroke="${fill}" stroke-width="${w * 0.62}" stroke-linecap="round" stroke-linejoin="round" transform="translate(-3.5,-3.5)"/>`;
}
function ik(hip, ankle, L1, L2) {
  let dx = ankle[0] - hip[0], dy = ankle[1] - hip[1], d = Math.hypot(dx, dy);
  const max = L1 + L2 - 0.5; let clamped = false;
  if (d > max) { clamped = true; ankle = [hip[0] + dx / d * max, hip[1] + dy / d * max]; dx = ankle[0] - hip[0]; dy = ankle[1] - hip[1]; d = max; }
  const th = Math.atan2(dy, dx), al = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
  return { knee: [hip[0] + L1 * Math.cos(th - al), hip[1] + L1 * Math.sin(th - al)], ankle, clamped };
}
const ANKLE_OFF = [-6, -24];
function boot(sole, ang, far) {
  const b = far ? C.boot2 : C.boot;
  return `<g transform="translate(${pt(sole)}) rotate(${n1(ang)})">` +
    `<path d="M-26 0 L30 0 Q42 0 42 -11 Q42 -25 25 -29 L-3 -33 Q-24 -34 -27 -18 Z" fill="${b}" stroke="${C.ol}" stroke-width="5.5" stroke-linejoin="round"/>` +
    `<path d="M-24 -7 L39 -7" stroke="${C.boot2}" stroke-width="6" stroke-linecap="round" opacity="${far ? 0.5 : 0.9}"/>` +
    `<path d="M-22 -26 Q-6 -31 14 -27" fill="none" stroke="${C.ol}" stroke-width="3.5" stroke-linecap="round"/></g>`;
}
function glove(p, ang, far) {
  const g = far ? C.boot2 : C.glove;
  return `<g transform="translate(${pt(p)}) rotate(${n1(-ang)})"><ellipse cx="0" cy="8" rx="15" ry="16" fill="${g}" stroke="${C.ol}" stroke-width="5"/>` +
    `<ellipse cx="11" cy="2" rx="6" ry="8" fill="${g}" stroke="${C.ol}" stroke-width="4"/></g>`;
}
function star(cx, cy, r, fill) {
  let d = '';
  for (let i = 0; i < 10; i++) { const rr = i % 2 ? r * 0.48 : r, a = -Math.PI / 2 + i * Math.PI / 5; d += (i ? 'L' : 'M') + n1(cx + rr * Math.cos(a)) + ' ' + n1(cy + rr * Math.sin(a)); }
  return `<path d="${d}Z" fill="${fill}" stroke="${C.ol}" stroke-width="3.5" stroke-linejoin="round"/>`;
}

/* ---------------- background plates ---------------- */
function background() {
  let s = `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.skyTop}"/><stop offset="0.62" stop-color="${C.skyBot}"/></linearGradient>` +
    `<linearGradient id="subTint" gradientUnits="userSpaceOnUse" x1="0" y1="${WL}" x2="0" y2="${WL + 30}"><stop offset="0" stop-color="${C.water}" stop-opacity="0.72"/><stop offset="1" stop-color="${C.water}" stop-opacity="1"/></linearGradient>` +
    `<linearGradient id="wat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.water}"/><stop offset="1" stop-color="${C.water2}"/></linearGradient></defs>`;
  s += `<rect width="${W}" height="${H}" fill="url(#sky)"/>`;
  // clouds (flat, irregular)
  s += `<path d="M1180 170 q20 -42 70 -30 q30 -40 84 -12 q52 -14 62 34 q38 6 26 38 l-258 0 q-30 -12 16 -30z" fill="${C.cloud}" opacity="0.9"/>`;
  s += `<path d="M260 120 q16 -30 52 -22 q26 -30 66 -6 q40 -8 44 26 q26 6 16 28 l-196 0 q-22 -10 18 -26z" fill="${C.cloud}" opacity="0.8"/>`;
  // far tree line — low contrast
  let d = 'M0 660 ';
  const bumps = [[0, 540], [90, 500], [190, 528], [300, 470], [420, 512], [540, 486], [660, 520], [790, 470], [910, 506], [1040, 476], [1170, 516], [1300, 480], [1420, 520], [1540, 478], [1680, 508], [1800, 470], [1920, 500]];
  bumps.forEach((b, i) => { if (i === 0) d += `L${b[0]} ${b[1]} `; else { const p = bumps[i - 1]; d += `Q${(p[0] + b[0]) / 2} ${Math.min(p[1], b[1]) - 46} ${b[0]} ${b[1]} `; } });
  s += `<path d="${d}L1920 660 Z" fill="${C.farTree}"/>`;
  s += `<path d="M0 640 Q160 590 330 620 Q520 580 700 616 Q900 584 1100 612 Q1320 580 1520 610 Q1720 586 1920 606 L1920 680 L0 680Z" fill="${C.farTree2}"/>`;
  // trunks
  [[150, 560], [470, 556], [1010, 552], [1610, 560]].forEach(([x, y]) => { s += `<path d="M${x} ${y} q-6 50 -4 100 l18 0 q-2 -50 -6 -100z" fill="${C.farTree2}" opacity="0.9"/>`; });
  // far bank
  s += `<path d="M0 676 Q300 660 640 672 Q1000 664 1300 670 Q1650 660 1920 668 L1920 ${WL} L0 ${WL}Z" fill="${C.farBank}"/>`;
  // reeds on far bank
  for (let i = 0; i < 26; i++) { const x = 760 + i * 44 + (i % 3) * 9, h = 34 + (i * 37 % 30); s += `<path d="M${x} 676 q${(i % 2 ? 4 : -4)} ${-h / 2} ${(i % 2 ? 2 : -3)} ${-h}" stroke="${C.reed}" stroke-width="4" fill="none" stroke-linecap="round"/>`; }
  // water
  s += `<rect x="0" y="${WL - 96}" width="${W}" height="${H}" fill="url(#wat)"/>`;
  s += `<rect x="0" y="${WL - 96}" width="${W}" height="70" fill="${C.water}" opacity="0.35"/>`;
  // static water streaks
  [[880, 850, 90], [1180, 905, 120], [1620, 840, 70], [300, 980, 110], [1450, 1010, 140], [760, 1040, 80], [1720, 950, 90], [1000, 700, 60], [1500, 730, 80]].forEach(([x, y, l]) => {
    s += `<path d="M${x} ${y} l${l} 0" stroke="${C.waterHi}" stroke-width="5" stroke-linecap="round" opacity="0.75"/>`; });
  // lily pads
  [[1260, 960, 1], [1060, 880, 0.7], [1780, 1010, 1.1], [420, 1010, 0.9]].forEach(([x, y, k]) => {
    s += `<g transform="translate(${x},${y}) scale(${k})"><path d="M0 0 m-46 0 a46 15 0 1 0 92 0 a46 15 0 1 0 -92 0z M0 0 L40 -6 L38 6 Z" fill="${C.lily}" stroke="${C.lily2}" stroke-width="4" fill-rule="evenodd"/></g>`; });
  s += `<g transform="translate(1270,948)"><path d="M0 0 q-14 -4 -10 -18 q8 6 10 10 q2 -14 10 -16 q4 14 -2 18 q10 -4 14 4 q-10 6 -22 2z" fill="${C.flower}" stroke="${C.ol}" stroke-width="2.5" opacity="0.95"/></g>`;
  // floating ship, far right (compact cream pod, coral fins, round window, buoyant hull)
  s += ship(1622, 668, 0.5, 9);
  return s;
}
function ship(x, y, k, rot) {
  return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${k})">` +
    `<path d="M-70 40 L-112 92 L-60 80Z" fill="${C.fin}" stroke="${C.ol}" stroke-width="6" stroke-linejoin="round"/>` +
    `<path d="M70 40 L112 92 L60 80Z" fill="${C.fin}" stroke="${C.ol}" stroke-width="6" stroke-linejoin="round"/>` +
    `<path d="M0 -130 C70 -110 92 -10 78 70 Q0 104 -78 70 C-92 -10 -70 -110 0 -130Z" fill="${C.ship}" stroke="${C.ol}" stroke-width="6"/>` +
    `<path d="M40 -100 C76 -60 84 10 74 66 Q40 82 24 84 C52 30 54 -40 40 -100Z" fill="${C.ship2}"/>` +
    `<path d="M0 -130 C-30 -122 -50 -100 -58 -76 L58 -76 C50 -100 30 -122 0 -130Z" fill="${C.fin}" stroke="${C.ol}" stroke-width="6" stroke-linejoin="round"/>` +
    `<circle cx="0" cy="-16" r="34" fill="${C.win}" stroke="${C.ol}" stroke-width="7"/>` +
    `<path d="M-18 -30 q10 -12 26 -10" stroke="${C.visorHi}" stroke-width="7" fill="none" stroke-linecap="round"/>` +
    `<rect x="-100" y="62" width="200" height="90" fill="${C.water}" opacity="0.82"/>` +
    `<path d="M-96 64 q48 -8 96 0 q48 8 96 0" stroke="${C.waterHi}" stroke-width="6" fill="none"/></g>`;
}
function island() {
  let s = '';
  // bank face down into water
  s += `<path d="M-20 726 Q300 736 640 724 Q690 726 712 752 Q726 774 732 ${WL + 30} L-20 ${WL + 30}Z" fill="${C.soil}" stroke="${C.ol}" stroke-width="6" stroke-linejoin="round"/>`;
  s += `<path d="M-20 750 Q300 760 650 748 Q700 760 716 ${WL + 30} L-20 ${WL + 30}Z" fill="${C.soil2}"/>`;
  // grass top surface
  s += `<path d="M-20 668 Q120 652 300 660 Q480 652 600 666 Q668 676 690 704 Q700 722 676 730 Q480 742 280 736 Q100 740 -20 734Z" fill="${C.grass}" stroke="${C.ol}" stroke-width="6" stroke-linejoin="round"/>`;
  s += `<path d="M-20 712 Q200 724 420 718 Q600 716 690 708 Q700 722 676 730 Q480 742 280 736 Q100 740 -20 734Z" fill="${C.grass2}"/>`;
  // tufts (back edge & front edge) – kept sparse: foreground stays clean
  [[40, 664], [170, 656], [360, 660], [520, 658], [96, 732], [300, 738], [470, 736]].forEach(([x, y], i) => {
    s += `<path d="M${x} ${y} q4 -20 10 -26 q0 16 4 22 q6 -18 14 -22 q-4 14 -2 26" fill="${i < 4 ? C.grass2 : C.grass}" stroke="${C.ol}" stroke-width="3.5" stroke-linejoin="round"/>`; });
  // submerged tint
  s += `<rect x="-20" y="${WL}" width="760" height="40" fill="url(#subTint)"/>`;
  s += `<path d="M-20 ${WL} L736 ${WL}" stroke="${C.waterHi}" stroke-width="5"/>`;
  return s;
}

/* ---------------- ripples ---------------- */
function ripples(f, front) {
  let s = '';
  for (const [f0, x, k] of RIPPLES) {
    const t = (f - f0) / 44; if (t < 0 || t > 1) continue;
    for (let r = 0; r < 2; r++) {
      const tt = t - r * 0.18; if (tt < 0) continue;
      const rx = (14 + 240 * E.out(tt)) * k, ry = rx * 0.17, op = (1 - tt) * 0.95;
      s += `<ellipse cx="${x}" cy="${WL + 4}" rx="${n1(rx)}" ry="${n1(ry)}" fill="none" stroke="${C.ripple}" stroke-width="${n1(2 + 4 * (1 - tt))}" opacity="${n1(op * 100) / 100}" clip-path="url(#${front ? 'clipFront' : 'clipBack'})"/>`;
    }
  }
  return s;
}

/* ---------------- ALLIGATOR ---------------- */
function gatorEye(cx, baseY, lid, open, look, lowerLid, k) {
  const t = clamp(open, 0, 1.3);
  const rx = lerp(25, 37, t) * k, up = lerp(13, 40, t) * k;
  const ex = cx, ey = baseY - up * 0.5, erx = rx * 0.74, ery = up * 0.56;
  const id = uid('ge');
  let s = `<defs><clipPath id="${id}"><ellipse cx="${n1(ex)}" cy="${n1(ey)}" rx="${n1(erx)}" ry="${n1(ery)}"/></clipPath></defs>`;
  s += `<path d="M${n1(cx - rx)} ${n1(baseY + 4)} A${n1(rx)} ${n1(up)} 0 0 1 ${n1(cx + rx)} ${n1(baseY + 4)} Z" fill="${C.gator}"/>`;
  s += `<path d="M${n1(cx - rx)} ${n1(baseY + 4)} A${n1(rx)} ${n1(up)} 0 0 1 ${n1(cx + rx)} ${n1(baseY + 4)}" fill="none" stroke="${C.ol}" stroke-width="5.5" stroke-linecap="round"/>`;
  if (lid < 0.999) {
    const ir = erx * 0.58, px = ex + look[0] * erx * 0.38, py = ey + look[1] * ery * 0.36;
    s += `<g clip-path="url(#${id})"><rect x="${n1(ex - erx)}" y="${n1(ey - ery)}" width="${n1(erx * 2)}" height="${n1(ery * 2)}" fill="${C.eyeW}"/>` +
      `<circle cx="${n1(px)}" cy="${n1(py)}" r="${n1(ir)}" fill="${C.iris}" stroke="${C.ol}" stroke-width="2.5"/>` +
      `<circle cx="${n1(px + look[0] * 2)}" cy="${n1(py + look[1] * 2)}" r="${n1(ir * 0.55)}" fill="${C.pupil}"/>` +
      `<circle cx="${n1(px - ir * 0.3)}" cy="${n1(py - ir * 0.35)}" r="${n1(ir * 0.22)}" fill="#fff"/>`;
    const ly = ey - ery + lid * ery * 2;   // upper lid
    s += `<path d="M${n1(ex - erx - 2)} ${n1(ey - ery - 2)} L${n1(ex + erx + 2)} ${n1(ey - ery - 2)} L${n1(ex + erx + 2)} ${n1(ly)} Q${n1(ex)} ${n1(ly + 7 * (1 - lid))} ${n1(ex - erx - 2)} ${n1(ly)}Z" fill="${C.gator}"/>`;
    if (lid > 0.02) s += `<path d="M${n1(ex - erx)} ${n1(ly)} Q${n1(ex)} ${n1(ly + 7 * (1 - lid))} ${n1(ex + erx)} ${n1(ly)}" stroke="${C.ol}" stroke-width="3.5" fill="none"/>`;
    if (lowerLid > 0.01) { const by = ey + ery - lowerLid * ery * 2;
      s += `<path d="M${n1(ex - erx - 2)} ${n1(ey + ery + 2)} L${n1(ex - erx - 2)} ${n1(by + 6)} Q${n1(ex)} ${n1(by - 8)} ${n1(ex + erx + 2)} ${n1(by + 6)} L${n1(ex + erx + 2)} ${n1(ey + ery + 2)}Z" fill="${C.gator}"/>` +
        `<path d="M${n1(ex - erx)} ${n1(by + 6)} Q${n1(ex)} ${n1(by - 8)} ${n1(ex + erx)} ${n1(by + 6)}" stroke="${C.ol}" stroke-width="3.5" fill="none"/>`; }
    s += `</g><ellipse cx="${n1(ex)}" cy="${n1(ey)}" rx="${n1(erx)}" ry="${n1(ery)}" fill="none" stroke="${C.ol}" stroke-width="3.5"/>`;
  } else {
    // closed: reads as a knot on a log (eyes hidden until the reveal)
    s += `<path d="M${n1(cx - rx * 0.55)} ${n1(baseY - up * 0.35)} Q${n1(cx)} ${n1(baseY - up * 0.05)} ${n1(cx + rx * 0.55)} ${n1(baseY - up * 0.35)}" stroke="${C.gator2}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  }
  return s;
}
function gatorLook(f, gs, astro) {
  if (f < 86) return [0, -0.35];
  const eye = [1268, gTop(1268, gs) - 20];
  const boot = astro.nf;
  const helm = astro._helm || [astro.hip[0], astro.hip[1] - 200];
  const target = f < 100 ? boot : helm;
  let dx = target[0] - eye[0], dy = target[1] - eye[1]; const d = Math.hypot(dx, dy); dx /= d; dy /= d;
  const t = E.io(clamp((f - 86) / 8));
  return [lerp(0, dx, t), lerp(-0.35, dy, t)];
}
function gator(f, astro, sil) {
  const gs = gatorState(f);
  const pts = G_BASE.map(([x, y]) => [x, y + gs.sink + gs.lift * sm(1150, 1260, x)]);
  const body = 'M' + pts.map(pt).join(' L') + ` L1540 ${WL + 36} Q1060 ${WL + 52} 600 ${WL + 36} Z`;
  const topLine = 'M' + pts.map(pt).join(' L');
  const bid = uid('gb');
  let s = `<defs><clipPath id="${bid}"><path d="${body}"/></clipPath></defs>`;
  // back ridges (the rounded bumps he grips later)
  for (const x of [800, 868, 936, 1004, 1072]) {
    const y = gTop(x, gs) + 3;
    s += `<ellipse cx="${x}" cy="${n1(y)}" rx="21" ry="12" fill="${C.gator}" stroke="${C.ol}" stroke-width="5"/>` +
      `<ellipse cx="${x - 5}" cy="${n1(y - 4)}" rx="9" ry="4" fill="${C.gatorHi}"/>`;
  }
  // nostril bump
  const ny = gTop(1528, gs) + 2;
  s += `<ellipse cx="1528" cy="${n1(ny)}" rx="16" ry="11" fill="${C.gator}" stroke="${C.ol}" stroke-width="5"/>`;
  s += `<path d="${body}" fill="${C.gator2}"/>`;
  s += `<g clip-path="url(#${bid})"><path d="${body}" fill="${C.gator}" transform="translate(-6,-16)"/>`;
  s += `<path d="${topLine}" fill="none" stroke="${C.gatorHi}" stroke-width="6" transform="translate(0,9)" opacity="0.85"/>`;
  // log-like spots
  [[700, 764, 16], [860, 750, 22], [990, 742, 18], [1120, 750, 14], [1240, 734, 12], [1420, 734, 10]].forEach(([x, y, r]) => {
    s += `<ellipse cx="${x}" cy="${n1(y + gs.sink + gs.lift * sm(1150, 1260, x))}" rx="${r}" ry="${n1(r * 0.45)}" fill="${C.gatorSpot}"/>`; });
  s += `<circle cx="1534" cy="${n1(ny - 2)}" r="3.5" fill="${C.ol}"/>`;
  s += `</g>`;
  s += `<path d="${topLine}" fill="none" stroke="${C.ol}" stroke-width="6" stroke-linejoin="round"/>`;
  // mouth / grin — unfolds from the back corner first, then the snout line bows, then teeth
  const g = gs.grin, g1 = clamp(g / 0.5), g2 = clamp((g - 0.25) / 0.75), g3 = clamp((g - 0.5) / 0.5);
  const sk = gs.sink + gs.lift * 0.9;
  const Cx = 1336 - 14 * g1, Cy = 742 - 20 * g1 + sk, Tx = 1542, Ty = 748 + gs.sink;
  const midY = 746 + 12 * g2 + sk;
  const mouth = `M${n1(Cx)} ${n1(Cy)} C${n1(Cx + 40)} ${n1(Cy + 6 + 12 * g1)} ${n1(1440)} ${n1(midY + 6 * g2)} ${n1(Tx)} ${n1(Ty)}`;
  if (g3 > 0) {
    const low = `C${n1(1440)} ${n1(midY + 6 * g2 + 14 * g3)} ${n1(Cx + 40)} ${n1(Cy + 8 + 16 * g1 + 6 * g3)} ${n1(Cx)} ${n1(Cy)}`;
    s += `<path d="${mouth} ${low}Z" fill="${C.mouthIn}"/>`;
    for (let i = 0; i < 6; i++) {
      const u = 0.18 + i * 0.13, x = lerp(Cx + 24, Tx - 14, u), y = lerp(Cy + 10, Ty, u) + Math.sin(u * Math.PI) * (10 * g2) + 2;
      s += `<path d="M${n1(x - 6)} ${n1(y - 2)} q6 ${n1(11 * g3)} 12 0z" fill="${C.tooth}" stroke="${C.ol}" stroke-width="2.5" stroke-linejoin="round"/>`;
    }
  }
  const reveal = clamp((f - 80) / 10);   // before the eyes open the mouth reads as a bark crack
  s += `<path d="${mouth}" fill="none" stroke="${reveal < 1 ? C.gator2 : C.ol}" stroke-width="${n1(3.5 + 2 * reveal)}" stroke-linecap="round"/>`;
  if (reveal > 0 && reveal < 1) s += `<path d="${mouth}" fill="none" stroke="${C.ol}" stroke-width="5.5" stroke-linecap="round" opacity="${n1(reveal)}"/>`;
  if (g1 > 0.3) s += `<path d="M${n1(Cx - 4)} ${n1(Cy - 10)} q-10 8 -4 20" fill="none" stroke="${C.ol}" stroke-width="4" stroke-linecap="round" opacity="${n1(clamp((g1 - 0.3) / 0.4))}"/>`;
  // eyes (far eye first, smaller & higher; near eye in front)
  const look = gatorLook(f, gs, astro);
  if (!sil) {
    s += gatorEye(1316, gTop(1316, gs) + 2, gs.lidF, gs.openF, look, gs.lowerLid, 1.08);
    s += gatorEye(1260, gTop(1260, gs) + 5, gs.lidN, gs.openN, look, gs.lowerLid, 1.25);
  } else {
    s += gatorEye(1316, gTop(1316, gs) + 2, 1, gs.openF, look, 0, 1.08);
    s += gatorEye(1260, gTop(1260, gs) + 5, 1, gs.openN, look, 0, 1.25);
  }
  // underwater tint over the submerged body
  s += `<g clip-path="url(#${bid})"><rect x="580" y="${WL}" width="1000" height="80" fill="url(#subTint)"/></g>`;
  s += `<path d="M640 ${WL} L1560 ${WL}" stroke="${C.waterHi}" stroke-width="5" stroke-linecap="round"/>`;
  return s;
}

/* ---------------- ANT (dark plum, 3 segments, 6 legs, curved antennae) ---------------- */
function antennaLag(f) {
  // deterministic spring driven by the helmet's vertical velocity (antennae lag & overlap)
  let x = 0, v = 0, prevY = null;
  for (let i = 0; i <= f; i++) {
    const hy = helmetCenter(astroState(i))[1];
    const vy = prevY === null ? 0 : hy - prevY; prevY = hy;
    v += -0.28 * x - 0.22 * v + vy * 0.9;
    x += v;
  }
  return clamp(x * 1.6, -45, 45);
}
function ant(f, k = 1) {
  const cr = ANT.crouch(f), al = ANT.alert(f), lag = antennaLag(f);
  const wob = f < 80 ? Math.sin(stepF(f) * 0.35) * 8 : 0;                // curious antenna wiggle (on twos)
  const bodyY = -9 + cr * 3;
  const legs = [[-8, -3], [0, -1], [8, -1]];
  let s = `<g transform="scale(${k})">`;
  legs.forEach(([x], i) => {
    s += `<path d="M${x} ${bodyY + 3} l${-5 + i * 2} ${6} l${-4} ${4 - cr}" stroke="${C.ant}" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    s += `<path d="M${x + 1} ${bodyY + 3} l${6 + i} ${5} l${3} ${5 - cr}" stroke="${C.ant}" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  });
  s += `<ellipse cx="-14" cy="${bodyY}" rx="11" ry="8" fill="${C.ant}"/><ellipse cx="-17" cy="${bodyY - 3}" rx="4" ry="2.5" fill="${C.antHi}"/>`;
  s += `<ellipse cx="0" cy="${bodyY - 1}" rx="6" ry="5" fill="${C.ant}"/>`;
  s += `<circle cx="12" cy="${bodyY - 5}" r="7.5" fill="${C.ant}"/>`;
  s += `<circle cx="15" cy="${bodyY - 7}" r="3.2" fill="#fff"/><circle cx="${16 + al}" cy="${bodyY - 7}" r="1.7" fill="${C.ol}"/>`;
  for (const side of [0, 1]) {
    const base = [13 + side * 3, bodyY - 11];
    const ang = (side ? 18 : 2) - al * 22 + lag + wob * (side ? 1 : -0.6);
    const tip = rp(base, ang, [6, -18 - al * 4]);
    const mid = rp(base, ang - 10, [10, -10]);
    s += `<path d="M${pt(base)} Q${pt(mid)} ${pt(tip)}" stroke="${C.ant}" stroke-width="2.6" fill="none" stroke-linecap="round"/><circle cx="${n1(tip[0])}" cy="${n1(tip[1])}" r="2.4" fill="${C.ant}"/>`;
  }
  return s + '</g>';
}

/* ---------------- ASTRONAUT ---------------- */
const TH = 122, L1 = 76, L2 = 74, UA = 48, FA = 44;
function helmetCenter(s) {
  const top = -TH * s.squash;
  const neck = rp(s.hip, s.lean, [4, top + 4]);
  return rp(neck, s.lean + s.tilt, [6, -66 + s.hDrop]);
}
function mouthSVG(shape, o) {
  const x = 24, y = 34;
  switch (shape) {
    case 'tongue': return `<path d="M${x - 9} ${y} Q${x} ${y + 3} ${x + 9} ${y - 1}" stroke="${C.ol}" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M${x + 4} ${y + 1} q5 7 10 -1" fill="${C.tongue}" stroke="${C.ol}" stroke-width="2.5"/>`;
    case 'hmm': return `<path d="M${x - 8} ${y + 1} q4 -3 8 0 q4 3 8 -1" stroke="${C.ol}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
    case 'smile': return `<path d="M${x - 11} ${y - 2} Q${x} ${y + 6 + 5 * o} ${x + 12} ${y - 3}" stroke="${C.ol}" stroke-width="3.8" fill="none" stroke-linecap="round"/>`;
    case 'O': { const rx = 4 + 4 * o, ry = 5 + 7 * o; return `<ellipse cx="${x}" cy="${y + 2}" rx="${n1(rx)}" ry="${n1(ry)}" fill="${C.mouthIn}" stroke="${C.ol}" stroke-width="3"/><ellipse cx="${x}" cy="${n1(y + 2 + ry * 0.55)}" rx="${n1(rx * 0.6)}" ry="${n1(ry * 0.3)}" fill="${C.tongue}"/>`; }
    case 'ah': { const h = 8 + 14 * o; return `<path d="M${x - 12} ${y - 3} L${x + 12} ${y - 3} Q${x + 12} ${y - 3 + h} ${x} ${y - 3 + h} Q${x - 12} ${y - 3 + h} ${x - 12} ${y - 3}Z" fill="${C.mouthIn}" stroke="${C.ol}" stroke-width="3" stroke-linejoin="round"/><rect x="${x - 9}" y="${y - 2}" width="18" height="3.5" rx="1.5" fill="${C.tooth}"/><ellipse cx="${x}" cy="${n1(y - 3 + h * 0.8)}" rx="7" ry="${n1(h * 0.18)}" fill="${C.tongue}"/>`; }
    case 'ee': return `<path d="M${x - 13} ${y - 2} Q${x} ${y + 10} ${x + 13} ${y - 2}Z" fill="${C.mouthIn}" stroke="${C.ol}" stroke-width="3" stroke-linejoin="round"/><path d="M${x - 10} ${y - 1} L${x + 10} ${y - 1}" stroke="${C.tooth}" stroke-width="3.5" stroke-linecap="round"/>`;
    case 'oo': return `<ellipse cx="${x + 1}" cy="${y + 1}" rx="5.5" ry="7" fill="${C.mouthIn}" stroke="${C.ol}" stroke-width="3.2"/>`;
    default: return `<path d="M${x - 8} ${y} Q${x} ${y + 4} ${x + 8} ${y - 1}" stroke="${C.ol}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
  }
}
function face(s, look) {
  const es = s.eyeScale, [r1, a1, r2, a2] = s.brows;
  let out = '';
  // eyes
  [[4, 4, 9.5, 12.5, r1, a1, 1], [41, 2, 8.6, 11.8, r2, a2, -1]].forEach(([ex, ey, rx, ry, br, ba, inner], i) => {
    rx *= es; ry *= es;
    const id = uid('ae');
    const pr = 5.8 / Math.pow(es, 1.1), px = ex + look[0] * rx * 0.45, py = ey + look[1] * ry * 0.42;
    out += `<defs><clipPath id="${id}"><ellipse cx="${ex}" cy="${ey}" rx="${n1(rx)}" ry="${n1(ry)}"/></clipPath></defs>`;
    out += `<g clip-path="url(#${id})"><rect x="${n1(ex - rx)}" y="${n1(ey - ry)}" width="${n1(rx * 2)}" height="${n1(ry * 2)}" fill="#fff"/>` +
      `<circle cx="${n1(px)}" cy="${n1(py)}" r="${n1(pr)}" fill="${C.ol}"/><circle cx="${n1(px - pr * 0.35)}" cy="${n1(py - pr * 0.4)}" r="${n1(pr * 0.32)}" fill="#fff"/>`;
    if (s.lid > 0.02) { const ly = ey - ry + s.lid * ry * 2; out += `<rect x="${n1(ex - rx - 1)}" y="${n1(ey - ry - 1)}" width="${n1(rx * 2 + 2)}" height="${n1(ly - (ey - ry) + 1)}" fill="${C.skin}"/><path d="M${n1(ex - rx)} ${n1(ly)} Q${ex} ${n1(ly + 3)} ${n1(ex + rx)} ${n1(ly)}" stroke="${C.ol}" stroke-width="3" fill="none"/>`; }
    out += `</g><ellipse cx="${ex}" cy="${ey}" rx="${n1(rx)}" ry="${n1(ry)}" fill="none" stroke="${C.ol}" stroke-width="2.8"/>`;
    // brow: inner end raises with positive angle (worry), drops with negative (suspicion)
    const by = ey - ry - 6 - br;
    const xi = ex + inner * 8, xo = ex - inner * 8;
    out += `<path d="M${n1(xo)} ${n1(by + ba * 2)} Q${ex} ${n1(by - 3)} ${n1(xi)} ${n1(by - ba * 6)}" stroke="${C.ol}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  });
  out += `<ellipse cx="-7" cy="24" rx="9" ry="6" fill="${C.cheek}" opacity="0.75"/><ellipse cx="52" cy="22" rx="8" ry="5.5" fill="${C.cheek}" opacity="0.75"/>`;
  out += `<ellipse cx="25" cy="18" rx="6.5" ry="5.5" fill="${C.nose}" stroke="${C.ol}" stroke-width="2.4"/><circle cx="23" cy="16" r="1.8" fill="#fff" opacity="0.8"/>`;
  out += mouthSVG(s.mouth, s.mo);
  return out;
}
function astronaut(f, sil) {
  const s = astroState(f);
  const top = -TH * s.squash;
  const L = p => rp(s.hip, s.lean, p);
  const hipN = L([8, -2]), hipF = L([-10, -4]);
  const shN = L([14, top + 24 - s.shUp * -1]), shF = L([-22, top + 26 - s.shUp * -1]);
  // shoulders raise with tension (shUp negative = raised)
  shN[1] += s.shUp; shF[1] += s.shUp;
  const hc = helmetCenter(s); s._helm = hc;
  const ankN = rp(s.nf, s.nf[2], ANKLE_OFF), ankF = rp(s.ff, s.ff[2], ANKLE_OFF);
  const legN = ik(hipN, ankN, L1, L2), legF = ik(hipF, ankF, L1, L2);
  const soleFrom = (leg, foot) => leg.clamped ? [foot[0] + leg.ankle[0] - (rp(foot, foot[2], ANKLE_OFF))[0], foot[1] + leg.ankle[1] - (rp(foot, foot[2], ANKLE_OFF))[1]] : foot;
  const soleN = soleFrom(legN, s.nf), soleF = soleFrom(legF, s.ff);
  const arm = (sh, [a, e]) => { const el = [sh[0] + dirA(a)[0] * UA, sh[1] + dirA(a)[1] * UA]; const wr = [el[0] + dirA(a + e)[0] * FA, el[1] + dirA(a + e)[1] * FA]; return { el, wr, ang: a + e }; };
  const aN = arm(shN, s.na), aF = arm(shF, s.fa);
  let o = '';
  // contact shadows (feet planted vs airborne)
  for (const sole of [soleN, soleF]) {
    const surf = sole[0] < 700 ? GROUND : gTop(sole[0], gatorState(f));
    const h = Math.max(0, surf - sole[1]); const k = clamp(1 - h / 220);
    if (k > 0) o += `<ellipse cx="${n1(sole[0] + 6)}" cy="${n1(surf + 1)}" rx="${n1(36 * k)}" ry="${n1(7 * k)}" fill="${C.ol}" opacity="${n1(0.22 * k * 100) / 100}"/>`;
  }
  // far arm, far leg
  o += limb([shF, aF.el, aF.wr], 32, C.suitFar, C.suitFar2) + glove(aF.wr, aF.ang, true);
  o += limb([hipF, legF.knee, legF.ankle], 44, C.suitFar, C.suitFar2) + boot(soleF, s.ff[2], true);
  // backpack + torso
  o += `<g transform="translate(${pt(s.hip)}) rotate(${n1(s.lean)})">`;
  o += `<rect x="-80" y="${n1(top + 16)}" width="34" height="${n1(TH * s.squash * 0.62)}" rx="10" fill="${C.suit2}" stroke="${C.ol}" stroke-width="5.5"/>`;
  const tid = uid('tor');
  const torso = `M-56 ${n1(top + 30)} Q-58 ${n1(top)} -20 ${n1(top - 2)} L22 ${n1(top - 2)} Q58 ${n1(top)} 56 ${n1(top + 30)} L54 -8 Q52 12 30 12 L-30 12 Q-54 12 -56 -8Z`;
  o += `<defs><clipPath id="${tid}"><path d="${torso}"/></clipPath></defs>`;
  o += `<path d="${torso}" fill="${C.suit2}"/><g clip-path="url(#${tid})"><path d="${torso}" fill="${C.suit}" transform="translate(-7,-6)"/>` +
    `<rect x="-60" y="-14" width="120" height="13" fill="${C.suit2}"/></g>`;
  o += `<path d="${torso}" fill="none" stroke="${C.ol}" stroke-width="5.5" stroke-linejoin="round"/>`;
  o += `<path d="M-54 -14 L54 -14" stroke="${C.ol}" stroke-width="3.5"/><rect x="-4" y="-19" width="16" height="12" rx="3" fill="${C.star}" stroke="${C.ol}" stroke-width="3"/>`;
  o += star(22, top + 44, 15, C.star);
  o += `</g>`;
  // near leg
  o += limb([hipN, legN.knee, legN.ankle], 44, C.suit, C.suit2) + boot(soleN, s.nf[2], false);
  // helmet + face + ant
  const look = f >= 98 ? (() => { const t = [1262, gTop(1262, gatorState(f)) - 16]; let dx = t[0] - hc[0], dy = t[1] - hc[1]; const d = Math.hypot(dx, dy); return [dx / d, dy / d]; })() : A.lookEarly(stepF(f));
  const rot = s.lean + s.tilt, hid = uid('hel'), wid = uid('win');
  o += `<g transform="translate(${pt(hc)}) rotate(${n1(rot)})">`;
  o += `<defs><clipPath id="${hid}"><circle r="86"/></clipPath><clipPath id="${wid}"><ellipse cx="20" cy="10" rx="57" ry="50"/></clipPath></defs>`;
  o += `<ellipse cx="-66" cy="14" rx="17" ry="27" fill="${C.suit2}" stroke="${C.ol}" stroke-width="5"/>`;
  o += `<circle r="86" fill="${C.suit2}"/><g clip-path="url(#${hid})"><circle r="86" cx="-8" cy="-8" fill="${C.suit}"/>` +
    `<ellipse cx="22" cy="-50" rx="64" ry="26" fill="${C.visor}" stroke="${C.ol}" stroke-width="5"/>` +
    `<path d="M-14 -62 Q12 -74 46 -68" stroke="${C.visorHi}" stroke-width="7" fill="none" stroke-linecap="round"/></g>`;
  o += `<circle r="86" fill="none" stroke="${C.ol}" stroke-width="6"/>`;
  o += `<ellipse cx="-56" cy="12" rx="9" ry="16" fill="${C.suit}" stroke="${C.ol}" stroke-width="4"/>`;
  o += `<ellipse cx="20" cy="10" rx="57" ry="50" fill="${C.skin}"/>`;
  o += `<g clip-path="url(#${wid})"><ellipse cx="66" cy="22" rx="18" ry="46" fill="${C.skin2}" opacity="0.55"/>` +
    `<path d="M-40 -34 Q-22 -48 4 -40 Q14 -52 34 -44 Q52 -52 70 -36 L78 -60 L-40 -60Z" fill="${C.hair}"/>` + face(s, look) + `</g>`;
  o += `<ellipse cx="20" cy="10" rx="57" ry="50" fill="none" stroke="${C.rim}" stroke-width="9"/><ellipse cx="20" cy="10" rx="62" ry="55" fill="none" stroke="${C.ol}" stroke-width="5"/>`;
  o += `<ellipse cx="20" cy="10" rx="52" ry="45" fill="none" stroke="${C.ol}" stroke-width="3" opacity="0.7"/>`;
  // ant rides on top of the helmet (rotates with it)
  o += `<g transform="translate(-14,-86) rotate(-8)">${ant(f, 1.35)}</g>`;
  o += `</g>`;
  // near arm on top
  o += limb([shN, aN.el, aN.wr], 32, C.suit, C.suit2) + glove(aN.wr, aN.ang, false);
  return { svg: o, state: s, legs: [legN, legF] };
}

/* ---------------- frame ---------------- */
function renderFrame(f, opts = {}) {
  UID = 0;
  const sil = opts.mode === 'silhouette';
  const astro = astronaut(f, sil);
  const astroS = astro.state;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`;
  s += `<defs><clipPath id="clipBack"><rect x="0" y="${WL - 60}" width="${W}" height="${H}"/></clipPath><clipPath id="clipFront"><rect x="0" y="${WL}" width="${W}" height="${H}"/></clipPath>` +
    `<clipPath id="aboveWL"><rect x="0" y="0" width="${W}" height="${WL}"/></clipPath>` +
    `<filter id="sil" x="-5%" y="-5%" width="110%" height="110%"><feFlood flood-color="${C.silInk}"/><feComposite in2="SourceAlpha" operator="in"/></filter></defs>`;
  const cam = `<g transform="translate(${W / 2} ${H / 2}) scale(${CAM.z}) translate(${-CAM.cx} ${-CAM.cy})">`;
  if (sil) {
    s += `<rect width="${W}" height="${H}" fill="${C.silBg}"/>` + cam + `<path d="M0 ${GROUND} L700 ${GROUND}" stroke="#CFC6B6" stroke-width="3"/><path d="M0 ${WL} L${W} ${WL}" stroke="#B9D9CF" stroke-width="3"/>`;
    s += `<g filter="url(#sil)"><g clip-path="url(#aboveWL)">${gator(f, astroS, true)}</g>${astro.svg}</g></g>`;
  } else {
    s += cam + background();
    s += ripples(f, false);
    s += gator(f, astroS, false);
    s += ripples(f, true);
    s += island();
    s += astro.svg + '</g>';
  }
  if (opts.counter) s += `<g font-family="Consolas, monospace" font-size="26"><rect x="24" y="1018" width="380" height="40" rx="8" fill="#000" opacity="0.45"/><text x="38" y="1046" fill="#fff">log test  f ${String(f).padStart(3, '0')}  ${(59 + f / 24).toFixed(2)}s</text></g>`;
  s += '</svg>';
  return s;
}
function legCheck(f) { const a = astronaut(f, false); return a.legs.map(l => l.clamped); }

return { W, H, FPS, FRAMES, renderFrame, legCheck, palette: C, VO_START };
}));
