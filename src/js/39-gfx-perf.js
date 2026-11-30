/* Autobattler · Leistungswächter (PixiJS): misst in der Schlacht die Bildzeit auf dem Gerät und nimmt in Stufen
   Last heraus, wenn es stockt – ohne Einstellung, nur abwärts (kein Hin und Her), bis zum Neuladen.
     Stufe 1: keine Spuren, halb so viele Funken und Splitter
     Stufe 2: zusätzlich einfache Auflösung statt doppelter (auf Handys die größte Entlastung)
   Neue Stufe: Eintrag in PERF_STEP. Im Test-Build zeigt eine kleine Zeile am Spielfeld Bildzeit und Stufe. */
const PERF = { lv: 0, ema: 16, slow: 0, wait: 0, last: 0, n: 0, el: null, worst: 0 },
  PERF_SLOW = 34 /* ms je Bild – darunter sind es weniger als 30 Bilder je Sekunde */,
  PERF_HOLD = 3000; /* ms am Stück zu langsam, bevor eine Stufe fällt */
const PERF_STEP = [
  () => {
    if (typeof LIFE !== 'undefined') LIFE.fps.battle = 10;
    TRK.off = true;
    trkClear();
    GX.max = Math.round(GX.max / 2);
  },
  () => {
    const r = GFX.app.renderer;
    if (r.resolution > 1) {
      r.resolution = 1;
      GFX.app.resize();
    }
  }
];
function perfDown() {
  const f = PERF_STEP[PERF.lv];
  if (!f) return;
  PERF.lv++;
  try {
    f();
  } catch (e) {
    gfxNote('Leistungswächter: Stufe ' + PERF.lv + ' nicht anwendbar – ' + e.message, true);
  }
  gfxNote('Leistungswächter: Stufe ' + PERF.lv + ' (Bildzeit ' + PERF.ema.toFixed(0) + ' ms)');
}
function perfTick() {
  const now = performance.now(),
    d = now - PERF.last;
  PERF.last = now;
  /* nur die laufende Schlacht zählt; Lücken (Tab im Hintergrund, Schlachtberechnung) nicht */
  if (typeof S === 'undefined' || S.phase !== 'battle' || d <= 0 || d > 400) return void (PERF.slow = 0);
  PERF.ema += (d - PERF.ema) * 0.08;
  PERF.worst = Math.max(PERF.worst * 0.995, d);
  if (PERF.wait > 0) PERF.wait -= d;
  else if (PERF.ema > PERF_SLOW) {
    if ((PERF.slow += d) >= PERF_HOLD) {
      perfDown();
      PERF.slow = 0;
      PERF.wait = PERF_HOLD; /* erst wirken lassen, dann weiter messen */
    }
  } else PERF.slow = 0;
  if (TESTB && ++PERF.n % 30 === 0) perfShow();
}
/* Test-Build: Bildzeit (Mittel / schlechtestes Bild) und Stufe als kleine Zeile am Spielfeld */
function perfShow() {
  const bd = $('board');
  if (!bd) return;
  if (!PERF.el) {
    PERF.el = document.createElement('div');
    PERF.el.id = 'perfN';
    bd.appendChild(PERF.el);
  }
  PERF.el.textContent = `${PERF.ema.toFixed(0)} ms · max ${PERF.worst.toFixed(0)} · Stufe ${PERF.lv}`;
}
hookOn('gfxReady', () => GFX.app.ticker.add(perfTick));
