/* Autobattler · Befehlsleiste beim Aufstellen bleibt sichtbar (Florens, 4.12.: „Die Schaltfläche General aufstellen
   ist unter anderen Knöpfen versteckt“).
   Die Leiste #cmdb (Strategie bzw. General aufstellen, Charaktere ohne Regiment; cmdBar in 42-panels.js) steht seit
   dem 3.12. unter Karte und Heerliste. Auf dem Handy lag sie dort beim Öffnen des Schritts unter den fest stehenden
   Knöpfen „Zurück · Kampf starten“ (#navb, sticky). Jetzt klebt sie selbst unten, direkt über diesen Knöpfen.
   Dieses Modul misst nur und reicht die Maße als CSS-Variablen an die Stile weiter (Block „Befehlsleiste klebt über
   den Knöpfen“ in style.css); ohne das Modul gelten dort Ersatzwerte:
   --navh  Höhe von #navb
   --cmdh  Höhe der Befehlsleiste #cmdb (0, wenn sie leer ist)
   --dptop Oberkante der Karte im Dokument (nur beim Aufstellen gemessen)
   Mit --cmdh und --dptop wird die Karte auf Tablets so klein, dass sie ganz über die beiden Leisten passt
   (To-do 10.12.: Querformat-Tablet 1024 × 768 – die Befehlsleiste lag über dem unteren Rand der Aufstellungszone). */
function cmdFest() {
  const nv = document.getElementById('navb'),
    de = document.documentElement;
  if (!nv || !de || !de.style) return; /* im Testlauf ohne Browser gibt es kein documentElement */
  const cb = document.getElementById('cmdb'),
    bw = document.querySelector('.flow .bwrap');
  de.style.setProperty('--navh', (nv.offsetHeight || 0) + 'px');
  de.style.setProperty('--cmdh', (cb && cb.childElementCount ? cb.offsetHeight || 0 : 0) + 'px');
  if (bw && document.body && document.body.dataset.st === 'deploy')
    de.style.setProperty('--dptop', Math.round(bw.getBoundingClientRect().top + (window.scrollY || 0)) + 'px');
}
if (typeof document !== 'undefined' && typeof SERVER === 'undefined') {
  hookOn('render', cmdFest);
  if (typeof addEventListener === 'function') addEventListener('resize', cmdFest);
}
