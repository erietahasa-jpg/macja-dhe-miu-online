// Fuqitë: ikonat, sasitë dhe zgjedhja e lojtarit.
import { POWERS } from './engine.js';
import { ell, tri } from './art.js';
export { POWERS };
const COL = { hide: ['#7b5cd6', '#4a2fa0'], speed: ['#ffb21e', '#c97a00'], slow: ['#2fa89a', '#14695f'], freeze: ['#4fb2f0', '#1f6fae'], magnet: ['#ee3d55', '#9c1b30'], jump: ['#5fc04d', '#2f7a2a'], shield: ['#5b7fe6', '#2c479c'] };
export const powCol = k => COL[k][0];
export function power(c, k) {
  const [a, b] = COL[k], W = '#fff'; ell(c, 0, 0.03, 0.48, 0.47, b); ell(c, 0, -0.01, 0.47, 0.46, a); ell(c, -0.12, -0.24, 0.17, 0.09, '#ffffff38', -0.5); c.strokeStyle = c.fillStyle = W; c.lineWidth = 0.075; c.lineCap = c.lineJoin = 'round'; c.beginPath();
  if (k === 'hide') { c.moveTo(-0.22, 0.26); c.lineTo(-0.22, -0.04); c.arc(0, -0.04, 0.22, Math.PI, 0); c.lineTo(0.22, 0.26); c.lineTo(0.11, 0.17); c.lineTo(0, 0.26); c.lineTo(-0.11, 0.17); c.closePath(); c.fill(); for (const x of [-0.08, 0.08]) ell(c, x, -0.03, 0.04, 0.055, b); }
  if (k === 'speed') tri(c, [[0.08, -0.3], [-0.19, 0.05], [-0.02, 0.05], [-0.08, 0.3], [0.19, -0.06], [0.02, -0.06]], W);
  if (k === 'slow') { for (let i = 0; i < 26; i++) { const r = 0.02 + i * 0.0068, q = i * 0.42; c.lineTo(-0.03 + Math.cos(q) * r, -0.02 + Math.sin(q) * r); } c.stroke(); c.beginPath(); c.moveTo(-0.24, 0.2); c.lineTo(0.18, 0.2); c.quadraticCurveTo(0.28, 0.18, 0.24, 0.02); c.lineTo(0.28, -0.1); c.moveTo(0.24, 0.02); c.lineTo(0.19, -0.09); c.stroke(); }
  if (k === 'freeze') { for (let i = 0; i < 6; i++) { const q = i * Math.PI / 3, x = Math.cos(q), y = Math.sin(q); c.moveTo(0, 0); c.lineTo(x * 0.29, y * 0.29); for (const s of [-0.5, 0.5]) { c.moveTo(x * 0.17, y * 0.17); c.lineTo(x * 0.17 + Math.cos(q + s) * 0.11, y * 0.17 + Math.sin(q + s) * 0.11); } } c.lineWidth = 0.05; c.stroke(); }
  if (k === 'magnet') { c.lineWidth = 0.13; c.lineCap = 'butt'; c.moveTo(-0.17, -0.22); c.lineTo(-0.17, 0.03); c.arc(0, 0.03, 0.17, Math.PI, 0, true); c.lineTo(0.17, -0.22); c.stroke(); c.fillStyle = b; c.fillRect(-0.235, -0.23, 0.13, 0.1); c.fillRect(0.105, -0.23, 0.13, 0.1); }
  if (k === 'jump') { c.setLineDash([0.06, 0.1]); c.moveTo(-0.25, 0.2); c.quadraticCurveTo(-0.04, -0.46, 0.17, 0.02); c.stroke(); c.setLineDash([]); tri(c, [[0.04, -0.03], [0.3, -0.05], [0.2, 0.2]], W); }
  if (k === 'shield') { c.moveTo(0, -0.28); c.lineTo(0.23, -0.19); c.quadraticCurveTo(0.24, 0.15, 0, 0.29); c.quadraticCurveTo(-0.24, 0.15, -0.23, -0.19); c.closePath(); c.fill(); c.strokeStyle = a; c.beginPath(); c.moveTo(-0.1, 0); c.lineTo(-0.02, 0.09); c.lineTo(0.12, -0.09); c.stroke(); }
}
export const freshPow = () => ({ n: { hide: 0, speed: 1, slow: 0, freeze: 0, magnet: 1, jump: 0, shield: 1 }, eq: ['shield', 'speed', 'magnet'], free: '', week: '' });
