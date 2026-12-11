/* Autobattler · Karten zusammenstellen und Gelände berechnen (aus 20-world.js gelöst, Umbau Stufe 5).
   MAPS = die angemeldeten Karten (regKarte, 20-world.js) in der Folge der Anmeldung, danach je besonderem Ort (regOrt,
   20-ort-register.js) seine Karte und ihre große Fassung (gleiches Raster, weiter gespreizt) für das letzte Drittel des
   Feldzugs. Besondere Karten kommen nie in die normale Auswahl (mapPool). */
const MAPS = [...KARTEN];
for (const k in ORTE) MAPS.push(ORTE[k].karte, { ...JSON.parse(JSON.stringify(ORTE[k].karte)), big: 1 });
/* natürlicher formen (20-karten-natur.js), Brücken (20-bruecken.js), dann Raster → Schritte */
MAPS.forEach(M => {
  if (typeof kartNatur === 'function') kartNatur(M);
  if (typeof kartBruecken === 'function') kartBruecken(M);
  mapScale(M);
});
/* Raster 80 × 100 → Schritte; große Karten im selben Raster, nur weiter gespreizt (auch für Karten aus späteren Modulen,
   z. B. 20-sites2.js) */
function mapScale(M) {
  if (!M.d) M.d = '';
  /* große Karten: Rohfassung (Raster) merken, damit der Test „Karten 4×“ (20-karten-gross.js) neu spreizen kann */
  if (M.big && !M._roh) Object.defineProperty(M, '_roh', { value: JSON.stringify(M), configurable: true, enumerable: false });
  /* s: Lage (Mittelpunkte, Wegpunkte); z: Größe (Radien, Breiten). Bisher immer gleich; nur der Test „Karten 4×“
     spreizt die Lage weiter als die Größe (mapSpread, 20-world.js) */
  const [ks, kz] = mapSpread(M),
    s = WS * ks,
    z = WS * kz,
    p = a => a.map(v => [v[0] * s, v[1] * s, ...v.slice(2)]),
    /* Vieleck/Linie: Schwerpunkt mit s, Form um ihn mit z */
    poly = v => {
      const n = v.length >> 1;
      let cx = 0,
        cy = 0;
      for (let i = 0; i < n; i++) (cx += v[2 * i]), (cy += v[2 * i + 1]);
      cx /= n;
      cy /= n;
      return v.map((c, i) => (i & 1 ? cy * s + (c - cy) * z : cx * s + (c - cx) * z));
    };
  ['forest', 'swamp', 'rubble', 'ruins', 'village', 'lava', 'ash'].forEach(k => {
    if (M[k]) M[k] = M[k].map(([x, y, r, ...e]) => [x * s, y * s, r * z, ...e]);
  });
  ['fields', 'hedges'].forEach(k => {
    if (M[k]) M[k] = M[k].map(v => (s === z ? v.map(c => c * s) : poly(v)));
  });
  if (M.hills) M.hills = M.hills.map(([x, y, r, hh, ...e]) => [x * s, y * s, r * z, hh, ...e]);
  if (M.marks) M.marks = M.marks.map(([k, x, y, zz, r = 0]) => [k, x * s, y * s, zz * z, r]);
  if (M.lakes) M.lakes = M.lakes.map(([x, y, rx, ry, d]) => [x * s, y * s, rx * z, ry * z, d]);
  if (M.rivers) M.rivers = M.rivers.map(R => ({ w: R.w * z, p: p(R.p) }));
}
/* Rauschen fürs Gelände je Kartengröße (einmal berechnet) */
const NZC = {};
function nzFor(w, h) {
  const k = w + 'x' + h;
  if (!NZC[k]) {
    const A = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) A[i] = fbm(((i % w) + 0.5) * 0.08, (Math.floor(i / w) + 0.5) * 0.08);
    NZC[k] = A;
  }
  return NZC[k];
}
function bakeBase(mi) {
  const NZ = nzFor(GW, GH),
    M = MAPS[mi],
    N = GW * GH,
    dep = new Float32Array(N),
    hgt = new Float32Array(N),
    ter = new Uint8Array(N);
  for (let y = 0; y < GH; y++)
    for (let x = 0; x < GW; x++) {
      const i = y * GW + x,
        cx = x + 0.5,
        cy = y + 0.5,
        nz = NZ[i];
      let h = 0,
        d = 0,
        t = 0;
      /* Hügel: gestreckt und gedreht (Höhenzug), Rand mit Ausbuchtungen. Die Verzerrung hängt nur vom Abstand zur
         Hügelmitte ab und wird für Hügel der unteren Hälfte gespiegelt – Gegenstücke sind exakt um 180° gedreht (fair). */
      for (const [a, b, r, hh, sx = 1, ang = 0] of M.hills || []) {
        let dx = cx - a,
          dy = cy - b;
        const ext = r * (sx + 1.6);
        if (Math.abs(dx) > ext || Math.abs(dy) > ext) continue;
        const fl = b > GH / 2 || (b === GH / 2 && a > GW / 2) ? -1 : 1,
          sd = r * 0.37 + hh * 3.1 + sx,
          ex = fl * dx,
          ey = fl * dy;
        const wx = (X, Y) => (fbm(X * 0.11 + sd, Y * 0.11 + 7) - 0.5) * r * 0.9,
          wy = (X, Y) => (fbm(X * 0.11 + 31, Y * 0.11 + sd) - 0.5) * r * 0.9;
        if (Math.abs(a - GW / 2) < 0.01 && Math.abs(b - GH / 2) < 0.01) {
          /* Hügel genau in der Mitte: Verzerrung ungerade machen, damit er in sich punktsymmetrisch bleibt */
          dx += (wx(ex, ey) - wx(-ex, -ey)) / 2;
          dy += (wy(ex, ey) - wy(-ex, -ey)) / 2;
        } else {
          dx += fl * wx(ex, ey);
          dy += fl * wy(ex, ey);
        }
        const co = Math.cos((ang * Math.PI) / 180),
          si = Math.sin((ang * Math.PI) / 180),
          u = (dx * co + dy * si) / sx,
          v = -dx * si + dy * co,
          q = (2 * (u * u + v * v)) / (r * r);
        if (q < 9) h += hh * Math.exp(-q);
      }
      for (const Rv of M.rivers || []) {
        const hw = (Rv.w / 2) * (0.85 + 0.3 * nz);
        for (let k = 0; k < Rv.p.length - 1; k++) {
          const [x1, y1, d1] = Rv.p[k],
            [x2, y2, d2] = Rv.p[k + 1],
            vx = x2 - x1,
            vy = y2 - y1,
            s = Math.max(0, Math.min(1, ((cx - x1) * vx + (cy - y1) * vy) / (vx * vx + vy * vy))),
            ds = Math.hypot(cx - x1 - s * vx, cy - y1 - s * vy);
          if (ds < hw) {
            const dd = (d1 + (d2 - d1) * s) * Math.min(1, 1.8 * (1 - ds / hw));
            if (dd > d) d = dd;
          }
        }
      }
      for (const [a, b, rx, ry, dd] of M.lakes || []) {
        const q = Math.hypot((cx - a) / rx, (cy - b) / ry) / (0.85 + 0.3 * nz);
        if (q < 1) d = Math.max(d, dd * Math.min(1, 2.2 * (1 - q)));
      }
      for (const [a, b, w, hh] of M.fields || [])
        if (Math.abs(cx - a) < w / 2 && Math.abs(cy - b) < hh / 2) t = TC.field;
      /* Wald: [x, y, r, Streckung, Drehung] – gestreckt ergibt er Waldgürtel und Waldränder statt runder Flecken */
      for (const [a, b, r, sx = 1, ang = 0] of M.forest || []) {
        const co = Math.cos((ang * Math.PI) / 180),
          si = Math.sin((ang * Math.PI) / 180),
          u = ((cx - a) * co + (cy - b) * si) / sx,
          v = -(cx - a) * si + (cy - b) * co;
        if (Math.hypot(u, v) < r * (0.7 + 0.6 * nz)) t = 1;
      }
      for (const [a, b, r] of M.swamp || []) if (Math.hypot(cx - a, cy - b) < r * (0.7 + 0.6 * nz)) t = 2;
      for (const [a, b, r] of M.ash || []) if (Math.hypot(cx - a, cy - b) < r * (0.7 + 0.6 * nz)) t = TC.ash;
      for (const [a, b, r] of M.lava || []) if (Math.hypot(cx - a, cy - b) < r * (0.8 + 0.4 * nz)) t = TC.lava;
      for (const [a, b, r] of M.rubble || [])
        if (Math.hypot(cx - a, cy - b) < r * (0.7 + 0.6 * nz)) t = TC.rubble;
      for (const [a, b, r] of M.ruins || [])
        if (Math.hypot(cx - a, cy - b) < r * (0.75 + 0.5 * nz)) t = TC.ruins;
      for (const [a, b, r] of M.village || [])
        if (Math.hypot(cx - a, cy - b) < r * (0.85 + 0.3 * nz)) t = TC.village;
      for (const [x1, y1, x2, y2] of M.hedges || []) {
        const vx = x2 - x1,
          vy = y2 - y1,
          q = Math.max(0, Math.min(1, ((cx - x1) * vx + (cy - y1) * vy) / (vx * vx + vy * vy || 1)));
        if (Math.hypot(cx - x1 - q * vx, cy - y1 - q * vy) < 0.8) t = TC.hedge;
      }
      for (const [k, a, b, z, rot] of M.marks || []) {
        const dx = cx - a,
          dy = cy - b,
          co = Math.cos((rot * Math.PI) / 180),
          si = Math.sin((rot * Math.PI) / 180),
          u = dx * co + dy * si,
          v = -dx * si + dy * co,
          rr = Math.hypot(dx, dy);
        if (k === 'bruecke') {
          if (brueckeTrocken(u, v, z)) d = 0;
        } else if (k === 'tempel' && Math.abs(u) < z * 0.8 && Math.abs(v) < z * 0.5) t = TC.ruins;
        else if (k === 'obelisk' && rr < z * 0.45) t = TC.rubble;
        else if (k === 'steinkreis' && rr > z * 0.78 && rr < z * 1.12) t = TC.ruins;
        else if (k === 'turm' && rr < z * 0.62) t = TC.ruins;
        else if (k === 'riesenbaum' && rr < z) t = TC.forest;
        else if (k === 'koloss' && Math.abs(u) < z * 1.15 && Math.abs(v) < z * 0.34) t = TC.ruins;
        else if (k === 'muehle' && rr < z * 0.5) t = TC.village;
        else if (k === 'friedhof' && Math.abs(u) < z * 0.9 && Math.abs(v) < z * 0.65) t = TC.ruins;
        else if (k === 'kristall' && rr < z * 0.7) t = TC.rubble;
        else if (k === 'drachenschaedel' && Math.abs(u) < z * 1.05 && Math.abs(v) < z * 0.6) t = TC.ruins;
        else if (k === 'schrein' && rr < z * 0.55) t = TC.ruins;
        else if (k === 'portal' && rr < z * 0.55) t = TC.ruins;
        else if (k === 'wrack' && Math.abs(u) < z * 1.1 && Math.abs(v) < z * 0.4) t = TC.ruins;
        else if (k === 'brunnen' && rr < z * 0.6) t = TC.ruins;
        else if (k === 'statue' && rr < z * 0.45) t = TC.rubble;
        else if (k === 'pyramide') {
          /* Stufenpyramide: Terrassen als Anhöhe (fünf Stufen) */
          const m = Math.max(Math.abs(dx), Math.abs(dy)) / (z * 0.8);
          if (m < 1) h = Math.max(h, (1.3 * Math.ceil((1 - m) * 5)) / 5);
        }
      }
      if (d > 0.15) t = 0;
      dep[i] = d;
      hgt[i] = h;
      ter[i] = t;
    }
  return { dep, hgt, ter };
}
const BASE = {},
  cloneR = R => ({
    dep: R.dep.slice(),
    hgt: R.hgt.slice(),
    ter: R.ter.slice(),
    ice: R.ice.slice(),
    /* Totholz (Volk Welkender Hain): Waldzellen, die zum toten Wald gehören */
    dead: R.dead ? R.dead.slice() : new Uint8Array(R.ter.length),
    forts: R.forts.map(f => f.slice())
  });
