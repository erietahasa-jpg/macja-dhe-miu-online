// Renditja botërore. Dërgohen vetëm nofka e rastit, pamja e personazhit dhe pikët, dhe vetëm nëse lojtari pranon.
import { NICKS } from './meta.js';
import { cleanLook } from './match.js';
import { SERVER } from './config.js';
const int = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
export function cleanRow(o) {
  if (!o || typeof o !== 'object' || !Array.isArray(o.n) || !int(o.n[0], 0, NICKS.length - 1) || !int(o.n[1], 10, 999) || !int(o.x, 0, 1e8)) return null;
  const day = /^\d{4}-\d\d-\d\d$/.test(o.d) ? o.d : ''; return { n: [o.n[0], o.n[1]], r: cleanLook({ r: o.r }).r, x: o.x, d: day, s: day && int(o.s, 0, 5000) ? o.s : 0 };
}
const sort = (rows, day) => ({ all: [...rows].sort((a, b) => b.x - a.x).slice(0, 50), today: rows.filter(r => r.d === day && r.s > 0).sort((a, b) => b.s - a.s).slice(0, 50) });
const http = SERVER.replace(/^ws/, 'http').replace(/\/$/, '');
const viaServer = {
  async put(row, key) { const r = await fetch(http + '/rank', { method: 'POST', body: JSON.stringify({ ...row, key }) }); if (!r.ok) throw Error('rank'); },
  async top(day, key) { const r = await fetch(http + '/top', { method: 'POST', body: JSON.stringify({ d: day, key }) }); if (!r.ok) throw Error('rank'); const j = await r.json(), f = a => (Array.isArray(a) ? a : []).slice(0, 50).map(o => { const c = cleanRow(o); return c && { ...c, me: !!o.me }; }).filter(Boolean); return { all: f(j.all), today: f(j.today) }; },
  async remove(key) { const r = await fetch(http + '/forget', { method: 'POST', body: JSON.stringify({ key }) }); if (!r.ok) throw Error('rank'); },
};
let ns; async function page() {
  if (!window.claude?.use) return null; if (ns) return ns;
  const [db, user] = await Promise.all([window.claude.use('db').catch(() => null), window.claude.use('user').catch(() => null)]); const id = db && user ? await user.id() : null;
  if (!id) return null; const doc = () => db.doc('scores/' + id);
  return ns = { put: row => doc().set(row), remove: () => doc().delete(), async top(day) { const s = await db.collection('scores').limit(500).get(), rows = []; s.docs.forEach(d => { const c = cleanRow(d.data()); if (c) rows.push({ ...c, me: d.id === id }); }); return sort(rows, day); } };
}
export async function ranking() { if (SERVER) return viaServer; return Promise.race([page(), new Promise(r => setTimeout(r, 10000, null))]).catch(() => null); }
