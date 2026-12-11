/* Autobattler · Teil von 41-board.js (Umbau Stufe 6, claude/umbau-stufe-6.md) */
/* geänderte Felder zwischen altem und neuem Gelände: Rechteck [x0, y0, x1, y1] in Schritten, [] = nichts, null = alles */
function paintDirty(R) {
  const O = PAINT.old;
  if (!O || !PAINT.im) return null;
  let x0 = GW,
    y0 = GH,
    x1 = -1,
    y1 = -1;
  for (const k of PAINT.F) {
    const A = O[k],
      B = R[k];
    if (!A && !B) continue;
    if (!A || !B || A.length !== B.length || A.length !== GW * GH) return null;
    for (let i = 0; i < A.length; i++)
      if (A[i] !== B[i]) {
        const x = i % GW,
          y = (i / GW) | 0;
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
  }
  if (x1 < 0) return [];
  const P = PAINT.pad;
  x0 = Math.max(0, x0 - P);
  y0 = Math.max(0, y0 - P);
  x1 = Math.min(GW, x1 + 1 + P);
  y1 = Math.min(GH, y1 + 1 + P);
  return (x1 - x0) * (y1 - y0) > GW * GH * PAINT.max ? null : [x0, y0, x1, y1];
}
/* beim Teil-Neuzeichnen: liegt der Rasterpunkt weit außerhalb des Ausschnitts? (spart das Zeichnen ins Leere) */
const paintOut = (x, y) => {
  const b = PAINT.box;
  return !!b && (x < b[0] - 4 || x > b[2] + 4 || y < b[1] - 4 || y > b[3] + 4);
};
/* ganze Zeile außerhalb (j: Versatz der Punkte in der Zeile) – überspringt die innere Schleife, statt jeden Punkt einzeln
   zu prüfen; die Rasterpunkte selbst bleiben dieselben (Leistung, 3.12.) */
const paintRowOut = (y, j = 0) => {
  const b = PAINT.box;
  return !!b && (y < b[1] - 4 - j || y > b[3] + 4 + j);
};
/* Gleiche Karte, nur neue Ansicht (Reiterwechsel, Größenänderung, auf dem Handy auch das Ein- und Ausblenden der
   Adressleiste): nicht neu malen, sondern das fertige Bild aus der Kopie zurücklegen. Früher hieß das jedes Mal volles
   Neumalen samt Neuaufbau der lebendigen Karte und Textur-Upload (gedrosselt rund 1 s, Tipps gingen verloren). */
function paintSoft() {
  paintKey = paintKey && paintKey[0] === 'm' ? '~' + paintKey : '';
}
function paintRestore(cv, key) {
  const C = PAINT.copy;
  if (!C || C.k !== key || C.width !== cv.width || C.height !== cv.height) return false;
  const g = cv.getContext('2d');
  g.clearRect(0, 0, cv.width, cv.height);
  g.drawImage(C, 0, 0);
  return true;
}
function paintKeep(cv, key) {
  try {
    const C = (PAINT.copy = PAINT.copy || document.createElement('canvas'));
    C.width = cv.width;
    C.height = cv.height;
    C.getContext('2d').drawImage(cv, 0, 0);
    C.k = key;
  } catch (e) {
    PAINT.copy = null;
  }
}
function paint(R, key) {
  const cv = $('terr');
  if (!cv || !cv.getContext || paintKey === key) return;
  if (paintKey === '~' + key && paintRestore(cv, key)) {
    paintKey = key;
    return;
  }
  const key0 = paintKey;
  paintKey = key;
  /* Grundfarben mit 4 Bildpunkten je Schritt (P0), alles Gezeichnete mit PX = P0 × SC (41-terrain-hd.js:
     auf dem Handy sonst weich vergrößert) */
  const SC = typeof terrScale === 'function' ? terrScale() : 1,
    P0 = typeof TERRHD !== 'undefined' ? TERRHD.base : 4,
    PX = P0 * SC,
    w = Math.round(GW * P0),
    h = Math.round(GH * P0),
    cw = w * SC,
    ch = h * SC;
  /* dieselbe Schlacht, nur das Gelände hat sich geändert → Ausschnitt */
  const bk = key[0] === 'b' ? key.split('|')[0] + '|' + GW : '';
  /* Schlachtbeginn auf der Karte, die vom Aufstellen her schon fertig gemalt dasteht: das Bild weiterverwenden.
     paintDirty vergleicht das Gelände Feld für Feld – nur wenn es gleich ist (oder sich ein kleiner Ausschnitt
     unterscheidet), entfällt das volle Neumalen, das auf dem Handy rund eine halbe Sekunde kostet. */
  if (bk && bk !== PAINT.bk && key0 && key0[0] === 'm' && PAINT.mk === key0 && PAINT.bio === R.bio && cv.width === cw && cv.height === ch && PAINT.im && PAINT.old) PAINT.bk = bk;
  const part = bk && bk === PAINT.bk && cv.width === cw && cv.height === ch && PAINT.im && PAINT.im.width === w ? paintDirty(R) : null;
  PAINT.bk = bk;
  PAINT.old = Object.fromEntries(PAINT.F.filter(k => R[k]).map(k => [k, R[k].slice()]));
  PAINT.bio = R.bio;
  PAINT.mk = key[0] === 'm' ? key : '';
  if (part && !part.length) return;
  /* Ausschnitt in Bildpunkten des Grundbilds */
  const [X0, Y0, X1, Y1] = part ? part.map(v => v * P0) : [0, 0, w, h];
  if (!part) {
    cv.width = cw;
    cv.height = ch;
  }
  const BI = BIO[R.bio] || BIO.gras,
    g = cv.getContext('2d'),
    im = part ? PAINT.im : g.createImageData(w, h),
    D = im.data,
    /* Stärke der feinen Körnung je Bildpunkt (Land voll, Wasser schwach) */
    GM = SC > 1 ? (part && PAINT.gm && PAINT.gm.length === w * h ? PAINT.gm : new Uint8Array(w * h)) : null,
    smp = (A, x, y) => {
      x = Math.max(0, Math.min(GW - 1.001, x - 0.5));
      y = Math.max(0, Math.min(GH - 1.001, y - 0.5));
      const xi = Math.floor(x),
        yi = Math.floor(y),
        fx = x - xi,
        fy = y - yi,
        i = yi * GW + xi,
        j = Math.min(GW * GH - 1, i + GW);
      return (A[i] * (1 - fx) + A[i + 1] * fx) * (1 - fy) + (A[j] * (1 - fx) + A[j + 1] * fx) * fy;
    },
    mixc = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t],
    /* Bildhöhe der Hügel: echte Höhe mit Ausbuchtungen und Graten, damit sie nicht als Kreise erscheinen */
    hv = (X, Y, h0) => h0 + (fbm(X * 0.55 + 5, Y * 0.55 + 2) - 0.5) * 0.14 * Math.min(1, h0 * 2.2);
  /* Geländeart je Feld (1–9), 0 = Ebene oder unter Wasser */
  const TK = new Uint8Array(GW * GH);
  for (let j = 0; j < GW * GH; j++) TK[j] = R.ter[j] >= 1 && R.ter[j] <= 9 && R.dep[j] < 0.15 ? R.ter[j] : 0;
  for (let py = Y0; py < Y1; py++)
    for (let px = X0; px < X1; px++) {
      const x = (px + 0.5) / P0,
        y = (py + 0.5) / P0,
        n = fbm(x * 0.5, y * 0.5),
        jx = x + (n - 0.5) * 1.4,
        jy = y + (fbm(x * 0.5 + 9, y * 0.5 + 4) - 0.5) * 1.4,
        i = ci(jx, jy),
        hh = smp(R.hgt, x, y),
        d = R.ice[i] ? 0 : smp(R.dep, x, y),
        /* Hangneigung für das Licht: glatt aus der Höhe, auf echten Hügeln mit etwas Unruhe der Ausbuchtungen */
        sl = smp(R.hgt, x - 1.2, y - 1.2) - smp(R.hgt, x + 1.2, y + 1.2) + (hh > 0.25 ? (hv(x - 1, y - 1, smp(R.hgt, x - 1, y - 1)) - hv(x + 1, y + 1, smp(R.hgt, x + 1, y + 1))) * 0.35 * Math.min(1, (hh - 0.25) * 4) : 0);
      let t = 0,
        tw = 0.5;
      /* Geländeart: die Art, deren Anteil an den vier umliegenden Feldern über der Hälfte liegt. Früher wurden dafür
         neun Masken einzeln abgetastet; gerechnet wird dasselbe, nur für die höchstens vier Arten, die dort vorkommen. */
      {
        const sx = Math.max(0, Math.min(GW - 1.001, jx - 0.5)),
          sy = Math.max(0, Math.min(GH - 1.001, jy - 0.5)),
          xi = Math.floor(sx),
          yi = Math.floor(sy),
          fx = sx - xi,
          fy = sy - yi,
          i0 = yi * GW + xi,
          j0 = Math.min(GW * GH - 1, i0 + GW),
          ka = TK[i0],
          kb = TK[i0 + 1],
          kc = TK[j0],
          kd = TK[j0 + 1];
        if (ka | kb | kc | kd) {
          const tryK = k => {
            const v = ((ka === k ? 1 : 0) * (1 - fx) + (kb === k ? 1 : 0) * fx) * (1 - fy) + ((kc === k ? 1 : 0) * (1 - fx) + (kd === k ? 1 : 0) * fx) * fy;
            if (v > tw || (v === tw && t && k < t)) {
              tw = v;
              t = k;
            }
          };
          if (ka) tryK(ka);
          if (kb && kb !== ka) tryK(kb);
          if (kc && kc !== ka && kc !== kb) tryK(kc);
          if (kd && kd !== ka && kd !== kb && kd !== kc) tryK(kd);
        }
      }
      let c = mixc(BI.g[0], BI.g[1], n);
      /* Wüste: Dünenrippen */
      if (R.bio === 'wueste') c = mixc(c, [176, 140, 90], Math.max(0, Math.sin(x * 0.8 + y * 0.35 + fbm(x * 0.2, y * 0.2) * 9) - 0.6) * 0.5);
      /* Hügel: erdige Kuppe, unregelmäßige Höhenlinien (nur Bild – die Spielgrenze bleibt bei halber Höhe) */
      const hn = hh > 0.02 ? hv(x, y, hh) : hh;
      /* Hang behält den Bewuchs, nur die Kuppe wird fleckig kahl und erdig (fbm) */
      const up = Math.max(0, Math.min(1, (hn - 0.36) / 0.16));
      if (up > 0) c = mixc(c, BI.h, up * up * (3 - 2 * up) * (0.3 + fbm(x * 0.9 + 4, y * 0.9) * 0.4));
      /* Höhenlinien: kräftig an der Spielgrenze (halbe Höhe), zart darüber */
      if (Math.abs(hn - 0.5) < 0.014) c = mixc(c, [80, 62, 36], 0.42);
      else if (hn > 0.6 && Math.abs(((hn - 0.5) % 0.2) - 0.1) > 0.092) c = mixc(c, [80, 62, 36], 0.14);
      if (t === 1) c = mixc(BI.f[0], BI.f[1], fbm(x * 1.3, y * 1.3));
      else if (t === 2) {
        c = mixc(
          mixc([98, 104, 62], [120, 118, 74], n),
          [66, 92, 92],
          Math.max(0, Math.min(0.8, (fbm(x * 0.35 + 3, y * 0.35) - 0.45) * 3))
        );
      } else if (t === 3) c = fbm(x * 1.5, y * 1.5) > 0.55 ? [90, 36, 24] : [232, 98, 42];
      else if (t === 4) c = mixc([104, 98, 92], [128, 120, 112], n);
      else if (t === 5) c = mixc([136, 128, 110], [164, 154, 132], fbm(x * 2.2, y * 2.2));
      else if (t === 6) c = mixc([138, 140, 118], [118, 118, 100], fbm(x * 1.6, y * 1.6));
      else if (t === 7) c = mixc([152, 130, 94], [170, 150, 108], n);
      else if (t === 8)
        c = mixc(Math.sin(x * 2.1 + y * 0.5) > 0 ? [206, 182, 96] : [182, 158, 76], [170, 160, 90], n * 0.35);
      else if (t === 9) c = mixc([42, 76, 38], [62, 98, 48], fbm(x * 2, y * 2));
      if (R.ice[i] && R.dep[i] > 0.15) c = mixc([214, 238, 248], [184, 220, 238], n);
      else if (d > 0.12)
        c = mixc(mixc(BI.w[0], [BI.w[0][0] + 20, BI.w[0][1] + 12, BI.w[0][2] + 6], n), BI.w[1], Math.min(1, (d - 0.12) / 1.2));
      /* Licht von oben links: Nordwesthänge hell, Südosthänge im Schatten */
      const s = 1 - Math.max(-0.14, Math.min(0.24, sl * 2.4)),
        o = (py * w + px) * 4;
      D[o] = Math.min(255, c[0] * s);
      D[o + 1] = Math.min(255, c[1] * s);
      D[o + 2] = Math.min(255, c[2] * s);
      D[o + 3] = 255;
      if (GM) GM[py * w + px] = R.ice[i] && R.dep[i] > 0.15 ? 90 : d > 0.12 ? Math.max(0, 70 - (d - 0.12) * 140) : t === 3 ? 60 : 255;
    }
  PAINT.im = im;
  PAINT.gm = GM;
  PAINT.box = part;
  /* Ausschnitt: nur dort die Bildpunkte ersetzen und Bewuchs, Bäume, Lager, Wahrzeichen beschnitten neu zeichnen
     (alles hängt nur vom Ort ab, deshalb passt der Rand nahtlos) */
  const QB = part && [X0 * SC, Y0 * SC, (X1 - X0) * SC, (Y1 - Y0) * SC];
  if (SC > 1) terrUp(g, im, GM, SC, QB);
  else if (part) g.putImageData(im, 0, 0, X0, Y0, X1 - X0, Y1 - Y0);
  else g.putImageData(im, 0, 0);
  if (part) {
    g.save();
    g.beginPath();
    g.rect(QB[0], QB[1], QB[2], QB[3]);
    g.clip();
  }
  paintDeco(g, R, PX);
  paintDetail(g, R, PX);
  /* Hügel und Wälder im Einzelnen (41-terrain-art.js) */
  paintHillArt(g, R, PX);
  /* kleine Fundstücke zum Entdecken (41-terrain-finds.js) */
  paintFinds(g, R, PX);
  paintTrees(g, R, PX);
  /* Lagerplätze beider Seiten als Teil der Landschaft (41-camp.js) */
  if (typeof paintCamps === 'function') paintCamps(g, R, PX);
  paintMarks(g, R, PX);
  if (part) g.restore();
  PAINT.box = null;
  /* neu gemalter Ausschnitt in Bildpunkten (x, y, Breite, Höhe) – die Grafik-Engine lädt nur ihn um (39-gfx) */
  PAINT.done = part ? QB : null;
  /* Kopie für paintSoft (nur Aufbau-Ansichten; in der Schlacht ändert sich das Gelände laufend) */
  if (key[0] === 'm' && !part) paintKeep(cv, key);
  /* drittes Argument: nur ein Ausschnitt wurde neu gemalt (Spuren, Gefallene, Brandflecken bleiben liegen) */
  hookEmit('paint', cv, R, !!part);
}
/* Brücken je Landschaft (DRAW.bruecke): st Fahrbahn-Farben, reihe Breite einer Stein-/Plankenreihe, pf Pfeiler (Anteil der
   Wasserbreite), holz Planken auf Pfählen, luecke Anteil fehlender Planken, seil Seilgeländer, belag Schnee/Moos/Sand,
   zier Knauf auf den Pfosten, ranke Ranken am Geländer */