function modR(R, o) {
  if (o.k === 'X') {
    R.forts.push([o.x, o.y]);
    return;
  }
  if (o.k === 'D' || o.k === 'C')
    R.forts = R.forts.filter(([a, b]) => Math.hypot(a - o.x, b - o.y) > Math.max(o.r, 1));
  if (o.k === 'D') return;
  const NZ = nzFor(GW, GH),
    x0 = Math.max(0, Math.floor(o.x - o.r)),
    x1 = Math.min(GW - 1, Math.floor(o.x + o.r)),
    y0 = Math.max(0, Math.floor(o.y - o.r)),
    y1 = Math.min(GH - 1, Math.floor(o.y + o.r));
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++) {
      const i = y * GW + x,
        dd = Math.hypot(x + 0.5 - o.x, y + 0.5 - o.y) / o.r;
      if (dd > 0.75 + 0.4 * NZ[i]) continue;
      if (o.k === 'W') {
        if (R.dep[i] < 0.15 && [0, 4, TC.field].includes(R.ter[i])) R.ter[i] = 1;
      } else if (o.k === 'A') {
        if (R.ter[i] === 1 || R.ter[i] === TC.field) R.ter[i] = 4;
        if (R.dead) R.dead[i] = 0;
      } else if (o.k === 'T') {
        /* Totholz: toter Wald wächst, wo ein Regiment fiel (Welkender Hain, 19-volk-gr.js) */
        if (R.dep[i] < 0.15 && [0, 1, 4, TC.field].includes(R.ter[i])) {
          R.ter[i] = 1;
          if (R.dead) R.dead[i] = 1;
        }
      } else if (o.k === 'M') {
        /* Morast: Sumpfstreifen vor dem Heer der Moorbrut (19-volk-mb.js) */
        if (R.dep[i] < 0.15 && [0, 4, TC.field].includes(R.ter[i])) R.ter[i] = TC.swamp;
      } else if (o.k === 'L') {
        if (R.dep[i] < 0.15) R.ter[i] = 3;
      } else if (o.k === 'H') {
        if (R.dep[i] < 0.15) R.hgt[i] += Math.max(0, 1 - dd * dd);
      } else if (o.k === 'C') {
        if (R.ter[i] === 1) R.ter[i] = 0;
      } else if (o.k === 'I') {
        if (R.dep[i] > 0) R.ice[i] = 1;
      }
    }
}
/* Punkt einer Kartenvariante: erst spiegeln (Bit 1), dann drehen (Bit 2); Drehwinkel und Spiegel-Merker der Wahrzeichen mit */
function varPt(v, x, y, r = 0, mf = 0) {
  if (v & 1) {
    x = GW - x;
    r = -r;
    mf = mf ? 0 : 1;
  }
  if (v & 2) {
    x = GW - x;
    y = GH - y;
    r += 180;
  }
  return [x, y, r, mf];
}
/* Feldwerte einer Variante aus der Grundkarte umsortieren */
function varBase(b, v) {
  v &= 3;
  if (!v) return b;
  const N = GW * GH,
    o = { dep: new Float32Array(N), hgt: new Float32Array(N), ter: new Uint8Array(N) };
  for (let y = 0; y < GH; y++)
    for (let x = 0; x < GW; x++) {
      const sx = (v & 1) ^ ((v >> 1) & 1) ? GW - 1 - x : x,
        sy = v & 2 ? GH - 1 - y : y,
        i = y * GW + x,
        j = sy * GW + sx;
      o.dep[i] = b.dep[j];
      o.hgt[i] = b.hgt[j];
      o.ter[i] = b.ter[j];
    }
  return o;
}
function bake(m, frost, extra) {
  const v = (m.v || 0) & 3,
    vk = m.i + 'v' + v,
    key = vk + (m.flip ? 'f' : ''),
    M = MAPS[m.i];
  if (!BASE[m.i]) BASE[m.i] = bakeBase(m.i);
  if (!BASE[vk]) BASE[vk] = varBase(BASE[m.i], v);
  /* gedrehte Karte (Gegner im Mehrspieler sieht sie von der anderen Seite): Felder in umgekehrter Reihenfolge = 180° */
  if (!BASE[key]) {
    const b = BASE[vk];
    BASE[key] = m.flip ? { dep: b.dep.slice().reverse(), hgt: b.hgt.slice().reverse(), ter: b.ter.slice().reverse() } : b;
  }
  /* Ort aus der Kartenbeschreibung → Spielfeld: Variante, dann ggf. Sicht des Gegners */
  const P = (x, y, r = 0) => {
      let q = varPt(v, x, y, r);
      if (m.flip) q = [GW - q[0], GH - q[1], q[2] + 180, q[3]];
      return q;
    },
    B = BASE[key],
    R = {
      dep: B.dep,
      hgt: B.hgt.slice(),
      ter: B.ter.slice(),
      ice: new Uint8Array(GW * GH),
      dead: new Uint8Array(GW * GH),
      forts: [],
      bio: M.bio || 'gras',
      /* Wahrzeichen [Art, x, y, Größe, Drehung, gespiegelt] */
      marks: (M.marks || []).map(([k, x, y, z, r]) => {
        const [a, b, rr, mf] = P(x, y, r);
        return [k, a, b, z, rr, mf];
      }),
      /* Flussläufe (für fließendes Wasser) */
      riv: (M.rivers || []).map(F => ({ w: F.w, p: F.p.map(([x, y, d]) => [...P(x, y).slice(0, 2), d]) }))
    };
  if (frost) for (let i = 0; i < GW * GH; i++) if (B.dep[i] > 0) R.ice[i] = 1;
  [...(m.mods || []), ...(extra || [])].forEach(o => modR(R, o));
  return R;
}
function baked(m, frost) {
  if (!LATF.on) mapDims(m);
  /* im gedrehten Rahmen: dasselbe Gelände, gedreht (eigener Zwischenspeicher) */
  if (LATF.on) {
    const k = (frost ? 'f' : 'n') + (m.flip ? 'r' : '') + 'v' + (m.v || 0) + (m.mods || []).length + 'g' + GWD + 'L';
    if (!m._cl || m._cl.k !== k)
      Object.defineProperty(m, '_cl', {
        value: { k, R: rotR(withDisp(() => baked(m, frost))) },
        writable: true,
        configurable: true,
        enumerable: false
      });
    return m._cl.R;
  }
  const k = (frost ? 'f' : 'n') + (m.flip ? 'r' : '') + 'v' + (m.v || 0) + (m.mods || []).length + 'g' + GWD;
  if (!m._c || m._c.k !== k)
    Object.defineProperty(m, '_c', {
      value: { k, R: bake(m, frost) },
      writable: true,
      configurable: true,
      enumerable: false
    });
  return m._c.R;
}
/* Zellindex, auf die Karte begrenzt. Wird in der Schlacht millionenfach gerufen (Leistung, Runde 3): Vergleiche statt
   Math.max/min/floor – gleiches Ergebnis, auch für NaN und ±Infinity */
