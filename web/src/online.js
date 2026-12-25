// Ekrani online: gjetja e lojtarëve, dhoma, ndeshja dhe rezultati.
import { Game } from './engine.js';
import { connect, cleanCode } from './net.js';
import { cleanLook, EMOTES } from './match.js';
import { SERVER } from './config.js';
import * as art from './art.js';
import { decode, round } from './photo.js';
import { cleanName } from './name.js';

export const PCOL = ['#fff', '#ffc93c', '#5fc4ff', '#ff86b4', '#7fe08a'], FACES = ['😂', '😱', '👏', '😎'];
const num = (v, a, b) => Math.min(b, Math.max(a, Number(v) || 0));

// Pasqyrë e ndeshjes: pozicionet vijnë nga rrjeti dhe zbuten mes dy mesazheve
export class NetGame extends Game {
  constructor(L) { super(L, 1, 3); this.net = true; this.seen = 0; for (const e of [this.mouse, ...this.cats]) { e.rx = e.x; e.ry = e.y; } }
  pos(e) { return { x: e.rx ?? e.x, y: e.ry ?? e.y }; }
  set(e, a) { const [x, y, d, p, f] = a; e.x = num(x, 0, this.w - 1) | 0; e.y = num(y, 0, this.h - 1) | 0; e.dir = [0, 1, 2, 3].includes(d) ? d : -1; e.p = num(p, 0, 1); e.face = [0, 1, 2, 3].includes(f) ? f : 0; }
  apply(g, play) {
    this.set(this.mouse, g.m); g.c.slice(0, this.cats.length).forEach((a, i) => { this.set(this.cats[i], a); this.cats[i].n = num(a[5], 0, 4) | 0; });
    const keep = new Set(g.i); for (const i of [...this.items.keys()]) if (!keep.has(i)) this.items.delete(i);
    this.got = num(g.got, 0, 99) | 0; this.boost = num(g.b, 0, 5); this.freeze = num(g.f, 0, 5); this.clock = num(g.c0, 0, 1e6); this.lives = num(g.l, 0, 3) | 0; this.state = !play ? 'hold' : g.w ? 'ready' : 'play';
  }
  update(dt) {
    if (this.state === 'play') { this.clock += dt; this.boost = Math.max(0, this.boost - dt); this.freeze = Math.max(0, this.freeze - dt); }
    for (const e of [this.mouse, ...this.cats]) {
      const v = e === this.mouse ? 4.4 * (this.boost > 0 ? 1.45 : 1) : this.freeze > 0 ? 0 : e.n ? 3.75 : 2.9; if (this.state === 'play' && e.dir >= 0) e.p = Math.min(1, e.p + v * dt);
      const q = super.pos(e), dx = q.x - e.rx, dy = q.y - e.ry; if (Math.hypot(dx, dy) > 1.8) { e.rx = q.x; e.ry = q.y; } else { const k = Math.min(1, dt * 20); e.rx += dx * k; e.ry += dy * k; }
    }
  }
}

