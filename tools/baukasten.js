/* Übernahme aus dem Charakter-Baukasten (Florens, 6.12.: „Speichern heißt, ich kriege es und beim nächsten Push –
   nach einer Review von mir – ist es im Spiel“).
     node tools/baukasten.js uebernehmen <Datei>   angenommene Einreichungen (Datei aus „Prüfen“ → „Angenommene als
                                                   Datei herunterladen“) in src/inhalt/feldzug/33-helden-baukasten-daten.js
     node tools/baukasten.js zeigen                was schon übernommen ist
   - neu:        neuer benannter Held (HERO) mit den Startwerten seiner Rolle (BAU_ROLLEN) und eigenem Porträt
   - aenderung:  Name, Kurzbeschreibung, Bio und Porträt eines bestehenden Helden
   - ok:         „Approved“ – bleibt, wie er ist (nur vermerkt)
   Einreichungen, die schon übernommen sind (gleiche Kennung), werden übersprungen; Werte (fx, art), die Florens in der
   Datei geändert hat, bleiben stehen. Danach: python3 tools/liste.py ist nicht nötig (keine neuen Module), aber
   npm run schnell und node tools/golden.js > tests/golden/basis.txt (neue Helden ändern den Prüfstand). */
const fs = require('fs'),
  path = require('path'),
  vm = require('vm');
const { laufe } = require('../tests/lauf');
const DATEI = path.join(__dirname, '..', 'src', 'inhalt', 'feldzug', '33-helden-baukasten-daten.js');

