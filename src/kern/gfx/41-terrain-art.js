/* Autobattler · Geländekunst: Bäume der Wälder und Einzelheiten der Hügel (nur Bild, keine Spielwirkung).
   Wird aus paint() in 41-board.js aufgerufen, nachdem die Bodenfarben gesetzt sind. Alles aus festen Zufallswerten
   je Ort (hsh) – jede Karte sieht immer gleich aus, auch beim Teil-Neuzeichnen (paintOut, PAINT.box).
   Licht von oben links, Schatten nach unten rechts. Maße in Spielschritten, PX = Bildpunkte je Schritt. */

/* Baumarten je Biom: Anteil (w) und Farben. laub = runde Laubkrone, nadel = Nadelbaum (Stern),
   akazie = flache Schirmkrone, palme = Wedel, tot = kahler Baum, birke = schmale helle Krone */
const TREES = bioTeil('baeume', true);
/* Farbe heller/dunkler (f > 1 heller) */
const taMix = (hex, f) => {
  const n = parseInt(hex.slice(1), 16),
    c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.max(0, Math.min(255, Math.round(f >= 1 ? v + (255 - v) * (f - 1) : v * f))));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
};
function taPick(L, r) {
  const s = L.reduce((a, t) => a + t.w, 0);
  let q = r * s;
  for (const t of L) if ((q -= t.w) < 0) return t;
  return L[L.length - 1];
}

/* Wälder: Unterholz und Totholz am Boden, Büsche am Waldrand, dann Bäume von oben nach unten (Kronen überdecken
   sich richtig). Am Rand kleinere Bäume, innen große. */
