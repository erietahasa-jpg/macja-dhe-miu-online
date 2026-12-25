// Emri i lojës në çdo gjuhë, në dy rreshta. Ndryshoje vetëm këtu: `npm run sync` e çon edhe te Android dhe iOS.
export const TITLE = {
  sq: ['Gati', 'të kapa'], en: ['Almost', 'Caught'], it: ['Quasi', 'Preso'], de: ['Fast', 'Erwischt'],
  fr: ['Presque', 'Attrapé'], es: ['Casi', 'Atrapado'], tr: ['Neredeyse', 'Yakalandın'], el: ['Σχεδόν', 'σε έπιασα'],
};
export const nameOf = l => TITLE[l].join(' ');
