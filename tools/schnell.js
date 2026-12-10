/* Schnellprüfung (Ideenliste Punkt 18): nach einer Änderung nur die Tests laufen lassen, die die geänderten Module
   wirklich benutzen – dazu Bauen, Prüfstand und Soll-Tabelle. Statt 25–30 min meist 1–3 min.
     node tools/schnell.js              Änderungen gegenüber origin/zusammen2 oder origin/main (der nähere Stand;
                                        Commits und Arbeitsstand; fehlt er, wird er geholt)
     node tools/schnell.js <basis>      gegenüber einem anderen Stand (Branch, Commit)
     ZEIT=300 node tools/schnell.js     Zeitbudget für Tests in Sekunden (Standard 180)
     ALLE=1 node tools/schnell.js       alle betroffenen Tests, ohne Budget
     NUR=1 node tools/schnell.js        nur auflisten, nichts ausführen
   Woher es weiß, welche Tests ein Modul benutzen: tests/abdeckung.json (tools/abdeckung.js). Fehlt ein Modul dort
   (neu), sucht es die Namen, die das Modul festlegt, im Text der Tests.
   Vor „fertig“ bleibt der volle Lauf (npm test) Pflicht, wenn der Kern (src/kern/regeln, src/kern/schlacht) betroffen
   ist – die Schnellprüfung sagt es dann dazu. */
const fs = require('fs'),
  path = require('path'),
  { execSync, spawnSync } = require('child_process');
const ROOT = path.join(__dirname, '..'),
  SRC = path.join(ROOT, 'src'),
  TESTS = path.join(ROOT, 'tests');
