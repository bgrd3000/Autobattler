/* Orks: Ritterstand (Florens, 10.12., Skizze): höchstens 1 Ritter je 2 Fußvolk, 1 Knappe je Ritter – beim Bauen und Kombinieren.
   Doc: claude/orks-skizze.md */
const chk = (c, m) => {
  if (!c) {
    console.log('FAIL', m);
    process.exitCode = 1;
  } else console.log('ok', m);
};
const H = ts => ts.map(t => ({ t }));
chk(['oHR', 'oLS', 'oPA', 'oRO', 'oGS', 'oRF', 'oGR'].every(t => standOf(t) === 'ritter'), 'Ritter: alle Ritter samt Ritter zu Fuß');
chk(['oKR', 'oAR', 'oKJ', 'oSK'].every(t => standOf(t) === 'knappe'), 'Knappen: leichte Reiter');
chk(JSON.stringify(standZahl(H(['oBG', 'oHA', 'oBW', 'oKP', 'oBU']))) === '{"r":0,"k":0,"f":4}', 'Fußvolk ohne Kaplan');
chk(!heerSperre('or', H(['oBG', 'oBW']), H(['oBG', 'oBW', 'oHR'])), '1 Ritter bei 2 Fußvolk erlaubt');
chk(/Ritterstand/.test(heerSperre('or', H(['oBG', 'oBW', 'oHR']), H(['oBG', 'oBW', 'oHR', 'oHR']))), '2. Ritter bei 2 Fußvolk gesperrt');
chk(/Knappe/.test(heerSperre('or', H(['oBG', 'oBW', 'oHR', 'oKR']), H(['oBG', 'oBW', 'oHR', 'oKR', 'oKR']))), '2. Knappe bei 1 Ritter gesperrt');
chk(/Ritterstand/.test(heerSperre('or', H(['oBG', 'oHA', 'oHR']), H(['oBU', 'oHR']))), 'Kombinieren, das Fußvolk unter die Grenze drückt, ist gesperrt');
chk(!heerSperre('or', H(['oHR', 'oHR']), H(['oLS'])), 'Heer, das schon verstößt, darf den Verstoß verkleinern');
chk(!heerSperre('zw', H(['zHB']), H(['zHB', 'zHB', 'zHB'])), 'andere Völker ohne Heer-Regel');
/* Spieler: Bauen und Kombinieren werden abgelehnt */
newRun();
setFac('or');
S.units = [mk('oBG', ''), mk('oBW', ''), mk('oHR', '')];
S.stash = [{ type: 'st', k: 'e', q: 1 }, { type: 'st', k: 'o', q: 1 }];
S.selS = [0, 1];
const n0 = S.units.length;
build();
chk(S.units.length === n0 && /Ritterstand/.test(S.msg), 'Bauen eines zweiten Ritters abgelehnt: ' + S.msg);
/* Bauliste „Jetzt möglich“: gesperrte Vorschläge stehen ausgegraut mit Grund (bpHeer, 42-build-pick.js) */
S.selS = [];
S.msg = '';
const bo = () => buildOpts(true, armyPairs()),
  ritterEintrag = () => bo().find(h => /data-a="pkb"/.test(h) && /Hauerritter/.test(h)) || '';
chk(/hslock/.test(ritterEintrag()) && /class="hsl"[^>]*>⚔ Ritterstand/.test(ritterEintrag()), 'Bauliste: zweiter Ritter ausgegraut mit Grund');
S.units = [mk('oBG', ''), mk('oBW', '')];
chk(ritterEintrag() && !/hslock/.test(ritterEintrag()), 'Bauliste: erster Ritter frei');
/* Kombinieren: Fußvolk zu einem Ritter zu Fuß vereinen, obwohl dann Fußvolk fehlt → ausgegraut */
S.units = [mk('oBG', ''), mk('oHR', ''), mk('oBW', '')];
const kombi = bo().filter(h => /data-a="pku"/.test(h) && /hslock/.test(h));
chk(kombi.length && kombi.every(h => /⚔ Ritterstand/.test(h)), 'Bauliste: gesperrte Kombination ausgegraut (' + kombi.length + ')');
const L = bo();
chk(
  armyPairs().every(p => {
    const h = L.find(x => x.includes(`data-v="c${p.a.uid},${p.c.uid}"`));
    return !h || /hslock/.test(h) === !!heerSperre('or', S.units, [...S.units.filter(u => u !== p.a && u !== p.c), { t: p.res }]);
  }),
  'Bauliste: Markierung deckt sich mit heerSperre'
);
