# Almost Caught (Gati të kapa): udhëzues

Emri përkthehet në 8 gjuhë. Ndryshoje te `web/src/title.js`, pastaj `npm run sync`.

| Dosja | Çfarë ka |
|---|---|
| `web/` | Loja në JavaScript + projektet Android dhe iOS (Capacitor) |
| `unity/` | E njëjta lojë në Unity 6 (C#) |
| `server/` | Serveri i vogël për lojën online (Node.js) |
| `dyqanet/` | Ikona, pamjet e ekranit, tekstet dhe politika e privatësisë |
| `.github/` | Ndërtimi automatik në GitHub |

**Publiko vetëm njërin version.** Të dy kanë të njëjtin identifikues, `com.erieta.almostcaught`. Identifikuesi nuk ndryshohet dot pas publikimit, prandaj vendose para ngarkimit të parë. Rekomandohet versioni web: është më i plotë dhe më i provuar.

## 1. Provoje
Hap `web/dist/almost-caught.html` në shfletues. Lëviz me shigjeta ose duke rrëshqitur gishtin.

## 2. Android (web)
Duhen Node 22+ dhe Android Studio.
```
cd web
npm install
npm run android
```
Në Android Studio shtyp ▶ për ta provuar në telefon.

**Pa Android Studio:** ngarko gjithë dosjen në një depo GitHub → *Actions → Ndërtimi → Run workflow*. Skedari APK shkarkohet te *Artifacts*.

### Çelësi i nënshkrimit (një herë)
```
cd web/android
keytool -genkeypair -v -keystore release.keystore -alias macja -keyalg RSA -keysize 2048 -validity 10000
```
Krijo `web/android/keystore.properties`:
```
storeFile=release.keystore
storePassword=FJALËKALIMI
keyAlias=macja
keyPassword=FJALËKALIMI
```
Ruaje çelësin dhe fjalëkalimin në një vend të sigurt. Mos i ngarko kurrë në GitHub (`.gitignore` i përjashton).

Për ta nënshkruar në GitHub Actions, shto te *Settings → Secrets*: `ANDROID_KEYSTORE_BASE64` (`base64 -w0 release.keystore`), `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`.
Në Windows (PowerShell), teksti për `ANDROID_KEYSTORE_BASE64` kopjohet me: `[Convert]::ToBase64String([IO.File]::ReadAllBytes("release.keystore")) | Set-Clipboard`

Çdo ngarkim te dega `android` ndërton APK dhe AAB, pastaj i provon në një telefon virtual (`web/scripts/android-smoke.mjs`): hapjen, dyqanin, një reklamë prove dhe një nivel.

### Skedari për Google Play
```
cd web/android
./gradlew bundleRelease        # Windows: gradlew bundleRelease
```
Rezultati: `app/build/outputs/bundle/release/app-release.aab`

## 3. Google Play
1. Hap llogari zhvilluesi në Play Console (25 $, një herë) dhe verifiko identitetin.
2. *Create app* → plotëso faqen me tekstet dhe pamjet nga `dyqanet/`.
3. Vendos emailin te `CONTACT` në `web/src/config.js`. Pas ndërtimit serveri i jep vetë `/privatesia.html` dhe `/kushtet.html`: linkun e parë vendose te Play Console.
4. Plotëso *App content*: Data safety, mosha, klasifikimi. Përgjigjet janë te `dyqanet/tekstet.md`.
5. Ngarko AAB te *Closed testing*. Llogaritë personale të krijuara pas 13 nëntorit 2023 duhet të kenë **të paktën 12 testues për 14 ditë rresht**. Fto 15–20 veta, që të mos biesh nën 12.
6. Kërko *production access* dhe publiko.

## 4. App Store
Duhen një Mac me Xcode 26 ose më të ri dhe Apple Developer Program (99 $ në vit).
```
cd web
npm install
npm run ios
```
Në Xcode: *Signing & Capabilities* → zgjidh Team → *Product → Archive → Distribute App*. Pastaj plotëso faqen në App Store Connect dhe provoje me TestFlight.

## 5. Unity
1. Unity Hub → *Add project from disk* → dosja `unity/`. Përdor një version Unity 6 me modulet Android dhe/ose iOS. Nëse Hub kërkon version tjetër, zgjidh atë që ke.
2. Menuja **Almost Caught → 1. Konfiguro projektin**. Nëse të njofton për *Active Input Handling*, mbylle dhe hape Unity një herë.
3. Shtyp ▶. Loja ndërtohet vetë me kod, skena mbetet bosh.
4. Për dyqanet: menutë 2, 3 dhe 4. Vendos çelësin te *Project Settings → Player → Publishing Settings*.

Versioni Unity ka vetëm 40 nivelet e para, yjet, zërin dhe dy gjuhët, pa reklama dhe pa dyqan. Përdor të njëjtat figura dhe tabela si versioni web. Nuk ka modalitetin „Pa fund", gjashtë gjuhët e reja, lojën online, turnetë, profilin, renditjen, hartën e niveleve, personazhet dhe çiftet, kombot dhe butonat e lëvizjes në ekran.

## 6. Loja online
Në faqen e lojës në Claude online punon pa server. **Në telefon duhet serveri**, përndryshe butoni tregon se loja online nuk është e disponueshme.

**Prova në kompjuter**
```
cd server && npm install && npm start
cd ../web && GAME_SERVER=ws://localhost:8787 npm run build
npx http-server www          # hap dy dritare
```
**Luaje me miq në shfletues:** serveri jep edhe vetë lojën (`npm run build:online` e vendos te `server/public`). Pas vendosjes në Render, adresa e tij është linku i lojës dhe hapet pa llogari.

**Vendosja në internet (shembull me Render)**
1. Ngarko projektin në GitHub.
2. Në render.com: *New → Blueprint* → zgjidh depon. `render.yaml` i ka gati cilësimet.
3. Merr adresën, p.sh. `macja-dhe-miu.onrender.com`, dhe shkruaje te `web/src/config.js`: `__SERVER__ || 'wss://macja-dhe-miu.onrender.com'`.
4. `npm run sync` dhe ndërto aplikacionin përsëri.

Kontrollo kushtet e planit falas: serverat falas zakonisht flenë kur nuk përdoren, dhe lojtari i parë pret pak. Zgjidh një rajon në Evropë, që lojtarët të kenë pak vonesë. Çdo shërbim tjetër me WebSocket punon me `server/Dockerfile`. Serveri i mban dhomat në memorie, prandaj përdor vetëm një kopje të tij.

Rregullat (koha, pikët, shpejtësia) janë te `web/src/match.js`. Nëse i ndryshon, vendos përsëri edhe serverin.

**Renditja botërore** përdor të njëjtin server dhe ruhet te `renditja.json` në dosjen `DATA_DIR`. Pa disk të përhershëm zbrazet sa herë riniset serveri, prandaj për publikim zgjidh një plan me disk dhe vendos `DATA_DIR`. Serveri i kufizon rritjet e pabesueshme të pikëve, por pikët i llogarit telefoni: një mashtrues i aftë mund t'i ndryshojë.

**Turnetë, misionet dhe medaljet:** vështirësia e kupave është te `cupSpec` në `web/src/generator.js` (pastaj `node scripts/make-cups.js`), kurse misionet, medaljet dhe rangjet te `web/src/meta.js`.

## 7. Gjuhët
Shqip, anglisht, italisht, gjermanisht, frëngjisht, spanjisht, turqisht, greqisht. Tekstet: `web/src/i18n.js` `web/src/i18n-more.js`, `web/src/i18n-meta.js`, `web/src/i18n-shop.js` dhe `web/src/i18n-photo.js`. `npm test` tregon nëse mungon ndonjë tekst. Lëri një folës të gjuhës t'i lexojë para publikimit.

## 8. Reklamat dhe dyqani (Android)
Janë gati me **reklama prove**, që nuk paguajnë. Provoji të gjitha pa telefon te `web/dist/prova-e-dyqanit.html` (`npm run build:demo`).

| Ku | Çfarë |
|---|---|
| Humbe të gjitha jetët | Pas çdo humbjeje, reklamë me zgjedhje: +1 jetë ose +15 sekonda pa u kapur (`EXTRA` te `web/src/main.js`). Jo te Sfida e ditës, që renditja të jetë e barabartë |
| Fitove nivelin | Reklamë me shpërblim: monedha x3 |
| Çdo 5 nivele dhe te „Mënyrat" | Dhoma e thesarit, deri në 3 në ditë |
| Arkat e ditës | Arka e dytë dhe e tretë |
| Dyqani | +40 monedha, deri në 5 në ditë |
| Personazhet | Vish sot një veshje të mbyllur |
| 3 humbje te i njëjti nivel | Kalo nivelin |
| Kundër kohës | +15 sekonda, 2 herë për lojë |
| Mbaron një fuqi gjatë lojës, ose te skeda „Fuqitë" | +1 fuqi, deri në 6 në ditë (`POW_ADS` te `web/src/main.js`). Jo te Sfida e ditës dhe Turneu |
| Ambient i ri (14 herë) | +2 fuqi para nivelit të parë të ambientit, një herë për ambient |
| Fuqia e ditës | Falas +1; me reklamë +2. Çdo ditë një fuqi tjetër |
| Sfida e ditës | Pas fitores së parë: reklamë për ta dyfishuar shpërblimin |
| Mes niveleve | Reklamë e plotë: pas nivelit 5, jo më shpesh se çdo 3 nisje dhe 90 sekonda |
| `pa_reklama` | Heq reklamat mes niveleve. Ato me shpërblim mbeten |
| `paketa_fillestare` | Kalorësi & Dragoi, kapela me brirë, 5 jetë rezervë |

**AdMob**
1. Hap llogari te admob.google.com → *Apps → Add app → Android*.
2. Krijo dy njësi: *Rewarded* dhe *Interstitial*.
3. ID-të janë vendosur: e aplikacionit te `AndroidManifest.xml`, e njësive te `ADMOB` në `web/src/config.js`. GitHub nxjerr APK-në me reklama prove dhe AAB-në me reklamat e vërteta (`ADS_LIVE=1`).
4. Te *Privacy & messaging* krijo mesazhin e pëlqimit për Evropën (GDPR). Loja e shfaq vetë. Loja është 13+: lexo rregullat e Google për përdoruesit nën moshën e pëlqimit.
5. Pas publikimit lidh aplikacionin me faqen e tij në Play dhe vendos `app-ads.txt` në faqen tënde të zhvilluesit.
6. **Mos shtyp kurrë reklamat e tua të vërteta.** Për prova regjistro telefonin si *test device* në AdMob. Përndryshe Google mund të mbyllë llogarinë.

**Blerjet**
1. Te Play Console plotëso profilin e pagesave (llogari tregtari).
2. Ngarko një AAB në *Internal testing*. Pastaj krijo dy *One-time products* me ID-të e tabelës, vendos çmimin (sugjerim: 2,99 € dhe 1,99 €) dhe aktivizoji.
3. Shto emailin tënd te *License testing* që të blesh pa paguar. Provo: blerje, anulim, çinstalim + „Kthe blerjet", rimbursim.

Jetët rezervë ruhen vetëm në telefon. Pas një riinstalimi paketa e jep përsëri dhuratën e 5 jetëve. Për iOS reklamat dhe dyqani janë të fikura.

## 9. Fotoja dhe emri i lojtarit
- *Profili → Ndrysho emrin*: 2–12 shenja. Miqtë e shohin në dhomën me kod; te renditja del nofka e rastit. Fjalët e ndaluara: `web/src/name.js`.
- Te *Profili* shtyp figurën, ose kamerën te *Personazhet*. Fytyra te personazhi hapet pas 10 nivelesh (`NEED` te `web/src/photo.js`).
- Miqtë e shohin vetëm në dhomat me kod, kur loja lidhet me serverin tënd. Nuk del te kundërshtarët e rastit apo te renditja, dhe nuk punon te faqja në Claude.
- „⋯" pranë lojtarit → fshihe ose raportoje. Fotoja e raportuar hiqet menjëherë; serveri ruan vetëm gjurmën e saj te `foto-te-ndaluara.json` (`DATA_DIR`, duhet disk i përhershëm).
- Serveri nuk i kontrollon vetë fotot para se t'i shohin miqtë. Lexo emailin e raportimeve rregullisht.
- Në versionin për Poki fotoja është e fikur.

## 10. Fuqitë dhe Sfida e ditës
- Fuqitë zgjidhen te *Personazhet → Fuqitë* (deri në 3) dhe përdoren te nivelet dhe „Pa fund". Nuk punojnë te turnetë dhe loja online, që gara të jetë e barabartë.
- Fitohen nga fuqia e ditës, nga 3 yje në një nivel, nga Sfida e ditës dhe nga 5 sfida të fituara në një javë.
- Kohëzgjatja: `LAST` te `web/src/engine.js`. Rregullat e shtatë ditëve: `TWIST` te `web/src/generator.js`. Tekstet: `web/src/i18n-world.js`.
- `npm run levels` ruan 100 nivelet e para dhe krijon nivelet 101–150. Nëse i ndryshon pas publikimit, yjet e lojtarëve mbeten te numri i nivelit.

## 11. Ndryshime
- Nivelet: `web/scripts/make-levels.js`, pastaj `npm run levels` dhe `npm test`. Çdo nivel provohet 40 herë nga një lojtar automatik.
- Personazhet, çiftet, kapelat dhe yjet që duhen për secilën: `web/src/chars.js`. Botët dhe tabelat: `web/src/art.js`. Tekstet: `web/src/i18n.js`.
- Për çdo version të ri rrit `versionCode` te `web/android/app/build.gradle` dhe *Build* në Xcode.
- Unity ka figura dhe nivele të eksportuara. Nëse ndryshon nivelet në web, ndryshohen edhe `levels.json` dhe `Boards/` në Unity.

Shkronja Baloo 2 ka licencë SIL OFL (lejon përdorim komercial). Figurat, tingujt dhe muzika janë krijuar me kod për këtë lojë.
