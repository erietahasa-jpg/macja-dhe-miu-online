import { Game, DIRS, MOUSE_SPEED, FIRE_OFF, FIRE_ON } from '../src/engine.js';
// Lojtar automatik: shkon te djathi më i afërt pa kaluar aty ku macja mbërrin e para.
export function play(level, seed, maxTime = 240) {
  const g = new Game(level, seed, 3);
  g.onCell = () => decide(g);
  while (g.state !== 'won' && g.state !== 'lost' && g.time < maxTime) g.update(1 / 60);
  return g;
}
export function decide(g) {
  const m = g.mouse, W = g.w, CD = g.freeze > 1 ? [] : g.cats.map(c => g.dist(c.x, c.y));
  const cat = i => CD.reduce((v, D) => D[i] < 0 ? v : Math.min(v, D[i]), 99);
  // A digjet qeliza kur miu arrin atje pas n hapash?
  const hot = (i, n) => { if (!g.fire.has(i)) return false; for (const q of [-0.7, 0, 0.7]) if ((g.clock + (n + q) / MOUSE_SPEED) % (FIRE_OFF + FIRE_ON) > FIRE_OFF - 0.12) return true; return false; };
  const goals = i => g.exitOpen ? i === g.exit.y * W + g.exit.x : g.items.has(i);
  for (const margin of [1.2, 0.3]) {
    const s = m.y * W + m.x, seen = new Map([[s, -1]]), q = [[s, 0]];
    for (let k = 0; k < q.length; k++) {
      const [i, n] = q[k], x = i % W, y = (i / W) | 0;
      if (n && goals(i)) { g.steer(seen.get(i)); return; }
      for (let d = 0; d < 4; d++) {
        const nx = x + DIRS[d][0], ny = y + DIRS[d][1]; if (!g.open(nx, ny)) continue;
        let j = ny * W + nx; if (seen.has(j) || hot(j, n + 1)) continue;
        if ((n + 1) / MOUSE_SPEED > (cat(j) - margin) / g.level.catSpeed) continue;
        const first = n ? seen.get(i) : d; seen.set(j, first);
        if (g.link[j] !== undefined) { j = g.link[j]; if (seen.has(j)) continue; seen.set(j, first); }
        q.push([j, n + 1]);
      }
    }
  }
  // Asnjë objektiv i sigurt: ik drejt qelizës ku avantazhi ndaj maceve është më i madhi
  const s = m.y * W + m.x, seen = new Map([[s, -1]]), q = [[s, 0]]; let b = -1, bv = -1e9;
  for (let k = 0; k < q.length; k++) {
    const [i, n] = q[k], x = i % W, y = (i / W) | 0;
    const slack = cat(i) / g.level.catSpeed - n / MOUSE_SPEED;
    if (n && slack < 0.15) continue;
    if (n && slack + n * 0.02 > bv) { bv = slack + n * 0.02; b = seen.get(i); }
    if (n < 16) for (let d = 0; d < 4; d++) {
      const nx = x + DIRS[d][0], ny = y + DIRS[d][1], j = ny * W + nx;
      if (g.open(nx, ny) && !seen.has(j) && !hot(j, n + 1)) { seen.set(j, n ? seen.get(i) : d); q.push([j, n + 1]); }
    }
  }
  if (b >= 0) g.steer(b);
}