/* Totholz (Welkender Hain): kahle, graue Bäume statt der Bäume des Bioms */
const TA_DEAD = { k: 'tot', w: 1, c: ['#8c8270', '#7a7162', '#a09482'] };
/* Boden unter Totholz: dunkler Grund mit fahlgrünem Leuchten (Florens, 2.12.: „der Fleck sollte grün leuchten") */
const TA_GLOW = { base: 'rgba(40,46,34,.30)', glow: 'rgba(90,255,70,.03)', r: 2.2 };
function paintDeadGround(g, R, PX, glow) {
  if (!R.dead) return;
  const C = [];
  for (let y = 0; y < GH; y++)
    for (let x = 0; x < GW; x++)
      if (R.dead[ci(x, y)] && R.ter[ci(x, y)] === TC.forest && !paintOut(x + 0.5, y + 0.5)) C.push([x + 0.5, y + 0.5]);
  if (!C.length) return;
  const dot = (r, fs) => {
    g.fillStyle = fs;
    for (const [x, y] of C) {
      g.beginPath();
      g.arc(x * PX, y * PX, r * PX, 0, 7);
      g.fill();
    }
  };
  if (!glow) return dot(0.85, TA_GLOW.base);
  const op = g.globalCompositeOperation;
  g.globalCompositeOperation = 'lighter';
  dot(TA_GLOW.r, TA_GLOW.glow);
  g.globalCompositeOperation = op;
}
function paintTrees(g, R, PX) {
  const J = (a, b, s = 0) => hsh(((a + s * 13.7) * 9) | 0, ((b - s * 7.3) * 11) | 0),
    isF = (x, y) => x >= 0 && y >= 0 && x < GW && y < GH && R.ter[ci(x, y)] === TC.forest && R.dep[ci(x, y)] <= 0.15,
    snowy = R.bio === 'winter';
  paintDeadGround(g, R, PX);
  /* Boden: Farnwedel, Totholz, bemooste Steine */
  for (let y = 0.6; y < GH; y += 1.3) if (!paintRowOut(y))
    for (let x = 0.6; x < GW; x += 1.3) {
      if (paintOut(x, y)) continue;
      const jx = x + (J(x, y, 1) - 0.5),
        jy = y + (J(y, x, 1) - 0.5);
      if (!isF(jx, jy)) continue;
      const r = J(x, y, 2);
      if (r < 0.16) {
        /* Farn: drei Wedel */
        g.strokeStyle = snowy ? 'rgba(220,230,232,.55)' : 'rgba(40,70,30,.6)';
        g.lineWidth = 0.12 * PX;
        g.beginPath();
        for (let k = 0; k < 3; k++) {
          const a = -2.2 + k * 0.7 + r;
          g.moveTo(jx * PX, jy * PX);
          g.lineTo((jx + Math.cos(a) * 0.6) * PX, (jy + Math.sin(a) * 0.6) * PX);
        }
        g.stroke();
      } else if (r > 0.95) {
        /* umgestürzter Stamm */
        const a = J(x, y, 3) * 3.1,
          l = 1.1 + J(y, x, 3);
        g.lineCap = 'round';
        g.strokeStyle = 'rgba(30,22,14,.45)';
        g.lineWidth = 0.42 * PX;
        g.beginPath();
        g.moveTo((jx + 0.1) * PX, (jy + 0.15) * PX);
        g.lineTo((jx + 0.1 + Math.cos(a) * l) * PX, (jy + 0.15 + Math.sin(a) * l) * PX);
        g.stroke();
        g.strokeStyle = '#6a5038';
        g.lineWidth = 0.32 * PX;
        g.beginPath();
        g.moveTo(jx * PX, jy * PX);
        g.lineTo((jx + Math.cos(a) * l) * PX, (jy + Math.sin(a) * l) * PX);
        g.stroke();
        g.fillStyle = '#b08c60';
        g.beginPath();
        g.arc((jx + Math.cos(a) * l) * PX, (jy + Math.sin(a) * l) * PX, 0.14 * PX, 0, 7);
        g.fill();
      } else if (r > 0.9) {
        g.fillStyle = 'rgba(30,26,20,.4)';
        g.beginPath();
        g.arc((jx + 0.1) * PX, (jy + 0.12) * PX, 0.4 * PX, 0, 7);
        g.fill();
        g.fillStyle = '#7c7a6a';
        g.beginPath();
        g.arc(jx * PX, jy * PX, 0.36 * PX, 0, 7);
        g.fill();
        g.fillStyle = snowy ? '#eef2f4' : 'rgba(90,120,60,.8)';
        g.beginPath();
        g.arc((jx - 0.1) * PX, (jy - 0.1) * PX, 0.2 * PX, 0, 7);
        g.fill();
      }
    }
  const T = taSammeln(R);
  T.sort((a, b) => a.y - b.y);
  /* Faux-3D (41-stehend.js): die Bäume stehen auf der Bühne, hier nur ihr Schatten am Boden */
  if (typeof stehAn === 'function' && stehAn()) {
    taSchattenStehend(g, T, PX);
    paintDeadGround(g, R, PX, true);
    return;
  }
  if (typeof STEH !== 'undefined' && STEH.on) STEH.flach = true;
  /* erst alle Schatten, dann die Kronen – so fällt kein Schatten auf eine Krone weiter oben */
  g.fillStyle = 'rgba(10,22,8,.32)';
  for (const t of T) {
    g.beginPath();
    g.ellipse((t.x + 0.45 * t.s) * PX, (t.y + 0.55 * t.s) * PX, t.s * PX, t.s * 0.85 * PX, 0.6, 0, 7);
    g.fill();
  }
  for (const t of T) taTree(g, t, PX, snowy);
  /* grünes Leuchten über dem Totholz, nach den Kronen */
  paintDeadGround(g, R, PX, true);
}
/* Bäume und Büsche des Waldes: { x, y, s, sp, c, r } (Fuß bzw. Kronenmitte in Schritten). alle: auch außerhalb des
   gerade neu gemalten Ausschnitts (für die stehenden Bäume der Bühne) */
