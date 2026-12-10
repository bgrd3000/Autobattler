/* Test-Build: Gegenprobe zum Haker-Protokoll (Leistung, Runde 2).
   Das Protokoll zeigt, wie viel Zeit je Bild „außerhalb“ der gemessenen Abschnitte liegt – aber nicht, welcher Teil der
   Darstellung sie kostet. Die Gegenprobe schaltet in der nächsten Schlacht nacheinander je einen Teil für GPROBE.ms ab,
   dazwischen läuft alles normal, und misst die mittlere Bildzeit je Abschnitt. Ergebnis: eine Zeile je Teil im
   Protokoll („ohne Nebel 52 ms, −17 gegenüber normal“). Gestartet über den Knopf „Gegenprobe“ im Protokoll-Fenster.
   Der Ablauf der Schlacht ändert sich nicht, nur die Darstellung; am Ende (oder wenn die Schlacht vorher endet) wird
   alles zurückgestellt. Neuer Teil: Eintrag in GPROBE_TEILE mit an()/aus(). */
const GPROBE = { ms: 2000, skip: 300, on: false, armed: false, idx: -1, t0: 0, last: 0, acc: [], res: [], raf: 0, plan: [] };
const gpEl = id => (typeof document !== 'undefined' ? document.getElementById(id) : null);
const gpHide = (id, h) => {
  const e = gpEl(id);
  if (e) e.style.visibility = h ? 'hidden' : '';
};
const GPROBE_TEILE = [
  {
    n: 'Nebel',
    aus() {
      GPROBE.fogDraw = fogDraw;
      fogDraw = () => false;
      gpHide('fogc', 1);
    },
    an() {
      if (GPROBE.fogDraw) fogDraw = GPROBE.fogDraw;
      gpHide('fogc', 0);
    }
  },
  { n: 'Feldzeichen', aus: () => gpHide('layer', 1), an: () => gpHide('layer', 0) },
  { n: 'Overlay (Sichtkegel, Zonen)', aus: () => gpHide('ovl', 1), an: () => gpHide('ovl', 0) },
  {
    n: 'Umgebung',
    aus() {
      GPROBE.lfps = LIFE.fps.battle;
      LIFE.fps.battle = 0.01;
    },
    an() {
      if (GPROBE.lfps) LIFE.fps.battle = GPROBE.lfps;
    }
  },
  {
    n: 'Figuren',
    aus() {
      const u = GFX.L && GFX.L.units;
      if (u) u.visible = false;
    },
    an() {
      const u = GFX.L && GFX.L.units;
      if (u) u.visible = true;
    }
  },
  {
    n: 'Bühne ganz',
    aus() {
      if (GFX.app && GFX.app.ticker) GFX.app.ticker.stop();
    },
    an() {
      if (GFX.app && GFX.app.ticker && !GFX.app.ticker.started) GFX.app.ticker.start();
    }
  }
];
/* Ablauf: normal, Teil 1, normal, Teil 2, …, normal */
function gpPlan() {
  const p = [null];
  GPROBE_TEILE.forEach(t => p.push(t, null));
  return p;
}
function gpStart() {
  GPROBE.on = true;
  GPROBE.armed = false;
  GPROBE.plan = gpPlan();
  GPROBE.idx = -1;
  GPROBE.acc = [];
  GPROBE.res = [];
  GPROBE.r = S.round;
  GPROBE.map = S.map ? S.map.n : '';
  gpNext();
  GPROBE.last = performance.now();
  const f = now => {
    if (!GPROBE.on) return;
    if (typeof S === 'undefined' || S.phase !== 'battle') return gpEnd('Schlacht vorher zu Ende');
    const d = now - GPROBE.last;
    GPROBE.last = now;
    if (now - GPROBE.t0 > GPROBE.skip && d < 2000) GPROBE.acc.push(d);
    if (now - GPROBE.t0 >= GPROBE.ms) {
      gpClose();
      if (GPROBE.idx + 1 >= GPROBE.plan.length) return gpEnd('');
      gpNext();
    }
    GPROBE.raf = requestAnimationFrame(f);
  };
  GPROBE.raf = requestAnimationFrame(f);
}
function gpNext() {
  GPROBE.idx++;
  const t = GPROBE.plan[GPROBE.idx];
  if (t) {
    try {
      t.aus();
    } catch (e) {
      /* Teil fehlt auf diesem Gerät (z. B. ohne Grafik-Engine) – dann misst der Abschnitt eben „normal“ */
    }
  }
  GPROBE.t0 = performance.now();
  GPROBE.acc = [];
}
function gpClose() {
  const t = GPROBE.plan[GPROBE.idx],
    a = GPROBE.acc,
    m = a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
  GPROBE.res.push({ n: t ? t.n : '', ms: m, k: a.length });
  if (t)
    try {
      t.an();
    } catch (e) {
      /* siehe gpNext */
    }
}
/* zurückstellen und Ergebnis ins Protokoll */
function gpEnd(why) {
  if (!GPROBE.on) return;
  GPROBE.on = false;
  cancelAnimationFrame(GPROBE.raf);
  GPROBE_TEILE.forEach(t => {
    try {
      t.an();
    } catch (e) {
      /* siehe gpNext */
    }
  });
  GPROBE.text = gpText(why);
  if (typeof perfLogChip === 'function') perfLogChip();
}
function gpText(why) {
  const R = GPROBE.res,
    out = [`Gegenprobe R${GPROBE.r} ${GPROBE.map}${why ? ' (' + why + ')' : ''}:`];
  R.forEach((x, i) => {
    if (!x.n) return;
    /* Bezug: Mittel der normalen Abschnitte davor und danach */
    const nb = [R[i - 1], R[i + 1]].filter(y => y && !y.n && y.k),
      base = nb.length ? nb.reduce((a, y) => a + y.ms, 0) / nb.length : 0;
    out.push(`  ohne ${x.n}: ${x.ms.toFixed(0)} ms${base ? ` (normal ${base.toFixed(0)}, ${x.ms - base >= 0 ? '+' : '−'}${Math.abs(x.ms - base).toFixed(0)})` : ''} · ${x.k} Bilder`);
  });
  if (R.length < 2) out.push('  zu kurz – bitte in einer längeren Schlacht wiederholen');
  return out.join('\n');
}
/* Knopf im Protokoll: sofort, wenn eine Schlacht läuft, sonst mit der nächsten */
function gpArm() {
  if (GPROBE.on) return;
  if (typeof S !== 'undefined' && S.phase === 'battle') return gpStart();
  GPROBE.armed = true;
}
if (MESSEN) hookOn('battle', () => GPROBE.armed && setTimeout(() => GPROBE.armed && S.phase === 'battle' && gpStart(), 1500));
