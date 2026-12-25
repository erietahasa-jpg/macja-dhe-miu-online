import { rng, DIRS, POWERS } from './engine.js';
// Krijon një labirint pa rrugë qorre, me gjithë elementet e nivelit.
export function makeLevel(o) {
  const { w, h, seed } = o, R = rng(seed), pick = a => a[(R() * a.length) | 0];
  const g = Array.from({ length: h }, () => Array(w).fill('#'));
  const inside = (x, y) => x > 0 && y > 0 && x < w - 1 && y < h - 1;
  const st = [[1, 1]]; g[1][1] = '.';
  while (st.length) {
    const [x, y] = st[st.length - 1];
    const n = DIRS.filter(([a, b]) => inside(x + 2 * a, y + 2 * b) && g[y + 2 * b][x + 2 * a] === '#');
    if (!n.length) { st.pop(); continue; }
    const [a, b] = pick(n);
    g[y + b][x + a] = '.'; g[y + 2 * b][x + 2 * a] = '.'; st.push([x + 2 * a, y + 2 * b]);
  }
  const rooms = [];
  for (let y = 1; y < h; y += 2) for (let x = 1; x < w; x += 2) rooms.push([x, y]);
  const walls = ([x, y]) => DIRS.filter(([a, b]) => inside(x + a, y + b) && g[y + b][x + a] === '#');
  const exits = ([x, y]) => DIRS.filter(([a, b]) => g[y + b][x + a] !== '#').length;
  for (const r of rooms) if (exits(r) < 2) { const [a, b] = pick(walls(r)); g[r[1] + b][r[0] + a] = '.'; }
  for (const r of rooms) if (R() < o.loops) { const c = walls(r); if (c.length) { const [a, b] = pick(c); g[r[1] + b][r[0] + a] = '.'; } }

  const bfs = (sx, sy) => {
    const D = { [sx + ',' + sy]: 0 }, q = [[sx, sy]];
    for (const [x, y] of q) for (const [a, b] of DIRS) {
      const k = (x + a) + ',' + (y + b);
      if (g[y + b][x + a] !== '#' && !(k in D)) { D[k] = D[x + ',' + y] + 1; q.push([x + a, y + b]); }
    }
    return D;
  };
  let mx = (w - 1) / 2; if (mx % 2 === 0) mx--;
  const start = [mx, h - 2], D0 = bfs(...start), far = Math.max(...rooms.map(r => D0[r + '']));
  g[start[1]][start[0]] = 'M';
  const put = (c, list) => { const f = list.filter(([x, y]) => g[y][x] === '.'); if (!f.length) return null; const r = pick(f); g[r[1]][r[0]] = c; return r; };
  const exit = put('E', rooms.filter(r => D0[r + ''] > far * 0.45));
  for (const c of o.cats) put(c, rooms.filter(r => D0[r + ''] > far * 0.5 && r[1] < h * 0.6));
  for (const t of ['a', 'b'].slice(0, o.tunnels || 0)) {
    const p = put(t, rooms.filter(r => D0[r + ''] > 2));
    const D = bfs(...p), m = Math.max(...Object.values(D));
    put(t, rooms.filter(r => D[r + ''] > m * 0.5));
  }
  // Djathërat shpërndahen sa më larg njëri-tjetrit
  const placed = [start], cheeses = [];
  for (let k = 0; k < o.cheese; k++) {
    let best = null, bv = -1;
    for (const r of rooms) if (g[r[1]][r[0]] === '.') {
      const v = Math.min(...placed.map(p => Math.abs(p[0] - r[0]) + Math.abs(p[1] - r[1]))) + R() * 3;
      if (v > bv) { bv = v; best = r; }
    }
    if (!best) break;
    g[best[1]][best[0]] = 'o'; placed.push(best); cheeses.push(best);
  }
  for (let k = 0; k < (o.milk || 0); k++) put('L', rooms);
  for (let k = 0; k < (o.pepper || 0); k++) put('P', rooms);
  const halls = [];
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) if ((x + y) % 2 && g[y][x] === '.' && D0[x + ',' + y] > 2) halls.push([x, y]);
  for (let k = 0; k < (o.gates || 0); k++) put('G', halls);
  // Ujë dhe akull: njolla prej disa qelizash ngjitur
  for (const [ch, n] of [['w', o.water], ['i', o.ice]]) for (let k = 0; k < (n || 0); k++) {
    let [x, y] = pick(rooms); for (let q = 0; q < 4; q++) { if (g[y][x] === '.' && D0[x + ',' + y] > 1) g[y][x] = ch; const d = DIRS.filter(([a, b]) => inside(x + a, y + b) && g[y + b][x + a] !== '#'); const [a, b] = pick(d); x += a; y += b; }
  }

  let cur = start, len = 0; const left = [...cheeses];
  while (left.length) {
    const D = bfs(...cur); left.sort((p, q) => D[p + ''] - D[q + '']);
    len += D[left[0] + '']; cur = left.shift();
  }
  len += bfs(...cur)[exit + ''];
  return { rows: g.map(r => r.join('')), catSpeed: o.catSpeed, dark: !!o.dark, ...(o.storm ? { storm: true } : {}), par: Math.round(len / 4.4 * 1.7 + 8) };
}
// Në ekran të gjerë labirinti kthehet anash: e njëjta lojë, qeliza më të mëdha
export const sideways = l => ({ ...l, rows: [...l.rows[0]].map((_, x) => l.rows.map(r => r[x]).join('')) });
// Loja pa fund: çdo raund bëhet më i vështirë
export function endlessLevel(round, seed) {
  const n = Math.min(4, 1 + ((round + 1) >> 1));
  return makeLevel({
    w: 11, h: round < 3 ? 15 : 17, seed: seed + round * 7919, loops: 0.35, cheese: Math.min(14, 6 + round),
    cats: ['S', 'C', 'A', 'S'].slice(0, n), catSpeed: Math.min(3.9, 2.5 + round * 0.13),
    tunnels: round > 1 ? 1 : 0, gates: round > 3 ? 3 : 0, milk: 1, pepper: round % 2, dark: round % 5 === 4,
  });
}
// Pikët e një ndeshjeje me kohë (turnet dhe sfida e ditës)
export const points = g => g.got * 10 + (g.state === 'won' ? g.lives * 25 + Math.max(0, Math.ceil(g.level.par * 1.5 - g.time)) * 2 : 0);
// Shkalla e turneve: 0 (më e lehtë se niveli 3) deri në 14 (më e vështirë se niveli 40)
export function cupSpec(d, seed) {
  const cats = ['S', 'S', 'SS', 'C', 'SC', 'SA', 'CA', 'SSC', 'SCA', 'CCA', 'SCA', 'SCCA', 'SCCA', 'CCAA', 'SCCAA'][d];
  return { seed, w: d < 2 ? 9 : d < 9 ? 11 : 13, h: d < 2 ? 13 : d < 5 ? 15 : d < 9 ? 17 : 19, loops: 0.35 + d * 0.012, cheese: Math.min(18, 6 + d), cats: [...cats], catSpeed: +(2 + d * 0.142).toFixed(2), tunnels: d > 2 ? 1 + (d > 10) : 0, gates: d > 5 ? 2 + (d >> 2) : 0, milk: 1, pepper: d > 1 ? 1 : 0, dark: d === 8 || d === 11 || d === 14 };
}
// Sfida e ditës: i njëjti labirint për të gjithë botën
export const dayKey = (t = Date.now()) => new Date(t).toISOString().slice(0, 10);
export const dayNo = key => Math.floor(Date.parse(key + 'T00:00:00Z') / 864e5);
// Çdo ditë një rregull ndryshe, bashkë me fuqinë që i shkon (POWERS në të njëjtin rend)
const TWIST = [
  { cats: 'SCA', dark: true, cheese: 9 }, { cats: 'SC', ice: 5, cheese: 10 }, { cats: 'SCA', storm: true, cheese: 10 }, { cats: 'SSSSS', catSpeed: 2.2, cheese: 10 },
  { cats: 'SC', cheese: 22, loops: 0.5 }, { cats: 'SCA', water: 6, cheese: 9 }, { cats: 'C', catSpeed: 3.7, cheese: 8, loops: 0.55 },
];
export const twistOf = key => dayNo(key) % 7, powerOf = key => POWERS[twistOf(key)];
export function dailyLevel(key) { const n = dayNo(key), t = TWIST[n % 7]; return makeLevel({ w: 11, h: 17, seed: n * 7331 + 11, loops: 0.42, catSpeed: 2.7, tunnels: 1, milk: 1, pepper: 1, ...t, cats: [...t.cats] }); }
// Dita e javës (0 = e hënë) dhe java, sipas së njëjtës orë botërore
export const weekOf = key => { const n = dayNo(key), d = (n + 3) % 7; return Array.from({ length: 7 }, (_, i) => new Date((n - d + i) * 864e5).toISOString().slice(0, 10)); };
