/* Autobattler · Weltkarte (Florens, 3.12., 08:38: „Die Karte sollte ein Ausschnitt der Weltkarte sein. Dann aber viel viel
   detailreicher!“). Doc: claude/feldzugkarte.md
   Ein festes Land im Hochformat (Weltmaß 0…70 × 0…100) mit den acht Landschaften aus 20-biome.js, gemalt als Pixelbild
   (WELT.px Bildpunkte je Weltmaß). Die Feldzugskarte (42-feldzugkarte.js) zeigt davon einen Ausschnitt.
   - Gebiete: nächster Kern (WELT.seed) mit glattem Rauschen (fzNoise) – krumme, natürliche Grenzen; fzBioM liefert dazu
     den Abstand zur Grenze (weiche Übergänge, Strand, Flachwasser, Brandung).
   - Gewässer: Flüsse (WELT.fluss, mäandernd), Seen (WELT.see).
   - Orte: Dörfer und Burgen je Landschaft mit Namen (fzOrte), Straßen zwischen den nächsten Nachbarn (fzWege).
   - Bewuchs und Gelände je Landschaft (fzPaintDeco): Laub- und Nadelwald, Herbstwald, Blütenbäume, Gebirge mit
     Schneekappen, Hügel, Sumpf mit Schilf, Gras, Blumen, Dünen, Oasen, Vulkane, Lavaadern, tote Bäume, Schnee.
   - fzWorldImg(): das Bild wird einmal im Leerlauf gemalt (Canvas) und als Objekt-URL gehalten; ohne Canvas (Tests,
     alte Browser) zeigt die Feldzugskarte das grobe Raster aus fzLand.
   Neue Landschaft: Kern in WELT.seed, Farben in WELT.col, Namen in WELT.namen, Bewuchs in fzPaintDeco. */

