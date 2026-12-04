/* Autobattler · Befehlsleiste beim Aufstellen bleibt sichtbar (Florens, 4.12.: „Die Schaltfläche General aufstellen
   ist unter anderen Knöpfen versteckt“).
   Die Leiste #cmdb (Strategie bzw. General aufstellen, Charaktere ohne Regiment; cmdBar in 42-panels.js) steht seit
   dem 3.12. unter Karte und Heerliste. Auf dem Handy lag sie dort beim Öffnen des Schritts unter den fest stehenden
   Knöpfen „Zurück · Kampf starten“ (#navb, sticky). Jetzt klebt sie selbst unten, direkt über diesen Knöpfen.
   Dieses Modul misst nur die Höhe von #navb und reicht sie als --navh an die Stile weiter (Block „Befehlsleiste
   klebt über den Knöpfen“ in style.css); ohne das Modul gilt dort der Ersatzwert. */
function cmdFest() {
  const nv = document.getElementById('navb'),
    de = document.documentElement;
  if (!nv || !de || !de.style) return; /* im Testlauf ohne Browser gibt es kein documentElement */
  de.style.setProperty('--navh', (nv.offsetHeight || 0) + 'px');
}
if (typeof document !== 'undefined' && typeof SERVER === 'undefined') {
  hookOn('render', cmdFest);
  if (typeof addEventListener === 'function') addEventListener('resize', cmdFest);
}
