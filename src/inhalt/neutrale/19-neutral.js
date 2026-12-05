/* Autobattler · Neutrale Heere: Banditen, Renegaten, Raubritter, Monster (Florens, 3.12.2026, 09:43).
   Multiple-Choice: tauchen als Feld in der Kartenwahl und über Ereignisse auf; vier Heere zu je 4–5 Einheiten;
   so stark wie das KI-Heer derselben Schlacht (Feldzug-Logik in 33-neutral.js).
   Die neutralen Völker melden sich wie die neuen Völker über regVolk an (Einheiten, Farben der Figuren), werden aber
   aus FK wieder herausgenommen: man kann sie nicht spielen, nicht wählen und nicht bauen (keine Rezepte).
   NEUF: Schlüssel → Name, Text, Namen der Heere, Gewichte der Einheiten.
   Jedes Heer steht in seinem Ordner (inhalt/neutrale/<kürzel>/<kürzel>-heer.js) und meldet sich mit regNeutral an. */
const NEUF = {};
function regNeutral(f, V) {
  regVolk(f, V);
  VOLK[f].neu = 1;
  /* in FAC nicht aufzählbar: Name und Text sind da (FAC[f].n), aber Schleifen über alle Völker sehen sie nicht */
  const F = FAC[f];
  delete FAC[f];
  Object.defineProperty(FAC, f, { value: F, enumerable: false, writable: true, configurable: true });
  const i = FK.indexOf(f);
  if (i >= 0) FK.splice(i, 1);
  NEUF[f] = { n: V.n, d: V.d, names: V.names, w: V.w || {} };
}
