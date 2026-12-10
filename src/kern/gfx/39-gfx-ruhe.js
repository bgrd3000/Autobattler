/* Autobattler · Ruhe, solange das Spielfeld nicht zu sehen ist (Leistung, Runde 3 – claude/leistung.md)
   Beim Kaufen, Rüsten, in Menüs oder wenn das Feld aus dem Bild gescrollt ist, liefen bisher Grafik-Engine (Takt mit
   bis zu 60 Bildern je Sekunde) und lebendige Karte (30 Bilder, je Bild zwei Leinwände zur Grafikkarte) unsichtbar weiter –
   beim Rüsten gingen dafür gemessen drei Viertel der Rechenzeit drauf. Jetzt stehen beide still, bis das Feld wieder
   sichtbar wird. Zu sehen ist dabei nichts anderes: Was hinter dem Menü liegt, sieht ohnehin niemand.
   Geprüft wird (1) nach jedem render() – Schrittwechsel, Fenster auf und zu – sofort, damit das Feld im selben Bild
   wieder läuft, in dem es erscheint, und (2) über einen IntersectionObserver, wenn das Feld aus dem Bild gescrollt wird.
   Andere Teile fragen feldZu(); die lebendige Karte (39-gfx-life.js) tut das schon. */
const FELDRUHE = { zu: false, imBild: true, io: null };
const feldZu = () => FELDRUHE.zu;
function feldRuhePruefen() {
  const bd = typeof $ === 'function' && $('board');
  /* offsetParent ist null, wenn das Feld (oder ein Vorfahr) verborgen ist; die Seite wird nach render() ohnehin vermessen */
  const zu = !bd || !bd.offsetParent || !FELDRUHE.imBild;
  if (zu === FELDRUHE.zu) return;
  FELDRUHE.zu = zu;
  const tk = typeof GFX !== 'undefined' && GFX.app && GFX.app.ticker;
  if (!tk) return;
  if (zu) tk.stop();
  else if (!tk.started) tk.start();
}
function feldRuheAn() {
  const bd = typeof $ === 'function' && $('board');
  if (!bd || FELDRUHE.io || typeof IntersectionObserver === 'undefined') return;
  FELDRUHE.io = new IntersectionObserver(L => {
    const e = L[L.length - 1];
    FELDRUHE.imBild = !!(e && e.isIntersecting);
    feldRuhePruefen();
  });
  FELDRUHE.io.observe(bd);
}
if (typeof document !== 'undefined' && typeof hookOn === 'function') {
  hookOn('render', feldRuhePruefen);
  hookOn('gfxReady', () => {
    feldRuheAn();
    FELDRUHE.zu = false; /* Takt läuft nach dem Anlegen: Zustand neu bestimmen */
    feldRuhePruefen();
  });
}
