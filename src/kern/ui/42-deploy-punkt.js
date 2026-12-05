/* Autobattler · Aufstellen: Bildschirmpunkt → Stelle auf der Karte
   bdFrac(b, cx, cy) rechnet einen Bildschirmpunkt in den Anteil (0…1) der Karte um; b = getBoundingClientRect des Felds.
   Benutzt von 41-board.js (Tippen, Ziehen), 50-main.js (Ablegen aus der Heerliste), 42-deploy-zoom.js (Zoom). */
function bdFrac(b, cx, cy) {
  return [(cx - b.left) / b.width, (cy - b.top) / b.height];
}
