/* Autobattler · Besondere Orte als Pakete (Umbau Stufe 5, claude/umbau-stufe-5.md)
   Jeder besondere Ort meldet sich mit einer Datei src/inhalt/orte/ort-<schlüssel>.js über regOrt an und bringt sein
   Schlachtfeld, seine Regeln samt Bild und seine Stimmung mit. Die Reihenfolge der Anmeldung ist die Reihenfolge der
   Karten in MAPS (20-sites2.js hängt sie an) – neue Orte deshalb hinten anfügen, sonst verschieben sich die Nummern
   der Karten in Spielständen.
     ORTE[k]          das ganze Paket          ortTeil(feld)   { Ort: Paket[feld] } */
const ORTE = {};
function regOrt(k, P) {
  ORTE[k] = P;
}
const ortTeil = feld => Object.fromEntries(Object.keys(ORTE).filter(k => ORTE[k][feld] !== undefined).map(k => [k, ORTE[k][feld]]));