function taSammeln(R, alle) {
  const J = (a, b, s = 0) => hsh(((a + s * 13.7) * 9) | 0, ((b - s * 7.3) * 11) | 0),
    isF = (x, y) => x >= 0 && y >= 0 && x < GW && y < GH && R.ter[ci(x, y)] === TC.forest && R.dep[ci(x, y)] <= 0.15,
    L = TREES[R.bio] || TREES.gras,
    T = [],
    out = (x, y) => !alle && paintOut(x, y),
    rowOut = y => !alle && paintRowOut(y, 2.5);
  /* Dichte des Waldes um einen Punkt (0 = Rand, 1 = tief drinnen) */
  const depth = (x, y) => {
    let n = 0;
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4;
      if (isF(x + Math.cos(a) * 2.6, y + Math.sin(a) * 2.6)) n++;
    }
    return n / 8;
  };
  /* Stehende Bäume (Faux-3D) sind STEH.gross-mal so groß: Raster und Versatz wachsen halb so stark mit (Wald bleibt dicht)
     bleibt, und Randbäume werden so weit verkleinert, dass ihre Krone nicht über den Waldrand hinausragt */
  const G = typeof stehAn === 'function' && stehAn() ? STEH.gross : 1,
    D = 2.8 * (1 + (G - 1) * 0.5),
    /* Platz zum Waldrand: kleinster Abstand (in Schritten, bis max) zu einer Nicht-Wald-Stelle links, rechts, unten */
    platz = (x, y, max) => {
      for (let d = 0.5; d <= max; d += 0.5) if (!isF(x - d, y) || !isF(x + d, y) || !isF(x, y + d * 0.5)) return d;
      return max;
    };
  /* Bäume sammeln: Raster mit Versatz; Büsche knapp außerhalb des Waldrands */
  for (let y = 1.4; y < GH; y += D) if (!rowOut(y))
    for (let x = 1.4; x < GW; x += D) {
      const jx = x + (J(x, y, 4) - 0.5) * 2.2 * G,
        jy = y + (J(y, x, 4) - 0.5) * 2.2 * G;
      if (out(jx, jy)) continue;
      if (isF(jx, jy)) {
        const dp = depth(jx, jy),
          sp = R.dead && R.dead[ci(jx, jy)] ? TA_DEAD : taPick(L, J(x, y, 5));
        let s = (1.3 + dp * 0.8 + J(y, x, 6) * 0.7) * (sp.k === 'birke' ? 0.7 : 1);
        if (G !== 1) {
          /* Krone (Halbmesser ≈ s · G) höchstens 30 % über den Rand; zu kleine Randbäume werden Büsche */
          const p = platz(jx, jy, s * G);
          if (p < s * G * 0.7) s = (p / 0.7) / G;
          if (s < 0.9) {
            T.push({ x: jx, y: jy, s: 0.8 + J(x, y, 10) * 0.3, sp: { k: 'busch' }, c: L[0].c[0], r: J(y, x, 8) });
            continue;
          }
        }
        T.push({ x: jx, y: jy, s, sp, c: sp.c[(J(x, y, 7) * sp.c.length) | 0], r: J(x, y, 8) });
      } else if (
        R.ter[ci(jx, jy)] === TC.plain &&
        R.dep[ci(jx, jy)] <= 0.1 &&
        J(x, y, 9) < 0.55 &&
        (isF(jx + 2, jy) || isF(jx - 2, jy) || isF(jx, jy + 2) || isF(jx, jy - 2))
      )
        T.push({ x: jx, y: jy, s: 0.7 + J(x, y, 10) * 0.4, sp: { k: 'busch' }, c: L[0].c[0], r: J(y, x, 8) });
    }
  return T;
}
/* Schatten stehender Bäume: die Krone steht hoch, ihr Schatten fällt nach unten rechts neben den Fuß */
function taSchattenStehend(g, T, PX) {
  g.fillStyle = 'rgba(10,22,8,.3)';
  const G = STEH.gross;
  for (const t of T) {
    const s = t.s * G * (t.sp.k === 'busch' ? 0.8 : 1);
    g.beginPath();
    g.ellipse((t.x + 0.75 * s) * PX, (t.y + 0.2 * s) * PX, s * 0.95 * PX, s * 0.62 * PX, 0.35, 0, 7);
    g.fill();
  }
  g.fillStyle = 'rgba(10,22,8,.22)';
  for (const t of T) {
    g.beginPath();
    g.ellipse(t.x * PX, (t.y + 0.05) * PX, t.s * G * 0.32 * PX, t.s * G * 0.16 * PX, 0, 0, 7);
    g.fill();
  }
}

