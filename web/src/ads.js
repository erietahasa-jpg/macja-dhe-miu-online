// Lidhja me Poki. Në versionet e tjera (__POKI__ = false) çdo funksion kalon pa bërë asgjë.
import * as snd from './audio.js';
export const POKI = __POKI__;
const sdk = () => (POKI ? window.PokiSDK : null);
let ok = false, playing = false; export let busy = false;
export async function init() { if (!sdk()) return; try { await sdk().init(); ok = true; } catch { /* loja vazhdon edhe pa SDK */ } }
export function loaded() { if (ok) sdk().gameLoadingFinished(); }
// Thirret në çdo kuadër; dërgon ngjarjen vetëm kur gjendja ndryshon
export function gameplay(on) { if (!ok || busy || on === playing) return; playing = on; if (on) sdk().gameplayStart(); else sdk().gameplayStop(); }
async function show(kind) {
  if (!ok || busy) return false; gameplay(false); busy = true; document.body.classList.add('adon'); let r = false;
  try { r = await sdk()[kind](() => snd.mute(true)); } catch { /* pa reklamë */ }
  snd.mute(false); document.body.classList.remove('adon'); busy = false; return r;
}
export function before(go) { if (!ok) { go(); return; } if (!busy) show('commercialBreak').then(go); } // para se lojtari të kthehet në lojë
export const reward = () => show('rewardedBreak').then(r => r === true);
