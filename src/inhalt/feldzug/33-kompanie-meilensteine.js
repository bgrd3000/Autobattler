/* Autobattler · Meilensteine der Kompanie: schalten Völker und Helden frei (Gerüst: kern/regeln/33-kompanie.js,
   Doc claude/kompanie.md). Eine neue Kompanie führt die einfacheren Völker Barbaren, Dunkelelfen, Zwerge und Hochelfen; gesperrt sind
   die komplexeren (Florens, 11.12., 23:08: „Gesperrt am Anfang die komplexeren völker.“): Orks (Ritterstand), Moorbrut,
   Sonnenreich, Welkender Hain (eigene Mechaniken, der Hain mit den meisten); als Gegner treten alle Völker
   an. Neuer Meilenstein: regMeilenstein(Kürzel, { n, d, ok: K → bool, frei: { volk: [...], held: [...] } }).
   K = Stand der Kompanie nach dem Feldzug: runs, best (meiste Schlachten in einem Feldzug), siege, gold (Gold-Trophäen). */
regMeilenstein('narben', { n: 'Erste Narben', d: 'Halte 6 Schlachten in einem Feldzug durch.', ok: K => K.best >= 6, frei: { volk: ['or'] } });
regMeilenstein('zehnsiege', { n: 'Zehn Siege', d: 'Gewinne insgesamt 10 Schlachten.', ok: K => K.siege >= 10, frei: { volk: ['sr'] } });
regMeilenstein('dreifeld', { n: 'Drei Feldzüge', d: 'Beende 3 Feldzüge.', ok: K => K.runs >= 3, frei: { volk: ['mb'] } });
regMeilenstein('gold', { n: 'Gold im Saal', d: 'Erringe eine Gold-Trophäe.', ok: K => K.gold >= 1, frei: { volk: ['gr'] } });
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
