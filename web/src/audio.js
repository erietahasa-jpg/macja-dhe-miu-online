// Tinguj dhe muzikë të krijuara me kod: asnjë skedar audio, asnjë e drejtë autori e të tretëve.
let ac, master, mus, fxg, next = 0, step = 0, timer = null, opts = { sound: true, music: true, vm: 0.7, vs: 0.8, song: 0, fx: 0, mute: false };
let muted = false;
export function mute(on) { muted = on; if (on) ac?.suspend?.(); else if (ac && !opts.mute) ac.resume(); }
export function unlock() {
  if (muted || opts.mute) return;
  try {
    if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.connect(ac.destination); mus = ac.createGain(); mus.connect(master); fxg = ac.createGain(); fxg.connect(master); level(); }
    if (ac.state !== 'running') ac.resume();
  } catch { /* pa zë */ }
}
const level = () => { if (ac) { mus.gain.value = 0.7 * opts.vm ** 1.5; fxg.gain.value = 1.4 * opts.vs ** 1.5; } };
export function configure(o) { const song = playing; opts = o; level(); if (o.mute) ac?.suspend?.(); else unlock(); if (!o.music || (timer && song !== o.song)) stopMusic(); }
export function suspend() { ac?.suspend?.(); }
function tone(f, t, d, v = 0.2, type = 'triangle', f2, out = fxg) {
  if (out === fxg && opts.fx) { type = opts.fx === 1 ? 'square' : 'sine'; v *= opts.fx === 1 ? 0.55 : 1.25; if (opts.fx === 2) d *= 1.4; }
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
  power: t => [523, 784, 1175].forEach((f, i) => tone(f, t + i * 0.06, 0.25, 0.17, 'triangle', f * 1.3)),
  saved: t => { tone(1200, t, 0.3, 0.17, 'sine', 600); tone(900, t + 0.12, 0.4, 0.15, 'sine', 1500); },
  key: t => [988, 1318, 1760].forEach((f, i) => tone(f, t + i * 0.07, 0.25, 0.16)),
  tap: t => tone(520, t, 0.06, 0.1),
};
export function sfx(n, v) { if (ac && opts.sound && FX[n] && ac.state === 'running') FX[n](ac.currentTime + 0.005, v); }
// Tri melodi origjinale: [melodia, basi, hapa për masë, zgjatja e hapit, tingulli]
const N = m => 440 * 2 ** ((m - 69) / 12), _ = 0;
const SONGS = [
  [[69, _, 71, 72, _, 76, _, 74, _, 72, 71, _, 69, _, 68, _, 69, 71, _, 72, _, 71, _, _, 69, _, _, _, 72, _, 74, 76, _, 79, _, 77, _, 76, 74, _, 72, _, 71, _, 72, 74, _, 71, _, 69, _, _, 69, _, _, _], [45, 45, 52, 50, 48, 50, 52, 45], 7, 0.165, 'triangle', [3, 5]],
  [[76, _, _, 72, _, _, 74, _, 71, _, _, _, 72, _, _, 69, _, _, 71, _, 67, _, _, _, 69, _, _, 72, _, _, 76, _, 74, _, _, _, 72, _, 71, _, _, _, 69, _, _, _, _, _], [45, 43, 41, 43, 45, 48, 40, 45], 6, 0.27, 'sine', [2, 4]],
  [[72, _, 76, _, 79, 79, 76, _, 77, _, 74, _, 71, _, 74, _, 72, _, 76, _, 79, _, 84, _, 83, 81, 79, 77, 76, _, _, _, 81, _, 77, _, 72, 72, 77, _, 79, _, 76, _, 72, _, 76, _, 74, 76, 77, 74, 71, _, 74, _, 72, _, 67, _, 72, _, _, _], [48, 43, 48, 43, 53, 48, 43, 48], 8, 0.135, 'triangle', [2, 4, 6]],
];
let playing = 0;
export function startMusic() {
  if (!ac || !opts.music || opts.mute || timer) return;
  playing = opts.song; const [lead, bass, bar, len, wave, off] = SONGS[playing] || SONGS[0]; next = ac.currentTime + 0.1; step = 0;
  timer = setInterval(() => {
    if (ac.state !== 'running') { next = Math.max(next, ac.currentTime + 0.1); return; }
    if (next < ac.currentTime) next = ac.currentTime + 0.05;
    while (next < ac.currentTime + 0.35) {
      const n = lead[step % lead.length], b = bass[((step / bar) | 0) % bass.length], k = step % bar;
      if (n) tone(N(n), next, len * 1.5, 0.16, wave, 0, mus);
      if (k === 0) tone(N(b), next, len * 2.4, 0.3, 'sine', 0, mus);
      if (off.includes(k)) tone(N(b + 12), next, len, 0.13, 'triangle', 0, mus);
      next += len; step++;
    }
  }, 100);
}
export function stopMusic() { clearInterval(timer); timer = null; }
