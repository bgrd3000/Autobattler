/* Autobattler · Natürlicher Kartenaufbau (Florens 5.12., Ideenliste Prio 10 „Karten-Review“ – MC: Flüsse, Symmetrie
   lockern, Wälder und Hügel, Felder und Dörfer; „Regel für alle Karten“).
   kartNatur(M) formt jede Karte beim Zusammenstellen (20-karten.js, vor mapScale, Raster 80 × 100) – die Kartendaten in
   den Dateien bleiben, wie sie sind. Der Zufall ist je Kartenname fest gesät: jede Karte sieht immer gleich aus
   (Mehrspieler, Wiedergabe), die große Fassung eines Ortes wie die kleine.
   - Flüsse: Ecken gerundet (Chaikin), dann Mäander quer zur Laufrichtung; Furten (Tiefe < 1), ihre Nachbarpunkte und
     die Enden bleiben fest (sonst würden Furten schmaler – t_karten „Furt: alle Klassen kommen hinüber“).
   - Symmetrie: Gegenstücke werden einzeln etwas verschoben und in der Größe verändert (Deckung bleibt im Mittel gleich).
   - Wälder und Hügel: runde Flecken werden gestreckt und gedreht (Waldstreifen, Höhenzüge), große Wälder bekommen
     einen Ausläufer.
   - Felder, Dörfer, Hecken: leicht versetzt und in der Größe verschieden; Hecken wandern mit ihrem nächsten Feld.
   Merkmale genau in der Mitte (40|50) bleiben unverändert. Alle Stellschrauben in NATUR; on: 0 schaltet alles ab. */
