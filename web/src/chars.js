// Personazhet, çiftet dhe aksesorët. Të gjitha kanë kokën dhe sytë në të njëjtin vend,
// kështu çdo kapelë ose syze i rri çdo personazhi.
import { ell, tri, catEye, flower, cheese } from './art.js';
const T = Math.PI * 2, INK = '#1b2030';

export const RUNNERS = ['mouse', 'water', 'rabbit', 'fish', 'sun', 'bee', 'snow', 'knight'];
export const CHASERS = ['cat', 'fire', 'fox', 'shark', 'moon', 'bear', 'storm', 'dragon'];
export const PAIR_NEED = [0, 0, 0, 0, 10, 20, 30, Infinity]; // yjet për çdo çift
export const COLORS = [null, '#e8404f', '#f58a2c', '#58b84c', '#1fa99a', '#3f7be0', '#8a55d9', '#f07fb4', '#3d4152', '#eef0f5', '#f7b51e'];
export const OPTIONS = { // emri i pjesës → [çelësi, yjet]
  col: COLORS.map((c, i) => [i, i === 10 ? 105 : 0]),
  hat: [['none', 0], ['party', 0], ['bow', 0], ['straw', 18], ['plis', 32], ['bandana', 50], ['wizard', 62], ['crown', 75], ['horns', Infinity], ['chef', { c: 200 }], ['pirate', { c: 300 }], ['phones', { c: 400 }], ['halo', { c: 600 }]] /* Infinity = vetëm te dyqani, {c} = me monedha */,
  face: [['none', 0], ['glasses', 0], ['shades', 5], ['moustache', 12], ['patch', 25]],
  neck: [['none', 0], ['bowtie', 0], ['scarf', 8], ['chain', 40]],
  trail: [['none', 0], ['spark', 0], ['bubble', 6], ['heart', 15], ['flame', 28], ['rainbow', 60], ['leaf', { c: 150 }], ['coins', { c: 500 }]],
};
export const freshLook = () => ({ r: { sp: 0, col: 0, hat: 'none', face: 'none', neck: 'none', trail: 'none' }, c: { sp: 0, col: 0, hat: 'none', face: 'none', neck: 'none' } });

const mix = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.substr(i, 2), 16) * (1 - k) + parseInt(b.substr(i, 2), 16) * k).toString(16).padStart(2, '0')).join('');
const line = (c, pts, w, f) => { c.strokeStyle = f; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); };
const drop = (c, r, cy, tx, ty, f) => { c.fillStyle = f; c.beginPath(); c.moveTo(tx, ty); c.bezierCurveTo(tx * 0.3 - r * 0.35, ty * 0.6, -r, cy + r * 0.9, -r, cy); c.arc(0, cy, r, Math.PI, 0); c.bezierCurveTo(r, cy + r * 0.9, tx * 0.3 + r * 0.35, ty * 0.6, tx, ty); c.fill(); };
const smile = (c, y, r, f = INK) => { c.strokeStyle = f; c.lineWidth = 0.02; c.lineCap = 'round'; c.beginPath(); c.arc(0, y, r, 0.25, Math.PI - 0.25); c.stroke(); };
const dots = c => { for (const x of [-0.07, 0.07]) { ell(c, x, -0.235, 0.038, 0.044, INK); ell(c, x + 0.012, -0.25, 0.014, 0.014, '#fff'); } };
const blush = (c, f = '#ff7f9a88') => { for (const x of [-0.135, 0.135]) ell(c, x, -0.165, 0.035, 0.024, f); };

