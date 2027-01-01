// Ekranet: turnetë, sfida e ditës dhe profili (rangu, misionet, medaljet, bota).
import CUPS from './cups.json';
import * as art from './art.js';
import { dailyLevel, dayKey, points, twistOf, powerOf, weekOf } from './generator.js';
import { POWERS } from './engine.js';
import { TIERS, METAL, NICKS, newNick, nickText, rankOf, xpFor, missions, trophy, medal } from './meta.js';
import { ranking } from './rank.js';
import { ONLINE, SERVER } from './config.js';
import { cleanName, NAMEMAX } from './name.js';
import { PHOTO, round } from './photo.js';
const RIVALS = [[1, 2, 4], [2, 5, 3], [4, 3, 6], [5, 6, 1], [3, 6, 4]]; // personazhi i rivalit në çdo ndeshje

export function setup(X) {
  const { $, el, icon, L, T, open, close, show, save, store, snd, M, begin, confetti, starTag } = X; let tab = 0, board = 0, rows = null, state = '', timer = 0;
  const P = () => save.p, rival = (k, s) => ({ ...art.freshLook().c, sp: RIVALS[k][s], hat: ['none', 'none', 'straw', 'wizard', 'crown'][k], face: s === 2 ? 'shades' : 'none' });
  const btn = (cls, t, f) => { const b = el('button', cls, t); b.onclick = () => { snd.sfx('tap'); f(); }; return b; }, foe = (c, l) => { c.scale(0.8, 0.8); art.cat(c, 'S', 0, 'hunt', l); };
  // ---------- Turnetë
  function cups() {
    $('#cups h2').textContent = L('cups'); const box = $('#cups .room'), N = T(); box.replaceChildren(el('p', '', L('cupTip'))); let now;
    N.cupNames.forEach((name, k) => {
      const shut = k > 0 && !P().cups[k - 1], on = P().cup?.k === k, c = el('div', 'cup m' + k + (shut ? ' shut' : '')), st = el('div', 'path');
      N.stages.forEach((t, s) => { const d = el('div', on && P().cup.s > s ? 'ok' : on && P().cup.s === s ? 'now' : ''); d.append(icon(46, x => foe(x, rival(k, s))), el('small', '', t)); st.append(d); });
      const head = el('div', 'hd'); head.append(icon(66, x => trophy(x, P().cups[k] ? k + 1 : 0)), el('strong', '', name)); if (P().cups[k]) head.append(el('b', '', '×' + P().cups[k]));
      c.append(head, st); if (shut) c.append(el('p', '', L('needCup'))); else { const b = btn('btn' + (on ? '' : ' alt'), on ? L('playMatch') : L('tapStart'), () => intro(k, on ? P().cup.s : 0)); c.append(b); if (on || !now && !P().cups[k]) now = c; }
      box.append(c);
    });
    if (now) { const l = $('#cups .list'); const y = now.getBoundingClientRect().top - l.getBoundingClientRect().top; l.scrollTop = y < 260 ? 0 : y - 12; }
  }
  function intro(k, s) {
    if (P().cup?.k !== k || P().cup.s !== s) P().cup = { k, s, v: (Math.random() * 3) | 0 }; store(); const lv = CUPS[k * 3 + s][P().cup.v] || CUPS[k * 3 + s][0], N = T(), vs = el('div', 'spin still');
    vs.append(icon(96, c => art.mouse(c, 0, false, X.mine('r'))), el('b', 'vs', 'VS'), icon(104, c => foe(c, rival(k, s))));
    open([el('p', 'big', `${N.cupNames[k]} · ${N.stages[s]}`), vs, el('h2', '', L('goal', lv.goal))], [[L('playMatch'), () => begin(lv, 3, { kind: 'cup', k, s, goal: lv.goal, th: k, foe: rival(k, s) })], [L('back'), () => show('cups')]], () => show('cups'));
  }
  function lose() { P().cup = null; store(); }
  // ---------- Sfida e ditës
  const days = () => P().days ||= {}, wonIn = w => w.filter(d => days()[d]).length;
  function weekStrip() {
    const d = dayKey(), w = weekOf(d), s = el('div', 'week'); w.forEach(k => { const n = days()[k] || 0, b = el('div', (n ? 'ok ' : '') + (k === d ? 'now' : k < d && !n ? 'miss' : '')); b.append(icon(30, c => X.icons(c, n, powerOf(k))), el('small', '', save.set.lang === 'sq' ? 'HMMEPSD'[w.indexOf(k)] : new Date(k + 'T12:00:00Z').toLocaleDateString(save.set.lang, { weekday: 'narrow', timeZone: 'UTC' }))); s.append(b); });
    const box = el('div', 'weekbox'); box.append(el('strong', '', `${L('week')} · ${Math.min(5, wonIn(w))}/5`), s, el('small', '', L('weekTip'))); return box;
  }
  function daily() {
    const d = dayKey(), k = twistOf(d), best = P().daily.d === d ? P().daily.best : 0, N = T(), head = el('div', 'twist t' + k), tx = el('div');
    tx.append(el('strong', '', N.twists[k]), el('span', '', N.twistTips[k])); head.append(X.pic(powerOf(d), 64), tx);
    open([el('h2', '', L('daily')), head, el('p', '', L('loan', X.pname(powerOf(d)))), ...(best ? [el('strong', '', L('todayBest', best))] : []), weekStrip()], [[L('play'), playDaily], [L('gift'), gift], ...(ONLINE ? [[T().ptabs[2], () => { tab = 2; board = 1; show('prof'); }]] : []), [L('back'), () => show('home')]], () => show('home'));
  }
  function gift() { open([el('h2', '', L('gift')), X.giftCard(gift)], [[L('back'), daily, 'alt']], daily); }
  function playDaily() { const d = dayKey(), n = Math.floor(Date.parse(d) / 864e5); begin(dailyLevel(d), 3, { kind: 'daily', d, th: [2, 6, 7, 8, 4, 5, 9][n % 7] }); }
  // Fundi i një ndeshjeje me pikë. Kthen pikët e fituara për rangun.
  function finish(g, m) {
    const pts = points(g), won = g.state === 'won', N = T();
    if (m.kind === 'daily') {
      if (P().daily.d !== m.d) P().daily = { d: m.d, best: 0 }; const rec = pts > P().daily.best, first = P().daily.best === 0; if (rec) P().daily.best = pts;
      const st = g.stars(), prize = won && !days()[m.d] ? powerOf(m.d) : null, w = weekOf(m.d); let bonus = false; if (won) days()[m.d] = Math.max(days()[m.d] || 0, st);
      const cn = X.earn(won ? (prize ? 30 : 5) : 2); if (prize) X.give(prize, 2); if (wonIn(w) >= 5 && save.pow.week !== w[0]) { save.pow.week = w[0]; bonus = true; for (const k of POWERS) X.give(k, 1); }
      for (const k of Object.keys(days())) if (k < w[0]) delete days()[k];
      const xp = M.gain((first ? 50 : 5) + (won ? 20 : 0)); X.after(); push();
      open([el('h2', '', L(won ? 'won' : 'lost')), won ? X.starRow(st) : icon(100, c => medal(c, 'streak', 1)), el('p', 'big', L('yours', pts)), el('p', '', rec && !first ? L('record') : L('todayBest', P().daily.best)), X.xpTag(xp), X.coinTag(cn), ...(prize ? [X.prizeTag(prize, 2)] : []), ...(bonus ? [el('p', 'big', L('weekDone'))] : [])], [...(prize ? X.adBtn(L('adMore'), async b => { if (b.done) return; b.done = true; if (await X.watch()) { X.give(prize, 2); store(); $('.prize')?.replaceWith(X.prizeTag(prize, 4)); b.remove(); } else b.done = false; }) : []), [L('again'), playDaily], ...(ONLINE ? [[N.ptabs[2], () => { tab = 2; board = 1; show('prof'); }]] : []), [L('home'), () => show('home')]], () => show('home')); if (won && rec) confetti(); return;
    }
    const ok = won && pts > m.goal, score = [el('p', 'big', `${L('yours', pts)}`), el('p', '', L('goal', m.goal))];
    if (!ok) { lose(); const xp = M.gain(5 + m.k * 3); X.after(); push(); open([el('h2', '', L('matchLost')), icon(120, c => foe(c, m.foe)), ...score, X.xpTag(xp)], [[L('again'), () => intro(m.k, 0)], [L('cups'), () => show('cups')]], () => show('cups')); return; }
    M.count('match'); const cn = X.earn(15 * (m.k + 1) * (m.s === 2 ? 3 : 1)); let xp = 30 * (m.k + 1);
    if (m.s < 2) { P().cup = { k: m.k, s: m.s + 1, v: (Math.random() * 3) | 0 }; xp = M.gain(xp); X.after(); push(); open([el('h2', '', L('matchWon')), icon(96, c => art.mouse(c, 0, false, X.mine('r'))), ...score, X.xpTag(xp), X.coinTag(cn)], [[L('nextMatch'), () => intro(m.k, m.s + 1)], [L('cups'), () => show('cups')]], () => show('cups')); confetti(); return; }
    P().cup = null; P().cups[m.k]++; xp = M.gain(xp + 150 * (m.k + 1)); X.after(); push(); open([el('h2', '', L('cupWon')), icon(150, c => trophy(c, m.k + 1)), el('p', 'big', N.cupNames[m.k]), X.xpTag(xp), X.coinTag(cn)], [[L('cups'), () => show('cups')], [L('home'), () => show('home')]], () => show('cups')); confetti();
  }
  // ---------- Profili
  function profile() {
    const N = T(); $('#prof h2').textContent = L('profile'); $('#ptabs').replaceChildren(...N.ptabs.slice(0, ONLINE ? 3 : 2).map((x, i) => { const b = btn(i === tab ? 'on' : '', x, () => { tab = i; $('#prof .list').scrollTop = 0; profile(); }); b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', i === tab); return b; }));
    const box = $('#prof .room'); box.replaceChildren();
    const xp = P().xp, r = rankOf(xp), a = xpFor(r), z = xpFor(r + 1), card = el('div', 'who'), info = el('div'), bar = el('div', 'xp'), fill = el('i'); fill.style.width = Math.min(100, (xp - a) / (z - a) * 100) + '%'; bar.append(fill);
    info.append(el('strong', '', P().name || nickText(P().nick)), el('span', '', L('rank', r)), bar, el('small', '', `${xp} / ${z}`)); const pi = X.photo.img, av = el(PHOTO ? 'button' : 'div', 'ava'); av.append(icon(92, c => (pi ? round(c, pi) : art.mouse(c, 0, false, save.look.r)))); if (PHOTO) { av.insertAdjacentHTML('beforeend', `<i>${X.cam()}</i>`); av.setAttribute('aria-label', L('photo')); av.onclick = () => { snd.sfx('tap'); X.photo.start(() => show('prof')); }; } card.append(av, info);
    if (tab === 0) {
      M.today(); const st = el('div', 'stats'); for (const [k, v] of [['xp', xp], ['stars', M.value('stars')], ['cups', M.value('cups') + '/5'], ...(ONLINE ? [['wins', P().wins]] : [['levels', M.value('levels')]]), ['streak', M.streak()], ['items', P().items]]) { const d = el('div'); d.append(el('b', '', v), el('small', '', k === 'levels' ? L('levels') : N.stat[k])); st.append(d); }
      const list = missions().map(([k, n], i) => { const v = Math.min(n, P().mis.v[k] || 0), d = el('div', 'mis' + (P().mis.paid.includes(i) ? ' ok' : '')), b = el('div', 'xp'), f = el('i'); f.style.width = v / n * 100 + '%'; b.append(f); d.append(el('span', '', N.mis[k].replace('{n}', n)), el('b', '', P().mis.paid.includes(i) ? '✓' : `${v}/${n}`), b); return d; });
      const shelf = el('div', 'shelf'); P().cups.forEach((n, k) => { const s = icon(58, c => trophy(c, n ? k + 1 : 0)); s.removeAttribute('aria-hidden'); s.setAttribute('role', 'img'); s.setAttribute('aria-label', `${N.cupNames[k]}: ${n}`); shelf.append(s); });
      box.append(card, btn('btn alt', L('nmChange'), rename), shelf, st, el('h3', '', `${L('missions')} · +60`), ...list);
    } else if (tab === 1) {
      const g = el('div', 'medals'); for (const k of Object.keys(TIERS)) { if (k === 'wins' && !ONLINE) continue; const t = M.tier(k), v = M.value(k), next = TIERS[k][Math.min(2, t)], d = el('div', t ? 'got' : ''); d.append(icon(84, c => medal(c, k, t)), el('span', '', N.ach[k].replace('{n}', next)), el('small', '', t === 3 ? '✓' : `${Math.min(v, next)}/${next}`)); g.append(d); } box.append(g);
    } else world(box, N);
  }
  function rename() { X.photo.agree(() => {
    const f = el('form', 'nameform'), i = el('input'), bad = el('p', 'bad'), back = () => show('prof'); i.id = 'pname'; i.maxLength = NAMEMAX; i.autocomplete = 'off'; i.spellcheck = false; i.enterKeyHint = 'done'; i.placeholder = L('nmHint'); i.value = P().name; i.setAttribute('aria-label', L('nmTitle')); bad.setAttribute('role', 'alert'); f.append(i, bad);
    const save1 = () => { const n = cleanName(i.value); if (!n) { bad.textContent = L('nmBad'); i.focus(); return; } P().name = n; store(); snd.sfx('open'); back(); }; f.onsubmit = e => { e.preventDefault(); save1(); }; i.oninput = () => { bad.textContent = ''; };
    open([el('h2', '', L('nmTitle')), f, el('p', '', L(SERVER ? 'nmTip' : 'nmLocal'))], [[L('phSave'), save1], [L('nmRandom'), () => { P().nick = newNick(); P().name = ''; store(); push(); back(); }], [L('back'), back]], back); i.focus();
  }, () => show('prof')); }
  function world(box, N) {
    if (P().name && P().world) box.append(el('p', '', L('nmRank', nickText(P().nick))));
    if (!P().world) box.append(el('p', '', L('joinTip')), btn('btn', L('joinRank'), async () => { P().world = true; if (!P().key) P().key = [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, '0')).join(''); store(); state = 'load'; profile(); await push(true); fetchTop(); }));
    const t = el('div', 'seg'); N.boards.forEach((x, i) => t.append(btn(i === board ? 'on' : '', x, () => { board = i; profile(); }))); box.append(t);
    const list = rows && (board ? rows.today : rows.all);
    if (list?.length) { const o = el('ol', 'rank'); list.forEach((r, i) => { const d = el('li', (r.me ? 'me ' : '') + (i < 3 ? 't' + i : '')); d.append(el('b', '', i + 1), icon(40, c => art.mouse(c, 0, false, r.r)), el('strong', '', nickText(r.n)), el('span', '', board ? r.s : r.x)); if (!board) d.title = L('rank', rankOf(r.x)); o.append(d); }); box.append(o); }
    else box.append(el('p', 'big', state === 'off' ? L('rankOff') : state === 'load' || !state ? L('connecting') : L('rankEmpty')));
    if (P().world) box.append(btn('btn alt', L('leaveRank'), async () => { try { await drop(); P().world = false; store(); rows = null; fetchTop(); } catch { state = 'off'; rows = null; } profile(); }));
    if (!state) fetchTop();
  }
  async function fetchTop() { state = 'load'; try { const r = await ranking(); if (!r) throw 0; rows = await r.top(dayKey(), P().key); state = 'ok'; } catch { state = 'off'; } if (X.screen() === 'prof' && tab === 2) profile(); }
  async function drop() { clearTimeout(timer); const r = await ranking(); if (!r) throw Error('off'); await r.remove(P().key); }
  async function push(now) { // dërgon pikët, jo më shpesh se një herë në 4 sekonda
    if (!P().world) return; clearTimeout(timer); const go = async () => { try { const r = await ranking(), d = P().daily; await r?.put({ n: P().nick, r: { ...save.look.r }, x: P().xp, d: d.d, s: d.best }, P().key); } catch { /* herën tjetër */ } }; if (now) await go(); else timer = setTimeout(go, 4000);
  }
  return { cups, daily, finish, lose, push, drop, profile() { state = ''; profile(); }, open(t) { tab = t; }, METAL };
}
