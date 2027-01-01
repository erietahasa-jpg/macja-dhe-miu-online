# Almost Caught: versioni për Poki

Skedari për ngarkim: `almost-caught-poki.zip`. Për ta ndërtuar vetë: `cd web && npm install && npm run build:poki`, pastaj ngjeshi skedarët **brenda** `web/dist/poki/`.

## Çfarë ndryshon nga versioni tjetër
- Emri është „Almost Caught", njësoj si kudo.
- Lojtari i ri hyn drejt në nivelin e parë dhe loja nis me prekjen e parë.
- Reklama mes niveleve: vendos vetë Poki kur shfaqen.
- Reklama me shpërblim: +1 jetë pas humbjes (një herë për ndeshje) dhe monedha x3 pas fitores. Gjithashtu: arkat e ditës, Dhoma e thesarit, +40 monedha, vish sot një veshje, kalo nivelin pas 3 humbjesh, +15 sekonda te „Kundër kohës". Jo te sfida e ditës, që të jetë e barabartë për të gjithë.
- Loja online dhe renditja botërore janë fshehur, sepse Poki bllokon lidhjet e jashtme dhe për server kërkon politikë privatësie. Për t'i shtuar: `GAME_SERVER=wss://... npm run build:poki`, vendos `privatesia.html` në internet dhe njofto Poki-n.

## Hapat
1. Apliko te formulari i **developers.poki.com** me përshkrimin më poshtë. Poki i zgjedh lojërat me dorë dhe nuk u përgjigjet të gjithëve.
2. Hape ZIP-in te **Poki Inspector** (inspector.poki.dev): kalo listën e kontrollit, reklamat dhe zërin, në kompjuter dhe në telefon.
3. Nëse të pranojnë: ngarko versionin dhe `dyqanet/poki/thumbnail.png`, pastaj kalon *player feedback → Player Fit Test → Web Fit Test → Final Review*.
4. **Lexo kontratën para se ta pranosh.** Poki kërkon ekskluzivitet në web: pas pranimit loja nuk duhet të jetë në portale të tjera. Pyeti edhe për faqen publike në Claude dhe adresën në Render. Dyqanet e aplikacioneve lejohen.

## Përshkrimi (anglisht)
**Almost Caught** is a cat-and-mouse maze chase. Grab every piece of cheese, dodge the cats and dash through the door! Thirsty cats stop for milk, hot peppers make you fly, and tunnels are your secret escape. Play 150 levels in fifteen worlds, race the clock, build your own maze, win five tournament cups, use seven powers, take on a daily challenge with a new twist and unlock 14 characters, from Water & Fire to Fish & Shark.

**Controls:** arrow keys or WASD. On mobile, swipe. Esc pauses the game.
**Tags:** maze, cat, mouse, animal, arcade, skill, chase

## Përgjigjet për formularin (developers.poki.com/guide/share)
- **Game title:** Almost Caught
- **Build link:** https://claude.ai/artifact/SFxDD6PAmLYfG6LoHM644T (Playable browser build)
- **Screenshots:** `dyqanet/poki/screenshot-1-garden.png`, `screenshot-2-beach.png`, `screenshot-3-space.png`
- **Engine:** AI/Claude/ChatGPT. Poki pyet për mjetet AI dhe mund të kërkojë të shohë si u krijua loja: ruaje këtë bisedë.
