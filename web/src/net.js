// Dy mënyra lidhjeje me të njëjtin përdorim:
//  WsNet   – serveri i lojës (aplikacionet në telefon dhe faqja jote)
//  RoomNet – faqja e lojës në Claude: lojtari që hap dhomën mban ndeshjen
import { Match, cleanLook } from './match.js';
const ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const newCode = (n = 5) => Array.from({ length: n }, () => ABC[(Math.random() * ABC.length) | 0]).join('');
export const cleanCode = s => String(s).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);

class WsNet {
  constructor(url, on) { this.url = url; this.on = on; }
  open(first) {
    let ws; try { ws = this.ws = new WebSocket(this.url); } catch { this.on.error('net'); return; }
    const slow = setTimeout(() => { if (ws.readyState !== 1) { this.leave(); this.on.error('net'); } }, 60000); // serverat falas zgjohen ngadalë
    ws.onopen = () => { clearTimeout(slow); this.send(first); };
    ws.onmessage = e => { if (this.ws !== ws) return; let m; try { m = JSON.parse(e.data); } catch { return; } if (m.t === 'you') { this.me = m.id; this.code = m.code; this.on.joined(m.code); } else if (m.t === 's') this.on.state(m.s); else if (m.t === 'pic') this.on.pic(m); else if (m.t === 'name') this.on.name(m); else if (m.t === 'err') { this.leave(); this.on.error(m.e); } };
    ws.onclose = () => { clearTimeout(slow); if (this.ws === ws) { this.ws = null; this.on.error('net'); } };
  }
  send(m) { if (this.ws?.readyState === 1) this.ws.send(JSON.stringify(m)); }
  create(look) { this.open({ t: 'create', look }); }
  join(code, look) { this.open({ t: 'join', code, look }); }
  quick(look) { this.open({ t: 'quick', look }); }
  start() { this.send({ t: 'start' }); }
  dir(d) { this.send({ t: 'dir', d }); }
  emote(k) { this.send({ t: 'emo', k }); }
  pic(o) { this.send(o); }
  name(n) { this.send({ t: 'name', n }); }
  report(id) { this.send({ t: 'rep', id }); }
  leave() { const w = this.ws; this.ws = null; if (w) { w.onclose = null; w.close(); } }
}

