/* Namen und Seltenheit (14-names.js): jedes Alchemie-Ergebnis hat einen eigenen Namen, Seltenheit folgt der Güte */
const click = (a, v) => CLICK({ target: { closest: () => ({ dataset: { a, v } }) } });
const chk = (c, m) => {
  if (!c) {
    console.log('FAIL', m);
    process.exitCode = 1;
  } else console.log('ok', m);
};
click('restart');
click('fac', 'zw');
const ALCI = Object.keys(RELI).filter(id => RELI[id].alc);
/* keine Sammelnamen mehr */
{
  const bad = ALCI.filter(id => /\(|\)|Talisman:/.test(RELI[id].n));
  chk(!bad.length, 'keine Sammelnamen („Talisman: …“, Klammern): ' + bad.slice(0, 3).map(id => RELI[id].n).join(' / '));
}
/* jede Mischung aus einfachen Steinen ohne Rezept hat einen Namen aus TALN – und TALN enthält nichts Überflüssiges */
{
  const tl = ALCI.filter(id => id.startsWith('tl')).map(id => id.slice(2));
  chk(tl.every(k => TALN[k]), 'alle Talisman-Mischungen von Hand benannt (' + tl.length + ')');
  chk(Object.keys(TALN).every(k => RELI['tl' + k]), 'jeder Name in TALN gehört zu einer Mischung ohne Rezept');
  const n = Object.values(TALN);
  chk(new Set(n).size === n.length, 'Talisman-Namen eindeutig');
}
/* gleicher Name nur bei gleichem Gegenstand (Platz, Werte, Fähigkeiten, Verbrauch, Werkstoff) */
{
  const sig = id => JSON.stringify([slotOf(id), RS[id], RELI[id].tr, RELI[id].use, RELI[id].mat]),
    by = {};
  for (const id of ALCI) (by[RELI[id].n] = by[RELI[id].n] || []).push(id);
  const bad = Object.keys(by).filter(n => new Set(by[n].map(sig)).size > 1);
  chk(!bad.length, 'verschiedene Gegenstände heißen verschieden: ' + bad.slice(0, 3).join(' / '));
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
  /* nur die erzeugten Namen (ohne Rezept); Rezeptnamen sind von Hand gesetzt */
  const gen = ALCI.filter(id => /^(tl|ar)/.test(id) || (id.startsWith('gq') && !GALC[id.slice(2).replace(/-\d$/, '')]));
  const bad = gen.map(id => RELI[id].n).filter(n => other.has(n));
  chk(!bad.length, 'keine Namensgleichheit mit Einheiten, Charakteren, Steinen: ' + [...new Set(bad)].slice(0, 5).join(', '));
}
/* Beugung: Beiwort nach Geschlecht, Beiname im Genitiv */
chk(nameMod('Donnerwaffen', 'pl', ['f', 'i']) === 'Glühende Donnerwaffen der Gezeiten', 'Mehrzahl mit Beiwort und Beinamen');
chk(nameMod('Arkanreif', 'm', ['d']) === 'Finsterer Arkanreif', 'männlich: -er');
chk(nameMod('Arkanamulett', 'n', ['c']) === 'Uraltes Arkanamulett', 'sächlich: -es');
chk(nameMod('Silberfahne', 'f', []) === 'Silberfahne', 'ohne Element-Steine nur der Grundname');
/* Reliquie mit zwei gleichen seltenen Steinen heißt anders als mit einem */
chk(RELI.arfl && RELI.arfll && RELI.arfl.n !== RELI.arfll.n, 'Reliquie: zweiter seltener Stein ändert den Namen');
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
  const o = alcMake('ir', [], [], [], 5);
  chk(o && o.u && o.q === 5, 'Wesen aus der Alchemie melden ihre Güte (Seltenheit)');
}
{
  const h = rulesHTML();
  chk(h.includes('Eigene Namen') && h.includes('Legendär') && !h.includes('einfachen Talisman'), 'Regeln: eigene Namen und Seltenheit');
}
/* Symbole aus dem Einheiten-Sprite (u-…) werden nicht als ic-… gesucht */
chk(relSVG('u-axe', '#fff').includes('href="#u-axe"') && relSVG('f', '#fff').includes('href="#ic-f"'), 'Gegenstands-Symbole u-… zeigen auf das richtige Sprite');
/* 0.19: Talismane selten – ein einzelnes Arkan mit Element-Steinen verzaubert Regiments-Ausrüstung */
{
  const A = Object.keys(RELI).filter(i => RELI[i].alc && !/^tl/.test(i)),
    t = A.filter(i => slotOf(i) === 't').length;
  chk(t / A.length < 0.05, 'Talismane unter 5 % aller Mischungen (' + t + ' von ' + A.length + ')');
  chk(slotOf(gearDef('2f')) === 'w' && slotOf(gearDef('2i')) === 'r' && slotOf(gearDef('2b')) === 'b', 'Arkan + Feuer/Wasser/Luft → Waffe/Rüstung/Banner');
  chk(slotOf(gearDef('22f')) === 't', 'zwei Arkan bleiben ein Talisman');
}
/* 0.19: Fähigkeiten von Gegenständen stärker, addieren sich zu angeborenen */
chk(trQ({ hunt: 3 }, 3).hunt === 6 && trQ({ dodge: 0.25 }, 6).dodge === 0.45, 'Gegenstands-Fähigkeiten ×2 bzw. ×1,6 mit Obergrenze');
chk(trAdd({ hunt: 4 }, { hunt: 6 }).hunt === 10 && trAdd({}, { burn: 1 }).burn === 1 && trAdd({ crit: 0.4 }, { crit: 0.3 }).crit === 0.5, 'Fähigkeiten addieren sich zu angeborenen');
