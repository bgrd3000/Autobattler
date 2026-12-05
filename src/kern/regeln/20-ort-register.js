/* Autobattler · Besondere Orte als Pakete (Umbau Stufe 5, claude/umbau-stufe-5d.md)
   Jeder besondere Ort meldet sich mit einer Datei src/inhalt/orte/ort-<schlüssel>.js über regOrt an und bringt mit:
     nr        feste Plätze seiner Karten in MAPS [normal, groß] – sie stehen in Spielständen und ändern sich nie
     karte     sein Schlachtfeld (der Ort liegt in der Mitte)
     ort       Name, Lohn-Text, Artefakt oder eigene Belohnung; die neuen Orte dazu ihr Bild (draw)
     stimmung  Abdunkeln, Leuchten, Teilchen (neue Orte: Zahlen; die ersten fünf malen selbst: dk, lt)
   Die ersten fünf Orte (ohne draw) regelt 33-heroes.js, die neuen 33-sites2.js. 20-karten.js stellt MAPS zusammen.
     ORTE[k]   das ganze Paket
     ortTeil(feld[, neu])   { Ort: Paket[feld] } – neu = true nur neue Orte, false nur die ersten fünf */
const ORTE = {};
function regOrt(k, P) {
  ORTE[k] = P;
}
const ortTeil = (feld, neu) =>
  Object.fromEntries(
    Object.keys(ORTE)
      .filter(k => ORTE[k][feld] !== undefined && (neu === undefined || !!ORTE[k].ort.draw === neu))
      .map(k => [k, ORTE[k][feld]])
  );
