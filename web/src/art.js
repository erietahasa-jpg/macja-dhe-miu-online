// Të gjitha vizatimet. Çdo figurë vizatohet në një kuti 1×1 me qendër (0,0), e kthyer lart.
export const THEMES = [
  { floor: '#f6dfa6', floor2: '#efd08c', top: '#2f8a94', side: '#1d5f69', edge: '#46a7ad', bg: '#17474f' },
  { floor: '#a9d86e', floor2: '#9bcd60', top: '#2f8148', side: '#1c5a31', edge: '#45a05d', bg: '#164526' },
  { floor: '#6d6590', floor2: '#645c86', top: '#352e55', side: '#1f1a38', edge: '#4b4274', bg: '#130f25' },
  { floor: '#b9c9d8', floor2: '#adbfd0', top: '#4d6183', side: '#32425f', edge: '#6a80a4', bg: '#22304a' },
  { floor: '#e8c6a0', floor2: '#dfb98f', top: '#a13a4c', side: '#6f2233', edge: '#bf5263', bg: '#4a1522' },
  { floor: '#fbe3ad', floor2: '#f6d998', top: '#e98a4a', side: '#a9532a', edge: '#ffb27a', bg: '#1c6f8c' },
  { floor: '#eef6fc', floor2: '#e0edf7', top: '#5f8fc4', side: '#3a618f', edge: '#8fb9e2', bg: '#27486f' },
  { floor: '#f0c27a', floor2: '#e8b566', top: '#b5562f', side: '#7a3319', edge: '#d77b4c', bg: '#6a2c18' },
  { floor: '#ffe3ef', floor2: '#ffd3e5', top: '#e0559a', side: '#9a2c67', edge: '#ff8fc2', bg: '#5a1a48' },
  { floor: '#3c3a6e', floor2: '#353362', top: '#7a6be0', side: '#46389c', edge: '#a698ff', bg: '#0d0c22' },
];
export const WORLD = [8, 8, 8, 8, 8, 12, 12, 12, 12, 12]; // sa nivele ka çdo botë
const T = Math.PI * 2;
export const ell = (c, x, y, a, b, f, r = 0) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, a, b, r, 0, T); c.fill(); };
export const tri = (c, p, f) => { c.fillStyle = f; c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill(); };

