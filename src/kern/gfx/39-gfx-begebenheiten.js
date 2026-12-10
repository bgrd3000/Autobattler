/* Autobattler · Seltene Begebenheiten auf dem Schlachtfeld (Florens, 10.12.2026: „besonderes, was nicht bei jeder
   schlacht zu sehen ist (fliehendes einhorn, tanzende feen etc im Grünen land z.b.)“, claude/karten-details.md).
   Nur Bild: gewürfelt wird mit zufallBild (eigener Strom, 01-util.js) – der Spielzufall und der Prüfstand bleiben
   unberührt. Je Schlacht höchstens BEG.max Begebenheiten; jede Art hat ihre Chance je Schlacht (p), passt nur in
   bestimmte Landschaften (b) und ggf. nur zu bestimmtem Wetter (wx).
   Gezeichnet wird auf die Leinwände der lebendigen Karte (39-gfx-life.js): LO unter den Truppen (Tiere am Boden,
   Schatten), HI darüber (Flieger, Lichter) – kein eigener Upload, kein eigener Takt. Bei „Bewegung reduzieren“ nichts.
   Neue Art (Inhalt unter src/inhalt/begebenheiten/):
     regBeg('schluessel', {
       n:  'Name' (Übersicht, Test),
       b:  ['gras', …] oder '*',          Landschaften (Grünland = 'gras')
       p:  0.12 oder { gras: 0.12, … },   Chance je Schlacht
       wx: ['klar', 'nebel'] (optional),  nur bei diesem Wetter
       start(O) → Zustand e oder null,    Platz suchen (O = Ortshilfen, siehe begOrte)
       schritt(e, Z) → false = fertig     ein Bild (Z = { lo, hi, dt, t, T, wx, R })
     });
   Zum Ansehen: ?beg=einhorn in der Adresse oder begZeigen('einhorn') in der Konsole (Landschaft egal). */
/* k: Figuren etwas größer als ganz echt (wie die Fundstücke, FIND_K) – sonst gehen sie auf dem Handy unter */
const BEG = { arten: [], max: 2, akt: [], karte: null, zwang: null, k: 2.5 };
function regBeg(k, d) {
  BEG.arten.push(Object.assign({ k, n: k, b: '*', p: 0.1 }, d));
}
const begBio = R => (R && R.bio) || 'gras',
  begR = (a, b) => a + zufallBild() * (b - a),
  begChance = (a, bio) => (typeof a.p === 'number' ? a.p : a.p[bio] || a.p['*'] || 0),
  begPasst = (a, bio, wx) => (a.b === '*' || a.b.includes(bio)) && (!a.wx || a.wx.includes(wx));
try {
  const q = typeof location !== 'undefined' && new URLSearchParams(location.search).get('beg');
  if (q) BEG.zwang = q;
} catch (e) {}

/* Ortshilfen für start(): Punkte aus der lebendigen Karte (Ebene, Wald, Seen) und Wege über die Karte */
function begOrte(R) {
  const L = LIFE.st || {},
    plain = L.plain || [],
    forest = L.forest || [],
    misch = A => A.slice().sort(() => zufallBild() - 0.5),
    T = lfxTroops();
  return {
    R,
    bio: begBio(R),
    plain: misch(plain),
    forest: misch(forest),
    lake: misch(L.lake || []),
    /* Ebene am Waldrand (Einhorn, Hirsch, Feen) */
    rand: misch(plain.filter(([x, y]) => forest.some(([a, b]) => Math.abs(a - x) + Math.abs(b - y) < 7))),
    /* erster Punkt der Liste, der weiter als d Schritte von allen Truppen weg ist (sonst flieht es sofort) */
    weit: (A, d = 24) => A.find(([x, y]) => lfxNear(T, x, y)[0] > d) || A[0],
    /* Weg quer über die Karte: von einer Seite zur anderen, in der Mitte (zwischen den Aufstellzonen) */
    quer(rand = 6) {
      const l = zufallBild() < 0.5,
        y = begR(GH * 0.3, GH * 0.7),
        y2 = y + begR(-GH * 0.15, GH * 0.15);
      return l ? { x: -rand, y, tx: GW + rand, ty: y2 } : { x: GW + rand, y, tx: -rand, ty: y2 };
    },
    /* Flugbahn: irgendwo über die ganze Karte, schräg */
    flug(rand = 12) {
      const l = zufallBild() < 0.5;
      return { x: l ? -rand : GW + rand, y: begR(0, GH), tx: l ? GW + rand : -rand, ty: begR(0, GH) };
    }
  };
}

