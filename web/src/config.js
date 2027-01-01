// Adresa e serverit të lojës online, p.sh. 'wss://macja-dhe-miu.onrender.com'.
// Bosh = loja online punon vetëm në faqen e lojës në Claude; në telefon fshihet.
// Mund të jepet edhe gjatë ndërtimit: GAME_SERVER=wss://... npm run build
// 'self' = lojën e jep vetë serveri, pra lidhu me të njëjtën adresë
export const SERVER = __SERVER__ === 'self' ? location.origin.replace(/^http/, 'ws') : __SERVER__ || '';
// Në portale, loja online dhe renditja botërore shfaqen vetëm kur ka server
export const ONLINE = !!SERVER || (!__POKI__ && !globalThis.Capacitor?.isNativePlatform?.()); // në telefon pa server, butoni fshihet që të mos japë gabim
// Emaili që shohin lojtarët te politika e privatësisë dhe kushtet. Bosh = rreshti „Privatësia dhe kushtet" fshihet. I DETYRUESHËM para Google Play.
export const CONTACT = '';

// ---------- Fitimi (vetëm Android)
// Reklamat e vërteta hyjnë vetëm kur ndërtohet me ADS_LIVE=1 (skedari .aab për Google Play).
// Çdo ndërtim tjetër përdor ID-të zyrtare të provës së Google, që nuk paguajnë dhe nuk rrezikojnë llogarinë.
// ID-ja e aplikacionit është te AndroidManifest.xml.
export const ADMOB = __ADS_LIVE__
  ? { testing: false, rewarded: 'ca-app-pub-4698115342613986/4961426758', interstitial: 'ca-app-pub-4698115342613986/2164495149' }
  : { testing: true, rewarded: 'ca-app-pub-3940256099942544/5224354917', interstitial: 'ca-app-pub-3940256099942544/1033173712' };
// Krijo të njëjtat ID te Play Console → Monetize → One-time products. Çmimin e vendos atje.
export const PRODUCTS = { noAds: 'pa_reklama', starter: 'paketa_fillestare' };
