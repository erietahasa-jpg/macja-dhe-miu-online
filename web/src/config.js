// Adresa e serverit të lojës online, p.sh. 'wss://macja-dhe-miu.onrender.com'.
// Bosh = loja online punon vetëm në faqen e lojës në Claude; në telefon del një njoftim.
// Mund të jepet edhe gjatë ndërtimit: GAME_SERVER=wss://... npm run build
// 'self' = lojën e jep vetë serveri, pra lidhu me të njëjtën adresë
export const SERVER = __SERVER__ === 'self' ? location.origin.replace(/^http/, 'ws') : __SERVER__ || '';
// Në portale, loja online dhe renditja botërore shfaqen vetëm kur ka server
export const ONLINE = !__POKI__ || !!SERVER;
