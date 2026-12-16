// Usage: node render_log.js <outDir> [--fps 30] [--mode silhouette] [--counter] [--frames 0-239 | 12,36,80] [--key24 0,36,92] [--scale 2]
// Keyframes are authored on a 24 fps clock; --fps resamples them continuously (30 = matches presenter footage).
// Requires: npm i @resvg/resvg-js
const fs = require('fs'), path = require('path');
const { Resvg } = require(process.env.RESVG_PATH || '@resvg/resvg-js');
const Scene = require('./scene_log.js');
const args = process.argv.slice(2);
const out = args[0]; fs.mkdirSync(out, { recursive: true });
const opt = n => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
const mode = opt('--mode'), counter = args.includes('--counter'), scale = +(opt('--scale') || 1), fps = +(opt('--fps') || 30);
const total = Math.round(Scene.FRAMES / Scene.FPS * fps);
let jobs = [...Array(total).keys()].map(i => ({ name: i, f24: i * Scene.FPS / fps }));
const fr = opt('--frames');
if (fr) { const set = fr.includes('-') ? (([a, b]) => jobs.filter(j => j.name >= a && j.name <= b))(fr.split('-').map(Number)) : fr.split(',').map(Number).map(n => jobs[n]); jobs = set; }
const k24 = opt('--key24');
if (k24) jobs = k24.split(',').map(Number).map(f => ({ name: f, f24: f }));   // named by 24-fps key number
let warn = 0;
for (const j of jobs) {
  const ep = 59 + j.f24 / Scene.FPS;
  const label = `reel f ${String(j.name).padStart(3, '0')} @${fps}  |  ep ${String(Math.floor(ep / 60)).padStart(2, '0')}:${(ep % 60).toFixed(2).padStart(5, '0')}`;
  const svg = Scene.renderFrame(j.f24, { mode, counter, label });
  const png = new Resvg(svg, { fitTo: { mode: 'width', value: Scene.W * scale }, font: { loadSystemFonts: true } }).render().asPng();
  fs.writeFileSync(path.join(out, `f${String(j.name).padStart(4, '0')}.png`), png);
  const lc = Scene.legCheck(j.f24); if (lc[0] || lc[1]) warn++;
}
console.log(`rendered ${jobs.length} frames (${fps} fps) → ${out}; full-stretch leg frames: ${warn}`);
