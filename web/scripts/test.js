// Kontrollon që çdo nivel të jetë i plotë dhe i kalueshëm.
import fs from 'node:fs';
import { play } from './bot.js';
import { Game } from '../src/engine.js';
import { endlessLevel, rushLevel, bonusLevel, labLevel } from '../src/generator.js';
const { levels } = JSON.parse(fs.readFileSync('src/levels.json')); let bad = 0;
const check = (n, l) => {
  const g = new Game(l), shut = g.dist(g.start.x, g.start.y), key = [...g.items].find(([, c]) => c === 'K')?.[0];
  if (g.doors.size && (key === undefined || shut[key] < 0)) { bad++; console.log(n, 'çelësi nuk arrihet'); } g.unlocked = true; const gatesOpen = g.dist(g.start.x, g.start.y);
  const cells = [...g.items.keys(), g.exit.y * g.w + g.exit.x, ...Object.keys(g.link).map(Number)];
  if (cells.some(i => gatesOpen[i] < 0)) { bad++; console.log(n, 'ka vende të paarritshme'); }
  if (Object.values(g.tunnels).some(t => t.length !== 2)) { bad++; console.log(n, 'ka tunel pa çift'); }
};
for (const l of levels) {
  check('niveli ' + l.id, l);
  const r = Array.from({ length: 40 }, (_, s) => play(l, 900 + s)); const w = r.filter(g => g.state === 'won');
  if (w.length < (l.id > 40 ? 20 : 28) || !w.some(g => g.stars() === 3)) { bad++; console.log('niveli', l.id, 'fitore', w.length, 'tre yje', w.filter(g => g.stars() === 3).length); }
}
for (let s = 0; s < 40; s++) for (let r = 1; r < 16; r++) check(`pa fund ${s}/${r}`, endlessLevel(r, s * 1000));
for (let s = 0; s < 40; s++) { for (let r = 1; r < 16; r++) check(`kundër kohës ${s}/${r}`, rushLevel(r, s * 1000)); check('thesari ' + s, bonusLevel(s * 77)); for (let q = 0; q < 12; q++) check(`labirinti im ${s}/${q}`, labLevel({ size: q % 3, cats: 1 + q % 5, speed: q % 3, ex: [0, 1, 2, 3, 4, 5].filter(k => (s * 7 + q) >> k & 1) }, s * 100 + q)); }
// Gjuhët: çdo tekst ekziston në çdo gjuhë
const { TEXT, LANGS } = await import('../src/i18n.js');
const flat = (o, p = '') => Object.entries(o).flatMap(([k, v]) => Array.isArray(v) ? [p + k + v.length] : typeof v === 'object' ? flat(v, p + k + '.') : [p + k + (v.match(/{n}/g) || []).length]);
const base = flat(TEXT.en); for (const l of LANGS) { const have = new Set(flat(TEXT[l])), miss = base.filter(k => !have.has(k)); if (miss.length) { bad++; console.log(l, 'mungojnë', miss); } }
// Ndeshja online: 2–4 lojtarë arrijnë gjithmonë në fund
const { Match } = await import('../src/match.js');
for (let n = 2; n < 5; n++) for (let k = 0; k < 10; k++) { const m = new Match(k * 91 + n); for (let i = 0; i < n; i++) m.add(i + 1, null); m.start(1); let big = 0; for (let s = 0; s < 9000 && m.ph !== 'end'; s++) { for (let i = 1; i <= n; i++) if (Math.random() < 0.2) m.input(i, (Math.random() * 4) | 0); m.tick(0.05); if (k % 3 === 2 && s === 300) m.remove(n); big = Math.max(big, JSON.stringify(m.state()).length); } if (m.ph !== 'end' || big > 3500) { bad++; console.log('ndeshja', n, k, m.ph, big); } }
console.log(bad ? `${bad} probleme` : `${levels.length} nivele dhe 600 raunde pa fund: në rregull`); process.exit(bad ? 1 : 0);