// ---------- Ata që ikin: [e errët, bazë, e çelët, theks]
const RC = [['#46536f', '#8496b8', '#aebcd6', '#ff9fb2'], ['#1c5fb8', '#3f9df2', '#a5dcff', '#ffffff'], ['#a58d7c', '#f3e6da', '#ffffff', '#ffabc0'], ['#b8460f', '#ff8a2b', '#ffc078', '#ffffff'], ['#d97a06', '#ffc62e', '#ffe98a', '#ff9d2e'], ['#8a5a05', '#ffc72e', '#ffe58a', '#3a2a1c'], ['#3d86c4', '#9fdcff', '#eefaff', '#ffffff'], ['#5b6579', '#b9c4d6', '#eef3fa', '#d9263f']];
const RD = [
  (c, [d, m, l, p], t, run, s) => { // miu
    const k = run ? 0.05 : 0.02; c.lineCap = 'round'; c.strokeStyle = p; c.lineWidth = 0.06; c.beginPath(); c.moveTo(0, 0.24); c.bezierCurveTo(0.18 * s, 0.36, -0.2 * s, 0.42, 0.12 * s, 0.56); c.stroke();
    for (const [x, y, q] of [[-0.19, -0.04, 1], [0.19, -0.04, -1], [-0.19, 0.2, -1], [0.19, 0.2, 1]]) ell(c, x, y + s * k * q, 0.06, 0.075, p);
    ell(c, 0, 0.07, 0.225, 0.28, d); ell(c, 0, 0.06, 0.195, 0.25, m); ell(c, -0.04, 0.02, 0.11, 0.16, l + '88');
    for (const x of [-0.18, 0.18]) { ell(c, x, -0.12, 0.135, 0.135, d); ell(c, x, -0.12, 0.112, 0.112, m); ell(c, x, -0.115, 0.08, 0.08, p); }
    ell(c, 0, -0.17, 0.17, 0.195, d); ell(c, 0, -0.17, 0.148, 0.175, l); dots(c);
    for (const q of [-1, 1]) for (const y of [-0.37, -0.31]) line(c, [[q * 0.05, -0.33], [q * 0.22, y]], 0.012, '#ffffffaa');
    ell(c, 0, -0.355, 0.04, 0.034, '#f0486e');
  },
  (c, [d, m, l], t, run, s) => { // uji
    drop(c, 0.31, -0.1, 0.09 * s, 0.56, d); drop(c, 0.275, -0.1, 0.08 * s, 0.48, m); drop(c, 0.17, -0.06, 0.05 * s, 0.34, l + '77');
    ell(c, -0.17, -0.2, 0.045, 0.09, '#ffffffcc', 0.5); ell(c, 0.17, 0.02, 0.03, 0.03, '#ffffff99'); ell(c, 0.24 + 0.03 * s, 0.33, 0.04, 0.05, m); ell(c, -0.22, 0.42 - 0.04 * s, 0.028, 0.035, m); dots(c); blush(c); smile(c, -0.18, 0.045);
  },
  (c, [d, m, l, p], t, run, s) => { // lepuri
    const k = run ? 0.07 : 0.02; for (const [x, y, q] of [[-0.17, -0.02, 1], [0.17, -0.02, -1], [-0.2, 0.24, -1], [0.2, 0.24, 1]]) ell(c, x, y + s * k * q, 0.07, y > 0 ? 0.13 : 0.08, y > 0 ? d : m);
    ell(c, 0, 0.1, 0.225, 0.27, d); ell(c, 0, 0.09, 0.2, 0.245, m); ell(c, 0, 0.36, 0.09, 0.08, d); ell(c, 0, 0.355, 0.075, 0.066, l);
    ell(c, 0, -0.19, 0.18, 0.18, d); ell(c, 0, -0.19, 0.158, 0.158, l);
    for (const q of [-1, 1]) { const a = q * -0.28 + 0.05 * s; ell(c, q * 0.12, 0.02, 0.072, 0.21, d, a); ell(c, q * 0.12, 0.02, 0.053, 0.19, m, a); ell(c, q * 0.12, 0.03, 0.028, 0.145, p, a); }
    dots(c); blush(c); ell(c, 0, -0.325, 0.03, 0.023, '#f0486e');
  },
  (c, [d, m, l, p], t, run, s) => { // peshku
    c.save(); c.translate(0, 0.24); c.rotate(s * 0.35); tri(c, [[0, -0.06], [-0.2, 0.3], [0, 0.2], [0.2, 0.3]], d); tri(c, [[0, 0], [-0.14, 0.25], [0, 0.16], [0.14, 0.25]], m); c.restore();
    for (const q of [-1, 1]) tri(c, [[q * 0.14, -0.08], [q * 0.36, 0.06 + s * 0.04 * q], [q * 0.15, 0.12]], d);
    ell(c, 0, -0.04, 0.23, 0.35, d); ell(c, 0, -0.04, 0.2, 0.32, m); c.save(); c.beginPath(); c.ellipse(0, -0.04, 0.2, 0.32, 0, 0, T); c.clip(); c.fillStyle = p; c.fillRect(-0.3, -0.1, 0.6, 0.09); c.fillRect(-0.3, 0.11, 0.6, 0.07); c.restore(); ell(c, -0.07, -0.28, 0.05, 0.03, l); dots(c); blush(c); ell(c, 0, -0.345, 0.03, 0.02, d);
  },
  (c, [d, m, l, p], t, run) => { // dielli
    c.save(); c.translate(0, -0.12); c.rotate(t * (run ? 2.2 : 0.7)); for (let i = 0; i < 10; i++) { c.rotate(T / 10); const r = i % 2 ? 0.45 : 0.38; tri(c, [[-0.075, -0.25], [0.075, -0.25], [0, -r]], i % 2 ? p : d); } c.restore();
    ell(c, 0, -0.12, 0.28, 0.28, d); ell(c, 0, -0.12, 0.25, 0.25, m); ell(c, -0.05, -0.17, 0.16, 0.15, l + 'aa'); dots(c); blush(c, '#ff6a3caa'); smile(c, -0.17, 0.06);
  },
  (c, [d, m, l, p], t) => { // bleta
    const f = Math.sin(t * 45) * 0.25; for (const q of [-1, 1]) { ell(c, q * 0.27, 0, 0.21, 0.11, '#8fc3e8', q * (0.35 + f)); ell(c, q * 0.27, 0, 0.19, 0.09, '#eefaffdd', q * (0.35 + f)); }
    tri(c, [[-0.05, 0.3], [0.05, 0.3], [0, 0.45]], p); ell(c, 0, 0.08, 0.215, 0.28, d); ell(c, 0, 0.08, 0.19, 0.255, m); c.save(); c.beginPath(); c.ellipse(0, 0.08, 0.19, 0.255, 0, 0, T); c.clip(); c.fillStyle = p; for (const y of [0.04, 0.17, 0.29]) c.fillRect(-0.3, y, 0.6, 0.065); c.restore();
    for (const q of [-1, 1]) { line(c, [[q * 0.06, -0.33], [q * 0.13, -0.47]], 0.025, p); ell(c, q * 0.13, -0.47, 0.03, 0.03, p); }
    ell(c, 0, -0.19, 0.175, 0.17, d); ell(c, 0, -0.19, 0.153, 0.148, l); dots(c); blush(c); smile(c, -0.18, 0.04);
  },
  (c, [d, m, l], t, run) => { // bora
    c.save(); c.translate(0, -0.12); c.rotate(t * (run ? 1.6 : 0.4)); for (let i = 0; i < 6; i++) { c.rotate(T / 6); for (const [w, f] of [[0.1, d], [0.055, l]]) { line(c, [[0, -0.18], [0, -0.44]], w, f); line(c, [[-0.09, -0.42], [0, -0.33], [0.09, -0.42]], w, f); } } c.restore();
    ell(c, 0, -0.14, 0.225, 0.22, d); ell(c, 0, -0.14, 0.2, 0.195, m); ell(c, -0.04, -0.18, 0.13, 0.12, l + 'cc'); dots(c); blush(c); smile(c, -0.18, 0.045);
  },
  (c, [d, m, l, p], t, run, s) => { // kalorësi
    const k = run ? 0.05 : 0.02; for (const [x, y, q] of [[-0.18, -0.02, 1], [0.18, -0.02, -1], [-0.12, 0.3, -1], [0.12, 0.3, 1]]) ell(c, x, y + s * k * q, 0.07, 0.085, d);
    c.fillStyle = '#8f1528'; c.beginPath(); c.moveTo(-0.17, 0); c.lineTo(0.17, 0); c.lineTo(0.25 + 0.03 * s, 0.46); c.quadraticCurveTo(0, 0.38, -0.25 + 0.03 * s, 0.46); c.fill(); ell(c, 0, 0.09, 0.2, 0.23, d); ell(c, 0, 0.08, 0.175, 0.205, m); tri(c, [[-0.05, 0], [0.05, 0], [0, 0.2]], '#ffc93c');
    ell(c, 0.24, 0.07, 0.1, 0.13, '#7a5310'); ell(c, 0.24, 0.07, 0.08, 0.108, '#2f6fd0'); ell(c, 0.24, 0.07, 0.034, 0.045, '#ffc93c'); line(c, [[-0.25, 0.14], [-0.29, -0.34]], 0.055, d); line(c, [[-0.25, 0.1], [-0.29, -0.33]], 0.03, l); line(c, [[-0.32, 0.02], [-0.19, 0.01]], 0.045, '#c98a1a');
    c.fillStyle = p; c.beginPath(); c.moveTo(0, -0.24); c.bezierCurveTo(0.12, -0.02, 0.1 * s, 0.1, 0.1 * s, 0.25); c.bezierCurveTo(-0.14, 0.12, -0.12, -0.05, 0, -0.24); c.fill();
    ell(c, 0, -0.19, 0.195, 0.19, d); ell(c, 0, -0.19, 0.17, 0.165, m); ell(c, -0.05, -0.12, 0.07, 0.05, l); ell(c, 0, -0.245, 0.13, 0.085, '#f6cfa8'); line(c, [[-0.14, -0.18], [0.14, -0.18]], 0.03, d); dots(c);
  },
];

