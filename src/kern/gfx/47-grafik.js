/* Autobattler · Grafik-Schalter „Scharf · Flüssig“ (Florens, 3.12.: „Einheiten wesentlich weniger hochauflösend“ –
   der Leistungswächter hatte nach einem Ruckeln die Auflösung bis zum Neuladen halbiert; gewählt: Schalter).
     Scharf (Standard): volle Auflösung des Bildschirms (höchstens doppelt), immer. Ruckelt es, spart der
                        Leistungswächter nur noch bei Spuren und Funken (39-gfx-perf.js).
     Flüssig:           einfache Auflösung von Anfang an – auf hochauflösenden Bildschirmen weicher, dafür ruhiger.
   Gilt für dieses Gerät (localStorage), auch im Mehrspieler; umschaltbar in den Spieloptionen und im Menü (Übersicht).
   Neue Stufe: Eintrag in GRAF.lv. */
const GRAF = {
  k: 'kampagne.grafik',
  lv: {
    scharf: { n: 'Scharf', d: 'Volle Bildschärfe. Ruckelt eine Schlacht, spart das Spiel nur bei Spuren und Funken.', res: () => Math.min(2, (typeof devicePixelRatio !== 'undefined' && devicePixelRatio) || 1) },
    fluessig: { n: 'Flüssig', d: 'Halbe Bildschärfe auf hochauflösenden Bildschirmen – läuft auf schwachen Geräten ruhiger.', res: () => 1 }
  }
};
function grafMode() {
  try {
    const v = localStorage.getItem(GRAF.k);
    return GRAF.lv[v] ? v : 'scharf';
  } catch (e) {
    return 'scharf';
  }
}
function grafSet(v) {
  if (!GRAF.lv[v]) return;
  try {
    localStorage.setItem(GRAF.k, v);
  } catch (e) {
    /* ohne Speicher gilt die Wahl bis zum Neuladen nicht weiter – die Bühne wird trotzdem sofort umgestellt */
  }
  GRAF.cur = v;
  /* Gelände in der neuen Auflösung neu malen (41-terrain-hd.js) */
  if (typeof paintKey !== 'undefined') paintKey = '';
  grafApply();
}
const grafNow = () => GRAF.cur || grafMode();
/* Auflösung der PixiJS-Bühne an die Wahl anpassen; Knopf im Menü beschriften */
function grafApply() {
  const b = typeof document !== 'undefined' && document.getElementById('grafB');
  if (b) b.textContent = '🖼 Grafik: ' + GRAF.lv[grafNow()].n;
  if (typeof GFX === 'undefined' || !GFX.app || !GFX.app.renderer) return;
  const r = GFX.app.renderer,
    base = GRAF.lv[grafNow()].res(),
    /* GRAF.adj: andere Module dürfen die Auflösung zeitweise anheben (42-deploy-klar.js: Aufstellen, Zoom) */
    want = GRAF.adj ? GRAF.adj(base) : base;
  if (r.resolution !== want) {
    r.resolution = want;
    GFX.app.resize();
  }
}
/* Zeile für die Spieloptionen (47-setup.js) */
const grafRow = () =>
  `<div class="cfgr"><span class="lbl">Grafik</span>${Object.keys(GRAF.lv)
    .map(k => `<button class="fch${k === grafNow() ? ' on' : ''}" data-a="grafV" data-v="${k}">${GRAF.lv[k].n}</button>`)
    .join('')}</div><p class="note">${GRAF.lv[grafNow()].d}</p>`;
if (typeof setupPage === 'function') {
  setupPage = huelle('setupPage', setupPage, function (weiter) {
    const h = weiter.apply(this, arguments);
    return h.replace('<div class="suseats">', grafRow() + '<div class="suseats">');
  });
}
regAct({
  /* Spieloptionen: Stufe wählen */
  grafV: v => {
    grafSet(v);
    if (typeof startRender === 'function') startRender();
  },
  /* Menü: umschalten */
  grafik: () => {
    const ks = Object.keys(GRAF.lv);
    grafSet(ks[(ks.indexOf(grafNow()) + 1) % ks.length]);
  }
});
hookOn('gfxReady', grafApply);
if (typeof document !== 'undefined') grafApply();