/* je neue Karte (nicht beim Neumalen derselben Karte mitten in der Schlacht) würfeln */
function begSetup(R) {
  const karte = (typeof S !== 'undefined' && S && S.map) || R;
  if (BEG.karte === karte && BEG.bio === begBio(R)) return;
  BEG.karte = karte;
  BEG.bio = begBio(R);
  BEG.akt = [];
  const wx = (typeof S !== 'undefined' && S && S.wx) || 'klar',
    O = begOrte(R);
  if (BEG.zwang) {
    const a = BEG.arten.find(a => a.k === BEG.zwang);
    if (a) begNeu(a, O, 0);
    return;
  }
  const L = BEG.arten.filter(a => begPasst(a, O.bio, wx)).sort(() => zufallBild() - 0.5);
  for (const a of L) {
    if (BEG.akt.length >= BEG.max) break;
    if (zufallBild() < begChance(a, O.bio)) begNeu(a, O, begR(2, a.spaet || 40));
  }
}
/* Begebenheit anlegen; warte = Sekunden sichtbares Feld, bis sie beginnt */
function begNeu(a, O, warte) {
  const e = a.start(O);
  if (!e) return null;
  e.art = a;
  e.warte = warte || 0;
  e.t = 0;
  BEG.akt.push(e);
  return e;
}
/* Konsole/Bildwerkzeug: eine Art sofort zeigen */
function begZeigen(k) {
  const a = BEG.arten.find(a => a.k === k);
  if (!a || !LIFE.R) return false;
  return !!begNeu(a, begOrte(LIFE.R), 0);
}

function begFrame(dt) {
  if (!BEG.akt.length || !LIFE.lo) return;
  const Z = {
    lo: LIFE.lo.getContext('2d'),
    hi: LIFE.hi.getContext('2d'),
    dt,
    t: LIFE.t,
    T: lfxTroops(),
    wx: (typeof S !== 'undefined' && S && S.wx) || 'klar',
    R: LIFE.R
  };
  BEG.akt = BEG.akt.filter(e => {
    if ((e.warte -= dt) > 0) return true;
    e.t += dt;
    return e.art.schritt(e, Z) !== false && e.t < (e.art.dauer || 240);
  });
}

/* ── Zeichenhilfen (Maße in Schritten; g ist schon auf Schritte skaliert) ── */
const bgE = (g, x, y, rx, ry, a, col) => {
    g.fillStyle = col;
    g.beginPath();
    g.ellipse(x, y, rx, ry, a, 0, 7);
    g.fill();
  },
  bgC = (g, x, y, r, col) => bgE(g, x, y, r, r, 0, col),
  bgL = (g, x1, y1, x2, y2, w, col) => {
    g.strokeStyle = col;
    g.lineWidth = w;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(x1, y1);
    g.lineTo(x2, y2);
    g.stroke();
  },
  BG_SHD = 'rgba(20,14,8,.28)',
  /* Schlagschatten am Boden, im Maßstab BEG.k */
  bgSchatten = (g, x, y, rx, ry, a) => bgE(g, x + 0.2 * BEG.k, y + 0.3 * BEG.k, rx * BEG.k, ry * BEG.k, a, BG_SHD);
/* weicher Lichtpunkt (Feen, Irrlichter, Funken) */
function bgGlanz(g, x, y, r, rgb, a) {
  const G = g.createRadialGradient(x, y, 0, x, y, r);
  G.addColorStop(0, `rgba(${rgb},${a.toFixed(3)})`);
  G.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = G;
  g.beginPath();
  g.arc(x, y, r, 0, 7);
  g.fill();
}
/* im eigenen Bezug zeichnen: Ursprung (x, y), Blick in Richtung a, Maßstab k (Standard BEG.k) */
function bgBei(g, x, y, a, fn, k) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.scale(k || BEG.k, k || BEG.k);
  fn(g);
  g.restore();
}

/* ── Bewegung ── */
/* Trupp (Herde, Karawane, Rudel) zieht von (x, y) nach (tx, ty); m = Mitglieder mit Versatz { u längs, v quer }.
   Kommt eine Truppe näher als o.angst, eilt der Trupp (Tempo o.flucht) und weicht seitlich aus. Fertig, wenn alle
   außerhalb der Karte sind. */