// ---------- Ndjekësit: ngjyrat për tri llojet S, C, A
const CC = [{ S: ['#f09a3e', '#c96f1c'], C: ['#59606f', '#353b48'], A: ['#f4efe6', '#b9ada0'] }, { S: ['#ff8a1f', '#e0401a'], C: ['#ee3322', '#8f1212'], A: ['#5ab8ff', '#2456d6'] }, { S: ['#ef7d32', '#b04d14'], C: ['#9a3a26', '#5c1d14'], A: ['#eef3fa', '#9db0c6'] }, { S: ['#7f9bb8', '#4d6783'], C: ['#48566e', '#28324a'], A: ['#d8e6f0', '#8ea9bd'] }, { S: ['#f3e7b0', '#c3ab62'], C: ['#b8434a', '#6d1d2b'], A: ['#cfd9f7', '#8490c4'] }, { S: ['#a86f42', '#6b4022'], C: ['#4d3a33', '#2b1e1a'], A: ['#f1ece2', '#b5a998'] }, { S: ['#9aa6c0', '#626e8c'], C: ['#555d7a', '#2f3550'], A: ['#d9def0', '#9099bd'] }, { S: ['#5fb63f', '#2f7a2a'], C: ['#c43a35', '#6d1620'], A: ['#7f6fe0', '#44309c'] }];
const paws = (c, a, s, k) => { for (const [x, y, q] of [[-0.24, -0.08, 1], [0.24, -0.08, -1], [-0.24, 0.26, -1], [0.24, 0.26, 1]]) ell(c, x, y + s * 0.05 * q * k, 0.09, 0.11, a); };
const CD = [
  (c, a, b, t, s, k) => { // macja
    c.lineCap = 'round'; c.strokeStyle = b; c.lineWidth = 0.12; c.beginPath(); c.moveTo(0, 0.3); c.bezierCurveTo(0.22 * s, 0.42, -0.25 * s, 0.5, 0.16 * s, 0.62); c.stroke(); paws(c, a, s, k);
    ell(c, 0, 0.1, 0.29, 0.34, b); ell(c, 0, 0.09, 0.265, 0.315, a); c.strokeStyle = b; c.lineWidth = 0.05; for (const y of [0.08, 0.2, 0.32]) { c.beginPath(); c.moveTo(-0.12, y); c.quadraticCurveTo(0, y - 0.05, 0.12, y); c.stroke(); }
    for (const q of [-1, 1]) { tri(c, [[q * 0.1, -0.36], [q * 0.27, -0.55], [q * 0.29, -0.2]], b); tri(c, [[q * 0.15, -0.36], [q * 0.245, -0.47], [q * 0.25, -0.27]], '#f2a0ae'); }
    ell(c, 0, -0.2, 0.285, 0.235, b); ell(c, 0, -0.205, 0.265, 0.215, a); tri(c, [[-0.032, -0.355], [0.032, -0.355], [0, -0.32]], '#e8587a'); for (const q of [-1, 1]) for (const y of [-0.36, -0.3]) line(c, [[q * 0.12, -0.32], [q * 0.36, y]], 0.014, '#5b4a3f');
  },
  (c, a, b, t, s) => { // zjarri
    const f = Math.sin(t * 13), g = Math.sin(t * 17 + 1); for (const q of [-1, 1]) { tri(c, [[q * 0.18, 0.12], [q * 0.4, 0.2 + 0.09 * f * q], [q * 0.3, -0.14]], b); tri(c, [[q * 0.1, 0.26], [q * (0.28 + 0.03 * g), 0.5 + 0.07 * g * q], [q * 0.26, 0.02]], b); }
    drop(c, 0.35, -0.13, 0.1 * f, 0.68 + 0.05 * g, b); drop(c, 0.305, -0.13, 0.08 * f, 0.54 + 0.05 * f, a); drop(c, 0.23, -0.13, 0.06 * g, 0.36 + 0.05 * g, mix(a, '#ffe45c', 0.7)); drop(c, 0.12, 0, 0, 0.22, '#fff6c9'); c.fillStyle = INK; c.beginPath(); c.arc(0, -0.1, 0.075, 0, Math.PI); c.fill(); tri(c, [[-0.05, -0.1], [-0.02, -0.1], [-0.035, -0.06]], '#fff'); tri(c, [[0.05, -0.1], [0.02, -0.1], [0.035, -0.06]], '#fff');
  },
  (c, a, b, t, s, k) => { // dhelpra
    c.save(); c.translate(0, 0.32); c.rotate(s * 0.3); ell(c, 0, 0.18, 0.15, 0.25, b); ell(c, 0, 0.17, 0.125, 0.22, a); ell(c, 0, 0.33, 0.085, 0.09, '#fff'); c.restore(); paws(c, b, s, k);
    ell(c, 0, 0.1, 0.25, 0.32, b); ell(c, 0, 0.09, 0.225, 0.295, a); for (const q of [-1, 1]) { tri(c, [[q * 0.06, -0.34], [q * 0.28, -0.62], [q * 0.31, -0.18]], b); tri(c, [[q * 0.14, -0.35], [q * 0.255, -0.52], [q * 0.265, -0.25]], '#2c2027'); }
    tri(c, [[-0.32, -0.2], [0, -0.53], [0.32, -0.2], [0, 0.05]], b); ell(c, 0, -0.18, 0.27, 0.21, b); ell(c, 0, -0.18, 0.245, 0.19, a); tri(c, [[-0.13, -0.33], [0, -0.51], [0.13, -0.33]], '#fff'); for (const q of [-1, 1]) ell(c, q * 0.17, -0.12, 0.085, 0.06, '#ffffffdd', q * -0.5); ell(c, 0, -0.49, 0.045, 0.036, INK);
  },
  (c, a, b, t, s) => { // peshkaqeni
    c.save(); c.translate(0, 0.36); c.rotate(s * 0.35); tri(c, [[0, -0.1], [-0.24, 0.3], [0, 0.17], [0.24, 0.3]], b); c.restore(); for (const q of [-1, 1]) tri(c, [[q * 0.2, -0.06], [q * 0.5, 0.2 + 0.03 * s * q], [q * 0.18, 0.18]], b);
    ell(c, 0, 0, 0.29, 0.48, b); ell(c, 0, -0.01, 0.262, 0.455, a); ell(c, 0, -0.4, 0.15, 0.06, '#fff'); for (let i = -2; i <= 2; i++) tri(c, [[i * 0.05 - 0.024, -0.4], [i * 0.05 + 0.024, -0.4], [i * 0.05, -0.35]], b); tri(c, [[-0.05, 0.02], [0.05, 0.02], [0, 0.3]], b); for (const q of [-1, 1]) for (const y of [-0.08, -0.02, 0.04]) line(c, [[q * 0.17, y], [q * 0.23, y + 0.02]], 0.02, b);
  },
  (c, a, b, t, s) => { // hëna
    for (let i = 0; i < 3; i++) { const q = t * 1.6 + i * 2.1, x = Math.cos(q) * 0.45, y = -0.08 + Math.sin(q) * 0.45; tri(c, [[x, y - 0.06], [x + 0.045, y], [x, y + 0.06], [x - 0.045, y]], '#ffe98a'); }
    ell(c, 0, -0.1, 0.37, 0.37, b); ell(c, 0, -0.1, 0.34, 0.34, a); c.save(); c.beginPath(); c.arc(0, -0.1, 0.34, 0, T); c.clip(); c.beginPath(); c.rect(-1, -1, 2, 2); c.arc(-0.12, -0.16, 0.36, 0, T, true); c.fillStyle = b + '99'; c.fill(); c.restore(); for (const [x, y, r] of [[-0.2, -0.03, 0.055], [0.14, 0.09, 0.07], [-0.05, 0.14, 0.04], [0.02, -0.38, 0.035]]) ell(c, x, y, r, r * 0.9, b + '88'); smile(c, -0.14, 0.07);
  },
  (c, a, b, t, s, k) => { // ariu
    ell(c, 0, 0.45, 0.07, 0.07, b); paws(c, b, s, k); ell(c, 0, 0.11, 0.34, 0.36, b); ell(c, 0, 0.1, 0.31, 0.33, a); for (const q of [-1, 1]) { ell(c, q * 0.24, -0.38, 0.115, 0.115, b); ell(c, q * 0.24, -0.375, 0.065, 0.065, '#f0b58c'); }
    ell(c, 0, -0.2, 0.31, 0.265, b); ell(c, 0, -0.205, 0.285, 0.24, a); ell(c, 0, -0.37, 0.12, 0.085, '#fff1d8'); ell(c, 0, -0.41, 0.05, 0.036, INK);
  },
  (c, a, b, t, s) => { // stuhia
    const on = Math.sin(t * 11) > -0.3; for (const [x, z] of [[-0.14, 0.85], [0.12, 1]]) { c.save(); c.translate(x, 0.16); c.scale(z, z); tri(c, [[-0.03, 0], [0.1, 0], [0.04, 0.17], [0.12, 0.17], [-0.06, 0.46], [-0.01, 0.24], [-0.09, 0.24]], on ? '#ffd52e' : '#fff6b8'); c.restore(); }
    const P = [[-0.24, 0.02, 0.18], [0.24, 0.02, 0.18], [0, 0.07, 0.2], [-0.17, -0.2, 0.21], [0.17, -0.2, 0.21], [0, -0.3, 0.2]]; for (const [x, y, r] of P) ell(c, x, y, r + 0.03, r + 0.03, b); for (const [x, y, r] of P) ell(c, x, y, r, r, a); ell(c, -0.1, -0.36, 0.11, 0.06, '#ffffff55'); c.strokeStyle = INK; c.lineWidth = 0.025; c.beginPath(); c.arc(0, -0.02, 0.07, Math.PI + 0.35, T - 0.35); c.stroke();
  },
  (c, a, b, t, s, k) => { // dragoi
    const f = Math.sin(t * 7) * 0.12 * k; for (const q of [-1, 1]) { c.save(); c.translate(q * 0.18, 0.02); c.rotate(q * f); c.fillStyle = b; c.beginPath(); c.moveTo(0, -0.08); c.lineTo(q * 0.42, -0.2); c.quadraticCurveTo(q * 0.36, 0, q * 0.45, 0.13); c.quadraticCurveTo(q * 0.3, 0.1, q * 0.27, 0.27); c.quadraticCurveTo(q * 0.12, 0.14, 0, 0.2); c.fill(); line(c, [[0, 0], [q * 0.36, -0.13]], 0.025, a); line(c, [[0, 0.04], [q * 0.36, 0.09]], 0.025, a); c.restore(); }
    c.strokeStyle = b; c.lineCap = 'round'; c.lineWidth = 0.13; c.beginPath(); c.moveTo(0, 0.3); c.quadraticCurveTo(0.2 * s, 0.45, 0.14 * s, 0.56); c.stroke(); tri(c, [[0.14 * s - 0.1, 0.54], [0.14 * s + 0.1, 0.54], [0.14 * s, 0.7]], '#ffb21e'); paws(c, a, s, k);
    ell(c, 0, 0.1, 0.25, 0.33, b); ell(c, 0, 0.09, 0.225, 0.305, a); for (const y of [0.02, 0.15, 0.28]) tri(c, [[-0.055, y + 0.05], [0.055, y + 0.05], [0, y + 0.13]], '#ffb21e');
    for (const q of [-1, 1]) { c.strokeStyle = '#fff0c9'; c.lineWidth = 0.075; c.beginPath(); c.moveTo(q * 0.19, -0.08); c.quadraticCurveTo(q * 0.36, -0.06, q * 0.33, 0.12); c.stroke(); }
    ell(c, 0, -0.2, 0.275, 0.23, b); ell(c, 0, -0.39, 0.155, 0.125, b); ell(c, 0, -0.205, 0.25, 0.205, a); ell(c, 0, -0.385, 0.13, 0.1, a); for (const q of [-1, 1]) { ell(c, q * 0.055, -0.44, 0.022, 0.018, INK); tri(c, [[q * 0.12, -0.42], [q * 0.16, -0.36], [q * 0.13, -0.5]], '#fff'); }
  },
];

