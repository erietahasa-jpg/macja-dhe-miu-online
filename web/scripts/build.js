// npm run build → www/ (për Capacitor) dhe dist/almost-caught.html (një skedar i vetëm për shfletuesin)
import { build } from 'esbuild';
import fs from 'node:fs';
const dev = process.argv.includes('--dev'), poki = process.argv.includes('--poki'), online = process.argv.includes('--online'), demo = process.argv.includes('--demo'); // --demo: reklama dhe blerje të shtirura, për provë
const out = poki ? 'dist/poki' : online ? '../server/public' : demo ? 'dist/demo' : 'www'; fs.mkdirSync(out, { recursive: true }); fs.mkdirSync('dist', { recursive: true });
// Politika e privatësisë dhe kushtet: nga dyqanet/ te loja dhe te serveri, me emailin nga src/config.js
const MAIL = fs.readFileSync('src/config.js', 'utf8').match(/CONTACT = '([^']*)'/)[1], legal = { sq: '', en: '' };
for (const f of ['privatesia', 'kushtet']) {
  const h = fs.readFileSync(`../dyqanet/${f}.html`, 'utf8').replaceAll('{{EMAIL}}', MAIL ? `<a href="mailto:${MAIL}">${MAIL}</a>` : ''), [a, b] = h.split('<body>')[1].split('</body>')[0].split('<hr>');
  legal.sq += a.replace(/<a href="kushtet.html">(.*?)<\/a>/g, '$1'); legal.en += b.replace(/<a href="kushtet.html">(.*?)<\/a>/g, '$1'); if (MAIL && (online || (!poki && !demo))) fs.writeFileSync(`${out}/${f}.html`, h);
}
if (!MAIL && !poki) console.log('KUJDES: vendos CONTACT te src/config.js para Google Play');
await build({ entryPoints: ['src/main.js'], bundle: true, minify: !dev, outfile: out + '/app.js', format: 'iife', target: ['es2020', 'safari15'], loader: { '.woff2': 'dataurl' }, define: { __DEV__: String(dev), __ADS_LIVE__: String(process.env.ADS_LIVE === '1' && !dev && !poki && !online && !demo), __LEGAL__: JSON.stringify(MAIL && !poki ? legal : null), __POKI__: String(poki), __DEMO__: String(demo), __SERVER__: JSON.stringify(online ? 'self' : process.env.GAME_SERVER || '') } });
let html = fs.readFileSync('src/index.html', 'utf8');
if (poki) { // versioni për poki.com: emër anglisht dhe SDK-ja e tyre
  html = html.replace('<html lang="sq">', '<html lang="en">').replace(/<title>.*<\/title>/, '<title>Almost Caught</title>').replace(/<meta name="claude:search"[^>]*>\n/, '').replace('<link rel="stylesheet"', '<script src="https://game-cdn.poki.com/scripts/v2/poki-sdk.js"></script>\n<link rel="stylesheet"');
  fs.writeFileSync(out + '/index.html', html); console.log('U ndërtua: ' + out); process.exit(0);
}
if (online) { fs.writeFileSync(out + '/index.html', html.replace(/<meta name="claude:search"[^>]*>\n/, '<meta name="robots" content="noindex">\n')); console.log('U ndërtua: server/public'); process.exit(0); }
fs.writeFileSync(out + '/index.html', html);
const js = fs.readFileSync(out + '/app.js', 'utf8').replace(/<\/script/gi, '<\\/script'), css = fs.readFileSync(out + '/app.css', 'utf8');
fs.writeFileSync(demo ? 'dist/prova-e-dyqanit.html' : 'dist/almost-caught.html', html.replace('<link rel="stylesheet" href="app.css">', () => `<style>${css}</style>`).replace('<script src="app.js"></script>', () => `<script>${js}</script>`));
console.log('U ndërtua: www/ dhe dist/almost-caught.html');