const ciK = (v, n) => (v >= 0 ? (v < n - 1 ? Math.floor(v) : n - 1) : v < 0 ? 0 : NaN);
const ci = (x, y) => ciK(y, GH) * GW + ciK(x, GW);
const dR = (R, x, y) => {
  const i = ci(x, y);
  return R.ice[i] ? 0 : R.dep[i];
};
const standR = (R, cls, x, y) =>
  x >= 1 && x <= GW - 1 && y >= 1 && y <= GH - 1 && (cls === 'fly' || !R || dR(R, x, y) <= CL[cls].wd);
const spotRect = (R, cls, x, y, w, d) =>
  standR(R, cls, x, y) &&
  (cls === 'fly' ||
    [
      [1, 1],
      [1, -1],
      [-1, 1],
      [-1, -1],
      [1, 0],
      [-1, 0]
    ].every(([a, b]) => standR(R, cls === 'camp' ? 'camp' : cls, x + a * w * 0.42, y + b * d * 0.42)));
const canStand = (cls, x, y) => standR(CTX && CTX.R, cls, x, y);
const RX = () => CTX && CTX.R;
const onHill = o => !!RX() && CTX.R.hgt[ci(o.x, o.y)] > 0.5,
  terAt = o => (RX() ? CTX.R.ter[ci(o.x, o.y)] : 0),
  inForest = o => terAt(o) === 1,
  inSwamp = o => terAt(o) === 2 && dR(CTX.R, o.x, o.y) < 0.15,
  inFort = o => !!RX() && CTX.R.forts.some(([a, b]) => (a - o.x) ** 2 + (b - o.y) ** 2 < 21),
  onLava = o => terAt(o) === 3,
  inRubble = o => terAt(o) === TC.rubble,
  inRuin = o => terAt(o) === TC.ruins,
  inVillage = o => terAt(o) === TC.village,
  inField = o => terAt(o) === TC.field,
  /* an einer Hecke: eine Heckenzelle im Umkreis des Regiments */
  nearHedge = o => {
    if (!RX()) return false;
    const r = Math.min(4, (o.r || 2) * 0.7 + 1);
    for (let a = 0; a < 8; a++) {
      const x = o.x + Math.cos(a * 0.785) * r,
        y = o.y + Math.sin(a * 0.785) * r;
      if (CTX.R.ter[ci(x, y)] === TC.hedge || CTX.R.ter[ci((o.x + x) / 2, (o.y + y) / 2)] === TC.hedge)
        return true;
    }
    return CTX.R.ter[ci(o.x, o.y)] === TC.hedge;
  };
