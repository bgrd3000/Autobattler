/* Autobattler · Geschosse passend zur Waffe (Florens 5.12., Ideenliste Prio 7: „einige Gewehrschützen schießen Pfeile“).
   Nur Grafik. volleyPlan (41-board-ebenen.js) wählte die Art nach Kampfwerten (pierce → Kugel, line → Kanonenkugel,
   splash + Reichweite → Stein, sonst Pfeil). Jetzt entscheidet bei „Pfeil“ die Waffe der Einheit (wp):
   Gewehr → Kugel, Armbrust → Bolzen, Wurfspeer → Wurfspeer, Stab → Zauber, Fackel → Feuer; Einheiten ohne wp über GSU.
   Kanonen, Steine und Zauber, die schon passen, bleiben. Neue Waffe: Eintrag in GSW; neue Geschossart: GXARROW
   (38-gfx-fx.js) bzw. die Tabellen in gxShot und volley. */
const GSW = {
  bow: 'arrow',
  gun: 'bullet',
  xbow: 'quarrel',
  jav: 'jav',
  staff: 'magic',
  torch: 'magic'
};
/* Einheiten ohne Waffe (wp): Kürzel → Art; verbundene Einheiten (z. B. rMS_rSK) über ihren letzten Teil */
const GSU = { bRB: 'arrow', hBG: 'arrow', ePE: 'jav', oKN: 'jav', zMO: 'magic', hGR: 'ball', rSK: 'magic' };
/* Farbe der Zaubergeschosse ohne eigene Zauberfarbe (magCol): Fackel Feuer, Kröte Schleim, sonst heller Schein */
const GSF = { torch: '#ff8a2a', rSK: '#8fd14f', zMO: '#7fd8ff', '': '#f4e6a8' };
const gsKey = t => (GSU[t] ? t : String(t).split('_').pop());
/* Geschossart für Einheit t, wenn die Kampfwerte „Pfeil“ ergeben hätten */
function gsKind(t) {
  /* Waffe über wpnOf (rechnet sie bei Kombinationen aus den Eltern aus, wenn sie noch nicht gesetzt ist) */
  const k = gsKey(t);
  return GSU[k] || GSW[U[t] ? wpnOf(t) : ''] || 'arrow';
}
/* Raketen (Florens, 9.12.: „Raketenwerfer sollte wie Raketenwerfer schießen"): Raketenwerfer und Salvenkarren schießen
   immer Raketen – schlingernde Bahn mit Funkenschweif und Rauch, Explosion beim Einschlag (gxShot 'rocket', 38-gfx-fx.js);
   verbundene Einheiten (seltene, Abarten) über ihren letzten Teil bzw. die Vorlage */
const GSRAK = new Set(['zRW', 'zPW']),
  gsRakete = t => GSRAK.has(gsKey(t)) || GSRAK.has(t) || !!(RCV && RCV[t] && GSRAK.has(RCV[t].r));
const gsCol = t => GSF[U[t] ? wpnOf(t) : ''] || GSF[gsKey(t)] || GSF[''];
{
  volleyPlan = huelle('volleyPlan', volleyPlan, function (weiter, ev, fr) {
    const P = weiter(ev, fr);
    if (gsRakete(ev.n)) {
      P.kind = 'rocket';
      P.cnt = Math.max(2, Math.min(P.cnt, 6));
      return P;
    }
    if (P.kind !== 'arrow') return P;
    const k = gsKind(ev.n);
    if (k === 'arrow') return P;
    P.kind = k;
    if (k === 'magic') {
      P.mc = gsCol(ev.n);
      /* Zauber fliegen einzeln, nicht als Salve – überzählige Geschosse gehen ans Budget zurück */
      const n = Math.min(P.cnt, 4);
      fxBudget += P.cnt - n;
      P.cnt = n;
    }
    return P;
  });
}
