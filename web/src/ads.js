// Reklamat. Poki përdor SDK-në e vet; në Android përdoret AdMob; versioni „demo" tregon reklama të shtirura.
import { Capacitor, registerPlugin } from '@capacitor/core';
import * as snd from './audio.js';
import { ADMOB } from './config.js';
export const POKI = __POKI__, DEMO = __DEMO__, ANDROID = !POKI && Capacitor.getPlatform() === 'android';
export const ADS = POKI || DEMO || ANDROID; // ku shfaqen butonat „Reklamë: ..."
const sdk = () => (POKI ? window.PokiSDK : null);
let ok = false, playing = false, starts = 0, lastFull = Date.now(), free = () => false, levels = () => 0; export let busy = false, privacy = false;
export function rules(o) { free = o.free; levels = o.levels; }

// ---------- AdMob (Android)
const AdMob = ANDROID ? registerPlugin('AdMob') : null; let full = false, rew = null;
const opt = id => ({ adId: id, isTesting: ADMOB.testing });
const note = (w, e) => console.info('reklama:', w, e?.message || e || ''); // shihet te Logcat
const loadFull = () => AdMob.prepareInterstitial(opt(ADMOB.interstitial)).then(() => { full = true; }, e => { full = false; note('mes niveleve nuk u ngarkua', e); });
const loadReward = () => (rew ||= AdMob.prepareRewardVideoAd(opt(ADMOB.rewarded)).then(() => { note('me shpërblim gati'); return true; }, e => { rew = null; note('me shpërblim nuk u ngarkua', e); return false; }));
// Pret derisa reklama të mbyllet vërtet, jo vetëm derisa të fillojë
async function native(call, ended, got) {
  const hs = []; let won = false, end; const done = new Promise(r => { end = r; });
  for (const e of ended) hs.push(await AdMob.addListener(e, () => end()));
  if (got) hs.push(await AdMob.addListener(got, () => { won = true; }));
  call().catch(e => { note('shfaqja', e); /* mbyllur para kohe: ngjarja e mbylljes vjen veç */ }); await done; await new Promise(r => setTimeout(r, 60)); hs.forEach(h => h.remove()); return won;
}
let starting = null; const startAdMob = () => (starting ||= boot().finally(() => { if (!ok) starting = null; })); // nëse dështon (p.sh. pa internet), provohet sërish kur lojtari kërkon reklamë
async function boot() {
  try {
    let c = await AdMob.requestConsentInfo(); if (c.status === 'REQUIRED' && c.isConsentFormAvailable) c = await AdMob.showConsentForm();
    privacy = c.privacyOptionsRequirementStatus === 'REQUIRED'; note('pëlqimi', `${c.status}, lejohet: ${c.canRequestAds}`); if (!c.canRequestAds) return;
    await AdMob.initialize({ initializeForTesting: ADMOB.testing, maxAdContentRating: 'Teen' }); ok = true; loadReward(); if (!free()) loadFull();
  } catch (e) { note('nisja', e); /* pa internet: loja vazhdon pa reklama */ }
}
export const privacyForm = () => AdMob?.showPrivacyOptionsForm().catch(() => {});
// ---------- Reklama e shtirur për provë
const fake = reward => new Promise(res => {
  const d = document.createElement('div'); d.id = 'fakead'; let s = reward ? 4 : 2; const b = document.createElement('button'), p = document.createElement('p'); p.textContent = 'REKLAMË PROVE'; b.textContent = String(s); d.append(p, b); document.body.append(d);
  const x = document.createElement('button'); x.className = 'x'; x.textContent = '✕'; if (reward) d.append(x); const out = v => { clearInterval(t); d.remove(); res(v); }; x.onclick = () => out(false);
  const t = setInterval(() => { if (--s > 0) { b.textContent = String(s); return; } clearInterval(t); b.textContent = 'OK'; b.onclick = () => out(true); }, 1000);
});
// ---------- E përbashkët
export async function init() { if (DEMO) { ok = true; return; } if (ANDROID) { startAdMob(); return; } if (!sdk()) return; try { await sdk().init(); ok = true; } catch { /* loja vazhdon edhe pa SDK */ } }
export function loaded() { if (POKI && ok) sdk().gameLoadingFinished(); }
export function gameplay(on) { if (!POKI || !ok || busy || on === playing) return; playing = on; if (on) sdk().gameplayStart(); else sdk().gameplayStop(); }
async function show(reward) {
  if (ANDROID && !ok && reward && !busy) { await Promise.race([startAdMob(), new Promise(q => setTimeout(q, 10000))]); if (!ok) return null; }
  if (!ok || busy) return false; gameplay(false); busy = true; document.body.classList.add('adon'); let r = false;
  try {
    if (POKI) r = await sdk()[reward ? 'rewardedBreak' : 'commercialBreak'](() => snd.mute(true));
    else if (DEMO) { snd.mute(true); r = await fake(reward); }
    else if (reward) { if (await Promise.race([loadReward(), new Promise(q => setTimeout(q, 15000, false))])) { snd.mute(true); r = await native(() => AdMob.showRewardVideoAd(), ['onRewardedVideoAdDismissed', 'onRewardedVideoAdFailedToShow'], 'onRewardedVideoAdReward'); rew = null; loadReward(); } else r = null; }
    else { snd.mute(true); full = false; await native(() => AdMob.showInterstitial(), ['interstitialAdDismissed', 'interstitialAdFailedToShow']); loadFull(); }
  } catch { /* pa reklamë */ }
  snd.mute(false); document.body.classList.remove('adon'); busy = false; if (!POKI) lastFull = Date.now(); return r;
}
// Reklama mes niveleve: jo në 5 nivelet e para, jo më shpesh se çdo 3 nisje dhe 90 sekonda, kurrë për kë ka blerë „Pa reklama"
const due = () => ++starts >= 3 && levels() >= 5 && Date.now() - lastFull > (DEMO ? 5e3 : 9e4) && !free() && (DEMO || full);
export function before(go) { if (busy) return; if (!ok || (!POKI && !due())) { go(); return; } starts = 0; show(false).then(go); }
export const again = go => (POKI ? before(go) : go()); // kthimi nga pauza
export const reward = () => show(true); // true = u pa deri në fund, false = u mbyll, null = s'ka reklamë tani
