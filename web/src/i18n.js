import { MORE } from './i18n-more.js';
import { META } from './i18n-meta.js';
import { addShop } from './i18n-shop.js';
import { nameOf } from './title.js';
import { addWorld } from './i18n-world.js';
import { addPlus } from './i18n-plus.js';
import { addPhoto } from './i18n-photo.js';
export const TEXT = {
  ...MORE,
  sq: {
    play: 'Luaj', cont: 'Vazhdo: niveli {n}', levels: 'Nivelet', endless: 'Pa fund', settings: 'Cilësimet', back: 'Kthehu',
    worlds: ['Kuzhina', 'Kopshti', 'Bodrumi', 'Çatia', 'Kalaja'], level: 'Niveli {n}', round: 'Raundi {n}', best: 'Rekordi: {n} pikë',
    sound: 'Tingujt', music: 'Muzika', vib: 'Dridhja', pad: 'Butonat e lëvizjes', lang: 'Gjuha', reset: 'Fshi përparimin', sure: 'Prek sërish për ta fshirë', done: 'Përparimi u fshi',
    privacy: 'Përparimi ruhet në këtë pajisje. Vetëm nëse hyn në renditjen botërore, dërgohen edhe nofka, personazhi dhe pikët. Kur luan online, loja dërgon vetëm personazhin dhe lëvizjet e tua: pa emra dhe pa bisedë.', langName: 'Shqip',
    online: 'Luaj online', onTip: 'Njëri ikën, të tjerët e ndjekin. Rolet ndërrohen në çdo raund.', quick: 'Gjej një kundërshtar', create: 'Hap dhomë për miqtë', join: 'Hyr me kod', codeIs: 'Kodi i dhomës', codeHint: 'Shkruaj kodin', enter: 'Hyr', copy: 'Kopjo kodin', copied: 'U kopjua!', share: 'Dërgoja miqve',
    connecting: 'Po lidhemi…', searching: 'Po kërkojmë një lojtar…', waitFriends: 'Jepu miqve kodin. Loja nis me 2 deri në 4 lojtarë.', waitHost: 'Prit që hapësi i dhomës ta nisë lojën.', startGame: 'Nis lojën', player: 'Lojtari {n}', you: 'Ti', cancel: 'Anulo',
    youRun: 'Ti ikën!', youChase: 'Ti ndjek!', runTip: 'Mblidh sa më shumë dhe dil nga dera.', chaseTip: 'Kape para se të mbledhë gjithçka!', roundOf: 'Raundi {n}', nCaught: 'U kap!', nEscaped: 'Shpëtoi!', nTime: 'Koha mbaroi!', nLeft: 'Një lojtar doli', youWin: 'Fitove!', wins: 'Fitoi: {n}', draw: 'Barazim!', rematch: 'Edhe një herë', leave: 'Dil nga loja', leaveQ: 'Të dalësh nga loja?',
    eNet: 'Lidhja u ndërpre. Kontrollo internetin dhe provo sërish.', eCode: 'Nuk ka dhomë me këtë kod.', eFull: 'Dhoma është plot ose loja ka nisur.', eOff: 'Loja online nuk është e disponueshme këtu.',
    pause: 'Pauzë', resume: 'Vazhdo', restart: 'Nga fillimi', quit: 'Dil te nivelet', home: 'Kreu',
    won: 'Shpëtove!', lost: 'Të kapën!', next: 'Niveli tjetër', again: 'Provo sërish', finished: 'I kalove të gjitha nivelet!',
    s1: 'Arrite te dera', s2: 'Pa u kapur asnjë herë', s3: 'Brenda {n} sekondave', time: 'Koha: {n} s', score: '{n} pikë', record: 'Rekord i ri!', ok: 'Kuptova',
    fits: 'Personazhet', newFit: 'E re: {n}', wear: 'Prek për ta provuar', worn: 'E veshur ✓', dice: 'Përziej', need: '{n}', tabs: ['Çiftet', 'Ikësi', 'Ndjekësi'],
    parts: { sp: 'Personazhi', col: 'Ngjyra', hat: 'Kapela', face: 'Fytyra', neck: 'Qafa', trail: 'Gjurma' },
    runners: ['Miu', 'Uji', 'Lepuri', 'Peshku', 'Dielli', 'Bleta', 'Bora'], chasers: ['Macja', 'Zjarri', 'Dhelpra', 'Peshkaqeni', 'Hëna', 'Ariu', 'Stuhia'],
    items: ['Djathi', 'Pikat e ujit', 'Karotat', 'Perlat', 'Rrezet', 'Lulet', 'Kristalet'], hits: ['Kap!', 'Fshsss!', 'Ham!', 'Kërc!', 'Errësirë!', 'Ham!', 'Bum!'],
    opt: { none: 'Asnjë', party: 'Festë', bow: 'Fjongo', straw: 'Kashtë', plis: 'Plis', bandana: 'Shami', wizard: 'Magjistar', crown: 'Kurorë', glasses: 'Syze', shades: 'Syze dielli', moustache: 'Mustaqe', patch: 'Pirat', bowtie: 'Papijon', scarf: 'Shall', chain: 'Zinxhir', spark: 'Shkëndija', bubble: 'Flluska', heart: 'Zemra', flame: 'Flakë', rainbow: 'Ylber' },
    natural: 'Natyrale', gold: 'Ngjyra e artë', near: 'Për pak!', cheers: ['Bravo!', 'Shkëlqyeshëm!', 'I pakapshëm!'],
    ready: 'Gati?', locked: 'I mbyllur', cheese: 'Djathi', lives: 'Jetët',
    tips: {
      cheese: ['Mblidhi të gjitha', 'Rrëshqit gishtin për të lëvizur. Mblidh gjithçka, pastaj hyr te dera.'],
      milk: ['Tasi me qumësht', 'Kur e merr, ndjekësit ndalen për të pirë. Për 5 sekonda nuk të kapin dot.'],
      C: ['Gjuetari', 'Të ndjek kudo që shkon, por lodhet dhe pushon herë pas here.'],
      pepper: ['Speci djegës', 'Vrapon shumë më shpejt për 5 sekonda.'],
      tunnel: ['Tunelet', 'Hyr në njërin dhe del te tjetri me të njëjtën ngjyrë. Ndjekësit nuk futen dot.'],
      A: ['Dinaku', 'Nuk të vjen nga pas. Të zë rrugën përpara.'],
      dark: ['Errësira', 'Sheh vetëm pranë teje. Kujdes nga sytë që ndriçojnë.'],
      gate: ['Dyert', 'Hapen dhe mbyllen vetë. Kur dridhen, janë gati të mbyllen.'],
    },
  },
  en: {
    play: 'Play', cont: 'Continue: level {n}', levels: 'Levels', endless: 'Endless', settings: 'Settings', back: 'Back',
    worlds: ['Kitchen', 'Garden', 'Cellar', 'Rooftop', 'Castle'], level: 'Level {n}', round: 'Round {n}', best: 'Best: {n} points',
    sound: 'Sounds', music: 'Music', vib: 'Vibration', pad: 'Direction buttons', lang: 'Language', reset: 'Erase progress', sure: 'Tap again to erase it', done: 'Progress erased',
    privacy: 'Your progress is stored on this device. Only if you join the world ranking are your nickname, character and points sent too. When you play online, the game sends only your character and your moves: no names and no chat.', langName: 'English',
    online: 'Play online', onTip: 'One player runs, the others chase. Roles switch every round.', quick: 'Find an opponent', create: 'Open a room for friends', join: 'Join with a code', codeIs: 'Room code', codeHint: 'Type the code', enter: 'Join', copy: 'Copy code', copied: 'Copied!', share: 'Send to friends',
    connecting: 'Connecting…', searching: 'Looking for a player…', waitFriends: 'Give your friends the code. You need 2 to 4 players.', waitHost: 'Wait for the room owner to start the game.', startGame: 'Start game', player: 'Player {n}', you: 'You', cancel: 'Cancel',
    youRun: 'You run!', youChase: 'You chase!', runTip: 'Collect as much as you can, then leave through the door.', chaseTip: 'Catch them before they collect everything!', roundOf: 'Round {n}', nCaught: 'Caught!', nEscaped: 'Escaped!', nTime: 'Time is up!', nLeft: 'A player left', youWin: 'You win!', wins: 'Winner: {n}', draw: 'It is a draw!', rematch: 'Play again', leave: 'Leave the game', leaveQ: 'Leave the game?',
    eNet: 'The connection was lost. Check your internet and try again.', eCode: 'There is no room with this code.', eFull: 'The room is full or the game has started.', eOff: 'Online play is not available here.',
    pause: 'Paused', resume: 'Resume', restart: 'Restart', quit: 'Back to levels', home: 'Home',
    won: 'You escaped!', lost: 'You got caught!', next: 'Next level', again: 'Try again', finished: 'You finished every level!',
    s1: 'Reached the door', s2: 'Never got caught', s3: 'Within {n} seconds', time: 'Time: {n} s', score: '{n} points', record: 'New record!', ok: 'Got it',
    fits: 'Characters', newFit: 'New: {n}', wear: 'Tap to try it', worn: 'Wearing ✓', dice: 'Shuffle', need: '{n}', tabs: ['Pairs', 'Runner', 'Chaser'],
    parts: { sp: 'Character', col: 'Colour', hat: 'Hat', face: 'Face', neck: 'Neck', trail: 'Trail' },
    runners: ['Mouse', 'Water', 'Rabbit', 'Fish', 'Sun', 'Bee', 'Snow'], chasers: ['Cat', 'Fire', 'Fox', 'Shark', 'Moon', 'Bear', 'Storm'],
    items: ['Cheese', 'Water drops', 'Carrots', 'Pearls', 'Sunbeams', 'Flowers', 'Crystals'], hits: ['Gotcha!', 'Tssss!', 'Chomp!', 'Crunch!', 'Lights out!', 'Chomp!', 'Boom!'],
    opt: { none: 'None', party: 'Party', bow: 'Bow', straw: 'Straw', plis: 'Plis', bandana: 'Bandana', wizard: 'Wizard', crown: 'Crown', glasses: 'Glasses', shades: 'Shades', moustache: 'Moustache', patch: 'Pirate', bowtie: 'Bow tie', scarf: 'Scarf', chain: 'Chain', spark: 'Sparks', bubble: 'Bubbles', heart: 'Hearts', flame: 'Flames', rainbow: 'Rainbow' },
    natural: 'Natural', gold: 'Golden colour', near: 'So close!', cheers: ['Nice!', 'Awesome!', 'Uncatchable!'],
    ready: 'Ready?', locked: 'Locked', cheese: 'Cheese', lives: 'Lives',
    tips: {
      cheese: ['Collect them all', 'Swipe to move. Grab everything, then run through the door.'],
      milk: ['Bowl of milk', 'Pick it up and the chasers stop to drink. For 5 seconds they cannot catch you.'],
      C: ['The hunter', 'It follows you everywhere, but it gets tired and rests now and then.'],
      pepper: ['Hot pepper', 'You run much faster for 5 seconds.'],
      tunnel: ['Tunnels', 'Enter one and pop out of the other with the same colour. Chasers cannot fit.'],
      A: ['The sly one', 'It does not chase from behind. It cuts you off in front.'],
      dark: ['Darkness', 'You only see what is near you. Watch for glowing eyes.'],
      gate: ['Doors', 'They open and close on their own. When they shake, they are about to shut.'],
    },
  },
};
for (const l of Object.keys(TEXT)) Object.assign(TEXT[l], META[l]);
addShop(TEXT); addPhoto(TEXT); addWorld(TEXT); addPlus(TEXT); for (const l of Object.keys(TEXT)) TEXT[l].title = nameOf(l);
export const LANGS = ['sq', 'en', 'it', 'de', 'fr', 'es', 'tr', 'el'];
