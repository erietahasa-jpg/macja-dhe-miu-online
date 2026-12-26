// Shkruan emrin e përkthyer të aplikacionit për Android (values-XX) dhe iOS (XX.lproj). Anglishtja është emri bazë.
import fs from 'node:fs';
import { TITLE, nameOf } from '../src/title.js';
for (const l of Object.keys(TITLE)) {
  const n = nameOf(l), a = 'android/app/src/main/res/values-' + l, i = `ios/App/App/${l}.lproj`;
  if (l !== 'en') { fs.mkdirSync(a, { recursive: true }); const x = n.replace(/&/g, '&amp;').replace(/'/g, "\\'"); fs.writeFileSync(a + '/strings.xml', `<?xml version='1.0' encoding='utf-8'?>\n<resources>\n    <string name="app_name">${x}</string>\n    <string name="title_activity_main">${x}</string>\n</resources>\n`); }
  fs.mkdirSync(i, { recursive: true }); fs.writeFileSync(i + '/InfoPlist.strings', `"CFBundleDisplayName" = "${n.replace(/"/g, '\\"')}";\n`);
}
console.log('Emrat për Android dhe iOS u shkruan');