function taTree(g, t, PX, snowy) {
  const { x, y, s, c, r } = t,
    X = x * PX,
    Y = y * PX,
    S = s * PX,
    ball = (dx, dy, rr, col) => {
      g.fillStyle = col;
      g.beginPath();
      g.arc(X + dx * S, Y + dy * S, rr * S, 0, 7);
      g.fill();
    };
  switch (t.sp.k) {
    case 'busch': {
      const cc = snowy ? '#5a7064' : c;
      ball(0, 0, 0.9, taMix(cc, 0.75));
      ball(-0.25, -0.2, 0.6, cc);
      ball(0.3, -0.05, 0.5, cc);
      ball(-0.35, -0.35, 0.25, snowy ? '#f2f6f8' : taMix(cc, 1.25));
      break;
    }
    case 'laub':
    case 'birke': {
      /* Krone aus Ballen: dunkler Grund, Ballen in Grundfarbe, helle Kuppen oben links */
      const n = t.sp.k === 'birke' ? 5 : 7;
      ball(0, 0, 0.95, taMix(c, 0.68));
      for (let k = 0; k < n; k++) {
        const a = (k / n) * 6.283 + r * 6,
          d = 0.42 + ((k * 37) % 7) * 0.02;
        ball(Math.cos(a) * d - 0.05, Math.sin(a) * d - 0.05, 0.48, c);
      }
      ball(-0.08, -0.08, 0.55, c);
      for (let k = 0; k < 4; k++) {
        const a = 3.6 + k * 0.5 + r;
        ball(Math.cos(a) * 0.42, Math.sin(a) * 0.42, 0.22, taMix(c, 1.12));
      }
      ball(-0.22, -0.28, 0.14, taMix(c, 1.25));
      /* Blattwerk: ein paar dunkle Tupfen */
      for (let k = 0; k < 3; k++) ball(Math.cos(k * 2.1 + r * 7) * 0.45, Math.sin(k * 2.1 + r * 7) * 0.45, 0.1, taMix(c, 0.75));
      if (snowy) ball(-0.25, -0.25, 0.35, 'rgba(244,248,250,.85)');
      break;
    }
    case 'nadel': {
      /* Nadelbaum von oben: zwei versetzte Sterne, Spitze hell */
      const star = (rr, n, rot, col) => {
        g.fillStyle = col;
        g.beginPath();
        for (let k = 0; k < n * 2; k++) {
          const a = (k / (n * 2)) * 6.283 + rot,
            q = (k % 2 ? 0.55 : 1) * rr * S;
          g[k ? 'lineTo' : 'moveTo'](X + Math.cos(a) * q, Y + Math.sin(a) * q);
        }
        g.fill();
      };
      star(0.95, 10, r * 3, taMix(c, 0.72));
      star(0.75, 9, r * 3 + 0.3, c);
      star(0.42, 8, r * 3 + 0.6, taMix(c, 1.1));
      ball(-0.03, -0.03, 0.08, taMix(c, 1.3));
      if (t.sp.snow) {
        /* Schnee liegt auf der Lichtseite der Äste */
        g.save();
        g.beginPath();
        g.arc(X - 0.35 * S, Y - 0.35 * S, 0.75 * S, 0, 7);
        g.clip();
        star(0.7, 9, r * 3 + 0.3, 'rgba(240,246,250,.6)');
        g.restore();
      }
      break;
    }
    case 'akazie': {
      /* flache Schirmkrone, ausgefranst */
      g.fillStyle = taMix(c, 0.72);
      g.beginPath();
      g.ellipse(X, Y, 1.05 * S, 0.8 * S, r * 3, 0, 7);
      g.fill();
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * 6.283 + r * 4;
        ball(Math.cos(a) * 0.55, Math.sin(a) * 0.42, 0.42, c);
      }
      ball(-0.2, -0.2, 0.3, taMix(c, 1.25));
      break;
    }
    case 'palme': {
      /* Wedel strahlenförmig, Mitte dunkel */
      g.lineCap = 'round';
      for (let k = 0; k < 7; k++) {
        const a = (k / 7) * 6.283 + r * 5,
          ex = X + Math.cos(a) * 1.05 * S,
          ey = Y + Math.sin(a) * 1.05 * S;
        g.strokeStyle = taMix(c, k % 2 ? 0.8 : 1.1);
        g.lineWidth = 0.32 * S;
        g.beginPath();
        g.moveTo(X, Y);
        g.quadraticCurveTo(X + Math.cos(a + 0.3) * 0.6 * S, Y + Math.sin(a + 0.3) * 0.6 * S, ex, ey);
        g.stroke();
      }
      ball(0, 0, 0.2, '#6a5030');
      break;
    }
    case 'tot': {
      /* kahler Baum: Äste strahlenförmig */
      g.lineCap = 'round';
      g.strokeStyle = c;
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * 6.283 + r * 5,
          l = 0.6 + ((k * 13) % 5) * 0.08;
        g.lineWidth = 0.14 * S;
        g.beginPath();
        g.moveTo(X, Y);
        g.lineTo(X + Math.cos(a) * l * S, Y + Math.sin(a) * l * S);
        g.lineTo(X + Math.cos(a + 0.4) * (l + 0.25) * S, Y + Math.sin(a + 0.4) * (l + 0.25) * S);
        g.stroke();
      }
      ball(0, 0, 0.18, taMix(c, 1.3));
      if (snowy) ball(-0.1, -0.1, 0.12, '#f4f8fa');
      break;
    }
  }
}

