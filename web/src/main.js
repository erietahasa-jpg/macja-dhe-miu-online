import './style.css';
import { App } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { Preferences } from '@capacitor/preferences';
import { SplashScreen } from '@capacitor/splash-screen';
import { Game } from './engine.js';
import { endlessLevel, sideways, powerOf } from './generator.js';
import { POWERS, power, powCol, freshPow } from './powers.js';
import * as ads from './ads.js';
import * as shop from './shop.js';
import { ONLINE } from './config.js';
import * as art from './art.js';
import * as snd from './audio.js';
import { TEXT, LANGS } from './i18n.js';
import { setup, PCOL } from './online.js';
import { TITLE } from './title.js';
import { setup as setupPhoto, PHOTO, round, freshPhoto } from './photo.js';
import { setup as setupCareer } from './career.js';
import { freshP, tracker, rankOf, medal, TIERS } from './meta.js';
import { dayKey } from './generator.js';
import { setup as setupExtras, freshX } from './extras.js';
import data from './levels.json';

const $ = s => document.querySelector(s), LV = data.levels, KEY = 'macja-dhe-miu' /* emri i parë: mos e ndrysho, aty ruhet përparimi */, native = Capacitor.isNativePlatform();
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const ICON = { back: 'M15 5l-7 7 7 7', pause: 'M8 5v14M16 5v14' }, ARROW = ['M12 19V5M5 12l7-7 7 7', 'M5 12h14M12 5l7 7-7 7', 'M12 5v14M5 12l7 7 7-7', 'M19 12H5M12 5l-7 7 7 7'];
const icon = (px, fn) => { const c = art.paint(document.createElement('canvas'), px, fn); c.setAttribute('aria-hidden', 'true'); return c; };

const save = { stars: [], endless: 0, tips: [], look: art.freshLook(), p: freshP(), own: [], spare: 0, starter: false, gift: '', pow: freshPow(), x: freshX(), photo: freshPhoto(), set: { sound: true, music: true, vib: true, pad: false, lang: 'sq', mute: false, vm: 0.7, vs: 0.8, song: 0, fx: 0 } };
async function load() {
  try {
    const v = JSON.parse((await Preferences.get({ key: KEY })).value || 'null');
    if (v) { const q = v.p; v.p = { ...freshP(), ...q }; if (!q) v.p.xp = (v.stars || []).reduce((a, b) => a + (b ? 50 + b * 25 : 0), 0); // përparimi i mëparshëm vlen
      const f = art.freshLook(), k = v.look || {}; Object.assign(save, v, { set: { ...save.set, ...v.set, lang: LANGS.includes(v.set?.lang) ? v.set.lang : 'en' }, look: { r: { ...f.r, ...k.r }, c: { ...f.c, ...k.c } } });
      if (!v.look && v.fit) Object.assign(save.look.r, [, { neck: 'scarf' }, { hat: 'straw' }, { hat: 'plis' }, { hat: 'bandana' }, { hat: 'crown' }, { col: 10 }][v.fit]); // veshjet e versionit të parë
      save.x = { ...freshX(), ...v.x, lab: { ...freshX().lab, ...v.x?.lab } }; save.pow = { ...freshPow(), ...v.pow, n: { ...freshPow().n, ...v.pow?.n } }; delete save.fit; return;
    }
  } catch { /* fillim i ri */ }
  const pref = (navigator.languages || [navigator.language || 'en']).map(l => l.slice(0, 2)); save.set.lang = pref.find(l => LANGS.includes(l)) || 'en';
}
const store = () => Preferences.set({ key: KEY, value: JSON.stringify(save) }).catch(() => {});
const L = (k, n) => String(TEXT[save.set.lang][k]).replace('{n}', n);
const buzz = (heavy) => { if (save.set.vib) Haptics.impact({ style: heavy ? ImpactStyle.Heavy : ImpactStyle.Light }).catch(() => {}); };

