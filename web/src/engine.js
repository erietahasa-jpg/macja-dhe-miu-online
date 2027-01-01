// Logjika e lojës, pa grafikë. Përdoret nga loja, nga gjeneruesi dhe nga testi automatik.
export const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // lart, djathtas, poshtë, majtas
export const MOUSE_SPEED = 4.4;
export const GATE_OPEN = 3.2, GATE_CLOSED = 2.2;
export const FIRE_OFF = 2.8, FIRE_ON = 1.3, CAUGHT_TIME = 5; // llava: sa pushon dhe sa digjet; sekondat që heq një kapje „Kundër kohës"
const BOOST = 1.45, POWER_TIME = 5, READY_TIME = 1.4, HIT = 0.62;

// Fuqitë: një për çdo ditë të javës. Rendi përdoret edhe nga Sfida e ditës.
export const POWERS = ['hide', 'speed', 'slow', 'freeze', 'magnet', 'jump', 'shield'];
const LAST = { hide: 6, speed: 6, slow: 8, freeze: 4, magnet: 8 };

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class Game {
  constructor(level, seed = 1, lives = 3) {
    this.level = level;
    this.w = level.rows[0].length;
    this.h = level.rows.length;
    this.rand = rng(seed);
    this.wall = []; this.gates = []; this.items = new Map(); this.tunnels = {}; this.catStarts = []; this.water = new Set(); this.ice = new Set(); this.bush = new Set(); this.fire = new Set(); this.doors = new Set(); this.unlocked = false;
    level.rows.forEach((row, y) => [...row].forEach((c, x) => {
      const i = y * this.w + x;
      this.wall[i] = c === '#';
      if (c === 'M') this.start = { x, y };
      else if (c === 'E') this.exit = { x, y };
      else if (c === 'G') this.gates.push(i);
      else if ('oPLK'.includes(c)) this.items.set(i, c);
      else if (c === 'a' || c === 'b') (this.tunnels[c] ||= []).push(i);
      else if (c === 'w') this.water.add(i);
      else if (c === 'i') this.ice.add(i);
      else if (c === 'h') this.bush.add(i);
      else if (c === 'f') this.fire.add(i);
      else if (c === 'D') this.doors.add(i);
      else if ('SCA'.includes(c)) this.catStarts.push({ type: c, x, y });
    }));
    this.gateSet = new Set(this.gates);
    this.link = {};
    for (const [p, q] of Object.values(this.tunnels)) { this.link[p] = q; this.link[q] = p; }
    this.total = [...this.items.values()].filter(c => c === 'o').length;
    this.got = 0; this.lives = lives; this.time = 0; this.clock = 0;
    this.state = 'ready'; // ready | play | won | lost
    this.events = [];
    this.reset();
  }
  reset() {
    this.ready = READY_TIME; this.state = 'ready'; this.boost = 0; this.freeze = 0; this.hidden = 0; this.magnet = 0; this.slow = 0; this.shield = false;
    this.mouse = { ...this.start, dir: -1, want: -1, p: 0, face: 0 };
    this.cats = this.catStarts.map((c, i) => ({ ...c, dir: -1, p: 0, face: 2, alert: 0, t: i * 1.5 }));
  }
  get gatesOpen() { return this.clock % (GATE_OPEN + GATE_CLOSED) < GATE_OPEN; }
  get gateWarn() { const t = this.clock % (GATE_OPEN + GATE_CLOSED); return t > GATE_OPEN - 0.8 && t < GATE_OPEN; }
  get fireOn() { return this.fire.size > 0 && this.clock % (FIRE_OFF + FIRE_ON) >= FIRE_OFF; }
  get fireWarn() { const t = this.clock % (FIRE_OFF + FIRE_ON); return t > FIRE_OFF - 0.9 && t < FIRE_OFF; }
  get covered() { const p = this.pos(this.mouse); return this.bush.size > 0 && this.bush.has(Math.round(p.y) * this.w + Math.round(p.x)); }
  get exitOpen() { return this.got >= this.total; }
  open(x, y) {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return false;
    const i = y * this.w + x;
    return !this.wall[i] && (this.gatesOpen || !this.gateSet.has(i)) && (this.unlocked || !this.doors.has(i));
  }
  can(e, d) { return d >= 0 && this.open(e.x + DIRS[d][0], e.y + DIRS[d][1]); }
  pos(e) { const d = e.dir < 0 ? [0, 0] : DIRS[e.dir]; return { x: e.x + d[0] * e.p, y: e.y + d[1] * e.p }; }
  // Përdor një fuqi. Kthen false kur nuk ka kuptim tani, që të mos harxhohet kot.
  use(k) {
    if (this.state !== 'play') return false;
    if (k === 'shield') { if (this.shield) return false; this.shield = true; }
    else if (k === 'jump') { // te vendi më i largët nga macet
      const D = this.cats.map(c => this.dist(c.x, c.y)); let b = -1, v = 0;
      for (let i = 0; i < this.wall.length; i++) if (!this.wall[i] && !this.gateSet.has(i) && !this.ice.has(i) && !this.fire.has(i) && !this.doors.has(i) && this.link[i] === undefined && i !== this.exit.y * this.w + this.exit.x) { const n = Math.min(...D.map(d => (d[i] < 0 ? 0 : d[i]))) + (this.items.has(i) ? 0.5 : 0); if (n > v) { v = n; b = i; } }
      if (b < 0) return false; Object.assign(this.mouse, { x: b % this.w, y: (b / this.w) | 0, dir: -1, want: -1, p: 0 }); this.arrive();
    } else { const f = { hide: 'hidden', speed: 'boost', slow: 'slow', freeze: 'freeze', magnet: 'magnet' }[k]; if (!f || this[f] > 1) return false; this[f] = LAST[k]; }
    this.events.push('power'); return true;
  }
  wet(e) { const p = this.pos(e); return this.water.size && this.water.has(Math.round(p.y) * this.w + Math.round(p.x)) ? 0.6 : 1; }
  steer(d) { this.mouse.want = d; }
  revive() { this.lives = 1; this.rush = 0; this.reset(); }
  // Sekonda shtesë: askush nuk të kap, por duhet të mbarosh para se të mbarojë koha
  more(sec) { this.limit = sec; this.reset(); } // „Kundër kohës": sekonda të tjera
  extra(sec) { this.lives = 0; this.reset(); this.rush = sec; }

  // Largësia në hapa nga (tx,ty) te çdo qelizë
  dist(tx, ty) {
    const D = new Int16Array(this.w * this.h).fill(-1), q = [ty * this.w + tx];
    D[q[0]] = 0;
    for (let k = 0; k < q.length; k++) {
      const i = q[k], x = i % this.w, y = (i / this.w) | 0;
      for (const [dx, dy] of DIRS) {
        const j = (y + dy) * this.w + x + dx;
        if (this.open(x + dx, y + dy) && D[j] < 0) { D[j] = D[i] + 1; q.push(j); }
      }
    }
    return D;
  }
  sees(c) {
    const m = this.mouse; if (this.hidden > 0 || (this.covered && Math.abs(c.x - m.x) + Math.abs(c.y - m.y) > 1)) return false;
    if (c.x !== m.x && c.y !== m.y) return false;
    const n = Math.abs(c.x - m.x) + Math.abs(c.y - m.y);
    if (n > 7) return false;
    const sx = Math.sign(m.x - c.x), sy = Math.sign(m.y - c.y);
    for (let k = 1; k < n; k++) if (!this.open(c.x + sx * k, c.y + sy * k)) return false;
    return true;
  }
  think(c) {
    const m = this.mouse, opts = [0, 1, 2, 3].filter(d => this.can(c, d));
    if (!opts.length) { c.dir = -1; return; }
    if (this.sees(c)) { if (c.alert <= 0) this.events.push('alert'); c.alert = 2.5; }
    // Macet gjuetare pushojnë herë pas here, që miu të marrë frymë
    const hunting = this.hidden <= 0 && !this.covered && (c.alert > 0 || (c.type !== 'S' && c.t % 14 > 5));
    if (hunting) {
      let tx = m.x, ty = m.y;
      if (c.type === 'A' && m.dir >= 0 && Math.abs(c.x - m.x) + Math.abs(c.y - m.y) > 4)
        for (let k = 0; k < 4 && this.open(tx + DIRS[m.dir][0], ty + DIRS[m.dir][1]); k++) { tx += DIRS[m.dir][0]; ty += DIRS[m.dir][1]; }
      const D = this.dist(tx, ty);
      let best = -1, bd = 1e9;
      for (const d of opts) {
        const v = D[(c.y + DIRS[d][1]) * this.w + c.x + DIRS[d][0]];
        if (v >= 0 && v < bd) { bd = v; best = d; }
      }
      if (best >= 0) { c.dir = best; return; }
    }
    const fwd = c.dir < 0 ? opts : opts.filter(d => d !== (c.dir + 2) % 4);
    const pick = fwd.length ? fwd : opts;
    c.dir = pick[(this.rand() * pick.length) | 0];
  }
  arrive() {
    const m = this.mouse;
    let i = m.y * this.w + m.x; this.take(i);
    if (this.link[i] !== undefined) {
      i = this.link[i]; m.x = i % this.w; m.y = (i / this.w) | 0; this.events.push('tunnel');
    }
    if (this.exitOpen && m.x === this.exit.x && m.y === this.exit.y) { this.state = 'won'; this.events.push('won'); }
  }
  take(i) {
    const it = this.items.get(i);
    if (it) {
      this.items.delete(i);
      if (it === 'o') { this.got++; this.events.push('cheese'); if (this.exitOpen) this.events.push('open'); }
      if (it === 'P') { this.boost = this.power || POWER_TIME; this.events.push('pepper'); }
      if (it === 'K') { this.unlocked = true; this.events.push('key'); }
      if (it === 'L') { this.freeze = this.power || POWER_TIME; this.events.push('milk'); }
    }
  }
  moveMouse(dt) {
    const m = this.mouse;
    let left = MOUSE_SPEED * (this.boost > 0 ? BOOST : 1) * this.wet(m) * dt;
    while (left > 0 && this.state === 'play') {
      const slide = this.ice.has(m.y * this.w + m.x); // mbi akull nuk kthehesh dot
      if (m.p > 0) {
        if (!slide && m.want === (m.dir + 2) % 4) { // kthim mbrapsht në mes të hapit
          m.x += DIRS[m.dir][0]; m.y += DIRS[m.dir][1]; m.dir = m.want; m.p = 1 - m.p;
        }
      } else {
        this.onCell?.(); // përdoret nga testi automatik
        if (slide && this.can(m, m.dir)) { /* rrëshqet drejt */ } else if (this.can(m, m.want)) m.dir = m.want;
        else if (!this.can(m, m.dir)) { m.dir = -1; return; }
      }
      m.face = m.dir;
      const s = Math.min(left, 1 - m.p);
      m.p += s; left -= s;
      if (m.p >= 1 - 1e-9) { m.x += DIRS[m.dir][0]; m.y += DIRS[m.dir][1]; m.p = 0; this.arrive(); }
    }
  }
  // Ndjekës i drejtuar nga një lojtar (loja online)
  moveHuman(c, dt) {
    let left = c.speed * dt;
    while (left > 0) {
      if (c.p > 0) { if (c.want === (c.dir + 2) % 4) { c.x += DIRS[c.dir][0]; c.y += DIRS[c.dir][1]; c.dir = c.want; c.p = 1 - c.p; } }
      else if (this.can(c, c.want)) c.dir = c.want; else if (!this.can(c, c.dir)) { c.dir = -1; return; }
      c.face = c.dir; const s = Math.min(left, 1 - c.p); c.p += s; left -= s;
      if (c.p >= 1 - 1e-9) { c.x += DIRS[c.dir][0]; c.y += DIRS[c.dir][1]; c.p = 0; }
    }
  }
  moveCat(c, dt) {
    let left = this.level.catSpeed * (c.alert > 0 ? 1.08 : 1) * (this.slow > 0 ? 0.45 : 1) * this.wet(c) * dt;
    c.alert -= dt; c.t += dt;
    if (c.human) { this.moveHuman(c, dt); return; }
    while (left > 0) {
      if (c.p === 0) { this.think(c); if (c.dir < 0) return; c.face = c.dir; }
      const s = Math.min(left, 1 - c.p);
      c.p += s; left -= s;
      if (c.p >= 1 - 1e-9) { c.x += DIRS[c.dir][0]; c.y += DIRS[c.dir][1]; c.p = 0; }
    }
  }
  update(dt) {
    if (this.state === 'ready') { this.ready -= dt; if (this.ready <= 0) this.state = 'play'; return; }
    if (this.state !== 'play') return;
    this.time += dt; this.clock += dt;
    this.boost = Math.max(0, this.boost - dt);
    this.freeze = Math.max(0, this.freeze - dt);
    this.hidden = Math.max(0, this.hidden - dt); this.magnet = Math.max(0, this.magnet - dt); this.slow = Math.max(0, this.slow - dt);
    if (this.rush > 0) { this.rush -= dt; this.hidden = Math.max(this.hidden, 0.1); if (this.rush <= 0) { this.rush = 0; this.state = 'lost'; this.events.push('lost'); return; } }
    if (this.limit !== undefined) { this.limit -= dt; if (this.limit <= 0) { this.limit = 0; this.state = 'lost'; this.events.push('lost'); return; } }
    this.moveMouse(dt);
    if (this.magnet > 0 && this.state === 'play') { const p = this.pos(this.mouse); for (const [i, k] of [...this.items]) if (k === 'o' && Math.hypot(i % this.w - p.x, ((i / this.w) | 0) - p.y) < 2.6) this.take(i); }
    if (this.state !== 'play') return;
    if (this.hidden <= 0 && this.fireOn) { const p = this.pos(this.mouse); if (this.fire.has(Math.round(p.y) * this.w + Math.round(p.x))) { this.hit(-1); return; } }
    if (this.freeze > 0) return; // macet po pinë qumësht dhe janë të padëmshme
    const a = this.pos(this.mouse);
    for (const c of this.cats) {
      this.moveCat(c, dt);
      const b = this.pos(c);
      if (Math.hypot(a.x - b.x, a.y - b.y) < HIT && this.hidden <= 0) {
        this.hit(this.cats.indexOf(c)); return;
      }
    }
  }
  // U kap (ose u dogj, by = -1)
  hit(by) {
    if (this.shield) { this.shield = false; this.hidden = 2; this.events.push('saved'); return; }
    this.caughtBy = by; this.events.push('caught');
    if (this.limit !== undefined) { this.limit = Math.max(0.01, this.limit - CAUGHT_TIME); this.reset(); return; }
    this.lives--; if (this.lives <= 0) { this.state = 'lost'; this.events.push('lost'); } else this.reset();
  }
  stars() { return this.state !== 'won' ? 0 : 1 + (this.lives >= 3 ? 1 : 0) + (this.time <= this.level.par ? 1 : 0); }
}
