import fs from 'node:fs';
import { makeLevel } from '../src/generator.js';
import { play } from './bot.js';
const T = 40, levels = [];
const catSets = [
  ['S', 'S', 'SS', 'S', 'SS', 'C', 'SS', 'SC'],
  ['S', 'SS', 'C', 'SC', 'SS', 'SC', 'A', 'SA'],
  ['S', 'SS', 'C', 'SS', 'SC', 'A', 'SC', 'SA'],
  ['SS', 'SC', 'SA', 'SSC', 'CA', 'SSA', 'SCA', 'SCA'],
  ['SC', 'SA', 'CA', 'SSC', 'SCA', 'SCA', 'SSCA', 'SCCA'],
];
// 100 nivelet e para nuk krijohen më sërish, që përparimi i lojtarëve të mbetet i vlefshëm (përdor --nga-fillimi)
const old = process.argv.includes('--nga-fillimi') ? [] : JSON.parse(fs.readFileSync('src/levels.json')).levels.slice(0, 100); levels.push(...old);
if (!old.length) for (let world = 0; world < 5; world++) for (let k = 0; k < 8; k++) {
  const id = world * 8 + k, big = Math.min(2, (id / 13) | 0);
  const base = {
    w: k < 2 && !world ? 9 : big === 2 ? 13 : 11, h: k < 2 && !world ? 13 : [15, 17, 19][big], loops: 0.3 + 0.05 * world,
    cheese: Math.min(16, 5 + Math.round(id * 0.24) + (k > 3)), cats: [...catSets[world][k]],
    catSpeed: +(2.1 + id * 0.038 - (k === 0 ? 0.15 : 0)).toFixed(2),
    tunnels: world === 0 ? 0 : world === 1 ? (k > 4 ? 2 : 1) : k % 2, gates: world >= 3 ? 2 + (k >> 1) : 0,
    milk: k >= 2 || world ? 1 : 0, pepper: (k >= 5 || world > 1) ? 1 : 0, dark: world === 2 || (world === 4 && k % 3 === 2),
  };
  let ok = null;
  for (let tr = 0; tr < 200 && !ok; tr++) {
    const L = makeLevel({ ...base, seed: 1000 * id + tr + 5 });
    const runs = Array.from({ length: T }, (_, s) => play(L, s + 1)), wins = runs.filter(g => g.state === 'won');
    const clean = wins.filter(g => g.lives === 3).length;
    if (wins.length >= T * 0.85 && clean >= T * (id < 8 ? 0.6 : 0.3)) {
      const ts = wins.map(g => g.time).sort((a, b) => a - b), med = ts[ts.length >> 1];
      L.par = Math.ceil(Math.max(L.par, med * 1.35) / 5) * 5;
      ok = { id: id + 1, world: world + 1, ...L };
      console.log(`niveli ${id + 1}: bota ${world + 1}, mace ${base.cats.join('')}, fitore ${wins.length}/${T}, pa humbur jetë ${wins.filter(g => g.lives === 3).length}, mesatarja ${med.toFixed(0)}s, koha për yll ${L.par}s`);
    }
  }
  if (!ok) throw new Error('Niveli ' + (id + 1) + ' nuk u gjet');
  levels.push(ok);
}
// Botët 6–10: nga 12 nivele. Çdo botë ka pengesën e vet dhe shpejtësia rritet valë-valë, me një nivel më të lehtë në fillim
const MORE = [
  { cats: ['S', 'SS', 'SC', 'SA', 'SSC', 'CA', 'SCA', 'SSA', 'SCA', 'SSCA', 'CCA', 'SSCA'], v: 2.75, d: 0.055, f: k => ({ water: 4 + (k >> 1), tunnels: k % 3 === 2 ? 1 : 0 }) },
  { cats: ['S', 'SC', 'SA', 'SS', 'CA', 'SSC', 'SCA', 'SSA', 'CCA', 'SCA', 'SSCA', 'SCCA'], v: 2.8, d: 0.055, f: k => ({ ice: 3 + (k >> 1), tunnels: k % 2 }) },
  { cats: ['SS', 'SA', 'SC', 'CA', 'SSA', 'SCA', 'SSC', 'CCA', 'SCA', 'SSCA', 'SCAA', 'SCCA'], v: 2.9, d: 0.055, f: k => ({ storm: true, gates: 1 + (k >> 2), pepper: 2 }) },
  { cats: ['SSS', 'SSSS', 'SSC', 'SSSA', 'SSSS', 'SSCA', 'SSSC', 'SSSSS', 'SSCC', 'SSSCA', 'SSSSC', 'SSSCA'], v: 2.75, d: 0.055, f: k => ({ cheese: 14 + (k >> 1), milk: 2, tunnels: 2, water: k > 5 ? 3 : 0 }) },
  { cats: ['SC', 'SCA', 'CA', 'SCA', 'CCA', 'SSCA', 'SCA', 'SCCA', 'SCAA', 'SCCA', 'SSCCA', 'SCCAA'], v: 3.0, d: 0.06, f: k => ({ ice: 2 + (k >> 1), tunnels: 2, gates: k >> 2, dark: k % 4 === 3, storm: k % 4 === 1 }) },
];
// Botët 11–15: nga 10 nivele, me shkurre, çelësa dhe llavë
const NEW = [
  { cats: ['S', 'SC', 'CA', 'SCA', 'CCA', 'SSCA', 'SCCA', 'CCAA', 'SCCA', 'SCCAA'], v: 2.9, d: 0.06, f: k => ({ bush: 5 + (k >> 2), tunnels: k % 2 }) },
  { cats: ['S', 'SC', 'SA', 'SCA', 'SSC', 'CCA', 'SCA', 'SSCA', 'SCCA', 'SCCA'], v: 2.85, d: 0.06, f: k => ({ vaults: 1 + (k > 3), water: k % 3 === 2 ? 4 : 0, tunnels: 1 }) },
  { cats: ['S', 'SC', 'SA', 'CA', 'SCA', 'SSC', 'SCA', 'SSCA', 'SCCA', 'SSCA'], v: 2.8, d: 0.06, f: k => ({ fire: 4 + (k >> 1), tunnels: k % 2, gates: k > 6 ? 2 : 0 }) },
  { cats: ['SS', 'SCA', 'SSCA', 'CCA', 'SCCA', 'SSCA', 'SCCA', 'SSCCA', 'SCCA', 'SSCCA'], v: 2.95, d: 0.06, f: k => ({ bush: 5, tunnels: 2, ice: k % 2 ? 3 : 0, vaults: k % 3 === 2 ? 1 : 0 }) },
  { cats: ['SC', 'SCA', 'SCA', 'CCA', 'SSCA', 'SCCA', 'SCCA', 'SSCCA', 'SCCAA', 'SCCAA'], v: 3.0, d: 0.065, f: k => ({ bush: 3, fire: 2 + (k >> 1), vaults: 1 + (k > 5), tunnels: 2, dark: k % 4 === 3, storm: k % 4 === 1, milk: 1 + (k > 4) }) },
];
if (old.length < 100) MORE.forEach((M, w) => { for (let k = 0; k < 12; k++) {
  const id = 40 + w * 12 + k, B = { w: k < 3 ? 11 : 13, h: k < 3 ? 17 : 19, loops: 0.42 + 0.02 * w, cheese: Math.min(17, 9 + w + (k >> 1)), cats: [...M.cats[k]], catSpeed: +(M.v + k * M.d).toFixed(2), milk: 1, pepper: 1, ...M.f(k) };
  let ok = null, best = 0; const need = k === 0 ? 0.92 : 0.85 - k * 0.012;
  for (let tr = 0; tr < 260 && !ok; tr++) {
    const L = makeLevel({ ...B, seed: 1000 * id + tr + 5 }), Q = Array.from({ length: 12 }, (_, s) => play(L, s + 1)).filter(g => g.state === 'won').length; if (Q < 12 * (need - 0.12)) continue;
    const wins = Array.from({ length: T }, (_, s) => play(L, s + 101)).filter(g => g.state === 'won'), clean = wins.filter(g => g.lives === 3).length; best = Math.max(best, wins.length);
    if (wins.length < T * need || clean < T * 0.25) continue;
    const ts = wins.map(g => g.time).sort((a, b) => a - b); L.par = Math.ceil(Math.max(L.par, ts[ts.length >> 1] * 1.3) / 5) * 5; ok = { id: id + 1, world: 6 + w, ...L };
    console.log(`niveli ${id + 1}: bota ${6 + w}, mace ${M.cats[k]}, fitore ${wins.length}/${T}, pa kapje ${clean}, yll ${L.par}s, prova ${tr + 1}`);
  }
  if (!ok) throw new Error('Niveli ' + (id + 1) + ' nuk u gjet, më i miri ' + best); levels.push(ok);
} });
NEW.forEach((M, w) => { for (let k = 0; k < 10; k++) {
  const id = 100 + w * 10 + k, B = { w: k < 2 ? 11 : 13, h: k < 2 ? 17 : 19, loops: 0.48 + 0.01 * w, cheese: Math.min(17, 10 + w + (k >> 1)), cats: [...M.cats[k]], catSpeed: +(M.v + k * M.d).toFixed(2), milk: 1, pepper: 1, ...M.f(k) }; let ok = null, best = 0; const need = k === 0 ? 0.92 : 0.85 - k * 0.014;
  for (let tr = 0; tr < 400 && !ok; tr++) {
    const L = makeLevel({ ...B, seed: 1000 * id + tr + 5 }), txt = L.rows.join(''); if (['bush', 'h', 'fire', 'f', 'vaults', 'D'].some((q, i, a) => i % 2 === 0 && B[q] && !txt.includes(a[i + 1]))) continue;
    const Q = Array.from({ length: 12 }, (_, s) => play(L, s + 1)).filter(g => g.state === 'won').length; if (Q < 12 * (need - 0.12)) continue;
    const wins = Array.from({ length: T }, (_, s) => play(L, s + 101)).filter(g => g.state === 'won'), clean = wins.filter(g => g.lives === 3).length; best = Math.max(best, wins.length); if (wins.length < T * need || clean < T * 0.25) continue;
    const ts = wins.map(g => g.time).sort((a, b) => a - b); L.par = Math.ceil(Math.max(L.par, ts[ts.length >> 1] * 1.3) / 5) * 5; ok = { id: id + 1, world: 11 + w, ...L };
    console.log(`niveli ${id + 1}: bota ${11 + w}, mace ${M.cats[k]}, fitore ${wins.length}/${T}, pa kapje ${clean}, yll ${L.par}s, prova ${tr + 1}`);
  }
  if (!ok) throw new Error('Niveli ' + (id + 1) + ' nuk u gjet, më i miri ' + best); levels.push(ok);
} });
fs.writeFileSync('src/levels.json', '{"levels":[\n' + levels.map(l => JSON.stringify(l)).join(',\n') + '\n]}\n');