let screen = 'home', game = null, lvl = 0, endless = null, paused = false, fx = [], shake = 0;
const calm = matchMedia('(prefers-reduced-motion:reduce)');
function show(id) {
  screen = id; document.querySelectorAll('.scr').forEach(s => s.classList.toggle('on', s.id === id)); close(); document.documentElement.scrollTop = document.body.scrollTop = 0;
  if (id !== 'game') { game = null; $('#game').classList.remove('net'); }
  ({ home: drawHome, levels: drawLevels, fits: drawFits, settings: drawSettings, online: () => online.menu(), cups: () => career.cups(), prof: () => career.profile(), shop: () => { drawShop(); shop.sync().then(() => { if (screen === 'shop') drawShop(); }); } }[id])?.();
}
const nextLevel = () => { const i = LV.findIndex((_, k) => !save.stars[k] && !save.x.skip.includes(k)), j = i < 0 ? LV.findIndex((_, k) => !save.stars[k]) : i; return j < 0 ? LV.length - 1 : j; }; // nivelet e kaluara me reklamë mbeten për më vonë
const MAXSTARS = LV.length * 3, total = () => save.stars.reduce((a, b) => a + (b || 0), 0), mine = w => ({ ...save.look[w], pic: photo.face(w) }), me = (c, t, run) => art.mouse(c, t, run, mine('r')), foe = (c, k, t, mood) => art.cat(c, k, t, mood, mine('c')), food = c => art.item(c, save.look.r.sp);
const starTag = (e, txt) => { e.replaceChildren(icon(24, c => art.star(c, true)), txt); };
let tab = 0;
const rawNeed = (part, key) => (part === 'sp' ? art.PAIR_NEED[key] : art.OPTIONS[part].find(o => o[0] === key)[1]), COST = 1e6; // mbi COST: çmim në monedha
const needOf = (part, key) => { const n = rawNeed(part, key); if (extras.trying(part, key) || extras.owned(part, key)) return 0; if (n?.c) return COST + n.c; return n === Infinity && shop.owns(shop.STARTER) ? 0 : n; };
const inShop = (part, key) => shop.SHOP || needOf(part, key) !== Infinity; // jashtë Android-it sendet e dyqanit nuk shfaqen
const nameOf = (who, part, key) => { const T = TEXT[save.set.lang]; return part === 'sp' ? T[who === 'r' ? 'runners' : 'chasers'][key] : part === 'col' ? (key ? '' : T.natural) : T.opt[key]; };
function drawFits() {
  const T = TEXT[save.set.lang], n = total(), box = $('#fits .wear'), keep = $('#fits .list').scrollTop, K = save.look;
  const cam = $('#cam'); cam.hidden = !PHOTO; cam.innerHTML = svg(CAM); cam.setAttribute('aria-label', L('photo')); cam.onclick = () => { snd.sfx('tap'); photo.start(() => show('fits')); };
  $('#fits h2').textContent = L('fits'); starTag($('#fits .tot'), `${n}`); $('#dice').textContent = L('dice'); $('#stage p').textContent = `${T.runners[K.r.sp]} & ${T.chasers[K.c.sp]}`;
  $('#tabs').replaceChildren(...T.tabs.map((x, i) => { const b = el('button', i === tab ? 'on' : '', x); b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', i === tab); b.onclick = () => { tab = i; snd.sfx('tap'); $('#fits .list').scrollTop = 0; drawFits(); }; return b; }));
  box.replaceChildren();
  const chip = (cls, on, need, label, pics, pick, part, key) => {
    const b = el('button', cls + (on ? ' on' : '')), s = el('span');
    if (need === Infinity) { b.classList.add('buy'); b.append(...pics); s.innerHTML = svg(CART); s.append(cls.startsWith('pair') ? label : L('shop')); b.setAttribute('aria-label', `${label}, ${L('shop')}`); b.append(s); b.onclick = () => { snd.sfx('tap'); show('shop'); }; return b; }
    const coin = need > COST, shut = n < need, can = shut && (coin || ads.ADS); b.disabled = shut && !can; if (can) b.classList.add('shut'); b.setAttribute('aria-pressed', on); b.append(...pics);
    if (coin) { s.append(icon(20, c => art.coin(c)), String(need - COST)); s.classList.add('cn'); b.append(s); } else if (shut) { starTag(s, `${need}`); s.setAttribute('aria-label', `${label} ${need}`); } else s.textContent = label; if (!coin) { if (s.textContent) b.append(s); else b.setAttribute('aria-label', cls); } if (shut) { s.removeAttribute('aria-label'); b.setAttribute('aria-label', `${label} ${coin ? L('coinsHave', need - COST) : L('needStars', need)}`); if (ads.ADS && !coin) b.insertAdjacentHTML('beforeend', FILM); }
    if (can) { b.onclick = () => { snd.sfx('tap'); const row = el('div', 'look'); row.append(...pics.map(p => { const q = document.createElement('canvas'); if (!p.width) return p.cloneNode(); q.width = p.width; q.height = p.height; q.style.cssText = p.style.cssText; q.getContext('2d').drawImage(p, 0, 0); return q; })); extras.ask(part, key, label || TEXT[save.set.lang].gold, [row], coin ? { c: need - COST } : need, pick); }; return b; }
    b.onclick = () => { pick(); store(); snd.sfx('open'); buzz(); hop = 1; drawFits(); }; return b;
  };
  if (tab === 0) {
    const g = el('div', 'pairs'); art.RUNNERS.forEach((_, i) => {
      if (!inShop('sp', i)) return;
      const a = { ...art.freshLook().r, sp: i }, z = { ...art.freshLook().c, sp: i };
      g.append(chip('pair p' + i, K.r.sp === i && K.c.sp === i, needOf('sp', i), `${T.runners[i]} & ${T.chasers[i]}`, [icon(74, c => { c.scale(0.95, 0.95); art.mouse(c, 0, false, a); }), icon(82, c => { c.scale(0.8, 0.8); art.cat(c, 'S', 0, 'hunt', z); })], () => { K.r.sp = K.c.sp = i; K.r.col = K.c.col = 0; }, 'sp', i));
    }); box.append(g); $('#fits .list').scrollTop = keep; return;
  }
  if (tab === 3) { drawPowers(box); $('#fits .list').scrollTop = keep; return; }
  const who = tab === 1 ? 'r' : 'c', me1 = mine(who), pic = (o, px) => icon(px, c => { c.translate(0, 0.02); if (who === 'r') { c.scale(1.02, 1.02); art.mouse(c, 0, false, o); } else { c.scale(0.76, 0.76); art.cat(c, 'S', 0, 'walk', o); } });
  for (const part of ['sp', 'col', 'hat', 'face', 'neck', 'trail']) {
    if (!(part in me1)) continue; const row = el('div', 'opts'), keys = part === 'sp' ? art.RUNNERS.map((_, i) => i) : art.OPTIONS[part].map(o => o[0]);
    for (const k of keys) {
      if (!inShop(part, k)) continue;
      let p = []; if (part === 'col') { const d = el('i'); d.style.background = k ? art.COLORS[k] : 'conic-gradient(#ff5a6e,#ffc93c,#58b84c,#3f7be0,#8a55d9,#ff5a6e)'; if (k === 10) d.className = 'gold'; p = [d]; }
      else if (part === 'trail') p = [icon(56, c => { if (k === 'none') { c.strokeStyle = '#a79f94'; c.lineWidth = 0.08; c.beginPath(); c.arc(0, 0, 0.25, 0, 7); c.moveTo(-0.17, 0.17); c.lineTo(0.17, -0.17); c.stroke(); } else for (let i = 0; i < 6; i++) puff(c, k, -0.36 + i * 0.14, Math.sin(i * 1.3) * 0.13, 0.05 + i * 0.016, i); })];
      else p = [pic({ ...me1, [part]: k, ...(part === 'sp' ? { col: 0 } : {}) }, 62)];
      row.append(chip(part === 'col' ? 'dot' : 'opt', me1[part] === k, needOf(part, k), nameOf(who, part, k), p, () => { K[who][part] = k; if (part === 'sp') K[who].col = 0; }, part, k));
    }
    box.append(el('h3', '', T.parts[part]), row);
  }
  $('#fits .list').scrollTop = keep;
}
// ---- Fuqitë
const pname = k => TEXT[save.set.lang].powNames[POWERS.indexOf(k)], pic = (k, px) => icon(px, c => power(c, k));
const give = (k, n) => { save.pow.n[k] = (save.pow.n[k] || 0) + n; };
function drawPowers(box) {
  const T = TEXT[save.set.lang], P = save.pow; box.append(el('p', 'hint', L('powTip')), giftCard(drawFits)); const g = el('div', 'pows');
  POWERS.forEach((k, i) => { const on = P.eq.includes(k), b = el('button', 'pw1' + (on ? ' on' : '')), t = el('div'); t.append(el('strong', '', T.powNames[i]), el('small', '', T.powTips[i])); b.append(pic(k, 58), t, el('b', '', '×' + (P.n[k] || 0))); b.setAttribute('aria-pressed', on);
    b.onclick = () => { if (on) P.eq = P.eq.filter(x => x !== k); else P.eq = [...P.eq, k].slice(-3); store(); snd.sfx('tap'); drawFits(); }; if (!powAds()) { g.append(b); return; } const r = el('div', 'pwr'), a = el('button', 'btn ad', '+1'); a.insertAdjacentHTML('afterbegin', FILM); a.setAttribute('aria-label', `${T.powNames[i]}: ${L('adPow')}`); a.onclick = async () => { snd.sfx('tap'); if (await adPower(a, k) && screen === 'fits') drawFits(); }; r.append(b, a); g.append(r); }); box.append(g);
}
// Dhurata e ditës: një fuqi tjetër çdo ditë, +1 falas dhe +2 me reklamë
function giftCard(redraw) {
  const d = dayKey(), k = powerOf(d), c = el('div', 'offer day'), h = el('div', 'pic'), t = el('div'); t.append(el('small', '', L('gift')), el('strong', '', pname(k)), el('span', '', L('has', save.pow.n[k] || 0))); h.append(pic(k, 78), t); c.append(h);
  const got = n => { give(k, n); store(); snd.sfx('open'); redraw(); };
  if (save.pow.free !== d) { const b = el('button', 'btn', L('giftFree')); b.onclick = () => { save.pow.free = d; got(1); }; c.append(b); }
  if (ads.ADS && save.gift !== d) { const b = el('button', 'btn ad', L('giftBtn')); b.insertAdjacentHTML('afterbegin', svg('M4 5h16v14H4zM10 9v6l5-3z')); b.onclick = async () => { if (await watch()) { save.gift = d; got(2); } }; c.append(b); }
  if (save.pow.free === d && (!ads.ADS || save.gift === d)) c.append(el('p', '', L('giftDone'))); return c;
}
const giftReady = () => save.pow.free !== dayKey() || (ads.ADS && save.gift !== dayKey());
function shuffle() {
  const n = total(), any = a => a[(Math.random() * a.length) | 0];
  for (const w of ['r', 'c']) for (const part of Object.keys(save.look[w])) save.look[w][part] = any((part === 'sp' ? art.PAIR_NEED.map((_, i) => i) : art.OPTIONS[part].map(o => o[0])).filter(k => needOf(part, k) <= n && inShop(part, k)));
  store(); snd.sfx('pepper'); hop = 1; drawFits();
}
function puff(c, kind, x, y, r, i) { const f = art.TRAILS[kind]; c.fillStyle = f[i % f.length]; if (kind === 'heart') { art.heart(c, x, y, r); return; } if (kind === 'spark') { c.beginPath(); for (let q = 0; q < 8; q++) { const z = q % 2 ? r * 0.45 : r * 1.5, a = q * Math.PI / 4; c.lineTo(x + Math.cos(a) * z, y + Math.sin(a) * z); } c.fill(); return; } c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); if (kind === 'bubble') { c.strokeStyle = '#4b9fd0'; c.lineWidth = r * 0.25; c.stroke(); } }
let hop = 0; const stc = $('#stage canvas'), stx = stc.getContext('2d');
function drawStage(t, dt) {
  const r = stc.getBoundingClientRect(), d = Math.min(2.5, devicePixelRatio || 1); if (!r.width) return; if (stc.width !== Math.round(r.width * d)) { stc.width = Math.round(r.width * d); stc.height = Math.round(r.height * d); }
  const h = r.height, w = r.width, c = stx; c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h); hop = Math.max(0, hop - dt * 1.8);
  const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#4aa7ff'); g.addColorStop(0.49, '#3a6fdc'); g.addColorStop(0.51, '#d4433f'); g.addColorStop(1, '#ff8a3c'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.save(); c.globalAlpha = 0.14; c.fillStyle = '#fff'; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8 + t * 0.08; c.beginPath(); c.moveTo(w / 2, h / 2); c.lineTo(w / 2 + Math.cos(a) * w, h / 2 + Math.sin(a) * w); c.lineTo(w / 2 + Math.cos(a + 0.2) * w, h / 2 + Math.sin(a + 0.2) * w); c.fill(); } c.restore();
  const z = Math.min(h * 0.92, w * 0.4), j = calm.matches ? 0 : Math.sin(hop * Math.PI) * 0.12, put = (x, k, f, rot) => { c.save(); c.translate(x, h * 0.47); c.scale(z * k, z * k); c.fillStyle = '#0000003a'; c.beginPath(); c.ellipse(0.04, 0.14, 0.32, 0.36, 0, 0, 7); c.fill(); c.scale(1 + j, 1 + j); c.rotate(rot); f(); c.restore(); }, q = calm.matches ? 0 : 1;
  put(w * 0.25, 0.92, () => { const k = save.look.r.trail; if (k !== 'none') for (let i = 0; i < 6; i++) { const p = (t * 0.9 + i / 6) % 1; puff(c, k, Math.sin(i * 2.4) * 0.12, 0.3 + p * 0.42, 0.055 * (1 - p) + 0.012, i); } me(c, t, true); }, 0.12 * Math.sin(t * 2) * q);
  put(w * 0.75, 0.84, () => foe(c, 'S', t, (t % 5) > 3.4 ? 'hunt' : 'walk'), -0.1 * Math.sin(t * 1.7) * q);
}
function drawHome() {
  $('#bOnline').hidden = !ONLINE; $('#bCups').parentNode.classList.toggle('solo', !ONLINE);
  extras.settle(); $('#bShop').hidden = false; $('.foot').classList.add('many'); $('#bChest').replaceChildren(icon(50, c => art.chest(c, false)), el('span', '', L('chests'))); $('#bChest').classList.toggle('new', extras.chestReady()); $('#bCoins').replaceChildren(icon(28, c => art.coin(c)), String(save.x.coins)); $('#bCoins').setAttribute('aria-label', L('coinsHave', save.x.coins)); $('#bShop').setAttribute('aria-label', L('shop')); $('#bShop').classList.toggle('new', giftReady());
  $('#bFits').replaceChildren(icon(21, c => me(c)), L("fits"), icon(24, c => { c.scale(0.8, 0.8); foe(c, 'S', 0, 'walk'); }));
  $('#bPlay').textContent = save.stars[0] ? L('cont', nextLevel() + 1) : L('play');
  $('#bCups').textContent = L('cups'); $('#bDaily').textContent = L('daily'); $('#bDaily').classList.toggle('new', save.p.daily.d !== dayKey()); $('#bProf').replaceChildren(el('b', '', rankOf(save.p.xp)), L('profile'));
  $('#bLevels').textContent = L('levels'); $('#bEndless').textContent = L('modes'); $('#bSet').setAttribute('aria-label', L('settings')); $('#bOnline').textContent = L('online'); $('#bLang span').textContent = L('langName'); $('#bLang').setAttribute('aria-label', L('lang') + ': ' + L('langName'));
  starTag($('#best'), `${total()}/${MAXSTARS}` + (save.endless ? ' · ' + L('best', save.endless) : '')); fit();
  document.documentElement.lang = save.set.lang;
}
function drawLevels() {
  $('#levels h2').textContent = L('levels'); const list = $('#levels .list'); list.replaceChildren(); let now;
  const unlocked = i => i === 0 || save.stars[i - 1] || save.stars[i] || save.x.skip.includes(i - 1);
  const w = Math.min(innerWidth, 560), pt = i => [w * (0.5 + 0.29 * Math.sin((base + i) * 1.05)), i < 0 ? -78 : i >= size ? H + 126 : 126 + i * 80]; let base = 0, next = 0, size = 8, H = 750;
  $('#levels .bar .tot')?.remove(); const tot = el('span', 'tot'); starTag(tot, `${total()}/${MAXSTARS}`); $('#levels .bar').append(tot);
  TEXT[save.set.lang].worlds.forEach((name, k) => {
    base = next; size = art.WORLD[k]; next += size; H = 110 + size * 80; const from = base, box = el('div', 'band'), cv = document.createElement('canvas'), d = Math.min(1.5, devicePixelRatio || 1); box.style.height = H + 'px'; box.style.width = w + 'px';
    cv.width = w * d; cv.height = H * d; const c = cv.getContext('2d'); c.scale(d, d); art.mapBand(c, w, H, k, pt); cv.setAttribute('aria-hidden', 'true');
    const head = el('h3', '', name), sum = el('span'); starTag(sum, LV.slice(from, from + size).reduce((a, _, q) => a + (save.stars[from + q] || 0), 0) + `/${size * 3}`); head.append(sum); head.style.background = art.THEMES[k].top; head.style.boxShadow = `0 5px 0 ${art.THEMES[k].side}`;
    box.append(cv, head);
    if (!unlocked(base)) box.classList.add('shut');
    for (let q = 0; q < size; q++) {
      const i = base + q, b = el('button', 'lv', i + 1), s = save.stars[i] || 0, [x, y] = pt(q); b.disabled = !unlocked(i); b.style.left = x + 'px'; b.style.top = y + 'px';
      b.setAttribute('aria-label', L('level', i + 1) + (b.disabled ? ', ' + L('locked') : s ? `, ${s}/3` : ''));
      if (s) { const r = el('div'); for (let z = 0; z < 3; z++) r.append(icon(z === 1 ? 25 : 21, c => art.star(c, z < s))); b.append(r); if (s === 3) b.classList.add('full'); }
      else if (!b.disabled && save.x.skip.includes(i)) b.classList.add('skipped'); else if (!b.disabled) { b.classList.add('now'); b.append(icon(58, c => me(c))); now = b; }
      b.onclick = () => { snd.sfx('tap'); start(i); }; box.append(b);
    }
    list.append(box);
  });
  if (now) list.scrollTop += now.getBoundingClientRect().top - list.getBoundingClientRect().top - list.clientHeight / 2;
}
function drawSettings() {
  $('#settings h2').textContent = L('settings'); const box = $('#settings .set'); box.replaceChildren();
  box.append(...soundPanel(true));
  for (const k of ['vib', 'pad']) {
    const b = el('button', 'row', L(k)); b.setAttribute('role', 'switch'); b.setAttribute('aria-checked', save.set[k]);
    const s = el('span', 'sw'); s.append(el('i')); b.append(s);
    b.onclick = () => { save.set[k] = !save.set[k]; b.setAttribute('aria-checked', save.set[k]); apply(); store(); }; box.append(b);
  }
  const lang = el('button', 'row', L('lang')); lang.append(el('span', '', L('langName'))); lang.onclick = pickLang;
  const rs = el('button', 'row', L('reset')); rs.style.color = '#a51d35'; let armed = false;
  rs.onclick = () => { if (!armed) { armed = true; rs.textContent = L('sure'); return; } save.stars = []; save.endless = 0; save.tips = []; save.look = art.freshLook(); photo.reset(); save.pow = freshPow(); save.x = freshX(); if (save.p.world) career.drop().catch(() => {}); save.p = freshP(); shop.sync(); store(); rs.textContent = L('done'); armed = false; };
  if (ads.privacy) { const p = el('button', 'row', L('adPriv')); p.onclick = ads.privacyForm; box.append(p); }
  if (__LEGAL__) { const p = el('button', 'row', L('legal')); p.onclick = () => { snd.sfx('tap'); const d = el('div', 'legal'); d.innerHTML = __LEGAL__[save.set.lang === 'sq' ? 'sq' : 'en']; d.querySelectorAll('a').forEach(a => { a.target = '_blank'; a.rel = 'noopener'; }); open([d], [[L('back'), close]], close); }; box.append(p); }
  box.append(lang, rs, ...(ONLINE ? [el('p', '', L('privacy'))] : []));
}
function pickLang() {
  const g = el('div', 'langs'); g.append(...LANGS.map(k => { const b = el('button', k === save.set.lang ? 'on' : '', TEXT[k].langName); b.lang = k; b.setAttribute('aria-pressed', k === save.set.lang); b.onclick = () => { save.set.lang = k; store(); snd.sfx('tap'); labels(); drawHome(); if (screen === 'settings') drawSettings(); close(); }; return b; }));
  open([el('h2', '', L('lang')), g], [], close);
}
// Zëri: një buton për ta hequr, volumi veç për muzikën dhe efektet, melodia dhe lloji i tingujve
function soundPanel(all) {
  const S = save.set, T = TEXT[S.lang], out = [], put = () => { snd.configure(S); if (S.music) snd.startMusic(); labels(); store(); };
  const m = el('button', 'row', L('mute')); m.setAttribute('role', 'switch'); const sw = el('span', 'sw'); sw.append(el('i')); m.append(sw); m.setAttribute('aria-checked', S.mute); const mark = () => { m.setAttribute('aria-checked', S.mute); out.slice(1).forEach(x => x.classList.toggle('dim', S.mute)); };
  m.onclick = () => { S.mute = !S.mute; put(); mark(); snd.sfx('tap'); }; out.push(m);
  for (const [k, on, name] of [['vm', 'music', 'volMusic'], ['vs', 'sound', 'volFx']]) {
    const r = el('label', 'row vol', L(name)), i = el('input'), o = el('b'); i.type = 'range'; i.min = 0; i.max = 100; i.step = 5; i.value = S[on] ? Math.round(S[k] * 100) : 0; const fill = () => { o.textContent = i.value + '%'; i.style.setProperty('--v', i.value + '%'); }; fill();
    i.oninput = () => { const v = +i.value; S[on] = v > 0; if (v) S[k] = v / 100; if (S.mute) { S.mute = false; mark(); } fill(); put(); }; i.onchange = () => { if (k === 'vs') snd.sfx('cheese'); }; r.append(i, o); out.push(r);
  }
  if (all) for (const [k, name, list, test] of [['song', 'song', T.songs], ['fx', 'fxStyle', T.fxs, 'open']]) {
    const r = el('div', 'row pick'), g = el('div', 'seg3'); r.append(el('span', '', L(name)), g); list.forEach((x, i) => { const b = el('button', S[k] === i ? 'on' : '', x); b.setAttribute('aria-pressed', S[k] === i); b.onclick = () => { S[k] = i; if (k === 'song') { S.music = true; const v = out[1].querySelector('input'); if (+v.value === 0) { v.value = Math.round(S.vm * 100); v.oninput(); } } [...g.children].forEach((c, j) => { c.className = i === j ? 'on' : ''; c.setAttribute('aria-pressed', i === j); }); put(); if (test) snd.sfx(test); }; g.append(b); }); out.push(r);
  }
  mark(); return out;
}
// ---- Dyqani
const CART = 'M3 4h3l2 11h10l2-8H7M9 20h.01M17 20h.01';
async function drawShop() {
  $('#shop h2').textContent = L('shop'); const box = $('#shop .room'), today = dayKey(); $('#shop .tot').replaceChildren(icon(26, c => art.coin(c)), `${save.x.coins}`, ' ', icon(26, c => me(c)), `${save.spare}`); $('#shop .tot').setAttribute('aria-label', `${L('coinsHave', save.x.coins)}, ${L('spare', save.spare)}`); box.replaceChildren();
  const card = (cls, pics, name, tip, btn) => { const c = el('div', 'offer ' + cls), h = el('div', 'pic'); h.append(...pics); c.append(h, el('h3', '', name), el('p', '', tip), btn); box.append(c); };
  const pay = (id, cls) => { const own = shop.owns(id), b = el('button', 'btn ' + (own ? 'alt' : ''), own ? L('owned') : shop.price(id) || '…'); b.disabled = own || !shop.price(id); b.onclick = async () => { snd.sfx('tap'); b.disabled = true; const r = await shop.buy(id); if (r === 'ok') { toast(c => art.star(c, true), L('thanks'), L(id === shop.NO_ADS ? 'noAds' : 'starter')); confetti(); } if (r === 'wait') toast(c => art.star(c, false), L('shop'), L('buyWait')); if (screen === 'shop') drawShop(); }; return b; };
  const K = { ...art.freshLook().r, sp: 7 }, D = { ...art.freshLook().c, sp: 7, hat: 'none' };
  box.append(giftCard(drawShop)); extras.market(box, drawShop); if (!shop.SHOP) return;
  card('o1', [icon(104, c => art.mouse(c, 0, false, K)), icon(120, c => { c.scale(0.84, 0.84); art.cat(c, 'S', 0, 'hunt', D); })], L('starter'), L('starterTip'), pay(shop.STARTER));
  card('o2', [icon(84, c => { c.fillStyle = '#fff'; c.beginPath(); c.roundRect(-0.36, -0.26, 0.72, 0.5, 0.08); c.fill(); c.fillStyle = '#8a5be0'; c.beginPath(); c.moveTo(-0.08, -0.13); c.lineTo(0.15, 0); c.lineTo(-0.08, 0.12); c.fill(); c.strokeStyle = '#ee3d55'; c.lineWidth = 0.09; c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, 0.42, 0, 7); c.moveTo(-0.3, -0.3); c.lineTo(0.3, 0.3); c.stroke(); })], L('noAds'), L('noAdsTip'), pay(shop.NO_ADS));
  const r = el('button', 'btn alt', L('restore')); r.onclick = async () => { r.disabled = true; const ok = await shop.restore(); toast(c => art.star(c, ok), L('shop'), L(ok ? 'restored' : 'shopOff')); if (screen === 'shop') drawShop(); }; box.append(r);
}
async function watch() { const r = await ads.reward(); if (r === null) toast(c => art.star(c, false), L('shop'), L('adNone')); return r === true; }
function apply() { snd.configure(save.set); if (save.set.music) snd.startMusic(); $('#pad').classList.toggle('on', save.set.pad); fit(); }