class RoomNet {
  constructor(room, on) { this.room = room; this.on = on; this.off = []; this.n = 0; }
  async enter(code, look, host) {
    const run = this.run = {}; let r;
    try { r = await this.room.join('m-' + code.toLowerCase()); } catch { if (this.run === run) this.on.error('net'); return; }
    if (this.run !== run) { r.leave().catch(() => {}); return; }
    this.r = r; this.code = code; let hostPeer = null, seen = 0; const inputs = {}; const lost = () => { if (this.run === run) { this.leave(); this.on.error('net'); } };
    r.presence({ hi: 1, k: look, i: null, e: null, ...(host ? { host: 1 } : {}) }).catch(lost);
    const mine = () => r.peers().find(p => p.sameTab)?.peer;
    if (host) { this.m = new Match(); this.quickMatch = host === 'quick'; }
    const scan = () => {
      if (this.run !== run) return; const peers = r.peers(), me = mine(); if (!me) return; this.me = me;
      if (this.m) {
        this.m.add(me, look);
        for (const p of peers) if (p.peer !== me && p.kind === 'viewer' && p.presence.hi) {
          if (!this.m.players.some(q => q.id === p.peer)) this.m.add(p.peer, p.presence.k);
          const w = inputs[p.peer] ||= { i: 0, e: 0 }, i = p.presence.i, e = p.presence.e;
          if (Array.isArray(i) && i[0] !== w.i) { w.i = i[0]; this.m.input(p.peer, i[1]); } if (Array.isArray(e) && e[0] !== w.e) { w.e = e[0]; this.m.emote(p.peer, e[1]); }
        }
        for (const q of this.m.players) if (q.on && q.id !== me && !peers.some(p => p.peer === q.id)) this.m.remove(q.id);
      } else {
        const h = peers.find(p => hostPeer ? p.peer === hostPeer : p.presence.host && p.presence.s);
        if (h && h.presence.s) {
          hostPeer = h.peer; const s = h.presence.s; if (!Array.isArray(s.pl)) return;
          if (!s.pl.some(p => p.id === me)) { if (s.ph !== 'lobby' || s.pl.length >= 4) { this.leave(); this.on.error('full'); } return; }
          seen = Date.now(); this.on.state(s);
        } else if (hostPeer) lost();
      }
    };
    this.off.push(r.onPeers(scan, lost)); this.on.joined(code);
    if (host) { let last = performance.now(); const tm = setInterval(() => {
      const now = performance.now(); if (this.m.quickWait === undefined && this.quickMatch && this.m.alive.length > 1) this.m.quickWait = now;
      if (this.m.quickWait && now - this.m.quickWait > 2500) { this.m.quickWait = 0; this.m.start(this.me); }
      this.m.tick((now - last) / 1000); last = now; const s = this.m.state(); this.on.state(s); r.presence({ s }).catch(() => {});
    }, 50); this.off.push(() => clearInterval(tm)); }
    else { const tm = setInterval(() => { if (!seen && !hostPeer) { this.leave(); this.on.error('code'); } }, 7000); this.off.push(() => clearInterval(tm)); }
  }
  create(look) { this.enter(newCode(), look, 'friends'); }
  join(code, look) { this.enter(code, look, false); }
  quick(look) { // të gjithë që presin shihen në sallë; i pari sipas etiketës hap dhomën
    const R = this.room; this.waiting = true; let gone = false; const stop = () => { if (gone) return; gone = true; R.presence({ q: null }).catch(() => {}); };
    R.presence({ q: 1, mt: null }).catch(() => { stop(); this.on.error('net'); });
    const look1 = () => {
      if (gone || !this.waiting) return; const all = R.peers(), me = all.find(p => p.sameTab)?.peer; if (!me) return;
      const call = all.find(p => p.peer !== me && Array.isArray(p.presence.mt) && p.presence.mt[0] === me && Date.now() - p.updatedAt < 15000);
      if (call) { stop(); this.enter(cleanCode(call.presence.mt[1]), look, false); return; }
      const w = all.filter(p => p.presence.q === 1 && p.kind === 'viewer').map(p => p.peer).sort(), k = w.indexOf(me);
      if (k >= 0 && k % 2 === 0 && w[k + 1]) { const code = newCode(); stop(); R.presence({ mt: [w[k + 1], code] }).catch(() => {}); this.enter(code, look, 'quick'); }
    };
    this.off.push(R.onPeers(look1, () => this.on.error('net')), stop); const tm = setInterval(look1, 700); this.off.push(() => clearInterval(tm));
  }
  report() {} // në faqen e Claude fotot nuk dërgohen
  start() { this.m?.start(this.me); }
  dir(d) { if (this.m) this.m.input(this.me, d); else this.r?.presence({ i: [++this.n, d] }).catch(() => {}); }
  emote(k) { if (this.m) this.m.emote(this.me, k); else this.r?.presence({ e: [++this.n, k] }).catch(() => {}); }
  leave() { this.run = null; this.waiting = false; this.off.splice(0).forEach(f => f()); this.m = null; this.r?.leave().catch(() => {}); this.r = null; this.room.presence({ mt: null, q: null }).catch(() => {}); }
}

let roomNs; // null = nuk ka lidhje këtu
export async function connect(server, on) {
  if (server) return new WsNet(server, on);
  if (!window.claude?.use) return null;
  if (roomNs === undefined) roomNs = await Promise.race([window.claude.use('room').catch(() => null), new Promise(r => setTimeout(r, 15000, undefined))]);
  return roomNs ? new RoomNet(roomNs, on) : null;
}
export { cleanLook };
