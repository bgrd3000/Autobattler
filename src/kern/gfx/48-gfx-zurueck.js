/* Autobattler · Figuren nach der Rückkehr in die Seite neu malen (Florens, 4.12.: „Einheiten sind bei Beginn der Schlacht
   unsichtbar“ – Android Chrome, eigene Figuren die ganze Schlacht, nach Neuladen wieder gut).
   Vermutete Ursache (nicht auf dem Gerät nachgewiesen): Liegt die Seite im Hintergrund, verwirft Android Chrome den Speicher der
   Grafik und der Zeichenflächen. Die Figurenbilder (GF.tex, GM.tex, Schein in GLW) werden je Truppentyp einmal gemalt und
   danach wiederverwendet – waren sie verloren, blieben die eigenen Figuren leer, bis die Seite neu geladen wurde. Neue Gegner
   bekamen frische Bilder und blieben sichtbar.
   Abhilfe: War die Seite länger als ZRK.min ms verborgen oder meldet WebGL „wiederhergestellt“, werden alle Figurenbilder
   verworfen und die Figuren neu aufgestellt (sie erscheinen einmal ohne Gleiten). Das Kartenbild malt 50-main.js schon neu. */
const ZRK = { min: 1000, hid: 0, n: 0 };
function gfxFigReset() {
  if (typeof GFX === 'undefined' || !GFX.ok) return;
  ZRK.n++;
  const drop = M => {
    if (!M) return;
    for (const F of M.values()) {
      const t = Array.isArray(F) ? F[0] : F;
      try {
        if (t && t.source && !t.source.destroyed) t.source.destroy();
      } catch (e) {
        /* schon weg */
      }
    }
    M.clear();
  };
  try {
    if (typeof gfxUnitsClear === 'function') gfxUnitsClear();
    if (typeof gmonClear === 'function') gmonClear();
    if (typeof glwClear === 'function') glwClear();
    if (typeof geClear === 'function') geClear();
    /* Bilder erst nach den Figuren verwerfen: kein Sprite zeigt mehr auf sie */
    if (typeof GF !== 'undefined') drop(GF.tex);
    if (typeof GM !== 'undefined') drop(GM.tex);
    if (typeof GLW !== 'undefined') {
      drop(GLW.F);
      drop(GLW.WF);
      if (GLW.AF) drop(GLW.AF);
    }
  } catch (e) {
    gfxNote('Figuren neu malen fehlgeschlagen – ' + e.message, true);
  }
}
if (typeof document !== 'undefined')
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') return void (ZRK.hid = performance.now());
    if (ZRK.hid && performance.now() - ZRK.hid >= ZRK.min) gfxFigReset();
    ZRK.hid = 0;
  });
hookOn('gfxReady', () => {
  const cv = GFX.app && (GFX.app.canvas || GFX.app.view);
  if (cv && cv.addEventListener)
    cv.addEventListener('webglcontextrestored', () => {
      gfxFigReset();
      if (typeof render === 'function') render();
    });
});