// ---- Dialogët
let onBack = null;
function open(parts, buttons, back) {
  const c = el('div', 'card'), body = el('div', 'cb'), acts = el('div', 'ca'); body.append(...parts); c.append(body); if (buttons.length) c.append(acts);
  buttons.forEach(([t, f, cls], i) => { const b = el('button', 'btn ' + (cls || (i ? 'alt' : '')), t); if (cls === 'ad') b.insertAdjacentHTML('afterbegin', FILM); b.onclick = () => { snd.sfx('tap'); f(b); }; acts.append(b); });
  $('#dlg').replaceChildren(c); $('#dlg').classList.add('on'); onBack = back || buttons[0]?.[1] || null; (acts.querySelector('button:not(.ad)') || c.querySelector('button'))?.focus({ preventScroll: true });
}
function close() { $('#dlg').classList.remove('on'); $('#dlg').replaceChildren(); onBack = null; }
function pause() {
  if (game?.net) { if (!document.hidden) online.leaveAsk(); return; }
  if (!game || paused || game.state === 'won' || game.state === 'lost') return; paused = true;
  open([el('h2', '', L('pause')), ...soundPanel(false)], [[L('resume'), unpause], ...(mode?.kind === 'cup' ? [[L('giveUp'), () => { career.lose(); show('cups'); }]] : mode ? [[L('home'), () => show('home')]] : [[L('restart'), () => endless ? startEndless() : start(lvl)], [endless ? L('home') : L('quit'), () => show(endless ? 'home' : 'levels')]])], unpause);
}
function unpause() { ads.again(resume); }
function resume() { close(); paused = false; last = 0; }

