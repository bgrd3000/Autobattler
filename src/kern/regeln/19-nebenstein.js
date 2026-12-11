/* Autobattler · Nebensteine für Stufe 2 (Florens, 12.12., Karte im Hauptthread: „Jede Stufe-2-Kombination braucht
   zusätzlich einen Nebenstein“). Doc: claude/nebensteine.md
   Jede Stufe-2-Kombination eines Volkes braucht beim Kombinieren einen Rohstoff aus dem Lager, den das Volk sonst wenig
   nutzt und der zur Einheit passt – Teil „nebenstein“ in <f>-tabellen.js ({ Kürzel der Stufe-2-Einheit: Rohstoff }).
   Er wird verbraucht (der schwächste passende), seine Güte zählt nicht. Stufe 3 bleibt beim Element-Stein (needEl,
   19-stufe3.js); seltene Stränge brauchen keinen (Florens: „Nein, nur normale Kombis“).
   Prüfen, Bezahlen und Anzeigen laufen über dieselben Wege wie beim Element-Stein (kombiStein, volkNeed* in 19-volk.js).
   KI (aufheben, im Draft nehmen, Hilfe): 32-ai-neben.js. Regeltext: 33-nebenstein.js. */
const NEBEN = volkTeilFlach('nebenstein');
for (const c in NEBEN) {
  const T = U[c],
    k = NEBEN[c];
  if (T && T.tier === 2 && !T.rsec && !T.cre && RES[k] && !RES[k].el) T.neben = k;
}
/* alle Stufe-2-Kombinationen eines Volkes mit ihrem Nebenstein: [Kürzel, Rohstoff] */
const nebenListe = f =>
  Object.keys(U)
    .filter(c => U[c].fac === f && U[c].neben && !U[c].rsec)
    .map(c => [c, U[c].neben]);
