// Provë në një telefon virtual: hap aplikacionin e vërtetë dhe kontrollon lojën, dyqanin dhe reklamat e provës.
import { execSync } from 'node:child_process';
const sh = c => { try { return execSync(c, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 26 }); } catch (e) { return (e.stdout || '') + (e.stderr || ''); } }, wait = s => new Promise(r => setTimeout(r, s * 1000));
const ID = 'com.erieta.almostcaught', out = []; let bad = false; const ok = (n, v, must = true) => { out.push(`${v ? 'OK' : must ? 'GABIM' : 'vërejtje'}: ${n}`); if (!v && must) bad = true; };
sh('adb logcat -c'); sh(`adb shell am start -W -n ${ID}/.MainActivity`); await wait(25);
const pid = sh(`adb shell pidof ${ID}`).trim(); ok('aplikacioni hapet dhe qëndron hapur', !!pid);
let ws, n = 0; const wt = new Map();
async function link() { sh(`adb forward tcp:9333 localabstract:webview_devtools_remote_${pid}`); const l = await (await fetch('http://127.0.0.1:9333/json')).json(); ws = new WebSocket(l.find(x => x.type === 'page' && /localhost/.test(x.url)).webSocketDebuggerUrl); ws.onmessage = e => { const m = JSON.parse(e.data); wt.get(m.id)?.(m.result); }; await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; }); }
const js = x => Promise.race([new Promise(r => { const id = ++n; wt.set(id, m => r(m?.result?.value ?? m?.exceptionDetails?.text)); ws.send(JSON.stringify({ id, method: 'Runtime.evaluate', params: { expression: x, returnByValue: true, awaitPromise: true } })); }), wait(10).then(() => 'pa përgjigje')]);
const top = () => sh('adb shell dumpsys activity activities').match(/(?:topResumedActivity|mResumedActivity)[^\n]*/)?.[0] || '';
const vis = q => js(`(e=>!!e&&!e.hidden&&e.getBoundingClientRect().width>0)(document.querySelector('${q}'))`), click = q => js(`document.querySelector('${q}').click()`);
try {
  await link(); out.push('WebView: ' + (await js('navigator.userAgent')).match(/Chrome\/\d+/)?.[0] + ', titulli: ' + await js('document.title'));
  ok('platforma është android', await js('Capacitor.getPlatform()') === 'android'); ok('butoni Luaj', await vis('#bPlay')); ok('dyqani shfaqet', await vis('#bShop')); ok('„Luaj online" fshihet pa server', !(await vis('#bOnline')));
  await click('#bShop'); await wait(3); out.push('çmimet: ' + await js(`[...document.querySelectorAll('.offer .btn')].map(b=>b.textContent).join(' | ')`));
  ok('butoni i reklamës', await vis('.day .btn.ad')); await click('.day .btn.ad'); await wait(14); const a = top(); ok('reklama e provës hapet', /AdActivity/.test(a), false); out.push('ekrani: ' + a.slice(-90).trim(), 'njoftimi: ' + await js(`document.querySelector('#toast').textContent`));
  if (/AdActivity/.test(a)) { await wait(32); sh('adb shell input keyevent 4'); await wait(3); if (/AdActivity/.test(top())) { sh('adb shell input tap 1010 130'); await wait(3); } out.push('pas mbylljes: ' + top().slice(-70).trim(), 'dhurata: ' + await js(`document.querySelector('.day').textContent`)); if (/AdActivity/.test(top())) { sh(`adb shell am force-stop ${ID}`); } }
} catch (e) { ok('lidhja me lojën: ' + e.message, false); }
sh(`adb shell am force-stop ${ID}`); sh(`adb shell am start -W -n ${ID}/.MainActivity`); await wait(12);
try { const p2 = sh(`adb shell pidof ${ID}`).trim(); sh(`adb forward tcp:9333 localabstract:webview_devtools_remote_${p2}`); const l = await (await fetch('http://127.0.0.1:9333/json')).json(); ws = new WebSocket(l.find(x => x.type === 'page' && /localhost/.test(x.url)).webSocketDebuggerUrl); ws.onmessage = e => { const m = JSON.parse(e.data); wt.get(m.id)?.(m.result); }; await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  await click('#bPlay'); await wait(3); ok('niveli nis', await js(`document.querySelector('#game').classList.contains('on')`)); for (const s of ['540 1200 900 1200', '540 1200 540 700', '540 1200 200 1200']) { sh(`adb shell input swipe ${s} 120`); await wait(1); } ok('aplikacioni i mbijeton lojës', sh(`adb shell pidof ${ID}`).trim() === p2);
} catch (e) { ok('rihapja: ' + e.message, false); }
const log = sh('adb logcat -d'), crash = log.split('\n').filter(l => /FATAL EXCEPTION|Capacitor\/Console.*Uncaught/.test(l)).slice(0, 6); ok('pa rrëzime në regjistër', !crash.length); out.push(...crash.map(l => l.slice(0, 260)), ...log.split('\n').filter(l => /Ads +:|UserMessagingPlatform|BillingClient/.test(l)).slice(-10).map(l => l.slice(31, 240)));
console.log(out.join('\n')); console.log(`::${bad ? 'error' : 'notice'} title=Prova në Android::${out.join('\n').replace(/%/g, '%25').replace(/\r/g, '').replace(/\n/g, '%0A')}`); process.exit(bad ? 1 : 0);
