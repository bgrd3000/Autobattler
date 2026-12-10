/* Autobattler · Präpositionen prüfen (Florens, 6.12.: „Im gesamten Spiel muss auf Präpositionen geachtet werden.
   Gerade bei generiertem Inhalt.“)
   Sucht im Quelltext jede Stelle, an der hinter einer Präposition ein Wert eingesetzt wird („von ${…}“, 'bei ' + x).
   Erlaubt ist das nur, wenn der Wert eine Zahl/Menge ist (Liste OK unten) oder schon durch das Sprachmodul läuft
   (kern/basis/02-sprache.js: prForm, prDing, prName, prU, kartVon …) – dann steht die Präposition nicht mehr davor.
   Aufruf: node tools/sprache.js [alle]   → Liste der offenen Stellen (alle: auch die erlaubten); Exit 1 bei offenen.
   Der Test tests/t_sprache.js ruft dieselbe Suche. */
const fs = require('fs'),
  path = require('path');
const RD = process.env.RD || path.join(__dirname, '..', 'src');
const PRAEP = 'von|vom|bei|beim|mit|zu|zum|zur|aus|nach|in|im|ins|an|am|auf|gegen|über|unter|vor|hinter|neben|für|ohne|um|durch|seit';
/* Artikel und besitzanzeigende Wörter vor einem eingesetzten Namen brauchen dieselbe Sorgfalt */
const ARTIKEL = 'der|die|das|den|dem|des|ein|eine|einen|einem|einer|eines|euer|eure|euren|eurem|eurer|dein|deine|deinen|deinem|deiner|ihre|ihren|ihrem|ihrer|sein|seine|seinen|seinem|seiner|kein|keine|keinen';
/* Werte, die keinen Fall brauchen: Zahlen, Mengen, Zeiten, fertige Wortgruppen mit eigenem Artikel */
const OK = [
  /\.length\b/, /\bMath\.(round|max|min|floor|ceil|abs)\(/, /^[A-Z][A-Z0-9_]{2,}\.[a-z][a-zA-Z0-9_.]*( \* 100)?$/,
  /^(q|lv|sek|runde|anz|total|need|num|cnt|pct|hp|dmg|cap|k \+ 1|i \+ 1)$/, /^[0-9]+ \* [a-z]+$/,
  /\.(round|length|q|lv|tier|num|cap|base)$/,
  /* schon über das Sprachmodul */
  /^(gross\()?(prForm|prDing|prName|prU|prUN|prCh|prVolk|prBio|kartVon|kartBei|evPr|evDer|evEs|stPr|volkFall|chFall|uFall|uNameFall|sprForm|sprEs|sprSein|uSein|uSubj|uSatz|uNSubj|uNSatz|evNeuSatz)\(/,
  /\.map\(t => uFall\(t, '[gda]'\)\)/
];
/* bewusst erlaubt (Datei → Ausdruck → Grund): Werte, die ihre Form schon mitbringen oder keinen Fall brauchen */
const ERLAUBT = {
  /* Zahlen, Zeiten, Mengen */
  'inhalt/feldzug/33-marsch.js': { 'S.evStreak': 'Zahl', 'S.mar': 'Zahl' },
  'inhalt/feldzug/33-merkmale.js': { 'MKQ.rank.join': 'Zahlen' },
  'inhalt/gegenstaende/15-alchemy.js': { v: 'Zahl' },
  'inhalt/gegenstaende/17-forge.js': { 'T.dM': 'Zahl' },
  'inhalt/gegenstaende/17-kraeuter.js': { v: 'Zahl bzw. fertige Wortgruppe' },
  'inhalt/strategien/13-tactics.js': { 'R.n': 'Zahl' },
  'inhalt/strategien/22-strat-volk-2.js': { 'R.n': 'Zahl' },
  'inhalt/voelker/or/or-tabellen.js': { v: 'Verb' },
  'kern/gfx/39-gfx-gegenprobe.js': { 'x.n': 'Messzeile, nur Test-Build' },
  'kern/gfx/39-gfx-perflog.js': { 'PLOG.min': 'Zahl' },
  'kern/mp/44-scores.js': { 'r.w + r.l': 'Zahl' },
  'kern/mp/46-mp.js': { 'mpOut(v)': 'Zahl', 'NB()': 'Zahl', 'w.join': 'Liste von Spielernamen' },
  'kern/regeln/33-campaign.js': { 'NB()': 'Zahl' },
  'kern/regeln/33-ev-wirkung.js': { n: 'Zahl' },
  'kern/ui/42-forge-ui.js': { k: 'Zahl' },
  'kern/ui/60-baukasten.js': { 'BAU.max[s.k]': 'Zahl' },
  'kern/ui/42-kampfbericht.js': { 'L.fern': 'Zahl', 'fl[w]': 'Zahl' },
  'kern/ui/42-panels-listen.js': { 'lives()': 'Zahl-Wort', 'NB()': 'Zahl', 'd.b': 'Spielername aus dem Protokoll' },
  'kern/ui/42-panels-teile.js': { 'B.heal': 'Zahl', 'B.rg': 'Zahl', 'P.n': 'Zahl', 'P.flank': 'Zahl', 'P.gen': 'Zahl', 'u.t': 'Sekunden', 'lm.k': 'Zahl', 'lf.k': 'Zahl', '(T.hr': 'Zahl', "e.side ? 'den Gegner'": 'fertige Wortgruppe', 'genName(S.fac)': '„ohne Kriegshäuptling“ – Rang ohne Artikel ist hier richtig' },
  'kern/ui/42-panels.js': { 'seatN(S.booster.o)': 'Platzname', 'alcNm(refineOut(s0))': 'Stoffname ohne Artikel' },
  'kern/ui/43-rules.js': { 'lives()': 'Zahl-Wort', 'typeof KZ': 'Zahl' },
  'kern/ui/52-tutorial.js': { 'lives()': 'Zahl-Wort', 'NB()': 'Zahl' },
  /* Stoff- und Gegenstandsnamen ohne Artikel („aus Kristall“, „in Mithril“), Eigennamen von Artefakten */
  'inhalt/gegenstaende/17-gear.js': { 'M.n': 'Werkstoff' },
  'inhalt/gegenstaende/17-secret.js': { 'RES[s.w].n': 'Werkstoff' },
  'kern/ui/42-alc-list.js': { 'alcNm(g.st)': 'Werkstoff' },
  'kern/ui/42-armeelager.js': { 'RELI[selIt.r].n': 'Gegenstand als Eigenname' },
  /* fertige Wortgruppen, die ihren Fall mitbringen */
  'inhalt/feldzug/33-ai-konter.js': { 'SPGA[S.kon]': 'Tabelle im Akkusativ („euer Fußvolk“)' },
  'inhalt/feldzug/33-foe-echo.js': { 'SPGD[S.kon]': 'Tabelle im Dativ („eurem Fußvolk“)' },
  'inhalt/strategien/22-strat-volk.js': { 'F.fac': 'Notfall: unbekanntes Volk' },
  'inhalt/neutrale/nm/nm-heer.js': { n: 'Form kommt fertig aus 33-foe-rede.js (Mehrzahl, schwach gebeugt)' },
  /* Relativsätze: „das ${name} kennt“, „in der ${name} … steht“ */
  'inhalt/feldzug/33-paare.js': { 'bezVor(E.me)': 'Relativsatz' },
  'inhalt/feldzug/33-quests.js': { 'CHR[Q.c] ?': 'Relativsatz' },
  'kern/basis/02-sprache.js': { name: 'Beispiel im Kommentar' }
};
const erlaubt = (f, ex) => !!(ERLAUBT[f] && Object.keys(ERLAUBT[f]).some(k => ex === k || ex.startsWith(k)));
function suche() {
  const L = [];
  const walk = d => fs.readdirSync(d, { withFileTypes: true }).forEach(e => {
    const p = path.join(d, e.name);
    if (e.isDirectory()) return walk(p);
    if (!e.name.endsWith('.js')) return;
    const rel = path.relative(RD, p);
    fs.readFileSync(p, 'utf8').split('\n').forEach((z, i) => {
      if (/^\s*(\/\*|\*|\/\/)/.test(z)) return;
      const re = new RegExp(`(?<![A-Za-zÄÖÜäöüß-])(${PRAEP}|${ARTIKEL})\\s+(?:<b>|<i>|<em>|„)?\\$\\{`, 'gi');
      let m;
      while ((m = re.exec(z))) {
        /* Ausdruck bis zur passenden Klammer */
        let j = re.lastIndex, t = 1;
        while (j < z.length && t) { if (z[j] === '{') t++; else if (z[j] === '}') t--; j++; }
        const ex = z.slice(re.lastIndex, j - 1).trim();
        /* Zusammensetzung („einen ${x}-Stein“) und Titel in Anführungszeichen („zu „${name}““) brauchen keinen Fall */
        const frei = z[j] === '-' || /„$/.test(m[0].slice(0, -2));
        L.push({ f: rel, z: i + 1, p: m[1], ex, ok: frei || OK.some(r => r.test(ex)) || erlaubt(rel, ex), s: z.slice(Math.max(0, m.index - 50), Math.min(z.length, j + 30)).trim() });
      }
      const rk = new RegExp(`(?<![A-Za-zÄÖÜäöüß-])(${PRAEP}) '\\s*\\+\\s*([^;,)]{1,50})`, 'g');
      while ((m = rk.exec(z))) L.push({ f: rel, z: i + 1, p: m[1], ex: m[2].trim(), ok: OK.some(r => r.test(m[2].trim())) || erlaubt(rel, m[2].trim()), s: z.slice(Math.max(0, m.index - 50), m.index + 80).trim() });
    });
  });
  walk(RD);
  return L;
}
/* Verben (Florens, 6.12.: „Auch Verben anpassen.“): Hinter einem roh eingesetzten Einheitennamen darf kein gebeugtes
   Verb stehen – die Zahl hängt vom Namen ab („Axtbrüder fliehen“, „Burgwache flieht“). Richtig: uSatz(t, 'flieht'),
   uV(t, 'flieht'), uNSatz(name, …), evNeuSatz(t, …) (11-units.js, 33-events.js).
   Erkannt werden U[…].n, uname(…), kbN(…), evNewU(…) und Variablen derselben Datei, denen ein solcher Wert
   zugewiesen wird (Fehlerrunde 10.12.: rohe Verben in 42-bilanz.js liefen über eine Variable durch). */
const EINHEIT = /^(U\[[^\]]+\]\.n|uname\(|kbN\(|evNewU\()/;
const KEINVERB = new RegExp(`^(${PRAEP}|${ARTIKEL}|und|oder|als|wie|statt|bis|ab|pro|je|zurück|schon|noch|nur|auch|nicht|entlassen|samt|sowie)$`);
function sucheVerb() {
  const L = [];
  const walk = d => fs.readdirSync(d, { withFileTypes: true }).forEach(e => {
    const p = path.join(d, e.name);
    if (e.isDirectory()) return walk(p);
    if (!e.name.endsWith('.js')) return;
    const rel = path.relative(RD, p),
      txt = fs.readFileSync(p, 'utf8'),
      /* Variablen, die einen rohen Einheitennamen halten (const nm = U[t].n, uname(…)) – auch sie brauchen uSatz */
      vars = new Set();
    for (const v of txt.matchAll(/\b([a-zA-Z_$][\w$]*)\s*=\s*(?:U\[[^\]]+\]\.n\b|uname\(|kbN\(|evNewU\()/g)) vars.add(v[1]);
    txt.split('\n').forEach((z, i) => {
      if (/^\s*(\/\*|\*|\/\/)/.test(z)) return;
      const re = /\$\{/g;
      let m;
      while ((m = re.exec(z))) {
        let j = re.lastIndex, t = 1;
        while (j < z.length && t) { if (z[j] === '{') t++; else if (z[j] === '}') t--; j++; }
        const ex = z.slice(re.lastIndex, j - 1).trim(),
          w = /^(?:<\/b>|<\/strong>)? ([a-zäöü]+)\b/.exec(z.slice(j));
        if (!(EINHEIT.test(ex) || vars.has(ex)) || !w || KEINVERB.test(w[1])) continue;
        L.push({ f: rel, z: i + 1, p: w[1], ex, ok: false, s: z.slice(Math.max(0, m.index - 40), Math.min(z.length, j + 40)).trim() });
      }
    });
  });
  walk(RD);
  return L;
}
module.exports = { suche, sucheVerb };
if (require.main === module) {
  const L = suche(), offen = L.filter(x => !x.ok);
  (process.argv[2] === 'alle' ? L : offen).forEach(x => console.log(`${x.ok ? 'ok  ' : 'OFFEN'} ${x.f}:${x.z}  ${x.p} \${${x.ex}}\n      ${x.s}`));
  console.log(`${L.length} Stellen, ${offen.length} offen`);
  const V = sucheVerb();
  V.forEach(x => console.log(`VERB  ${x.f}:${x.z}  \${${x.ex}} ${x.p}\n      ${x.s}`));
  console.log(`Verben hinter rohen Einheitennamen: ${V.length}`);
  if (offen.length || V.length) process.exitCode = 1;
}