export function setup(X) { // X: mjetet nga main.js
  const { $, el, icon, L, open, close, show, save, snd, buzz } = X; let net = null, S = null, seq = -1, phase = '', levelKey = '', busy = 0, code = '', mode = '', pics = new Map(), names = new Map(), hidden = new Set(); const never = new Set(); // fotot e miqve: vetëm në memorie
  const gone = () => { pics.clear(); names.clear(); hidden.clear(); };
  // Shton foton te lojtari; fytyra te personazhi del vetëm kur e ka zgjedhur vetë
  const dress = p => { const my = p.id === net?.me, o = my ? (mode !== 'quick' && X.photo.out() ? { img: X.photo.img, ...X.photo.out() } : null) : hidden.has(p.id) ? null : pics.get(p.id); if (o) { p.pic = o.img; if (o.r) p.k.r.pic = o.img; if (o.c) p.k.c.pic = o.img; } if (!my && !hidden.has(p.id)) p.nm = names.get(p.id); return p; };
  const gotName = m => { const n = cleanName(m.n); if (n && names.size < 9) names.set(m.id, n); else names.delete(m.id); lobbyKey = ''; };
  async function gotPic(m) { if (!m.d) { pics.delete(m.id); lobbyKey = ''; return; } if (never.has(m.d) || pics.size > 8) return; const img = await decode(m.d); if (img && net) { pics.set(m.id, { img, d: m.d, r: !!m.r, c: !!m.c }); lobbyKey = ''; } }
  function about(p) {
    const back = () => close(); open([icon(120, c => (p.pic ? round(c, p.pic, PCOL[p.n]) : art.mouse(c, 0, false, p.k.r))), el('h2', '', name(p)), el('p', '', L('phOpts'))], [
      [L('phReport'), () => { net?.report(p.id); never.add(pics.get(p.id)?.d); hidden.add(p.id); lobbyKey = ''; close(); X.toast(c => art.star(c, true), name(p), L('phSent')); }],
      [L('phHide'), () => { never.add(pics.get(p.id)?.d); hidden.add(p.id); lobbyKey = ''; close(); X.toast(c => art.star(c, true), name(p), L('phHidden')); }, 'alt'], [L('back'), back]], back);
  }
  const me = () => S?.pl.find(p => p.id === net?.me), byN = n => S?.pl.find(p => p.n === n), name = p => p === me() ? L('you') : p.nm || L('player', p.n);
  const line = (p, act) => { const d = el('div', 'pl' + (p.on ? '' : ' off')), s = el('strong', '', name(p)); d.style.setProperty('--c', PCOL[p.n]); d.append(icon(44, c => art.mouse(c, 0, false, p.k.r)), icon(48, c => { c.scale(0.8, 0.8); art.cat(c, 'S', 0, 'walk', p.k.c); }), s); if (p.pic) d.prepend(icon(48, c => round(c, p.pic, PCOL[p.n]))); if (p.pic || p.nm) { if (act && p !== me()) { const b = el('button', 'more', '⋯'); b.setAttribute('aria-label', `${name(p)}: ${L('phOpts')}`); b.onclick = () => { snd.sfx('tap'); about(p); }; d.append(b); } } return d; };
  const page = (...k) => $('#online .room').replaceChildren(...k), btn = (t, f, alt) => { const b = el('button', 'btn' + (alt ? ' alt' : ''), t); b.onclick = () => { snd.sfx('tap'); f(); }; return b; };
  const wait = t => { const d = el('div', 'spin'); d.append(icon(84, c => art.mouse(c, 0, false, X.mine('r'))), icon(92, c => { c.scale(0.82, 0.82); art.cat(c, 'S', 0, 'walk', X.mine('c')); })); page(d, el('p', 'big', t), btn(L('cancel'), quit, true)); };
  function quit() { busy++; gone(); net?.leave(); net = null; S = null; phase = levelKey = ''; X.end(); show('online'); }
  function error(e) { busy++; gone(); net?.leave(); net = null; S = null; phase = levelKey = ''; X.end(); show('online'); open([el('h2', '', L('online')), el('p', '', L({ code: 'eCode', full: 'eFull', off: 'eOff' }[e] || 'eNet'))], [[L('ok'), close]], close); }
  async function go(kind, c) {
    const id = ++busy; mode = kind; code = ''; seq = -1; phase = ''; wait(L(kind === 'quick' ? 'searching' : 'connecting'));
    const n = await connect(SERVER, { joined: k => { if (id === busy) { code = k; if (kind !== 'quick') { const o = X.photo.out(); if (o) net?.pic?.(o); if (save.p.name && save.photo.ok) net?.name?.(save.p.name); } } }, pic: m => { if (id === busy) gotPic(m); }, name: m => { if (id === busy) gotName(m); }, state: s => { if (id === busy) state(s); }, error: e => { if (id === busy) error(e); } }).catch(() => null);
    if (id !== busy) return; if (!n) { error('off'); return; } net = n;
    if (kind === 'create') n.create(save.look); else if (kind === 'quick') n.quick(save.look); else n.join(c, save.look);
  }
  function menu() {
    $('#online h2').textContent = L('online'); const f = el('form', 'codebox'), i = el('input'), b = el('button', 'btn alt', L('enter')); i.id = 'code'; i.maxLength = 7; i.autocomplete = 'off'; i.spellcheck = false; i.placeholder = L('codeHint'); i.setAttribute('aria-label', L('codeHint')); i.setAttribute('autocapitalize', 'characters'); b.type = 'submit';
    f.append(i, b); f.onsubmit = e => { e.preventDefault(); const c = cleanCode(i.value); if (c.length === 5) { i.blur(); go('join', c); } else i.focus(); }; i.oninput = () => { i.value = cleanCode(i.value); };
    const pic = el('div', 'spin still'); pic.append(icon(100, c => art.mouse(c, 0, false, X.mine('r'))), icon(108, c => { c.scale(0.84, 0.84); art.cat(c, 'S', 0, 'hunt', X.mine('c')); }));
    page(pic, el('p', 'big', L('onTip')), btn(L('quick'), () => go('quick')), btn(L('create'), () => go('create'), true), el('h3', '', L('join')), f);
  }
  let lobbyKey = '';
  function lobby() {
    const key = JSON.stringify([S.pl.map(p => [p.id, p.k, !!p.pic, p.nm]), S.h, code, save.set.lang]); if (key === lobbyKey && $('#online .players')) return; lobbyKey = key;
    if (mode === 'quick' && S.pl.length < 2) { if (!$('#online .spin')) wait(L('searching')); return; }
    const list = el('div', 'players'), out = []; S.pl.forEach(p => list.append(line(p, true)));
    if (mode !== 'quick') {
      const c = el('div', 'code', code), cp = btn(L('copy'), async () => { try { await navigator.clipboard.writeText(code); cp.textContent = L('copied'); } catch { getSelection().selectAllChildren(c); } }, true); out.push(el('h3', '', L('codeIs')), c, cp);
      if (X.native && navigator.share) out.push(btn(L('share'), () => navigator.share({ text: `${L('title')}: ${code}` }).catch(() => {}), true));
    }
    out.push(list);
    if (mode !== 'quick') { if (S.h === net.me) { const b = btn(L('startGame'), () => net.start()); b.disabled = S.pl.length < 2; out.push(el('p', '', L('waitFriends')), b); } else out.push(el('p', 'big', L('waitHost'))); }
    out.push(btn(L('leave'), quit, true)); page(...out);
  }
  const scores = () => { const d = el('div', 'players'); [...S.pl].sort((a, b) => b.s - a.s).forEach(p => { const x = line(p, S.ph === 'end'); x.append(el('b', '', p.s)); d.append(x); }); return d; };
  function state(s) {
    if (!s || !Array.isArray(s.pl) || !net) return;
    S = { ...s, pl: s.pl.slice(0, 4).map(p => ({ id: p.id, n: num(p.n, 1, 4) | 0, s: num(p.s, 0, 999) | 0, on: !!p.on, k: cleanLook(p.k) })).map(dress) };
    if (S.ph === 'lobby') { phase = 'lobby'; lobby(); return; }
    const key = S.ph + S.r;
    try {
      if (S.g && S.L) {
        const run = byN(S.run); if (!run) return; const k = S.r + S.L.rows.join('');
        if (k !== levelKey) {
          if (!Array.isArray(S.L.rows) || S.L.rows.length > 25 || S.L.rows.some(r => typeof r !== 'string' || r.length !== S.L.rows[0].length || r.length > 25)) return;
          levelKey = k; X.begin(new NetGame({ rows: S.L.rows, catSpeed: 2.9, par: 0, dark: false }), num(S.L.th, 0, 4) | 0);
        }
        const g = X.game(); if (!g?.net) return; g.apply(S.g, S.ph === 'play'); g.runLook = run.k.r; g.runN = run.n; g.iRun = run === me(); g.myN = me()?.n; g.left = S.t; g.cats.forEach(c => { c.look = byN(c.n)?.k.c; });
        const top = Math.max(-1, ...S.ev.map(e => e[0])); if (seq < 0) seq = top; for (const e of S.ev) if (e[0] > seq) { if (/^e\d$/.test(e[1])) { if (!hidden.has(byN(e[2])?.id)) X.emote(e[2], FACES[+e[1][1]]); } else g.events.push(e[1]); } seq = Math.max(seq, top); X.hud(S, me());
      }
    } catch { return; } // mesazh i pavlefshëm: prit tjetrin
    if (key === phase) return; phase = key;
    if (S.ph === 'intro') { const r = byN(S.run) === me(), p = me(); open([el('p', 'big', `${L('roundOf', `${S.r}/${S.rs}`)}`), icon(130, c => { if (r) art.mouse(c, 0, false, p.k.r); else { c.scale(0.84, 0.84); art.cat(c, 'S', 0, 'hunt', p?.k.c); } }), el('h2', '', L(r ? 'youRun' : 'youChase')), el('p', '', L(r ? 'runTip' : 'chaseTip'))], [], leaveAsk); snd.sfx('open'); buzz(true); }
    else if (S.ph === 'play') close();
    else if (S.ph === 'round') open([el('h2', '', L({ caught: 'nCaught', escaped: 'nEscaped', time: 'nTime', left: 'nLeft' }[S.no] || 'nTime')), scores()], [], leaveAsk);
    else if (S.ph === 'end') {
      const max = Math.max(...S.pl.map(p => p.s)), w = S.pl.filter(p => p.s === max), win = w.length === 1 && w[0] === me(), left = S.no === 'left', b = []; if (!left && me()) X.done(win, me().s);
      if (S.h === net.me && S.pl.length > 1) b.push([L('rematch'), () => net.start()]); b.push([L('leave'), quit]);
      open([el('h2', '', left ? L('nLeft') : w.length > 1 ? L('draw') : win ? L('youWin') : L('wins', name(w[0]))), scores(), ...(b.length < 2 && !left && S.pl.length > 1 ? [el('p', '', L('waitHost'))] : [])], b, quit); if (win && !left) { X.confetti(); snd.sfx('won'); }
    }
  }
  function leaveAsk() { open([el('h2', '', L('leaveQ'))], [[L('resume'), () => { close(); }], [L('leave'), quit]], close); }
  const em = $('#emo'); FACES.slice(0, EMOTES).forEach((f, k) => { const b = el('button', '', f); b.setAttribute('aria-label', 'emoji ' + f); let t = 0; b.onclick = () => { if (Date.now() - t > 700) { t = Date.now(); net?.emote(k); } }; em.append(b); });
  return { menu, quit, leaveAsk, dir: d => net?.dir(d), get on() { return !!net; }, relabel() { lobbyKey = ''; }, active: () => !!net || busy, back() { if (net || $('#online .spin:not(.still)')) quit(); else show('home'); } };
}