function passArr(cls) {
  const k = 'p' + cls;
  if (CTX.ff.has(k)) return CTX.ff.get(k);
  const P = new Uint8Array(NX * NY);
  for (let i = 0; i < NX * NY; i++)
    P[i] = canStand(cls, ((i % NX) + 0.5) * NC, (Math.floor(i / NX) + 0.5) * NC) ? 1 : 0;
  CTX.ff.set(k, P);
  return P;
}
/* Strömungsfeld zum Ziel g: Kosten je Zelle 10, im Wasser teurer (bis +30 bei tiefem Wasser), Diagonale ×1,4.
   Dial-Algorithmus mit Eimern – damit Regimenter Furtmitte und trockenes Land dem Watdurchgang vorziehen. */
function flow(cls, g) {
  const k = cls + g;
  if (CTX.ff.has(k)) return CTX.ff.get(k);
  const N = NX * NY,
    f = new Float32Array(N).fill(1e9),
    P = passArr(cls),
    [CS, CD] = flowKosten(cls),
    B = [];
  f[g] = 0;
  B[0] = [g];
  for (let d = 0; d < B.length; d++) {
    const L = B[d];
    if (!L) continue;
    for (const i of L) {
      if (f[i] < d) continue;
      const x = i % NX,
        y = (i - x) / NX;
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          if (!dx && !dy) continue;
          const c = x + dx,
            r = y + dy;
          if (c < 0 || r < 0 || c >= NX || r >= NY) continue;
          const j = r * NX + c;
          if (!P[j]) continue;
          if (dx && dy && (!P[y * NX + c] || !P[r * NX + x])) continue;
          const nd = d + (dx && dy ? CD[j] : CS[j]);
          if (nd >= f[j]) continue;
          f[j] = nd;
          (B[nd] || (B[nd] = [])).push(j);
        }
    }
  }
  for (let i = 0; i < N; i++) if (f[i] < 1e9) f[i] /= 10;
  if (CTX.ff.size > 300) CTX.ff.clear();
  CTX.ff.set(k, f);
  return f;
}
/* Schrittkosten je Zelle für flow, einmal je Klasse und Schlacht gerechnet statt bei jedem Strömungsfeld neu
   (Leistung, Runde 3): CS gerade, CD schräg – dieselben Zahlen wie vorher in der inneren Schleife */