// ---- Fillimi i nivelit
const face = (c, k) => { c.translate(0, 0.02); c.scale(0.82, 0.82); foe(c, k, 0, 'hunt'); };
const puddle = (c, f, l) => { art.ell(c, 0, 0.03, 0.44, 0.34, l); art.ell(c, 0, 0.03, 0.39, 0.29, f); c.strokeStyle = l; c.lineWidth = 0.05; c.lineCap = 'round'; for (const [x, y] of [[-0.22, -0.02], [-0.02, 0.14]]) { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 0.08, y - 0.08, x + 0.16, y); c.quadraticCurveTo(x + 0.24, y + 0.08, x + 0.3, y); c.stroke(); } };
const TIPS = { bush: c => art.bush(c, 10), key: c => art.key(c), fire: c => art.lava(c, true, false, 0.4), cheese: c => food(c), milk: c => art.milk(c), pepper: c => art.pepper(c), tunnel: c => art.tunnel(c, 'a'), C: c => face(c, 'C'), A: c => face(c, 'A'), gate: c => art.gate(c, false, false),
  water: c => puddle(c, '#4fb6e6', '#d6f3ff'), ice: c => puddle(c, '#aee4fb', '#fff'), storm: c => { c.lineCap = 'round'; for (const [y, w, f] of [[-0.25, 0.3, '#e8b566'], [-0.08, 0.38, '#d99a45'], [0.1, 0.26, '#e8b566'], [0.26, 0.15, '#c98a3a']]) { c.strokeStyle = f; c.lineWidth = 0.12; c.beginPath(); c.moveTo(-w, y); c.quadraticCurveTo(0, y + 0.14, w, y); c.stroke(); } },
  dark: c => { c.fillStyle = '#130f25'; c.beginPath(); c.arc(0, 0, 0.46, 0, 7); c.fill(); art.catEye(c, -0.14, 0, true); art.catEye(c, 0.14, 0, true); } };