/* was das Spiel kennt: Bauteile, Helden, Rollen, Völker */
function spielDaten() {
  const tmp = path.join(require('os').tmpdir(), 't_bau_daten.js');
  fs.writeFileSync(tmp, "console.log('DATEN ' + JSON.stringify({ teile: Object.keys(CPX_ART), helden: Object.fromEntries(Object.keys(HERO).map(c => [c, HERO[c].n])), rollen: BAU_ROLLEN, voelker: ['*', ...FK] }));");
  const r = laufe(tmp),
    z = r.out.find(l => l.startsWith('DATEN '));
  fs.unlinkSync(tmp);
  if (!z) throw new Error('Spiel lässt sich nicht laden: ' + r.bad.join(' | '));
  return JSON.parse(z.slice(6));
}
/* vorhandene Daten lesen */
function lies() {
  const ctx = vm.createContext({});
  vm.runInContext(fs.readFileSync(DATEI, 'utf8') + '\nthis.D = HELDB_DATEN;', ctx);
  return JSON.parse(JSON.stringify(ctx.D));
}
function schreib(D) {
  const kopf = `/* Autobattler · Charaktere aus dem Baukasten – Daten. NICHT VON HAND PFLEGEN, sondern mit
     node tools/baukasten.js uebernehmen <heruntergeladene Datei>
   (die Werte fx/art eines neuen Charakters darf Florens hier nachträglich ändern; das Werkzeug lässt vorhandene stehen).
   Aufbau siehe 33-helden-baukasten.js. */
`;
  fs.writeFileSync(DATEI, kopf + 'const HELDB_DATEN = ' + JSON.stringify(D, null, 2) + ';\n');
}
/* Porträt aus einer Einreichung; unbekannte Teile fallen weg (Warnung) */
function pix(e, G, warn) {
  const ok = k => {
      if (k == null) return null;
      if (G.teile.includes(k)) return k;
      warn.push(`${e.vorname || e.ziel}: Bauteil ${k} gibt es nicht – weggelassen`);
      return null;
    },
    t = e.teile || {},
    p = { ganz: 1, sex: e.sex === 'w' ? 'w' : 'm' };
  for (const k of ['head', 'hair', 'beard', 'hat', 'top', 'body', 'gear', 'shield', 'back', 'mask']) p[k] = ok(t[k]);
  if (!p.head) p.head = 'headMan';
  if (!p.body) p.body = 'bodyArmor';
  p.spikes = !!t.spikes;
  if ('shade' in t) p.shade = !!t.shade;
  p.face = (t.face || []).map(ok).filter(Boolean);
  p.x = (t.x || []).map(ok).filter(Boolean);
  Object.assign(p, e.farben || {});
  return p;
}
/* Schlüssel für einen neuen Helden: bk + zwei Buchstaben des Vornamens + Zahl */
function schluessel(e, besetzt) {
  const b = (e.vorname || 'xx')
    .normalize('NFD')
    .replace(/[^A-Za-z]/g, '')
    .toUpperCase()
    .padEnd(2, 'X')
    .slice(0, 2);
  for (let i = 1; ; i++) if (!besetzt.has('bk' + b + i)) return 'bk' + b + i;
}
function uebernehmen(datei) {
  const L = JSON.parse(fs.readFileSync(datei, 'utf8')),
    G = spielDaten(),
    D = lies(),
    warn = [],
    neu = [],
    besetzt = new Set([...Object.keys(G.helden), ...Object.keys(D.neu)]),
    schon = new Set([...Object.values(D.neu).map(h => h.bau && h.bau.quelle), ...Object.values(D.aend).map(a => a.quelle)]);
  for (const e of (Array.isArray(L) ? L : []).sort((a, b) => String(a.t).localeCompare(String(b.t)))) {
    if (e.s && e.s !== 'ja') continue;
    if (schon.has(e.id)) {
      warn.push(`${e.vorname || e.ziel}: schon übernommen`);
      continue;
    }
    if (e.typ === 'ok') {
      if (!G.helden[e.ziel]) warn.push(`Approved für unbekannten Helden ${e.ziel} – übersprungen`);
      else if (!D.ok.includes(e.ziel)) (D.ok.push(e.ziel), neu.push(`✓ ${G.helden[e.ziel]} (Approved)`));
      continue;
    }
    const R = G.rollen[e.rolle] || G.rollen.warrior,
      n = [e.vorname, e.beiname].filter(Boolean).join(' ');
    if (e.typ === 'aenderung') {
      if (!G.helden[e.ziel] && !D.neu[e.ziel]) {
        warn.push(`Änderung an unbekanntem Helden ${e.ziel} – übersprungen`);
        continue;
      }
      D.aend[e.ziel] = { n, ti: e.titel || undefined, lore: e.bio, pix: pix(e, G, warn), quelle: e.id, von: e.von || undefined, eig: e.eig || undefined };
      neu.push(`✎ ${G.helden[e.ziel] || e.ziel} → ${n}`);
      continue;
    }
    if (e.typ !== 'neu') continue;
    const c = schluessel(e, besetzt),
      volk = G.voelker.includes(e.volk) ? e.volk : '*';
    besetzt.add(c);
    D.neu[c] = {
      hf: volk,
      rk: 2,
      n,
      ti: e.titel || R.n,
      ic: R.ic,
      fx: JSON.parse(JSON.stringify(R.fx)),
      art: ['x' + c, `Erbstück von ${e.vorname}`, { ...R.art }, null, R.sym, (e.farben && e.farben.gem) || '#e8c050'],
      lore: e.bio,
      bau: { quelle: e.id, rolle: e.rolle, von: e.von || undefined, eig: e.eig || undefined }
    };
    D.pix[c] = pix(e, G, warn);
    neu.push(`+ ${n} (${c}, ${volk === '*' ? 'Wanderer' : volk}, ${R.n})`);
  }
  schreib(D);
  console.log(neu.length ? neu.join('\n') : 'Nichts Neues.');
  if (warn.length) console.log('Hinweise:\n  ' + warn.join('\n  '));
  console.log(`\n${DATEI} geschrieben. Weiter: npm run schnell, node tools/golden.js > tests/golden/basis.txt`);
}
function zeigen() {
  const D = lies();
  for (const c in D.neu) console.log(`+ ${c}: ${D.neu[c].n} (${D.neu[c].hf})`);
  for (const c in D.aend) console.log(`✎ ${c}: ${D.aend[c].n}`);
  for (const c of D.ok) console.log(`✓ ${c}`);
}
const [, , befehl, datei] = process.argv;
if (befehl === 'uebernehmen' && datei) uebernehmen(datei);
else if (befehl === 'zeigen') zeigen();
else console.log('Aufruf: node tools/baukasten.js uebernehmen <Datei> | zeigen');