const NATUR = {
  on: 1,
  glatt: 2 /* Rundungsdurchgänge der Flüsse */,
  seg: 3 /* Flussstücke höchstens so lang (Raster) */,
  amp: 3.4 /* Mäander: Ausschlag (Raster) */,
  wl: 34 /* Mäander: Wellenlänge (Raster) */,
  ruhe: 6 /* so weit vor Furten und Enden läuft der Mäander aus */,
  jit: 1.4 /* Versatz der Flecken (Raster) */,
  rj: 0.12 /* Größe ± Anteil */,
  wald: [1, 1.8] /* Streckung runder Wälder */,
  aus: 8 /* Wälder ab diesem Radius bekommen einen Ausläufer */,
  huegel: [1.2, 2.2] /* Streckung runder Hügel */,
  feld: [2, 0.15] /* Felder: Versatz, Größe ± Anteil */,
  see: 0.2 /* Seen: Halbachsen ± Anteil */
};
/* fester Zufall je Name (FNV-1a + mulberry32) */
function natRng(s) {
  let h = 2166136261;
  for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const natMitte = (x, y) => Math.abs(x - 40) < 0.01 && Math.abs(y - 50) < 0.01;
/* Fluss: Ecken runden – Furten (d < 1) und Enden bleiben genau, wo sie sind */
function natRund(P) {
  const Q = [P[0]];
  for (let i = 1; i < P.length - 1; i++) {
    const [a, b, c] = [P[i - 1], P[i], P[i + 1]];
    /* Furt oder direkt daneben: unverändert, sonst rückt tiefes Wasser an die Furt heran und sie wird schmaler */
    if (b[2] < 1 || a[2] < 1 || c[2] < 1) {
      Q.push(b);
      continue;
    }
    Q.push([b[0] * 0.75 + a[0] * 0.25, b[1] * 0.75 + a[1] * 0.25, b[2]], [b[0] * 0.75 + c[0] * 0.25, b[1] * 0.75 + c[1] * 0.25, b[2]]);
  }
  Q.push(P[P.length - 1]);
  return Q;
}
/* Fluss: lange Stücke teilen, damit der Mäander Platz hat (Tiefe dazwischen wie bisher linear) */
function natTeil(P) {
  const Q = [P[0]];
  for (let i = 1; i < P.length; i++) {
    const a = P[i - 1],
      b = P[i],
      n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / NATUR.seg));
    for (let k = 1; k <= n; k++) {
      const t = k / n;
      Q.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]);
    }
  }
  return Q;
}
function natFluss(R, rnd) {
  let P = R.p.map(p => [p[0], p[1], p[2] == null ? 2 : p[2]]);
  for (let k = 0; k < NATUR.glatt; k++) P = natRund(P);
  P = natTeil(P);
  /* Lauflänge und Stellen, an denen der Fluss ruhig bleiben muss (Enden, Furten) */
  const s = [0];
  for (let i = 1; i < P.length; i++) s.push(s[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const fest = [0, s[s.length - 1], ...P.map((p, i) => (p[2] < 1 ? s[i] : null)).filter(v => v != null)],
    A = NATUR.amp * (0.6 + 0.8 * rnd()),
    f1 = rnd() * 6.283,
    f2 = rnd() * 6.283,
    wl = NATUR.wl * (0.8 + 0.4 * rnd());
  return {
    ...R,
    p: P.map((p, i) => {
      if (i === 0 || i === P.length - 1 || p[2] < 1) return p;
      const a = P[i - 1],
        b = P[i + 1],
        tx = b[0] - a[0],
        ty = b[1] - a[1],
        tl = Math.hypot(tx, ty) || 1,
        ruhe = Math.min(1, Math.min(...fest.map(v => Math.abs(v - s[i]))) / NATUR.ruhe),
        o = A * ruhe * (0.85 * Math.sin((s[i] / wl) * 6.283 + f1) + 0.15 * Math.sin((s[i] / (wl * 0.5)) * 6.283 + f2));
      return [p[0] - (ty / tl) * o, p[1] + (tx / tl) * o, p[2]];
    })
  };
}
/* Fleck [x, y, r, …]: versetzen, Größe ändern (Mitte bleibt) */
const natFleck = (v, rnd, j = NATUR.jit, rj = NATUR.rj) =>
  natMitte(v[0], v[1]) ? v : [v[0] + (rnd() * 2 - 1) * j, v[1] + (rnd() * 2 - 1) * j, v[2] * (1 + (rnd() * 2 - 1) * rj), ...v.slice(3)];
function kartNatur(M) {
  if (!NATUR.on || !M || M.natur) return M;
  M.natur = 1;
  const rnd = natRng(M.n || ''),
    zw = ([a, b]) => a + rnd() * (b - a);
  if (M.rivers) M.rivers = M.rivers.map(R => natFluss(R, rnd));
  /* Wälder: rund → gestreckt und gedreht (Fläche bleibt), große mit Ausläufer */
  if (M.forest) {
    const L = [];
    for (const v of M.forest) {
      let [x, y, r, sx = 1, ang = 0] = natFleck(v, rnd);
      if (natMitte(v[0], v[1])) {
        L.push(v);
        continue;
      }
      if (sx === 1) {
        sx = zw(NATUR.wald);
        ang = Math.round(rnd() * 180);
        r /= Math.sqrt(sx);
      }
      L.push([x, y, r, sx, ang]);
      if (v[2] >= NATUR.aus) {
        const w = rnd() * 6.283;
        L.push([x + Math.cos(w) * r * 1.1, y + Math.sin(w) * r * 1.1, r * 0.45, 1.3, Math.round(rnd() * 180)]);
      }
    }
    M.forest = L;
  }
  /* Hügel: rund → Höhenzug */
  if (M.hills)
    M.hills = M.hills.map(v => {
      if (natMitte(v[0], v[1])) return v;
      let [x, y, r, hh, sx = 1, ang = 0] = natFleck(v, rnd);
      if (sx === 1) {
        sx = zw(NATUR.huegel);
        ang = Math.round(rnd() * 180);
        r /= Math.sqrt(sx);
      }
      return [x, y, r, hh * (0.9 + 0.2 * rnd()), sx, ang];
    });
  for (const k of ['swamp', 'rubble', 'ruins', 'village', 'ash', 'lava']) if (M[k]) M[k] = M[k].map(v => natFleck(v, rnd));
  if (M.lakes)
    M.lakes = M.lakes.map(([x, y, rx, ry, d]) =>
      natMitte(x, y) ? [x, y, rx, ry, d] : [x + (rnd() * 2 - 1) * NATUR.jit, y + (rnd() * 2 - 1) * NATUR.jit, rx * (1 + (rnd() * 2 - 1) * NATUR.see), ry * (1 + (rnd() * 2 - 1) * NATUR.see), d]
    );
  /* Felder [x, y, b, h]: versetzt, verschieden groß; Hecken wandern mit dem nächsten Feld */
  if (M.fields) {
    const [fj, fg] = NATUR.feld,
      alt = M.fields.map(f => f.slice());
    M.fields = M.fields.map(([x, y, b, h]) =>
      natMitte(x, y) ? [x, y, b, h] : [x + (rnd() * 2 - 1) * fj, y + (rnd() * 2 - 1) * fj, b * (1 + (rnd() * 2 - 1) * fg), h * (1 + (rnd() * 2 - 1) * fg)]
    );
    if (M.hedges)
      M.hedges = M.hedges.map(([x1, y1, x2, y2]) => {
        const mx = (x1 + x2) / 2,
          my = (y1 + y2) / 2;
        let bi = -1,
          bd = 1e9;
        alt.forEach((f, i) => {
          const d = Math.hypot(f[0] - mx, f[1] - my) - Math.max(f[2], f[3]) / 2;
          if (d < bd) (bd = d), (bi = i);
        });
        if (bi < 0 || bd > 4) return [x1, y1, x2, y2];
        const dx = M.fields[bi][0] - alt[bi][0],
          dy = M.fields[bi][1] - alt[bi][1];
        return [x1 + dx, y1 + dy, x2 + dx, y2 + dy];
      });
  }
  return M;
}
