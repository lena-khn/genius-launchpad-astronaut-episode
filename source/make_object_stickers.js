/* Renders the lesson's object pictures (transparent PNG, sticker style) into cards/objects/.
   apple / alligator / ant: the supplied sticker SVGs. astronaut: the show rig. sun / fish: drawn here. */
const fs = require('fs'), path = require('path'); const { Resvg } = require(process.env.RESVG_PATH);
const L = require('./scene_log.js').lib;
const out = n => path.join(__dirname, 'cards/objects', n + '.png');
function save(name, svg, w) { fs.writeFileSync(out(name), new Resvg(svg, { fitTo: { mode: 'width', value: w }, background: 'rgba(0,0,0,0)' }).render().asPng()); }
for (const k of ['Apple', 'Alligator', 'Ant']) save(k.toLowerCase(), fs.readFileSync(path.join(__dirname, 'assets/sticker_' + k + '_supplied.svg'), 'utf8'), 600);
const OL = '#2A2233';
const sun = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-160 -160 320 320" width="600" height="600">` +
  [...Array(12).keys()].map(i => { const a = i * 30; return `<g transform="rotate(${a})"><path d="M0 -150 L22 -100 L-22 -100Z" fill="#FFB300" stroke="${OL}" stroke-width="9" stroke-linejoin="round"/></g>`; }).join('') +
  `<circle r="96" fill="#FFD233" stroke="${OL}" stroke-width="10"/><circle cx="-34" cy="-12" r="11" fill="${OL}"/><circle cx="34" cy="-12" r="11" fill="${OL}"/><circle cx="-30" cy="-16" r="4" fill="#fff"/><circle cx="38" cy="-16" r="4" fill="#fff"/>` +
  `<path d="M-34 22 Q0 54 34 22" fill="none" stroke="${OL}" stroke-width="9" stroke-linecap="round"/><ellipse cx="-56" cy="18" rx="16" ry="10" fill="#FF8A7A" opacity=".8"/><ellipse cx="56" cy="18" rx="16" ry="10" fill="#FF8A7A" opacity=".8"/></svg>`;
save('sun', sun, 600);
const fish = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-190 -130 380 260" width="700" height="479">` +
  `<path d="M95 0 L175 -70 Q160 0 175 70 Z" fill="#FF8C2B" stroke="${OL}" stroke-width="10" stroke-linejoin="round"/>` +
  `<path d="M-20 -78 Q10 -125 60 -82 Z" fill="#FF8C2B" stroke="${OL}" stroke-width="9" stroke-linejoin="round"/>` +
  `<ellipse cx="-10" cy="0" rx="125" ry="85" fill="#36A9F2" stroke="${OL}" stroke-width="10"/>` +
  `<path d="M30 -70 Q55 0 30 70" fill="none" stroke="#1E7FC2" stroke-width="8" stroke-linecap="round"/><path d="M60 -55 Q80 0 60 55" fill="none" stroke="#1E7FC2" stroke-width="8" stroke-linecap="round"/>` +
  `<circle cx="-70" cy="-18" r="22" fill="#fff" stroke="${OL}" stroke-width="7"/><circle cx="-74" cy="-16" r="11" fill="${OL}"/><circle cx="-78" cy="-20" r="4" fill="#fff"/>` +
  `<path d="M-118 22 Q-100 38 -84 24" fill="none" stroke="${OL}" stroke-width="8" stroke-linecap="round"/><ellipse cx="-40" cy="20" rx="14" ry="9" fill="#FF8A7A" opacity=".8"/></svg>`;
save('fish', fish, 700);
L.resetUID && L.resetUID();
const P = Object.assign(L.astroState(0), { surf: L.GROUND, brows: [2, 0.1, 2, 0.1], hip: [0, 0], nf: [28, 160, 0], ff: [-30, 160, 0], na: [96, -6], fa: [10, 20], look: [1, 0.25], mouth: 'happy', mo: 1, noShadow: true, antSVGHelmet: '', lid: 1 });
let a; try { a = L.astronaut(0, false, P).svg; } catch (e) { console.log('astro pose fallback', e.message); a = L.astronaut(0, false).svg; }
save('astronaut', L.finalize ? L.finalize(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-200 -330 400 560" width="600" height="840"><g transform="scale(-1,1)">${a}</g></svg>`) : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-200 -330 400 560"><g transform="scale(-1,1)">${a}</g></svg>`, 600);
console.log('ok');
