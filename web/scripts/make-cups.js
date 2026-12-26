// Krijon labirintet e turneve: 5 kupa × 3 ndeshje × 3 variante, të provuara nga lojtari automatik.
import fs from 'node:fs';
import { makeLevel, cupSpec, points } from '../src/generator.js';
import { play } from './bot.js';
const T = 40, out = [];
for (let d = 0; d < 15; d++) {
  const v = [], lo = d < 9 ? 0.85 : 0.85 - (d - 8) * 0.07, info = [];
  for (let s = 0; v.length < 3 && s < 400; s++) {
    const L = makeLevel(cupSpec(d, 50000 + d * 1000 + s)), R = Array.from({ length: T }, (_, k) => play(L, k + 1, 200)), W = R.filter(g => g.state === 'won'); if (W.length < T * lo) continue;
    const ts = W.map(g => g.time).sort((a, b) => a - b); L.par = Math.ceil(Math.max(L.par, ts[ts.length >> 1] * 1.2) / 5) * 5;
    const ps = W.map(points).sort((a, b) => a - b), med = ps[ps.length >> 1]; L.goal = Math.round(med * (0.55 + d * 0.022) / 5) * 5; // sa pikë bën rivali
    info.push(`${W.length}/${T} pa kapje ${W.filter(g => g.lives === 3).length}, rivali ${L.goal}, kalojnë ${R.filter(g => g.state === 'won' && points(g) > L.goal).length}`); v.push(L);
  }
  if (v.length < 3) throw new Error('shkalla ' + d); out.push(v); console.log(d, info.join(' | '));
}
fs.writeFileSync('src/cups.json', '[\n' + out.map(v => JSON.stringify(v)).join(',\n') + '\n]\n');