const WELT = {
  w: 70,
  h: 100,
  px: 8 /* Bildpunkte je Weltmaß */,
  cell: 1.75 /* Raster der Ersatzkarte ohne Canvas */,
  seed: {
    winter: [[24, 7], [48, 9]],
    herbst: [[17, 27]],
    heide: [[51, 27]],
    '': [[34, 45]],
    bluete: [[15, 63]],
    steppe: [[44, 62]],
    wueste: [[44, 77]],
    asche: [[54, 93]],
    '~': [[-6, 86], [-4, 100], [20, 104], [76, 4], [74, 40], [-6, 40]]
  },
  col: {
    winter: '#dfe7ea',
    herbst: '#a98a4c',
    heide: '#66764f',
    '': '#78a052',
    bluete: '#a7bd66',
    steppe: '#c7b16a',
    wueste: '#e0c58a',
    asche: '#594844',
    '~': '#2f5163'
  },
  /* Flüsse: Quelle → Mündung (Weltmaß) */
  fluss: [
    [[30, 14], [27, 22], [23, 31], [17, 37], [9, 41], [1, 42]],
    [[44, 15], [47, 25], [44, 35], [41, 45], [38, 53], [31, 63], [21, 71], [9, 80], [1, 85]],
    [[57, 18], [60, 28], [65, 34], [71, 37]],
    [[50, 50], [52, 58], [49, 66], [44, 72]]
  ],
  /* Seen: Mitte, Halbachsen */
  see: [
    [55, 33, 3.2, 2],
    [30, 49, 2.4, 1.6],
    [10, 55, 2, 1.4],
    [46, 73, 1.4, 1]
  ],
  /* Silben für Ortsnamen je Landschaft */
  namen: {
    winter: ['Frost', 'Eis', 'Schnee', 'Weiß', 'Reif', 'Wolfs', 'Kalt', 'Firn'],
    herbst: ['Laub', 'Ahorn', 'Eichen', 'Rot', 'Kupfer', 'Ernte', 'Nebel', 'Buchen'],
    heide: ['Moor', 'Torf', 'Heid', 'Krähen', 'Sumpf', 'Grau', 'Binsen', 'Unken'],
    '': ['Grün', 'Linden', 'Mühl', 'Hasel', 'Bach', 'Wiesen', 'Kirch', 'Erlen'],
    bluete: ['Rosen', 'Blüten', 'Honig', 'Apfel', 'Lilien', 'Kirsch', 'Sommer', 'Mohn'],
    steppe: ['Gras', 'Wind', 'Pferde', 'Weit', 'Gold', 'Hirsen', 'Falken', 'Staub'],
    wueste: ['Sand', 'Glut', 'Dünen', 'Sonnen', 'Salz', 'Durst', 'Ocker', 'Skorpion'],
    asche: ['Asch', 'Ruß', 'Brand', 'Schlacken', 'Schwarz', 'Feuer', 'Rauch', 'Bims']
  },
  /* Namen der Länder auf der Karte (Florens, 09:07: „Die Länder brauchen bessere Namen“) – die Landschaft bleibt in
     Schildern und Regeln bioName */
  reich: {
    winter: 'Die Frostmark',
    herbst: 'Grafschaft Kupferlaub',
    heide: 'Das Graufenn',
    '': 'Lindmark',
    bluete: 'Rosenau',
    steppe: 'Die Goldene Weite',
    wueste: 'Ödnis von Kharun',
    asche: 'Die Brandlande'
  },
  endung: ['heim', 'dorf', 'au', 'feld', 'bach', 'hausen', 'furt', 'brück', 'rode', 'hof', 'tal', 'stedt'],
  burg: ['burg', 'stein', 'wacht', 'fels', 'turm']
};
/* feste Zufallszahl aus Zahlen (immer gleich) */
const fzHash = (...a) => {
  let h = 2166136261;
  for (const v of a) {
    h ^= Math.round(v * 1000) | 0;
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 100000) / 100000;
};
/* glattes Rauschen 0…1 (Wertrauschen, drei Lagen) */
const fzN1 = (x, y) => {
  const xi = Math.floor(x),
    yi = Math.floor(y),
    u = x - xi,
    v = y - yi,
    s = t => t * t * (3 - 2 * t),
    a = fzHash(xi, yi),
    b = fzHash(xi + 1, yi),
    c = fzHash(xi, yi + 1),
    d = fzHash(xi + 1, yi + 1),
    U = s(u),
    V = s(v);
  return a + (b - a) * U + (c - a) * V + (a - b - c + d) * U * V;
};
const fzNoise = (x, y) => fzN1(x, y) * 0.55 + fzN1(x * 2.13 + 7.1, y * 2.13 + 3.7) * 0.3 + fzN1(x * 4.7 + 1.3, y * 4.7 + 9.2) * 0.15;
/* Gebiet an einer Stelle und Abstand zur nächsten Grenze (m) samt Nachbar (k2) */
const FZKEYS = Object.keys(WELT.seed);
function fzBioM(x, y) {
  let k1 = '~',
    k2 = '~',
    d1 = 1e9,
    d2 = 1e9;
  for (let ki = 0; ki < FZKEYS.length; ki++) {
    const k = FZKEYS[ki];
    let dk = 1e9;
    for (const [sx, sy] of WELT.seed[k]) dk = Math.min(dk, Math.hypot(x - sx, y - sy));
    /* je Gebiet eigenes Rauschen – sonst heben sich die Verschiebungen auf und die Grenzen bleiben gerade */
    dk += (fzNoise(x / 4.2 + ki * 13.7, y / 4.2 + ki * 7.3) - 0.5) * 7 + (fzN1(x / 1.4 + ki * 5.1, y / 1.4 + ki * 2.9) - 0.5) * 1.4 + (k === '~' ? 2 : 0);
    if (dk < d1) (d2 = d1), (k2 = k1), (d1 = dk), (k1 = k);
    else if (dk < d2) (d2 = dk), (k2 = k);
  }
  return { k: k1, k2, m: d2 - d1 };
}
const fzBio = (x, y) => fzBioM(x, y).k;

