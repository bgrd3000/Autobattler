/* Autobattler · Bewährt (Florens, 6.12.): Kombinieren zur nächsten Stufe geht nur mit Regimentern, die schon eine
   Schlacht mitgemacht haben.
   - Bewährt (u.bw) wird ein Regiment, sobald es in einer eigenen Schlacht aufgestellt war (Haken „battle“).
   - Ein frisch kombiniertes Regiment ist neu und muss sich erst wieder bewähren.
   - Verschmelzen (★) bleibt frei; das Ergebnis ist bewährt, wenn eines der beiden es war.
   - Gilt für den Spieler. Die KI kombiniert weiter nach Runde (32-ai.js: Stufe 2 ab Runde 3, Stufe 3 ab Runde 5).
   Abschalten: BEW.on = false. Hier steht nur die Regel; Marker, gesperrte Bau-Option und Erklär-Fenster:
   kern/ui/42-bewaehrt.js. */
const BEW = { on: true, key: 'bewSeen' };
const bewOk = u => !BEW.on || !!(u && u.bw),
  bewPair = (a, b) => bewOk(a) && bewOk(b);
/* Nach der eigenen Schlacht: alle aufgestellten Regimenter sind bewährt */
hookOn('battle', () => {
  if (typeof S === 'undefined' || !S || !S.units) return;
  S.units.forEach(u => {
    if (u.pos && !isK(u)) u.bw = 1;
  });
});
combineA = huelle('combineA', combineA, function (weiter) {
  const [a, b] = S.selU.map(gu);
  if (BEW.on && a && b && comboOf(a, b) && !bewPair(a, b)) {
    S.msg = 'Kombinieren geht erst, wenn beide Regimenter eine Schlacht mitgemacht haben.';
    if (typeof bewPopup === 'function') bewPopup();
    return;
  }
  const n = S.units.length,
    r = weiter();
  if (a && S.units.length < n) a.bw = 0; /* das neue Regiment muss sich erst bewähren */
  return r;
});
mergeA = huelle('mergeA', mergeA, function (weiter) {
  const [a, b] = S.selU.map(gu),
    bw = a && b && (a.bw || b.bw);
  const r = weiter();
  if (a && bw) a.bw = 1;
  return r;
});
