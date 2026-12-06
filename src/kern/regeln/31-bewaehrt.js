/* Autobattler · Bewährt (Florens, 6.12.): Kombinieren zur nächsten Stufe geht nur mit Regimentern, die schon eine
   Schlacht mitgemacht haben.
   - Bewährt (u.bw) wird ein Regiment, sobald es in einer eigenen Schlacht aufgestellt war (Haken „battle“).
   - Ein frisch kombiniertes Regiment ist neu und muss sich erst wieder bewähren.
   - Verschmelzen (★) bleibt frei; das Ergebnis ist bewährt, wenn eines der beiden es war.
   - Gilt für den Spieler. Die KI kombiniert weiter nach Runde (32-ai.js: Stufe 2 ab Runde 3, Stufe 3 ab Runde 5).
   Abschalten: BEW.on = false. Marker (bewMark), gesperrte Bau-Option (bewOpt) und Erklär-Fenster (bewPopup) stehen
   hier; 42-panels.js, 42-deploy.js und 42-armeelager.js rufen sie nur auf. */
const BEW = { on: true, key: 'bewSeen' };
const bewOk = u => !BEW.on || !!(u && u.bw),
  bewPair = (a, b) => bewOk(a) && bewOk(b),
  bewSVG = () => '<svg class="bwi" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l7-6 7 6M5 19l7-6 7 6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  /* Abzeichen an einem Regiment: Winkel = bewährt; nichts, solange es neu ist */
  bewMark = u => (BEW.on && u && u.bw ? `<i class="bwm" title="Bewährt: hat eine Schlacht geschlagen">${bewSVG()}</i>` : ''),
  /* Bau-Option „Kombinieren“: gesperrt, solange ein Regiment nicht bewährt ist → { cls, note } */
  bewOpt = p => {
    if (!BEW.on || p.k !== 'c' || bewPair(p.a, p.c)) return { cls: '', note: '' };
    const neu = [p.a, p.c].filter(u => !bewOk(u)).map(u => U[u.t].n);
    return { cls: ' bwlock', note: `<em class="bwl">Erst nach einer Schlacht – noch nicht bewährt: ${[...new Set(neu)].join(', ')}</em>` };
  };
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
    bewPopup();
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
/* Erklär-Fenster: einmal je Gerät von selbst, wenn zum ersten Mal eine gesperrte Kombination in der Bauliste steht
   (nicht im Tutorial), und jedes Mal, wenn der Spieler eine gesperrte Kombination antippt */
function bewPopup() {
  if (typeof document === 'undefined' || !document.body || document.getElementById('bewM')) return;
  const d = document.createElement('div');
  d.id = 'bewM';
  d.className = 'rep on';
  d.setAttribute('role', 'dialog');
  d.setAttribute('aria-label', 'Bewährte Regimenter');
  d.innerHTML = `<div class="smin bwin"><h2><span class="bwm big">${bewSVG()}</span> Bewährt</h2><p>Zur nächsten Stufe <b>kombinieren</b> kannst du nur Regimenter, die schon <b>eine Schlacht mitgemacht</b> haben.</p><p>Stell sie auf: Nach der Schlacht tragen sie den Winkel <span class="bwm">${bewSVG()}</span> und sind bewährt. Ein frisch kombiniertes Regiment ist neu und muss sich erst wieder bewähren.</p><p class="note">Verschmelzen gleicher Regimenter (★) geht jederzeit.</p><button class="btn pri rok" data-bw="ok">Verstanden</button></div>`;
  d.addEventListener('click', e => {
    if (e.target === d || e.target.closest('[data-bw]')) d.remove();
  });
  document.body.appendChild(d);
  try {
    localStorage.setItem(BEW.key, '1');
  } catch (e) {}
}
if (typeof document !== 'undefined' && typeof SERVER === 'undefined')
  hookOn('render', () => {
    if (!BEW.on || !S || S.phase !== 'build' || S.step !== 'build' || (typeof TUT !== 'undefined' && TUT.on)) return;
    let seen = true;
    try {
      seen = !!localStorage.getItem(BEW.key);
    } catch (e) {}
    if (seen) return;
    const us = S.units.filter(u => !isK(u));
    if (us.some((a, i) => us.slice(i + 1).some(b => comboOf(a, b) && !bewPair(a, b)))) bewPopup();
  });
