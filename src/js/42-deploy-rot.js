/* Autobattler · Aufstellen bei seitlichen Schlachten: gedrehte Ansicht (Florens, 2.12.)
   Bei seitlichen Karten liegt die eigene Zone links als schmaler, hoher Streifen – beim Aufstellen unübersichtlich.
   Deshalb wird das Feld NUR beim Aufstellen um 90° gedreht gezeigt: eigene Zone breit unten, Gegner oben, genau wie
   bei den anderen Schlachten. Die Schlacht selbst läuft danach unverändert von links nach rechts.
   Gedreht wird allein die Anzeige (CSS, Klasse latr an .bwrap); alle Positionen und Regeln bleiben, wie sie sind.
   Dieses Modul liefert die zwei Dinge, die andere Stellen dafür brauchen:
     dpRot()            – gilt die gedrehte Ansicht gerade?
     bdFrac(b, cx, cy)  – Bildschirmpunkt → Anteil (0…1) in der ungedrehten Karte; b = getBoundingClientRect des Felds
   Benutzt von 41-board.js (Tippen, Ziehen), 50-main.js (Ablegen aus der Heerliste), 42-deploy-zoom.js (Zoom),
   42-panels.js (Klasse setzen). Aufrecht bleiben Feldzeichen (--latr in 41-board.js) und Einzelmarken (style.css). */
const dpRot = () =>
  typeof S !== 'undefined' && !!S && S.phase === 'build' && S.step === 'deploy' && !!S.map && isLat(S.map);
function bdFrac(b, cx, cy) {
  const u = (cx - b.left) / b.width,
    v = (cy - b.top) / b.height;
  /* Anzeige ist um 90° gegen den Uhrzeigersinn gedreht: rechts auf dem Schirm = unten in der Karte */
  return dpRot() ? [1 - v, u] : [u, v];
}
