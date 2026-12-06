/* Feste Namen (Florens 5.12., 10:05: „Alle meine reingegebenen Namen so behandeln“): Jeder von Florens vorgegebene Name
   gehört genau einer festen Person und kommt in keiner Zufallsliste vor. Geprüft am Quelltext: außerhalb der Dateien der
   festen Personen (ERLAUBT) darf keiner der Namen aus NAMEN_FEST (33-helden-wanderer.js) stehen – Kommentare zählen nicht.
   Läuft mit npm test (wie scores.js), weil die Spieltests keine Dateien lesen. */
const fs = require('fs'),
  path = require('path');
const SRC = path.join(__dirname, '..', 'src');
const quelle = fs.readFileSync(path.join(SRC, 'inhalt', 'feldzug', '33-helden-wanderer.js'), 'utf8');
const NAMEN = eval(quelle.match(/const NAMEN_FEST = (\[[\s\S]*?\]);/)[1]);
const ERLAUBT = ['33-gefaehrten.js', '33-ev-gefaehrten.js', '33-gef-meinung.js', '33-foe-rede.js', '33-helden-wanderer.js', '19-volk-mb.js', '03-version.js', '40-chrpix.js'];
const dateien = [];
(function lauf(d) {
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f);
    if (fs.statSync(p).isDirectory()) lauf(p);
    else if (f.endsWith('.js')) dateien.push(p);
  }
})(SRC);
const funde = [];
for (const p of dateien) {
  if (ERLAUBT.includes(path.basename(p))) continue;
  const code = fs
    .readFileSync(p, 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:'"`])\/\/.*$/gm, '$1');
  for (const n of NAMEN) if (new RegExp('(^|[^A-Za-zÄÖÜäöüß])' + n + '($|[^A-Za-zÄÖÜäöüß])').test(code)) funde.push(`${n} in ${path.relative(SRC, p)}`);
}
const ok = NAMEN.length >= 21 && !funde.length;
console.log(`namen.js: ${ok ? 1 : 0} ok, ${ok ? 0 : 1} Fehler – ${NAMEN.length} feste Namen in ${dateien.length} Dateien geprüft${funde.length ? ': ' + funde.join(', ') : ''}`);
process.exitCode = ok ? 0 : 1;