function flowKosten(cls) {
  const k = 'k' + cls;
  if (CTX.ff.has(k)) return CTX.ff.get(k);
  const N = NX * NY,
    W = wetArr(),
    /* Abstand vom Rand: nahe an Ufer und Hindernis teurer (21-bewegung.js) */
    EC = bewEdgeCost(cls),
    CS = new Int32Array(N),
    CD = new Int32Array(N);
  for (let j = 0; j < N; j++) {
    const v = 10 + W[j] + (EC ? EC[j] : 0);
    CS[j] = Math.round(v);
    CD[j] = Math.round(v * 1.4);
  }
  const r = [CS, CD];
  CTX.ff.set(k, r);
  return r;
}
/* Zusatzkosten Wasser je Navigationszelle (0 trocken … 30 tief): seichte Furten kosten wenig, sonst laufen Regimenter weite Umwege */
let WCOST = 14;
function wetArr() {
  if (CTX.ff.has('wet')) return CTX.ff.get('wet');
  const W = new Uint8Array(NX * NY);
  if (RX())
    for (let i = 0; i < NX * NY; i++) {
      const d = dR(CTX.R, ((i % NX) + 0.5) * NC, (Math.floor(i / NX) + 0.5) * NC);
      W[i] = d > 0.05 ? Math.min(30, Math.round(d * WCOST)) : 0;
    }
  CTX.ff.set('wet', W);
  return W;
}
const nI = (x, y) =>
  Math.max(0, Math.min(NY - 1, Math.floor(y / NC))) * NX + Math.max(0, Math.min(NX - 1, Math.floor(x / NC)));