const sh = c => execSync(c, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();

/* 1. Geänderte Dateien. Ohne Angabe ist die Basis der nächste gemeinsame Stand: origin/zusammen2 (dort setzen die
   Bau-Branches auf) oder origin/main – der mit den wenigsten Änderungen. Fehlt er in einer frischen (flachen)
   Arbeitskopie, wird er geholt. Ohne gemeinsamen Vorfahren (flache Kopie: merge-base scheitert) wird direkt gegen den
   Stand der Basis verglichen – das nimmt auch Änderungen mit, die nur auf der Basis liegen (eher zu viele Tests). */
const gibt = r => {
  try {
    sh(`git rev-parse --verify --quiet ${r}^{commit}`);
    return true;
  } catch (e) {
    return false;
  }
};
const aenderungen = b => {
  try {
    const mb = sh(`git merge-base ${b} HEAD`);
    return { b, von: mb, f: sh(`git diff --name-only ${mb}`).split('\n') };
  } catch (e) {
    return { b, von: b, f: sh(`git diff --name-only ${b}`).split('\n'), flach: true };
  }
};
const KAND = process.argv[2] ? [process.argv[2]] : ['origin/zusammen2', 'origin/main'];
for (const k of KAND.filter(k => !gibt(k) && /^origin\//.test(k))) {
  try {
    sh(`git fetch --quiet --depth=200 origin ${k.slice(7)}:refs/remotes/${k}`);
    console.log(`${k} fehlte – geholt.`);
  } catch (e) {}
}
const vergleiche = KAND.filter(gibt).map(aenderungen).sort((x, y) => x.f.filter(Boolean).length - y.f.filter(Boolean).length);
const basis = vergleiche.length ? vergleiche[0].b : KAND[0];
let geaendert = vergleiche.length ? vergleiche[0].f : [];
if (!vergleiche.length) console.log(`⚠ Basis ${KAND.join(' / ')} nicht gefunden – nur Arbeitsstand. Andere Basis: node tools/schnell.js <branch|commit>`);
else if (vergleiche[0].flach) console.log(`Kein gemeinsamer Vorfahr mit ${basis} (flache Kopie) – Vergleich direkt mit dessen Stand.`);
geaendert = [...new Set(geaendert.concat(sh('git ls-files --others --exclude-standard').split('\n')))].filter(Boolean);
const mods = geaendert.filter(f => f.startsWith('src/') && f.endsWith('.js')).map(f => f.slice(4)),
  tests = geaendert.filter(f => /^tests\/t_.*\.js$/.test(f) && fs.existsSync(path.join(ROOT, f))).map(f => path.basename(f)),
  sonst = geaendert.filter(f => !(f.startsWith('src/') && f.endsWith('.js')) && !/^tests\/t_/.test(f));
console.log(`Geändert gegenüber ${basis}: ${mods.length} Module, ${tests.length} Tests, ${sonst.length} weitere Dateien.`);

/* 2. Betroffene Tests aus der Abdeckungs-Karte */
const AB = path.join(TESTS, 'abdeckung.json'),
  karte = fs.existsSync(AB) ? JSON.parse(fs.readFileSync(AB, 'utf8')).tests : {},
  alleT = fs.readdirSync(TESTS).filter(f => /^t_.*\.js$/.test(f)),
  ohneKarte = alleT.filter(t => !karte[t]);
if (!Object.keys(karte).length) console.log('Hinweis: tests/abdeckung.json fehlt – Zuordnung nur über Namen (node tools/abdeckung.js erzeugt sie).');

const treffer = {}; /* Test → Gründe */
/* Namen, die ein Modul festlegt (Funktionen, Konstanten) – Tests, die sie im Text nennen, prüfen das Modul gezielt */
const NAMEN = {},
  namenVon = m => {
    if (NAMEN[m]) return NAMEN[m];
    const q = fs.existsSync(path.join(SRC, m)) ? fs.readFileSync(path.join(SRC, m), 'utf8') : '';
    return (NAMEN[m] = [...q.matchAll(/^(?:function\s+([A-Za-z_$][\w$]*)|(?:const|let|var)\s+([A-Za-z_$][\w$]*))/gm)].map(x => x[1] || x[2]).filter(n => n.length > 3));
  },
  TXT = {},
  nennt = (t, m) => {
    const tq = (TXT[t] = TXT[t] || fs.readFileSync(path.join(TESTS, t), 'utf8'));
    return namenVon(m).some(n => new RegExp(`\\b${n.replace(/\$/g, '\\$')}\\b`).test(tq)) || t.replace(/^t_|\.js$/g, '').length > 3 && path.basename(m).includes(t.replace(/^t_|\.js$/g, ''));
  };
/* Tests, die es nicht mehr gibt (umbenannt, entfernt), stehen evtl. noch in abdeckung.json – nicht auswählen */
const add = (t, g) => fs.existsSync(path.join(TESTS, t)) && (treffer[t] = treffer[t] || []).push(g);
tests.forEach(t => add(t, 'Test geändert'));
for (const m of mods) {
  const inKarte = Object.values(karte).some(e => e.module.includes(m));
  for (const t in karte) if (karte[t].module.includes(m)) add(t, m);
  if (fs.existsSync(path.join(SRC, m))) {
    /* Namen, die das Modul festlegt, im Text der Tests suchen: für neue Module (nicht in der Karte) in allen Tests,
       sonst nur in Tests, die beim Laufen kaum Funktionen rufen (sie prüfen oft nur Tabellen, z. B. t_biom) */
    for (const t of alleT.filter(t => !inKarte || !karte[t] || karte[t].module.length < 5)) {
      if (treffer[t] && treffer[t].includes(m)) continue;
      if (nennt(t, m)) add(t, m + ' (Name)');
    }
  }
}
ohneKarte.forEach(t => !treffer[t] && tests.includes(t) && add(t, 'neu'));

/* Geänderte Funktionen: Namen aus den Kopfzeilen der Diff-Stücke (die umgebende Funktion) und aus geänderten
   Zeilen, die selbst etwas festlegen. Ein Test, der sie nennt, prüft genau die Änderung (z. B. roll → t_gear). */
const FN_RE = /^[+-]?\s*(?:function\s+([A-Za-z_$][\w$]*)|(?:const|let|var)\s+([A-Za-z_$][\w$]*))/,
  fnGeaendert = new Set();
if (vergleiche.length)
  for (const m of mods) {
    let d = '';
    try {
      d = sh(`git diff -U0 ${vergleiche[0].von} -- src/${m}`);
    } catch (e) {}
    for (const z of d.split('\n')) {
      const kopf = z.match(/^@@[^@]*@@\s*(.*)$/),
        x = kopf ? kopf[1].match(FN_RE) : /^[+-][^+-]/.test(z) && z.match(FN_RE);
      const n = x && (x[1] || x[2]);
      if (n && n.length > 2) fnGeaendert.add(n);
    }
  }
/* eine Stufe weiter: Funktionen desselben Moduls, die eine geänderte rufen (rollRawQ → roll) */
for (const m of mods) {
  const q = fs.existsSync(path.join(SRC, m)) ? fs.readFileSync(path.join(SRC, m), 'utf8') : '',
    teile = q.split(/\n(?=function\s|const\s|let\s|var\s)/),
    direkt = [...fnGeaendert];
  for (const tl of teile) {
    const x = tl.match(FN_RE),
      n = x && (x[1] || x[2]);
    if (n && n.length > 2 && direkt.some(d => d !== n && new RegExp(`\\b${d.replace(/\$/g, '\\$')}\\b`).test(tl))) fnGeaendert.add(n);
  }
}
const nenntFn = t => {
  const tq = (TXT[t] = TXT[t] || fs.readFileSync(path.join(TESTS, t), 'utf8'));
  return [...fnGeaendert].filter(n => new RegExp(`\\b${n.replace(/\$/g, '\\$')}\\b`).test(tq)).length;
};
if (fnGeaendert.size) console.log(`Geänderte Funktionen: ${[...fnGeaendert].slice(0, 12).join(', ')}${fnGeaendert.size > 12 ? ' …' : ''}`);

/* 3. Auswahl nach Zeitbudget: zuerst die Tests, die am gezieltesten prüfen (wenige Module, viele Treffer) */
const budget = +(process.env.ZEIT || 180) * 1000,
  ms = t => (karte[t] ? karte[t].ms : 15000),
  /* Rang: Tests, die das Modul beim Namen nennen (oder nach ihm heißen), zuerst – sie prüfen es gezielt; danach
     Tests mit wenigen Modulen (Haken wie 'battle' laufen in fast jedem Feldzug-Test mit) */
  gezielt = t => mods.filter(m => nennt(t, m)).length,
  rang = t => nenntFn(t) * 100 + gezielt(t) * 10 + treffer[t].length / Math.max(1, karte[t] ? karte[t].module.length : 20),
  kand = Object.keys(treffer).sort((a, b) => (tests.includes(b) - tests.includes(a)) || rang(b) - rang(a) || ms(a) - ms(b));
const wahl = [],
  weg = [];
let summe = 0;
for (const t of kand) {
  if (process.env.ALLE || tests.includes(t) || summe + ms(t) <= budget) {
    wahl.push(t);
    summe += ms(t);
  } else weg.push(t);
}
const kern = mods.some(m => /^kern\/(regeln|schlacht)\//.test(m));
console.log(`\nTests: ${wahl.length} ausgewählt (≈ ${Math.round(summe / 1000)} s)` + (weg.length ? `, ${weg.length} weitere betroffen, aber über dem Budget: ${weg.join(' ')}` : ''));
wahl.forEach(t => console.log(`  ${t.padEnd(22)} ${String(Math.round(ms(t) / 1000)).padStart(4)} s ${nenntFn(t) ? '◆◆' : gezielt(t) ? '◆ ' : '  '} ← ${[...new Set(treffer[t])].slice(0, 3).join(', ')}${treffer[t].length > 3 ? ' …' : ''}`));
console.log('  (◆◆ = nennt eine geänderte Funktion, ◆ = nennt das geänderte Modul beim Namen – prüft es gezielt)');
if (kern) console.log('\n⚠ Kern geändert (Regeln/Schlacht): vor „fertig“ den vollen Lauf (npm test) laufen lassen.');
if (process.env.NUR) process.exit(0);

/* 4. Ausführen: Bauen, Tests, Prüfstand, Soll-Tabelle */
let fehler = 0;
const schritt = (name, cmd, args, opt = {}) => {
  const t0 = Date.now(),
    r = spawnSync(cmd, args, { cwd: ROOT, encoding: 'utf8', ...opt }),
    ok = r.status === 0 && (!opt.leer || !(r.stdout || '').trim());
  if (!ok) fehler++;
  console.log(`${ok ? '✓' : '✗'} ${name} (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
  if (!ok) console.log(((r.stdout || '') + (r.stderr || '')).trim().split('\n').slice(0, 30).map(l => '    ' + l).join('\n'));
  return r;
};
console.log('');
schritt('Bauen', 'python3', ['tools/build.py']);
if (wahl.length) {
  const r = schritt(`${wahl.length} Tests`, 'node', ['tests/run.js', ...wahl.map(t => path.join('tests', t))]);
  if (r.status === 0) console.log((r.stdout || '').trim().split('\n').map(l => '    ' + l).join('\n'));
}
const g = spawnSync('node', ['tools/golden.js'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 28 });
const soll = fs.readFileSync(path.join(TESTS, 'golden', 'basis.txt'), 'utf8');
if (g.stdout === soll) console.log('✓ Prüfstand unverändert');
else {
  const a = g.stdout.split('\n'),
    b = soll.split('\n'),
    d = [];
  for (let i = 0; i < Math.max(a.length, b.length) && d.length < 12; i++) if (a[i] !== b[i]) d.push(`    Zeile ${i + 1}: soll „${(b[i] || '').slice(0, 90)}“ ist „${(a[i] || '').slice(0, 90)}“`);
  console.log(`△ Prüfstand weicht ab (${d.length >= 12 ? '12+' : d.length} Zeilen) – gewollt? Dann: node tools/golden.js > tests/golden/basis.txt\n${d.join('\n')}`);
}
schritt('Soll-Tabelle der Völker', 'node', ['tools/volk-export.js', 'pruef']);
console.log(fehler ? `\n✗ ${fehler} Schritt(e) mit Fehlern.` : '\n✓ Schnellprüfung ohne Fehler.');
process.exit(fehler ? 1 : 0);
