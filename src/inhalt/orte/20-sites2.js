/* Autobattler · Karten der 20 neuen besonderen Orte (Florens, 2.12., 19:50: „Die besonderen Karten kommen zu oft, dafür
   könnte es dann noch mehr geben. Es sollen wirklich Entdeckungen sein.“ Entschieden: 8 %, 20 neue Orte).
   Jeder Ort hat ein eigenes Schlachtfeld in seiner Landschaft; der Ort selbst liegt genau in der Mitte (40|50) und wird
   von 33-sites2.js gemalt, die Stimmung von 41-site-mood2.js. Die Karten sind punktsymmetrisch (fair, mir/mirM aus
   20-world.js) und kommen nie in die normale Kartenwahl (Feld site). Wie bei den ersten fünf Orten gibt es jede Karte
   auch als große Fassung (big: 1) für das letzte Drittel des Feldzugs.
   Jeder Ort steht mit Karte, Ort und Stimmung in seiner Datei ort-<schlüssel>.js (regOrt, 20-ort-register.js). */
const MAPS2 = Object.keys(ORTE).map(k => ORTE[k].karte);
/* normale Fassung und große Fassung (gleiches Raster, weiter gespreizt – wie bei den ersten fünf Orten); beide wie alle
   Karten auf Schritte umrechnen (mapScale, 20-world.js) */
MAPS2.map(M => [M, { ...JSON.parse(JSON.stringify(M)), big: 1 }])
  .flat()
  .forEach(M => MAPS.push(mapScale(M) || M));
