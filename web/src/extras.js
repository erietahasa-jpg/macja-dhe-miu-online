// Monedhat, arkat e ditës, „Kundër kohës", Dhoma e thesarit, „Labirinti im" dhe provimi i veshjeve.
import * as art from './art.js';
import { POWERS } from './engine.js';
import { dayKey, rushLevel, bonusLevel, labLevel } from './generator.js';
import * as ads from './ads.js';
export const PRICE = { power: 60, life: 90 }, AD_COINS = 40, AD_COINS_MAX = 5, ROOM_MAX = 3, RUSH_TIME = 40, RUSH_NEXT = 10, RUSH_AD = 15, ROOM_TIME = 20;
export const freshX = () => ({ coins: 0, chest: { d: '', got: [] }, ac: { d: '', n: 0 }, room: { d: '', n: 0 }, tryon: { d: '', k: [] }, got: [], skip: [], pw: { d: '', n: 0 }, wg: [], rush: 0, lab: { size: 1, cats: 2, speed: 1, ex: [] } });

export function setup(X) {
  const { $, el, icon, L, T, open, close, show, save, store, snd, M } = X, S = () => save.x, rnd = n => (Math.random() * n) | 0;
  const today = o => { const d = dayKey(); if (o.d !== d) { o.d = d; if ('n' in o) o.n = 0; if (o.got) o.got = []; } return o; };
  const earn = n => { S().coins += Math.round(n); return Math.round(n); };
  const tag = n => { const p = el('p', 'gain coins'); p.append(icon(26, c => art.coin(c)), `+${n}`); return p; };
  const btn = (cls, t, f) => { const b = el('button', 'btn ' + cls, t); if (/\bad\b/.test(cls)) b.insertAdjacentHTML('afterbegin', X.film); b.onclick = () => { snd.sfx('tap'); f(b); }; return b; };
  const price = (n, cls, f) => { const b = btn(cls, '', f); b.append(icon(26, c => art.coin(c)), String(n)); b.classList.add('cost'); return b; };
  const pay = n => { if (S().coins < n) return false; S().coins -= n; return true; };
  const once = async (b, f) => { if (b.disabled) return; b.disabled = true; if (await X.watch()) f(); else b.disabled = false; }; // një reklamë për një shtypje

  // ---------- Arkat e ditës: e para falas, dy të tjerat me reklamë
  const chestReady = () => { const c = today(S().chest); return !c.got.length; };
  function roll() { const r = rnd(10); return r < 5 ? ['c', 30 + rnd(6) * 10] : r < 9 ? ['p', POWERS[rnd(POWERS.length)]] : ['l', 1]; }
  const give = ([k, v]) => { if (k === 'c') earn(v); else if (k === 'p') X.give(v, 2); else save.spare += v; };
  const show1 = ([k, v]) => (k === 'c' ? [c => art.coin(c), `+${v}`] : k === 'p' ? [c => X.power(c, v), `${X.pname(v)} +2`] : [c => X.me(c), `${L('spareLife')} +${v}`]);
  function chests() {
    const C = today(S().chest), row = el('div', 'chests');
    for (let i = 0; i < 3; i++) {
      const g = C.got.find(x => x[0] === i), free = !C.got.length, b = el('button', 'chest' + (g ? ' got' : ''));
      if (g) { const [pic, t] = show1(g[1]); b.append(icon(76, c => art.chest(c, true, i)), icon(40, pic), el('strong', '', t)); b.disabled = true; }
      else {
        b.append(icon(76, c => art.chest(c, false, i)), el('strong', '', L(free ? 'free' : 'adWord'))); if (!free) { b.classList.add('locked'); b.insertAdjacentHTML('beforeend', X.film); b.hidden = !ads.ADS; }
        const take = () => { const r = roll(); C.got.push([i, r]); give(r); store(); snd.sfx('open'); chests(); };
        b.onclick = () => { snd.sfx('tap'); if (free) take(); else once(b, take); };
      } row.append(b);
    }
    open([el('h2', '', L('chests')), row, el('p', '', C.got.length >= (ads.ADS ? 3 : 1) ? L('giftDone') : L(C.got.length || !ads.ADS ? 'chestIn' : 'chestTip'))], [[L('back'), () => show('home'), 'alt']], () => show('home'));
  }

  // ---------- Mënyrat e lojës
  const roomLeft = () => (ads.ADS ? ROOM_MAX : 1) - today(S().room).n;
  function modes() {
    const box = el('div', 'modes'), row = (pic, t, tip, f, ad) => { const b = el('button', 'mode' + (ad ? ' ad' : '')), d = el('div'); d.append(el('strong', '', t), el('small', '', tip)); b.append(icon(54, pic), d); if (ad) b.insertAdjacentHTML('beforeend', X.film); b.onclick = () => { snd.sfx('tap'); f(b); }; box.append(b); return b; };
    row(X.clock, L('rush'), L('rushTip') + (S().rush ? ` ${L('best', S().rush)}` : ''), startRush);
    row(c => X.food(c), L('endless'), L('endTip') + (save.endless ? ` ${L('best', save.endless)}` : ''), X.startEndless);
    const n = roomLeft(), r = row(c => art.chest(c, true), L('room'), `${L('roomTip')} ${L('leftToday', Math.max(0, n))}`, b => (ads.ADS ? once(b, enterRoom) : enterRoom()), ads.ADS); r.disabled = n <= 0;
    row(c => art.key(c), L('lab'), L('labTip'), lab);
    open([el('h2', '', L('modes')), box], [[L('back'), () => show('home'), 'alt']], () => show('home'));
  }
  // „Kundër kohës": labirint pas labirinti derisa mbaron koha
  function startRush() { const seed = rnd(1e6); X.before(() => round({ kind: 'rush', th: rnd(art.THEMES.length), round: 1, seed, score: 0, left: RUSH_TIME, ads: 0 })); }
  function round(m) { m.init = g => { g.limit = m.left; }; X.begin(rushLevel(m.round, m.seed), 3, m); }
  function enterRoom(after) { today(S().room).n++; store(); X.begin(bonusLevel(rnd(1e6)), 3, { kind: 'room', th: 11, init: g => { g.limit = ROOM_TIME; }, after: typeof after === 'number' ? after : -1 }); }
  // „Labirinti im"
  function lab() {
    const B = S().lab, box = el('div', 'lab'), seg = (name, list, get, set) => { const r = el('div', 'row pick'), g = el('div', 'seg3'); g.style.gridTemplateColumns = `repeat(${list.length > 5 ? 3 : list.length},minmax(0,1fr))`; r.append(el('span', '', name), g); const bs = list.map((x, i) => { const b = el('button', '', x); b.onclick = () => { set(i); store(); snd.sfx('tap'); mark(); }; g.append(b); return b; }), mark = () => bs.forEach((b, i) => { const on = get(i); b.className = on ? 'on' : ''; b.setAttribute('aria-pressed', on); }); mark(); box.append(r); };
    seg(L('labSize'), T().labSizes, i => B.size === i, i => { B.size = i; }); seg(L('labCats'), ['1', '2', '3', '4', '5'], i => B.cats === i + 1, i => { B.cats = i + 1; }); seg(L('labSpeed'), T().labSpeeds, i => B.speed === i, i => { B.speed = i; }); seg(L('labEx'), T().labExs, i => B.ex.includes(i), i => { B.ex = B.ex.includes(i) ? B.ex.filter(x => x !== i) : [...B.ex, i]; });
    open([el('h2', '', L('lab')), box], [[L('play'), () => X.before(goLab), 'cont'], [L('back'), modes]], modes);
  }
  const goLab = seed => { const s = typeof seed === 'number' ? seed : rnd(1e6), B = S().lab; X.begin(labLevel(B, s), 3, { kind: 'lab', seed: s, th: [0, 1, 5, 10, 11, 13][s % 6] }); };

  // ---------- Fundi i këtyre mënyrave
  function finish(g, m) {
    const won = g.state === 'won', home = [L('home'), () => show('home')];
    if (m.kind === 'rush') {
      if (won) { round({ ...m, round: m.round + 1, left: Math.min(99, g.limit + RUSH_NEXT) }); return; }
      const end = () => { const rec = m.score > S().rush; if (rec) S().rush = m.score; const xp = M.gain(m.score * 2), c = earn(m.score / 2); X.after(); open([el('h2', '', rec ? L('record') : L('timeUp')), icon(96, X.clock), el('p', 'big', `${L('score', m.score)} · ${L('round', m.round)}`), X.xpTag(xp), ...(c ? [tag(c)] : [])], [[L('again'), startRush, 'cont'], ...more(c, 2), [L('modes'), modes], home], () => show('home')); if (rec) X.confetti(); };
      if (!ads.ADS || m.ads >= 2) { end(); return; }
      open([el('h2', '', L('timeUp')), icon(84, X.clock), el('p', 'big', L('score', m.score))], [[L('done2'), end, 'cont'], [L('adSecs', RUSH_AD), async b => { if (b.disabled) return; b.disabled = true; if (await X.watch()) { m.ads++; g.more(RUSH_AD); X.resume(); } else b.disabled = false; }, 'ad']], end); return;
    }
    if (m.kind === 'room') { const c = earn(g.got * 2); store(); const next = m.after >= 0 ? [L('next'), () => X.start(m.after), 'cont'] : null; open([el('h2', '', L('room')), icon(110, x => art.chest(x, true)), tag(c)], [...(next ? [next] : []), ...more(c, 2), home], () => show('home')); X.confetti(); return; }
    const xp = won ? M.gain(10) : 0, c = won ? earn(3 + S().lab.cats * 2 + S().lab.speed * 2) : 0; X.after();
    open([el('h2', '', L(won ? 'won' : 'lost')), icon(110, x => (won ? X.me(x) : X.foe(x))), ...(won ? [el('p', '', L('time', g.time.toFixed(1))), X.xpTag(xp), tag(c)] : X.adOffer())], [[L('again'), () => X.before(() => goLab(m.seed)), 'cont'], [L('newMaze'), () => X.before(goLab)], [L('lab'), lab], home], () => show('home')); if (won) X.confetti();
  }
  // Butoni „monedha ×n" pas një fitoreje
  const more = (n, k) => (n > 0 ? X.adBtn(L('adTimes', k), b => once(b, () => { earn(n * (k - 1)); store(); $('.gain.coins')?.replaceWith(tag(n * k)); snd.sfx('open'); b.remove(); })) : []);

  // ---------- Tregu: çfarë blihet me monedhat e lojës
  function market(box, redraw) {
    const A = today(S().ac), c = el('div', 'offer mk'), g = el('div', 'goods'); c.append(el('h3', '', L('market')), el('p', '', L('marketTip')));
    const item = (pic, t, n, f) => { const d = el('div'); d.append(icon(50, pic), el('strong', '', t)); const b = price(n, '', () => { if (!pay(n)) { X.toast(x => art.coin(x), L('market'), L('coinsShort', n - S().coins)); return; } f(); store(); snd.sfx('open'); redraw(); }); if (S().coins < n) b.classList.add('poor'); d.append(b); g.append(d); };
    item(x => X.me(x), L('spareLife'), PRICE.life, () => { save.spare++; }); for (const k of POWERS) item(x => X.power(x, k), X.pname(k), PRICE.power, () => X.give(k, 1)); c.append(g);
    if (ads.ADS) { const left = AD_COINS_MAX - A.n, d = el('div', 'offer free'), h = el('div', 'pic'); h.append(icon(70, x => art.coin(x)), el('strong', '', `+${AD_COINS}`)); const b = btn('ad', L('adCoins', AD_COINS), q => once(q, () => { today(S().ac).n++; earn(AD_COINS); store(); snd.sfx('open'); redraw(); })); b.disabled = left <= 0; d.append(h, b, el('p', '', L('leftToday', left))); box.append(d); }
    box.append(c);
  }

  // ---------- Veshjet: bli me monedha ose vish sot me një reklamë
  const id = (p, k) => p + ':' + k, trying = (p, k) => S().tryon.d === dayKey() && S().tryon.k.includes(id(p, k)), owned = (p, k) => S().got.includes(id(p, k));
  function ask(part, key, name, pic, need, put) { // need: numër yjesh ose {c: monedha}
    const cost = need?.c, wear = () => { put(); store(); snd.sfx('open'); close(); show('fits'); }, b = [];
    if (cost) b.push([L('buyFor', cost), () => { if (!pay(cost)) return; S().got.push(id(part, key)); wear(); }, S().coins < cost ? 'poor' : 'cont']);
    b.push(...X.adBtn(L('tryAd'), x => once(x, () => { const t = S().tryon; if (t.d !== dayKey()) { settle(); t.d = dayKey(); t.k = []; } t.k.push(id(part, key)); wear(); })), [L('back'), close]);
    open([el('h2', '', name), ...pic, el('p', 'big', cost ? (S().coins < cost ? L('coinsShort', cost - S().coins) : L('coinsHave', S().coins)) : L('needStars', need))], b, close); if (cost && S().coins < cost) $('.card .poor').disabled = true;
  }
  function settle() { // kur mbaron dita, veshja e provuar kthehet
    const t = S().tryon; if (!t.d || t.d === dayKey()) return; const k = t.k; t.d = ''; t.k = [];
    for (const q of k) { const i = q.indexOf(':'), part = q.slice(0, i), key = q.slice(i + 1); for (const w of ['r', 'c']) { const l = save.look[w]; if (part in l && String(l[part]) === key && X.locked(part, l[part])) { l[part] = typeof l[part] === 'number' ? 0 : 'none'; if (part === 'sp') l.col = 0; } } } store();
  }
  return { earn, tag, more, chests, chestReady, modes, finish, market, ask, settle, trying, owned, enterRoom, roomLeft, rushTick(m) { m.score++; } };
}
