/* Autobattler · Meilensteine der Kompanie: schalten Völker und Helden frei (Gerüst: kern/regeln/33-kompanie.js,
   Doc claude/kompanie.md). Eine neue Kompanie führt Barbaren, Zwerge, Orks und Hochelfen; als Gegner treten alle Völker
   an. Neuer Meilenstein: regMeilenstein(Kürzel, { n, d, ok: K → bool, frei: { volk: [...], held: [...] } }).
   K = Stand der Kompanie nach dem Feldzug: runs, best (meiste Schlachten in einem Feldzug), siege, gold (Gold-Trophäen). */
regMeilenstein('narben', { n: 'Erste Narben', d: 'Halte 6 Schlachten in einem Feldzug durch.', ok: K => K.best >= 6, frei: { volk: ['de'] } });
regMeilenstein('zehnsiege', { n: 'Zehn Siege', d: 'Gewinne insgesamt 10 Schlachten.', ok: K => K.siege >= 10, frei: { volk: ['gr'] } });
regMeilenstein('dreifeld', { n: 'Drei Feldzüge', d: 'Beende 3 Feldzüge.', ok: K => K.runs >= 3, frei: { volk: ['mb'] } });
regMeilenstein('gold', { n: 'Gold im Saal', d: 'Erringe eine Gold-Trophäe.', ok: K => K.gold >= 1, frei: { volk: ['sr'] } });
regMeilenstein('ferne', {
  n: 'Ruf in der Ferne',
  d: 'Halte 10 Schlachten in einem Feldzug durch.',
  ok: K => K.best >= 10,
  frei: { held: typeof HELDW !== 'undefined' ? Object.keys(HELDW) : [] }
});
/* Name dessen, was ein Meilenstein freischaltet (für Anzeige und Meldung) */
function kompFreiTxt(M) {
  const F = M.frei || {},
    v = [].concat(F.volk || []).filter(f => FAC[f]).map(f => `Volk: ${FAC[f].n}`),
    h = (F.held || []).filter(c => HERO[c]).map(c => HERO[c].n);
  return [...v, ...(h.length ? [`Wanderer: ${h.join(', ')}`] : [])].join(' · ');
}
