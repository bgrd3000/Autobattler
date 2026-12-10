/* Abdeckungs-Karte: welche Spielmodule braucht welcher Test (und wie lange läuft er)?
   Grundlage für die Schnellprüfung (tools/schnell.js). Misst mit dem V8-Profiler, welche Funktionen während des Tests
   laufen (nicht beim Laden), und ordnet sie über ihre Lage im Gesamttext den Modulen zu.
     node tools/abdeckung.js                alle Tests, schreibt tests/abdeckung.json
     node tools/abdeckung.js t_boss.js …    nur diese (die übrigen Einträge der Datei bleiben)
     FEHLEND=1 node tools/abdeckung.js      nur Tests, die noch nicht in der Karte stehen (neue Tests, wenige Minuten)
   Dauert so lange wie ein voller Testlauf (in der Cloud-Sitzung rund 25–30 min); nach größeren Umbauten neu erzeugen.
   Zwei Prozesse nebeneinander: TEIL=1/2 und TEIL=2/2, danach ohne Angabe zusammenführen mit MISCH=1. */
const fs = require('fs'),
  path = require('path'),
  inspector = require('inspector');
const { laufe, spiel, alleTests, zeile } = require('../tests/lauf');

const ZIEL = path.join(__dirname, '..', 'tests', 'abdeckung.json');
/* eine Zeile je Test – kleine Unterschiede beim Neuerzeugen */
const schreib = (f, d) =>
  fs.writeFileSync(f, '{\n' + (d.stand ? ` "stand": ${JSON.stringify(d.stand)},\n` : '') + ' "tests": {\n' + Object.keys(d.tests).sort().map(t => `  ${JSON.stringify(t)}: ${JSON.stringify(d.tests[t])}`).join(',\n') + '\n }\n}\n');
const alt = fs.existsSync(ZIEL) ? JSON.parse(fs.readFileSync(ZIEL, 'utf8')) : { tests: {} };
/* Tests, die es nicht mehr gibt (umbenannt, entfernt), fliegen beim Schreiben raus */
for (const t of Object.keys(alt.tests)) if (!fs.existsSync(path.join(path.dirname(ZIEL), t))) {
  delete alt.tests[t];
  console.log(`${t} gibt es nicht mehr – aus der Karte genommen.`);
}

if (process.env.MISCH) {
  /* Teil-Dateien zusammenführen */
  const T = fs.readdirSync(path.dirname(ZIEL)).filter(f => /^abdeckung\.teil\d+\.json$/.test(f));
  for (const f of T) {
    const d = JSON.parse(fs.readFileSync(path.join(path.dirname(ZIEL), f), 'utf8'));
    Object.assign(alt.tests, d.tests);
    fs.unlinkSync(path.join(path.dirname(ZIEL), f));
  }
  alt.stand = new Date().toISOString().slice(0, 16);
  schreib(ZIEL, alt);
  console.log(`${T.length} Teile → ${Object.keys(alt.tests).length} Tests in tests/abdeckung.json`);
  process.exit(0);
}

const s = new inspector.Session();
s.connect();
const post = (m, p) => {
  let r;
  s.post(m, p || {}, (e, x) => {
    if (e) throw e;
    r = x;
  });
  return r;
};
post('Profiler.enable');
post('Profiler.startPreciseCoverage', { callCount: true, detailed: false });

let files = process.argv.slice(2).map(f => (f.includes('/') ? f : path.join(__dirname, '..', 'tests', f)));
if (!files.length) files = alleTests();
if (process.env.FEHLEND) files = files.filter(f => !alt.tests[path.basename(f)]); /* nur Tests, die noch nicht in der Karte stehen */
const teil = (process.env.TEIL || '').match(/^(\d+)\/(\d+)$/);
if (teil) files = files.filter((_, i) => i % +teil[2] === +teil[1] - 1);

const G = spiel(),
  modAn = off => {
    /* Lage im Gesamttext → Modul (binäre Suche) */
    let lo = 0,
      hi = G.lage.length - 1;
    while (lo <= hi) {
      const m = (lo + hi) >> 1,
        L = G.lage[m];
      if (off < L.a) hi = m - 1;
      else if (off >= L.b) lo = m + 1;
      else return L.f;
    }
    return null;
  };

const neu = {};
let fehler = 0;
for (const f of files) {
  const name = path.basename(f);
  const r = laufe(f, { marke: () => post('Profiler.takePreciseCoverage') /* Laden vorbei: Zähler zurücksetzen */ });
  const cov = post('Profiler.takePreciseCoverage').result.find(x => x.url === name);
  const mods = new Set();
  if (cov)
    for (const fn of cov.functions) {
      if (!fn.functionName && fn.ranges[0].startOffset === 0) continue; /* das Skript selbst */
      const R = fn.ranges[0];
      if (!R.count) continue;
      const m = modAn(R.startOffset - r.kopf);
      if (m) mods.add(m);
    }
  neu[name] = { ms: r.ms, module: [...mods].sort(), fehler: r.fehler ? r.bad.slice(0, 3) : undefined };
  if (r.fehler) fehler++;
  console.log(zeile(r) + ` · ${mods.size} Module`);
  r.bad.forEach(l => console.log('  ' + l));
}
post('Profiler.stopPreciseCoverage');

const out = teil ? path.join(path.dirname(ZIEL), `abdeckung.teil${teil[1]}.json`) : ZIEL;
const daten = teil ? { tests: neu } : { stand: new Date().toISOString().slice(0, 16), tests: Object.assign(alt.tests, neu) };
schreib(out, daten);
console.log(`→ ${path.relative(process.cwd(), out)} (${Object.keys(neu).length} Tests, ${fehler} mit Fehlern)`);
