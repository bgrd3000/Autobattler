// Ereignisse für seltene Einheiten (33-ev-selten.js, Florens 5.12.)
const click = (a, v) => CLICK({ target: { closest: () => ({ dataset: { a, v } }) } });
const chk = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1; } else console.log('ok', m); };
let fehl = 0, n = 0, aus = 0, tip = 0, rez = 0;
for (const f of FK) {
  click('restart'); click('fac', f); click('autoD');
  S.round = 4;
  const X = evCtx();
  if (!EVT.sMeister.need(X)) continue;
  n++;
  // Ausbilden
  const E = { id: 'sMeister' }; EVT.sMeister.prep(E, X);
  const u = evU(E.u), t0 = u.t;
  S.stash.push({ type: 'st', k: 'e', q: 2 }, { type: 'st', k: 'h', q: 2 });
  const raw0 = evRawN();
  EVT.sMeister.o[0].go(E);
  if (u.t === E.r && U[u.t].rare && evRawN() === raw0 - SELTEN.preis) aus++; else fehl++;
  // Rezeptbuch: jetzt mit seltener Einheit
  const X2 = evCtx();
  if (EVT.sRezept.need(X2)) {
    const E2 = { id: 'sRezept' }; EVT.sRezept.prep(E2, X2);
    const n0 = S.units.length; EVT.sRezept.o[0].go(E2);
    const p = S.units[S.units.length - 1];
    if (S.units.length === n0 + 1 && p.t === E2.p && U[E2.a] && U[E2.a].rsec && COMBO[ckey(evU(E2.u).t, E2.p)] === E2.a) rez++;
  }
  // Geheimnis lernen: nächster eigener Bau ab Güte tipQ wird selten
  click('restart'); click('fac', f); click('autoD'); S.round = 4;
  const X3 = evCtx(), E3 = { id: 'sMeister' }; EVT.sMeister.prep(E3, X3);
  const t3 = evU(E3.u).t;
  EVT.sMeister.o[1].go(E3);
  const r1 = rareOf(t3, SELTEN.tipQ, S.units), r2 = rareOf(t3, SELTEN.tipQ, S.units), rKI = (S.rareTip = { t: t3, r: E3.r }, rareOf(t3, SELTEN.tipQ, []));
  if (r1 === E3.r && r2 !== E3.r && rKI !== E3.r) tip++;
}
chk(n >= 5, 'Steinmeister kommt für die meisten Völker in Frage (' + n + ' von ' + FK.length + ')');
chk(aus === n && !fehl, 'Ausbilden: Regiment wird seltene Einheit, kostet ' + SELTEN.preis + ' Rohstoffe (' + aus + '/' + n + ')');
chk(tip === n, 'Geheimnis: der nächste eigene Bau ab Güte ' + SELTEN.tipQ + ' wird selten, nur einmal, nicht für die KI (' + tip + '/' + n + ')');
chk(rez >= 3, 'Rezeptbuch: Partner für die nächste Stufe des Strangs in die Reserve (' + rez + ' Völker)');
click('restart'); click('fac', 'zw');
chk(!EVT.sRezept.need(evCtx()) && !EVT.sMeister.need((S.round = 1, evCtx())), 'ohne seltene Einheit kein Rezeptbuch; Steinmeister erst ab Runde ' + SELTEN.ab);
// Legende: seltene Einheit direkt in die Reserve, selten, ab Schlacht 5
{
  let ok = 0;
  for (const f of FK) {
    click('restart'); click('fac', f); S.round = 5;
    if (!EVT.sLegende.need(evCtx())) continue;
    const E = { id: 'sLegende' }; EVT.sLegende.prep(E, evCtx());
    const n0 = S.units.length; EVT.sLegende.o[0].go(E);
    const u = S.units[S.units.length - 1];
    if (S.units.length === n0 + 1 && u.t === E.r && U[u.t].rare && U[u.t].fac === f) ok++;
  }
  chk(ok >= 5, 'Legende: eine seltene Einheit des eigenen Volkes kommt in die Reserve (' + ok + ' Völker)');
  click('restart'); click('fac', 'zw'); S.round = 4;
  chk(!EVT.sLegende.need(evCtx()) && EVT.sLegende.w === 1 && evWeight('sLegende', EVT.sLegende, evCtx()) === 1, 'Legende ist selten (Gewicht 1) und kommt erst ab Schlacht 5');
}