const BRUECKE_STIL = {
  gras: { st: ['#8f897d', '#9c9688', '#857f73', '#a39d8f'], reihe: 1, pf: [-0.45, 0.45], pfahl: '#6f695f', kopf: '#7e786e', rand: '#6f695f', glanz: '#bdb5a5', pfosten: '#7e786e', spur: 'rgba(110,92,66,.22)' },
  heide: { st: ['#86817a', '#928d84', '#7a756d', '#9a958b'], reihe: 1, pf: [-0.45, 0.45], pfahl: '#65605a', kopf: '#76716a', rand: '#65605a', glanz: '#b0aaa0', pfosten: '#76716a', belag: 'rgba(96,112,62,.7)', spur: 'rgba(100,84,60,.22)' },
  herbst: { st: ['#94887a', '#a09484', '#887c6e', '#a89c8a'], reihe: 1, pf: [-0.45, 0.45], pfahl: '#716658', kopf: '#827666', rand: '#716658', glanz: '#c2b4a0', pfosten: '#827666', belag: 'rgba(176,96,40,.8)', spur: 'rgba(110,88,60,.22)' },
  bluete: { st: ['#b8b2a8', '#c4beb2', '#aca69a', '#cdc7ba'], reihe: 1, pf: [-0.45, 0.45], pfahl: '#948e84', kopf: '#a49e94', rand: '#948e84', glanz: '#e4ddd0', pfosten: '#a49e94', zier: '#e8a0b4', ranke: 'rgba(96,140,70,.9)', spur: 'rgba(120,100,80,.15)' },
  wueste: { st: ['#c8a46c', '#d4b07a', '#b89462', '#dcbc88'], reihe: 1.2, pf: [-0.45, 0.45], pfahl: '#a07e4e', kopf: '#b4905c', rand: '#a07e4e', glanz: '#ead2a2', pfosten: '#b4905c', belag: 'rgba(214,184,128,.8)' },
  winter: { st: ['#8c9096', '#989ca2', '#80848a', '#a4a8ae'], reihe: 1, pf: [-0.45, 0.45], pfahl: '#6c7076', kopf: '#7c8086', rand: '#6c7076', glanz: '#f2f6fa', pfosten: '#7c8086', belag: 'rgba(240,246,250,.92)' },
  asche: { st: ['#3e3a38', '#4a4542', '#34302e', '#55504c'], reihe: 1, pf: [-0.45, 0.45], pfahl: '#2a2624', kopf: '#36322f', rand: '#2a2624', glanz: '#6e5048', pfosten: '#36322f', zier: '#d0602c' },
  totes: { st: ['#55524e', '#605c57', '#4a4744', '#6a6660'], reihe: 1, pf: [-0.45, 0.45], pfahl: '#3a3734', kopf: '#4a4744', rand: '#3a3734', glanz: '#8a8478', pfosten: '#4a4744', zier: '#e6dfcc', belag: 'rgba(90,110,80,.6)' },
  steppe: { holz: 1, st: ['#a08458', '#ac9064', '#94784e', '#b49a6c'], reihe: 0.8, pf: [-0.6, -0.2, 0.2, 0.6], pfahl: '#5e4428', rand: '#6e5232', pfosten: '#5e4428' },
  sumpf: { holz: 1, st: ['#6e5a3c', '#7a6644', '#624e34', '#84704c'], reihe: 0.8, pf: [-0.6, -0.2, 0.2, 0.6], pfahl: '#3e2e1c', rand: '#4e3c26', pfosten: '#3e2e1c', belag: 'rgba(84,110,52,.75)' },
  dschungel: { holz: 1, st: ['#8a6a40', '#96764a', '#7c5e38', '#a07e52'], reihe: 0.7, pf: [-0.5, 0.5], pfahl: '#4a3420', pfosten: '#4a3420', luecke: 0.12, seil: '#c4a468', ranke: 'rgba(60,120,50,.95)' }
};
/* Wahrzeichen zeichnen (Draufsicht, Licht von oben links, Schatten nach unten rechts) */
function paintMarks(g, R, PX) {
  const BI = BIO[R.bio] || BIO.gras,
    P = v => v * PX,
    shadow = (fn, dx = 0.5, dy = 0.7) => {
      g.save();
      g.translate(P(dx), P(dy));
      g.fillStyle = 'rgba(20,14,8,.38)';
      fn(true);
      g.restore();
    },
    poly = (pts, fill, stroke, lw = 0.12) => {
      g.beginPath();
      pts.forEach(([x, y], k) => (k ? g.lineTo(P(x), P(y)) : g.moveTo(P(x), P(y))));
      g.closePath();
      if (fill) {
        g.fillStyle = fill;
        g.fill();
      }
      if (stroke) {
        g.strokeStyle = stroke;
        g.lineWidth = P(lw);
        g.stroke();
      }
    },
    circ = (x, y, r, fill, stroke, lw = 0.12) => {
      g.beginPath();
      g.arc(P(x), P(y), P(r), 0, 7);
      if (fill) {
        g.fillStyle = fill;
        g.fill();
      }
      if (stroke) {
        g.strokeStyle = stroke;
        g.lineWidth = P(lw);
        g.stroke();
      }
    },
    rect = (x, y, w, h, fill, stroke, lw) =>
      poly(
        [
          [x - w / 2, y - h / 2],
          [x + w / 2, y - h / 2],
          [x + w / 2, y + h / 2],
          [x - w / 2, y + h / 2]
        ],
        fill,
        stroke,
        lw
      ),
    INK = 'rgba(30,22,14,.85)';
  const DRAW = {
    /* Brücke (20-bruecken.js) je Landschaft (BRUECKE_STIL): Länge 2z quer über den Fluss (x), Fahrbahn BRUECKE.breit (y).
       Schatten nur über dem Wasser (die Enden liegen auf dem Ufer), Richtung wie bei allen Wahrzeichen (oben links Licht). */
    bruecke(z, rot) {
      const S = BRUECKE_STIL[R.bio] || BRUECKE_STIL.gras,
        b = BRUECKE.breit / 2,
        L = z * 2,
        /* Wasserbreite unter der Brücke: ohne den Uferanteil an beiden Enden */
        wz = Math.max(z * 0.5, z - BRUECKE.rand * WS),
        a = ((rot || 0) * Math.PI) / 180,
        /* Weltrichtung des Schattens (0,5 | 0,7) in den gedrehten Rahmen der Brücke */
        sx = 0.5 * Math.cos(a) + 0.7 * Math.sin(a),
        sy = -0.5 * Math.sin(a) + 0.7 * Math.cos(a),
        J = (k, n) => hsh(k * 13 + 7, n * 29 + 3);
      /* Pfeiler bzw. Pfähle im Wasser */
      for (const f of S.pf) {
        const x = f * wz;
        for (const sg of [-1, 1])
          if (S.holz) circ(x, sg * (b + 0.2), 0.55, S.pfahl, INK, 0.08);
          else poly([[x - 1.2, sg * b], [x + 1.2, sg * b], [x, sg * (b + 1.8)]], S.pfahl, INK, 0.1);
      }
      g.save();
      g.translate(P(sx), P(sy));
      rect(0, 0, wz * 2, b * 2 + 1.4, 'rgba(20,14,8,.4)');
      g.restore();
      /* Widerlager an den Ufern: kurze, etwas breitere Köpfe, eben mit dem Boden */
      if (!S.holz) for (const sg of [-1, 1]) rect(sg * (z - 0.8), 0, 1.6, b * 2 + 1.6, S.kopf, INK, 0.1);
      /* Fahrbahn: Steinreihen bzw. Planken quer zur Fahrtrichtung */
      rect(0, 0, L - (S.holz ? 0 : 1.2), b * 2, S.st[0], INK, 0.12);
      const n = Math.max(4, Math.round(L / S.reihe)),
        lz = (L - (S.holz ? 0 : 1.2)) / 2;
      for (let r = 0; r < n; r++) {
        const x = -lz + (r + 0.5) * ((lz * 2) / n),
          w = (lz * 2) / n - (S.holz ? 0.14 : 0.12);
        /* Hängebrücke: einzelne Planken fehlen */
        if (S.luecke && J(r, 1) < S.luecke) continue;
        rect(x, 0, w, b * 2 - 0.2, S.st[Math.floor(J(r, 2) * S.st.length)]);
        if (!S.holz) for (let y = -b + (r % 2 ? 1.1 : 2); y < b - 0.6; y += 2.2) rect(x, y, w, 0.12, 'rgba(50,42,32,.45)');
        else if (J(r, 3) < 0.4) rect(x, -b + J(r, 4) * b * 2, 0.12, b * 0.6, 'rgba(40,28,16,.35)');
      }
      if (S.spur) rect(0, 0, L - 2, b * 0.7, S.spur);
      /* Belag am Rand: Schnee, Moos, Sand */
      if (S.belag)
        for (let k = 0; k < 14; k++) {
          const x = -lz + J(k, 5) * lz * 2,
            sg = J(k, 6) < 0.5 ? -1 : 1;
          circ(x, sg * (b - 0.6 - J(k, 7) * 0.8), 0.35 + J(k, 8) * 0.45, S.belag);
        }
      /* Geländer: Steinbrüstung, Holzgeländer oder Seile */
      for (const sg of [-1, 1]) {
        if (S.seil) {
          g.strokeStyle = S.seil;
          g.lineWidth = P(0.22);
          g.beginPath();
          g.moveTo(P(-z), P(sg * (b + 0.3)));
          g.quadraticCurveTo(P(0), P(sg * (b + 0.9)), P(z), P(sg * (b + 0.3)));
          g.stroke();
        } else rect(0, sg * (b + 0.35), L - (S.holz ? 0.4 : 0.8), S.holz ? 0.45 : 1, S.rand, INK, 0.12);
        if (S.glanz) rect(0, sg * (b + 0.2), L - 1.4, 0.3, S.glanz);
        for (const f of [-1, ...S.pf, 1]) {
          const x = Math.abs(f) === 1 ? f * (z - 0.6) : f * wz;
          rect(x, sg * (b + 0.35), S.holz ? 0.8 : 1.1, S.holz ? 0.8 : 1.5, S.pfosten, INK, 0.1);
          if (S.zier) circ(x, sg * (b + 0.35), 0.32, S.zier);
        }
        /* Ranken (Dschungel, Blütenland) */
        if (S.ranke) for (let k = 0; k < 5; k++) circ(-z + 1 + J(k + sg * 9, 9) * (L - 2), sg * (b + 0.4), 0.4 + J(k, 10) * 0.3, S.ranke);
      }
    },
    tempel(z) {
      const w = z * 1.6,
        h = z;
      shadow(() => rect(0, 0, w, h, 'rgba(20,14,8,.38)'), 0.7, 0.9);
      rect(0, 0, w, h, '#cbbf9f', INK);
      rect(0, 0, w - 1.2, h - 1.2, '#d9cfb2', 'rgba(90,70,40,.5)', 0.08);
      const cw = w * 0.56,
        ch = h * 0.5;
      rect(0, -ch / 4, cw, ch / 2, '#b85c40', INK, 0.1);
      rect(0, ch / 4, cw, ch / 2, '#8e4430', INK, 0.1);
      g.strokeStyle = INK;
      g.lineWidth = P(0.1);
      g.beginPath();
      g.moveTo(P(-cw / 2), 0);
      g.lineTo(P(cw / 2), 0);
      g.stroke();
      const nx = 9,
        ny = 5;
      for (let k = 0; k < nx; k++) {
        const x = -w / 2 + 0.9 + (k * (w - 1.8)) / (nx - 1);
        circ(x, -h / 2 + 0.9, 0.36, '#efe8d6', INK, 0.08);
        circ(x, h / 2 - 0.9, 0.36, k === 3 || k === 6 ? null : '#efe8d6', k === 3 || k === 6 ? null : INK, 0.08);
      }
      for (let k = 1; k < ny - 1; k++) {
        const y = -h / 2 + 0.9 + (k * (h - 1.8)) / (ny - 1);
        circ(-w / 2 + 0.9, y, 0.36, '#efe8d6', INK, 0.08);
        circ(w / 2 - 0.9, y, 0.36, '#efe8d6', INK, 0.08);
      }
      /* umgestürzte Säulen */
      g.save();
      g.rotate(0.5);
      rect(z * 0.2, h * 0.62, 2.2, 0.7, '#e2dac6', INK, 0.08);
      g.restore();
    },
    obelisk(z) {
      const b = z * 0.55,
        t = z * 0.3;
      shadow(() => poly([[-b, -b], [b, -b], [z * 2.6, z * 3.2], [z * 2.3, z * 3.4], [-b, b]], 'rgba(20,14,8,.42)'), 0, 0);
      rect(0, 0, b * 2.4, b * 2.4, '#8c8476', INK, 0.1);
      rect(0, 0, b * 2, b * 2, '#a49c8c', INK, 0.08);
      poly([[-b, -b], [b, -b], [t, -t], [-t, -t]], '#e0d8c4', INK, 0.06);
      poly([[-b, -b], [-b, b], [-t, t], [-t, -t]], '#cfc6b0', INK, 0.06);
      poly([[b, -b], [b, b], [t, t], [t, -t]], '#8e8572', INK, 0.06);
      poly([[-b, b], [b, b], [t, t], [-t, t]], '#776f60', INK, 0.06);
      rect(0, 0, t * 2, t * 2, '#e8c460', INK, 0.08);
    },
    steinkreis(z) {
      circ(0, 0, z * 0.95, null, 'rgba(70,52,30,.35)', z * 0.3);
      const n = 12;
      for (let k = 0; k < n; k++) {
        const a = (k * 2 * Math.PI) / n,
          x = Math.cos(a) * z * 0.95,
          y = Math.sin(a) * z * 0.95;
        g.save();
        g.translate(P(x), P(y));
        g.rotate(a + Math.PI / 2);
        shadow(() => rect(0, 0, 1.3, 0.7, 'rgba(20,14,8,.4)'), 0.35, 0.45);
        rect(0, 0, 1.3, 0.7, k % 3 ? '#a49c8c' : '#8c8476', INK, 0.08);
        rect(-0.15, -0.1, 0.8, 0.3, '#c4bcac');
        g.restore();
      }
      /* Deckstein zwischen zwei Säulen und Altar in der Mitte */
      shadow(() => rect(0, 0, 2, 1.2, 'rgba(20,14,8,.4)'), 0.4, 0.5);
      rect(0, 0, 2, 1.2, '#9a9284', INK, 0.1);
      circ(0, 0, 0.3, '#5a3e2a');
    },
    turm(z) {
      const r = z * 0.6;
      shadow(() => circ(0, 0, r, 'rgba(20,14,8,.4)'), 0.6, 0.8);
      circ(0, 0, r, '#9a948a', INK, 0.12);
      circ(0, 0, r * 0.62, '#4e4842', INK, 0.08);
      /* eingestürzter Abschnitt: Mauer unterbrochen, Trümmer davor */
      g.save();
      g.beginPath();
      g.moveTo(0, 0);
      g.arc(0, 0, P(r + 0.2), 0.35, 1.15);
      g.closePath();
      g.fillStyle = '#4e4842';
      g.fill();
      g.restore();
      for (let k = 0; k < 7; k++) {
        const a = 0.4 + k * 0.12,
          d = r + 0.4 + (k % 3) * 0.35;
        circ(Math.cos(a) * d, Math.sin(a) * d, 0.3 + (k % 2) * 0.12, k % 2 ? '#a49c8c' : '#8c8476', INK, 0.06);
      }
      for (let k = 0; k < 10; k++) {
        const a = (k * 2 * Math.PI) / 10 + 1.4;
        if (a % (2 * Math.PI) > 0.3 && a % (2 * Math.PI) < 1.2) continue;
        rect(Math.cos(a) * r, Math.sin(a) * r, 0.5, 0.5, '#bdb6a8', INK, 0.06);
      }
    },
    riesenbaum(z) {
      /* Wurzeln über den Boden, dann Krone in Stufen: dunkler Rand, Laubbüschel, Lichtflecken */
      g.lineCap = 'round';
      for (let k = 0; k < 11; k++) {
        const a = k * 0.571 + 0.2,
          d = z * (1.18 + (k % 3) * 0.1);
        g.strokeStyle = '#4a3420';
        g.lineWidth = P(0.55 - (k % 3) * 0.1);
        g.beginPath();
        g.moveTo(0, 0);
        g.quadraticCurveTo(P(Math.cos(a + 0.2) * d * 0.7), P(Math.sin(a + 0.2) * d * 0.7), P(Math.cos(a) * d), P(Math.sin(a) * d));
        g.stroke();
      }
      shadow(() => circ(0, 0, z * 1.02, 'rgba(10,20,10,.5)'), 1.4, 1.9);
      const cols = BI.tr[1].map(c => c.replace('.95', '1')),
        dark = 'rgba(14,30,14,.55)';
      for (let k = 0; k < 12; k++) {
        const a = (k * 2 * Math.PI) / 12,
          d = z * 0.7;
        circ(Math.cos(a) * d, Math.sin(a) * d, z * 0.36, cols[k % cols.length], dark, 0.12);
      }
      circ(0, 0, z * 0.78, cols[0]);
      for (let k = 0; k < 36; k++) {
        const a = k * 2.39996,
          d = z * 0.82 * Math.sqrt((k + 0.5) / 36),
          x = Math.cos(a) * d,
          y = Math.sin(a) * d;
        circ(x + 0.25, y + 0.3, z * 0.13, dark);
        circ(x, y, z * 0.13, cols[(k * 7) % cols.length]);
        circ(x - z * 0.04, y - z * 0.04, z * 0.055, BI.tr[2]);
      }
      circ(-z * 0.3, -z * 0.32, z * 0.3, 'rgba(255,255,210,.1)');
    },
    koloss(z) {
      const L = z * 2.1,
        W = z * 0.5;
      shadow(() => rect(0, 0, L, W, 'rgba(20,14,8,.38)'), 0.6, 0.8);
      /* Rumpf, Beine, Arm, Kopf mit Helm – in Stücke zerbrochen */
      rect(-L * 0.08, 0, L * 0.46, W, '#b8b0a0', INK, 0.1);
      rect(-L * 0.38, -W * 0.22, L * 0.24, W * 0.36, '#aaa292', INK, 0.08);
      rect(-L * 0.38, W * 0.22, L * 0.22, W * 0.36, '#aaa292', INK, 0.08);
      rect(L * 0.06, -W * 0.78, L * 0.3, W * 0.28, '#aaa292', INK, 0.08);
      circ(L * 0.27, 0.2, W * 0.5, '#c4bcac', INK, 0.1);
      poly([[L * 0.27 - W * 0.35, -W * 0.3], [L * 0.27 + W * 0.45, -W * 0.05], [L * 0.27 - W * 0.35, 0.2]], '#9a9284', INK, 0.06);
      circ(L * 0.44, W * 0.5, 0.5, '#a49c8c', INK, 0.06);
      circ(L * 0.4, -W * 0.6, 0.35, '#a49c8c', INK, 0.06);
      g.strokeStyle = 'rgba(40,30,20,.6)';
      g.lineWidth = P(0.08);
      g.beginPath();
      g.moveTo(P(-L * 0.05), P(-W / 2));
      g.lineTo(P(-L * 0.02), P(W / 2));
      g.moveTo(P(L * 0.08), P(-W / 2));
      g.lineTo(P(L * 0.05), P(0));
      g.stroke();
    },
    muehle(z) {
      /* Windmühle: runder Steinturm mit Galerie und Kappe; die Flügel dreht 39-gfx-life im Wind */
      shadow(() => circ(0, 0, z * 0.46, 'rgba(20,14,8,.4)'), 0.7, 0.9);
      circ(0, 0, z * 0.52, 'rgba(110,84,50,.5)');
      circ(0, 0, z * 0.46, '#d6ccb4', INK, 0.1);
      for (let k = 0; k < 10; k++) {
        const a = (k * Math.PI) / 5;
        rect(Math.cos(a) * z * 0.4, Math.sin(a) * z * 0.4, z * 0.06, z * 0.06, '#b8ab90');
      }
      circ(0, 0, z * 0.32, '#a8504a', INK, 0.08);
      poly([[-z * 0.32, 0], [0, -z * 0.12], [z * 0.32, 0], [0, z * 0.12]], '#8e3a34');
      g.strokeStyle = 'rgba(30,22,14,.7)';
      g.lineWidth = P(0.06);
      g.beginPath();
      g.moveTo(P(-z * 0.32), 0);
      g.lineTo(P(z * 0.32), 0);
      g.stroke();
      rect(z * 0.38, z * 0.1, z * 0.16, z * 0.12, '#5a3e22', INK, 0.05);
    },
    friedhof(z) {
      /* Friedhofsmauer, Grabsteinreihen, kleine Kapelle */
      const w = z * 1.8,
        h = z * 1.3;
      rect(0, 0, w, h, 'rgba(70,84,52,.55)', '#7a7468', 0.5);
      rect(w * 0.32, -h * 0.18, z * 0.45, z * 0.6, '#9a948a', INK, 0.08);
      rect(w * 0.32, -h * 0.18, z * 0.45, z * 0.3, '#5a4a40', null);
      for (let r = 0; r < 4; r++)
        for (let c = 0; c < 6; c++) {
          if (c > 3 && r < 2) continue;
          const x = -w / 2 + 1.1 + c * (w * 0.6 / 5),
            y = -h / 2 + 1.1 + r * ((h - 2.2) / 3);
          shadow(() => rect(x, y, 0.55, 0.32, 'rgba(20,14,8,.4)'), 0.15, 0.25);
          rect(x, y, 0.55, 0.32, (r + c) % 3 ? '#b3ac9e' : '#9a948a', INK, 0.05);
        }
      g.strokeStyle = 'rgba(40,30,20,.75)';
      g.lineWidth = P(0.09);
      g.beginPath();
      g.moveTo(P(w * 0.32), P(-h * 0.18 - z * 0.42));
      g.lineTo(P(w * 0.32), P(-h * 0.18 - z * 0.12));
      g.moveTo(P(w * 0.32 - 0.25), P(-h * 0.18 - z * 0.32));
      g.lineTo(P(w * 0.32 + 0.25), P(-h * 0.18 - z * 0.32));
      g.stroke();
      circ(-w * 0.1, h * 0.36, z * 0.2, 'rgba(30,40,24,.9)');
    },
    kristall(z) {
      /* Kristallfelsen: Bündel schräger Prismen, helle Facette oben links */
      shadow(() => circ(0, 0, z * 0.7, 'rgba(20,14,40,.35)'), 0.6, 0.8);
      const C = [['#b8a4ec', '#e6dcff', '#7a64b4'], ['#8ec8ec', '#dcf2ff', '#4a8ab4']];
      for (let k = 0; k < 9; k++) {
        const a = k * 2.4,
          d = z * (0.12 + (k % 4) * 0.14),
          x = Math.cos(a) * d,
          y = Math.sin(a) * d,
          L = z * (0.42 - (k % 3) * 0.08),
          c = C[k % 2];
        g.save();
        g.translate(P(x), P(y));
        g.rotate(a + 0.6);
        poly([[0, -L], [L * 0.32, -L * 0.6], [L * 0.32, L * 0.35], [0, L * 0.5], [-L * 0.32, L * 0.35], [-L * 0.32, -L * 0.6]], c[0], INK, 0.07);
        poly([[0, -L], [-L * 0.32, -L * 0.6], [-L * 0.32, L * 0.35], [0, L * 0.5]], c[1]);
        poly([[0, -L], [L * 0.32, -L * 0.6], [L * 0.32, L * 0.35], [0, L * 0.5]], c[2]);
        poly([[0, -L], [L * 0.32, -L * 0.6], [L * 0.32, L * 0.35], [0, L * 0.5], [-L * 0.32, L * 0.35], [-L * 0.32, -L * 0.6]], null, INK, 0.07);
        g.restore();
      }
      circ(-z * 0.15, -z * 0.2, z * 0.25, 'rgba(220,240,255,.18)');
    },
    drachenschaedel(z) {
      /* Drachenschädel (Draufsicht): langer Kiefer, Augenhöhlen, Hörner nach hinten, verstreute Rippen */
      const B1 = '#e6dcc4',
        B2 = '#c8bca0';
      shadow(() => poly([[-z, -z * 0.3], [z * 0.6, -z * 0.55], [z * 1.05, 0], [z * 0.6, z * 0.55], [-z, z * 0.3]], 'rgba(20,14,8,.4)'), 0.7, 0.9);
      poly([[z * 0.35, -z * 0.45], [z * 1.15, -z * 0.95], [z * 0.95, -z * 0.35]], B2, INK, 0.08);
      poly([[z * 0.35, z * 0.45], [z * 1.15, z * 0.95], [z * 0.95, z * 0.35]], B2, INK, 0.08);
      poly([[-z, -z * 0.22], [-z * 0.2, -z * 0.36], [z * 0.6, -z * 0.55], [z * 0.95, 0], [z * 0.6, z * 0.55], [-z * 0.2, z * 0.36], [-z, z * 0.22]], B1, INK, 0.1);
      poly([[-z * 0.95, -z * 0.12], [-z * 0.3, -z * 0.18], [-z * 0.3, z * 0.18], [-z * 0.95, z * 0.12]], B2);
      for (const sg of [-1, 1]) {
        circ(z * 0.28, sg * z * 0.26, z * 0.14, '#2a2018', INK, 0.06);
        circ(-z * 0.78, sg * z * 0.08, z * 0.05, '#2a2018');
        for (let k = 0; k < 6; k++) circ(-z * 0.9 + k * z * 0.14, sg * z * 0.25, z * 0.045, '#f4eedc', INK, 0.04);
      }
      g.strokeStyle = B2;
      g.lineWidth = P(0.32);
      g.lineCap = 'round';
      for (let k = 0; k < 4; k++) {
        g.beginPath();
        g.arc(P(z * 1.5 + k * z * 0.28), 0, P(z * 0.5), -1.1, 1.1);
        g.stroke();
      }
    },
    schrein(z) {
      /* Schrein: steinerner Sockel, geschwungenes Dach mit First, zwei Laternen */
      shadow(() => rect(0, 0, z * 0.9, z * 0.9, 'rgba(20,14,8,.4)'), 0.5, 0.7);
      rect(0, 0, z * 1.05, z * 1.05, '#9a948a', INK, 0.08);
      poly([[-z * 0.45, -z * 0.45], [0, -z * 0.36], [z * 0.45, -z * 0.45], [z * 0.36, 0], [z * 0.45, z * 0.45], [0, z * 0.36], [-z * 0.45, z * 0.45], [-z * 0.36, 0]], '#5a3a30', INK, 0.08);
      g.strokeStyle = '#d9a63c';
      g.lineWidth = P(0.09);
      g.beginPath();
      g.moveTo(P(-z * 0.4), P(-z * 0.4));
      g.lineTo(P(z * 0.4), P(z * 0.4));
      g.moveTo(P(z * 0.4), P(-z * 0.4));
      g.lineTo(P(-z * 0.4), P(z * 0.4));
      g.stroke();
      for (const sg of [-1, 1]) {
        circ(sg * z * 0.38, z * 0.82, z * 0.12, '#8c8476', INK, 0.06);
        circ(sg * z * 0.38, z * 0.82, z * 0.05, '#ffd66a');
      }
    },
    portal(z) {
      /* Portal: zwei Pfeiler mit Bogen (Draufsicht schräg), im Durchgang flimmerndes Licht */
      shadow(() => rect(0, 0, z * 1.3, z * 0.4, 'rgba(20,14,8,.4)'), 0.6, 0.9);
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, P(z * 0.7));
      gr.addColorStop(0, 'rgba(190,150,255,.85)');
      gr.addColorStop(0.5, 'rgba(120,90,220,.45)');
      gr.addColorStop(1, 'rgba(80,50,180,0)');
      g.fillStyle = gr;
      g.beginPath();
      g.ellipse(0, 0, P(z * 0.62), P(z * 0.3), 0, 0, 7);
      g.fill();
      for (const sg of [-1, 1]) {
        rect(sg * z * 0.62, 0, z * 0.26, z * 0.42, '#8c8476', INK, 0.1);
        rect(sg * z * 0.62, 0, z * 0.14, z * 0.26, '#b3ac9e');
      }
      rect(0, -z * 0.05, z * 1.5, z * 0.16, '#a49c8c', INK, 0.1);
      for (let k = -2; k <= 2; k++) circ(k * z * 0.24, -z * 0.05, z * 0.04, '#c9a7ff');
      for (let k = 0; k < 6; k++) circ(Math.cos(k * 1.9) * z * 0.9, z * 0.35 + Math.sin(k * 2.3) * z * 0.15, z * 0.07, '#9a948a', INK, 0.05);
    },
    wrack(z) {
      /* gekentertes Schiff: Rumpf mit Spanten, gebrochener Mast, Planken im Umkreis */
      const L = z * 2,
        W = z * 0.62;
      shadow(() => poly([[-L / 2, 0], [-L * 0.3, -W / 2], [L * 0.35, -W / 2], [L / 2, 0], [L * 0.35, W / 2], [-L * 0.3, W / 2]], 'rgba(20,14,8,.4)'), 0.6, 0.9);
      poly([[-L / 2, 0], [-L * 0.3, -W / 2], [L * 0.35, -W / 2], [L / 2, 0], [L * 0.35, W / 2], [-L * 0.3, W / 2]], '#6e4a2c', INK, 0.12);
      poly([[-L * 0.42, 0], [-L * 0.26, -W * 0.34], [L * 0.32, -W * 0.34], [L * 0.42, 0], [L * 0.32, W * 0.34], [-L * 0.26, W * 0.34]], '#3e2a1a');
      g.strokeStyle = '#8a6440';
      g.lineWidth = P(0.22);
      for (let k = -3; k <= 3; k++) {
        g.beginPath();
        g.moveTo(P(k * L * 0.1), P(-W * 0.36));
        g.lineTo(P(k * L * 0.1), P(W * 0.36));
        g.stroke();
      }
      g.strokeStyle = '#5a3e22';
      g.lineWidth = P(0.3);
      g.beginPath();
      g.moveTo(P(L * 0.05), 0);
      g.lineTo(P(L * 0.55), P(W * 1.1));
      g.stroke();
      for (let k = 0; k < 5; k++) rect(-L * 0.55 + k * L * 0.25, W * (k % 2 ? 0.9 : -0.85), z * 0.5, z * 0.1, '#8a6440', INK, 0.05);
    },
    brunnen(z) {
      /* Brunnen: runde Steinfassung, Wasser, Dach auf zwei Pfosten, Pflaster ringsum */
      circ(0, 0, z * 0.95, 'rgba(150,140,120,.55)');
      for (let k = 0; k < 14; k++) {
        const a = (k * 2 * Math.PI) / 14;
        rect(Math.cos(a) * z * 0.8, Math.sin(a) * z * 0.8, z * 0.18, z * 0.18, '#b3ac9e', 'rgba(60,50,40,.6)', 0.04);
      }
      shadow(() => circ(0, 0, z * 0.5, 'rgba(20,14,8,.4)'), 0.4, 0.5);
      circ(0, 0, z * 0.5, '#9a948a', INK, 0.1);
      circ(0, 0, z * 0.34, '#2c4a5a', INK, 0.06);
      circ(-z * 0.08, -z * 0.08, z * 0.1, 'rgba(200,230,240,.5)');
      rect(0, 0, z * 1.1, z * 0.2, '#8e4430', INK, 0.08);
      for (const sg of [-1, 1]) circ(sg * z * 0.55, 0, z * 0.08, '#5a3e22', INK, 0.05);
    },
    statue(z) {
      /* stehende Statue von oben: Sockel, Schultern, Kopf, erhobenes Schwert; langer Schatten */
      shadow(() => poly([[-z * 0.3, -z * 0.3], [z * 0.3, -z * 0.3], [z * 1.9, z * 2.4], [z * 1.5, z * 2.6]], 'rgba(20,14,8,.38)'), 0, 0);
      rect(0, 0, z * 0.9, z * 0.9, '#8c8476', INK, 0.1);
      rect(0, 0, z * 0.7, z * 0.7, '#a49c8c', INK, 0.06);
      g.beginPath();
      g.ellipse(0, P(z * 0.04), P(z * 0.36), P(z * 0.18), 0, 0, 7);
      g.fillStyle = '#c4bcac';
      g.fill();
      g.strokeStyle = INK;
      g.lineWidth = P(0.07);
      g.stroke();
      circ(0, 0, z * 0.13, '#d6cfc0', INK, 0.06);
      rect(z * 0.3, -z * 0.35, z * 0.07, z * 0.55, '#d6cfc0', INK, 0.04);
      rect(z * 0.3, -z * 0.1, z * 0.22, z * 0.06, '#c4bcac', INK, 0.03);
    },
    pyramide(z) {
      const s = z * 1.6;
      shadow(() => rect(0, 0, s, s, 'rgba(20,14,8,.38)'), 1, 1.3);
      const C = ['#9a8a64', '#a99a72', '#b8aa80', '#c7ba90', '#d6caa0'];
      for (let k = 0; k < 5; k++) {
        const q = s * (1 - k * 0.19);
        rect(0, 0, q, q, C[k], INK, 0.08);
        /* Licht oben links, Schatten unten rechts auf jeder Stufe */
        poly([[q / 2, -q / 2], [q / 2, q / 2], [-q / 2, q / 2], [-q / 2 + 0.35, q / 2 - 0.35], [q / 2 - 0.35, q / 2 - 0.35], [q / 2 - 0.35, -q / 2 + 0.35]], 'rgba(40,30,16,.25)');
      }
      /* Treppe nach Süden und Tempelchen auf der Spitze */
      rect(0, s * 0.28, s * 0.14, s * 0.44, '#cfc29a', INK, 0.06);
      for (let k = 1; k < 8; k++) {
        g.strokeStyle = 'rgba(60,46,24,.6)';
        g.lineWidth = P(0.05);
        g.beginPath();
        g.moveTo(P(-s * 0.07), P(s * 0.06 + k * s * 0.055));
        g.lineTo(P(s * 0.07), P(s * 0.06 + k * s * 0.055));
        g.stroke();
      }
      rect(0, 0, s * 0.14, s * 0.14, '#8e4430', INK, 0.08);
      /* Ranken am Rand */
      for (let k = 0; k < 10; k++) circ(-s / 2 + (k * s) / 9, s / 2 - 0.2 + (k % 2) * 0.3, 0.45, 'rgba(70,104,52,.85)');
    }
  };
  /* eigene Wahrzeichen (regWahrzeichen, 20-schauplatz-register.js) bekommen dieselben Zeichenhilfen */
  const H = { g, P, PX, BI, shadow, poly, circ, rect, INK };
  for (const k in WAHRZ) if (WAHRZ[k].draw && !DRAW[k]) DRAW[k] = (z, rot, zy) => WAHRZ[k].draw(z, H, zy);
  for (const [k, x, y, z, rot, mf, zy] of R.marks || []) {
    if (!DRAW[k]) continue;
    g.save();
    g.translate(P(x), P(y));
    g.rotate(((rot || 0) * Math.PI) / 180);
    if (mf) g.scale(-1, 1);
    DRAW[k](z, rot, zy);
    g.restore();
  }
}