function tipsFor(l) {
  const s = l.rows.join(''), t = ['cheese'];
  for (const [ch, k] of [['L', 'milk'], ['P', 'pepper'], ['a', 'tunnel'], ['C', 'C'], ['A', 'A'], ['G', 'gate'], ['w', 'water'], ['i', 'ice'], ['h', 'bush'], ['K', 'key'], ['f', 'fire']]) if (s.includes(ch)) t.push(k);
  if (l.dark) t.push('dark'); if (l.storm) t.push('storm'); return t.filter(k => !save.tips.includes(k));
}
let revived = false, waiting = false;
let mode = null; // turne ose sfida e ditës
function beginMode(l, lives, m) { ads.before(() => { endless = null; mode = m; begin(l, lives); }); }
function begin(l, lives) {
  close(); if (screen !== 'game') { screen = 'game'; document.querySelectorAll('.scr').forEach(s => s.classList.toggle('on', s.id === 'game')); }
  const box = $('#area').getBoundingClientRect(); if (box.width > box.height * 1.1) l = sideways(l); revived = false; waiting = false; $('#hint').className = '';
  game = new Game(l, (Math.random() * 1e9) | 0, lives); game.theme = art.THEMES[mode ? mode.th : endless ? (endless.round - 1) % art.THEMES.length : l.world - 1];
  mode?.init?.(game); if (mode) game.coin = mode.kind === 'room'; used = new Set(); loan = mode?.kind === 'daily' ? { k: powerOf(mode.d), n: 2 } : null; powerBar();
  $('#game').style.background = game.theme.bg; fx = []; notes = []; close1 = false; combo = 0; comboT = -9; shake = 0; paused = false; last = 0; fit(); hud();
  const q = mode?.kind === 'room' ? [] : tipsFor(l), step = () => {
    const k = q.shift(); if (!k) { resume(); iris(); return; }
    save.tips.push(k); store(); paused = true; const [h, p] = TEXT[save.set.lang].tips[k];
    open([icon(110, TIPS[k]), el('h2', '', h), el('p', '', p)], [[L('ok'), step]]);
  }; step();
}
function iris() { if (calm.matches) return; const e = $('#iris'); e.className = ''; void e.offsetWidth; e.className = 'go'; }
// Çdo ambient i ri nis me një ofertë (një herë për ambient): reklamë për 2 fuqi që ndihmojnë aty
const WPOW = ['', 'shield', 'hide', 'jump', 'magnet', 'speed', 'slow', 'shield', 'magnet', 'jump', 'hide', 'magnet', 'freeze', 'jump', 'shield'], FIRST = art.WORLD.map((_, k) => art.WORLD.slice(0, k).reduce((a, b) => a + b, 0));
function start(i) {
  const k = FIRST.indexOf(i), go = () => { mode = null; endless = null; lvl = i; begin(LV[i], 3); };
  if (k > 0 && ads.ADS && !save.stars[i] && !save.x.wg.includes(k)) { worldOffer(k, go); return; } ads.before(go);
}
function worldOffer(k, go) { // kush thotë „jo" hyn menjëherë, pa reklamë tjetër
  const p = WPOW[k], enter = () => { save.x.wg.push(k); store(); go(); };
  open([el('h2', '', TEXT[save.set.lang].worlds[k]), pic(p, 110), el('p', '', L('newWorld', pname(p))), el('p', '', TEXT[save.set.lang].powTips[POWERS.indexOf(p)])], [[L('play'), enter, 'cont'], [L('adWorld'), async b => { if (b.disabled) return; b.disabled = true; if (await watch()) { give(p, 2); if (!save.pow.eq.includes(p)) save.pow.eq = [...save.pow.eq, p].slice(-3); enter(); } else b.disabled = false; }, 'ad']], () => show('levels'));
}
// Poki: lojtari i ri hyn menjëherë në nivelin e parë; loja nis me prekjen e parë
function firstPlay() {
  save.tips.push('cheese'); lvl = 0; begin(LV[0], 3); waiting = true; const h = $('#hint'); h.className = matchMedia('(pointer:coarse)').matches ? 'on touch' : 'on';
}
function startEndless() { ads.before(() => { mode = null; endless = { round: 1, score: 0, seed: (Math.random() * 1e6) | 0 }; begin(endlessLevel(1, endless.seed), 1); }); }
// Fuqitë në lojë: te nivelet dhe „Pa fund" tuat, te Sfida e ditës ajo që jep dita
let loan = null;
const POW_ADS = 6, powAds = () => { const o = save.x.pw, d = dayKey(); if (o.d !== d) { o.d = d; o.n = 0; } return ads.ADS && o.n < POW_ADS; }; // fuqi me reklamë në ditë
async function adPower(b, k) { if (b.disabled) return false; b.disabled = true; if (!await watch()) { b.disabled = false; return false; } powAds(); save.x.pw.n++; give(k, 1); store(); snd.sfx('open'); return true; }
function askPower(k) { // loja ndalet, lojtari vendos vetë
  const g = game; paused = true; open([el('h2', '', pname(k)), pic(k, 110), el('p', '', TEXT[save.set.lang].powTips[POWERS.indexOf(k)])], [[L('resume'), resume, 'cont'], [L('adPow'), async b => { if (await adPower(b, k) && game === g) { powerBar(); resume(); } }, 'ad']], resume);
}
const usable = () => (mode ? (mode.kind === 'daily' ? [loan.k] : mode.kind === 'lab' ? save.pow.eq.filter(k => save.pow.n[k] > 0 || used.has(k) || powAds()) : []) : save.pow.eq.filter(k => save.pow.n[k] > 0 || used.has(k) || powAds())), left = k => (loan ? loan.n : save.pow.n[k] || 0); let used = new Set();
function powerBar() {
  const b = $('#pows'), L1 = usable(); b.replaceChildren(...L1.map((k, i) => { const x = el('button', 'pwb'), n = left(k); x.append(pic(k, 46), el('b', '', n || (loan || !powAds() ? n : '+1'))); x.disabled = !n && (!!loan || !powAds()); if (!n && !x.disabled) { x.classList.add('more'); x.insertAdjacentHTML('beforeend', FILM); } x.setAttribute('aria-label', `${pname(k)} (${n}), ${i + 1}`); x.onpointerdown = e => { e.stopPropagation(); }; x.onclick = () => usePower(i); return x; })); b.hidden = !L1.length;
}
function usePower(i) {
  const k = usable()[i]; if (!k || paused || waiting || !game || game.net || !['ready', 'play'].includes(game.state)) return; if (!left(k)) { if (!loan && powAds()) askPower(k); return; } if (!game.use(k)) return; if (loan) loan.n--; else { save.pow.n[k]--; used.add(k); store(); }
  const p = game.pos(game.mouse); burst(p.x, p.y, powCol(k), 22); say(p.x, p.y - 0.3, pname(k), '#fff', 0.85, 1.2); buzz(true); powerBar();
}
function hud() {
  const g = game, l = $('#hL'), c = $('#hC'); l.replaceChildren(); c.replaceChildren();
  if (mode?.kind === 'room') l.append(icon(28, art.coin), String(g.got * 2)); else if (mode?.kind === 'rush') l.append(icon(28, food), String(mode.score)); else if (endless) l.append(icon(28, food), String(endless.score)); else for (let k = 0; k < 3; k++) { const h = icon(30, x => me(x)); h.style.opacity = k < g.lives ? 1 : 0.22; l.append(h); }
  l.setAttribute('aria-label', endless ? L('score', endless.score) : `${L('lives')}: ${g.lives}`);
  if (g.limit !== undefined) $('#hN').textContent = Math.ceil(g.limit) + ' s'; else if (mode?.kind === 'lab') $('#hN').textContent = L('lab'); else if (mode) { const s = g.got * 10; $('#hN').replaceChildren(...(mode.goal ? [icon(30, x => { x.scale(0.8, 0.8); art.cat(x, 'S', 0, 'hunt', mode.foe); }), `${s}/${mode.goal}`] : [L('score', s)])); } else $('#hN').textContent = endless ? L('round', endless.round) : L('level', lvl + 1);
  if (g.doors.size && !g.unlocked) c.append(icon(22, art.key)); c.append(icon(28, g.coin ? art.coin : food), `${g.got}/${g.total}`); c.setAttribute('aria-label', `${TEXT[save.set.lang].items[save.look.r.sp]}: ${g.got}/${g.total}`);
}
const prizeTag = (k, n) => { const d = el('div', 'prize'); d.append(pic(k, 40), el('strong', '', `${pname(k)} +${n}`)); return d; };
function newFit([part, key]) {
  const T = TEXT[save.set.lang], b = el('button', 'gift'), look = { ...save.look.r, [part]: key }, name = part === 'sp' ? `${T.runners[key]} & ${T.chasers[key]}` : part === 'col' ? T.gold : `${T.parts[part]}: ${T.opt[key]}`, txt = el('div'), sub = el('small', '', L('wear'));
  if (part === 'sp') look.col = 0; txt.append(el('strong', '', L('newFit', name)), sub); b.append(icon(54, c => art.mouse(c, 0, false, look)), txt);
  b.onclick = () => { save.look.r[part] = key; if (part === 'sp') { save.look.c.sp = key; save.look.r.col = save.look.c.col = 0; } store(); snd.sfx('open'); sub.textContent = L('worn'); }; return b;
}
function confetti() {
  if (calm.matches) return; const box = el('div', 'conf'); box.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 44; i++) { const p = el('i'); p.style.cssText = `left:${Math.random() * 100}%;background:${['#ffc93c', '#ee3d55', '#46c7a8', '#5b93e6', '#fff'][i % 5]};animation-delay:${Math.random() * 0.7}s;animation-duration:${1.6 + Math.random() * 1.4}s;--r:${(Math.random() * 1000 - 500) | 0}deg;--x:${(Math.random() * 120 - 60) | 0}px`; box.append(p); }
  $('#dlg').prepend(box);
}
// ---- Përparimi: njoftimet, rangu dhe medaljet
const toasts = []; let showing = false;
function toast(pic, a, b) { toasts.push([pic, a, b]); if (!showing) nextToast(); }
function nextToast() {
  const q = toasts.shift(), t = $('#toast'); showing = !!q; if (!q) return; const d = el('div'); d.append(el('strong', '', q[1]), el('span', '', q[2])); t.replaceChildren(icon(54, q[0]), d); t.className = 'on'; snd.sfx('open'); setTimeout(() => { t.className = ''; setTimeout(nextToast, 350); }, 2600);
}
const track = tracker(save, (k, v) => { const T = TEXT[save.set.lang];
  if (k === 'rank') toast(c => art.star(c, true), L('rank', v), L('profile')); else if (k === 'mission') { extras.earn(20); toast(c => medal(c, 'streak', 3), T.mis[v[0]].replace('{n}', v[1]), `+60 ✓ · +20 ${T.coins}`); } else toast(c => medal(c, v[0], v[1]), L('newBadge'), T.ach[v[0]].replace('{n}', tierNeed(v)));
});
const tierNeed = ([k, t]) => TIERS[k][t - 1];
const xpTag = n => el('p', 'gain', `+${n} ${TEXT[save.set.lang].stat.xp}`), after = () => { photo.news(); track.played(); track.check(); store(); };
const FILM = svg('M4 5h16v14H4zM10 9v6l5-3z'), CAM = 'M4 8h3.5L9 5h6l1.5 3H20v11H4zM12 10a3.4 3.4 0 1 0 .01 0';
const photo = setupPhoto({ el, icon, L, T: () => TEXT[save.set.lang], open, save, store, snd, toast, art, me: (c, t, r) => art.mouse(c, t, r, save.look.r) });
const career = setupCareer({ earn: n => extras.earn(n), coinTag: n => extras.tag(n), prizeTag, starRow: s => { const r = el('div', 'stars'); for (let k = 0; k < 3; k++) r.append(icon(k === 1 ? 80 : 62, c => art.star(c, k < s))); return r; }, icons: (c, n, k) => { if (n) { c.scale(1, 1); art.star(c, true); } else { c.globalAlpha = 0.55; power(c, k); } }, pic, pname, give, giftCard, adBtn: (t, f) => adBtn(t, f), watch, photo, mine, cam: () => svg(CAM),  $, el, icon, L, T: () => TEXT[save.set.lang], open, close, show, save, store, snd, M: track, begin: beginMode, confetti, starTag, xpTag, after, screen: () => screen });
const extras = setupExtras({ $, el, icon, L, T: () => TEXT[save.set.lang], open, close, show, save, store, snd, M: track, film: FILM, watch, toast, give, pname, power, me: c => me(c), food: c => food(c), foe: c => face(c, 'S'), clock: c => clock(c), xpTag, after, confetti, adBtn: (t, f) => adBtn(t, f), adOffer: () => adOffer(), before: ads.before, startEndless: () => startEndless(), start: i => start(i), resume, locked: (p, k) => { const n = needOf(p, k); return n > total(); }, begin: (l, lives, m) => { endless = null; mode = m; begin(l, lives); } });
let fails = [-1, 0]; // humbje rresht te i njëjti nivel
// ---- Loja online
function beginNet(g, th) { $('#pows').hidden = true;
  endless = null; mode = null; close(); screen = 'game'; document.querySelectorAll('.scr').forEach(s => s.classList.toggle('on', s.id === 'game')); $('#game').classList.add('net');
  game = g; g.theme = art.THEMES[th]; $('#game').style.background = g.theme.bg; fx = []; notes = []; close1 = false; combo = 0; comboT = -9; shake = 0; paused = false; last = 0; fit(); iris();
}
function hudNet(S, mine) {
  const l = $('#hL'), c = $('#hC'), key = JSON.stringify([S.pl.map(p => [p.n, p.s, p.on, !!p.pic]), S.run, game.got, game.lives]); $('#hN').textContent = String(Math.ceil(S.t)); $('#hN').classList.toggle('low', S.ph === 'play' && S.t < 10);
  if (l.dataset.k === key) return; l.dataset.k = key;
  l.replaceChildren(...S.pl.map(p => { const d = el('span', 'chip' + (p === mine ? ' me' : ''), p.s); d.style.setProperty('--c', PCOL[p.n]); d.prepend(icon(p.pic ? 28 : 23, x => { if (p.pic) round(x, p.pic, PCOL[p.n]); else if (p.n === S.run) art.mouse(x, 0, false, p.k.r); else { x.scale(0.8, 0.8); art.cat(x, 'S', 0, 'walk', p.k.c); } })); if (!p.on) d.style.opacity = 0.35; return d; }));
  const hp = el('span', 'hps'); for (let k = 0; k < 3; k++) hp.append(el('i', k < game.lives ? 'hp' : 'hp no')); hp.setAttribute('aria-label', `${L('lives')}: ${game.lives}`); c.replaceChildren(icon(20, x => art.item(x, game.runLook.sp)), `${game.got}/${game.total}`, hp);
}
const online = setup({ photo, mine, toast,  $, el, icon, L, open, close, show, save, snd, buzz, native, confetti, begin: beginNet, hud: hudNet, done: (win, pts) => { if (win) save.p.wins++; track.gain(pts * 3 + (win ? 60 : 10)); after(); career.push(); }, game: () => game, end: () => { game = null; $('#hL').dataset.k = ''; },
  emote: (n, f) => { if (!game?.net) return; const e = n === game.runN ? game.mouse : game.cats.find(c => c.n === n); if (e) { const p = game.pos(e); say(p.x, p.y - 0.4, f, '#fff', 1.3, 1.8); } } });
