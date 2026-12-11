/* Autobattler · Schauplätze der Geschichten und eigene Wahrzeichen (Hauptstory, Florens 11.12.: „Die Auswahl der
   Schlachtfelder muss zur Geschichte passen.“ / „Eventuell neue Schlachtfelder bauen, die passen“).
     regSchauplatz(M)        Schlachtfeld einer Geschichte (Felder wie regKarte, dazu schau: Schlüssel). Es kommt nie in die
                             gewöhnliche Auswahl (site: 'saga'); die Geschichte ruft es über seinen Schlüssel auf
                             (schauIndex). 20-karten.js hängt die Schauplätze samt großer Fassung hinter alle anderen Karten,
                             damit die Plätze der bisherigen Karten gleich bleiben.
     regWahrzeichen(k, W)    neues Wahrzeichen für marks: [k, x, y, z, Drehung°]
                               ter(u, v, rr, z)  Geländeart an dieser Stelle (TC.*) oder undefined; u/v in der Drehung
                               draw(z, H)        Bild in Draufsicht, H = Zeichenhilfen aus paintMarks (41-board-gelaende.js)
   Inhalt: src/inhalt/schauplaetze/. */
const SCHAUPLATZ = [],
  WAHRZ = {};
function regSchauplatz(M) {
  SCHAUPLATZ.push({ site: 'saga', ...M });
}
function regWahrzeichen(k, W) {
  WAHRZ[k] = W;
}
/* MAPS-Platz eines Schauplatzes; big = große Fassung fürs letzte Drittel des Feldzugs */
const schauIndex = (k, big) => MAPS.findIndex(M => M.schau === k && !!M.big === !!big);