// ---------- Aksesorët (në përmasat e kokës së miut)
// Shpirtrat (uji, zjarri, dielli...) kanë gojën poshtë syve: kapela u rri sipër. Kafshët e kanë hundën përpara: kapela rri pas syve.
function wear(c, L, s, big, up) {
  c.save(); if (big) { c.translate(0, -0.2); c.scale(1.55, 1.55); c.translate(0, 0.17); }
  if (L.neck === 'scarf') { line(c, [[0.06, 0.05], [0.17, 0.16 + s * 0.02], [0.17 + s * 0.03, 0.3]], 0.08, '#d9263f'); ell(c, 0, 0.03, 0.18, 0.065, '#a3142b'); ell(c, 0, 0.018, 0.17, 0.05, '#ee3d55'); }
  if (L.neck === 'bowtie') { for (const [k, f] of [[1.15, '#4a1390'], [1, '#8a45e0']]) for (const q of [-1, 1]) tri(c, [[0, 0.05], [q * 0.14 * k, 0.05 - 0.07 * k], [q * 0.14 * k, 0.05 + 0.07 * k]], f); ell(c, 0, 0.05, 0.035, 0.035, '#ffc93c'); }
  if (L.neck === 'chain') { c.strokeStyle = '#a86c06'; c.lineWidth = 0.05; c.beginPath(); c.arc(0, -0.05, 0.15, 0.3, Math.PI - 0.3); c.stroke(); c.strokeStyle = '#ffd54a'; c.lineWidth = 0.03; c.setLineDash([0.03, 0.035]); c.stroke(); c.setLineDash([]); ell(c, 0, 0.13, 0.055, 0.055, '#a86c06'); ell(c, 0, 0.125, 0.042, 0.042, '#ffd54a'); }
  c.restore(); c.save(); if (big) { c.translate(0, -0.24); c.scale(1.57, 1.57); c.translate(0, 0.235); }
  if (L.face === 'glasses') { line(c, [[-0.03, -0.235], [0.03, -0.235]], 0.02, '#d9263f'); for (const x of [-0.075, 0.075]) { ell(c, x, -0.235, 0.06, 0.06, '#ffffff44'); c.strokeStyle = '#d9263f'; c.lineWidth = 0.022; c.beginPath(); c.arc(x, -0.235, 0.06, 0, T); c.stroke(); } }
  if (L.face === 'shades') { line(c, [[-0.15, -0.255], [0.15, -0.255]], 0.025, '#11131c'); for (const x of [-0.077, 0.077]) { c.fillStyle = '#11131c'; c.beginPath(); c.roundRect(x - 0.065, -0.275, 0.13, 0.09, 0.035); c.fill(); line(c, [[x - 0.03, -0.255], [x - 0.005, -0.215]], 0.018, '#7fd6ff'); } }
  if (L.face === 'moustache' && !up) { c.translate(0, -0.465); c.scale(1, -1); }
  if (L.face === 'moustache') for (const q of [-1, 1]) { c.fillStyle = '#3a2416'; c.beginPath(); c.moveTo(0, -0.17); c.bezierCurveTo(q * 0.05, -0.215, q * 0.12, -0.17, q * 0.19, -0.215); c.bezierCurveTo(q * 0.17, -0.12, q * 0.06, -0.1, 0, -0.14); c.fill(); }
  if (L.face === 'patch') { line(c, [[-0.16, -0.15], [0.14, -0.33]], 0.02, '#11131c'); ell(c, 0.07, -0.235, 0.06, 0.062, '#11131c'); ell(c, 0.07, -0.235, 0.018, 0.018, '#fff'); }
  c.restore(); c.save(); if (big) { c.translate(0, -0.2); c.scale(1.55, 1.55); c.translate(0, 0.17); }
  const h = L.hat;
  if (up) { c.translate(0, big ? -0.4 : -0.47); c.scale(0.92, -0.92); c.translate(0, 0.06); } else { c.translate(0, 0.055); c.scale(0.82, 0.82); }
  if (h === 'party') { tri(c, [[-0.11, -0.12], [0.11, -0.12], [0, 0.17]], '#a3142b'); tri(c, [[-0.09, -0.12], [0.09, -0.12], [0, 0.13]], '#ff5a78'); for (const [x, y] of [[-0.03, -0.08], [0.035, -0.04], [-0.01, 0.02]]) ell(c, x, y, 0.017, 0.017, '#ffe14d'); ell(c, 0, -0.12, 0.11, 0.03, '#ffe14d'); ell(c, 0, 0.15, 0.045, 0.045, '#fff'); }
  if (h === 'bow') { for (const [k, f] of [[1.15, '#a81e5c'], [1, '#ff6fa8']]) for (const q of [-1, 1]) { c.fillStyle = f; c.beginPath(); c.ellipse(q * 0.085, -0.09, 0.08 * k, 0.058 * k, q * -0.35, 0, T); c.fill(); } ell(c, 0, -0.09, 0.036, 0.036, '#ffd1e3'); }
  if (h === 'straw') { ell(c, 0, -0.09, 0.27, 0.2, '#b97c1a'); ell(c, 0, -0.1, 0.255, 0.185, '#f4cf6b'); ell(c, 0, -0.1, 0.145, 0.12, '#d9263f'); ell(c, 0, -0.115, 0.13, 0.1, '#ffe08a'); }
  if (h === 'plis') { ell(c, 0, -0.08, 0.165, 0.145, '#b8b3a6'); ell(c, 0, -0.095, 0.152, 0.13, '#fffdf5'); c.strokeStyle = '#ddd7c8'; c.lineWidth = 0.014; c.beginPath(); c.arc(0, -0.095, 0.1, 0.3, 2.8); c.stroke(); }
  if (h === 'bandana') { tri(c, [[-0.02, 0.02], [0.13, 0.16 + s * 0.02], [0.15, 0.03]], '#1a2a57'); ell(c, 0, -0.1, 0.17, 0.12, '#1a2a57'); ell(c, 0, -0.11, 0.155, 0.105, '#2f56b5'); for (const [x, y] of [[-0.09, -0.12], [0, -0.16], [0.09, -0.12], [-0.04, -0.07], [0.05, -0.07]]) ell(c, x, y, 0.016, 0.016, '#fff'); }
  if (h === 'wizard') { ell(c, 0, -0.1, 0.24, 0.13, '#2a1766'); ell(c, 0, -0.11, 0.22, 0.11, '#4a2fa8'); tri(c, [[-0.13, -0.1], [0.13, -0.1], [0.06 + s * 0.015, 0.24]], '#3a2390'); for (const [x, y] of [[-0.04, -0.05], [0.05, 0], [0.04, 0.1]]) ell(c, x, y, 0.017, 0.017, '#ffe14d'); }
  if (h === 'horns') { for (const q of [-1, 1]) for (const [w, f] of [[0.085, '#a08a62'], [0.055, '#fff3d6']]) { c.strokeStyle = f; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(q * 0.12, -0.08); c.quadraticCurveTo(q * 0.29, -0.09, q * 0.27, 0.12); c.stroke(); } ell(c, 0, -0.09, 0.165, 0.12, '#5a3417'); ell(c, 0, -0.1, 0.145, 0.1, '#a8672f'); line(c, [[-0.13, -0.1], [0.13, -0.1]], 0.035, '#ffc93c'); }
  if (h === 'chef') { ell(c, 0, -0.07, 0.15, 0.1, '#c9cfdb'); for (const [x, y] of [[-0.09, -0.12], [0.09, -0.12], [0, -0.16], [0, -0.08]]) ell(c, x, y, 0.095, 0.08, '#fff'); c.strokeStyle = '#d5dae6'; c.lineWidth = 0.014; c.beginPath(); c.arc(0, -0.1, 0.06, 0.4, 2.7); c.stroke(); }
  if (h === 'pirate') { c.fillStyle = '#0f1220'; c.beginPath(); c.moveTo(-0.27, -0.1); c.quadraticCurveTo(-0.13, -0.3, 0, -0.27); c.quadraticCurveTo(0.13, -0.3, 0.27, -0.1); c.quadraticCurveTo(0, -0.02, -0.27, -0.1); c.fill(); c.fillStyle = '#2b3150'; c.beginPath(); c.moveTo(-0.22, -0.115); c.quadraticCurveTo(-0.1, -0.265, 0, -0.24); c.quadraticCurveTo(0.1, -0.265, 0.22, -0.115); c.quadraticCurveTo(0, -0.05, -0.22, -0.115); c.fill(); ell(c, 0, -0.16, 0.042, 0.038, '#fff'); for (const x of [-0.016, 0.016]) ell(c, x, -0.16, 0.01, 0.012, '#0f1220'); c.fillStyle = '#fff'; c.fillRect(-0.018, -0.128, 0.036, 0.016); }
  if (h === 'phones') { c.strokeStyle = '#20193f'; c.lineWidth = 0.055; c.beginPath(); c.arc(0, -0.13, 0.17, Math.PI * 1.02, Math.PI * 1.98); c.stroke(); c.strokeStyle = '#46c7a8'; c.lineWidth = 0.025; c.beginPath(); c.arc(0, -0.13, 0.17, Math.PI * 1.02, Math.PI * 1.98); c.stroke(); for (const q of [-1, 1]) { ell(c, q * 0.18, -0.12, 0.058, 0.085, '#20193f'); ell(c, q * 0.185, -0.125, 0.036, 0.06, '#46c7a8'); } }
  if (h === 'halo') { for (const [w, f] of [[0.065, '#b87c08'], [0.036, '#ffe98a']]) { c.strokeStyle = f; c.lineWidth = w; c.beginPath(); c.ellipse(0, -0.12, 0.165, 0.1, 0, 0, Math.PI * 2); c.stroke(); } }
  if (h === 'crown') { c.fillStyle = '#ffc93c'; c.strokeStyle = '#a86c06'; c.lineWidth = 0.022; c.lineJoin = 'round'; c.beginPath(); for (let i = 0; i < 14; i++) { const r = i % 2 ? 0.115 : 0.175, a = i * Math.PI / 7; c.lineTo(Math.cos(a) * r, -0.1 + Math.sin(a) * r * 0.85); } c.closePath(); c.fill(); c.stroke(); ell(c, 0, -0.1, 0.075, 0.062, '#c4243d'); }
  c.restore();
}

