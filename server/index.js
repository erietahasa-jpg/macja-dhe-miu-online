// Serveri i lojës online. Mban dhomat në memorie: pa databazë, pa llogari, pa emra dhe pa bisedë. Fotot kalojnë vetëm në memorie.
import http from 'node:http';
import { randomInt, createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { WebSocketServer } from 'ws';
import { Match, cleanLook } from '../web/src/match.js';
import { NICKS } from '../web/src/meta.js';
import { cleanPic } from '../web/src/pic.js';
import { cleanName } from '../web/src/name.js';

const PORT = process.env.PORT || 8787, MAX_ROOMS = +process.env.MAX_ROOMS || 300, PER_IP = 12, ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const rooms = new Map(), perIp = new Map(); let ids = 0, waiting = null;
const addr = req => (process.env.TRUST_PROXY ? String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() : '') || req.socket.remoteAddress;

// ---------- Renditja botërore: një skedar JSON në DATA_DIR (duhet disk i përhershëm që të mos humbë)
const FILE = path.join(process.env.DATA_DIR || '.', 'renditja.json'), scores = new Map(), hits = new Map(); let dirty = false;
try { for (const [k, v] of JSON.parse(fs.readFileSync(FILE, 'utf8'))) scores.set(k, v); } catch { /* fillim i ri */ }
const persist = () => { if (!dirty) return; dirty = false; try { fs.writeFileSync(FILE + '.tmp', JSON.stringify([...scores])); fs.renameSync(FILE + '.tmp', FILE); } catch (e) { console.error('Renditja nuk u ruajt:', e.message); } };
setInterval(persist, 20000); setInterval(() => hits.clear(), 60000); for (const s of ['SIGTERM', 'SIGINT']) process.on(s, () => { persist(); process.exit(0); });
const int = (v, a, b) => Number.isInteger(v) && v >= a && v <= b, day = (o = 0) => new Date(Date.now() + o * 864e5).toISOString().slice(0, 10);
const API = {
  '/rank'(b, id) {
    if (!Array.isArray(b.n) || !int(b.n[0], 0, NICKS.length - 1) || !int(b.n[1], 10, 999) || !int(b.x, 0, 1e8)) return null;
    const old = scores.get(id), now = Date.now(); if (!old && scores.size >= 100000) return null;
    // Rritje e pabesueshme e pikëve nuk pranohet: deri 1500 menjëherë, pastaj 400 në minutë
    const x = old ? Math.max(old.x, Math.min(b.x, old.x + 1500 + Math.floor((now - old.t) / 60000) * 400)) : Math.min(b.x, 30000);
    const d = [day(-1), day(), day(1)].includes(b.d) ? b.d : '', s = d && int(b.s, 0, 600) ? b.s : 0;
    scores.set(id, { n: [b.n[0], b.n[1]], r: cleanLook({ r: b.r }).r, x, d, s: old?.d === d ? Math.max(old.s, s) : s, t: now }); dirty = true; return { ok: 1 };
  },
  '/top'(b, id) {
    const rows = [...scores].map(([k, v]) => ({ n: v.n, r: v.r, x: v.x, d: v.d, s: v.s, me: k === id }));
    return { all: rows.sort((p, q) => q.x - p.x).slice(0, 50), today: rows.filter(r => r.s > 0 && r.d === b.d).sort((p, q) => q.s - p.s).slice(0, 50) };
  },
  '/forget'(b, id) { if (scores.delete(id)) dirty = true; return { ok: 1 }; },
};
// Vetë loja: hapet në adresën e serverit. Jepen vetëm këta skedarë.
const PUB = new URL('./public/', import.meta.url), FILES = {};
for (const [u, f, t] of [['/', 'index.html', 'text/html'], ['/app.js', 'app.js', 'text/javascript'], ['/app.css', 'app.css', 'text/css'], ['/privatesia.html', 'privatesia.html', 'text/html'], ['/kushtet.html', 'kushtet.html', 'text/html']]) { try { FILES[u] = [fs.readFileSync(new URL(f, PUB)), t + '; charset=utf-8']; } catch { /* serveri punon edhe pa lojën */ } }
const srv = http.createServer((q, r) => {
  const H = { 'access-control-allow-origin': '*', 'content-type': 'application/json' }, end = (c, o) => { r.writeHead(c, H); r.end(JSON.stringify(o)); }, f = API[q.url];
  if (!f || q.method !== 'POST') { const p = FILES[q.url.split('?')[0]]; if (p) { r.writeHead(200, { 'content-type': p[1], 'cache-control': 'no-cache', 'x-robots-tag': 'noindex' }); r.end(q.method === 'HEAD' ? undefined : p[0]); return; } r.writeHead(q.url === '/health' ? 200 : 404, { 'content-type': 'text/plain' }); r.end(q.url === '/health' ? 'ok' : 'nuk u gjet'); return; }
  const ip = addr(q), n = (hits.get(ip) || 0) + 1; hits.set(ip, n); if (n > 60) { end(429, {}); return; }
  let s = ''; q.on('data', c => { s += c; if (s.length > 1500) q.destroy(); }); q.on('end', () => { let b; try { b = JSON.parse(s); } catch { end(400, {}); return; } if (!b || typeof b !== 'object') { end(400, {}); return; }
    const key = typeof b.key === 'string' && /^[0-9a-f]{32}$/.test(b.key) ? b.key : '', id = key ? createHash('sha256').update(key).digest('hex').slice(0, 24) : ''; if (!id && q.url !== '/top') { end(400, {}); return; }
    const out = f(b, id); end(out ? 200 : 400, out || {}); });
});
const wss = new WebSocketServer({ server: srv, maxPayload: 16000 });
const send = (ws, m) => { if (ws.readyState === 1 && ws.bufferedAmount < 65536) ws.send(typeof m === 'string' ? m : JSON.stringify(m)); };
const fail = (ws, e) => { send(ws, { t: 'err', e }); };

function open(quick) {
  if (rooms.size >= MAX_ROOMS) return null;
  let code; do code = Array.from({ length: 5 }, () => ABC[randomInt(ABC.length)]).join(''); while (rooms.has(code));
  const room = { code, quick, m: new Match(randomInt(1e9)), socks: new Set(), idle: 0, full: 0 }; rooms.set(code, room); return room;
}
function enter(ws, room, look) {
  if (!room) return fail(ws, 'full');
  const e = room.m.add(ws.id, look); if (e) return fail(ws, 'full');
  room.socks.add(ws); ws.room = room; room.idle = 0; send(ws, { t: 'you', id: ws.id, code: room.code }); for (const w of room.socks) if (w !== ws) { if (w.pic) send(ws, w.pic); if (w.nm) send(ws, w.nm); }
}
// Fotot: vetëm në dhomat me kod, vetëm në memorie. Nuk ruhen kurrë në disk dhe zhduken kur lojtari del.
const BAN = path.join(process.env.DATA_DIR || '.', 'foto-te-ndaluara.json'), banned = new Set(), strikes = new Map(); // gjurmë (hash), jo foto
try { for (const h of JSON.parse(fs.readFileSync(BAN, 'utf8'))) banned.add(h); } catch { /* bosh */ }
setInterval(() => strikes.clear(), 864e5);
const others = (ws, m) => { for (const w of ws.room.socks) if (w !== ws) send(w, m); };
function picture(ws, m) {
  if (ws.room.quick || ws.noPic || (strikes.get(ws.ip) || 0) >= 3) return; const d = cleanPic(m.d); if (!d) return;
  const h = createHash('sha256').update(d).digest('hex'); if (banned.has(h)) return;
  ws.hash = h; ws.pic = JSON.stringify({ t: 'pic', id: ws.id, d, r: m.r === true, c: m.c === true }); others(ws, ws.pic);
}
function naming(ws, m) { // edhe emri: vetëm në dhomat me kod dhe vetëm në memorie
  if (ws.room.quick || ws.noPic || ws.nm || (strikes.get(ws.ip) || 0) >= 3) return; const n = cleanName(m.n); if (!n) return;
  ws.nm = JSON.stringify({ t: 'name', id: ws.id, n }); others(ws, ws.nm);
}
function report(ws, id) { // fotoja dhe emri hiqen menjëherë për të gjithë dhe nuk pranohet më
  const w = [...ws.room.socks].find(s => s.id === id && s !== ws); if (!(w?.pic || w?.nm) || ws.reps >= 3) return; ws.reps = (ws.reps || 0) + 1;
  if (w.pic) { if (banned.size < 50000) banned.add(w.hash); try { fs.writeFileSync(BAN, JSON.stringify([...banned])); } catch { /* mbetet në memorie */ } }
  strikes.set(w.ip, (strikes.get(w.ip) || 0) + 1); w.pic = null; w.noPic = true; w.nm = null; for (const s of ws.room.socks) { send(s, { t: 'pic', id: w.id, d: null }); send(s, { t: 'name', id: w.id, n: '' }); } console.log('Lojtar i raportuar:', new Date().toISOString(), w.hash?.slice(0, 16) || 'pa foto');
}
function leave(ws) {
  const r = ws.room; if (r && ws.pic) others(ws, { t: 'pic', id: ws.id, d: null }); if (r && ws.nm) others(ws, { t: 'name', id: ws.id, n: '' }); ws.pic = ws.nm = null; ws.room = null; if (!r) return; r.socks.delete(ws); r.m.remove(ws.id);
  if (!r.socks.size) { rooms.delete(r.code); if (waiting === r) waiting = null; }
}
wss.on('connection', (ws, req) => {
  // Adresa IP mbahet vetëm në memorie, sa për të kufizuar numrin e lidhjeve
  const ip = addr(req), n = (perIp.get(ip) || 0) + 1;
  if (n > PER_IP) { ws.close(1013); return; } perIp.set(ip, n);
  ws.id = ++ids; ws.ip = ip; ws.live = true; ws.budget = 40; ws.tries = 0; ws.on('pong', () => { ws.live = true; }); ws.on('error', () => {});
  ws.on('close', () => { leave(ws); const k = perIp.get(ip) - 1; if (k > 0) perIp.set(ip, k); else perIp.delete(ip); });
  ws.on('message', raw => {
    if (--ws.budget < 0) { ws.close(1008); return; }
    if (raw.length > 1024 && (ws.big = (ws.big || 0) + 1) > 3) { ws.close(1009); return; }
    let m; try { m = JSON.parse(raw); } catch { return; } if (raw.length > 1024 && m?.t !== 'pic') return; if (!m || typeof m !== 'object') return; const r = ws.room;
    if (!r) {
      if (m.t === 'create') enter(ws, open(false), m.look);
      else if (m.t === 'join') { const x = rooms.get(String(m.code).toUpperCase()); if (x) enter(ws, x, m.look); else { fail(ws, 'code'); if (++ws.tries > 8) ws.close(1008); } }
      else if (m.t === 'quick') { if (!waiting || waiting.m.ph !== 'lobby' || waiting.m.alive.length >= 2) waiting = open(true); enter(ws, waiting, m.look); if (waiting?.m.alive.length >= 2) { waiting.full = 2.5; waiting = null; } }
    } else if (m.t === 'dir') r.m.input(ws.id, m.d);
    else if (m.t === 'emo') r.m.emote(ws.id, m.k);
    else if (m.t === 'start') r.m.start(ws.id); else if (m.t === 'pic') picture(ws, m); else if (m.t === 'name') naming(ws, m); else if (m.t === 'rep') report(ws, m.id);
  });
});
let last = performance.now();
setInterval(() => {
  const now = performance.now(), dt = (now - last) / 1000; last = now;
  for (const r of rooms.values()) {
    if (r.full > 0 && (r.full -= dt) <= 0) { if (!r.m.start(r.m.host) && r.m.ph === 'lobby') { if (!waiting) waiting = r; } }
    const p0 = r.m.ph; r.m.tick(dt); const calm = r.m.ph === 'lobby' || r.m.ph === 'end';
    r.idle = calm ? r.idle + dt : 0; r.beat = (r.beat || 0) + 1;
    if (r.idle > 900) { for (const w of [...r.socks]) w.close(1000); continue; }
    if (calm && p0 === r.m.ph && r.beat % 10) continue; // në pritje mjaftojnë 2 mesazhe në sekondë
    const s = JSON.stringify({ t: 's', s: r.m.state() }); for (const w of r.socks) send(w, s);
  }
}, 50);
setInterval(() => { for (const ws of wss.clients) ws.budget = Math.min(60, ws.budget + 25); }, 1000);
setInterval(() => { for (const ws of wss.clients) { if (!ws.live) { ws.terminate(); continue; } ws.live = false; ws.ping(); } }, 20000);
srv.listen(PORT, () => console.log('Serveri i lojës: porta ' + PORT));
