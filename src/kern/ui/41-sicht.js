/* Sichtkegel im Nebel gleiten (Florens, 3.12.: „die Einheiten rücken ruckelnd vor. Das passt zu den Schritten, aber die
   Sichtlinien sollten trotzdem smooth weitergehen.“)
   Die Schlacht läuft in Schritten (S.spd ms je Bild). Die Regimenter springen weiter von Schritt zu Schritt; die Maske
   des Nebels (Kegel nach vorn + Nahsicht rundum, Lager rundum) gleitet dagegen in der Zeit eines Schritts vom
   zuletzt gezeigten Stand zum neuen. Nur die Maske wird je Bild neu geschrieben (#fmg), nicht die ganze Ebene.
   Sprünge (Vorspulen, Ende, neue Schlacht) und Neuzeichnen im selben Schritt setzen sie sofort.
   Leistung (3.12., Haker-Protokoll): Im Browser liegt der Nebel nicht mehr als SVG-Maske in #ovl, sondern auf einer
   eigenen Zeichenfläche #fogc direkt unter #ovl (FOGC). Die SVG-Maske über dem ganzen Feld musste der Browser bei jedem
   Gleit-Bild neu rastern – das halbierte die Bildrate. Ohne DOM (Server, Tests) bleibt die SVG-Fassung.
   Sichtlinien (12.12., 21-sichtlinien.js): Statt Kegel und Nahsicht wird das Sichtfeld jedes eigenen Regiments als
   Vieleck ausgestanzt (Ecken rundum, an Hindernissen dicht – scharfe Schattenkanten). Es wird beim Abspielen gerechnet,
   einmal je gezeigtem Schritt (fogPts); zwischen den Schritten gleiten die Längen auf gemeinsamen Winkeln (fogMisch). */
const FOGGL = { fps: 30 };
/* px: Bildpunkte je Schritt; col: Farbe wie .fogm (#1a0a0d, Deckkraft 0,5); want: dieses Bild zeigt Nebel */
const FOGC = { px: 4, col: 'rgba(26,10,13,0.5)', el: null, want: 0 };
/* kann der Browser 2D zeichnen? (einmal prüfen; Server und Test-Attrappen ohne Zeichenfläche bleiben bei SVG) */
function fogCv() {
  if (FOGC.el === false) return false;
  if (FOGC.cap === undefined) {
    try {
      const c = typeof document !== 'undefined' && document.createElement && document.createElement('canvas');
      FOGC.cap = !!(c && c.getContext && c.getContext('2d'));
    } catch (e) {
      FOGC.cap = false;
    }
  }
  return FOGC.cap;
}
const FG = { cur: null, from: null, to: null, t0: 0, dur: 0, fi: -1, fid: null, run: 0, last: 0 };

