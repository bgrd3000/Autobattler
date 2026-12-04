/* Autobattler · Funde im Feldzug sind geschmiedete Gegenstände (Florens, 4.12.: „Einige der Artefakte haben noch alte Werte")
   Ereignisse, Beute, Schatzhort, Aufträge, Erzfeind, besondere Schlachtfelder und Merkmale holen ihre Gegenstände über
   evRel (33-events.js). Früher kamen sie aus den alten Gegenständen mit festen Werten (12-items.js, etwa „Kettenhemden
   +7 % LP"); jetzt baut evForge einen Gegenstand der Schmiede (17-forge.js) mit Werten nach den heutigen Regeln.
   · Platz → Form: Waffe Kristall, Rüstung Stein, Banner Silber (ohne Platz: eine der drei)
   · Güte q des Fundes → Werkstoff der Güte q, q − 1 Element-Steine, deren Güte mit q steigt (FUNDQ)
   · ab Güte 4 mit etwas Glück ein seltener Stein (Fähigkeit)
   Die alten Gegenstände bleiben in RELI für ältere Spielstände. */
const FUND = {
  form: { w: 'k', r: 't', b: 's' },
  /* Güte der Element-Steine je Güte des Fundes (Index = q) */
  stQ: [1, 1, 1, 1, 2, 2, 3],
  /* Chance auf einen seltenen Stein je Stufe über 3 */
  rare: 0.15
};
function evForge(sl, q) {
  const sls = Object.keys(FUND.form),
    s = FUND.form[sl] ? sl : sls[rnd(sls.length)],
    w = FUND.form[s],
    wq = Math.max(1, Math.min(6, Math.round(q || 3))),
    n = Math.max(1, Math.min(FORGE.slots, wq - 1)),
    sq = FUND.stQ[wq],
    st = [];
  for (let i = 0; i < n; i++) st.push({ type: 'st', k: ESK[rnd(ESK.length)], q: sq });
  if (wq >= 4 && Math.random() < FUND.rare * (wq - 3)) st[0] = { type: 'st', k: ESR[rnd(ESR.length)], q: Math.max(1, sq - 1) };
  return forgeDef(fgKey(w, wq, st, -1)) || '';
}
