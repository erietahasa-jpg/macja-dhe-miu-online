// Rregullat e ndeshjes online. I njëjti kod punon në server dhe te lojtari që hap dhomën.
import { Game } from './engine.js';
import { makeLevel } from './generator.js';
import { RUNNERS, CHASERS, OPTIONS, freshLook } from './chars.js';

export const MAX = 4, ROUND_TIME = 60, ESCAPE = 5, CATCH = 2, EMOTES = 4;
const HUMAN_SPEED = 3.75;
const r2 = v => Math.round(v * 100) / 100;

// Pranon vetëm vlera të njohura: çdo gjë tjetër kthehet te pamja bazë
export function cleanLook(l) {
  const out = freshLook();
  for (const w of ['r', 'c']) for (const k of Object.keys(out[w])) {
    const v = l && typeof l === 'object' && l[w] && typeof l[w] === 'object' ? l[w][k] : undefined;
    if (k === 'sp' ? Number.isInteger(v) && v >= 0 && v < (w === 'r' ? RUNNERS : CHASERS).length : OPTIONS[k].some(o => o[0] === v)) out[w][k] = v;
  }
  return out;
}

export class Match {
  constructor(seed = (Math.random() * 1e9) | 0) { this.seed = seed; this.players = []; this.ph = 'lobby'; this.t = 0; this.r = 0; this.evs = []; this.seq = 0; this.game = null; this.note = null; this.auto = 0; }
  get alive() { return this.players.filter(p => p.on); }
  get host() { return this.alive[0]?.id; }
  add(id, look) {
    if (this.ph !== 'lobby') return 'busy';
    if (this.players.some(p => p.id === id)) return null;
    if (this.players.length >= MAX) return 'full';
    const n = [1, 2, 3, 4].find(k => !this.players.some(p => p.n === k));
    this.players.push({ id, n, look: cleanLook(look), pts: 0, on: true }); return null;
  }
  remove(id) {
    const p = this.players.find(q => q.id === id); if (!p || !p.on) return;
    if (this.ph === 'lobby' || this.ph === 'end') { this.players = this.players.filter(q => q !== p); return; }
    p.on = false;
    if (this.alive.length < 2) { this.ph = 'end'; this.note = 'left'; this.game = null; return; }
    if (this.runner === p && (this.ph === 'intro' || this.ph === 'play')) this.endRound('left');
    else if (this.game) for (const c of this.game.cats) if (c.human === p.id) { c.human = null; c.p = 0; } // e merr kompjuteri
  }
  start(id) {
    if (id !== this.host || !['lobby', 'end'].includes(this.ph) || this.alive.length < 2) return false;
    this.players = this.alive; this.players.forEach(p => { p.pts = 0; }); this.rounds = this.players.length === 2 ? 4 : this.players.length; this.r = 0; this.note = null; this.order = this.players.map(p => p.id); this.newRound(); return true;
  }
  newRound() {
    const on = this.alive; this.runner = this.players.find(p => p.on && p.id === this.order[this.r % this.order.length]) || on[this.r % on.length];
    const hunters = on.filter(p => p !== this.runner), need = Math.max(2, hunters.length); let g, L;
    do {
      this.seed = (this.seed * 31 + 17) % 1000000007 | 0;
      L = makeLevel({ w: 11, h: on.length > 2 ? 17 : 15, seed: this.seed, loops: 0.45, cheese: 10, cats: Array(need).fill('S'), catSpeed: 2.9, tunnels: 1, gates: this.r % 2 ? 2 : 0, milk: 1, pepper: 1 });
      g = new Game(L, this.seed, 3);
    } while (g.catStarts.length < need || g.total < 8);
    g.power = 3; this.hunters = hunters.map(p => p.id); this.game = g; this.seat();
    this.level = { rows: L.rows, catSpeed: L.catSpeed, th: (this.seed >>> 3) % 5 }; this.game = g; this.ph = 'intro'; this.t = 4; this.evs = []; this.note = null;
  }
  // Lidh lojtarët me ndjekësit: pas çdo kapjeje të gjithë nisin nga e para
  seat() { this.hunters.forEach((id, i) => { if (this.players.find(p => p.id === id)?.on) Object.assign(this.game.cats[i], { human: id, want: -1, speed: HUMAN_SPEED }); }); }
  endRound(why) {
    this.note = why; if (why === 'escaped') this.runner.pts += ESCAPE;
    this.ph = 'round'; this.t = 4;
  }
  input(id, d) {
    if (this.ph !== 'play' && this.ph !== 'intro' || ![0, 1, 2, 3].includes(d)) return;
    if (this.runner.id === id) this.game.steer(d); else for (const c of this.game.cats) if (c.human === id) c.want = d;
  }
  emote(id, k) { const p = this.players.find(q => q.id === id); if (p && Number.isInteger(k) && k >= 0 && k < EMOTES) this.push('e' + k, p.n); }
  push(name, n = 0) { this.evs.push([++this.seq, name, n]); if (this.evs.length > 8) this.evs.shift(); }
  tick(dt) {
    dt = Math.min(dt, 0.25);
    if (this.ph === 'intro' && (this.t -= dt) <= 0) { this.ph = 'play'; this.t = ROUND_TIME; this.game.state = 'play'; }
    else if (this.ph === 'play') {
      this.t -= dt; const g = this.game;
      for (let left = dt; left > 1e-6 && (g.state === 'play' || g.state === 'ready'); left -= 1 / 60) g.update(Math.min(left, 1 / 60));
      for (const e of g.events.splice(0)) { if (e === 'cheese') this.runner.pts++; if (e === 'caught') { const p = this.players.find(q => q.id === this.hunters[g.caughtBy] && q.on); this.by = p ? p.n : 0; if (p) p.pts += CATCH; if (g.state === 'ready') this.seat(); this.push(e, this.by); continue; } if (e !== 'alert' && e !== 'lost') this.push(e); }
      if (g.state === 'lost') this.endRound('caught'); else if (g.state === 'won') this.endRound('escaped'); else if (this.t <= 0) this.endRound('time');
    } else if (this.ph === 'round' && (this.t -= dt) <= 0) { if (++this.r >= this.rounds) { this.ph = 'end'; this.game = null; } else this.newRound(); }
  }
  state() { // gjendja e plotë: kush humbet një mesazh, e merr veten te tjetri
    const g = this.game, s = { ph: this.ph, h: this.host, t: r2(this.t), r: this.r + 1, rs: this.rounds || 0, no: this.note, by: this.by || 0, ev: this.evs, pl: this.players.map(p => ({ id: p.id, n: p.n, k: p.look, s: p.pts, on: p.on ? 1 : 0 })) };
    if (g) {
      const mv = e => [e.x, e.y, e.dir, r2(e.p), e.face]; s.L = this.level; s.run = this.runner.n;
      s.g = { m: mv(g.mouse), c: g.cats.map(c => [...mv(c), this.players.find(p => p.id === c.human)?.n || 0]), i: [...g.items.keys()], got: g.got, b: r2(g.boost), f: r2(g.freeze), l: g.lives, w: g.state === 'ready' ? 1 : 0, c0: r2(g.clock) };
    }
    return s;
  }
}
