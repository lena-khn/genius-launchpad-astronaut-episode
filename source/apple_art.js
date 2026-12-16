/* Apple model (from the client's Astronaut-Apple.svg apple, restyled to the supplied bitten-apple reference).
   appleArt({ bites: 0|1|2, side: 'L'|'R', k: scale, face: {...} | null, id: unique-id-prefix })
   Bites are cut out of the silhouette (mask) with a wavy cream flesh edge, on the side of the biter. */
(function (root) {
  const OL = '#281d35';
  const BODY = 'M1069 345C1001 293 974 422 1046 448Q1056 450 1071 445C1122 467 1166 315 1088 337Z';
  const n = v => Math.round(v * 10) / 10;
  function biteCircles(bites, side) {
    const sx = side === 'L' ? -1 : 1, cx = x => 1068 + sx * (x - 1068);
    let c = [];
    if (bites >= 1) c = c.concat([[1146, 362, 26], [1150, 396, 30], [1142, 428, 24]]);
    if (bites >= 2) c = c.concat([[1124, 452, 28], [1150, 336, 20]]);
    const sc = [];   // teeth scallops along the inner (apple-side) edge
    for (const [x, y, r] of c) for (let a = -60; a <= 60; a += 30) { const t = a * Math.PI / 180; sc.push([x - Math.cos(t) * r, y + Math.sin(t) * r, 8]); }
    return c.concat(sc).map(([x, y, r]) => [cx(x), y, r]);
  }
  function appleArt(o = {}) {
    const bites = o.bites || 0, side = o.side || 'R', k = o.k === undefined ? 1 : o.k, id = o.id || ('ap' + Math.floor(Math.random() * 1e9));
    let s = `<g transform="scale(${n(k * 1.58)}) translate(-1068,-392)">`;
    let body = `<defs><clipPath id="${id}b"><path d="${BODY}"/></clipPath></defs><path d="${BODY}" fill="#F2231F"/><g clip-path="url(#${id}b)">` +
      `<path d="M1006 410 Q1030 452 1071 445 C1110 460 1140 420 1146 380 Q1120 440 1060 430 Q1026 428 1006 410Z" fill="#C8181A"/>` +
      `<path d="M1090 352 Q1118 346 1128 372" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity="0.95"/><path d="M1095 366 Q1110 362 1118 378" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.8"/>` +
      `<path d="M1017 376Q1017 361 1033 352" stroke="#ff9351" stroke-width="9" fill="none" stroke-linecap="round"/></g>`;
    if (bites > 0) {
      const cs = biteCircles(bites, side);
      const circles = (fill, extra = '') => cs.map(([x, y, r]) => `<circle cx="${n(x)}" cy="${n(y)}" r="${r}" ${fill} ${extra}/>`).join('');
      s += `<defs><mask id="${id}m" maskUnits="userSpaceOnUse" x="900" y="250" width="350" height="300"><rect x="900" y="250" width="350" height="300" fill="#fff"/>${circles('fill="#000"')}</mask>` +
        `<clipPath id="${id}c"><path d="${BODY}"/></clipPath></defs>`;
      s += `<g mask="url(#${id}m)">${body}<g clip-path="url(#${id}c)">${circles('fill="none"', 'stroke="#FFF6DF" stroke-width="16"')}</g>` +
        `<path d="${BODY}" fill="none" stroke="${OL}" stroke-width="7"/><g clip-path="url(#${id}c)">${circles('fill="none"', `stroke="${OL}" stroke-width="5"`)}</g></g>`;
    } else s += body + `<path d="${BODY}" fill="none" stroke="${OL}" stroke-width="7" stroke-linejoin="round"/>`;
    // stem + leaf (with a vein), as in the client's apple
    const leaf = o.face ? o.face.leaf || 0 : 0;
    s += `<path d="M1070 352L1075 297" stroke="#6B3E1E" stroke-width="9" stroke-linecap="round"/><path d="M1070 352L1075 297" stroke="${OL}" stroke-width="2" fill="none" opacity="0.4"/>` +
      `<g transform="rotate(${n(leaf)} 1076 326)"><path d="M1076 326Q1096 273 1147 286Q1117 335 1076 326Z" fill="#77aa36" stroke="${OL}" stroke-width="6" stroke-linejoin="round"/><path d="M1080 322 Q1110 300 1140 290" stroke="#5B8A26" stroke-width="3.5" fill="none" stroke-linecap="round"/></g>`;
    if (o.face) {   // singing / talking apple face (art style: dark oval eyes, open mouth)
      const f = o.face, op = f.open || 0, bl = f.blink || 0, br = f.brow || 0;
      s += `<g stroke="${OL}" stroke-linecap="round">` +
        `<path d="M1030 ${n(370 - br * 6)} q10 -8 20 0 M1086 ${n(366 - br * 6)} q10 -8 20 0" stroke-width="4.5" fill="none"/>` +
        `<ellipse cx="1040" cy="388" rx="7" ry="${n(Math.max(1.5, 11 * (1 - bl)))}" fill="${OL}" stroke="none"/><ellipse cx="1096" cy="384" rx="7" ry="${n(Math.max(1.5, 11 * (1 - bl)))}" fill="${OL}" stroke="none"/>` +
        (bl < 0.5 ? `<circle cx="1038" cy="383" r="2.4" fill="#fff" stroke="none"/><circle cx="1094" cy="379" r="2.4" fill="#fff" stroke="none"/>` : '') +
        `<ellipse cx="1026" cy="406" rx="10" ry="6" fill="#ff9aa5" stroke="none" opacity="0.8"/><ellipse cx="1110" cy="402" rx="9" ry="6" fill="#ff9aa5" stroke="none" opacity="0.8"/>`;
      if (op > 0.05) s += `<path d="M1052 404 Q1068 ${n(404 + 34 * op)} 1084 402 Q1068 ${n(398 - 3 * op)} 1052 404Z" fill="${OL}" stroke-width="3"/><ellipse cx="1068" cy="${n(404 + 22 * op)}" rx="${n(6 * op + 2)}" ry="${n(3 * op + 1)}" fill="#f37456" stroke="none"/>`;
      else s += `<path d="M1052 ${n(404 - 2 * (f.smile || 0))} Q1068 ${n(414 + 6 * (f.smile || 0))} 1084 ${n(402 - 2 * (f.smile || 0))}" stroke-width="4.5" fill="none"/>`;
      if (f.crunch) s += `<path d="M1056 408 l5 -5 l5 5 l5 -5 l5 5 l5 -5" stroke="#fff" stroke-width="3" fill="none"/>`;
      s += `</g>`;
    }
    return s + '</g>';
  }
  if (typeof module === 'object' && module.exports) module.exports = { appleArt };
  else root.AppleArt = { appleArt };
})(typeof self !== 'undefined' ? self : this);