const PLAIN = freshLook();
// Fotoja e lojtarit në vend të kokës. Mbetet drejt edhe kur personazhi kthehet anash.
function head(c, img, y, r, ring) {
  c.save(); c.translate(0, y); const m = c.getTransform(); c.rotate(-Math.atan2(m.b, m.a)); ell(c, 0, 0, r + 0.045, r + 0.045, INK); ell(c, 0, 0, r + 0.025, r + 0.025, ring); c.beginPath(); c.arc(0, 0, r, 0, T); c.clip(); c.drawImage(img, -r, -r, r * 2, r * 2); c.restore();
}
export function mouse(c, t = 0, run = false, L = PLAIN.r) {
  const s = Math.sin(t * (run ? 22 : 4)), d = RC[L.sp], b = COLORS[L.col], P = b ? [mix(b, '#14101f', 0.45), b, mix(b, '#ffffff', 0.5), d[3]] : d;
  RD[L.sp](c, P, t, run, s); if (L.pic) head(c, L.pic, -0.2, 0.25, P[1]); wear(c, L, s, false, [1, 4, 5, 6].includes(L.sp));
}
export function cat(c, type, t = 0, mood = 'walk', L = PLAIN.c) {
  const o = COLORS[L.col]; let [a, b] = CC[L.sp][type];
  if (o) { a = type === 'S' ? o : mix(o, type === 'C' ? '#17142a' : '#ffffff', type === 'C' ? 0.45 : 0.62); b = mix(a, '#14101f', 0.42); }
  const s = Math.sin(t * (mood === 'hunt' ? 14 : 8)); CD[L.sp](c, a, b, t, s, mood === 'drink' ? 0 : 1);
  if ([0, 2, 5].includes(L.sp)) { const f = type === 'S' ? '#1f8f83' : type === 'C' ? '#e02b3c' : '#7a3fc4'; c.strokeStyle = f; c.lineWidth = 0.06; c.beginPath(); c.arc(0, -0.16, 0.24, 0.5, Math.PI - 0.5); c.stroke(); ell(c, 0, 0.09, 0.045, 0.045, '#ffc93c'); }
  if (type === 'A') { ell(c, 0.12, -0.24, 0.095, 0.105, L.sp === 0 ? '#d98a3a' : b + '99'); }
  for (const x of [-0.11, 0.11]) {
    if (mood === 'drink') { c.strokeStyle = INK; c.lineWidth = 0.032; c.lineCap = 'round'; c.beginPath(); c.arc(x, -0.25, 0.05, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke(); continue; }
    ell(c, x, -0.24, 0.076, 0.084, '#ffffffcc'); catEye(c, x, -0.24, mood === 'hunt');
    if (mood === 'hunt' || type === 'C') line(c, [[x * 0.45, -0.275], [x * 1.65, -0.345]], 0.035, INK);
    else if (type === 'S') { c.fillStyle = a; c.beginPath(); c.ellipse(x, -0.255, 0.084, 0.078, 0, Math.PI, T); c.fill(); line(c, [[x - 0.075, -0.255], [x + 0.075, -0.255]], 0.018, b); }
  }
  if (L.pic) head(c, L.pic, -0.2, 0.28, a);
  wear(c, L, s, true, [1, 4, 6].includes(L.sp));
}

// ---------- Çfarë mbledh secili
const ITEMS = [cheese,
  c => { c.save(); c.scale(1, -1); drop(c, 0.21, -0.08, 0, 0.36, '#1c5fb8'); drop(c, 0.175, -0.08, 0, 0.29, '#4fb0ff'); c.restore(); ell(c, -0.07, 0.07, 0.04, 0.075, '#ffffffcc', 0.4); },
  c => { for (const a of [-0.5, 0, 0.5]) ell(c, 0.17 + a * 0.12, -0.24 + Math.abs(a) * 0.05, 0.045, 0.13, '#3f9a3c', 0.6 + a); tri(c, [[0.03, -0.24], [0.25, -0.04], [-0.27, 0.32]], '#c4530c'); tri(c, [[0.04, -0.2], [0.2, -0.05], [-0.22, 0.27]], '#ff8a2b'); line(c, [[0.02, -0.03], [0.09, 0.03]], 0.025, '#c4530c'); line(c, [[-0.08, 0.09], [-0.03, 0.13]], 0.025, '#c4530c'); },
  c => { ell(c, 0, 0.1, 0.33, 0.2, '#c0568a'); ell(c, 0, 0.08, 0.3, 0.17, '#f79cc4'); for (const x of [-0.16, 0, 0.16]) line(c, [[x * 0.4, 0.22], [x * 1.4, 0]], 0.022, '#c0568a'); ell(c, 0, -0.07, 0.165, 0.16, '#b9b4d6'); ell(c, 0, -0.08, 0.145, 0.14, '#fbf7ff'); ell(c, -0.05, -0.13, 0.04, 0.035, '#fff'); },
  c => { tri(c, [[0, -0.33], [0.27, -0.03], [0, 0.32], [-0.27, -0.03]], '#c45a00'); tri(c, [[0, -0.27], [0.22, -0.03], [0, 0.26], [-0.22, -0.03]], '#ffb21e'); tri(c, [[0, -0.27], [0.09, -0.03], [0, 0.26], [-0.09, -0.03]], '#ffe98a'); },
  c => { line(c, [[0, 0.05], [0.04, 0.35]], 0.05, '#3f9a3c'); ell(c, 0.12, 0.24, 0.09, 0.045, '#57b94c', -0.5); flower(c, 0, -0.06, 0.16, '#e0509a'); flower(c, 0, -0.06, 0.13, '#ff8fc4'); },
  c => { for (const [x, y, z] of [[-0.14, 0.06, 0.75], [0.15, 0.08, 0.7], [0, 0, 1]]) { tri(c, [[x, y - 0.33 * z], [x + 0.13 * z, y - 0.12 * z], [x + 0.1 * z, y + 0.25 * z], [x - 0.1 * z, y + 0.25 * z], [x - 0.13 * z, y - 0.12 * z]], '#2f7fc4'); tri(c, [[x, y - 0.27 * z], [x + 0.095 * z, y - 0.1 * z], [x + 0.07 * z, y + 0.21 * z], [x - 0.07 * z, y + 0.21 * z], [x - 0.095 * z, y - 0.1 * z]], '#8fdcff'); line(c, [[x - 0.03 * z, y - 0.12 * z], [x - 0.02 * z, y + 0.14 * z]], 0.03, '#ffffffcc'); } },
  c => { ell(c, 0, 0.25, 0.32, 0.07, '#00000022'); c.fillStyle = '#6b3d13'; c.beginPath(); c.roundRect(-0.31, -0.08, 0.62, 0.34, 0.05); c.fill(); c.beginPath(); c.arc(0, -0.05, 0.31, Math.PI, 0); c.fill(); c.fillStyle = '#b8742a'; c.beginPath(); c.roundRect(-0.26, 0, 0.52, 0.21, 0.03); c.fill(); c.beginPath(); c.arc(0, -0.07, 0.255, Math.PI, 0); c.fill(); for (const [x, y] of [[-0.14, -0.07], [0, -0.1], [0.14, -0.07]]) { ell(c, x, y, 0.085, 0.07, '#c98a0c'); ell(c, x, y - 0.012, 0.07, 0.055, '#ffd54a'); } c.fillStyle = '#ffd54a'; c.fillRect(-0.05, 0, 0.1, 0.12); ell(c, 0, 0.06, 0.02, 0.028, '#6b3d13'); },
];
export const item = (c, sp = 0) => ITEMS[sp](c);
export const ITEM_COLOR = ['#ffd84d', '#6cc3ff', '#ff9a3c', '#fbd3e6', '#ffc83c', '#ff8fc4', '#a5e4ff', '#ffd54a'];
// Grimcat që lë pas secili: [ngjyrat, sa shpesh, forma]
export const AURA_C = [null, [['#ff7a1f', '#ffd23e'], 0.5], null, [['#d8f1ff', '#9fd4ef'], 0.2], [['#ffe98a', '#fff'], 0.15], null, [['#ffe14d', '#fff'], 0.25], [['#ff7a1f', '#ffd23e', '#8a8a8a'], 0.35]];
export const AURA_R = [null, [['#7fc8ff', '#c9ebff'], 0.3], null, [['#d8f1ff'], 0.12], [['#ffd84d'], 0.2], null, [['#fff', '#c9f0ff'], 0.25], [['#ffe98a', '#fff'], 0.15]];
export const TRAILS = { spark: ['#ffe14d', '#fff', '#ffb23e'], bubble: ['#bfe8ff', '#eaf8ff'], heart: ['#ff5a8a', '#ff9ec0'], flame: ['#ff5a1f', '#ffb21e', '#ffe45c'], rainbow: ['#ff4d5e', '#ff9d2e', '#ffe14d', '#4fd06a', '#4fa3ff', '#a562f0'], leaf: ['#58b84c', '#9bcd60', '#f0a92e'], coins: ['#ffc93c', '#ffe98a'] };
export function heart(c, x, y, r) { c.beginPath(); c.moveTo(x, y + r); c.bezierCurveTo(x - r * 1.8, y - r * 0.2, x - r * 0.8, y - r * 1.4, x, y - r * 0.45); c.bezierCurveTo(x + r * 0.8, y - r * 1.4, x + r * 1.8, y - r * 0.2, x, y + r); c.fill(); }
