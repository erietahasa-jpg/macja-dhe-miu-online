// Fotoja e lojtarit: zgjedhja, prerja, fytyra te personazhi dhe shfaqja te lojërat me miq.
// Fotoja ruhet vetëm në pajisje. Del prej saj vetëm nëse lojtari ndez „Shfaqe te miqtë", dhe vetëm në dhomat me kod.
import { POKI } from './ads.js';
import { SERVER } from './config.js';
import { SIDE, cleanPic } from './pic.js';
export const PHOTO = !POKI, NEED = 10; // sa nivele duhen për fytyrën te personazhi
export const freshPhoto = () => ({ d: '', r: false, c: false, share: false, ok: false, told: false });

export function decode(d) { // tekst → figurë e gatshme për vizatim
  return new Promise(res => { if (!cleanPic(d)) { res(null); return; } const i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = c.height = SIDE; c.getContext('2d').drawImage(i, 0, 0, SIDE, SIDE); res(c); }; i.onerror = () => res(null); i.src = d; });
}
export const round = (c, img, ring = '#fff') => { c.fillStyle = ring; c.beginPath(); c.arc(0, 0, 0.49, 0, 7); c.fill(); c.save(); c.beginPath(); c.arc(0, 0, 0.44, 0, 7); c.clip(); c.drawImage(img, -0.44, -0.44, 0.88, 0.88); c.restore(); };

export function setup(X) {
  const { el, icon, L, T, open, save, store, snd, toast, art } = X, F = () => save.photo; let img = null, back = null;
  const done = () => save.stars.filter(Boolean).length, free = () => done() >= NEED;
  async function load() { save.photo = { ...freshPhoto(), ...save.photo }; img = PHOTO ? await decode(F().d) : null; if (!img) F().d = ''; }
  const face = w => (img && free() && F()[w] ? img : null);
  const file = el('input'); file.type = 'file'; file.accept = 'image/*'; file.hidden = true; document.body.append(file);
  file.onchange = async () => {
    const f = file.files[0]; file.value = ''; if (!f) return;
    try { const b = await createImageBitmap(f), k = Math.min(1, 900 / Math.min(b.width, b.height)), c = document.createElement('canvas'); c.width = Math.round(b.width * k); c.height = Math.round(b.height * k); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(b, 0, 0, c.width, c.height); b.close?.(); crop(c); }
    catch { toast(c => art.star(c, false), L('photo'), L('phBad')); }
  };
  // Prerja: tërhiq për ta lëvizur, shiriti për ta afruar
  function crop(src) {
    const cv = el('canvas', 'crop'), P = 520; cv.width = cv.height = P; const c = cv.getContext('2d'); let z = 1, x = 0, y = 0;
    const paint = (c, P) => { const m = Math.min(src.width, src.height), k = P / m * z, w = src.width * k, h = src.height * k, lx = (w / P - 1) / 2, ly = (h / P - 1) / 2; x = Math.max(-lx, Math.min(lx, x)); y = Math.max(-ly, Math.min(ly, y)); c.drawImage(src, P / 2 - w / 2 + x * P, P / 2 - h / 2 + y * P, w, h); };
    const draw = () => { c.clearRect(0, 0, P, P); paint(c, P); c.fillStyle = '#120c29a8'; c.beginPath(); c.rect(0, 0, P, P); c.moveTo(P * 0.98, P / 2); c.arc(P / 2, P / 2, P * 0.48, Math.PI * 2, 0, true); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 8; c.beginPath(); c.arc(P / 2, P / 2, P * 0.48, 0, 7); c.stroke(); };
    let p = null; cv.onpointerdown = e => { p = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); }; cv.onpointerup = cv.onpointercancel = () => { p = null; };
    cv.onpointermove = e => { if (!p) return; const w = cv.getBoundingClientRect().width; x += (e.clientX - p[0]) / w; y += (e.clientY - p[1]) / w; p = [e.clientX, e.clientY]; draw(); };
    const r = el('label', 'row vol', L('phZoom')), i = el('input'); i.type = 'range'; i.min = 100; i.max = 400; i.value = 100; i.oninput = () => { const k = i.value / 100 / z; z = i.value / 100; x *= k; y *= k; i.style.setProperty('--v', (i.value - 100) / 3 + '%'); draw(); }; i.style.setProperty('--v', '0%'); r.append(i);
    draw(); open([el('h2', '', L('photo')), cv, el('p', '', L('phMove')), r], [[L('phSave'), async () => {
      const o = document.createElement('canvas'); o.width = o.height = SIDE; paint(o.getContext('2d'), SIDE); let d = null; for (const q of [0.85, 0.7, 0.5, 0.3]) { d = cleanPic(o.toDataURL('image/jpeg', q)); if (d) break; } // kanavaca nuk mban vendndodhje apo të dhëna të tjera të fotos
      const n = d && await decode(d); if (!n) { toast(c => art.star(c, false), L('photo'), L('phBad')); main(); return; } const first = !F().d; img = n; F().d = d; if (first && free()) F().r = true; store(); snd.sfx('open'); main();
    }], [L('phRotate'), () => { const q = document.createElement('canvas'); q.width = src.height; q.height = src.width; const g = q.getContext('2d'); g.translate(q.width, 0); g.rotate(Math.PI / 2); g.drawImage(src, 0, 0); crop(q); }], [L('cancel'), main]], main);
  }
  const sw = (k, name, lock) => { const b = el('button', 'row', name); b.setAttribute('role', 'switch'); b.setAttribute('aria-checked', F()[k] && !lock); if (lock) { b.disabled = true; b.append(el('small', '', `🔒 ${done()}/${NEED}`)); } else { const s = el('span', 'sw'); s.append(el('i')); b.append(s); } b.onclick = () => { F()[k] = !F()[k]; b.setAttribute('aria-checked', F()[k]); store(); snd.sfx('tap'); }; return b; };
  function main() {
    const has = !!img, b = [icon(116, c => (has ? round(c, img, '#ffc93c') : X.me(c, 0, false))), el('h2', '', L('photo'))];
    if (has) { b.push(sw('r', L('phRun'), !free()), sw('c', L('phChase'), !free())); if (!free()) b.push(el('p', '', L('phNeed', NEED))); if (SERVER) b.push(sw('share', L('phShare')), el('p', '', L('phShareTip'))); else b.push(el('p', '', L('phLocal'))); } else b.push(el('p', '', L('phLocal')));
    const acts = [[L(has ? 'phChange' : 'phPick'), () => file.click(), has ? 'alt' : 'cont']]; if (has) acts.unshift([L('done2'), leave, 'cont']); if (has) acts.push([L('phRemove'), () => { img = null; Object.assign(F(), { d: '', r: false, c: false, share: false }); store(); main(); }]); else acts.push([L('back'), leave]); open(b, acts, leave);
  }
  const leave = () => back();
  function agree(next, b) { back = b; if (F().ok) { next(); return; } const u = el('ul', 'terms'); T().phTerms.forEach(t => u.append(el('li', '', t))); open([el('h2', '', L('phRules')), u], [[L('phAgree'), () => { F().ok = true; store(); next(); }], [L('back'), leave]], leave); }
  const start = b => agree(main, b);
  function news() { if (PHOTO && free() && !F().told) { F().told = true; toast(c => (img ? round(c, img, '#ffc93c') : X.me(c, 0, false)), L('photo'), L('phOpen')); } }
  return { load, start, agree, face, news, get img() { return img; }, reset() { img = null; save.photo = freshPhoto(); }, out: () => (img && F().ok && F().share ? { t: 'pic', d: F().d, r: !!face('r'), c: !!face('c') } : null) };
}
