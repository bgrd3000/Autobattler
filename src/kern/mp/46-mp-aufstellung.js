/* Autobattler · Abwechselnde Aufstellung im Mehrspieler-Browser (Regel kern/regeln/32-aufklaerung.js, Server mp.js
   aufkSetze/aufkErster, Doc claude/aufstell-reihe.md). Lädt nach 46-mp-feld.js.
   - Das Heer für den Server trägt den Aufklärungswert (side.aufk): gegen KI-Heere entscheidet der Server damit, ob
     die KI antwortet (35-mp-aufstellung.js); gegen Menschen, wer zuerst bereit melden darf.
   - Gegen Menschen meldet der Browser seinen Wert beim Bauen (Aktion aufk), sobald er sich ändert; die Ansicht sagt,
     wer zuerst aufstellt (pair.aufk), und bringt die Aufstellung des Ersten, sobald er bereit ist (foeUs). */
const MPAUFK = { last: null, t: 0, ms: 800 };

/* Lage für aufkLage() bei Mensch gegen Mensch (null = Server kennt die Regel nicht → verdeckt wie bisher) */
function mpAufkLage(ich) {
  const p = MP.view && MP.view.pair,
    A = p && p.aufk;
  if (!A) return null;
  const feindName = typeof S.ename === 'string' ? S.ename : '';
  if (A.first === 'me') return { ich, feind: { v: A.foe }, ichZuerst: true, feindName };
  const feindUs = A.foeUs ? A.foeUs.map(u => ({ ...u, pos: flipP(u.pos) })) : null;
  return { ich, feind: { v: A.foe }, ichZuerst: false, warten: !feindUs, feindUs, feindName };
}
/* eigenen Wert melden (nur Mensch gegen Mensch, beim Bauen, bei Änderung) */
function mpAufkMelde() {
  if (!AUFK.on || !S || !S.mp || !S.opp || !S.opp.human || S.phase !== 'build' || S.step === 'draft' || MP.busy) return;
  const v = aufkSpieler().v,
    k = S.round + ':' + v;
  if (MPAUFK.last === k) return;
  MPAUFK.last = k;
  clearTimeout(MPAUFK.t);
  MPAUFK.t = setTimeout(
    () =>
      mpApi(`g/${S.mp.id}/aufk`, { t: S.mp.t, v })
        .then(r => {
          if (r && r.view) {
            mpSync(r.view);
            render();
          }
        })
        .catch(() => (MPAUFK.last = null)),
    MPAUFK.ms
  );
}
{
  mpSideOut = huelle('mpSideOut', mpSideOut, function (weiter, ...a) {
    const A = weiter(...a);
    if (AUFK.on && A) A.aufk = aufkSpieler().v;
    return A;
  });
  renderSteps = huelle('renderSteps', renderSteps, function (weiter, ...a) {
    const r = weiter(...a);
    try {
      mpAufkMelde();
    } catch (e) {
      /* Melden darf die Ansicht nie aufhalten */
    }
    return r;
  });
}