const adBtn = (t, f) => (ads.ADS ? [[t, f, 'ad']] : []), go = ads.ADS ? 'cont' : '';
const EXTRA = 15; // sekondat shtesë pas reklamës
const lifeBtns = () => (revived ? [] : [...(save.spare > 0 ? [[L('useSpare', save.spare), () => { save.spare--; store(); backToLife(); }, 'spare']] : [])]);
// Pas çdo humbjeje: një reklamë me zgjedhje, +1 jetë ose sekonda shtesë pa u kapur
function adOffer() {
  if (!ads.ADS || revived) return [];
  const box = el('div', 'again'), row = el('div', 'tiles'), g = game; box.append(el('strong', '', L('ofTitle')), row);
  for (const [t, tip, draw, go2] of [[L('ofLife'), L('ofLifeTip'), c => me(c), backToLife], [L('ofSec', EXTRA), L('ofSecTip'), clock, () => { revived = false; g.extra(EXTRA); hud(); resume(); }]]) {
    const b = el('button', 'tile ad'); b.append(icon(54, draw), el('strong', '', t), el('small', '', tip)); b.insertAdjacentHTML('beforeend', FILM); b.onclick = async () => { snd.sfx('tap'); if (await watch() && game === g) go2(); }; row.append(b);
  }
  return [box];
}
const clock = c => { art.ell(c, 0, 0.02, 0.4, 0.4, '#20193f'); art.ell(c, 0, 0.02, 0.33, 0.33, '#fff'); c.strokeStyle = '#ee3d55'; c.lineWidth = 0.08; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -0.18); c.lineTo(0, 0.02); c.lineTo(0.15, 0.1); c.stroke(); c.fillStyle = '#20193f'; c.fillRect(-0.07, -0.48, 0.14, 0.1); };
function backToLife() { revived = false; game.revive(); hud(); resume(); }
function finish() {
  const g = game; if (!g) return;
  if (ads.ADS && g.state === 'lost' && !revived && (endless || mode?.kind === 'cup')) { open([el('h2', '', L('lost')), icon(96, c => face(c, 'S')), ...adOffer()], [[L('done2'), () => { revived = true; close(); finish(); }, 'cont'], ...lifeBtns()], () => { revived = true; close(); finish(); }); return; }
  const own = ['rush', 'room', 'lab'].includes(mode?.kind); if (own) { extras.finish(g, mode); return; }
  if (g.state === 'won' && g.lives >= 3 && !endless) track.count('clean');
  if (mode) { career.finish(g, mode); return; }
  if (endless) {
    if (g.state === 'won') { endless.round++; const k = revived; begin(endlessLevel(endless.round, endless.seed), 1); revived = k; return; }
    const rec = endless.score > save.endless; if (rec) save.endless = endless.score; const xp = track.gain(endless.score * 2), cn = extras.earn(endless.score / 2); after(); career.push();
    open([el('h2', '', rec ? L('record') : L('lost')), icon(96, food), el('p', '', `${L('score', endless.score)} · ${L('round', endless.round)}`), xpTag(xp), ...(cn ? [extras.tag(cn)] : [])], [[L('again'), startEndless, go], ...extras.more(cn, 2), [L('home'), () => show('home')]], () => show('home')); return;
  }
  if (g.state === 'won') {
    fails = [-1, 0]; const cn = extras.earn(first0() ? 10 + g.stars() * 5 : 2 + g.stars()); save.x.skip = save.x.skip.filter(k => k !== lvl); const room = first0() && lvl % 5 === 4 && extras.roomLeft() > 0;
    const s = g.stars(), last = lvl === LV.length - 1, had = total(), first = !save.stars[lvl]; const prize = s === 3 && (save.stars[lvl] || 0) < 3 ? POWERS[(lvl * 3) % 7] : null; if (prize) give(prize, 1); save.stars[lvl] = Math.max(save.stars[lvl] || 0, s); store();
    track.count('levels'); const now = total(), xp = track.gain((first ? 50 : 10) + (now - had) * 25); after(); career.push(); const fresh = [...art.PAIR_NEED.map((v, k) => ['sp', k, v]), ...Object.keys(art.OPTIONS).flatMap(p => art.OPTIONS[p].map(([k, v]) => [p, k, v]))].filter(o => o[2] > had && o[2] <= now);
    const st = el('div', 'stars'), ul = el('ul', 'goals'); for (let k = 0; k < 3; k++) { const x = icon(k === 1 ? 92 : 70, c => art.star(c, k < s)); if (k < s) { x.style.animation = `starin .45s ${0.25 + k * 0.28}s cubic-bezier(.2,1.8,.4,1) backwards`; setTimeout(() => snd.sfx('star', k), 260 + k * 280); } st.append(x); }
    for (const [ok, t] of [[true, L('s1')], [g.lives >= 3, L('s2')], [g.time <= g.level.par, L('s3', g.level.par)]]) { const li = el('li', ok ? '' : 'no'); li.append(icon(20, c => art.star(c, ok)), t); ul.append(li); }
    open([el('h2', '', last ? L('finished') : L('won')), st, ul, el('p', '', L('time', g.time.toFixed(1))), gains(xp, cn), ...(prize ? [prizeTag(prize, 1)] : []), ...fresh.slice(0, 2).map(newFit)], [...(last ? [] : [[L('next'), () => start(lvl + 1), go]]), ...(room ? [[L('adRoom'), async b => { if (b.done) return; b.done = true; if (!ads.ADS || await watch()) extras.enterRoom(last ? -1 : lvl + 1); else b.done = false; }, ads.ADS ? 'ad' : 'treasure']] : []), ...extras.more(cn, 3), ...(room ? [] : [[L('again'), () => start(lvl)]]), [L('quit'), () => show('levels')]], () => show('levels')); confetti();
  } else { fails = [lvl, fails[0] === lvl ? fails[1] + 1 : 1]; after(); const skip = fails[1] >= 3 && !save.stars[lvl] && lvl < LV.length - 1 ? adBtn(L('adSkip'), async b => { if (b.done) return; b.done = true; if (await watch()) { if (!save.x.skip.includes(lvl)) save.x.skip.push(lvl); store(); start(lvl + 1); } else b.done = false; }) : []; open([el('h2', '', L('lost')), icon(ads.ADS ? 96 : 130, c => face(c, 'S')), el('p', '', `${TEXT[save.set.lang].items[save.look.r.sp]}: ${g.got}/${g.total}`), ...adOffer()], [[L('again'), () => start(lvl), go], ...lifeBtns(), ...skip, [L('quit'), () => show('levels')]], () => show('levels')); }
}

