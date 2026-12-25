// Përparimi i lojtarit: rangu, misionet, medaljet, ditët rresht dhe kupat.
import { rng } from './engine.js';
import { dayKey } from './generator.js';
export const NICKS = ['Zuzu', 'Kiko', 'Lulu', 'Momo', 'Nino', 'Tiko', 'Riko', 'Luma', 'Nova', 'Zeno', 'Milo', 'Kiwi', 'Mango', 'Rumi', 'Tango', 'Bingo', 'Rocky', 'Sunny', 'Pixel', 'Turbo', 'Comet', 'Ninja', 'Yoyo', 'Leo', 'Neo', 'Zoe', 'Mia', 'Kai', 'Bibo', 'Dodo', 'Vivi', 'Tofu', 'Zigzag', 'Banjo', 'Robo', 'Pepper'];
export const newNick = () => [(Math.random() * NICKS.length) | 0, 10 + ((Math.random() * 990) | 0)];
export const nickText = n => NICKS[n[0]] + n[1];
export const TIERS = { stars: [15, 120, 300], levels: [8, 40, 100], items: [100, 1000, 5000], clean: [5, 25, 75], cups: [2, 3, 5], wins: [3, 10, 50], streak: [3, 7, 30], endless: [20, 60, 150] };
const POOL = [['items', [30, 50, 80]], ['clean', [2, 3, 4]], ['levels', [2, 3, 4]], ['combo', [3, 4, 5]], ['milk', [2, 3, 4]], ['match', [2, 2, 3]]];
export const freshP = () => ({ xp: 0, items: 0, clean: 0, wins: 0, games: 0, cups: [0, 0, 0, 0, 0], cup: null, day: '', streak: 0, top: 0, daily: { d: '', best: 0 }, days: {}, mis: { d: '', v: {}, paid: [] }, badges: {}, nick: newNick(), name: '', world: false, key: '' });
export const rankOf = xp => Math.floor((Math.max(0, xp) / 100) ** (2 / 3)) + 1;
export const xpFor = r => Math.ceil(100 * (r - 1) ** 1.5);
export function missions(d = dayKey()) { // tri misione në ditë, të njëjta për të gjithë
  const R = rng(Math.floor(Date.parse(d + 'T00:00:00Z') / 864e5) * 97 + 5), p = [...POOL], out = [];
  while (out.length < 3) { const [k, v] = p.splice((R() * p.length) | 0, 1)[0]; out.push([k, v[(R() * 3) | 0]]); } return out;
}
export function tracker(save, tell) { // tell(lloji, vlera): njoftimet në ekran
  const P = () => save.p, today = () => { const d = dayKey(), p = P(); if (p.mis.d !== d) p.mis = { d, v: {}, paid: [] }; return d; };
  const value = { stars: () => save.stars.reduce((a, b) => a + (b || 0), 0), levels: () => save.stars.filter(Boolean).length, items: () => P().items, clean: () => P().clean, cups: () => P().cups.filter(Boolean).length, wins: () => P().wins, streak: () => P().top, endless: () => save.endless };
  const T = {
    value: k => value[k](), tier: k => TIERS[k].filter(n => value[k]() >= n).length,
    gain(n) { const a = rankOf(P().xp); P().xp += Math.round(n); if (rankOf(P().xp) > a) tell('rank', rankOf(P().xp)); return Math.round(n); },
    count(k, n = 1, max = false) { today(); const v = P().mis.v; v[k] = max ? Math.max(v[k] || 0, n) : (v[k] || 0) + n; if (k === 'items' || k === 'clean') P()[k] += n; missions().forEach(([m, need], i) => { if (m === k && v[k] >= need && !P().mis.paid.includes(i)) { P().mis.paid.push(i); tell('mission', [m, need]); T.gain(60); } }); },
    played() { const d = today(), p = P(); p.games++; if (p.day !== d) { p.streak = Date.parse(d) - Date.parse(p.day || 0) === 864e5 ? p.streak + 1 : 1; p.day = d; p.top = Math.max(p.top, p.streak); } },
    streak() { const p = P(), gap = Date.parse(today()) - Date.parse(p.day || 0); return gap <= 864e5 ? p.streak : 0; },
    check() { for (const k of Object.keys(TIERS)) { const t = T.tier(k), had = P().badges[k] || 0; if (t > had) { P().badges[k] = t; tell('badge', [k, t]); T.gain(50 * t); } } },
    today,
  };
  return T;
}
// ---------- Vizatimet
import { ell, tri, star, exit } from './art.js';
import { mouse, cat, item } from './chars.js';
export const METAL = [['#4a4175', '#655b96', '#7d73ad'], ['#8a4b1e', '#cf8246', '#f0b27c'], ['#737d92', '#b9c3d6', '#eef3fb'], ['#a86c06', '#ffc93c', '#fff0a8'], ['#2c78a8', '#7fdcff', '#e6fbff'], ['#7a1fa0', '#d45bf0', '#ffd0ff']];
export function trophy(c, m) {
  const [d, b, l] = METAL[m]; c.lineCap = 'round'; c.lineWidth = 0.09; c.strokeStyle = d; for (const q of [-1, 1]) { c.beginPath(); c.arc(q * 0.25, -0.17, 0.13, 0, Math.PI * 2); c.stroke(); }
  c.fillStyle = d; c.beginPath(); c.roundRect(-0.24, 0.29, 0.48, 0.14, 0.04); c.fill(); c.fillRect(-0.07, 0.05, 0.14, 0.28);
  const cup = (g, f) => { c.fillStyle = f; c.beginPath(); c.moveTo(-0.29 + g, -0.4 + g); c.lineTo(0.29 - g, -0.4 + g); c.bezierCurveTo(0.29 - g, 0.02, 0.15, 0.17 - g, 0, 0.17 - g); c.bezierCurveTo(-0.15, 0.17 - g, -0.29 + g, 0.02, -0.29 + g, -0.4 + g); c.fill(); };
  cup(0, d); cup(0.045, b); ell(c, -0.13, -0.2, 0.04, 0.12, l, 0.12); c.save(); c.translate(0.03, -0.17); c.scale(0.3, 0.3); star(c, true); c.restore();
}
const mini = (c, s, f) => { c.save(); c.scale(s, s); f(c); c.restore(); };
const GLYPH = {
  stars: c => mini(c, 0.55, x => star(x, true)), levels: c => mini(c, 0.5, x => exit(x, true, 0)), items: c => mini(c, 0.75, x => item(x, 0)), clean: c => mini(c, 0.52, x => mouse(x, 0, false)), cups: c => mini(c, 0.56, x => trophy(x, 3)),
  wins: c => { c.save(); c.translate(-0.13, 0); mini(c, 0.4, x => mouse(x, 0, false)); c.translate(0.27, 0); mini(c, 0.36, x => cat(x, 'S', 0, 'hunt')); c.restore(); },
  streak: c => { c.fillStyle = '#fff'; c.beginPath(); c.roundRect(-0.21, -0.19, 0.42, 0.4, 0.06); c.fill(); c.fillStyle = '#ee3d55'; c.beginPath(); c.roundRect(-0.21, -0.19, 0.42, 0.13, [0.06, 0.06, 0, 0]); c.fill(); c.strokeStyle = '#1f9d6b'; c.lineWidth = 0.06; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(-0.1, 0.07); c.lineTo(-0.02, 0.14); c.lineTo(0.12, -0.01); c.stroke(); },
  endless: c => { for (const [w, f] of [[0.13, '#20193f'], [0.07, '#7fe08a']]) { c.strokeStyle = f; c.lineWidth = w; c.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2, k = 0.24 / (1 + Math.sin(a) ** 2); c.lineTo(Math.cos(a) * k, Math.sin(a) * Math.cos(a) * k * 1.3); } c.stroke(); } },
};
export function medal(c, k, t) {
  const [d, b, l] = METAL[t]; if (t) { tri(c, [[-0.26, 0.1], [-0.02, 0.2], [-0.2, 0.49]], '#ee3d55'); tri(c, [[0.26, 0.1], [0.02, 0.2], [0.2, 0.49]], '#c4243d'); }
  ell(c, 0, -0.06, 0.42, 0.42, d); ell(c, 0, -0.06, 0.38, 0.38, b); ell(c, 0, -0.06, 0.31, 0.31, d); ell(c, 0, -0.06, 0.29, 0.29, t ? l : d); c.save(); c.translate(0, -0.06); if (!t) c.globalAlpha = 0.25; GLYPH[k](c); c.restore();
}