/* Maß der Maske je eigenem Regiment: Lage, Blick, Tiefe, Sichtweite, Größe */
function fogPts(fr) {
  const m = new Map();
  /* Sichtlinien (21-sichtlinien.js): Sichtfeld je eigenem Regiment, einmal je gezeigtem Schritt */
  const R = typeof SICHT !== 'undefined' && SICHT.on ? fogR(fr) : null,
    blk = R ? sichtBlocker(fr.us, R) : null;
  for (const u of fr.us)
    if (u.side === 0) {
      const sl = R ? sichtStrahlen(u, blk, { R, neb: S.wx === 'nebel' ? sichtNebelW(u) : 0 }) : null;
      m.set(u.id, { x: u.x, y: u.y, fa: u.fa || 0, d: u.d || 0, vr: u.vr || 0, r: u.r || 0, k: U[u.t].king ? 1 : 0, sl });
    }
  return m;
}
/* Gelände des gezeigten Schritts (41-board-details.js frameR, mit Veränderungen in der Schlacht); ohne Karte null */
function fogR(fr) {
  try {
    return typeof frameR === 'function' && S.bmap ? frameR(fr) : null;
  } catch (e) {
    return null;
  }
}
/* kürzester Weg zwischen zwei Winkeln */
const fogAng = (a, b, t) => a + ((((b - a + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI) - Math.PI) * t;
function fogLerp(A, B, t) {
  if (!A || t >= 1) return B;
  const m = new Map();
  B.forEach((b, id) => {
    const a = A.get(id);
    if (!a || a.k !== b.k) return m.set(id, b);
    const L = k => a[k] + (b[k] - a[k]) * t;
    /* Sichtlinien (21-sichtlinien.js): jede Strahlenlänge gleitet für sich */
    let sl = b.sl;
    if (a.sl && b.sl) {
      /* beide Sichtfelder auf denselben Winkeln (Vereinigung ihrer Ecken), einmal je Schritt gerechnet */
      if (!b.mix || b.mix.von !== a.sl) b.mix = fogMisch(a.sl, b.sl);
      const M = b.mix,
        l = new Float32Array(M.a.length);
      for (let j = 0; j < l.length; j++) l[j] = M.la[j] + (M.lb[j] - M.la[j]) * t;
      sl = { a: M.a, l };
    }
    m.set(id, { x: L('x'), y: L('y'), fa: fogAng(a.fa, b.fa, t), d: L('d'), vr: L('vr'), r: L('r'), k: b.k, sl });
  });
  return m;
}
/* SVG der Löcher im Nebel (wie bisher in boardRender) */
/* Ecken des Sichtfelds (Sichtlinien): Ecke j liegt in Richtung fa + sl.a[j] im Abstand sl.l[j] */
function fogPoly(u) {
  const { a, l } = u.sl,
    P = [];
  for (let j = 0; j < a.length; j++) P.push([u.x + Math.cos(u.fa + a[j]) * l[j], u.y + Math.sin(u.fa + a[j]) * l[j]]);
  return P;
}
/* Länge des Sichtfelds sl in Richtung w: Schnitt des Strahls mit der Kante zwischen den beiden umgebenden Ecken */
function fogBei(sl, w) {
  const { a, l } = sl,
    n = a.length;
  let lo = 0,
    hi = n;
  while (hi - lo > 1) {
    const m = (lo + hi) >> 1;
    if (a[m] <= w) lo = m;
    else hi = m;
  }
  const i = a[0] <= w ? lo : n - 1,
    j = (i + 1) % n,
    px = Math.cos(a[i]) * l[i],
    py = Math.sin(a[i]) * l[i],
    ex = Math.cos(a[j]) * l[j] - px,
    ey = Math.sin(a[j]) * l[j] - py,
    dx = Math.cos(w),
    dy = Math.sin(w),
    den = dx * ey - dy * ex;
  if (Math.abs(den) < 1e-9) return l[i];
  const r = (px * ey - py * ex) / den;
  return r > 0 ? r : l[i];
}
/* zwei Sichtfelder auf gemeinsame Winkel bringen (zum Gleiten) */
function fogMisch(A, B) {
  const w = [...new Set([...A.a, ...B.a])].sort((p, q) => p - q),
    a = Float32Array.from(w);
  return { von: A, a, la: a.map(x => fogBei(A, x)), lb: a.map(x => fogBei(B, x)) };
}
function fogShape(u) {
  if (u.sl) {
    const P = fogPoly(u);
    return `<path d="M${P.map(([x, y]) => x.toFixed(1) + ' ' + y.toFixed(1)).join('L')}Z" fill="#000"/><circle cx="${u.x.toFixed(1)}" cy="${u.y.toFixed(1)}" r="${(NEAR + u.r).toFixed(1)}" fill="#000"/>`;
  }
  if (u.k) return `<circle cx="${u.x.toFixed(1)}" cy="${u.y.toFixed(1)}" r="${u.vr.toFixed(1)}" fill="#000"/>`;
  const ax = u.x - (Math.cos(u.fa) * u.d) / 2,
    ay = u.y - (Math.sin(u.fa) * u.d) / 2,
    p = a => [(ax + Math.cos(u.fa + a) * u.vr).toFixed(1), (ay + Math.sin(u.fa + a) * u.vr).toFixed(1)],
    [x1, y1] = p(-Math.PI / 4),
    [x2, y2] = p(Math.PI / 4),
    vr = u.vr.toFixed(1);
  return `<path d="M${ax.toFixed(1)} ${ay.toFixed(1)}L${x1} ${y1}A${vr} ${vr} 0 0 1 ${x2} ${y2}Z" fill="#000"/><circle cx="${u.x.toFixed(1)}" cy="${u.y.toFixed(1)}" r="${(NEAR + u.r).toFixed(1)}" fill="#000"/>`;
}
const fogInner = m => [...m.values()].map(fogShape).join('');
const fogNow = () => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now());

/* Maske für das aktuelle Schlachtbild; legt fest, ob sie gleitet oder springt */
function fogSVG(fr) {
  /* Sichtfelder nur für einen neuen Schritt rechnen (Sichtlinien kosten etwas) */
  const same = FG.fid === S.fid && FG.fi === S.fi && FG.to,
    to = same ? FG.to : fogPts(fr);
  if (same) {
    /* derselbe Schritt neu gezeichnet (Auswahl, Größe): weitergleiten bzw. stehen lassen */
  } else if (FG.fid === S.fid && S.fi === FG.fi + 1 && FG.cur) {
    FG.from = FG.cur;
    FG.to = to;
    FG.t0 = fogNow();
    FG.dur = Math.max(1, S.spd || 250);
  } else {
    FG.from = null;
    FG.to = FG.cur = to;
  }
  FG.fi = S.fi;
  FG.fid = S.fid;
  if (!FG.from) FG.cur = FG.to;
  if (fogCv()) {
    FOGC.want = 1;
    return '';
  }
  return `<mask id="fm"><rect x="0" y="0" width="${GW}" height="${GH}" fill="#fff"/><g id="fmg">${fogInner(FG.cur)}</g></mask><rect x="0" y="0" width="${GW}" height="${GH}" class="fogm" mask="url(#fm)"/>`;
}
/* Stand zur Zeit now (für die Bildschleife und die Prüfung) */
function fogStep(now) {
  if (!FG.from) return false;
  const t = Math.min(1, (now - FG.t0) / FG.dur);
  FG.cur = fogLerp(FG.from, FG.to, t);
  if (t >= 1) FG.from = null;
  return true;
}
/* Zeichenfläche des Nebels: anlegen, immer direkt unter #ovl halten (Bühne und lebendige Karte werden später ebenfalls
   vor #ovl eingefügt), Größe an die Karte anpassen. false = geht nicht, dann SVG. */
function fogEl() {
  const ov = $('ovl');
  if (!ov || !ov.parentNode) return null;
  let c = FOGC.el;
  if (!c) {
    try {
      c = document.createElement('canvas');
      if (!c.getContext || !c.getContext('2d')) throw new Error('kein 2D');
    } catch (e) {
      FOGC.el = false;
      return null;
    }
    c.id = 'fogc';
    FOGC.el = c;
  }
  if (c.nextSibling !== ov) ov.parentNode.insertBefore(c, ov);
  if (c.style.transform !== ov.style.transform) c.style.transform = ov.style.transform; /* Kamera (37-gfx-cam) */
  const w = Math.round(GWD * FOGC.px),
    h = Math.round(GHD * FOGC.px);
  if (c.width !== w || c.height !== h) {
    c.width = w;
    c.height = h;
  }
  return c;
}
/* ein Loch im Nebel (wie fogShape): Kegel nach vorn plus Nahsicht rundum, Lager rundum */
function fogHole(g, u) {
  const circ = (x, y, r) => {
    g.beginPath();
    g.arc(x, y, Math.max(0, r), 0, 2 * Math.PI);
    g.fill();
  };
  if (u.sl) {
    const P = fogPoly(u);
    g.beginPath();
    g.moveTo(P[0][0], P[0][1]);
    for (let j = 1; j < P.length; j++) g.lineTo(P[j][0], P[j][1]);
    g.closePath();
    g.fill();
    return circ(u.x, u.y, NEAR + u.r);
  }
  if (u.k) return circ(u.x, u.y, u.vr);
  const ax = u.x - (Math.cos(u.fa) * u.d) / 2,
    ay = u.y - (Math.sin(u.fa) * u.d) / 2;
  if (u.vr > 0) {
    g.beginPath();
    g.moveTo(ax, ay);
    g.arc(ax, ay, u.vr, u.fa - Math.PI / 4, u.fa + Math.PI / 4);
    g.closePath();
    g.fill();
  }
  circ(u.x, u.y, NEAR + u.r);
}
/* ganzes Nebelbild: dunkle Fläche, Löcher ausgestanzt (Feldkoordinaten, k = Bildpunkte je Schritt) */
function fogPaint(g, m, k) {
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'source-over';
  g.clearRect(0, 0, g.canvas.width, g.canvas.height);
  g.setTransform(k, 0, 0, k, 0, 0);
  g.fillStyle = FOGC.col;
  g.fillRect(0, 0, GW, GH);
  g.globalCompositeOperation = 'destination-out';
  g.fillStyle = '#000';
  for (const u of m.values()) fogHole(g, u);
  g.globalCompositeOperation = 'source-over';
}
function fogDraw() {
  const c = FOGC.want && FG.cur ? fogEl() : null;
  if (!c) return false;
  c.hidden = false;
  fogPaint(c.getContext('2d'), FG.cur, FOGC.px);
  return true;
}
/* nach dem Schreiben der Ebene (41-board: boardRender): Nebel zeigen bzw. ausblenden, Bildschleife starten, solange die
   Maske gleitet. on = dieses Bild ist ein Schlachtbild mit Nebel */
function fogRun(on) {
  if (on === false || !FOGC.want) {
    FOGC.want = 0;
    if (FOGC.el) FOGC.el.hidden = true;
    if (on === false) return;
  }
  const cv = FOGC.want && fogDraw();
  if (!FG.from || FG.run || typeof requestAnimationFrame !== 'function') return;
  FG.run = 1;
  const tick = () => {
    const now = fogNow();
    if (now - FG.last < 1000 / FOGGL.fps - 2) return requestAnimationFrame(tick);
    FG.last = now;
    const go = fogStep(now);
    if (cv) fogDraw();
    else {
      const e = $('fmg');
      if (e) e.innerHTML = fogInner(FG.cur);
    }
    if (go && FG.from) requestAnimationFrame(tick);
    else FG.run = 0;
  };
  requestAnimationFrame(tick);
}
