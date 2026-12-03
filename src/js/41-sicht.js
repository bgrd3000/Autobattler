/* Sichtkegel im Nebel gleiten (Florens, 3.12.: „die Einheiten rücken ruckelnd vor. Das passt zu den Schritten, aber die
   Sichtlinien sollten trotzdem smooth weitergehen.“)
   Die Schlacht läuft in Schritten (S.spd ms je Bild). Die Regimenter springen weiter von Schritt zu Schritt; die Maske
   des Nebels (Kegel nach vorn + Nahsicht rundum, Lager rundum) gleitet dagegen in der Zeit eines Schritts vom
   zuletzt gezeigten Stand zum neuen. Nur die Maske wird je Bild neu geschrieben (#fmg), nicht die ganze Ebene.
   Sprünge (Vorspulen, Ende, neue Schlacht) und Neuzeichnen im selben Schritt setzen sie sofort. */
const FOGGL = { fps: 30 };
const FG = { cur: null, from: null, to: null, t0: 0, dur: 0, fi: -1, fid: null, run: 0, last: 0 };

/* Maß der Maske je eigenem Regiment: Lage, Blick, Tiefe, Sichtweite, Größe */
function fogPts(fr) {
  const m = new Map();
  for (const u of fr.us) if (u.side === 0) m.set(u.id, { x: u.x, y: u.y, fa: u.fa || 0, d: u.d || 0, vr: u.vr || 0, r: u.r || 0, k: U[u.t].king ? 1 : 0 });
  return m;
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
    m.set(id, { x: L('x'), y: L('y'), fa: fogAng(a.fa, b.fa, t), d: L('d'), vr: L('vr'), r: L('r'), k: b.k });
  });
  return m;
}
/* SVG der Löcher im Nebel (wie bisher in boardRender) */
function fogShape(u) {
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
  const to = fogPts(fr);
  if (FG.fid === S.fid && FG.fi === S.fi && FG.to) {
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
/* nach dem Schreiben der Ebene: Bildschleife starten, solange die Maske gleitet */
function fogRun() {
  if (!FG.from || FG.run || typeof requestAnimationFrame !== 'function') return;
  FG.run = 1;
  const tick = () => {
    const now = fogNow();
    if (now - FG.last < 1000 / FOGGL.fps - 2) return requestAnimationFrame(tick);
    FG.last = now;
    const go = fogStep(now),
      e = $('fmg');
    if (e) e.innerHTML = fogInner(FG.cur);
    if (go && FG.from) requestAnimationFrame(tick);
    else FG.run = 0;
  };
  requestAnimationFrame(tick);
}