export * from './chars.js';
export function catEye(c, x, y, hunt) {
  ell(c, x, y, 0.062, 0.07, hunt ? '#ff5a4d' : '#ffe14d'); ell(c, x, y - 0.005, hunt ? 0.03 : 0.018, 0.055, '#1b2030');
}
export function cheese(c) {
  tri(c, [[-0.3, 0.12], [0.3, -0.02], [0.3, 0.24], [-0.3, 0.27]], '#f0a81e');
  tri(c, [[-0.3, 0.12], [0.12, -0.25], [0.3, -0.02]], '#ffd84d');
  ell(c, 0.1, -0.08, 0.055, 0.04, '#eeb02c', -0.3); ell(c, -0.05, 0.18, 0.05, 0.045, '#c9820f'); ell(c, 0.18, 0.12, 0.045, 0.045, '#c9820f');
}
export function milk(c) {
  ell(c, 0, 0.06, 0.33, 0.24, '#26559b'); ell(c, 0, 0, 0.33, 0.22, '#5b93e6'); ell(c, 0, 0, 0.26, 0.16, '#fff'); ell(c, -0.07, -0.03, 0.08, 0.03, '#dfeaf8');
}
export function pepper(c) {
  c.fillStyle = '#e02b3c'; c.beginPath(); c.moveTo(0.14, -0.2); c.bezierCurveTo(0.32, 0.02, 0.1, 0.3, -0.3, 0.27); c.bezierCurveTo(-0.06, 0.18, -0.12, -0.02, -0.02, -0.18); c.closePath(); c.fill();
  c.strokeStyle = '#ff8d8d'; c.lineWidth = 0.035; c.lineCap = 'round'; c.beginPath(); c.moveTo(0.12, -0.06); c.quadraticCurveTo(0.14, 0.08, 0.02, 0.16); c.stroke();
  c.strokeStyle = '#2f8f45'; c.lineWidth = 0.075; c.beginPath(); c.moveTo(-0.04, -0.2); c.lineTo(0.15, -0.21); c.moveTo(0.06, -0.21); c.quadraticCurveTo(0.08, -0.31, 0.17, -0.34); c.stroke();
}
export function tunnel(c, k) {
  const f = k === 'a' ? '#8b4fd1' : '#12a08c';
  ell(c, 0, 0, 0.42, 0.42, f); ell(c, 0, 0.02, 0.31, 0.31, '#191328');
  c.strokeStyle = '#ffffff77'; c.lineWidth = 0.035; c.beginPath(); c.arc(0, 0, 0.365, 3.5, 5.2); c.stroke();
}
export function exit(c, open, t = 0) {
  c.fillStyle = '#7a4a22'; c.beginPath(); c.arc(0, -0.02, 0.44, Math.PI, 0); c.lineTo(0.44, 0.42); c.lineTo(-0.44, 0.42); c.closePath(); c.fill();
  c.fillStyle = open ? '#ffe98a' : '#2a1b12'; c.beginPath(); c.arc(0, 0, 0.32, Math.PI, 0); c.lineTo(0.32, 0.42); c.lineTo(-0.32, 0.42); c.closePath(); c.fill();
  if (open) { c.strokeStyle = `rgba(255,216,77,${0.55 + 0.4 * Math.sin(t * 6)})`; c.lineWidth = 0.07; c.beginPath(); c.arc(0, 0, 0.5, 0, T); c.stroke(); }
  else {
    c.fillStyle = '#b9763d'; for (const x of [-0.22, 0, 0.22]) c.fillRect(x - 0.05, -0.24, 0.1, 0.64);
    ell(c, 0, 0.12, 0.11, 0.1, '#ffc93c'); ell(c, 0, 0.12, 0.035, 0.035, '#2a1b12');
  }
}
export function gate(c, open, warn, t = 0) {
  const n = open ? 0.13 : 0.5, sh = warn ? Math.sin(t * 40) * 0.03 : 0;
  for (const q of [-1, 1]) {
    c.fillStyle = '#5a3417'; c.fillRect(q < 0 ? -0.5 : 0.5 - n, -0.32, n, 0.72);
    c.fillStyle = warn ? '#f0783c' : '#b9763d';
    for (let k = 0; k < 2; k++) c.fillRect(q < 0 ? -0.5 + sh : 0.5 - n + sh, -0.36 + k * 0.36, n - 0.02, 0.3);
  }
}
export function star(c, on) {
  c.beginPath();
  for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.2 : 0.44, a = -Math.PI / 2 + i * Math.PI / 5; c.lineTo(Math.cos(a) * r, Math.sin(a) * r + 0.03); }
  c.closePath(); c.lineJoin = 'round'; c.lineWidth = 0.1; c.strokeStyle = c.fillStyle = on ? '#ffc93c' : '#00000038'; c.fill(); c.stroke();
}
const hash = (x, y, k = 0) => { const v = Math.sin(x * 127.1 + y * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };
export function flower(c, x, y, r, f) { for (let i = 0; i < 5; i++) ell(c, x + Math.cos(i * 1.257) * r, y + Math.sin(i * 1.257) * r, r * 0.72, r * 0.72, f); ell(c, x, y, r * 0.55, r * 0.55, '#ffd23e'); }
// Një pllakë dyshemeje sipas botës
function tile(c, x, y, th) {
  const k = THEMES.indexOf(th), r = hash(x, y, k); c.fillStyle = (x + y) % 2 ? th.floor : th.floor2; c.fillRect(x, y, 1.01, 1.01);
  if (k === 0) {
    c.fillStyle = '#ffffff40'; c.fillRect(x + 0.04, y + 0.04, 0.92, 0.05); c.fillRect(x + 0.04, y + 0.04, 0.05, 0.92); c.fillStyle = '#a8701c26'; c.fillRect(x + 0.04, y + 0.91, 0.92, 0.05); c.fillRect(x + 0.91, y + 0.04, 0.05, 0.92);
    if ((x + y) % 2 === 0) for (const [a, b] of [[0.5, 0.33], [0.5, 0.67], [0.33, 0.5], [0.67, 0.5]]) ell(c, x + a, y + b, a === 0.5 ? 0.055 : 0.11, a === 0.5 ? 0.11 : 0.055, '#d9803a38');
  } else if (k === 1) {
    c.strokeStyle = '#5f9e3888'; c.lineWidth = 0.035; c.lineCap = 'round';
    for (let i = 0; i < 3; i++) { const a = x + 0.15 + hash(x, y, i) * 0.7, b = y + 0.25 + hash(y, x, i) * 0.65; c.beginPath(); c.moveTo(a - 0.05, b - 0.09); c.lineTo(a, b); c.lineTo(a + 0.05, b - 0.1); c.stroke(); }
    if (r > 0.86) flower(c, x + 0.3 + r * 0.3, y + 0.55, 0.055, r > 0.93 ? '#fff' : '#ff9ec2');
  } else if (k === 2) {
    c.fillStyle = '#ffffff12'; c.beginPath(); c.roundRect(x + 0.05, y + 0.05, 0.9, 0.88, 0.14); c.fill(); c.fillStyle = '#1a143044'; c.fillRect(x, y + 0.96, 1, 0.05); c.fillRect(x + 0.96, y, 0.05, 1);
    if (r > 0.75) { c.strokeStyle = '#2a224a77'; c.lineWidth = 0.03; c.beginPath(); c.moveTo(x + 0.2, y + 0.15); c.lineTo(x + 0.42, y + 0.42); c.lineTo(x + 0.36, y + 0.62); c.lineTo(x + 0.6, y + 0.82); c.stroke(); }
  } else if (k === 3) {
    c.strokeStyle = '#7089a666'; c.lineWidth = 0.035;
    for (let i = 0; i < 2; i++) for (let q = 0; q < 2; q++) { c.beginPath(); c.arc(x + 0.25 + q * 0.5, y + 0.2 + i * 0.5, 0.25, 0, Math.PI); c.stroke(); }
  } else if (k === 5) {
    c.strokeStyle = '#d9ab5b66'; c.lineWidth = 0.035; c.lineCap = 'round'; for (let i = 0; i < 2; i++) { const b = y + 0.28 + i * 0.45, a = x + 0.12 + hash(x, y, i) * 0.2; c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo(a + 0.16, b - 0.1, a + 0.32, b); c.quadraticCurveTo(a + 0.44, b + 0.08, a + 0.56, b); c.stroke(); }
    if (r > 0.87) { c.save(); c.translate(x + 0.55, y + 0.55); c.scale(0.24, 0.24); star(c, true); c.restore(); }
  } else if (k === 6) {
    for (let i = 0; i < 4; i++) ell(c, x + 0.12 + hash(x, y, i) * 0.76, y + 0.12 + hash(y, x, i) * 0.76, 0.03, 0.03, '#a9c6de88'); if (r > 0.8) { c.strokeStyle = '#b7d0e6'; c.lineWidth = 0.04; c.beginPath(); c.arc(x + 0.5, y + 0.7, 0.26, 3.6, 5.8); c.stroke(); }
  } else if (k === 7) {
    c.strokeStyle = '#c98a3a77'; c.lineWidth = 0.035; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(x + 0.06, y + 0.25 + i * 0.27); c.bezierCurveTo(x + 0.35, y + 0.13 + i * 0.27, x + 0.65, y + 0.37 + i * 0.27, x + 0.94, y + 0.25 + i * 0.27); c.stroke(); }
  } else if (k === 8) {
    c.fillStyle = '#ffffff66'; c.beginPath(); c.roundRect(x + 0.07, y + 0.07, 0.86, 0.86, 0.2); c.fill(); for (let i = 0; i < 3; i++) { c.save(); c.translate(x + 0.2 + hash(x, y, i) * 0.6, y + 0.2 + hash(y, x, i) * 0.6); c.rotate(hash(x, y, i + 5) * 6); c.fillStyle = ['#ff7fae', '#5fc4ff', '#ffc93c'][i]; c.fillRect(-0.07, -0.02, 0.14, 0.045); c.restore(); }
  } else if (k === 9) {
    c.strokeStyle = '#6d68b866'; c.lineWidth = 0.03; c.strokeRect(x + 0.06, y + 0.06, 0.88, 0.88); for (const [a, b] of [[0.14, 0.14], [0.86, 0.14], [0.14, 0.86], [0.86, 0.86]]) ell(c, x + a, y + b, 0.03, 0.03, '#8d86dc'); if (r > 0.78) { ell(c, x + 0.5, y + 0.5, 0.2, 0.18, '#26244e'); ell(c, x + 0.5, y + 0.53, 0.16, 0.13, '#2e2c5a'); }
  } else {
    c.fillStyle = '#b8543c30'; c.beginPath(); c.moveTo(x + 0.5, y + 0.1); c.lineTo(x + 0.9, y + 0.5); c.lineTo(x + 0.5, y + 0.9); c.lineTo(x + 0.1, y + 0.5); c.fill();
    c.fillStyle = (x + y) % 2 ? '#a13a4c55' : '#2f6f7a55'; c.beginPath(); c.moveTo(x + 0.5, y + 0.32); c.lineTo(x + 0.68, y + 0.5); c.lineTo(x + 0.5, y + 0.68); c.lineTo(x + 0.32, y + 0.5); c.fill();
  }
}
// Sendet zbukuruese mbi mure, të vizatuara me qendër (0,0)
export function prop(c, k, n) {
  const sh = () => ell(c, 0.03, 0.09, 0.33, 0.28, '#00000033');
  if (k === 0) [
    () => { sh(); ell(c, 0, 0, 0.33, 0.3, '#d3dfe6'); ell(c, 0, -0.02, 0.31, 0.28, '#fff'); ell(c, 0, -0.02, 0.2, 0.18, '#e6eef2'); ell(c, -0.05, -0.05, 0.1, 0.08, '#ee5a4a'); ell(c, 0.08, 0.02, 0.09, 0.08, '#ff8a4a'); },
    () => { sh(); c.fillStyle = '#5b2f1a'; c.fillRect(-0.42, -0.06, 0.84, 0.12); ell(c, 0, 0, 0.3, 0.28, '#8e2f2a'); ell(c, 0, -0.03, 0.28, 0.25, '#d34b3e'); ell(c, 0, -0.03, 0.21, 0.18, '#f6b04a'); ell(c, -0.06, -0.05, 0.05, 0.04, '#fff3c4'); ell(c, 0.07, 0, 0.05, 0.04, '#6fae3c'); },
    () => { sh(); ell(c, 0, 0, 0.34, 0.2, '#a9662a', -0.4); ell(c, 0, -0.03, 0.32, 0.17, '#e2a052', -0.4); c.strokeStyle = '#fbe0ab'; c.lineWidth = 0.04; for (const x of [-0.14, 0, 0.14]) { c.beginPath(); c.moveTo(x - 0.03, -0.12 - x * 0.4); c.lineTo(x + 0.05, 0.03 - x * 0.4); c.stroke(); } },
  ][n % 3]();
  if (k === 1) [
    () => { flower(c, -0.12, -0.05, 0.1, '#ff7fae'); flower(c, 0.16, 0.1, 0.075, '#fff'); flower(c, 0.13, -0.18, 0.065, '#ffb14a'); },
    () => { sh(); for (const x of [-0.17, 0.17, 0]) ell(c, x, 0.02, 0.16, 0.24, x ? '#e27a1c' : '#f79a35'); c.fillStyle = '#3c7a2c'; c.fillRect(-0.04, -0.32, 0.08, 0.14); },
    () => { sh(); ell(c, 0, 0, 0.29, 0.27, '#b51f33'); ell(c, 0, -0.03, 0.27, 0.24, '#ee3f4e'); for (const [x, y, r] of [[-0.12, -0.08, 0.055], [0.1, -0.12, 0.045], [0.04, 0.07, 0.06], [-0.14, 0.09, 0.035]]) ell(c, x, y, r, r, '#fff'); },
  ][n % 3]();
  if (k === 2) [
    () => { sh(); ell(c, 0, 0, 0.34, 0.33, '#3d2415'); ell(c, 0, -0.02, 0.31, 0.3, '#9a6234'); c.strokeStyle = '#6b3f1e'; c.lineWidth = 0.03; for (const x of [-0.15, 0, 0.15]) { c.beginPath(); c.moveTo(x, -0.26); c.lineTo(x, 0.22); c.stroke(); } c.strokeStyle = '#b9bccb'; c.lineWidth = 0.05; c.beginPath(); c.arc(0, -0.02, 0.29, 0, T); c.stroke(); },
    () => { const g = c.createRadialGradient(0, -0.1, 0.02, 0, -0.1, 0.6); g.addColorStop(0, '#ffcf5caa'); g.addColorStop(1, '#ffcf5c00'); c.fillStyle = g; c.fillRect(-0.6, -0.7, 1.2, 1.2); ell(c, 0, 0.14, 0.17, 0.09, '#8d86ab'); c.fillStyle = '#fff3d6'; c.fillRect(-0.07, -0.1, 0.14, 0.24); ell(c, 0, -0.2, 0.06, 0.12, '#ff9a2e'); ell(c, 0, -0.17, 0.03, 0.065, '#fff2a8'); },
    () => { c.fillStyle = '#00000044'; c.fillRect(-0.27, -0.2, 0.62, 0.58); c.fillStyle = '#6b431f'; c.fillRect(-0.31, -0.31, 0.62, 0.62); c.fillStyle = '#b57a40'; for (const y of [-0.27, -0.07, 0.13]) c.fillRect(-0.27, y, 0.54, 0.15); c.strokeStyle = '#6b431f'; c.lineWidth = 0.07; c.beginPath(); c.moveTo(-0.25, 0.25); c.lineTo(0.25, -0.25); c.stroke(); },
  ][n % 3]();
  if (k === 3) [
    () => { c.fillStyle = '#00000040'; c.fillRect(-0.24, -0.16, 0.6, 0.56); c.fillStyle = '#8a4a3a'; c.fillRect(-0.29, -0.3, 0.58, 0.58); c.fillStyle = '#c4705a'; c.fillRect(-0.29, -0.3, 0.58, 0.2); c.fillRect(-0.29, 0.02, 0.27, 0.15); c.fillRect(0.02, 0.02, 0.27, 0.15); ell(c, 0, -0.08, 0.16, 0.15, '#2a1b22'); },
    () => { sh(); ell(c, 0, 0.02, 0.22, 0.2, '#b4552f'); for (let i = 0; i < 7; i++) ell(c, Math.cos(i * 0.9) * 0.16, -0.02 + Math.sin(i * 0.9) * 0.14, 0.11, 0.08, i % 2 ? '#3f9a56' : '#57b96c', i * 0.9); flower(c, 0, -0.02, 0.055, '#ff6f8f'); },
    () => { sh(); ell(c, 0, 0, 0.32, 0.28, '#7a5226'); ell(c, 0, -0.02, 0.29, 0.25, '#b98544'); c.strokeStyle = '#e0b574'; c.lineWidth = 0.03; for (let i = 0; i < 9; i++) { const a = i * 0.7; c.beginPath(); c.moveTo(Math.cos(a) * 0.29, Math.sin(a) * 0.25); c.lineTo(Math.cos(a + 0.6) * 0.19, Math.sin(a + 0.6) * 0.16); c.stroke(); } ell(c, 0, 0, 0.18, 0.15, '#5e3d1a'); for (const [x, y] of [[-0.07, 0.01], [0.07, 0], [0, -0.06]]) ell(c, x, y, 0.06, 0.075, '#f3f8ff'); },
  ][n % 3]();
  if (k === 4) [
    () => { sh(); c.fillStyle = '#7a1626'; c.beginPath(); c.moveTo(-0.28, -0.3); c.lineTo(0.28, -0.3); c.quadraticCurveTo(0.3, 0.15, 0, 0.35); c.quadraticCurveTo(-0.3, 0.15, -0.28, -0.3); c.fill(); c.fillStyle = '#ffc93c'; c.beginPath(); c.moveTo(-0.21, -0.24); c.lineTo(0.21, -0.24); c.quadraticCurveTo(0.22, 0.1, 0, 0.26); c.quadraticCurveTo(-0.22, 0.1, -0.21, -0.24); c.fill(); tri(c, [[-0.2, -0.12], [0, 0.04], [0.2, -0.12], [0.18, 0.02], [0, 0.18], [-0.18, 0.02]], '#d9263f'); },
    () => { const g = c.createRadialGradient(0, -0.08, 0.02, 0, -0.08, 0.6); g.addColorStop(0, '#ff9a2ecc'); g.addColorStop(1, '#ff9a2e00'); c.fillStyle = g; c.fillRect(-0.6, -0.7, 1.2, 1.2); c.fillStyle = '#4c2c18'; c.fillRect(-0.05, 0, 0.1, 0.34); ell(c, 0, 0, 0.13, 0.07, '#2c1a10'); ell(c, 0, -0.14, 0.12, 0.19, '#ff6a2a'); ell(c, 0, -0.09, 0.065, 0.11, '#ffe26a'); },
    () => { sh(); ell(c, 0, 0.02, 0.27, 0.27, '#8a5a12'); ell(c, 0, 0, 0.26, 0.25, '#ffc93c'); for (const [x, y] of [[-0.1, -0.07], [0.09, -0.1], [0.02, 0.09], [-0.13, 0.08]]) { ell(c, x, y, 0.09, 0.08, '#d9930f'); ell(c, x, y - 0.015, 0.08, 0.07, '#ffe07a'); } },
  ][n % 3]();
  if (k === 5) [
    () => { sh(); for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#fff' : '#ee3d55'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 0.34, i * T / 8, (i + 1) * T / 8); c.fill(); } ell(c, 0, 0, 0.05, 0.05, '#ffc93c'); },
    () => { sh(); c.fillStyle = '#8a5a2a'; c.fillRect(-0.05, -0.05, 0.1, 0.34); for (let i = 0; i < 6; i++) { const a = i * T / 6; ell(c, Math.cos(a) * 0.17, -0.08 + Math.sin(a) * 0.15, 0.18, 0.075, i % 2 ? '#2f8f45' : '#4cb560', a); } for (const x of [-0.05, 0.06]) ell(c, x, -0.05, 0.05, 0.05, '#6b3f1e'); },
    () => { sh(); ell(c, 0, 0, 0.29, 0.29, '#fff'); for (const [i, f] of [[0, '#ee3d55'], [1, '#3f7be0'], [2, '#ffc93c']]) { c.fillStyle = f; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 0.29, i * T / 3, i * T / 3 + T / 6); c.fill(); } ell(c, 0, 0, 0.06, 0.06, '#fff'); },
  ][n % 3]();
  if (k === 6) [
    () => { sh(); for (const [y, z] of [[0.16, 0.34], [-0.03, 0.27], [-0.2, 0.19]]) { tri(c, [[-z, y + 0.12], [z, y + 0.12], [0, y - 0.22]], '#1f6b4c'); tri(c, [[-z * 0.5, y - 0.02], [z * 0.5, y - 0.02], [0, y - 0.22]], '#fff'); } },
    () => { sh(); ell(c, 0, 0.12, 0.25, 0.22, '#cfe0ee'); ell(c, 0, 0.1, 0.23, 0.2, '#fff'); ell(c, 0, -0.16, 0.17, 0.16, '#fff'); for (const x of [-0.06, 0.06]) ell(c, x, -0.19, 0.025, 0.03, '#20193f'); tri(c, [[0, -0.15], [0, -0.09], [0.15, -0.11]], '#ff8a2e'); c.fillStyle = '#ee3d55'; c.fillRect(-0.15, -0.04, 0.3, 0.07); },
    () => { sh(); ell(c, 0, 0.06, 0.33, 0.25, '#7f95ab'); ell(c, 0, 0.02, 0.31, 0.22, '#a9bccd'); ell(c, -0.02, -0.05, 0.27, 0.14, '#fff'); },
  ][n % 3]();
  if (k === 7) [
    () => { sh(); c.strokeStyle = '#2c6b35'; c.lineCap = 'round'; for (const [w, f] of [[0.2, '#2c6b35'], [0.13, '#4c9f4a']]) { c.lineWidth = w; c.strokeStyle = f; c.beginPath(); c.moveTo(0, 0.28); c.lineTo(0, -0.24); c.moveTo(-0.24, -0.08); c.lineTo(-0.24, 0.05); c.lineTo(0, 0.1); c.moveTo(0.24, -0.16); c.lineTo(0.24, -0.02); c.lineTo(0, 0.02); c.stroke(); } flower(c, 0, -0.3, 0.05, '#ff7fae'); },
    () => { sh(); tri(c, [[-0.36, 0.26], [0.36, 0.26], [0, -0.32]], '#c98a3a'); tri(c, [[0, 0.26], [0.36, 0.26], [0, -0.32]], '#9c6322'); c.strokeStyle = '#8a5a2255'; c.lineWidth = 0.03; for (const y of [-0.08, 0.08]) { c.beginPath(); c.moveTo(-0.3, y); c.lineTo(0.3, y); c.stroke(); } },
    () => { sh(); ell(c, 0, 0.08, 0.2, 0.22, '#8f4a22'); ell(c, 0, 0.06, 0.18, 0.2, '#cf7a3c'); c.fillStyle = '#8f4a22'; c.fillRect(-0.09, -0.26, 0.18, 0.12); c.strokeStyle = '#ffe2a8'; c.lineWidth = 0.04; c.beginPath(); for (let i = 0; i <= 8; i++) c.lineTo(-0.16 + i * 0.04, 0.05 + (i % 2) * 0.07); c.stroke(); },
  ][n % 3]();
  if (k === 8) [
    () => { sh(); c.fillStyle = '#fff'; c.fillRect(-0.03, 0.05, 0.06, 0.36); ell(c, 0, -0.06, 0.28, 0.28, '#ee3d55'); c.strokeStyle = '#fff'; c.lineWidth = 0.06; c.beginPath(); for (let i = 0; i < 30; i++) { const a = i * 0.45, z = i * 0.0085; c.lineTo(Math.cos(a) * z, -0.06 + Math.sin(a) * z); } c.stroke(); },
    () => { sh(); tri(c, [[-0.38, -0.16], [-0.38, 0.16], [-0.14, 0]], '#2f9fd0'); tri(c, [[0.38, -0.16], [0.38, 0.16], [0.14, 0]], '#2f9fd0'); ell(c, 0, 0, 0.22, 0.2, '#5fc4ff'); c.strokeStyle = '#fff'; c.lineWidth = 0.05; for (const x of [-0.08, 0.06]) { c.beginPath(); c.moveTo(x, -0.17); c.quadraticCurveTo(x + 0.09, 0, x, 0.17); c.stroke(); } },
    () => { sh(); ell(c, 0, 0, 0.32, 0.3, '#a9662a'); ell(c, 0, -0.02, 0.31, 0.28, '#ff8fc2'); ell(c, 0, -0.01, 0.11, 0.1, '#9a2c67'); for (let i = 0; i < 9; i++) { const a = i * 0.7; ell(c, Math.cos(a) * 0.2, -0.02 + Math.sin(a) * 0.18, 0.035, 0.02, ['#fff', '#ffc93c', '#5fc4ff'][i % 3], a); } },
  ][n % 3]();
  if (k === 9) [
    () => { ell(c, 0, 0, 0.26, 0.26, '#c97a2e'); ell(c, -0.05, -0.06, 0.18, 0.17, '#f0a85a'); c.strokeStyle = '#ffe2a8'; c.lineWidth = 0.055; c.beginPath(); c.ellipse(0, 0, 0.42, 0.12, -0.35, 0, T); c.stroke(); c.fillStyle = '#f0a85a'; c.beginPath(); c.arc(0, 0, 0.25, Math.PI * 1.02, Math.PI * 1.75); c.fill(); },
    () => { sh(); tri(c, [[-0.26, 0.25], [-0.1, 0.05], [-0.1, 0.27]], '#ee3d55'); tri(c, [[0.26, 0.25], [0.1, 0.05], [0.1, 0.27]], '#ee3d55'); ell(c, 0, 0.33, 0.07, 0.11, '#ffb21e'); ell(c, 0, -0.02, 0.15, 0.32, '#e8ecf6'); c.save(); c.beginPath(); c.rect(-0.2, -0.4, 0.4, 0.19); c.clip(); ell(c, 0, -0.02, 0.15, 0.32, '#ee3d55'); c.restore(); ell(c, 0, -0.06, 0.08, 0.08, '#2f6fd0'); ell(c, -0.02, -0.08, 0.03, 0.03, '#bfe0ff'); },
    () => { sh(); ell(c, 0, 0, 0.3, 0.27, '#6e7389'); ell(c, -0.02, -0.03, 0.27, 0.23, '#9aa0b8'); for (const [x, y, z] of [[-0.1, -0.08, 0.07], [0.1, 0.04, 0.055], [-0.03, 0.11, 0.045]]) { ell(c, x, y, z, z * 0.85, '#6e7389'); } },
  ][n % 3]();
}
// Njollat e ujit dhe të akullit: qelizat ngjitur bashkohen
function patch(c, g, set, f, f2, mark) {
  const draw = (q, col) => { c.fillStyle = col; c.beginPath(); for (const i of set) { const x = i % g.w, y = (i / g.w) | 0; c.roundRect(x + q, y + q, 1 - 2 * q, 1 - 2 * q, 0.3); if (set.has(i + 1)) c.rect(x + 0.5, y + q, 1, 1 - 2 * q); if (set.has(i + g.w)) c.rect(x + q, y + 0.5, 1 - 2 * q, 1); } c.fill(); };
  if (!set.size) return; draw(0.02, f2); draw(0.08, f); for (const i of set) mark(i % g.w, (i / g.w) | 0);
}
// Dyshemeja, muret dhe sendet: vizatohen një herë për nivel
export function board(c, g, th) {
  const k = THEMES.indexOf(th), m = 0.06;
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) tile(c, x, y, th);
  patch(c, g, g.water, '#4fb6e6', '#d6f3ff', (x, y) => { c.strokeStyle = '#d6f3ffcc'; c.lineWidth = 0.05; c.lineCap = 'round'; for (const [a, b] of [[0.2, 0.38], [0.42, 0.68]]) { c.beginPath(); c.moveTo(x + a, y + b); c.quadraticCurveTo(x + a + 0.1, y + b - 0.1, x + a + 0.2, y + b); c.quadraticCurveTo(x + a + 0.3, y + b + 0.1, x + a + 0.38, y + b); c.stroke(); } });
  patch(c, g, g.ice, '#aee4fb', '#6fb9dd', (x, y) => { c.strokeStyle = '#ffffffdd'; c.lineWidth = 0.06; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + 0.24, y + 0.56); c.lineTo(x + 0.52, y + 0.26); c.moveTo(x + 0.48, y + 0.74); c.lineTo(x + 0.74, y + 0.46); c.stroke(); });
  const W = (x, y) => x >= 0 && y >= 0 && x < g.w && y < g.h && g.wall[y * g.w + x];
  const path = (dx, dy, q) => {
    c.beginPath();
    for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) if (W(x, y)) {
      c.roundRect(x + q + dx, y + q + dy, 1 - 2 * q, 1 - 2 * q, 0.26);
      if (W(x + 1, y)) c.rect(x + 0.5 + dx, y + q + dy, 1, 1 - 2 * q);
      if (W(x, y + 1)) c.rect(x + q + dx, y + 0.5 + dy, 1 - 2 * q, 1);
    }
  };
  const layer = (dx, dy, f, q) => { path(dx, dy, q); c.fillStyle = f; c.fill(); };
  layer(0.1, 0.26, '#00000026', m); layer(0.05, 0.2, '#0000002e', m); layer(0, 0.14, th.side, m); layer(0, 0.04, th.side, m); layer(0, -0.1, th.edge, m); layer(0, -0.06, th.top, m + 0.06);
  // Faktura e sipërfaqes
  c.save(); path(0, -0.06, m + 0.06); c.clip('nonzero');
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) if (W(x, y)) {
    if (k === 6) { ell(c, x + 0.5, y + 0.2, 0.62, 0.3, '#ffffffd9'); } else if (k === 8) { c.strokeStyle = '#ffffff55'; c.lineWidth = 0.16; for (let i = -1; i < 2; i++) { c.beginPath(); c.moveTo(x + i * 0.5, y + 1); c.lineTo(x + i * 0.5 + 1, y); c.stroke(); } } else if (k === 9) { c.strokeStyle = '#ffffff30'; c.lineWidth = 0.05; c.strokeRect(x + 0.16, y + 0.06, 0.68, 0.66); ell(c, x + 0.5, y + 0.4, 0.09, 0.09, (x + y) % 3 ? '#5fe0ff77' : '#ffd23eaa'); } else if (k === 5 || k === 7) { c.strokeStyle = '#00000018'; c.lineWidth = 0.05; c.beginPath(); c.moveTo(x, y + 0.3); c.quadraticCurveTo(x + 0.5, y + 0.45, x + 1, y + 0.3); c.moveTo(x, y + 0.7); c.quadraticCurveTo(x + 0.5, y + 0.55, x + 1, y + 0.7); c.stroke(); }
    else if (k === 1) for (let i = 0; i < 7; i++) ell(c, x + hash(x, y, i), y + hash(y, x, i + 9) - 0.06, 0.13, 0.11, i % 2 ? '#3f9c5899' : '#25703c88');
    else if (k === 0) { c.fillStyle = '#ffffff14'; c.fillRect(x + 0.1, y + 0.12, 0.8, 0.07); c.fillStyle = '#00000014'; c.fillRect(x + 0.2, y + 0.62, 0.55, 0.05); }
    else { c.strokeStyle = k === 2 ? '#ffffff14' : '#00000024'; c.lineWidth = 0.035; c.beginPath(); c.moveTo(x, y + 0.42); c.lineTo(x + 1, y + 0.42); c.moveTo(x, y + 0.92); c.lineTo(x + 1, y + 0.92); c.moveTo(x + 0.3, y + 0.42); c.lineTo(x + 0.3, y + 0.92); c.moveTo(x + 0.75, y - 0.08); c.lineTo(x + 0.75, y + 0.42); c.stroke(); }
  }
  c.restore();
  for (let y = 2; y < g.h - 1; y += 2) for (let x = 2; x < g.w - 1; x += 2) if (W(x, y) && hash(x, y, k + 3) > 0.45) {
    c.save(); c.translate(x + 0.5, y + 0.42); c.scale(0.98, 0.98); prop(c, k, (hash(y, x, k + 5) * 3) | 0); c.restore();
  }
  // Muri i jashtëm pritet përgjysmë, që qelizat të dalin më të mëdha
  c.globalCompositeOperation = 'destination-in'; c.fillStyle = '#000'; c.beginPath(); c.roundRect(0.5, 0.5, g.w - 1, g.h - 1, 0.35); c.fill(); c.globalCompositeOperation = 'source-over';
}
// Një pjesë e hartës së niveleve: terreni i botës, shtegu dhe sendet anash
export function mapBand(c, w, h, k, pt) { const n = WORLD[k];
  const th = THEMES[k], u = w / 8; c.save(); c.scale(u, u); for (let y = 0; y * u < h; y++) for (let x = 0; x < 8; x++) tile(c, x, y, th); c.restore();
  const g = c.createLinearGradient(0, 0, 0, 90); g.addColorStop(0, th.side); g.addColorStop(1, th.side + '00'); c.fillStyle = g; c.fillRect(0, 0, w, 90);
  const way = (dy, wd, f, dash) => { c.beginPath(); for (let i = -1; i <= n; i++) { const [x, y] = pt(i); if (i < 0) c.moveTo(x, y + dy); else { const [a, b] = pt(i - 1), m = (b + y) / 2 + dy; c.bezierCurveTo(a, m, x, m, x, y + dy); } } c.lineWidth = wd; c.strokeStyle = f; c.lineCap = 'round'; c.setLineDash(dash || []); c.stroke(); c.setLineDash([]); };
  way(7, 42, '#00000030'); way(0, 42, th.side); way(0, 33, '#fff1cf'); way(0, 5, '#d9a75b', [2, 15]);
  for (let i = 0; i < n; i++) { const [x, y] = pt(i), s = x > w / 2 ? -1 : 1; for (const [a, b, q] of [[0.36, 4, 1], [0.6, 40, 0.75]]) { const px = x + s * a * w; if (px > 22 && px < w - 22) { c.save(); c.translate(px, y + b); c.scale(62 * q, 62 * q); prop(c, k, (i + (a > 0.5 ? 1 : 0)) % 3); c.restore(); } } }
}
export function backdrop(c, w, h, u) { // motiv qilimi pas tabelës
  c.fillStyle = '#ffffff0b'; const d = u * 1.6;
  for (let j = 0; j * d / 2 < h + d; j++) for (let x = (j % 2) * d / 2; x < w + d; x += d) { const y = j * d / 2; c.beginPath(); c.moveTo(x, y - d * 0.36); c.lineTo(x + d * 0.36, y); c.lineTo(x, y + d * 0.36); c.lineTo(x - d * 0.36, y); c.closePath(); c.moveTo(x, y - d * 0.15); c.lineTo(x - d * 0.15, y); c.lineTo(x, y + d * 0.15); c.lineTo(x + d * 0.15, y); c.closePath(); c.fill(); }
}
// Skena e hyrjes: hëna është djathë, macja ndjek miun mbi çati
export function scene(c, w, h, t, base = h * 0.655, mid = 0.5) {
  const sky = c.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#1b2b5e'); sky.addColorStop(1, '#5a4a94');
  c.fillStyle = sky; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 46; i++) { const x = (i * 197.3) % w, y = (i * 91.7) % (h * 0.6); ell(c, x, y, 1.2 + i % 3 * 0.5, 1.2 + i % 3 * 0.5, `rgba(255,255,255,${0.35 + 0.35 * Math.sin(t * 1.3 + i)})`); }
  const u = Math.min(w, h * 0.62), mx = w * mid, my = base - h * 0.27, r = u * 0.3;
  ell(c, mx, my, r * 1.18, r * 1.18, '#ffd84d1c'); ell(c, mx, my, r, r, '#ffd84d');
  for (const [a, b, s] of [[-0.45, -0.3, 0.17], [0.4, -0.52, 0.12], [0.58, 0.05, 0.16], [-0.62, 0.28, 0.1], [0.05, -0.7, 0.08]]) { ell(c, mx + a * r, my + b * r, s * r, s * r, '#eeb02c'); }
  for (let i = 0; i < 4; i++) { const x = ((i * 0.37 + t * 0.012 * (1 + i * 0.3)) % 1.4 - 0.2) * w, y = h * (0.13 + i * 0.1), z = u * (0.09 + i % 2 * 0.04), f = i % 2 ? '#8f7fd03d' : '#c9bdf52e'; ell(c, x, y, z * 1.9, z * 0.42, f); ell(c, x - z * 0.4, y - z * 0.3, z * 0.75, z * 0.5, f); ell(c, x + z * 0.5, y - z * 0.2, z * 0.6, z * 0.4, f); }
  const sf = t % 6; if (sf < 0.7) { const x = w * (0.9 - sf * 0.7), y = h * (0.06 + sf * 0.16), g = c.createLinearGradient(x, y, x + 90, y - 34); g.addColorStop(0, '#fff'); g.addColorStop(1, '#fff0'); c.strokeStyle = g; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 90, y - 34); c.stroke(); }
  const house = (x, y, W, f, roof) => {
    c.fillStyle = f; c.fillRect(x, y, W, h); tri(c, [[x - W * 0.09, y], [x + W * 0.16, y - W * 0.2], [x + W * 0.84, y - W * 0.2], [x + W * 1.09, y]], roof);
    for (let k = 0; k < 3; k++) for (let j = 0; j < 3; j++) { c.fillStyle = (k * 3 + j * 5 + (x | 0)) % 4 ? '#ffcf5c' : '#00000040'; c.beginPath(); c.roundRect(x + W * (0.15 + k * 0.27), y + W * (0.14 + j * 0.34), W * 0.15, W * 0.21, [W * 0.07, W * 0.07, 0, 0]); c.fill(); }
  };
  house(-u * 0.12, base - u * 0.1, u * 0.42, '#372d68', '#2a2253'); house(w - u * 0.32, base - u * 0.16, u * 0.45, '#372d68', '#2a2253');
  if (w > u * 1.6) { house(w * 0.2, base - u * 0.02, u * 0.36, '#3d3272', '#2a2253'); house(w * 0.7, base - u * 0.05, u * 0.34, '#3d3272', '#2a2253'); }
  // Çatia me rrasa guri
  c.fillStyle = '#20193f'; c.fillRect(0, base, w, h);
  const sl = u * 0.115;
  for (let j = 0; j * sl * 0.5 < h - base; j++) for (let x = -(j % 2) * sl / 2; x < w; x += sl) { c.fillStyle = (Math.round(x / sl * 2) + j * 3) % 5 ? '#2b2352' : '#332a60'; c.beginPath(); c.roundRect(x + 1, base + j * sl * 0.5, sl - 2, sl * 0.62, [0, 0, sl * 0.2, sl * 0.2]); c.fill(); }
  // Macja përballë hënës
  const mousex = mx + Math.sin(t * 0.55) * Math.min(w * (mid < 0.5 ? 0.22 : 0.4), u * 0.62), look = Math.max(-1, Math.min(1, (mousex - mx) / (u * 0.4)));
  c.save(); c.translate(mx, base); c.scale(u * 0.5, u * 0.5);
  c.strokeStyle = '#17112e'; c.lineWidth = 0.09; c.lineCap = 'round';
  c.beginPath(); c.moveTo(0.2, -0.06); c.bezierCurveTo(0.6, 0, 0.62, -0.4 + 0.08 * Math.sin(t * 1.7), 0.42 + 0.06 * Math.sin(t * 1.7), -0.5); c.stroke();
  c.fillStyle = '#17112e'; c.beginPath(); c.moveTo(-0.32, 0.02); c.bezierCurveTo(-0.34, -0.36, -0.16, -0.6, 0, -0.6); c.bezierCurveTo(0.16, -0.6, 0.34, -0.36, 0.32, 0.02); c.fill();
  c.translate(look * 0.05, 0); ell(c, 0, -0.68, 0.25, 0.21, '#17112e');
  for (const q of [-1, 1]) tri(c, [[q * 0.06, -0.84], [q * 0.2, -1.04], [q * 0.25, -0.68]], '#17112e');
  const bl = t % 4.2 < 0.13 ? 0.12 : 1;
  for (const q of [-0.1, 0.1]) { ell(c, q, -0.7, 0.058, 0.064 * bl, '#ffe14d'); ell(c, q + look * 0.028, -0.695, 0.018, 0.05 * bl, '#17112e'); }
  c.restore();
  // Miu me djathë
  const dir = Math.cos(t * 0.55) >= 0 ? 1 : -1;
  c.save(); c.translate(mousex, base - u * 0.012); c.scale(dir * u * 0.2, u * 0.2);
  const s = Math.sin(t * 18); c.strokeStyle = '#f2a0ae'; c.lineWidth = 0.05;
  c.beginPath(); c.moveTo(-0.28, -0.16); c.bezierCurveTo(-0.5, -0.1, -0.55, -0.36 + s * 0.05, -0.75, -0.24); c.stroke();
  for (const [x, q] of [[-0.18, 1], [-0.05, -1], [0.12, 1], [0.22, -1]]) ell(c, x + s * 0.05 * q, -0.04, 0.06, 0.045, '#f2a0ae');
  ell(c, 0, -0.2, 0.32, 0.19, '#8b9ab6'); ell(c, 0.29, -0.27, 0.19, 0.145, '#a3b1ca', 0.2); ell(c, 0.18, -0.42, 0.12, 0.12, '#5d6b85'); ell(c, 0.18, -0.42, 0.08, 0.08, '#f2a0ae');
  ell(c, 0.36, -0.3, 0.03, 0.034, '#1b2030'); ell(c, 0.48, -0.24, 0.032, 0.028, '#e8587a');
  c.translate(-0.06, -0.52); c.rotate(-0.08 + s * 0.03); c.scale(0.8, 0.8); cheese(c); c.restore();
}
export function paint(cv, px, fn) { // figurë në një canvas të vogël (ikona në menu)
  const d = Math.min(3, globalThis.devicePixelRatio || 1); cv.width = cv.height = px * d; cv.style.width = cv.style.height = px + 'px';
  const c = cv.getContext('2d'); c.scale(px * d, px * d); c.translate(0.5, 0.5); fn(c); return cv;
}