function clearLine(cls, x1, y1, x2, y2) {
  if (cls === 'fly' || !RX()) return true;
  const n = Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 1.2);
  for (let k = 1; k <= n; k++) {
    const s = k / n;
    if (!canStand(cls, x1 + (x2 - x1) * s, y1 + (y2 - y1) * s)) return false;
  }
  return true;
}
/* Wegfindung: freie Sicht zum Ziel → geradeaus. Sonst dem Strömungsfeld bis zu 10 Zellen voraus folgen und den
   entferntesten Punkt dieses Weges anpeilen, der noch in gerader Linie erreichbar ist (Weg glätten).
   Ein angepeilter Wegpunkt wird gehalten, solange er erreichbar ist und näher am Ziel liegt – das verhindert Zickzack. */
function steer(u, tx, ty) {
  if (clearLine(u.cls, u.x, u.y, tx, ty)) {
    u.wp = null;
    return [tx - u.x, ty - u.y];
  }
  const g = nI(tx, ty),
    f = flow(u.cls, g),
    P = passArr(u.cls),
    c0 = nI(u.x, u.y);
  const ctr = j => [((j % NX) + 0.5) * NC, (Math.floor(j / NX) + 0.5) * NC];
  /* alten Wegpunkt behalten? */
  if (u.wp && u.wp.g === g && f[u.wp.j] < f[c0] && Math.hypot(u.wp.x - u.x, u.wp.y - u.y) > NC * 0.8) {
    if (clearLine(u.cls, u.x, u.y, u.wp.x, u.wp.y)) return [u.wp.x - u.x, u.wp.y - u.y];
  }
  const path = [];
  let c = c0;
  for (let k = 0; k < 10; k++) {
    const x = c % NX,
      y = (c - x) / NX;
    let b = -1,
      bd = f[c];
    for (let dy = -1; dy <= 1; dy++)
      for (let dx = -1; dx <= 1; dx++) {
        const a = x + dx,
          q = y + dy;
        if ((!dx && !dy) || a < 0 || q < 0 || a >= NX || q >= NY) continue;
        const j = q * NX + a;
        if (!P[j] || (dx && dy && (!P[y * NX + a] || !P[q * NX + x]))) continue;
        const sc = f[j] + (dx && dy ? 0.05 : 0);
        if (sc < bd) {
          bd = sc;
          b = j;
        }
      }
    if (b < 0) break;
    path.push(b);
    c = b;
    if (c === g) break;
  }
  if (!path.length) return [tx - u.x, ty - u.y];
  let pick = path[0];
  const W = wetArr(),
    wmax = [];
  path.forEach((j, k) => (wmax[k] = Math.max(k ? wmax[k - 1] : W[c0], W[j])));
  /* gerade Linie nur, wenn sie nicht tiefer ins Wasser führt als der Weg selbst */
  const dryLine = (px, py, lim) => {
    const n = Math.ceil(Math.hypot(px - u.x, py - u.y) / 1.2);
    for (let q = 1; q <= n; q++)
      if (W[nI(u.x + ((px - u.x) * q) / n, u.y + ((py - u.y) * q) / n)] > lim + 2) return false;
    return true;
  };
  for (let k = path.length - 1; k >= 0; k--) {
    const [px, py] = ctr(path[k]);
    if (bewWideLine(u, px, py) && dryLine(px, py, wmax[k])) {
      pick = path[k];
      break;
    }
  }
  const [px, py] = ctr(pick);
  u.wp = { x: px, y: py, j: pick, g };
  return [px - u.x, py - u.y];
}
/* Tempo-Faktor aus Gelände und Wasser; nach einem Durchbruch (BRK in 21-combat) BRK.spd schneller */
function spF(u) {
  return spFT(u) * (CTX && u.brkT > CTX.t ? 1 + BRK.spd : 1);
}
function spFT(u) {
  if (u.cls === 'fly') return 1;
  const c = CL[u.cls];
  let f = inForest(u) ? c.fo : inSwamp(u) ? c.sw : 1;
  const k = u.cls.replace(/W$/, ''),
    tt = terAt(u);
  if (tt === TC.rubble) f *= k === 'cav' || k === 'siege' ? 0.5 : k === 'beast' ? 0.75 : 0.85;
  else if (tt === TC.ruins) f *= k === 'cav' || k === 'siege' ? 0.7 : 0.85;
  else if (tt === TC.village) f *= k === 'cav' ? 0.5 : k === 'siege' ? 0.6 : 0.75;
  else if (tt === TC.field) f *= 0.95;
  else if (tt === TC.hedge) f *= k === 'giant' ? 0.8 : 0.45;
  const d = RX() ? dR(CTX.R, u.x, u.y) : 0;
  if (d > 0.05) f *= Math.max(0.3, 1 - (0.6 * d) / c.wd);
  return f;
}
function addMod(o) {
  if (!RX() || CTX.mods.length >= 60) return false;
  o.x = +o.x.toFixed(1);
  o.y = +o.y.toFixed(1);
  CTX.mods.push(o);
  modR(CTX.R, o);
  if (o.k === 'I') CTX.ff.clear();
  return true;
}