const first0 = () => !save.stars[lvl], gains = (xp, cn) => { const d = el('div', 'gains'); d.append(xpTag(xp), extras.tag(cn)); return d; };
// ---- Vizatimi
const cv = $('#cv'), cx = cv.getContext('2d'), hc = $('#home canvas'), hx = hc.getContext('2d'); let V = {}, floor = null, back = null, shade = document.createElement('canvas');
function fit() {
  const d = Math.min(2.5, devicePixelRatio || 1);
  hc.width = innerWidth * d; hc.height = innerHeight * d;
  const top = $('#home .in').getBoundingClientRect().top; wide = matchMedia('(min-aspect-ratio:23/20) and (max-height:760px),(min-aspect-ratio:1/1) and (min-width:600px) and (max-height:760px)').matches; if (wide) homeBase = innerHeight * 0.86; else if (top) homeBase = Math.min(innerHeight * 0.655, top - 22); if (top) $('#perks').style.setProperty('--pb', innerHeight - top + 14 + 'px');
  if (!game) return;
  const r = $('#area').getBoundingClientRect(); if (!r.width) return;
  cv.width = r.width * d; cv.height = r.height * d;
  const u = Math.floor(Math.min((cv.width - 12 * d) / (game.w - 1), (cv.height - 24 * d) / (game.h - 1)));
  V = { d, u, x: Math.round((cv.width - u * game.w) / 2), y: Math.round((cv.height - u * game.h) / 2 + 4 * d) };
  floor = document.createElement('canvas'); floor.width = u * game.w; floor.height = u * game.h; const c = floor.getContext('2d'); c.scale(u, u); art.board(c, game, game.theme);
  back = document.createElement('canvas'); back.width = cv.width; back.height = cv.height; art.backdrop(back.getContext('2d'), cv.width, cv.height, u);
  shade.width = cv.width; shade.height = cv.height;
}
const at = (x, y, f, s = 1, rot = 0) => { cx.save(); cx.translate(x + 0.5, y + 0.5); cx.rotate(rot); cx.scale(s, s); f(cx); cx.restore(); };
let trailT = 0, trailN = 0;
function drawFx(dt) {
  fx = fx.filter(p => (p.l -= dt) > 0);
  for (const p of fx) { p.x += p.vx * dt; p.y += p.vy * dt; const z = p.r * Math.min(1, p.l * 3); cx.globalAlpha = Math.min(1, p.l * 3); if (p.k) { puff(cx, p.k, p.x + 0.5, p.y + 0.5, z, p.i); continue; } cx.fillStyle = p.c; cx.beginPath(); cx.arc(p.x + 0.5, p.y + 0.5, z, 0, 7); cx.fill(); }
  cx.globalAlpha = 1;
}
const ANG = [0, Math.PI / 2, Math.PI, -Math.PI / 2];
function turn(e, dt) { const a = ANG[e.face], c = e.rot ?? a; let d = (a - c + Math.PI * 3) % (Math.PI * 2) - Math.PI; e.rot = c + d * Math.min(1, dt * 18); return e.rot; }
function draw(t, dt) {
  const g = game, { u, x, y } = V; if (!u) return;
  cx.setTransform(1, 0, 0, 1, 0, 0); cx.fillStyle = g.theme.bg; cx.fillRect(0, 0, cv.width, cv.height); if (back) cx.drawImage(back, 0, 0);
  shake = Math.max(0, shake - dt * 2.5); const q = calm.matches ? 0 : shake * u * 0.12, ox = x + Math.sin(t * 70) * q, oy = y + Math.cos(t * 83) * q;
  cx.drawImage(floor, ox, oy); cx.setTransform(u, 0, 0, u, ox, oy);
  for (const [k, p] of Object.entries(g.tunnels)) for (const i of p) at(i % g.w, (i / g.w) | 0, c => art.tunnel(c, k));
  const TK = art.THEMES.indexOf(g.theme); for (const i of g.fire) at(i % g.w, (i / g.w) | 0, c => art.lava(c, g.fireOn, g.fireWarn, t));
  for (const i of g.doors) { const H = g.wall[i - g.w] && g.wall[i + g.w]; at(i % g.w, (i / g.w) | 0, c => art.door(c, g.unlocked), 1, H ? Math.PI / 2 : 0); }
  at(g.exit.x, g.exit.y, c => art.exit(c, g.exitOpen, t), 0.92);
  for (const i of g.gates) { const gx = i % g.w, gy = (i / g.w) | 0; at(gx, gy, c => art.gate(c, g.gatesOpen, g.gateWarn, t), 1, g.wall[i - 1] ? 0 : Math.PI / 2); }
  for (const [i, k] of g.items) at(i % g.w, (i / g.w) | 0, { K: art.key, o: g.net ? c => art.item(c, g.runLook.sp) : g.coin ? c => art.coin(c, t + i * 0.3) : food, L: art.milk, P: art.pepper }[k], 0.92 + 0.06 * Math.sin(t * 3 + i));
  const m = g.pos(g.mouse), run = g.mouse.dir >= 0 && g.state === 'play';
  if (g.boost > 0 && run) fx.push({ x: m.x, y: m.y, vx: 0, vy: 0, l: 0.3, c: '#ff7a3c', r: 0.16 });
  const sh = (p, r) => { cx.fillStyle = '#0000003a'; cx.beginPath(); cx.ellipse(p.x + 0.55, p.y + 0.62, r, r * 0.8, 0, 0, 7); cx.fill(); }; sh(m, 0.26); g.cats.forEach(c => { const p = g.pos(c); sh(p, 0.36); if (g.slow > 0) { cx.strokeStyle = '#3fd0bd'; cx.lineWidth = 0.07; cx.setLineDash([0.18, 0.14]); cx.lineDashOffset = -t * 0.4; cx.beginPath(); cx.arc(p.x + 0.5, p.y + 0.5, 0.55, 0, 7); cx.stroke(); cx.setLineDash([]); } });
  if (g.state === 'play' && !paused && !calm.matches) {
    const R = g.runLook || save.look.r, puffs = (p, a) => { if (a && Math.random() < a[1]) fx.push({ x: p.x + (Math.random() - 0.5) * 0.5, y: p.y + (Math.random() - 0.5) * 0.5, vx: 0, vy: -0.5, l: 0.45, c: a[0][(Math.random() * a[0].length) | 0], r: 0.07 }); };
    if (run) { puffs(m, art.AURA_R[R.sp]); if (R.trail !== 'none' && t - trailT > 0.05) { trailT = t; fx.push({ x: m.x + (Math.random() - 0.5) * 0.22, y: m.y + (Math.random() - 0.5) * 0.22, vx: 0, vy: 0, l: 0.6, k: R.trail, i: trailN++, r: 0.13 }); } }
    if (g.freeze <= 0) for (const c of g.cats) puffs(g.pos(c), art.AURA_C[g.net ? c.look?.sp ?? 0 : save.look.c.sp]);
  }
  if (!g.level.dark) drawFx(dt);
  const cats = () => g.cats.forEach(c => { const p = g.pos(c), mood = g.freeze > 0 ? 'drink' : c.alert > 0 ? 'hunt' : 'walk'; at(p.x, p.y, k => g.net ? art.cat(k, 'S', t + c.t, mood, c.look) : foe(k, c.type, t + c.t, mood), 1.12, turn(c, dt)); });
  if (g.freeze > 0) cats();
  at(m.x, m.y, c => { if (g.state === 'won') c.globalAlpha = 0.35; if (g.hidden > 0) c.globalAlpha = 0.45 + 0.15 * Math.sin(t * 10); g.net ? art.mouse(c, t, run, g.runLook) : me(c, t, run); }, 1.2, turn(g.mouse, dt));
  for (const i of g.bush) { const bx = i % g.w, by = (i / g.w) | 0; cx.globalAlpha = Math.hypot(bx - m.x, by - m.y) < 0.8 ? 0.55 : 1; at(bx, by, c => art.bush(c, TK, t + i), 1.02); } cx.globalAlpha = 1;
  if (g.rush > 0) { const n = String(Math.ceil(g.rush)), low = g.rush < 5; cx.font = `800 ${low ? 0.95 : 0.8}px Baloo, sans-serif`; cx.textAlign = 'center'; cx.lineJoin = 'round'; cx.lineWidth = 0.2; cx.strokeStyle = '#20193f'; cx.fillStyle = low ? '#ff5a6e' : '#ffc93c'; const x = m.x + 0.5, y = m.y < 1 ? m.y + 1.7 : m.y - 0.12; cx.strokeText(n, x, y); cx.fillText(n, x, y); }
  if (g.shield) { cx.fillStyle = '#7fd6ff33'; cx.strokeStyle = '#bfeaff'; cx.lineWidth = 0.06; cx.beginPath(); cx.arc(m.x + 0.5, m.y + 0.5, 0.58 + 0.03 * Math.sin(t * 5), 0, 7); cx.fill(); cx.stroke(); }
  if (g.magnet > 0) for (let i = 0; i < 3; i++) { const z = (t * 0.9 + i / 3) % 1; cx.strokeStyle = `rgba(238,61,85,${0.75 * z})`; cx.lineWidth = 0.07; cx.beginPath(); cx.arc(m.x + 0.5, m.y + 0.5, 0.4 + 2.2 * (1 - z), 0, 7); cx.stroke(); }
  if (g.freeze <= 0) cats();
  g.cats.forEach(c => { if (c.alert > 0 && g.freeze <= 0) { const p = g.pos(c); cx.fillStyle = '#e02b3c'; cx.beginPath(); cx.roundRect(p.x + 0.44, p.y - 0.42, 0.12, 0.26, 0.05); cx.roundRect(p.x + 0.44, p.y - 0.12, 0.12, 0.11, 0.05); cx.fill(); } });
  if (g.net) for (const e of [g.mouse, ...g.cats]) { // kush është kush
    const n = e === g.mouse ? g.runN : e.n; if (!n) continue; const p = g.pos(e), y = Math.max(0.62, p.y - 0.2) + (n === g.myN ? Math.sin(t * 6) * 0.06 : 0), z = n === g.myN ? 0.26 : 0.16; cx.fillStyle = PCOL[n]; cx.strokeStyle = '#20193f'; cx.lineWidth = 0.08; cx.lineJoin = 'round'; cx.beginPath(); cx.moveTo(p.x + 0.5 - z, y - z); cx.lineTo(p.x + 0.5 + z, y - z); cx.lineTo(p.x + 0.5, y + z * 0.5); cx.closePath(); cx.stroke(); cx.fill();
  }
  const dust = g.level.storm ? Math.max(0, Math.min(1, Math.min((g.clock % 9) - 5, 9 - (g.clock % 9)) * 1.6)) : 0; // 5 s qartë, pastaj 4 s rërë
  if (g.level.dark || dust > 0) {
    const s = shade.getContext('2d'); s.setTransform(1, 0, 0, 1, 0, 0); s.globalCompositeOperation = 'source-over'; s.clearRect(0, 0, shade.width, shade.height); s.fillStyle = g.level.dark ? 'rgba(12,8,28,.94)' : `rgba(196,138,70,${0.95 * dust})`; s.fillRect(0, 0, shade.width, shade.height);
    s.globalCompositeOperation = 'destination-out'; s.setTransform(u, 0, 0, u, ox, oy);
    const hole = (a, b, r) => { const w = s.createRadialGradient(a, b, r * 0.45, a, b, r); w.addColorStop(0, '#000'); w.addColorStop(1, '#0000'); s.fillStyle = w; s.fillRect(a - r, b - r, 2 * r, 2 * r); };
    hole(m.x + 0.5, m.y + 0.5, 3.6); if (g.exitOpen) hole(g.exit.x + 0.5, g.exit.y + 0.5, 1.8);
    cx.setTransform(1, 0, 0, 1, 0, 0); cx.drawImage(shade, 0, 0); cx.setTransform(u, 0, 0, u, ox, oy);
    if (!g.level.dark && !calm.matches) { cx.lineCap = 'round'; for (let i = 0; i < 16; i++) { const y = (i * 3.7 + 1) % g.h, x = (i * 5.3 + t * (7 + i % 4)) % (g.w + 6) - 4; cx.strokeStyle = `rgba(255,226,168,${0.5 * dust})`; cx.lineWidth = 0.06; cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x + 2.4, y - 0.12); cx.stroke(); } }
    if (g.freeze <= 0) g.cats.forEach(c => { const p = g.pos(c); at(p.x, p.y, k => { art.catEye(k, -0.11, -0.24, c.alert > 0); art.catEye(k, 0.11, -0.24, c.alert > 0); }, 1.02, c.rot); });
  }
  if (g.level.dark) drawFx(dt); cx.globalAlpha = 1;
  notes = notes.filter(n => (n.l -= dt) > 0); cx.textAlign = 'center'; cx.lineJoin = 'round';
  for (const n of notes) { const a = 1 - n.l / n.d, z = n.s * Math.min(1, a * 9) * (1 + 0.25 * Math.max(0, 0.2 - a)); cx.save(); cx.globalAlpha = Math.min(1, n.l * 3); cx.translate(Math.max(2, Math.min(g.w - 2, n.x + 0.5)), Math.max(1.4, n.y - a * 1.1)); cx.scale(z / 40, z / 40); cx.font = '800 40px Baloo'; cx.lineWidth = 9; cx.strokeStyle = '#20193f'; cx.strokeText(n.t, 0, 0); cx.fillStyle = n.c; cx.fillText(n.t, 0, 0); cx.restore(); }
  // Rreziku: skajet skuqen kur macja është afër
  const dz = g.net && !g.iRun || g.freeze > 0 || g.hidden > 0 || g.state !== 'play' ? 9 : Math.min(9, ...g.cats.map(c => { const p = g.pos(c); return Math.hypot(p.x - m.x, p.y - m.y); }));
  $('#dng').style.opacity = dz < 3.2 ? ((3.2 - dz) / 2.4 * (0.75 + 0.25 * Math.sin(t * 9))).toFixed(2) : 0;
  if (dz < 1.35) close1 = true; else if (dz > 2.6 && close1) { close1 = false; if (g.state === 'play') { say(m.x, m.y, L('near'), '#8ff0d5', 0.8); snd.sfx('near'); } }
  if (g.limit !== undefined) { const h = $('#hN'), s = Math.ceil(g.limit) + ' s'; if (h.textContent !== s) { h.textContent = s; h.classList.toggle('low', g.limit < 8); } } else if (!g.net) $('#hN').classList.remove('low');
  const pw = $('.pw'), T5 = [[g.rush, '#ffc93c', EXTRA], [g.boost, '#ff7a3c', 6], [g.freeze, '#fff', 5], [g.hidden, '#a58bff', 6], [g.magnet, '#ff5a6e', 8], [g.slow, '#3fd0bd', 8]].filter(a => a[0] > 0).sort((a, b) => b[0] - a[0])[0], v = T5 ? T5[0] : 0; pw.style.display = v > 0 ? 'block' : 'none'; if (v > 0) { pw.firstChild.style.width = Math.min(100, v / T5[2] * 100) + '%'; pw.firstChild.style.background = T5[1]; }
  const ready = g.state === 'ready' && !paused && !waiting; if ($('#say').classList.contains('on') !== ready) { $('#say').textContent = ready ? L('ready') : ''; $('#say').classList.toggle('on', ready); }
}
let notes = [], close1 = false, combo = 0, comboT = -9;
const say = (x, y, t, c, s = 0.8, d = 1) => notes.push({ x, y, t, c, s, d, l: d });
const burst = (x, y, col, n = 10) => { for (let i = 0; i < n; i++) { const a = Math.random() * 7, v = 1 + Math.random() * 2.5; fx.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 0.35 + Math.random() * 0.3, c: col, r: 0.09 }); } };
let last = 0, homeBase = innerHeight * 0.655, wide = false;
function frame(ms) {
  const t = ms / 1000, dt = Math.min(0.05, last ? t - last : 0); last = t;
  if (screen === 'home') { const d = hc.width / innerWidth; hx.setTransform(d, 0, 0, d, 0, 0); art.scene(hx, innerWidth, innerHeight, calm.matches ? 1 : t, homeBase, wide ? 0.27 : 0.5); }
  if (screen === 'fits') drawStage(t, dt);
  ads.gameplay(screen === 'game' && !!game && !paused && !waiting && (game.state === 'ready' || game.state === 'play'));
  if (screen === 'game' && game) {
    if (!paused && !waiting) {
      const before = game.pos(game.mouse); game.update(dt);
      for (const e of game.events.splice(0)) {
        if (e === 'caught') { close1 = false; combo = 0; comboT = -9; }
        const p = game.pos(game.mouse);
        if (e === 'cheese') { if (endless) endless.score++; if (mode?.kind === 'rush') mode.score++; burst(p.x, p.y, art.ITEM_COLOR[(game.runLook || save.look.r).sp]); if (game.coin) { snd.sfx(e, game.got % 10); buzz(); hud(); continue; } if (game.net) { snd.sfx(e, 0); if (game.iRun) track.count('items'); continue; } track.count('items'); buzz(); hud(); combo = game.time - comboT < 2.6 && game.time >= comboT ? combo + 1 : 0; comboT = game.time; if (combo) { track.count('combo', combo + 1, true); say(p.x, p.y, 'x' + (combo + 1), '#ffd84d', 0.7 + Math.min(combo, 5) * 0.1); if (combo % 2 === 0) say(p.x, p.y - 1, TEXT[save.set.lang].cheers[Math.min(2, combo / 2 - 1)], '#fff', 0.85, 1.2); } }
        snd.sfx(game.coin && e === 'lost' ? 'won' : e, combo); if (e === 'milk' && (!game.net || game.iRun)) track.count('milk'); if (e === 'milk' || e === 'pepper') { burst(p.x, p.y, e === 'milk' ? '#fff' : '#ff7a3c', 16); buzz(); }
        if (e === 'saved') { burst(p.x, p.y, '#7fd6ff', 24); say(p.x, p.y, L('near'), '#bfeaff', 1, 1.2); shake = 0.6; buzz(true); }
        if (e === 'key') { for (const i of game.doors) burst(i % game.w, (i / game.w) | 0, '#ffe98a', 12); say(p.x, p.y - 0.3, TEXT[save.set.lang].tips.key[0], '#ffd84d', 0.85, 1.2); buzz(true); hud(); }
        if (e === 'open') burst(game.exit.x, game.exit.y, '#ffe98a', 20);
        if (e === 'caught') { shake = 1; burst(before.x, before.y, '#e8587a', 18); say(before.x, before.y, game.limit !== undefined ? '-5 s' : TEXT[save.set.lang].hits[game.net ? 0 : game.caughtBy < 0 ? 1 : save.look.c.sp], '#ff8a7a', 1.1, 1.3); buzz(true); if (!game.net) hud(); }
        if (!game.net) if (e === 'won' || e === 'lost') { const g = game; setTimeout(() => { if (game === g) finish(); }, 750); }
      }
    }
    draw(t, dt);
  }
  requestAnimationFrame(frame);
}

