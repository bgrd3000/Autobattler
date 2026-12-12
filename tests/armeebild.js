/* Armeebilder (42-armeebild.js): jedes angemeldete Bild liegt unter src/css/ui-armee/, 480 × 270, unter 120 KB.
   Läuft ohne Spiel (wie tests/namen.js): liest die Anmeldungen aus inhalt/voelker/alle/armeebilder.js.
   Aufruf: node tests/armeebild.js */
const fs = require('fs'),
  path = require('path');
const SRC = path.join(__dirname, '..', 'src');
const anm = fs.readFileSync(path.join(SRC, 'inhalt/voelker/alle/armeebilder.js'), 'utf8');
const V = [...anm.matchAll(/regVolkTeil\('([a-z]+)', \{ armeebild/g)].map(m => m[1]);
let fehler = 0;
const chk = (c, m) => (c ? console.log('ok', m) : (fehler++, console.log('FAIL', m)));
chk(V.length >= 8, `${V.length} Armeebilder angemeldet`);
for (const f of V) {
  const p = path.join(SRC, 'css/ui-armee', f + '.png');
  if (!fs.existsSync(p)) {
    chk(false, `${f}: Datei fehlt`);
    continue;
  }
  const b = fs.readFileSync(p);
  chk(b.readUInt32BE(16) === 480 && b.readUInt32BE(20) === 270 && b.length < 120000, `${f}: 480 × 270, ${Math.round(b.length / 1024)} KB`);
}
process.exit(fehler ? 1 : 0);