/* ── Orte und Wege ── */
let FZORTE = null;
function fzOrte() {
  if (FZORTE) return FZORTE;
  const O = [];
  for (const k in WELT.namen) {
    const [sx, sy] = WELT.seed[k][0],
      N = WELT.namen[k];
    let burg = false;
    for (let j = 0; j < 40 && O.filter(o => o.k === k).length < 7; j++) {
      const x = sx + (fzHash(k.length, j, 11) - 0.5) * 30,
        y = sy + (fzHash(k.length, j, 12) - 0.5) * 20;
      if (x < 3 || x > WELT.w - 3 || y < 3 || y > WELT.h - 3) continue;
      const B = fzBioM(x, y);
      if (B.k !== k || B.m < 1.2 || O.some(o => Math.hypot(o.x - x, o.y - y) < 5.5) || fzWasser(x, y, 1.2)) continue;
      const t = !burg && fzHash(k.length, j, 13) < 0.45 ? 'burg' : 'dorf',
        pre = N[Math.floor(fzHash(k.length, j, 14) * N.length)],
        E = t === 'burg' ? WELT.burg : WELT.endung,
        suf = E[Math.floor(fzHash(k.length, j, 15) * E.length)];
      if (t === 'burg') burg = true;
      const n = pre + suf;
      if (O.some(o => o.n === n)) continue;
      O.push({ x, y, k, t, n });
    }
  }
  return (FZORTE = O);
}
/* Straßen: jeder Ort zu seinen zwei nächsten Nachbarn (nicht übers Meer) */
let FZWEGE = null;
function fzWege() {
  if (FZWEGE) return FZWEGE;
  const O = fzOrte(),
    W = [],
    seen = new Set();
  O.forEach((a, i) => {
    O.map((b, j) => ({ j, d: Math.hypot(a.x - b.x, a.y - b.y) }))
      .filter(z => z.j !== i && z.d < 16)
      .sort((p, q) => p.d - q.d)
      .slice(0, 2)
      .forEach(z => {
        const key = [i, z.j].sort().join('-');
        if (seen.has(key)) return;
        const b = O[z.j];
        let sea = false;
        for (let t = 0.1; t < 1; t += 0.1) if (fzBio(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t) === '~') sea = true;
        if (sea) return;
        seen.add(key);
        W.push([a, b]);
      });
  });
  return (FZWEGE = W);
}
/* Mäander eines Flusses: Punkte mit seitlichem Versatz aus dem Rauschen */
function fzFlussPts(F, fi) {
  const P = [];
  for (let s = 0; s + 1 < F.length; s++) {
    const [x0, y0] = F[s],
      [x1, y1] = F[s + 1],
      L = Math.hypot(x1 - x0, y1 - y0),
      nx = -(y1 - y0) / L,
      ny = (x1 - x0) / L;
    for (let t = 0; t < 1; t += 0.5 / L) {
      const o = (fzNoise(fi * 9 + (s + t) * 1.7, fi * 3) - 0.5) * 3.2 * Math.sin(Math.PI * t);
      P.push([x0 + (x1 - x0) * t + nx * o, y0 + (y1 - y0) * t + ny * o]);
    }
  }
  P.push(F[F.length - 1]);
  return P;
}
/* liegt (x, y) im Wasser oder nah an einem Fluss/See? */
let FZFL = null;
function fzWasser(x, y, r = 0) {
  if (fzBio(x, y) === '~') return true;
  for (const [cx, cy, a, b] of WELT.see) if (((x - cx) / (a + r)) ** 2 + ((y - cy) / (b + r)) ** 2 < 1) return true;
  if (!r) return false;
  FZFL = FZFL || WELT.fluss.map(fzFlussPts);
  return FZFL.some(P => P.some(([px, py]) => Math.abs(px - x) < r && Math.abs(py - y) < r));
}