// ---- Komandat
const steer = d => { if (ads.busy) return; if (waiting) { waiting = false; $('#hint').className = ''; } if (game?.net) online.dir(d); else if (game && !paused) game.steer(d); };
let anchor = null; const area = $('#area');
area.addEventListener('pointerdown', e => { anchor = [e.clientX, e.clientY]; });
addEventListener('pointermove', e => {
  if (!anchor) return; const dx = e.clientX - anchor[0], dy = e.clientY - anchor[1];
  if (Math.hypot(dx, dy) < 18) return;
  steer(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0)); anchor = [e.clientX, e.clientY];
});
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { anchor = null; });
const KEYS = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3, w: 0, d: 1, s: 2, a: 3 };
addEventListener('keydown', e => {
  if (ads.busy) { e.preventDefault(); return; } snd.unlock(); if (e.target.tagName === 'INPUT') return; if (e.key.startsWith('Arrow') || (e.key === ' ' && e.target.tagName !== 'BUTTON')) e.preventDefault(); if (e.key === 'Escape' || e.key === 'p') { goBack(); return; }
  if (/^[1-3]$/.test(e.key) && screen === 'game' && !paused) { usePower(+e.key - 1); return; }
  if (KEYS[e.key] !== undefined && screen === 'game' && !paused) { steer(KEYS[e.key]); e.preventDefault(); }
});
addEventListener('wheel', e => { if (!e.target.closest?.('.list,.card')) e.preventDefault(); }, { passive: false });
function goBack() { if (onBack) onBack(); else if (screen === 'game') pause(); else if (screen === 'online') online.back(); else if (screen !== 'home') show('home'); else if (native) App.minimizeApp(); }
addEventListener('pointerdown', () => { snd.unlock(); if (save.set.music) snd.startMusic(); }, true);
addEventListener('pointerup', () => { snd.unlock(); if (save.set.music) snd.startMusic(); }, true);
document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); snd.suspend(); } else snd.unlock(); });
if (native) { App.addListener('backButton', goBack); App.addListener('appStateChange', s => { if (!s.isActive) { pause(); snd.suspend(); } else snd.unlock(); }); }
addEventListener('resize', fit); addEventListener('contextmenu', e => e.preventDefault());
new ResizeObserver(fit).observe(area);

function heading() { // emri i lojës në gjuhën e zgjedhur; fjalët e gjata zvogëlohen që të zënë vend
  const [a, b] = TITLE[save.set.lang], h = $('#home h1'), l2 = el('span', 'l2'); l2.append(el('b', '', b)); h.replaceChildren(el('span', '', a), l2); h.style.setProperty('--k', Math.min(1, 6.9 / Math.max(a.length, b.length)).toFixed(3)); document.title = L('title');
}
function labels() { heading(); const m = $('#bMute'); m.innerHTML = svg('M4 9v6h4l5 4V5L8 9H4' + (save.set.mute ? 'M17 9l5 6M22 9l-5 6' : 'M16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11')); m.setAttribute('aria-label', L('mute')); m.setAttribute('aria-pressed', save.set.mute); document.querySelectorAll('.back').forEach(b => b.setAttribute('aria-label', L('back'))); $('#bPause').setAttribute('aria-label', L('pause')); }
document.querySelectorAll('.back').forEach(b => { b.innerHTML = svg(ICON.back); b.onclick = () => goBack(); });
$('#bPause').innerHTML = svg(ICON.pause); $('#bPause').onclick = pause;
[null, 0, null, 3, 2, 1].forEach(d => { const b = d === null ? el('span') : el('button'); if (d !== null) { b.innerHTML = svg(ARROW[d]); b.setAttribute('aria-label', ['↑', '→', '↓', '←'][d]); b.addEventListener('pointerdown', () => steer(d)); } $('#pad').append(b); });
$('#bPlay').onclick = () => start(nextLevel()); $('#bLevels').onclick = () => show('levels'); $('#bEndless').onclick = () => extras.modes(); $('#bChest').onclick = () => { snd.sfx('tap'); extras.chests(); }; $('#bCoins').onclick = () => show('shop'); $('#dice').onclick = shuffle; $('#bFits').onclick = () => show('fits'); $('#bSet').onclick = () => show('settings'); $('#bCups').onclick = () => show('cups'); $('#bDaily').onclick = () => career.daily(); $('#bProf').onclick = () => { career.open(0); show('prof'); }; $('#bOnline').onclick = () => show('online'); $('#bLang').onclick = pickLang; $('#bShop').onclick = () => show('shop'); $('#bShop').innerHTML = svg(CART); $('#bMute').onclick = () => { save.set.mute = !save.set.mute; apply(); labels(); store(); };
$('#bSet').innerHTML = svg('M4 7h9M19 7h1M4 17h1M11 17h9M16 4.5a2.5 2.5 0 1 0 .01 0M8 14.5a2.5 2.5 0 1 0 .01 0'); $('#bLang').innerHTML = svg('M12 3a9 9 0 1 0 .01 0M3 12h18M12 3c-5 5-5 13 0 18M12 3c5 5 5 13 0 18') + '<span></span>';
ads.rules({ free: () => shop.owns(shop.NO_ADS), levels: () => save.stars.filter(Boolean).length }); shop.setup(save, () => store());
load().then(photo.load).then(ads.init).then(() => { shop.sync(); ads.loaded(); apply(); labels(); show('home'); fit(); requestAnimationFrame(frame); if (ads.POKI && !save.stars.length && !save.p.games) firstPlay(); SplashScreen.hide().catch(() => {}); });
if (__DEV__) window.__t = { save, extras, modeOf: () => mode, startEndless, POWERS, usePower, begin: beginMode, photo, online, shop, snd, draw: () => drawFits(), track, career, get mode() { return mode; }, start, show, get game() { return game; }, steer, LV };
