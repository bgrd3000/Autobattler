/* Autobattler · Aufstellen: Bildschirmpunkt → Stelle auf der Karte
   bdFrac(b, cx, cy) rechnet einen Bildschirmpunkt in den Anteil (0…1) der Karte um; b = getBoundingClientRect des Felds.
   Benutzt von 41-board.js (Tippen, Ziehen), 50-main.js (Ablegen aus der Heerliste), 42-deploy-zoom.js (Zoom).

   Geschichte: Am 2.12. zeigte dieses Modul seitliche Karten beim Aufstellen um 90° gedreht (eigene Zone unten).
   Florens am selben Abend: „Die Karte drehen ist nicht gut" – aufgestellt wird wieder auf der Karte, wie sie in der
   Schlacht liegt. dpRot() bleibt als Schalter für die Aufrufer und ist immer aus; die Drehung in style.css ist entfernt. */
const dpRot = () => false;
function bdFrac(b, cx, cy) {
  return [(cx - b.left) / b.width, (cy - b.top) / b.height];
}
