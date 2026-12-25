// Dyqani: „Pa reklama", Paketa fillestare dhe dhurata e ditës. Pagesat i kryen Google Play.
import { registerPlugin } from '@capacitor/core';
import { ANDROID, DEMO } from './ads.js';
import { PRODUCTS } from './config.js';
export const SHOP = ANDROID || DEMO, NO_ADS = PRODUCTS.noAds, STARTER = PRODUCTS.starter, SPARES = 5;
const Pay = ANDROID ? registerPlugin('NativePurchases') : null, inapp = { productType: 'inapp' };
let save, changed, prices = {}; const demo = new Set();
export const setup = (s, f) => { save = s; changed = f; };
export const owns = id => save.own.includes(id);
export const price = id => prices[id] || '';
const paid = p => p.purchaseState === '1'; // 2 = pagesë në pritje
function set(ids) {
  save.own = [NO_ADS, STARTER].filter(i => ids.includes(i));
  if (owns(STARTER) && !save.starter) { save.starter = true; save.spare += SPARES; } // jetët jepen një herë
  if (!owns(STARTER)) for (const w of ['r', 'c']) { const l = save.look[w]; if (l.sp === 7) { l.sp = 0; l.col = 0; } if (l.hat === 'horns') l.hat = 'none'; }
  changed();
}
export async function sync() { // e vërteta është te Google Play: kthen blerjet pas instalimit, heq ato të rimbursuara
  if (DEMO) { prices = { [NO_ADS]: '2,99 €', [STARTER]: '1,99 €' }; set([...demo, ...save.own]); return true; }
  if (!Pay) return false;
  try { const r = await Pay.getProducts({ productIdentifiers: [NO_ADS, STARTER], ...inapp }); for (const p of r.products) prices[p.identifier] = p.priceString; } catch { /* pa çmime: butoni mbetet i fikur */ }
  try { const r = await Pay.getPurchases(inapp); set(r.purchases.filter(paid).map(p => p.productIdentifier)); return true; } catch { return false; } // pa lidhje: mbaj ato që di
}
export async function buy(id) { // 'ok' | 'wait' | 'no'
  if (DEMO) { demo.add(id); set([...save.own, id]); return 'ok'; }
  try { const t = await Pay.purchaseProduct({ productIdentifier: id, ...inapp, quantity: 1 }); if (paid(t)) { set([...save.own, id]); return 'ok'; } return 'wait'; } catch { await sync(); return owns(id) ? 'ok' : 'no'; }
}
export async function restore() { if (Pay) try { await Pay.restorePurchases(); } catch { /* sync e provon vetë */ } return sync(); }
if (Pay) Promise.resolve(Pay.addListener('transactionUpdated', () => sync())).catch(() => {}); // p.sh. pagesa në pritje u krye
