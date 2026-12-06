/* Autobattler · Bewährt – Anzeige (Regel: kern/regeln/31-bewaehrt.js; Florens, 6.12.: „Einen klaren bewährt Marker
   zeigen. Regel klarmachen mit einem Pop-up?“).
   - bewMark(u): Winkel-Abzeichen an einem bewährten Regiment (Heerliste beim Aufstellen, Armeelager, Bau-Option)
   - bewOpt(p): gesperrte Kombination in der Bauliste → { cls, note }
   - bewPopup(): Erklär-Fenster
   42-panels.js, 42-deploy.js und 42-armeelager.js rufen sie nur auf. */
const bewSVG = () => '<svg class="bwi" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l7-6 7 6M5 19l7-6 7 6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  /* Abzeichen an einem Regiment: Winkel = bewährt; nichts, solange es neu ist */
  bewMark = u => (BEW.on && u && u.bw ? `<i class="bwm" title="Bewährt: hat eine Schlacht geschlagen">${bewSVG()}</i>` : ''),
  /* Bau-Option „Kombinieren“: gesperrt, solange ein Regiment nicht bewährt ist → { cls, note } */
  bewOpt = p => {
    if (!BEW.on || p.k !== 'c' || bewPair(p.a, p.c)) return { cls: '', note: '' };
    const neu = [p.a, p.c].filter(u => !bewOk(u)).map(u => U[u.t].n);
    return { cls: ' bwlock', note: `<em class="bwl">Erst nach einer Schlacht – noch nicht bewährt: ${[...new Set(neu)].join(', ')}</em>` };
  };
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
