// Emri që shkruan lojtari. I njëjti kod punon në telefon dhe në server.
export const NAMEMAX = 12;
const flat = s => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[013457@$]/g, c => ({ 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', '@': 'a', $: 's' }[c]));
// Filtër i thjeshtë: PART kapet kudo, WORD vetëm si fjalë më vete. Lista plotësohet lehtë.
const PART = ['fuck', 'nigg', 'hitler', 'faggot', 'porn', 'qifsh', 'pidhi', 'karuc', 'cazzo', 'stronz', 'puttan', 'fick', 'fotze', 'hurensohn', 'encul', 'salope', 'pendejo', 'orospu', 'siktir', 'μαλακ', 'πουταν', 'γαμησ', 'bitch', 'whore'];
const WORD = ['sex', 'nazi', 'cunt', 'dick', 'shit', 'kar', 'kari', 'pidh', 'kurv', 'kurva', 'kurve', 'bytha', 'bythe', 'pute', 'puta', 'puto', 'pic', 'rape', 'isis'];
export function cleanName(v) {
  if (typeof v !== 'string' || v.length > 60) return '';
  const s = [...v.normalize('NFC').replace(/[^\p{L}\p{N} ._'-]/gu, '').replace(/\s+/g, ' ').trim()].slice(0, NAMEMAX).join('').trim();
  if ([...s].length < 2 || !/\p{L}/u.test(s) || (s.match(/\p{N}/gu) || []).length > 4) return ''; // pa numra telefoni
  const f = flat(s), tight = f.replace(/[^\p{L}]/gu, ''); return PART.some(w => tight.includes(w)) || f.split(/[^\p{L}]+/u).concat(tight).some(w => WORD.includes(w)) ? '' : s;
}