function begZiehen(e, Z, o) {
  const [d, dx, dy] = lfxNear(Z.T, e.x, e.y),
    eile = d < (o.angst || 14);
  e.eile = eile ? 1.5 : Math.max(0, (e.eile || 0) - Z.dt);
  const v = e.eile > 0 ? o.flucht || o.v * 2.5 : o.v,
    zx = e.tx - e.x,
    zy = e.ty - e.y,
    L = Math.hypot(zx, zy) || 1;
  let ax = zx / L,
    ay = zy / L;
  /* seitlich weg von der Truppe, aber weiter Richtung Ziel */
  if (eile) {
    const q = Math.hypot(dx, dy) || 1;
    ax += (dx / q) * 0.7;
    ay += (dy / q) * 0.7;
    const n = Math.hypot(ax, ay) || 1;
    ax /= n;
    ay /= n;
  }
  e.a = Math.atan2(ay, ax);
  e.x += ax * v * Z.dt;
  e.y += ay * v * Z.dt;
  e.ph = (e.ph || 0) + Z.dt * v * (o.schritt || 2.2);
  /* fertig: am Ziel oder (nach dem Hereinkommen) ganz hinaus – o.rand = halbe Länge des Trupps */
  return L > 2 && (e.t < 3 || begDrin(e.x, e.y, o.rand || 10));
}
/* Steht (äst, tanzt, lauert) an seinem Platz, bis eine Truppe näher als o.angst kommt oder die Schlacht e.bis Sekunden
   läuft; dann flieht es von der Truppe weg zum Kartenrand (Tempo o.v). false, wenn es die Karte verlassen hat. */
function begStehen(e, Z, o) {
  if (!e.flieht) {
    const [d, dx] = lfxNear(Z.T, e.x, e.y);
    if (typeof S !== 'undefined' && S && S.phase === 'battle') e.kz = (e.kz || 0) + Z.dt;
    if (d < (o.angst || 16) || e.kz > (e.bis || 20)) {
      e.flieht = true;
      e.tx = d < 1e8 ? (dx > 0 ? GW + 12 : -12) : e.x < GW / 2 ? -12 : GW + 12;
      e.ty = e.y + begR(-GH * 0.2, GH * 0.2);
      e.a = Math.atan2(e.ty - e.y, e.tx - e.x);
    } else {
      /* langsam umhergehen, meist stehen */
      if ((e.wt = (e.wt || 0) - Z.dt) <= 0) {
        e.wt = begR(1.5, 4);
        e.wa = (e.a || 0) + begR(-1.2, 1.2);
        e.wv = zufallBild() < 0.5 ? o.weide || 0.4 : 0;
      }
      e.a = e.wa || 0;
      e.x += Math.cos(e.a) * (e.wv || 0) * Z.dt;
      e.y += Math.sin(e.a) * (e.wv || 0) * Z.dt;
      e.ph = (e.ph || 0) + Z.dt;
      return true;
    }
  }
  begFliegen(e, Z, o.v || 10, 0);
  e.ph = (e.ph || 0) + Z.dt * (o.v || 10) * 0.9;
  return begDrin(e.x, e.y, 6);
}
const begDrin = (x, y, r) => x > -r && y > -r && x < GW + r && y < GH + r;
/* Flieger: gerade Bahn mit leichter Welle; Schatten auf LO, versetzt um die Höhe */
function begFliegen(e, Z, v, welle) {
  const zx = e.tx - e.x,
    zy = e.ty - e.y,
    L = Math.hypot(zx, zy) || 1;
  e.a = Math.atan2(zy, zx) + Math.sin(e.t * 0.8) * (welle || 0);
  e.x += Math.cos(e.a) * v * Z.dt;
  e.y += Math.sin(e.a) * v * Z.dt;
  return L > 3;
}

/* an die lebendige Karte anhängen: Würfeln nach lifeSetup, Zeichnen in lfxFrame (vor dem einen Upload je Bild) */
if (typeof lifeSetup === 'function' && typeof lfxFrame === 'function') {
  lifeSetup = huelle('lifeSetup', lifeSetup, function (weiter, R) {
    weiter(R);
    try {
      begSetup(R);
    } catch (e) {
      BEG.akt = [];
      console.warn('Begebenheiten aus', e);
    }
  });
  lfxFrame = huelle('lfxFrame', lfxFrame, function (weiter, dt) {
    weiter(dt);
    try {
      begFrame(dt);
    } catch (e) {
      BEG.akt = [];
      console.warn('Begebenheiten aus', e);
    }
  });
}
