/*  The Astronaut's Accidental Landing — Acting test: "The Mysterious Log"
    Episode clock 00:59–01:07  |  keyframes authored in 24 fps units (0–191), rendered at any fps  |  DESKTOP 1920x1080 (reel version: scene_log_v04_reel_backup.js)
    Deterministic: renderFrame(f) always returns the same SVG for the same frame.
    Shared by render_log.js (Node → PNG → MP4) and player.html (browser preview).
    Everything editable lives in PALETTE, the *_KEYS tables and VO_CUES below.          */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SceneLog = factory();
}(typeof self !== 'undefined' ? self : this, function () {
'use strict';
const TREES = (typeof module === 'object' && module.exports) ? require('./assets_trees.js') : self.TREES;
const SKY_URI = (typeof module === 'object' && module.exports) ? 'data:image/jpeg;base64,' + require('fs').readFileSync(require('path').join(__dirname, 'assets/bg_sky_supplied.jpg')).toString('base64') : (self.SKY_URI || '');
const W = 1920, H = 1080, FPS = 24, FRAMES = 192;   // FPS = authoring clock; output fps set in render_log.js

/* ---------------- palette: bright, saturated preschool colours ---------------- */
const C = {
  ol: '#281D35',
  skyTop: '#3FB4F2', skyBot: '#C9F2FF', cloud: '#FFFFFF', sun: '#FFD23F', sun2: '#FFB703',
  rainbow: ['#FF4D6D', '#FF9F1C', '#FFD23F', '#4CD964', '#3A86FF', '#9B5DE5'],
  hill: '#97E2C3', hill2: '#74D6AB', tree: ['#2FBF71', '#4CD27F', '#1FA862', '#FF8FC7', '#5BD98F', '#FFB347'], trunk: '#8B5A2B',
  farBank: '#4CC764', reed: '#2E9E4F', cattail: '#8B4F2A',
  water: '#3CC2B2', water2: '#1C988F', waterHi: '#C6F7EC', ripple: '#FFFFFF',
  grass: '#62D16A', grass2: '#3DB54A', soil: '#D08E4F', soil2: '#A86B36',
  gator: '#43C04A', gator2: '#2E9E3C', gatorHi: '#8AE47C', gatorSpot: '#36AE41',
  eyeW: '#FFFFFF', iris: '#FFB000', pupil: '#2B1B3A', mouthIn: '#8E2A55', tooth: '#FFFFFF',
  suit: '#FFFAF0', suit2: '#EDE3D1', suitFar: '#F2EBDF', suitFar2: '#DDD1BD',
  boot: '#FF8A16', boot2: '#D96F06', glove: '#FFFAF0', gloveFar: '#ECE3D3', pack: '#FFFAF0', belt: '#FF8A16', buckle: '#FFCD22',
  skin: '#FDDCBC', skin2: '#F0BF97', cheek: '#F79C86', nose: '#F6AE8C', hair: '#A65A28', hair2: '#CB7E40', brow: '#7A3E1A', iris: '#4A2A16',
  visor: '#A9DEF9', visorHi: '#FFFFFF', rim: '#FFFFFF', star: '#FFD23F',
  ant: '#E5412D', antHi: '#FF8A6B', antDark: '#9E2417', antOl: '#5A1A10', tongue: '#FF7A8A',
  ship: '#FFFFFF', ship2: '#DCE6F3', fin: '#EF476F', fin2: '#C9304F', win: '#5CD3FF',
  lily: '#4CC764', lily2: '#2E9E4F', flower: ['#FF6FB5', '#FFD23F', '#9B5DE5', '#FF9F1C', '#FF4D6D'], fish: '#FF8C42', fish2: '#3A86FF',
  silBg: '#F2EDE2', silInk: '#2B1B3A'
};
const LINE = 0.6;   // global outline thickness multiplier (lower = thinner lines)
const WL = 772;          // water line
const GROUND = 716;      // island standing surface
const CONTACT_X = 745;   // where the boot lands on the "log"
const EYE_N = 1052, EYE_F = 1110;   // alligator eye positions (world x)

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

/* Smooth version: every frame is a new drawing (no twos). Keys are evaluated continuously. */
const stepF = f => f;

/* ---------------- the "log" (alligator) top contour ---------------- */
/* x-compression of the alligator so head and boot both fit the vertical frame */
const gx = x => x <= 760 ? x : 760 + (x - 760) * 0.56;
const GK = [[600, 786], [650, 770], [700, 754], [760, 740], [840, 728], [940, 719], [1040, 717], [1120, 722],
  [1175, 727], [1215, 713], [1262, 697], [1320, 690], [1380, 695], [1432, 706], [1482, 714], [1522, 722],
  [1548, 736], [1556, 756], [1552, 790]].map(([x, y]) => [gx(x), y]);
/* camera: world point (cx,cy) is framed at screen centre, zoom z. Edit to reframe the whole shot. */
const CAM = { cx: 860, cy: 525, z: 1.38 };   // desktop 16:9 framing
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
  lift: track([[0, 34], [79, 34], [86, -8, 'out'], [92, -4], [191, -5]]),
  lidN: track([[0, 1], [80, 1], [83, 0, 'out']]),
  lidF: track([[0, 1], [83, 1], [86, 0, 'out']]),
  openN: track([[0, 0], [80, 0], [84, 1.2, 'out'], [88, 0.95], [91, 1]]),
  openF: track([[0, 0], [83, 0], [87, 1.2, 'out'], [91, 0.95], [94, 1]]),
  lowerLid: track([[0, 0], [166, 0], [180, 0.2]]),
  grin: track([[0, 0], [160, 0], [178, 1, 'out']])
};
const ANT = {
  crouch: track([[0, 0], [81, 0], [83, 1, 'out'], [96, 1], [120, 0.6], [160, 0.3], [176, 0]]),
  alert: track([[0, 0], [81, 0], [83, 1, 'out'], [150, 1], [166, 0.2], [191, 0]])
};
const RIPPLES = [[36, CONTACT_X, 1], [44, CONTACT_X, 0.8], [108, CONTACT_X, 0.9], [96, gx(1400), 0.45]];

/* ---------------- state evaluation ---------------- */
function gatorState(f) {
  const g = stepF(f);
  return { sink: G.sink(g), lift: G.lift(g), lidN: G.lidN(f), lidF: G.lidF(f), openN: G.openN(f), openF: G.openF(f),
    lowerLid: G.lowerLid(g), grin: G.grin(g) };
}
function gTop(x, gs) { return baseTopY(x) + gs.sink + gs.lift * sm(gx(1150), gx(1260), x); }
/* Full drawn silhouette of the alligator's back: base curve + rounded ridges + nostril + eye domes,
   all in ONE path so there is a single clean outline (no separate outlined bumps). */
const RIDGES = [786, 822, 858, 894, 930], NOSE_X = gx(1528);
const bump = u => (u <= -1 || u >= 1) ? 0 : Math.pow(1 - u * u, 0.55);
function contourY(x, gs, eyes) {
  let y = gTop(x, gs);
  if (TAILW.amp && x < 780) y += TAILW.amp * Math.sin(TAILW.ph + x * 0.045) * clamp((780 - x) / 180);
  for (const b of RIDGES) y -= 9 * bump((x - b) / 17);
  y -= 7 * bump((x - NOSE_X) / 14);
  if (eyes) { const y0 = y; for (const e of eyes) if (e.rx > 0.5 && Math.abs(x - e.cx) < e.rx * 1.25) { const u = (x - e.cx) / (e.rx * 1.25); y = Math.min(y, y0 - e.up * Math.pow(1 - u * u, 0.7)); } }
  return y;
}
function contourPts(gs, eyes) {
  let iMax = 0; G_BASE.forEach((p, i) => { if (p[0] > G_BASE[iMax][0]) iMax = i; });
  const xMax = G_BASE[iMax][0], out = [];
  const xs = new Set();
  for (let x = G_BASE[0][0]; x < xMax; x += 2.5) xs.add(+x.toFixed(2));
  if (eyes) for (const e of eyes) if (e.rx > 0.5) for (let k = -1; k <= 1.0001; k += 0.05) xs.add(+(e.cx + k * e.rx).toFixed(2));
  [...xs].filter(x => x >= G_BASE[0][0] && x < xMax).sort((a, b) => a - b).forEach(x => out.push([x, contourY(x, gs, eyes)]));
  for (let i = iMax; i < G_BASE.length; i++) out.push([G_BASE[i][0], G_BASE[i][1] + gs.sink + gs.lift]);
  return out;
}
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
const LIMB_OL = 3.2;   // limb outline thickness (px each side)
function limbOutline(points, w, olw = LIMB_OL) {
  const d = 'M' + points.map(pt).join(' L');
  return `<path d="${d}" fill="none" stroke="${C.ol}" stroke-width="${n1(w + olw * 2)}" stroke-linecap="round" stroke-linejoin="round"/>`;
}
function limbFill(points, w, fill) {
  const d = 'M' + points.map(pt).join(' L');
  return `<path d="${d}" fill="none" stroke="${fill}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
}
const limb = (points, w, fill) => limbOutline(points, w) + limbFill(points, w, fill);
function ik(hip, ankle, L1, L2) {
  let dx = ankle[0] - hip[0], dy = ankle[1] - hip[1], d = Math.hypot(dx, dy);
  const max = L1 + L2 - 0.5; let clamped = false;
  if (d > max) { clamped = true; ankle = [hip[0] + dx / d * max, hip[1] + dy / d * max]; dx = ankle[0] - hip[0]; dy = ankle[1] - hip[1]; d = max; }
  const th = Math.atan2(dy, dx), al = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
  return { knee: [hip[0] + L1 * Math.cos(th - al), hip[1] + L1 * Math.sin(th - al)], ankle, clamped };
}
const ANKLE_OFF = [-6, -24];
function boot(sole, ang, far) {
  const b = far ? "#E07A10" : C.boot;
  return `<g transform="translate(${pt(sole)}) rotate(${n1(ang)})">` +
    `<path d="M-28 0 L32 0 Q46 0 46 -13 Q46 -28 27 -32 L-3 -36 Q-26 -37 -29 -19 Z" fill="${b}" stroke="${C.ol}" stroke-width="5.5" stroke-linejoin="round"/>` +
    `<path d="M-28 -1 L32 -1 Q46 -1 46 -10 L-29 -10Z" fill="${C.boot2}" opacity="${far ? 0.7 : 1}"/>` +
    `<path d="M-28 0 L32 0 Q46 0 46 -13" fill="none" stroke="${C.ol}" stroke-width="5.5" stroke-linecap="round"/>` +
    `<path d="M-22 -28 Q-6 -33 14 -29" fill="none" stroke="${C.ol}" stroke-width="3.5" stroke-linecap="round"/></g>`;
}
function glove(p, ang, far) {
  const g = far ? C.gloveFar : C.glove;
  return `<g transform="translate(${pt(p)}) rotate(${n1(-ang)})"><rect x="-19" y="-9" width="38" height="13" rx="6" fill="${C.belt}" stroke="${C.ol}" stroke-width="5"/><ellipse cx="0" cy="13" rx="17" ry="16" fill="${g}" stroke="${C.ol}" stroke-width="5"/><path d="M-6 22 l0 6 M2 23 l0 6" stroke="${C.ol}" stroke-width="2.5" stroke-linecap="round"/>` +
    `<ellipse cx="14" cy="8" rx="7" ry="9" fill="${g}" stroke="${C.ol}" stroke-width="4"/></g>`;
}
function star(cx, cy, r, fill) {
  let d = '';
  for (let i = 0; i < 10; i++) { const rr = i % 2 ? r * 0.48 : r, a = -Math.PI / 2 + i * Math.PI / 5; d += (i ? 'L' : 'M') + n1(cx + rr * Math.cos(a)) + ' ' + n1(cy + rr * Math.sin(a)); }
  return `<path d="${d}Z" fill="${fill}" stroke="${C.ol}" stroke-width="3.5" stroke-linejoin="round"/>`;
}

/* ---------------- background plates (world coords; reel view ≈ x 438–1302, y −178–1298) ---------------- */
function flower(x, y, k, col) {
  let s = `<path d="M${x} ${y} l0 ${n1(24 * k)}" stroke="${C.reed}" stroke-width="${n1(4 * k)}" stroke-linecap="round"/>`;
  for (let i = 0; i < 5; i++) { const a = i * 72 * Math.PI / 180; s += `<circle cx="${n1(x + Math.cos(a) * 7 * k)}" cy="${n1(y + Math.sin(a) * 7 * k)}" r="${n1(6 * k)}" fill="${col}" stroke="${C.ol}" stroke-width="${n1(2 * k)}"/>`; }
  return s + `<circle cx="${x}" cy="${y}" r="${n1(4.5 * k)}" fill="${C.sun}" stroke="${C.ol}" stroke-width="${n1(2 * k)}"/>`;
}
function cloud(x, y, k) {
  return `<g transform="translate(${x},${y}) scale(${k})"><path d="M-110 30 Q-120 -10 -80 -14 Q-70 -60 -20 -50 Q10 -86 56 -56 Q104 -60 104 -14 Q140 -8 128 30 Z" fill="${C.cloud}" stroke="#BFE6F7" stroke-width="5" stroke-linejoin="round"/>` +
    `<path d="M-84 22 Q20 34 112 20" stroke="#DDF3FC" stroke-width="10" fill="none" stroke-linecap="round"/></g>`;
}
function fishShape(x, y, k, col, flip) {
  return `<g transform="translate(${x},${y}) scale(${flip ? -k : k},${k})" opacity="0.7"><path d="M-30 0 Q-6 -20 22 0 Q-6 20 -30 0Z M18 0 L38 -14 L36 14Z" fill="${col}"/><circle cx="-16" cy="-3" r="3" fill="${C.ol}"/></g>`;
}
function background(scroll = 0, withShip = true) {
  const WR = (x, k, x0 = 150, span = 1500) => { if (!scroll) return x; let v = x - scroll * k; return ((v - x0) % span + span) % span + x0; };
  const X0 = -300, X1 = 2300, Y0 = -800, Y1 = 1800;
  let s = `<defs><linearGradient id="sky" gradientUnits="userSpaceOnUse" x1="0" y1="-250" x2="0" y2="660"><stop offset="0" stop-color="${C.skyTop}"/><stop offset="1" stop-color="${C.skyBot}"/></linearGradient>` +
    `<linearGradient id="subTint" gradientUnits="userSpaceOnUse" x1="0" y1="${WL}" x2="0" y2="${WL + 30}"><stop offset="0" stop-color="${C.water}" stop-opacity="0.72"/><stop offset="1" stop-color="${C.water}" stop-opacity="1"/></linearGradient>` +
    `<linearGradient id="wat" gradientUnits="userSpaceOnUse" x1="0" y1="680" x2="0" y2="1320"><stop offset="0" stop-color="${C.water}"/><stop offset="1" stop-color="${C.water2}"/></linearGradient>` +
    `<radialGradient id="sunGlow"><stop offset="0" stop-color="#FFF6B0" stop-opacity="0.9"/><stop offset="1" stop-color="#FFF6B0" stop-opacity="0"/></radialGradient></defs>`;
  s += `<rect x="${X0}" y="${Y0}" width="${X1 - X0}" height="${Y1 - Y0}" fill="url(#sky)"/>`;
  if (SKY_URI) s += `<image href="${SKY_URI}" x="-500" y="-160" width="2700" height="1100" preserveAspectRatio="xMidYMid slice"/>`;
  // clouds + birds
  s += cloud(1180, 300, 0.55);
  [].forEach(([x, y, k]) => { s += `<path d="M${x - 16 * k} ${y} q${8 * k} ${-10 * k} ${16 * k} 0 q${8 * k} ${-10 * k} ${16 * k} 0" stroke="${C.ol}" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.7"/>`; });
  // far hills
  const hx = -((scroll * 0.12) % 1860);
  const HILL1 = `<path d="M-100 640 Q60 540 220 610 Q400 520 560 600 Q700 500 860 590 Q1000 510 1150 590 Q1290 520 1440 600 Q1580 530 1760 620 L1760 690 L-100 690Z" fill="${C.hill}"/>`;
  const HILL2 = `<path d="M-100 660 Q140 600 320 650 Q480 590 640 640 Q820 590 1000 646 Q1180 600 1420 650 Q1600 610 1760 656 L1760 700 L-100 700Z" fill="${C.hill2}"/>`;
  s += `<g transform="translate(${n1(hx)},0)">${HILL1}<g transform="translate(1860,0)">${HILL1}</g></g>`;
  s += `<g transform="translate(${n1((hx * 1.3) % 1860)},0)">${HILL2}<g transform="translate(1860,0)">${HILL2}</g></g>`;
  // supplied flat trees (editor's artwork), two rows along the far bank
  const tree = (k, x0, h, op) => { const x = WR(x0, op < 1 ? 0.22 : 0.32); const t = TREES[k], w = h * t.w / t.h; return `<image href="${t.uri}" x="${n1(x - w / 2)}" y="${n1(690 - h)}" width="${n1(w)}" height="${h}" opacity="${op}"/>`; };
  [['oval', 210, 140], ['pine', 330, 156], ['pine', 470, 150], ['round', 575, 118], ['cypress', 690, 140], ['umbrella', 810, 128], ['oval', 935, 138], ['pine', 1045, 160], ['round', 1160, 122], ['cypress', 1270, 148], ['umbrella', 1400, 132], ['pine', 1510, 158]].forEach(([k, x, h]) => { s += tree(k, x, h, 0.7); });
  [['round', 250, 150], ['umbrella', 390, 178], ['bigleafy', 520, 186], ['oval', 645, 168], ['umbrella', 770, 176], ['round', 890, 150], ['bigleafy', 1005, 182], ['oval', 1115, 164], ['umbrella', 1225, 186], ['pine', 1330, 205], ['bigleafy', 1450, 180], ['cypress', 1545, 170]].forEach(([k, x, h]) => { s += tree(k, x, h, 1); });
  // far bank, cattails, flowers
  s += `<path d="M-300 674 Q100 662 600 670 Q900 664 1150 670 Q1500 662 2300 672 L2300 700 L-300 700Z" fill="${C.farBank}" stroke="${C.ol}" stroke-width="4"/>`;
  [[760, 0], [790, 1], [1170, 0], [1200, 1], [1230, 0]].forEach(([x0, i]) => { const x = (WR(x0, 0.35)); s += `<path d="M${x} 676 l${i ? 3 : -2} -50" stroke="${C.reed}" stroke-width="4"/><rect x="${x - 5 + (i ? 3 : -2)}" y="616" width="10" height="24" rx="5" fill="${C.cattail}"/>`; });
  [[860, 668, 0], [930, 670, 2], [1010, 666, 1], [1300, 668, 4]].forEach(([x0, y, c]) => { s += flower((WR(x0, 0.35)), y - 20, 0.7, C.flower[c]); });
  // reeds / low swamp growth
  const reeds = (x, y, n, k, col) => { let r = ''; for (let i = 0; i < n; i++) { const xx = x + i * 9 * k, h = (40 + (i * 37 % 30)) * k, lean = (i % 3 - 1) * 5; r += `<path d="M${n1(xx)} ${y} q${lean} ${n1(-h / 2)} ${lean * 2} ${n1(-h)}" stroke="${col}" stroke-width="${n1(5 * k)}" fill="none" stroke-linecap="round"/>`; if (i % 3 === 1) r += `<rect x="${n1(xx + lean * 2 - 4 * k)}" y="${n1(y - h - 4)}" width="${n1(8 * k)}" height="${n1(20 * k)}" rx="${n1(4 * k)}" fill="${C.cattail}"/>`; } return r; };
  for (const [x, nn] of [[(WR(320, 0.35)), 7], [(WR(980, 0.35)), 6], [(WR(1290, 0.35)), 8], [(WR(1480, 0.35)), 5]]) s += reeds(x, 682, nn, 1, '#3C8F4A');
  // water
  s += `<rect x="${X0}" y="690" width="${X1 - X0}" height="${Y1 - 690}" fill="url(#wat)"/>`;
  [[880, 805, 90], [1150, 830, 120], [360, 830, 70], [700, 860, 110], [1420, 760, 80], [980, 712, 60], [1300, 730, 50], [1500, 870, 90]].forEach(([x, y, l]) => {
    s += `<path d="M${(WR(x, 1.0, 0, 1700))} ${y} l${l} 0" stroke="${C.waterHi}" stroke-width="6" stroke-linecap="round" opacity="0.8"/>`; });
  // fish under the surface
  s += fishShape((WR(1010, 0.9, 0, 1700)), 835, 1.1, C.fish, false) + fishShape((WR(1380, 0.9, 0, 1700)), 815, 0.9, C.fish2, true);
  // lily pads + flowers (mid-ground)
  [[1300, 800, 0.9, 0], [870, 840, 0.8, 2], [1480, 845, 0.9, -1], [520, 850, 0.9, 1], [1160, 852, 0.7, 3]].forEach(([x0, y, k, fc]) => { const x = (WR(x0, 0.95, 0, 1700));
    s += `<g transform="translate(${x},${y}) scale(${k})"><path d="M0 0 m-48 0 a48 16 0 1 0 96 0 a48 16 0 1 0 -96 0z M0 0 L42 -6 L40 6 Z" fill="${C.lily}" stroke="${C.lily2}" stroke-width="4" fill-rule="evenodd"/></g>`;
    if (fc >= 0) s += `<g transform="translate(${x - 10},${y - 6}) scale(${k})"><path d="M0 0 q-16 -4 -12 -22 q10 6 12 12 q2 -18 12 -20 q5 18 -2 22 q12 -5 17 5 q-12 8 -27 3z" fill="${C.flower[fc]}" stroke="${C.ol}" stroke-width="3"/></g>`;
  });
  // floating ship, far side of the water
  if (withShip) s += ship(1430, 652, 0.36, 9);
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
function island(dx = 0) {
  let s = '';
  // bank face down into water
  s += `<path d="M-20 726 Q300 736 640 724 Q690 726 712 752 Q726 774 732 ${WL + 30} L-20 ${WL + 30}Z" fill="${C.soil}" stroke="${C.ol}" stroke-width="6" stroke-linejoin="round"/>`;
  s += `<path d="M-20 750 Q300 760 650 748 Q700 760 716 ${WL + 30} L-20 ${WL + 30}Z" fill="${C.soil2}"/>`;
  // grass top surface
  s += `<path d="M-20 668 Q120 652 300 660 Q480 652 600 666 Q668 676 690 704 Q700 722 676 730 Q480 742 280 736 Q100 740 -20 734Z" fill="${C.grass}" stroke="${C.ol}" stroke-width="6" stroke-linejoin="round"/>`;
  s += `<path d="M-20 712 Q200 724 420 718 Q600 716 690 708 Q700 722 676 730 Q480 742 280 736 Q100 740 -20 734Z" fill="${C.grass2}"/>`;
  [[470, 700, 4]].forEach(([x, y, c]) => { s += flower(x, y, 0.85, C.flower[c]); });
  for (const [x, y, n] of [[420, 668, 6], [655, 676, 5]]) for (let i = 0; i < n; i++) { const xx = x + i * 8, h = 46 + (i * 29 % 26), lean = (i % 3 - 1) * 6; s += `<path d="M${xx} ${y} q${lean} ${n1(-h / 2)} ${lean * 2} ${-h}" stroke="#2F8A3E" stroke-width="5" fill="none" stroke-linecap="round"/>`; if (i % 2) s += `<rect x="${xx + lean * 2 - 4}" y="${y - h - 4}" width="8" height="20" rx="4" fill="${C.cattail}"/>`; }
  // tufts (back edge & front edge) – kept sparse: foreground stays clean
  [[40, 664], [170, 656], [360, 660], [520, 658], [96, 732], [300, 738], [470, 736]].forEach(([x, y], i) => {
    s += `<path d="M${x} ${y} q4 -20 10 -26 q0 16 4 22 q6 -18 14 -22 q-4 14 -2 26" fill="${i < 4 ? C.grass2 : C.grass}" stroke="${C.ol}" stroke-width="3.5" stroke-linejoin="round"/>`; });
  // submerged tint
  s += `<rect x="-20" y="${WL}" width="760" height="40" fill="url(#subTint)"/>`;
  s += `<path d="M-20 ${WL} L736 ${WL}" stroke="${C.waterHi}" stroke-width="5"/>`;
  if (dx) s = `<g transform="translate(${n1(dx)},0)">${s}</g>`;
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
function eyeDims(open, k) { const t = clamp(open, 0, 1.3); return { t, rx: lerp(24, 37, t) * k, up: lerp(12, 40, t) * k }; }   // closed = small knobs on the 'log'
function gatorEye(cx, baseY, lid, open, look, lowerLid, k) {
  // The dome itself is part of the body outline (see contour); this draws only the eyeball.
  const { t, rx, up } = eyeDims(open, k);
  if (lid >= 0.99) return '';                               // closed: only the knob bumps show (part of the body outline)
  const ex = cx, ey = baseY - up * 0.44, erx = rx * 0.8, ery = up * 0.52;
  const id = uid('ge');
  let s = `<defs><clipPath id="${id}"><ellipse cx="${n1(ex)}" cy="${n1(ey)}" rx="${n1(erx)}" ry="${n1(ery)}"/></clipPath></defs>`;
  const ir = erx * 0.5, px = ex + look[0] * erx * 0.36, py = ey + look[1] * ery * 0.34;
  s += `<g clip-path="url(#${id})"><rect x="${n1(ex - erx)}" y="${n1(ey - ery)}" width="${n1(erx * 2)}" height="${n1(ery * 2)}" fill="${C.eyeW}"/>` +
    `<circle cx="${n1(px)}" cy="${n1(py)}" r="${n1(ir)}" fill="${C.iris}"/>` +
    `<circle cx="${n1(px + look[0] * 2)}" cy="${n1(py + look[1] * 2)}" r="${n1(ir * 0.56)}" fill="${C.pupil}"/>` +
    `<circle cx="${n1(px - ir * 0.3)}" cy="${n1(py - ir * 0.35)}" r="${n1(ir * 0.26)}" fill="#fff"/><circle cx="${n1(px + ir * 0.3)}" cy="${n1(py + ir * 0.3)}" r="${n1(ir * 0.12)}" fill="#fff"/>`;
  if (lid > 0.01) {
    const ly = ey - ery + lid * ery * 2, bow = 6 * (1 - lid);
    s += `<path d="M${n1(ex - erx - 2)} ${n1(ey - ery - 2)} L${n1(ex + erx + 2)} ${n1(ey - ery - 2)} L${n1(ex + erx + 2)} ${n1(ly)} Q${n1(ex)} ${n1(ly + bow)} ${n1(ex - erx - 2)} ${n1(ly)}Z" fill="${C.gator}"/>` +
      `<path d="M${n1(ex - erx)} ${n1(ly)} Q${n1(ex)} ${n1(ly + bow)} ${n1(ex + erx)} ${n1(ly)}" stroke="${C.ol}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
  }
  if (lowerLid > 0.01) { const by = ey + ery - lowerLid * ery * 2;
    s += `<path d="M${n1(ex - erx - 2)} ${n1(ey + ery + 2)} L${n1(ex - erx - 2)} ${n1(by + 6)} Q${n1(ex)} ${n1(by - 4)} ${n1(ex + erx + 2)} ${n1(by + 6)} L${n1(ex + erx + 2)} ${n1(ey + ery + 2)}Z" fill="${C.gator}"/>` +
      `<path d="M${n1(ex - erx * 0.8)} ${n1(by + 4)} Q${n1(ex)} ${n1(by - 4)} ${n1(ex + erx * 0.8)} ${n1(by + 4)}" stroke="${C.ol}" stroke-width="3" fill="none" stroke-linecap="round"/>`; }
  s += `</g><ellipse cx="${n1(ex)}" cy="${n1(ey)}" rx="${n1(erx)}" ry="${n1(ery)}" fill="none" stroke="${C.ol}" stroke-width="3.5"/>`;
  return s;
}
function gatorLook(f, gs, astro) {
  if (f < 86) return [0, -0.35];
  const eye = [EYE_N, gTop(EYE_N, gs) - 20];
  const boot = astro.nf;
  const helm = astro._helm || [astro.hip[0], astro.hip[1] - 200];
  const target = f < 100 ? boot : helm;
  let dx = target[0] - eye[0], dy = target[1] - eye[1]; const d = Math.hypot(dx, dy); dx /= d; dy /= d;
  const t = E.io(clamp((f - 86) / 8));
  return [lerp(0, dx, t), lerp(-0.35, dy, t)];
}
let TAILW = { amp: 0, ph: 0 };
function gator(f, astro, sil, G = null) {
  const gs = G ? G.gs : gatorState(f);
  TAILW = G && G.tail ? G.tail : { amp: 0, ph: 0 };
  const EYES = [{ cx: EYE_F, k: 1.08, open: gs.openF, lid: gs.lidF }, { cx: EYE_N, k: 1.25, open: gs.openN, lid: gs.lidN }];
  for (const e of EYES) { Object.assign(e, eyeDims(e.open, e.k)); e.base = contourY(e.cx, gs, null); }
  const pts = contourPts(gs, EYES);
  const body = 'M' + pts.map(pt).join(' L') + ` L${gx(1540)} ${WL + 36} Q900 ${WL + 52} 600 ${WL + 36} Z`;
  const topLine = 'M' + pts.map(pt).join(' L');
  const bid = uid('gb');
  let s = `<defs><clipPath id="${bid}"><path d="${body}"/></clipPath></defs>`;
  const NX = NOSE_X, ny = contourY(NX, gs, null);
  s += `<path d="${body}" fill="${C.gator2}"/>`;
  s += `<g clip-path="url(#${bid})"><path d="${body}" fill="${C.gator}" transform="translate(-6,-16)"/>`;
  s += `<path d="${topLine}" fill="none" stroke="${C.gatorHi}" stroke-width="6" transform="translate(0,9)" opacity="0.85"/>`;
  // log-like spots
  [[700, 764, 16], [860, 750, 22], [990, 742, 18], [1120, 750, 14], [1240, 734, 12], [1420, 734, 10]].forEach(([x0, y, r]) => { const x = gx(x0);
    s += `<ellipse cx="${x}" cy="${n1(y + gs.sink + gs.lift * sm(gx(1150), gx(1260), x))}" rx="${r}" ry="${n1(r * 0.45)}" fill="${C.gatorSpot}"/>`; });
  s += `<circle cx="${n1(NX + 4)}" cy="${n1(ny + 6)}" r="3.5" fill="${C.ol}"/>`;
  for (const b of RIDGES) s += `<ellipse cx="${b - 4}" cy="${n1(contourY(b, gs, null) + 5)}" rx="7" ry="3" fill="${C.gatorHi}"/>`;
  s += `</g>`;
  s += `<path d="${topLine}" fill="none" stroke="${C.ol}" stroke-width="6" stroke-linejoin="round"/>`;
  // mouth / grin — unfolds from the back corner first, then the snout line bows, then teeth
  const g = gs.grin, g1 = clamp(g / 0.5), g2 = clamp((g - 0.25) / 0.75), g3 = Math.max(clamp((g - 0.5) / 0.5), G && G.jaw ? G.jaw : 0);
  const jaw = G && G.jaw ? G.jaw : 0;
  const sk = gs.sink + gs.lift * 0.9;
  const Cx = gx(1336) - 14 * g1, Cy = 742 - 20 * g1 + sk, Tx = gx(1542), Ty = 748 + gs.sink;
  const midY = 746 + 12 * g2 + sk;
  const mouth = `M${n1(Cx)} ${n1(Cy)} C${n1(Cx + 26)} ${n1(Cy + 6 + 12 * g1)} ${n1(gx(1440))} ${n1(midY + 6 * g2)} ${n1(Tx)} ${n1(Ty)}`;
  if (g3 > 0) {
    const low = `C${n1(gx(1440))} ${n1(midY + 6 * g2 + 14 * g3 + 30 * jaw)} ${n1(Cx + 26)} ${n1(Cy + 8 + 16 * g1 + 6 * g3 + 18 * jaw)} ${n1(Cx)} ${n1(Cy)}`;
    s += `<path d="${mouth} ${low}Z" fill="${C.mouthIn}"/>`;
    for (let i = 0; i < 5; i++) {
      const u = 0.2 + i * 0.15, x = lerp(Cx + 24, Tx - 14, u), y = lerp(Cy + 10, Ty, u) + Math.sin(u * Math.PI) * (10 * g2) + 2;
      s += `<path d="M${n1(x - 8)} ${n1(y - 3)} q8 ${n1(17 * g3)} 16 0z" fill="${C.tooth}" stroke="${C.ol}" stroke-width="2.5" stroke-linejoin="round"/>`;
    }
  }
  const reveal = G ? (G.reveal === undefined ? 1 : G.reveal) : clamp((f - 80) / 10);   // before the eyes open the mouth reads as a bark crack
  s += `<path d="${mouth}" fill="none" stroke="${reveal < 1 ? C.gator2 : C.ol}" stroke-width="${n1(3.5 + 2 * reveal)}" stroke-linecap="round"/>`;
  if (reveal > 0 && reveal < 1) s += `<path d="${mouth}" fill="none" stroke="${C.ol}" stroke-width="5.5" stroke-linecap="round" opacity="${n1(reveal)}"/>`;
  if (g1 > 0.3) s += `<path d="M${n1(Cx - 4)} ${n1(Cy - 10)} q-10 8 -4 20" fill="none" stroke="${C.ol}" stroke-width="4" stroke-linecap="round" opacity="${n1(clamp((g1 - 0.3) / 0.4))}"/>`;
  // eyes (far eye first, smaller & higher; near eye in front)
  const look = G ? (G.look || [0, 0]) : gatorLook(f, gs, astro);
  if (!sil) {
    for (const e of EYES) s += gatorEye(e.cx, e.base, e.lid, e.open, look, gs.lowerLid, e.k);
  }
  // underwater tint over the submerged body
  s += `<g clip-path="url(#${bid})"><rect x="580" y="${WL}" width="1000" height="80" fill="url(#subTint)"/></g>`;
  s += `<path d="M640 ${WL} L${gx(1560)} ${WL}" stroke="${C.waterHi}" stroke-width="5" stroke-linecap="round"/>`;
  if (!G || G.leaf) {
    const kk = G ? (G.leafKey || 0) : f, fall = clamp((kk - 82) / 14), lx = lerp(884, 930, fall), ly = lerp(contourY(884, gs, null) - 2, WL + 2, fall * fall);
    s += `<g transform="translate(${n1(lx)},${n1(ly)}) rotate(${n1(-12 + 40 * fall)})"><path d="M-22 0 Q0 -16 24 -2 Q2 10 -22 0Z" fill="#4E9E3A" stroke="${C.ol}" stroke-width="4"/><path d="M-18 0 L20 -2" stroke="#2F6E25" stroke-width="2.5"/></g>`;
  }
  if (G && G.after) s += G.after;
  if (G && (G.dx || G.dy)) s = `<g transform="translate(${n1(G.dx || 0)},${n1(G.dy || 0)})">${s}</g>`;
  return s;
}

/* ---------------- ANT (dark plum, 3 segments, 6 legs, curved antennae) ---------------- */
let LAG = null;
function antennaLag(f) {
  // deterministic spring driven by the helmet's vertical velocity (antennae lag & overlap)
  if (!LAG) {
    LAG = []; let x = 0, v = 0, prevY = null;
    for (let i = 0; i < FRAMES + 2; i++) {
      const hy = helmetCenter(astroState(i))[1];
      const vy = prevY === null ? 0 : hy - prevY; prevY = hy;
      v += -0.28 * x - 0.22 * v + vy * 0.9; x += v;
      LAG.push(clamp(x * 1.6, -45, 45));
    }
  }
  const i = Math.max(0, Math.floor(f)), t = f - i;
  return lerp(LAG[Math.min(i, LAG.length - 1)], LAG[Math.min(i + 1, LAG.length - 1)], t);
}
function ant(f, k = 1, AO = null) {
  const cr = AO ? (AO.cr || 0) : ANT.crouch(f), al = AO ? (AO.al || 0) : ANT.alert(f), lag = AO ? (AO.lag || 0) : antennaLag(f);
  const wob = AO ? (AO.wob || 0) : (f < 80 ? Math.sin(stepF(f) * 0.35) * 8 : 0);                // curious antenna wiggle
  const step = AO ? (AO.step || 0) : 0;   // walk cycle phase (legs alternate)
  const bodyY = -9 + cr * 3;
  const legs = [[-8, -3], [0, -1], [8, -1]];
  let s = `<g transform="scale(${k})">`;
  legs.forEach(([x], i) => {
    const sw = step ? Math.sin(step + i * 2.1) * 3 : 0;
    s += `<path d="M${x} ${bodyY + 3} l${n1(-5 + i * 2 + sw)} ${6} l${-4} ${n1(4 - cr - Math.max(0, sw))}" stroke="${C.antDark}" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    s += `<path d="M${x + 1} ${bodyY + 3} l${n1(6 + i - sw)} ${5} l${3} ${n1(5 - cr - Math.max(0, -sw))}" stroke="${C.antDark}" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  });
  const AOL = `stroke="${C.antOl}" stroke-width="1.6"`;
  s += `<ellipse cx="-15" cy="${bodyY}" rx="12.5" ry="8.5" fill="${C.ant}" ${AOL}/><path d="M-20 ${bodyY - 7} q-3 7 0 14 M-13 ${bodyY - 8.5} q-3 8 0 17" stroke="${C.antDark}" stroke-width="2.4" fill="none"/><ellipse cx="-12" cy="${bodyY - 4}" rx="5" ry="2.2" fill="${C.antHi}" opacity="0.8"/>`;
  s += `<ellipse cx="0" cy="${bodyY - 1}" rx="6.5" ry="5" fill="${C.ant}" ${AOL}/>`;
  s += `<circle cx="13" cy="${bodyY - 6}" r="9" fill="${C.ant}" ${AOL}/>`;
  s += `<ellipse cx="16" cy="${bodyY - 9}" rx="4.6" ry="5.2" fill="#fff" stroke="${C.antOl}" stroke-width="1.2"/><circle cx="${n1(17 + al)}" cy="${bodyY - 8.5}" r="2.6" fill="#2A3B8F"/><circle cx="${n1(17.6 + al)}" cy="${bodyY - 9.6}" r="0.9" fill="#fff"/>`;
  s += `<path d="M14 ${bodyY - 2} q4 ${AO && AO.smile ? 5 : 3} 8 -1 q-4 ${AO && AO.smile ? 1 : 0} -8 1z" fill="#7A1F14"/><ellipse cx="8" cy="${bodyY - 3}" rx="2.4" ry="1.6" fill="#FF9F8F" opacity="0.8"/>`;
  for (const side of [0, 1]) {
    const base = [13 + side * 3, bodyY - 11];
    const ang = (side ? 18 : 2) - al * 22 + lag + wob * (side ? 1 : -0.6);
    const tip = rp(base, ang, [6, -18 - al * 4]);
    const mid = rp(base, ang - 10, [10, -10]);
    s += `<path d="M${pt(base)} Q${pt(mid)} ${pt(tip)}" stroke="${C.antDark}" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="${n1(tip[0])}" cy="${n1(tip[1])}" r="1.6" fill="${C.antDark}"/>`;
  }
  return s + '</g>';
}

/* ---------------- ASTRONAUT: head = client's supplied art (assets/Astronaut-Apple_CLIENT.svg) ---------------- */
const HEAD = (() => {
  const src = (typeof module === 'object' && module.exports) ? require('fs').readFileSync(require('path').join(__dirname, 'assets/Astronaut-Apple_CLIENT.svg'), 'utf8') : (self.CLIENT_ASTRO_SVG || '');
  const grab = id => { const m = src.match(new RegExp('<(path|ellipse|g)[^>]*id="' + id + '"[\\s\\S]*?(?:/>|</g>)')); return m ? m[0] : ''; };
  const g = id => { const i = src.indexOf('<g id="' + id + '"'); if (i < 0) return ''; let d = 0, j = i; const re = /<g\b|<\/g>/g; re.lastIndex = i; let m; while ((m = re.exec(src))) { if (m[0] === '</g>') { d--; if (d === 0) { j = m.index + 4; break; } } else d++; } return src.slice(i, j); };
  const faceSkin = (src.match(/<path fill="#ffc386" d="M731[^"]*"\/>/) || [''])[0];
  const earLine = (src.match(/<path fill="none" stroke-width="4" stroke="#be693e"[^>]*\/>/) || [''])[0];
  return { antenna: g('antenna'), helmet: grab('helmet'), earpiece: grab('earpiece'), skin: faceSkin, hair: grab('hair'), curls: grab('curls'), ear: grab('ear'), earLine,
    nose: grab('nose'), browL: 'M815 301Q818 273 835 276', browR: 'M891 248Q905 239 916 253' };
})();
const HK = 0.46, HCX = 818, HCY = 290;   // head art scale and its helmet centre in art coordinates
function headArt(s, look) {
  const es = s.eyeScale || 1, [r1, a1, r2, a2] = s.brows, lid = s.lid || 0;
  let o = `<g transform="scale(${HK}) translate(${-HCX},${-HCY})" stroke="#281d35" stroke-width="7" stroke-linejoin="round" stroke-linecap="round" fill="#fffaf0">`;
  o += `<g transform="rotate(${n1(s.antRot || 0)} 676 150)">${HEAD.antenna}</g>` + HEAD.helmet + HEAD.earpiece + HEAD.skin + HEAD.hair + HEAD.curls + HEAD.ear + HEAD.earLine;
  // cheeks (+ chew bulge) and freckles
  const ck = s.cheek || 1, cdy = (s.cheekDy || 0) * 2.2;
  if (ck > 1.15) o += `<ellipse cx="${n1(968 + 6 * (ck - 1))}" cy="${n1(352 + cdy)}" rx="${n1(30 * (ck - 0.45))}" ry="${n1(26 * (ck - 0.45))}" fill="#ffc386" stroke-width="6"/>`;
  o += `<g stroke="none"><ellipse cx="834" cy="${n1(382 + cdy)}" rx="${n1(24 * ck)}" ry="${n1(18 * ck)}" fill="#ff9967"/><ellipse cx="962" cy="${n1(331 - cdy)}" rx="${n1(19 * ck)}" ry="${n1(16 * ck)}" fill="#ff9967"/>` +
    `<g fill="#ae5726"><circle cx="816" cy="${n1(375 + cdy)}" r="4"/><circle cx="830" cy="${n1(389 + cdy)}" r="4"/><circle cx="834" cy="${n1(364 + cdy)}" r="4"/><circle cx="847" cy="${n1(381 + cdy)}" r="4"/><circle cx="956" cy="${n1(334 - cdy)}" r="4"/><circle cx="968" cy="${n1(317 - cdy)}" r="4"/><circle cx="974" cy="${n1(335 - cdy)}" r="4"/></g></g>`;
  // brows
  o += `<path d="${HEAD.browL}" fill="none" transform="translate(0,${n1(-r1 * 1.8)}) rotate(${n1(-a1 * 14)} 825 288)"/><path d="${HEAD.browR}" fill="none" transform="translate(0,${n1(-r2 * 1.8)}) rotate(${n1(a2 * 14)} 903 250)"/>`;
  // eyes: dark ovals (art style) that look, blink, widen and squeeze
  [[858, 330, 1], [924, 300, -1]].forEach(([x, y, inner], i) => {
    const L = i === 1 && s.look2 ? s.look2 : look, dx = L[0] * 6, dy = L[1] * 7;
    if ((s.squeeze || 0) > 0.5) { o += `<path d="M${x - inner * 14} ${y - 12} L${x + inner * 8} ${y} L${x - inner * 14} ${y + 12}" fill="none" stroke-width="7"/>`; return; }
    const ry = Math.max(1.6, 16 * es * (1 - 0.94 * lid)), rx = 8 * es;
    o += `<ellipse cx="${n1(x + dx)}" cy="${n1(y + dy)}" rx="${n1(rx)}" ry="${n1(ry)}" transform="rotate(-23 ${n1(x + dx)} ${n1(y + dy)})" fill="#281d35" stroke="none"/>`;
    if (lid < 0.5) o += `<circle cx="${n1(x + dx - 2)}" cy="${n1(y + dy - 7 * es)}" r="${n1(2.8 * es)}" fill="#fff" stroke="none"/>`;
  });
  const ns = s.noseS || 1, nr = s.noseRot || 0;
  o += `<g transform="translate(911,324) rotate(${n1(nr)}) scale(${n1(ns)}) translate(-911,-324)">${HEAD.nose}</g>`;
  // mouth: client's open smile for 'happy', other shapes in the same line style
  const m = s.mouth, mo = s.mo === undefined ? 1 : s.mo;
  if (m === 'happy' || m === 'grin') o += `<path fill="#281d35" stroke-width="5" d="M888 366Q917 376 943 354C950 407 916 434 888 366Z"/><path stroke="none" fill="#f37456" d="M905 389Q920 379 934 398Q921 413 905 389Z"/>` + (m === 'grin' ? `<path d="M893 370 Q917 378 939 360" stroke="#fff" stroke-width="6" fill="none"/>` : '');
  else o += `<g transform="translate(915,382) rotate(-18) scale(2.3) translate(-24,-34)" stroke-width="2.6">${mouthSVG(m, mo)}</g>`;
  return o + '</g>';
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
    case 'chew': return `<path d="M${x - 9} ${y} Q${x} ${y + 3 + 3 * o} ${x + 9} ${y}" stroke="${C.ol}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
    case 'achoo': { const h = 14 + 16 * o; return `<ellipse cx="${x}" cy="${n1(y + 4)}" rx="${n1(13 + 3 * o)}" ry="${n1(h / 2)}" fill="${C.mouthIn}" stroke="${C.ol}" stroke-width="3"/><ellipse cx="${x}" cy="${n1(y + 4 + h * 0.28)}" rx="8" ry="${n1(h * 0.16)}" fill="${C.tongue}"/>`; }
    case 'grin': return `<path d="M${x - 14} ${y - 4} Q${x} ${y + 14} ${x + 15} ${y - 5}Z" fill="${C.mouthIn}" stroke="${C.ol}" stroke-width="3" stroke-linejoin="round"/><path d="M${x - 11} ${y - 3} L${x + 12} ${y - 4}" stroke="${C.tooth}" stroke-width="4" stroke-linecap="round"/>`;
    case 'happy': { const h = 8 + 8 * o; return `<path d="M${x - 14} ${y - 3} Q${x} ${y - 1} ${x + 14} ${y - 4} Q${x + 10} ${n1(y - 3 + h)} ${x} ${n1(y - 2 + h)} Q${x - 11} ${n1(y - 3 + h)} ${x - 14} ${y - 3}Z" fill="${C.mouthIn}" stroke="${C.ol}" stroke-width="3" stroke-linejoin="round"/><ellipse cx="${x + 1}" cy="${n1(y - 2 + h * 0.78)}" rx="7" ry="${n1(h * 0.26)}" fill="${C.tongue}"/>`; }
    default: return `<path d="M${x - 8} ${y} Q${x} ${y + 4} ${x + 8} ${y - 1}" stroke="${C.ol}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
  }
}
function face(s, look) {
  const es = s.eyeScale, [r1, a1, r2, a2] = s.brows;
  let out = '';
  // eyes
  [[2, 4, 12, 15, r1, a1, 1], [44, 2, 11, 14, r2, a2, -1]].forEach(([ex, ey, rx, ry, br, ba, inner], i) => {
    rx *= es; ry *= es;
    if (i === 1 && s.look2) look = s.look2;
    if ((s.squeeze || 0) > 0.5) {   // squeezed shut: > <
      const w = 9;
      out += `<path d="M${ex - inner * w} ${ey - 7} L${ex + inner * w * 0.6} ${ey} L${ex - inner * w} ${ey + 7}" stroke="${C.ol}" stroke-width="3.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
      const by2 = ey - 18; out += `<path d="M${ex - 8} ${by2 + 4} Q${ex} ${by2 + 8} ${ex + 8} ${by2 + 4}" stroke="${C.ol}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
      return;
    }
    const id = uid('ae');
    const pr = 7.4 / Math.pow(es, 0.9), px = ex + look[0] * rx * 0.4, py = ey + look[1] * ry * 0.38;
    out += `<defs><clipPath id="${id}"><ellipse cx="${ex}" cy="${ey}" rx="${n1(rx)}" ry="${n1(ry)}"/></clipPath></defs>`;
    out += `<g clip-path="url(#${id})"><rect x="${n1(ex - rx)}" y="${n1(ey - ry)}" width="${n1(rx * 2)}" height="${n1(ry * 2)}" fill="#fff"/>` +
      `<circle cx="${n1(px)}" cy="${n1(py)}" r="${n1(pr)}" fill="${C.iris}"/><circle cx="${n1(px)}" cy="${n1(py)}" r="${n1(pr * 0.55)}" fill="#1E120A"/><circle cx="${n1(px - pr * 0.38)}" cy="${n1(py - pr * 0.42)}" r="${n1(pr * 0.36)}" fill="#fff"/><circle cx="${n1(px + pr * 0.4)}" cy="${n1(py + pr * 0.35)}" r="${n1(pr * 0.16)}" fill="#fff"/>`;
    if (s.lid > 0.02) { const ly = ey - ry + s.lid * ry * 2; out += `<rect x="${n1(ex - rx - 1)}" y="${n1(ey - ry - 1)}" width="${n1(rx * 2 + 2)}" height="${n1(ly - (ey - ry) + 1)}" fill="${C.skin}"/><path d="M${n1(ex - rx)} ${n1(ly)} Q${ex} ${n1(ly + 3)} ${n1(ex + rx)} ${n1(ly)}" stroke="${C.ol}" stroke-width="3" fill="none"/>`; }
    out += `</g><ellipse cx="${ex}" cy="${ey}" rx="${n1(rx)}" ry="${n1(ry)}" fill="none" stroke="${C.ol}" stroke-width="2.8"/>`;
    // brow: inner end raises with positive angle (worry), drops with negative (suspicion)
    const by = ey - ry - 6 - br;
    const xi = ex + inner * 8, xo = ex - inner * 8;
    out += `<path d="M${n1(xo)} ${n1(by + ba * 2)} Q${ex} ${n1(by - 4)} ${n1(xi)} ${n1(by - ba * 6)}" stroke="${C.brow}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`;
  });
  const ck = s.cheek || 1, cy = s.cheekDy || 0;
  if (ck > 1.15) out += `<ellipse cx="54" cy="${n1(26 + cy)}" rx="${n1(14 * (ck - 0.4))}" ry="${n1(12 * (ck - 0.4))}" fill="${C.skin}" stroke="${C.ol}" stroke-width="2.4"/>`;   // bulging cheek
  out += `<ellipse cx="-10" cy="${n1(28 + cy)}" rx="${n1(14 * ck)}" ry="${n1(10 * ck)}" fill="url(#ckg)"/><ellipse cx="58" cy="${n1(26 - cy)}" rx="${n1(12 * ck)}" ry="${n1(9 * ck)}" fill="url(#ckg)"/>`;
  const ns = s.noseS || 1, nr = s.noseRot || 0;
  out += `<g transform="translate(25,18) rotate(${n1(nr)}) scale(${n1(ns)})"><ellipse cx="0" cy="0" rx="6.5" ry="5.5" fill="${C.nose}" stroke="${C.ol}" stroke-width="2.4"/><circle cx="-2" cy="-2" r="1.8" fill="#fff" opacity="0.8"/>` +
    (ns > 1.05 ? `<circle cx="-2" cy="3" r="1.3" fill="${C.ol}"/><circle cx="3" cy="3" r="1.3" fill="${C.ol}"/>` : '') + `</g>`;
  out += mouthSVG(s.mouth, s.mo);
  return out;
}
function astronaut(f, sil, P = null) {
  const s = P || astroState(f);
  if (!P && OPTS.mouth) { s.mouth = OPTS.mouth[0]; s.mo = OPTS.mouth[1]; }   // episode narration lip-sync override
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
  for (const sole of (P && P.noShadow) || (P && P.noLegs) ? [] : [soleN, soleF]) {
    const surf = P ? (P.surf || GROUND) : (sole[0] < 700 ? GROUND : gTop(sole[0], gatorState(f)));
    const h = Math.max(0, surf - sole[1]); const k = clamp(1 - h / 220);
    if (k > 0) o += `<ellipse cx="${n1(sole[0] + 6)}" cy="${n1(surf + 1)}" rx="${n1(36 * k)}" ry="${n1(7 * k)}" fill="${C.ol}" opacity="${n1(0.22 * k * 100) / 100}"/>`;
  }
  const shorten = (a, b, d) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [b[0] + (a[0] - b[0]) / L * d, b[1] + (a[1] - b[1]) / L * d]; };
  // far arm, far leg
  o += limb([shF, aF.el, aF.wr], 38, C.suitFar) + glove(aF.wr, aF.ang, true);
  const noLegs = P && P.noLegs;
  if (!noLegs && !(P && P.hideFarLeg)) o += limb([hipF, legF.knee, shorten(legF.knee, legF.ankle, 6)], 50, C.suitFar) + boot(soleF, s.ff[2], true);
  // near leg OUTLINE goes under the torso so the hip joint has no seam
  const legNpts = [hipN, legN.knee, shorten(legN.knee, legN.ankle, 6)];
  if (!noLegs) o += limbOutline(legNpts, 50);
  // backpack + torso
  o += `<g transform="translate(${pt(s.hip)}) rotate(${n1(s.lean)})">`;
  o += `<rect x="-82" y="${n1(top + 14)}" width="38" height="${n1(TH * s.squash * 0.66)}" rx="12" fill="${C.pack}" stroke="${C.ol}" stroke-width="5.5"/><path d="M-74 ${n1(top + 30)} Q-62 ${n1(top + 24)} -54 ${n1(top + 30)} M-76 ${n1(top + 70)} L-56 ${n1(top + 70)}" stroke="#B7B0BC" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
  const tid = uid('tor');
  const torso = `M-56 ${n1(top + 30)} Q-58 ${n1(top)} -20 ${n1(top - 2)} L22 ${n1(top - 2)} Q58 ${n1(top)} 56 ${n1(top + 30)} L54 -8 Q52 12 30 12 L-30 12 Q-54 12 -56 -8Z`;
  o += `<defs><clipPath id="${tid}"><path d="${torso}"/></clipPath></defs>`;
  o += `<path d="${torso}" fill="${C.suit2}"/><g clip-path="url(#${tid})"><path d="${torso}" fill="${C.suit}" transform="translate(-7,-6)"/>` +
    `<rect x="-60" y="-14" width="120" height="13" fill="${C.belt}"/></g>`;
  o += `<path d="${torso}" fill="none" stroke="${C.ol}" stroke-width="5.5" stroke-linejoin="round"/>`;
  const beltOverlay = `<g transform="translate(${pt(s.hip)}) rotate(${n1(s.lean)})"><g clip-path="url(#${tid})"><rect x="-60" y="-14" width="120" height="13" fill="${C.belt}"/></g>` +
    `<path d="M-55 -14 L55 -14" stroke="${C.ol}" stroke-width="3.5"/><path d="M-55 -1 L55 -1" stroke="${C.ol}" stroke-width="3" opacity="0.6"/>` +
    `<rect x="-8" y="-20" width="24" height="15" rx="4" fill="${C.buckle}" stroke="${C.ol}" stroke-width="3"/></g>`;
  o += `<rect x="-36" y="${n1(top - 8)}" width="72" height="16" rx="8" fill="${C.belt}" stroke="${C.ol}" stroke-width="4.5"/>`;
  o += star(24, top + 46, 15, C.star);
  o += `</g>`;
  // near leg FILL over the torso's lower edge → seamless hip
  if (!noLegs) o += limbFill(legNpts, 50, C.suit) + `<path d="M${pt(legN.knee)} l0.1 0" stroke="${C.suit2}" stroke-width="0"/>` + boot(soleN, s.nf[2], false);
  o += beltOverlay;   // belt + buckle redrawn over the thigh top so the hip never 'breaks'
  // helmet + face + ant
  const look = P ? (P.look || [0, 0]) : f >= 98 ? (() => { const t = [EYE_N, gTop(EYE_N, gatorState(f)) - 16]; let dx = t[0] - hc[0], dy = t[1] - hc[1]; const d = Math.hypot(dx, dy); return [dx / d, dy / d]; })() : A.lookEarly(stepF(f));
  const rot = s.lean + s.tilt, hid = uid('hel'), wid = uid('win');
  o += `<g transform="translate(${pt(hc)}) rotate(${n1(rot)})">`;
  o += headArt(OPTS.antOnNose ? Object.assign({}, s, { mouth: 'O', mo: 0.55, brows: [6, 0.5, 6, 0.5], eyeScale: 1.15 }) : s, OPTS.antOnNose ? [0.15, 0.95] : look);
  // ant rides on top of the helmet (rotates with it)
  if (P && P.antSVGHelmet !== undefined) o += P.antSVGHelmet;      // scene-supplied ant placement in helmet space
  else if (OPTS.antOnNose) o += `<g transform="translate(44,20) rotate(-10)">${ant(f, 0.9)}</g>`;
  else o += `<g transform="translate(20,-104) rotate(-4)">${ant(f, 1.35)}</g>`;
  o += `</g>`;
  // near arm on top
  if (P && P.holdBehind) o += P.holdBehind(aN.wr, aN.ang);
  o += limb([shN, aN.el, aN.wr], 38, C.suit) + glove(aN.wr, aN.ang, false);
  if (P && P.hold) o += P.hold(aN.wr, aN.ang);                     // prop in the near hand (apple …)
  // shoulder pad hides where the sleeve meets the body
  o += `<ellipse cx="${n1(shN[0])}" cy="${n1(shN[1])}" rx="25" ry="22" fill="${C.suit}" stroke="${C.ol}" stroke-width="5" transform="rotate(${n1(s.lean)} ${n1(shN[0])} ${n1(shN[1])})"/>`;
  if (P && P.rot) o = `<g transform="rotate(${n1(P.rot)} ${pt(s.hip)})">${o}</g>`;
  return { svg: o, state: s, legs: [legN, legF], helm: hc, hands: { near: aN.wr, far: aF.wr }, rot: rot };
}

/* ---------------- frame ---------------- */
let OPTS = {};
function renderFrame(f, opts = {}) {
  UID = 0; OPTS = opts;
  const sil = opts.mode === 'silhouette';
  const astro = astronaut(f, sil);
  const astroS = astro.state;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`;
  s += `<defs><clipPath id="clipBack"><rect x="-500" y="${WL - 60}" width="3000" height="2000"/></clipPath><clipPath id="clipFront"><rect x="-500" y="${WL}" width="3000" height="2000"/></clipPath>` +
    `<clipPath id="aboveWL"><rect x="-500" y="-1000" width="3000" height="${WL + 1000}"/></clipPath>` +
    `<filter id="sil" x="-5%" y="-5%" width="110%" height="110%"><feFlood flood-color="${C.silInk}"/><feComposite in2="SourceAlpha" operator="in"/></filter></defs>`;
  const cam = `<g transform="translate(${W / 2} ${H / 2}) scale(${CAM.z}) translate(${-CAM.cx} ${-CAM.cy})">`;
  if (sil) {
    s += `<rect width="${W}" height="${H}" fill="${C.silBg}"/>` + cam + ``;
    s += `<path d="M-200 ${GROUND} L700 ${GROUND}" stroke="#CFC6B6" stroke-width="3"/><path d="M-200 ${WL} L2200 ${WL}" stroke="#9ED9E0" stroke-width="3"/>`;
    s += `<g filter="url(#sil)"><g clip-path="url(#aboveWL)">${gator(f, astroS, true)}</g>${astro.svg}</g></g>`;
  } else {
    s += cam + background();
    s += ripples(f, false);
    s += gator(f, astroS, false);
    s += ripples(f, true);
    s += island();
    s += astro.svg + '</g>';
  }
  if (opts.counter) s += `<g font-family="Consolas, monospace" font-size="30"><rect x="24" y="${H - 70}" width="600" height="48" rx="8" fill="#000" opacity="0.45"/><text x="40" y="${H - 36}" fill="#fff">${opts.label || ''}</text></g>`;
  s += '</svg>';
  return s.replace(/stroke="#281D35" stroke-width="([\d.]+)"/g, (m, w) => +w < 12 ? `stroke="#281D35" stroke-width="${n1(Math.max(1.4, +w * LINE))}"` : m);
}
function legCheck(f) { const a = astronaut(f, false); return a.legs.map(l => l.clamped); }

function finalize(svg) { return svg.replace(/stroke="#281D35" stroke-width="([\d.]+)"/g, (m, w) => +w < 12 ? `stroke="#281D35" stroke-width="${n1(Math.max(1.4, +w * LINE))}"` : m); }
function resetUID() { UID = 0; }
return { W, H, FPS, FRAMES, renderFrame, legCheck, palette: C, VO_START, antSVG: (f, k) => ant(f, k), CAM,
  lib: { C, E, track, stepTrack, clamp, lerp, sm, n1, pt, rp, dirA, astronaut, astroState, gator, gatorState, gTop, contourY, ant, background, island, ship, ripples, star, flower, cloud,
    WL, GROUND, CONTACT_X, EYE_N, EYE_F, NOSE_X, gx, finalize, resetUID, helmetCenter, uid: p => uid(p), TH, setOpts: o => { OPTS = o; } } };
}));
