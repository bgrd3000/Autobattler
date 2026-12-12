/* Autobattler · Taktik zählt (Florens, 12.12.: „Ja, Taktik stärker gewichten“ – damit kluge Generäle auch gewinnen;
   Doc claude/general-ki.md). Stellschrauben des Nahkampfs, die Führung belohnen:
   – flanke / ruecken / amboss: Angriff in Flanke und Rücken (hitMods, 21-treffer.js); Hammer und Amboss in die Flanke.
   – ueber: Überzahl – steht ein Regiment mit mehreren feindlichen Regimentern im Nahkampf, trifft jeder Angreifer
     um diesen Anteil je weiterem Gegner härter (höchstens ueberMax weitere). Wer allein gegen zwei steht, verliert.
   Mit den Werten flanke 1,5 · ruecken 2 · amboss 1,75 · ueber 0 ist alles wie vor dem 12.12. (bitgleich). */
const TAKT = {
  flanke: 1.5,
  ruecken: 2,
  amboss: 1.75,
  ueber: 0,
  ueberMax: 2
};
/* Zahl der weiteren Gegner, die mit t im Nahkampf stehen (außer u) */
function taktUeber(u, t, us) {
  let n = 0;
  for (const o of us) if (o !== u && o.hp > 0 && o.side === u.side && !o.flee && !UB(o).king && !o.sg && gapAB(o, t) <= 1.5) n++;
  return Math.min(TAKT.ueberMax, n);
}