/* Hügel: Grasbüschel an den Hängen (dunkler im Schatten), Felsnasen und Geröll auf den Kuppen, vereinzelte Büsche.
   H = Bildhöhe (wie in paint), Hang = Gefälle. Ersetzt die alten Schraffen. */
function paintHillArt(g, R, PX) {
  const J = (a, b, s = 0) => hsh(((a + s * 5.3) * 13) | 0, ((b + s * 3.1) * 7) | 0),
    H = (x, y) => {
      x = Math.max(0, Math.min(GW - 1.001, x - 0.5));
      y = Math.max(0, Math.min(GH - 1.001, y - 0.5));
      const xi = x | 0,
        yi = y | 0,
        fx = x - xi,
        fy = y - yi,
        k = yi * GW + xi,
        A = R.hgt;
      const h0 = (A[k] * (1 - fx) + A[k + 1] * fx) * (1 - fy) + (A[k + GW] * (1 - fx) + A[k + GW + 1] * fx) * fy;
      return h0 + (fbm(x * 0.55 + 5, y * 0.55 + 2) - 0.5) * 0.14 * Math.min(1, h0 * 2.2);
    },
    open = (x, y) => {
      const i = ci(x, y);
      return R.ter[i] === TC.plain && R.dep[i] <= 0.1;
    },
    bio = R.bio || 'gras',
    snowy = bio === 'winter',
    sand = bio === 'wueste',
    rock = snowy ? ['#8a9098', '#aab0b6', '#f2f5f7'] : sand ? ['#9a6a44', '#b88458', '#d6a878'] : bio === 'asche' ? ['#4a4440', '#5e5650', '#7a7068'] : ['#878070', '#a49c8a', '#c4bcaa'],
    TU = (BIO[bio] || BIO.gras).tu;
  g.lineCap = 'round';
  /* Halme und Striche hangabwärts */
  for (let y = 0.35; y < GH; y += 0.7) if (!paintRowOut(y))
    for (let x = 0.35; x < GW; x += 0.7) {
      if (paintOut(x, y)) continue;
      const jx = x + (J(x, y) - 0.5) * 0.6,
        jy = y + (J(y, x) - 0.5) * 0.6,
        hh = H(jx, jy);
      if (hh < 0.18 || !open(jx, jy)) continue;
      const gx = H(jx + 0.5, jy) - H(jx - 0.5, jy),
        gy = H(jx, jy + 0.5) - H(jx, jy - 0.5),
        sl = Math.hypot(gx, gy),
        r = J(x, y, 1),
        lit = gx + gy < 0;
      if (sl > 0.02 && r < Math.min(0.55, sl * 9)) {
        /* Hangstrich: kurz, hangabwärts, im Schatten dunkel, im Licht hell */
        const l = 0.5 + r * 0.6;
        g.strokeStyle = lit ? 'rgba(255,250,220,.22)' : snowy ? 'rgba(90,110,130,.28)' : 'rgba(50,40,20,.3)';
        g.lineWidth = 0.13 * PX;
        g.beginPath();
        g.moveTo(jx * PX, jy * PX);
        g.lineTo((jx - (gx / sl) * l) * PX, (jy - (gy / sl) * l) * PX);
        g.stroke();
      } else if (r > 0.9 && !snowy) {
        /* Grasbüschel */
        g.strokeStyle = TU[r > 0.95 ? 1 : 0];
        g.lineWidth = 0.13 * PX;
        g.beginPath();
        for (const a of [-0.5, 0, 0.5]) {
          g.moveTo(jx * PX, jy * PX);
          g.lineTo((jx + a * 0.4) * PX, (jy - 0.5) * PX);
        }
        g.stroke();
      }
    }
  /* Felsnasen: auf hohen, steilen Stellen Gruppen kantiger Steine */
  for (let y = 1.5; y < GH; y += 4.2) if (!paintRowOut(y, 2.5))
    for (let x = 1.5; x < GW; x += 4.2) {
      const jx = x + (J(x, y, 2) - 0.5) * 2,
        jy = y + (J(y, x, 2) - 0.5) * 2;
      if (paintOut(jx, jy)) continue;
      const hh = H(jx, jy),
        st = Math.hypot(H(jx + 0.6, jy) - H(jx - 0.6, jy), H(jx, jy + 0.6) - H(jx, jy - 0.6));
      if (hh < 0.4 || !open(jx, jy) || J(x, y, 3) > Math.min(0.6, st * 4 + (hh > 0.85 ? 0.15 : 0))) continue;
      const n = 1 + ((J(x, y, 4) * 3) | 0);
      for (let k = 0; k < n; k++) {
        const sx = jx + (J(x + k, y, 5) - 0.5) * 2.4,
          sy = jy + (J(x, y + k, 5) - 0.5) * 1.8,
          sr = (k ? 0.5 : 0.9) + J(x + k, y + k, 6) * 0.7;
        taRock(g, sx, sy, sr, J(k, x + y, 7), PX, rock);
      }
    }
  /* Geröll und Büsche verstreut am Hang */
  for (let y = 0.7; y < GH; y += 1.4) if (!paintRowOut(y))
    for (let x = 0.7; x < GW; x += 1.4) {
      if (paintOut(x, y)) continue;
      const jx = x + (J(x, y, 8) - 0.5) * 1.2,
        jy = y + (J(y, x, 8) - 0.5) * 1.2,
        hh = H(jx, jy);
      if (hh < 0.3 || !open(jx, jy)) continue;
      const r = J(x, y, 9);
      if (r < 0.03) taRock(g, jx, jy, 0.2 + r * 5, r * 9, PX, rock);
      else if (r > 0.975 && !sand && bio !== 'asche') {
        const c = (TREES[bio] || TREES.gras)[0].c[0];
        taTree(g, { x: jx, y: jy, s: 1.2 + (r - 0.975) * 16, c, r, sp: { k: 'busch' } }, PX, snowy);
      }
    }
}
/* kantiger Stein: Schatten, Grundfläche, helle Oberseite (oben links) */
function taRock(g, x, y, r, q, PX, C) {
  const pts = [...Array(6)].map((_, k) => {
      const a = (k / 6) * 6.283 + q;
      return [Math.cos(a) * r * (0.75 + ((k * 7 + q * 10) % 3) * 0.12), Math.sin(a) * r * 0.8];
    }),
    poly = (dx, dy, f, col) => {
      g.fillStyle = col;
      g.beginPath();
      pts.forEach(([a, b], k) => g[k ? 'lineTo' : 'moveTo']((x + dx + a * f) * PX, (y + dy + b * f) * PX));
      g.fill();
    };
  poly(r * 0.35, r * 0.4, 1, 'rgba(30,24,16,.4)');
  poly(0, 0, 1, C[0]);
  poly(-r * 0.15, -r * 0.18, 0.7, C[1]);
  poly(-r * 0.25, -r * 0.3, 0.35, C[2]);
  if (r > 0.6) {
    g.strokeStyle = 'rgba(30,24,16,.35)';
    g.lineWidth = 0.07 * PX;
    g.beginPath();
    g.moveTo((x - r * 0.1) * PX, (y - r * 0.5) * PX);
    g.lineTo((x + r * 0.15) * PX, (y + r * 0.05) * PX);
    g.lineTo((x + r * 0.05) * PX, (y + r * 0.5) * PX);
    g.stroke();
  }
}
