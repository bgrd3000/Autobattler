/* Namen und Seltenheit (14-names.js): jedes Ergebnis der Schmiede hat einen eigenen Namen, Seltenheit folgt der Güte */
const click = (a, v) => CLICK({ target: { closest: () => ({ dataset: { a, v } }) } });
const chk = (c, m) => {
  if (!c) {
    console.log('FAIL', m);
    process.exitCode = 1;
  } else console.log('ok', m);
};
click('restart');
click('fac', 'zw');
/* Seit 10.12. gibt es nur noch geschmiedete Gegenstände (17-forge.js) und Artefakte: geprüft wird eine Stichprobe der
   Schmiede – jeder Werkstoff, Güte 1–6, ein oder zwei Element-Steine */
const st = (k, q) => ({ type: 'st', k, q: q || 1 });
const ALCI = [];
for (const w of Object.keys(GRK))
  for (let wq = 1; wq <= 6; wq++)
    for (const a of [...ESK, ...ESR])
      for (const b of ['', ...ESK, ...ESR]) {
        const id = forgeDef(fgKey(w, wq, b ? [st(a, wq > 3 ? 2 : 1), st(b)] : [st(a)], -1));
        if (id && RELI[id]) ALCI.push(id);
      }
chk(ALCI.length > 500 && ALCI.every(id => RELI[id].alc), 'Stichprobe der Schmiede: ' + ALCI.length + ' Gegenstände');
/* keine Sammelnamen mehr */
{
  const bad = ALCI.filter(id => /\(|\)|Talisman:/.test(RELI[id].n));
  chk(!bad.length, 'keine Sammelnamen („Talisman: …“, Klammern): ' + bad.slice(0, 3).map(id => RELI[id].n).join(' / '));
}
/* keine Überschneidung mit Einheiten, Charakteren, Rohstoffen und Steinen */
{
  const other = new Set([
    ...Object.values(U).map(u => u.n),
    ...Object.values(CHR).map(c => c.n),
    ...Object.values(RES).map(r => r.n),
    ...Object.values(ELQN).flat(),
    ...Object.values(GRN).flat()
  ]);
  const bad = ALCI.map(id => RELI[id].n).filter(n => other.has(n));
  chk(!bad.length, 'keine Namensgleichheit mit Einheiten, Charakteren, Steinen: ' + [...new Set(bad)].slice(0, 5).join(', '));
}
/* Beugung: Beiwort nach Geschlecht, Beiname im Genitiv */
chk(nameMod('Donnerwaffen', 'pl', ['f', 'i']) === 'Glühende Donnerwaffen der Gezeiten', 'Mehrzahl mit Beiwort und Beinamen');
chk(nameMod('Arkanreif', 'm', ['d']) === 'Finsterer Arkanreif', 'männlich: -er');
chk(nameMod('Arkanamulett', 'n', ['c']) === 'Uraltes Arkanamulett', 'sächlich: -es');
chk(nameMod('Silberfahne', 'f', []) === 'Silberfahne', 'ohne Element-Steine nur der Grundname');
/* Seltenheit */
chk(
  [2, 3, 4, 5, 6].map(q => rarOf(q).n).join() === 'Gewöhnlich,Ungewöhnlich,Selten,Episch,Legendär',
  'Seltenheit je Güte 2–6'
);
chk(rarOf(9).n === 'Legendär' && rarOf(undefined).n === 'Gewöhnlich' && rarOf(1).n === 'Gewöhnlich', 'Seltenheit: Grenzen');
chk(/rar/.test(rarTag(4)) && rarTag(4).includes('Selten'), 'Seltenheits-Schild');
/* Ergebnis-Karte zeigt die Seltenheit – auch bei Wesen und Charakteren */
{
  /* Schmiede: Kristall mit drei Steinen der Güte 2 → Gesamtgüte 6 = Ungewöhnlich */
  S.stash = [
    { type: 'st', k: 'k', q: 3 },
    { type: 'st', k: 'F', q: 2 },
    { type: 'st', k: 'I', q: 2 },
    { type: 'st', k: 'R', q: 2 }
  ];
  S.alc = [];
  S.alcOut = null;
  [0, 1, 2, 3].forEach(i => click('alcPick', i));
  click('alcCombine');
  chk(S.alcOut && S.alcOut.q === 3 && (forgeFertigHTML() + alcOutHTML()).includes('Ungewöhnlich'), 'Ergebnis-Karte: Gesamtgüte 6 → Ungewöhnlich');
  const it = S.stash.find(s => s.type === 'rel');
  chk(it && /<(circle|rect)[^>]*stroke="#4cbf5a"/.test(itemSVG(it)), 'Gegenstand trägt Ring bzw. Rand seiner Seltenheit');
  chk(RAR[RAR.length - 1].c === GQC[GQC.length - 1] && RAR.every((R, i) => i === RAR.length - 1 || R.c === GQC[i + 1]), 'Seltenheit: Farben wie die Rohstoff-Rahmen, höchste Stufe rot');
  const o = wesenMake(wesenVon('ir'), [], 5);
  chk(o && o.u && o.q === 5, 'Wesen aus der Schmiede melden ihre Güte (Seltenheit)');
}
{
  const h = rulesHTML();
  chk(h.includes('Eigene Namen') && h.includes('Legendär') && !h.includes('einfachen Talisman'), 'Regeln: eigene Namen und Seltenheit');
}
/* Symbole aus dem Einheiten-Sprite (u-…) werden nicht als ic-… gesucht */
chk(relSVG('u-axe', '#fff').includes('href="#u-axe"') && relSVG('f', '#fff').includes('href="#ic-f"'), 'Gegenstands-Symbole u-… zeigen auf das richtige Sprite');
/* 0.19: Fähigkeiten von Gegenständen stärker, addieren sich zu angeborenen */
chk(trQ({ hunt: 3 }, 3).hunt === 6 && trQ({ dodge: 0.25 }, 6).dodge === 0.45, 'Gegenstands-Fähigkeiten ×2 bzw. ×1,6 mit Obergrenze');
chk(trAdd({ hunt: 4 }, { hunt: 6 }).hunt === 10 && trAdd({}, { burn: 1 }).burn === 1 && trAdd({ crit: 0.4 }, { crit: 0.3 }).crit === 0.5, 'Fähigkeiten addieren sich zu angeborenen');
