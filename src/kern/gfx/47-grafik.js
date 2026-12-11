/* Autobattler · Auflösung der Grafik-Bühne (PixiJS): immer volle Bildschärfe – Bildschirmdichte, höchstens doppelt.
   Die Stufen „Scharf · Flüssig“ sind entfernt (Florens, 11.12.: „Braucht es die zwei Grafik Stufen noch?“ – gewählt:
   immer volle Schärfe). Ruckelt eine Schlacht, spart der Leistungswächter nur bei Spuren und Funken (39-gfx-perf.js).
   GRAF.adj: andere Module dürfen die Auflösung zeitweise anheben (42-deploy-klar.js: Aufstellen, Zoom). */
const GRAF = {
  k: 'kampagne.grafik' /* alter Speicherschlüssel der entfernten Stufenwahl – wird beim Laden gelöscht */,
  max: 2,
  res: () => Math.min(GRAF.max, (typeof devicePixelRatio !== 'undefined' && devicePixelRatio) || 1)
};
/* Auflösung der Bühne setzen (beim Start und wenn GRAF.adj etwas anderes will) */
function grafApply() {
  if (typeof GFX === 'undefined' || !GFX.app || !GFX.app.renderer) return;
  const r = GFX.app.renderer,
    base = GRAF.res(),
    want = GRAF.adj ? GRAF.adj(base) : base;
  if (r.resolution !== want) {
    r.resolution = want;
    GFX.app.resize();
  }
}
try {
  localStorage.removeItem(GRAF.k);
} catch (e) {
  /* ohne Speicher nichts zu löschen */
}
hookOn('gfxReady', grafApply);
if (typeof document !== 'undefined') grafApply();
