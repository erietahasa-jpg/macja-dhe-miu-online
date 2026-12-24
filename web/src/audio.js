// Tinguj dhe muzikë të krijuara me kod: asnjë skedar audio, asnjë e drejtë autori e të tretëve.
let ac, master, mus, next = 0, step = 0, timer = null, opts = { sound: true, music: true };
let muted = false;
export function mute(on) { muted = on; if (on) ac?.suspend?.(); else if (ac) ac.resume(); }
export function unlock() {
  if (muted) return;
  try {
    if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.connect(ac.destination); mus = ac.createGain(); mus.gain.value = 0.35; mus.connect(master); }
    if (ac.state !== 'running') ac.resume();
  } catch { /* pa zë */ }
}
export function configure(o) { opts = o; if (!o.music) stopMusic(); }
export function suspend() { ac?.suspend?.(); }
function tone(f, t, d, v = 0.2, type = 'triangle', f2, out = master) {
  const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g).connect(out); o.start(t); o.stop(t + d + 0.02);
}
const FX = {
  cheese: (t, n = 0) => { const k = 2 ** (Math.min(n, 9) * 2 / 12); tone(880 * k, t, 0.09, 0.16); tone(1318 * k, t + 0.06, 0.12, 0.16); },
  near: t => tone(400, t, 0.18, 0.14, 'sine', 900),
  star: (t, n = 0) => tone([784, 988, 1318][n], t, 0.4, 0.2),
  open: t => [523, 659, 784, 1046].forEach((f, i) => tone(f, t + i * 0.08, 0.22, 0.16)),
  pepper: t => tone(300, t, 0.35, 0.14, 'sawtooth', 1200),
  milk: t => { tone(520, t, 0.25, 0.16, 'sine', 260); tone(390, t + 0.18, 0.3, 0.16, 'sine', 200); },
  tunnel: t => tone(700, t, 0.22, 0.18, 'sine', 140),
  alert: t => { tone(620, t, 0.12, 0.09, 'square', 760); },
  caught: t => { tone(700, t, 0.16, 0.16, 'sawtooth', 950); tone(950, t + 0.15, 0.4, 0.16, 'sawtooth', 260); },
  won: t => [659, 784, 988, 1318, 1568].forEach((f, i) => tone(f, t + i * 0.1, 0.35, 0.17)),
  lost: t => [440, 392, 330, 247].forEach((f, i) => tone(f, t + i * 0.18, 0.4, 0.16)),
  tap: t => tone(520, t, 0.06, 0.1),
};
export function sfx(n, v) { if (ac && opts.sound && FX[n] && ac.state === 'running') FX[n](ac.currentTime + 0.005, v); }
// Melodi origjinale në ritëm 7/8
const N = m => 440 * 2 ** ((m - 69) / 12), _ = 0;
const LEAD = [69, _, 71, 72, _, 76, _, 74, _, 72, 71, _, 69, _, 68, _, 69, 71, _, 72, _, 71, _, _, 69, _, _, _, 72, _, 74, 76, _, 79, _, 77, _, 76, 74, _, 72, _, 71, _, 72, 74, _, 71, _, 69, _, _, 69, _, _, _];
const BASS = [45, 45, 52, 50, 48, 50, 52, 45];
export function startMusic() {
  if (!ac || !opts.music || timer) return;
  next = ac.currentTime + 0.1; step = 0;
  timer = setInterval(() => {
    if (ac.state !== 'running') { next = Math.max(next, ac.currentTime + 0.1); return; }
    if (next < ac.currentTime) next = ac.currentTime + 0.05;
    while (next < ac.currentTime + 0.35) {
      const n = LEAD[step % LEAD.length], b = BASS[((step / 7) | 0) % BASS.length], k = step % 7;
      if (n) tone(N(n), next, 0.24, 0.16, 'triangle', 0, mus);
      if (k === 0) tone(N(b), next, 0.4, 0.3, 'sine', 0, mus);
      if (k === 3 || k === 5) tone(N(b + 12), next, 0.16, 0.13, 'triangle', 0, mus);
      next += 0.165; step++;
    }
  }, 100);
}
export function stopMusic() { clearInterval(timer); timer = null; }
