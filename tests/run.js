/* Testlauf ohne Browser: lädt alle Spielmodule in Ladereihenfolge mit einem DOM-Ersatz und führt die Testdateien aus.
   Aufruf: node tests/run.js [datei ...]   (ohne Angabe: alle t_*.js)
   Zufall ist im Testlauf fest gesät (tests/lauf.js): SAAT=<zahl> für eine andere Folge, SAAT=zufall wie früher.
   Schneller nach einer Änderung: node tools/schnell.js (nur die betroffenen Tests). */
const { laufe, alleTests, zeile } = require('./lauf');

const files = process.argv.slice(2).length ? process.argv.slice(2) : alleTests();
let fail = 0;
for (const f of files) {
  const r = laufe(f);
  if (r.fehler) fail++;
  console.log(zeile(r));
  r.bad.forEach(l => console.log('  ' + l));
}
process.exit(fail ? 1 : 0);
