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
  if (TESTB && typeof perfLogFrame === 'function') perfLogFrame(d);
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
  PERF.el.textContent = `${PERF.ema.toFixed(0)} ms · max ${PERF.worst.toFixed(0)} · Stufe ${PERF.lv}` + perfSecTxt();
}
hookOn('gfxReady', () => GFX.app.ticker.add(perfTick));

/* Test-Build: Wohin geht die Zeit auf diesem Gerät? Drei Abschnitte werden mit der Uhr gemessen und in der kleinen
   Zeile am Spielfeld gezeigt (Mittel/längster Lauf in ms, dahinter Läufe je Sekunde):
     Schritt  – ein Schritt der Schlacht (renderTick: Feld, Seitenlisten, Statuszeile)
     Umgebung – ein Bild der lebendigen Karte samt Übergabe der beiden Leinwände an die Grafikkarte
     Bühne    – ein Bild der Grafik-Engine (Aufbereiten und Absenden; die Arbeit der Grafikkarte selbst steckt nicht drin)
   Bleibt die Summe weit unter der Bildzeit, wartet das Gerät auf die Grafikkarte. Neuer Abschnitt: perfWrap(). */
const PSEC = {};
function perfWrap(name, f, sub) {
  /* fr/fn: Zeit und Läufe seit dem letzten Bild (für das Haker-Protokoll); sub: Teil eines anderen Abschnitts, nicht in der Zeile */
  const P = (PSEC[name] = { sum: 0, n: 0, max: 0, t0: 0, fr: 0, fn: 0, sub: !!sub });
  return function (...a) {
    const t = performance.now();
    try {
      return f.apply(this, a);
    } finally {
      const d = performance.now() - t;
      P.fr += d;
      P.fn++;
      if (typeof S !== 'undefined' && S && S.phase === 'battle') {
        if (!P.n) P.t0 = t;
        P.sum += d;
        P.n++;
        if (d > P.max) P.max = d;
      }
    }
  };
}
function perfSecTxt() {
  const now = performance.now(),
    L = Object.entries(PSEC)
      .filter(([, P]) => P.n && !P.sub)
      .map(([k, P]) => `${k} ${(P.sum / P.n).toFixed(1)}/${P.max.toFixed(0)} ×${(P.n / Math.max(0.5, (now - P.t0) / 1000)).toFixed(0)}`);
  return (L.length ? ' · ' + L.join(' · ') : '') + (typeof perfLogTxt === 'function' ? perfLogTxt() : '');
}
if (TESTB)
  hookOn('gfxReady', () => {
    if (typeof renderTick === 'function') renderTick = perfWrap('Schritt', renderTick);
    if (typeof lifeFrame === 'function') lifeFrame = perfWrap('Umgebung', lifeFrame);
    const r = GFX.app.renderer;
    r.render = perfWrap('Bühne', r.render, true);
    /* Takt: alles, was je Bild in der Grafik-Engine läuft (Figuren gleiten, Effekte, Spuren, Kamera, Wetter, Schein …
       und das Zeichnen selbst = Bühne). Vorher stand all das im Protokoll unter „außerhalb“ (Leistung, Runde 2). */
    const tk = GFX.app.ticker;
    if (tk && tk.update) tk.update = perfWrap('Takt', tk.update.bind(tk));
    /* je Schlacht neu zählen */
    hookOn('battle', () => Object.values(PSEC).forEach(P => Object.assign(P, { sum: 0, n: 0, max: 0 })));
  });
