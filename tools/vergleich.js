/* Standard-Messung eines neuen Bauteils (Ideenliste Punkt 18e): derselbe Messlauf einmal auf dem Vergleichsstand
   (Standard origin/main) und einmal auf dem Arbeitsstand – Ergebnisse nebeneinander.
     node tools/vergleich.js                      Standard-Messung: Zufallsprüfung + Endlos-Feldzug
     node tools/vergleich.js <basis>              gegen einen anderen Stand (Branch, Commit)
     MESS=fuzz|endlos|armee|alle node tools/vergleich.js
     KLEIN=1                                      kleiner Lauf (schnell, grob) – Standard; KLEIN=0 für den großen
   Was gemessen wird:
     fuzz   – zufällige Feldzüge: Fehler, Rechenzeit je Schlacht (tools/fuzz.js)
     endlos – Spieler-Ersatz gegen KI über lange Feldzüge: Siegquote, Kraft-Verhältnis je Abschnitt (tools/endlos.js)
     armee  – wie geschlossen die Heere kämpfen (tools/armee.js)
   Der Vergleichsstand wird als git worktree unter /tmp/vergleich-<commit> angelegt (bleibt für weitere Läufe liegen).
   Beide Stände laufen gleichzeitig. Rechenzeit: KLEIN=1 rund 3 min, KLEIN=0 rund 20–40 min (2 Kerne). Bitte vor großen
   Läufen fragen. */
const path = require('path'),
  fs = require('fs'),
  { execSync, spawn } = require('child_process');
const ROOT = path.join(__dirname, '..');
const sh = c => execSync(c, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();

const basis = process.argv[2] || 'origin/main',
  klein = process.env.KLEIN !== '0',
  mess = (process.env.MESS || 'fuzz,endlos').replace('alle', 'fuzz,endlos,armee').split(',');
const commit = sh(`git rev-parse --short ${basis}`),
  WT = `/tmp/vergleich-${commit}`;
if (!fs.existsSync(WT)) {
  sh(`git worktree add --detach ${WT} ${commit}`);
  console.log(`Vergleichsstand ${basis} (${commit}) unter ${WT} angelegt.`);
}
const LAEUFE = {
  fuzz: { args: ['tools/fuzz.js', ...(klein ? ['2', '5'] : ['12', '10'])], wichtig: /^(Rechenzeit|Fehler|Hinweise)/ },
  endlos: { args: ['tools/endlos.js', ...(klein ? ['2', '8'] : ['10', '20'])], wichtig: /^(\S+\s+\d|KI-Heere|Schlachten)/ },
  armee: { args: ['tools/armee.js', ...(klein ? ['1', '4'] : ['4', '6'])], wichtig: /./ }
};
/* beide Stände gleichzeitig (zwei Kerne) */
const lauf = (k, RD) =>
  new Promise(fertig => {
    const t0 = Date.now(),
      p = spawn('node', [path.join(ROOT, LAEUFE[k].args[0]), ...LAEUFE[k].args.slice(1)], { cwd: ROOT, env: { ...process.env, RD } });
    let txt = '';
    p.stdout.on('data', d => (txt += d));
    p.stderr.on('data', d => (txt += d));
    p.on('close', code => fertig({ zeilen: txt.trim().split('\n').filter(l => LAEUFE[k].wichtig.test(l)), s: Math.round((Date.now() - t0) / 1000), ok: code === 0 }));
  });
/* Zeitangaben gehören nicht zum Ergebnis */
const ohneZeit = l => l.replace(/[–-]\s*\d+\s*s\b/g, '').replace(/Rechenzeit.*$/, 'Rechenzeit');
(async () => {
  for (const k of mess) {
    if (!LAEUFE[k]) continue;
    /* Das Messwerkzeug des Arbeitsstands misst beide Stände (gleiches Maß); RD zeigt auf die Quellen */
    const [a, b] = await Promise.all([lauf(k, path.join(WT, 'src')), lauf(k, path.join(ROOT, 'src'))]);
    console.log(`\n── ${k} (${klein ? 'klein' : 'groß'}) ──  ${basis}: ${a.s} s${a.ok ? '' : ' (Fehler)'} · Arbeitsstand: ${b.s} s${b.ok ? '' : ' (Fehler)'}`);
    const w = Math.max(20, ...a.zeilen.map(l => l.length));
    for (let i = 0; i < Math.max(a.zeilen.length, b.zeilen.length); i++) {
      const x = a.zeilen[i] || '',
        y = b.zeilen[i] || '';
      console.log(`${x.padEnd(w)} │ ${y}${ohneZeit(x) === ohneZeit(y) ? '' : '   ◀'}`);
    }
  }
  console.log(`\nLinks ${basis}, rechts Arbeitsstand; ◀ = verschieden (Zeiten nicht gezählt). Zufall ist in beiden Läufen gleich gesät.`);
})();