/* ── Malen ── */
const fzRGB = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const fzMix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
/* Grundfarbe eines Bildpunkts */
function fzGround(x, y, B) {
  const C = WELT.col;
  let c = fzRGB(C[B.k]);
  const n = fzNoise(x * 0.9, y * 0.9),
    fine = fzHash(Math.floor(x * 4), Math.floor(y * 4));
  if (B.k === '~') {
    /* Tiefe: Flachwasser an der Küste, Brandung */
    if (B.m < 0.35) c = [214, 222, 205];
    else if (B.m < 1.3) c = fzMix([88, 140, 150], c, (B.m - 0.35) / 0.95);
    else c = fzMix(c, [24, 58, 76], Math.min(1, (B.m - 1.3) / 6));
    const wave = Math.sin(x * 2.2 + Math.sin(y * 0.9) * 2) > 0.93 && B.m > 0.8 ? 18 : 0;
    return c.map(v => v + (n - 0.5) * 14 + wave);
  }
  /* Küste: Strand, Eis, dunkler Fels */
  if (B.k2 === '~' && B.m < 0.55) {
    const sh = B.k === 'winter' ? [238, 242, 244] : B.k === 'asche' ? [62, 54, 52] : [222, 204, 150];
    return sh.map(v => v + (fine - 0.5) * 12);
  }
  /* weiche Grenzen zwischen Landschaften */
  if (B.k2 !== '~' && B.m < 1.4) c = fzMix(c, fzRGB(C[B.k2]), 0.5 * (1 - B.m / 1.4));
  /* Licht und Schatten, Körnung */
  const sh = (n - 0.5) * 0.32 + (fine - 0.5) * 0.08;
  c = c.map(v => v * (1 + sh));
  /* Felder und Wiesenflecken im Grünland, Ackerstreifen im Blütenland */
  if ((B.k === '' || B.k === 'bluete') && fzNoise(x / 2 + 40, y / 2) > 0.62) {
    const stripe = Math.floor((x + y * 0.4) * 2.2) % 2;
    c = fzMix(c, stripe ? [196, 170, 92] : [150, 160, 74], 0.45);
  }
  if (B.k === 'asche' && fzNoise(x * 1.5 + 9, y * 1.5) > 0.66) c = fzMix(c, [40, 30, 28], 0.6);
  if (B.k === 'wueste' && Math.sin((x * 1.3 + y * 0.5) * 3 + fzNoise(x, y) * 6) > 0.85) c = c.map(v => v * 0.9);
  return c;
}
/* Pinsel: kleine Sprites im Weltmaß (u = Bildpunkte je Weltmaß) */
const FZDRAW = {
  baum(g, x, y, u, c) {
    g.fillStyle = '#3a2a18';
    g.fillRect(x - u * 0.07, y, u * 0.14, u * 0.35);
    g.fillStyle = c[0];
    g.beginPath();
    g.arc(x, y - u * 0.1, u * 0.36, 0, 7);
    g.fill();
    g.fillStyle = c[1];
    g.beginPath();
    g.arc(x - u * 0.1, y - u * 0.2, u * 0.17, 0, 7);
    g.fill();
  },
  tanne(g, x, y, u, c, snow) {
    g.fillStyle = '#2b2116';
    g.fillRect(x - u * 0.06, y + u * 0.1, u * 0.12, u * 0.25);
    g.fillStyle = c[0];
    g.beginPath();
    g.moveTo(x, y - u * 0.55);
    g.lineTo(x + u * 0.3, y + u * 0.15);
    g.lineTo(x - u * 0.3, y + u * 0.15);
    g.fill();
    if (snow) {
      g.fillStyle = '#f4f8fa';
      g.beginPath();
      g.moveTo(x, y - u * 0.55);
      g.lineTo(x + u * 0.13, y - u * 0.25);
      g.lineTo(x - u * 0.13, y - u * 0.25);
      g.fill();
    }
  },
  berg(g, x, y, u, s, snow, col) {
    const h = u * (1.1 + s * 0.9),
      w = u * (0.9 + s * 0.7);
    g.fillStyle = col ? col[0] : '#8d969a';
    g.beginPath();
    g.moveTo(x - w, y);
    g.lineTo(x, y - h);
    g.lineTo(x + w, y);
    g.fill();
    g.fillStyle = col ? col[1] : '#5c6468';
    g.beginPath();
    g.moveTo(x, y - h);
    g.lineTo(x + w, y);
    g.lineTo(x + w * 0.15, y);
    g.fill();
    if (snow) {
      g.fillStyle = '#f6f9fb';
      g.beginPath();
      g.moveTo(x, y - h);
      g.lineTo(x + w * 0.32, y - h * 0.62);
      g.lineTo(x + w * 0.08, y - h * 0.68);
      g.lineTo(x - w * 0.1, y - h * 0.58);
      g.lineTo(x - w * 0.34, y - h * 0.64);
      g.fill();
    }
  },
  huegel(g, x, y, u) {
    g.strokeStyle = '#00000038';
    g.lineWidth = u * 0.1;
    g.beginPath();
    g.arc(x, y + u * 0.3, u * 0.55, Math.PI * 1.15, Math.PI * 1.85);
    g.stroke();
  },
  schilf(g, x, y, u) {
    g.strokeStyle = '#26301c';
    g.lineWidth = u * 0.07;
    g.beginPath();
    for (const dx of [-0.2, 0, 0.2]) {
      g.moveTo(x + dx * u, y + u * 0.2);
      g.lineTo(x + dx * u * 1.4, y - u * 0.35);
    }
    g.stroke();
  },
  pfuetze(g, x, y, u) {
    g.fillStyle = '#3d5a52';
    g.beginPath();
    g.ellipse(x, y, u * 0.45, u * 0.22, 0, 0, 7);
    g.fill();
  },
  gras(g, x, y, u, c) {
    g.strokeStyle = c;
    g.lineWidth = u * 0.07;
    g.beginPath();
    g.moveTo(x - u * 0.15, y);
    g.lineTo(x - u * 0.22, y - u * 0.3);
    g.moveTo(x, y);
    g.lineTo(x, y - u * 0.38);
    g.moveTo(x + u * 0.15, y);
    g.lineTo(x + u * 0.22, y - u * 0.3);
    g.stroke();
  },
  blume(g, x, y, u, c) {
    g.fillStyle = c;
    g.fillRect(x, y, u * 0.16, u * 0.16);
  },
  duene(g, x, y, u) {
    g.strokeStyle = '#b39459';
    g.lineWidth = u * 0.09;
    g.beginPath();
    g.moveTo(x - u * 0.8, y);
    g.quadraticCurveTo(x - u * 0.2, y - u * 0.45, x + u * 0.3, y);
    g.stroke();
    g.strokeStyle = '#f1dca8';
    g.beginPath();
    g.moveTo(x - u * 0.6, y - u * 0.08);
    g.quadraticCurveTo(x - u * 0.2, y - u * 0.4, x + u * 0.05, y - u * 0.12);
    g.stroke();
  },
  palme(g, x, y, u) {
    g.strokeStyle = '#6b4a26';
    g.lineWidth = u * 0.1;
    g.beginPath();
    g.moveTo(x, y + u * 0.3);
    g.quadraticCurveTo(x + u * 0.1, y - u * 0.1, x, y - u * 0.45);
    g.stroke();
    g.strokeStyle = '#3f6b2a';
    g.lineWidth = u * 0.12;
    g.beginPath();
    for (const a of [-2.6, -2, -1.1, -0.5]) {
      g.moveTo(x, y - u * 0.45);
      g.lineTo(x + Math.cos(a) * u * 0.4, y - u * 0.45 + Math.sin(a) * u * 0.25 + u * 0.15);
    }
    g.stroke();
  },
  totbaum(g, x, y, u) {
    g.strokeStyle = '#1e1714';
    g.lineWidth = u * 0.08;
    g.beginPath();
    g.moveTo(x, y + u * 0.3);
    g.lineTo(x, y - u * 0.4);
    g.moveTo(x, y - u * 0.1);
    g.lineTo(x + u * 0.22, y - u * 0.35);
    g.moveTo(x, y - u * 0.2);
    g.lineTo(x - u * 0.2, y - u * 0.42);
    g.stroke();
  },
  vulkan(g, x, y, u, s) {
    FZDRAW.berg(g, x, y, u, s, false, ['#4a3a35', '#2a201d']);
    const h = u * (1.1 + s * 0.9);
    g.fillStyle = '#ff7a2a';
    g.fillRect(x - u * 0.2, y - h - u * 0.05, u * 0.4, u * 0.18);
    g.fillStyle = '#8a8582aa';
    g.beginPath();
    g.arc(x + u * 0.3, y - h - u * 0.5, u * 0.3, 0, 7);
    g.arc(x + u * 0.6, y - h - u * 0.95, u * 0.38, 0, 7);
    g.fill();
  },
  haus(g, x, y, u, roof) {
    g.fillStyle = '#d8c7a2';
    g.fillRect(x - u * 0.22, y - u * 0.15, u * 0.44, u * 0.3);
    g.fillStyle = roof;
    g.beginPath();
    g.moveTo(x - u * 0.3, y - u * 0.13);
    g.lineTo(x, y - u * 0.42);
    g.lineTo(x + u * 0.3, y - u * 0.13);
    g.fill();
  },
  burg(g, x, y, u) {
    g.fillStyle = '#8a8580';
    g.fillRect(x - u * 0.7, y - u * 0.5, u * 1.4, u * 0.7);
    g.fillStyle = '#6c6762';
    for (const dx of [-0.75, 0.45]) g.fillRect(x + dx * u, y - u * 0.95, u * 0.3, u * 1.15);
    g.fillRect(x - u * 0.18, y - u * 1.2, u * 0.36, u * 0.7);
    g.fillStyle = '#b8323a';
    g.fillRect(x - u * 0.02, y - u * 1.6, u * 0.05, u * 0.4);
    g.fillRect(x + u * 0.03, y - u * 1.6, u * 0.3, u * 0.17);
    g.fillStyle = '#2a2420';
    g.fillRect(x - u * 0.1, y - u * 0.05, u * 0.2, u * 0.25);
  }
};
/* Bewuchs und Gelände: auf einem Raster mit Versatz, von oben nach unten gemalt */
function fzPaintDeco(g, u) {
  const L = [];
  const step = 0.62;
  for (let y = 1; y < WELT.h - 1; y += step)
    for (let x = 1; x < WELT.w - 1; x += step) {
      const jx = x + (fzHash(x, y, 1) - 0.5) * step,
        jy = y + (fzHash(x, y, 2) - 0.5) * step,
        B = fzBioM(jx, jy);
      if (B.k === '~' || (B.k2 === '~' && B.m < 0.8) || fzWasser(jx, jy, 0.5)) continue;
      const r = fzHash(x, y, 3),
        f = fzNoise(jx / 3.2 + 50, jy / 3.2), /* Wald */
        mtn = fzNoise(jx / 2.6 + 20, jy / 2.6 + 5); /* Gebirge */
      const k = B.k;
      if (k === 'winter') {
        if (mtn > 0.5 && r < 0.45) L.push([jy, 'berg', jx, (mtn - 0.5) * 1.6, true]);
        else if (jy > 12 && f > 0.55 && r < 0.6) L.push([jy, 'tanne', jx, ['#2f4a3a'], true]);
        else if (r < 0.08) L.push([jy, 'blume', jx, '#ffffff']);
      } else if (k === 'herbst') {
        if (f > 0.5 && r < 0.75) L.push([jy, 'baum', jx, [['#b5582a', '#d9853b'], ['#8f3d22', '#c0612e'], ['#c99a34', '#e3c056'], ['#6b4a26', '#8f6a3a']][Math.floor(r * 40) % 4]]);
        else if (mtn > 0.66 && r < 0.3) L.push([jy, 'huegel', jx]);
        else if (r < 0.06) L.push([jy, 'gras', jx, '#7a5a2a']);
      } else if (k === 'heide') {
        if (f > 0.55 && r < 0.6) L.push([jy, 'tanne', jx, ['#24382a']]);
        else if (mtn < 0.38 && r < 0.4) L.push([jy, r < 0.18 ? 'pfuetze' : 'schilf', jx]);
        else if (r < 0.12) L.push([jy, 'blume', jx, '#9b6fa0']);
      } else if (k === '') {
        if (f > 0.56 && r < 0.8) L.push([jy, 'baum', jx, r < 0.4 ? ['#2f5a24', '#4d7c33'] : ['#3a6a2a', '#5c8d3b']]);
        else if (mtn > 0.68 && r < 0.35) L.push([jy, 'huegel', jx]);
        else if (r < 0.05) L.push([jy, 'blume', jx, '#f2e08a']);
      } else if (k === 'bluete') {
        if (f > 0.6 && r < 0.55) L.push([jy, 'baum', jx, r < 0.3 ? ['#e3a6bf', '#f6d2df'] : ['#f1f0e4', '#ffffff']]);
        else if (r < 0.35) L.push([jy, 'blume', jx, ['#e7a0b8', '#f2e08a', '#ffffff', '#c46a8a'][Math.floor(r * 100) % 4]]);
      } else if (k === 'steppe') {
        if (r < 0.28) L.push([jy, 'gras', jx, '#8a7a3a']);
        else if (mtn > 0.65 && r < 0.4) L.push([jy, 'huegel', jx]);
        else if (f > 0.7 && r < 0.45) L.push([jy, 'baum', jx, ['#6a7a3a', '#8a9a4a']]);
      } else if (k === 'wueste') {
        if (mtn > 0.6 && r < 0.12) L.push([jy, 'berg', jx, 0.1, false, ['#c49a5a', '#9a7442']]);
        else if (r < 0.3) L.push([jy, 'duene', jx]);
        else if (fzWasser(jx, jy, 2.4) && r < 0.6) L.push([jy, 'palme', jx]);
      } else if (k === 'asche') {
        if (mtn > 0.6 && r < 0.18) L.push([jy, 'vulkan', jx, (mtn - 0.6) * 2]);
        else if (r < 0.12) L.push([jy, 'totbaum', jx]);
      }
    }
  L.sort((a, b) => a[0] - b[0]);
  for (const [y, t, x, ...rest] of L) FZDRAW[t](g, x * u, y * u, u, ...rest);
}
/* Lavaadern im Aschenland */
function fzPaintLava(g, u) {
  for (let j = 0; j < 14; j++) {
    let x = 42 + fzHash(j, 71) * 26,
      y = 84 + fzHash(j, 72) * 14;
    if (fzBio(x, y) !== 'asche') continue;
    g.strokeStyle = '#ff7a2acc';
    g.lineWidth = u * 0.14;
    g.beginPath();
    g.moveTo(x * u, y * u);
    for (let s = 0; s < 9; s++) {
      x += (fzHash(j, s, 73) - 0.5) * 1.6;
      y += (fzHash(j, s, 74) - 0.3) * 1.2;
      g.lineTo(x * u, y * u);
    }
    g.stroke();
  }
}
function fzPaintWater(g, u) {
  /* Seen */
  for (const [cx, cy, a, b] of WELT.see) {
    g.fillStyle = '#d6dccb';
    g.beginPath();
    g.ellipse(cx * u, cy * u, (a + 0.25) * u, (b + 0.25) * u, 0, 0, 7);
    g.fill();
    g.fillStyle = '#3f6a7a';
    g.beginPath();
    g.ellipse(cx * u, cy * u, a * u, b * u, 0, 0, 7);
    g.fill();
    g.fillStyle = '#5c8a96';
    g.beginPath();
    g.ellipse((cx - a * 0.2) * u, (cy - b * 0.25) * u, a * 0.5 * u, b * 0.35 * u, 0, 0, 7);
    g.fill();
  }
  /* Flüsse: Ufer, Wasser, Glanz; nach unten breiter */
  FZFL = FZFL || WELT.fluss.map(fzFlussPts);
  FZFL.forEach(P => {
    for (const [w, c] of [
      [0.5, '#2e4a3a88'],
      [0.32, '#3f6a7a'],
      [0.1, '#7aa4ae']
    ]) {
      for (let i = 1; i < P.length; i++) {
        g.strokeStyle = c;
        g.lineCap = 'round';
        g.lineWidth = u * w * (0.6 + (i / P.length) * 0.8);
        g.beginPath();
        g.moveTo(P[i - 1][0] * u, P[i - 1][1] * u);
        g.lineTo(P[i][0] * u, P[i][1] * u);
        g.stroke();
      }
    }
  });
}
function fzPaintRoads(g, u) {
  g.strokeStyle = '#6b4f2ad0';
  g.lineWidth = u * 0.13;
  g.setLineDash([u * 0.35, u * 0.22]);
  for (const [a, b] of fzWege()) {
    const mx = (a.x + b.x) / 2 + (fzHash(a.x, b.y) - 0.5) * 3,
      my = (a.y + b.y) / 2 + (fzHash(b.x, a.y) - 0.5) * 3;
    g.beginPath();
    g.moveTo(a.x * u, a.y * u);
    g.quadraticCurveTo(mx * u, my * u, b.x * u, b.y * u);
    g.stroke();
  }
  g.setLineDash([]);
}
function fzPaintOrte(g, u) {
  for (const o of fzOrte()) {
    if (o.t === 'burg') FZDRAW.burg(g, o.x * u, o.y * u, u);
    else
      for (let h = 0; h < 4; h++)
        FZDRAW.haus(g, (o.x + (fzHash(o.x, h, 1) - 0.5) * 1.3) * u, (o.y + (fzHash(o.y, h, 2) - 0.5) * 0.9) * u, u, ['#9a3a2a', '#6b4a3a', '#8a5a2a', '#5a5a6a'][h]);
  }
}
/* ganzes Bild malen (Canvas); null ohne Canvas */
function fzPaintWorld() {
  if (typeof document === 'undefined' || !document.createElement) return null;
  const u = WELT.px,
    W = WELT.w * u,
    H = WELT.h * u,
    cv = document.createElement('canvas');
  if (!cv || !cv.getContext) return null;
  cv.width = W;
  cv.height = H;
  const g = cv.getContext('2d');
  if (!g || !g.createImageData) return null;
  const img = g.createImageData(W, H),
    D = img.data;
  /* Grund in 2×2-Blöcken (Pixel-Look, halbe Rechenzeit) */
  for (let py = 0; py < H; py += 2)
    for (let px = 0; px < W; px += 2) {
      const x = (px + 1) / u,
        y = (py + 1) / u,
        c = fzGround(x, y, fzBioM(x, y));
      for (let dy = 0; dy < 2; dy++)
        for (let dx = 0; dx < 2; dx++) {
          const o = ((py + dy) * W + px + dx) * 4;
          D[o] = c[0];
          D[o + 1] = c[1];
          D[o + 2] = c[2];
          D[o + 3] = 255;
        }
    }
  g.putImageData(img, 0, 0);
  fzPaintWater(g, u);
  fzPaintLava(g, u);
  fzPaintRoads(g, u);
  fzPaintDeco(g, u);
  fzPaintOrte(g, u);
  return cv;
}
/* Bild einmal im Leerlauf malen; danach neu zeichnen, wenn die Kartenwahl offen ist */
const FZIMG = { url: '', busy: false };
function fzWorldImg() {
  if (FZIMG.url || FZIMG.busy || typeof document === 'undefined') return FZIMG.url;
  FZIMG.busy = true;
  const go = () => {
    let cv = null;
    try {
      cv = fzPaintWorld();
    } catch (e) {
      cv = null;
    }
    if (!cv || !cv.toBlob || typeof URL === 'undefined' || !URL.createObjectURL) return;
    cv.toBlob(b => {
      if (!b) return;
      FZIMG.url = URL.createObjectURL(b);
      if (typeof S !== 'undefined' && S && S.phase === 'route' && typeof render === 'function') render();
    });
  };
  if (typeof requestIdleCallback === 'function') requestIdleCallback(go, { timeout: 1500 });
  else if (typeof setTimeout === 'function') setTimeout(go, 50);
  return '';
}
/* schon während der ersten Schlacht vorbereiten */
hookOn('battle', () => fzWorldImg());
