/* Autobattler · Welt: Karten, Gelände, Wetter, Wegfindung */
/* Kartenvariante v (0–3): Bit 1 = links/rechts gespiegelt, Bit 2 = um 180° gedreht – jede Karte gibt es viermal */
/* Bit 4 = seitliche Aufstellung (etwa jede dritte Karte; im Mehrspieler noch nicht) */
const mkMap = i => ({
  i,
  n: MAPS[i].n,
  mods: [],
  v: ((Math.random() * 4) | 0) | (typeof S !== 'undefined' && S && S.mp ? 0 : Math.random() < 1 / 3 ? 4 : 0)
});
function rollWx() {
  const k = Object.keys(WX),
    t = k.reduce((a, x) => a + WX[x].w, 0);
  let r = Math.random() * t;
  for (const x of k) {
    r -= WX[x].w;
    if (r < 0) return x;
  }
  return 'klar';
}
const WS = 1.5,
  NC = 2.5,
  DT = 0.5;
/* Spielfeld in Schritten. let, weil eine Schlacht mit seitlicher Aufstellung im gedrehten Rahmen gerechnet wird (withFrame) */
let GW = 120,
  GH = 150,
  ZY = 102,
  ZC = 129,
  NX = 48,
  NY = 60;
/* Bildschirm-Maße der Karte: so steht das Feld auf dem Bildschirm. Normal 120 × 150; große Karten (MAPS[i].big)
   haben die doppelte Fläche (Seiten × MAPK ≈ 170 × 212). Gesetzt von mapDims(m) – vor allem, was mit Gelände rechnet. */
let GWD = 120,
  GHD = 150;
const MAPK = Math.SQRT2,
  mapBig = m => !!(m && typeof MAPS !== 'undefined' && MAPS[m.i] && MAPS[m.i].big),
  mapWH = big => (big ? [Math.round(120 * MAPK), Math.round(150 * MAPK)] : [120, 150]);
/* Maße der Karte m übernehmen (Bildschirm und, falls gerade aktiv, gedrehter Rahmen) */
function mapDims(m) {
  if (!m) return;
  const [w, h] = mapWH(mapBig(m));
  if (w === GWD && h === GHD) return;
  GWD = w;
  GHD = h;
  frameDims(LATF.on);
}
/* Große Karten in späten Schlachten: das letzte Drittel des Feldzugs (Schlacht r von nb) wird auf großen Feldern
   geschlagen, alle anderen auf normalen. mapPool liefert die Kartennummern, die für Schlacht r infrage kommen
   (ohne die besonderen Schlachtfelder, MAPS[i].site – die setzt nur 33-heroes in die Auswahl). */
const lateBattle = (r, nb) => r > nb - Math.ceil(nb / 3),
  mapPool = (r, nb) =>
    MAPS.map((_, i) => i).filter(i => !MAPS[i].site && !!MAPS[i].big === lateBattle(r, nb));
/* ── Seitliche Aufstellung (0.14) ────────────────────────────────────────────────────────────────
   Das Gelände bleibt, wie es ist; nur die Aufstellungszonen liegen links (eigene) und rechts (Gegner).
   Kampf, Befehle und Aufstellen rechnen dafür in einem um 90° gedrehten Rahmen („Rahmen“: eigene Seite unten,
   GW × GH = 150 × 120), in dem alle bisherigen Annahmen (vorn = oben) gelten. Auf dem Bildschirm wird zurückgedreht.
   Kartenvariante: Bit 4 von m.v. Bei seitlichen Karten stehen alle Positionen vor der Schlacht (Einheiten,
   Türme, Augen, KI-Heere) im Rahmen; Geländeänderungen (m.mods) bleiben in Bildschirm-Koordinaten. */
const isLat = m => !!(m && m.v & 4);
const LATF = { on: false };
/* Rahmen → Bildschirm und zurück (Drehung um 90°): eigene Seite unten im Rahmen = links auf dem Bildschirm */
const toDisp = (x, y) => [GWD - y, x],
  toFrame = (x, y) => [y, GWD - x];
function frameDims(on) {
  LATF.on = on;
  GW = on ? GHD : GWD;
  GH = on ? GWD : GHD;
  /* Aufstellung und Lager als Anteil der Feldhöhe (Grundmaß 150 Schritt: Zone ab 102, Lager ab 129).
     Nicht durch GHD teilen – auf großen Karten (GHD 212) stünde die Zone sonst bei 102, also in der Feldmitte. */
  ZY = (GH * 102) / 150;
  ZC = (GH * 129) / 150;
  NX = Math.round(GW / NC);
  NY = Math.round(GH / NC);
}
/* fn im gedrehten Rahmen ausführen (nur bei seitlichen Karten, verschachtelt ohne Wirkung) */
function withFrame(m, fn) {
  if (!LATF.on) mapDims(m);
  if (!isLat(m) || LATF.on) return fn();
  frameDims(true);
  try {
    return fn();
  } finally {
    frameDims(false);
  }
}
/* Aufbauphase auf einer seitlichen Karte: Positionen (Aufstellen, Feldstücke, Befestigung) gelten im Rahmen.
   latIn: Bildschirm-Punkt → Rahmen. Funktionen, die mit Positionen rechnen, rufen sich mit latBuild selbst im Rahmen auf. */
const latOn = () => typeof S !== 'undefined' && S && S.map && isLat(S.map) && S.phase === 'build',
  latIn = (x, y) => (latOn() ? toFrame(x, y) : [x, y]),
  latBuild = () => latOn() && !LATF.on;
/* fn in Bildschirm-Maßen ausführen (z. B. Gelände malen, während der Rahmen gilt) */
function withDisp(fn) {
  if (!LATF.on) return fn();
  frameDims(false);
  try {
    return fn();
  } finally {
    frameDims(true);
  }
}
/* gebackenes Gelände (Bildschirm) in den Rahmen drehen */
function rotR(Rd) {
  const Wf = GHD,
    Hf = GWD,
    N = Wf * Hf,
    tr = A => {
      const o = new A.constructor(N);
      for (let yf = 0; yf < Hf; yf++)
        for (let xf = 0; xf < Wf; xf++) o[yf * Wf + xf] = A[xf * GWD + (GWD - 1 - yf)];
      return o;
    },
    P = ([x, y, ...r]) => [...toFrame(x, y), ...r];
  return {
    ...Rd,
    dep: tr(Rd.dep),
    hgt: tr(Rd.hgt),
    ter: tr(Rd.ter),
    ice: tr(Rd.ice),
    dead: Rd.dead ? tr(Rd.dead) : new Uint8Array(N),
    forts: (Rd.forts || []).map(P),
    marks: (Rd.marks || []).map(([k, x, y, ...r]) => [k, ...toFrame(x, y), ...r]),
    riv: (Rd.riv || []).map(F => ({ ...F, p: F.p.map(P) }))
  };
}
/* Punkte eines Kampfereignisses (a, b, area, hits) mit P umrechnen – für Drehen und Spiegeln der Wiedergabe */
function evPts(e, P) {
  const o = { ...e };
  if (o.a) o.a = P(o.a);
  if (o.b) o.b = P(o.b);
  if (o.area) o.area = o.area.map(P);
  if (o.hits) o.hits = o.hits.map(P);
  return o;
}
/* Ergebnis einer im Rahmen gerechneten Schlacht auf den Bildschirm zurückdrehen (wie flipRes für 180°) */
function rotRes(r) {
  if (!r) return r;
  const P = a => [...toDisp(a[0], a[1]).map(v => +v.toFixed(2)), ...a.slice(2)],
    fm = o => {
      const [x, y] = toDisp(o.x, o.y);
      return { ...o, x: +x.toFixed(1), y: +y.toFixed(1) };
    },
    fe = e => evPts(e, P),
    out = { ...r };
  if (r.frames)
    out.frames = r.frames.map(f => ({
      ...f,
      us: f.us.map(u => {
        const [x, y] = toDisp(u.x, u.y);
        return { ...u, x: +x.toFixed(2), y: +y.toFixed(2), fa: +((u.fa || 0) + Math.PI / 2).toFixed(3) };
      }),
      ev: (f.ev || []).map(fe)
    }));
  if (r.mods) out.mods = r.mods.map(fm);
  if (r.all) out.all = r.all.map(fm);
  return out;
}
/* fn im Rahmen rechnen und das Ergebnis zurückdrehen – nur auf der äußersten Ebene */
function latRun(m, fn) {
  if (!isLat(m) || LATF.on) return fn();
  return rotRes(withFrame(m, fn));
}
const TER = {
  '.': { n: 'Ebene', d: 'Offenes Gelände.' },
  W: {
    n: 'Wald',
    d: 'Deckung: halber Fernkampfschaden. Wer im Wald steht, ist nur aus 8 Schritt Nähe zu sehen. Bremst – Reiterei am stärksten.'
  },
  H: { n: 'Hügel', d: 'Anhöhe: +1 Angriff, +10 Reichweite, +10 Sicht. Es zählt, was innerhalb der dunklen Höhenlinie liegt – flache Bodenwellen ohne diese Linie sind nur Landschaft.' },
  F: {
    n: 'Flachwasser & Furt',
    d: 'Bremst. Nur wer genug Wattiefe hat, kommt hindurch. Furten haben in der Mitte flaches, am Rand mitteltiefes Wasser: dort kommen auch breite Regimenter durch, aber langsamer.'
  },
  R: { n: 'Tiefes Wasser', d: 'Unpassierbar außer für Flieger. Frost friert es zu.' },
  I: { n: 'Eis', d: 'Zugefrorenes Wasser, frei begehbar – taut nach der Schlacht.' },
  S: { n: 'Sumpf', d: 'Bremst stark, −2 Initiative, −1 Rüstung.' },
  X: { n: 'Schanze', d: '+2 Rüstung für Einheiten darin.' },
  A: { n: 'Asche', d: 'Verbrannter Wald, offenes Gelände.' },
  L: { n: 'Lava', d: '2 Schaden alle 2 Sekunden.' },
  G: {
    n: 'Geröll',
    d: 'Bremst Reiterei und Kriegsgerät stark (×0,5), Fußvolk leicht. Reiterei verliert hier den Sturmangriff.'
  },
  U: {
    n: 'Ruinen',
    d: 'Deckung: Fernkampf −⅓, +1 Rüstung. Die Formation lockert sich (Dichte −1), bremst leicht.'
  },
  V: {
    n: 'Dorf',
    d: 'Häuser: halber Fernkampfschaden, +1 Rüstung, nur aus 8 Schritt Nähe zu sehen. Reiterei kann nicht hineinstürmen und kommt nur langsam voran.'
  },
  K: {
    n: 'Felder',
    d: 'Offen, aber hohes Korn: Einheiten darin sind erst ab 15 Schritt zu sehen. Feuer brennt sie ab.'
  },
  E: {
    n: 'Hecken',
    d: 'Hindernis: das Überqueren kostet Zeit. Wer an einer Hecke steht, hat +1 Rüstung gegen Fernkampf, und Angreifer verlieren ihren Sturmangriff.'
  }
};
/* Geländecodes im Raster R.ter */
const TC = {
  plain: 0,
  forest: 1,
  swamp: 2,
  lava: 3,
  ash: 4,
  rubble: 5,
  ruins: 6,
  village: 7,
  field: 8,
  hedge: 9
};
const WX = {
  klar: { n: 'Klar', d: 'keine Besonderheit', w: 40 },
  regen: { n: 'Regen', d: 'Fernkampf −1 Schaden, nichts brennt', w: 15 },
  nebel: { n: 'Nebel', d: 'Sicht −10', w: 15 },
  sturm: { n: 'Sturm', d: 'Reichweite −10', w: 15 },
  frost: { n: 'Frost', d: 'Gewässer sind zugefroren', w: 15 }
};
/* Kartenhilfen (Koordinaten im 80×100-Raster): Spiegelpaare um die Mitte (40|50) – damit jede Karte punktsymmetrisch und fair bleibt */
const mir = (...a) => a.flatMap(v => [v, [80 - v[0], 100 - v[1], ...v.slice(2)]]),
  mirL = (...a) => a.flatMap(v => [v, [80 - v[0], 100 - v[1], 80 - v[2], 100 - v[3]]]),
  mirM = (...a) => a.flatMap(([k, x, y, z, r = 0]) => [
    [k, x, y, z, r],
    [k, 80 - x, 100 - y, z, r + 180]
  ]),
  /* Fluss vom Rand bis zur Mitte angeben, die zweite Hälfte entsteht gespiegelt */
  riv = (w, ...h) => ({ w, p: [...h, ...h.slice(0, -1).reverse().map(([x, y, d]) => [80 - x, 100 - y, d])] }),
  /* Flussring um eine Insel, Furten an vier gegenüberliegenden Stellen */
  mring = (cx, cy, r, n, w) => ({
    w,
    p: [...Array(n + 1)].map((_, k) => {
      const a = (k * 2 * Math.PI) / n;
      return [cx + Math.cos(a) * r, cy + Math.sin(a) * r * 1.15, k % 4 === 0 ? 0.3 : 1.6];
    })
  });
const MAPS = [
  {
    n: 'Furt am Weißen Fluss',
    hills: [
      [40, 10, 10, 1.2],
      [40, 90, 10, 1.2]
    ],
    forest: [
      [10, 24, 7],
      [70, 24, 7],
      [10, 76, 7],
      [70, 76, 7],
      [30, 36, 4],
      [50, 64, 4]
    ],
    rivers: [
      {
        w: 9,
        p: [
          [-2, 47, 2],
          [8, 50, 2],
          [10.5, 50.5, 0.55],
          [14, 51, 0.3],
          [21, 50, 0.3],
          [24.5, 49, 0.55],
          [27.5, 48, 2],
          [36, 51, 2],
          [39, 52, 1],
          [45, 51, 1],
          [49, 49, 2],
          [56, 50, 2],
          [58.5, 51, 0.55],
          [61, 52, 0.3],
          [68, 51, 0.3],
          [70.5, 50, 0.55],
          [74, 49, 2],
          [82, 51, 2]
        ]
      }
    ]
  },
  {
    n: 'Waldpass',
    hills: [
      [40, 22, 9, 1.1],
      [40, 78, 9, 1.1]
    ],
    forest: [
      [2, 28, 13],
      [78, 28, 13],
      [2, 72, 13],
      [78, 72, 13],
      [-2, 50, 11],
      [82, 50, 11],
      [40, 50, 7]
    ],
    rivers: [
      {
        w: 5,
        p: [
          [20, -2, 0.5],
          [25, 30, 0.6],
          [22, 60, 0.6],
          [28, 102, 0.5]
        ]
      }
    ]
  },
  {
    n: 'Hochland',
    hills: [
      [15, 16, 10, 1.3],
      [65, 84, 10, 1.3],
      [65, 16, 10, 1.3],
      [15, 84, 10, 1.3],
      [40, 34, 9, 1.4],
      [40, 66, 9, 1.4],
      [18, 54, 8, 1.2],
      [62, 46, 8, 1.2]
    ],
    forest: [
      [6, 40, 6],
      [74, 60, 6]
    ],
    lakes: [[40, 50, 8, 5, 2]]
  },
  {
    n: 'Sumpfebene',
    hills: [
      [10, 10, 7, 0.9],
      [70, 90, 7, 0.9]
    ],
    swamp: [
      [40, 50, 15],
      [12, 45, 8],
      [68, 55, 8]
    ],
    forest: [
      [40, 27, 6],
      [40, 73, 6],
      [70, 30, 5],
      [10, 70, 5]
    ],
    lakes: [
      [24, 50, 4, 3, 1.6],
      [56, 50, 4, 3, 1.6]
    ]
  },
  {
    n: 'Steppe',
    hills: [
      [30, 20, 7, 1],
      [50, 80, 7, 1],
      [62, 40, 6, 1],
      [18, 60, 6, 1]
    ],
    swamp: [
      [64, 28, 5],
      [16, 72, 5]
    ],
    rivers: [
      {
        w: 4,
        p: [
          [-2, 45, 0.5],
          [20, 51, 0.6],
          [33, 50, 0.3],
          [47, 50, 0.3],
          [60, 48, 0.6],
          [82, 55, 0.5]
        ]
      }
    ]
  },
  {
    n: 'Bergfeste',
    hills: [
      [8, 8, 9, 1.3],
      [72, 8, 9, 1.3],
      [8, 92, 9, 1.3],
      [72, 92, 9, 1.3]
    ],
    forest: [
      [20, 30, 5],
      [60, 70, 5],
      [20, 70, 5],
      [60, 30, 5]
    ],
    rivers: [
      {
        w: 8,
        p: [
          [40, -2, 2],
          [41, 30, 2],
          [40, 42, 0.3],
          [40, 58, 0.3],
          [39, 70, 2],
          [40, 102, 2]
        ]
      }
    ]
  },
  /* Paket 3: neue Karten mit Dorf, Feldern, Hecken, Ruinen und Geröll (punktsymmetrisch, damit fair) */
  {
    n: 'Dorf am Kreuzweg',
    hills: [
      [40, 25, 8, 1],
      [40, 75, 8, 1]
    ],
    village: [[40, 50, 9]],
    fields: [
      [16, 40, 16, 10],
      [64, 60, 16, 10],
      [16, 60, 14, 9],
      [64, 40, 14, 9]
    ],
    hedges: [
      [8, 34, 24, 34],
      [72, 66, 56, 66],
      [8, 66, 22, 66],
      [72, 34, 58, 34],
      [25, 42, 25, 56],
      [55, 58, 55, 44]
    ],
    forest: [
      [70, 22, 6],
      [10, 78, 6]
    ]
  },
  {
    n: 'Alte Ruinen',
    hills: [[40, 50, 11, 1.1]],
    ruins: [
      [40, 50, 10],
      [14, 38, 5],
      [66, 62, 5]
    ],
    rubble: [
      [27, 46, 5],
      [53, 54, 5],
      [62, 30, 5],
      [18, 70, 5]
    ],
    forest: [
      [8, 20, 7],
      [72, 80, 7]
    ],
    swamp: [
      [66, 40, 5],
      [14, 60, 5]
    ]
  },
  {
    n: 'Heckenland',
    fields: [
      [20, 45, 18, 12],
      [60, 55, 18, 12],
      [20, 58, 16, 8],
      [60, 42, 16, 8]
    ],
    hedges: [
      [4, 38, 30, 38],
      [76, 62, 50, 62],
      [10, 51, 28, 51],
      [70, 49, 52, 49],
      [34, 36, 34, 48],
      [46, 64, 46, 52],
      [54, 40, 76, 40],
      [26, 60, 4, 60]
    ],
    village: [
      [70, 46, 5],
      [10, 54, 5]
    ],
    forest: [[40, 50, 4]]
  },
  {
    n: 'Geröllhang',
    hills: [
      [18, 50, 14, 1.4],
      [62, 50, 14, 1.4]
    ],
    rubble: [
      [18, 44, 8],
      [62, 56, 8],
      [28, 34, 5],
      [52, 66, 5]
    ],
    forest: [
      [40, 40, 5],
      [40, 60, 5]
    ],
    ruins: [
      [72, 28, 4],
      [8, 72, 4]
    ]
  },
  {
    n: 'Kornfelder am Fluss',
    rivers: [
      {
        w: 8,
        p: [
          [-2, 50, 2],
          [24, 51, 2],
          [29.5, 50.5, 0.55],
          [34, 50, 0.3],
          [46, 50, 0.3],
          [50.5, 49.5, 0.55],
          [56, 49, 2],
          [82, 50, 2]
        ]
      }
    ],
    fields: [
      [14, 36, 18, 12],
      [66, 64, 18, 12],
      [14, 64, 16, 10],
      [66, 36, 16, 10]
    ],
    village: [
      [40, 40, 5],
      [40, 60, 5]
    ],
    hedges: [
      [24, 30, 24, 42],
      [56, 70, 56, 58]
    ],
    forest: [
      [70, 22, 5],
      [10, 78, 5]
    ]
  },
  {
    n: 'Trümmerfeste',
    hills: [[40, 50, 10, 1]],
    ruins: [
      [40, 44, 7],
      [40, 56, 7]
    ],
    rubble: [
      [24, 50, 6],
      [56, 50, 6]
    ],
    swamp: [
      [10, 40, 6],
      [70, 60, 6]
    ],
    forest: [
      [70, 30, 6],
      [10, 70, 6]
    ],
    hedges: [
      [20, 30, 32, 30],
      [60, 70, 48, 70]
    ]
  },
  /* Paket 4: unregelmäßige Hügel und Höhenzüge ([x, y, r, Höhe, Streckung, Winkel°]) und eigene Biome (bio) */
  {
    n: 'Schneepass',
    bio: 'winter',
    hills: [
      [20, 30, 7, 1.3, 2.6, 25],
      [60, 70, 7, 1.3, 2.6, 25],
      [62, 22, 6, 1.1, 1.6, -40],
      [18, 78, 6, 1.1, 1.6, -40]
    ],
    forest: [
      [8, 50, 7],
      [72, 50, 7],
      [38, 20, 5],
      [42, 80, 5]
    ],
    lakes: [[40, 50, 7, 4, 1.4]]
  },
  {
    n: 'Oase',
    bio: 'wueste',
    hills: [
      [15, 25, 8, 0.9, 2.4, -20],
      [65, 75, 8, 0.9, 2.4, -20],
      [64, 28, 7, 1.1, 1.8, 35],
      [16, 72, 7, 1.1, 1.8, 35]
    ],
    lakes: [[40, 50, 6, 5, 1.8]],
    forest: [
      [33, 44, 4],
      [47, 56, 4],
      [47, 43, 3],
      [33, 57, 3]
    ],
    rubble: [
      [10, 45, 4],
      [70, 55, 4]
    ],
    ruins: [
      [72, 40, 4],
      [8, 60, 4]
    ]
  },
  {
    n: 'Herbstwald',
    bio: 'herbst',
    hills: [
      [40, 22, 7, 1.2, 2.8, 8],
      [40, 78, 7, 1.2, 2.8, 8]
    ],
    forest: [
      [12, 30, 8],
      [68, 70, 8],
      [30, 47, 5],
      [50, 53, 5],
      [70, 25, 6],
      [10, 75, 6]
    ],
    rivers: [
      {
        w: 5,
        p: [
          [-2, 40, 0.5],
          [20, 46, 0.6],
          [34, 50, 0.3],
          [46, 50, 0.3],
          [60, 54, 0.6],
          [82, 60, 0.5]
        ]
      }
    ],
    village: [
      [58, 36, 4],
      [22, 64, 4]
    ]
  },
  {
    n: 'Heidemoor',
    bio: 'heide',
    hills: [
      [12, 22, 8, 1, 1.5, 60],
      [68, 78, 8, 1, 1.5, 60],
      [62, 44, 6, 1, 1.4, -30],
      [18, 56, 6, 1, 1.4, -30]
    ],
    swamp: [
      [24, 42, 7],
      [56, 58, 7],
      [40, 30, 4],
      [40, 70, 4]
    ],
    ruins: [[40, 50, 5]],
    rubble: [
      [70, 30, 4],
      [10, 70, 4]
    ],
    forest: [
      [8, 36, 4],
      [72, 64, 4]
    ]
  },
  {
    n: 'Gratweg',
    hills: [
      [14, 50, 7, 1.2, 3, 80],
      [66, 50, 7, 1.2, 3, 80],
      [40, 30, 5, 1, 2.2, -30],
      [40, 70, 5, 1, 2.2, -30]
    ],
    forest: [
      [40, 50, 5],
      [26, 18, 5],
      [54, 82, 5]
    ]
  },
  /* Paket 5: Wahrzeichen (marks: [Art, x, y, Größe, Drehung°]) – Bild in paintMarks, Wirkung über das Gelände darunter */
  {
    n: 'Sonnentempel',
    bio: 'wueste',
    d: 'Ein halb versandeter Säulentempel beherrscht die Mitte – wer ihn hält, steht in Deckung. Auf zwei Dünenkämmen wachen uralte Obelisken über das Feld.',
    marks: [
      ['tempel', 40, 50, 9, 0],
      ['obelisk', 16, 28, 3],
      ['obelisk', 64, 72, 3]
    ],
    hills: [
      [16, 28, 8, 1, 2.2, -15],
      [64, 72, 8, 1, 2.2, -15]
    ],
    rubble: [
      [28, 40, 4],
      [52, 60, 4]
    ],
    forest: [
      [70, 32, 3],
      [10, 68, 3]
    ]
  },
  {
    n: 'Steinkreis',
    bio: 'heide',
    d: 'Mitten im Moor steht ein Ring aus Menhiren, älter als jedes Volk. Zwischen den Steinen findet man Deckung, ringsum lauern Sümpfe.',
    marks: [['steinkreis', 40, 50, 9]],
    swamp: [
      [18, 36, 6],
      [62, 64, 6]
    ],
    hills: [
      [62, 26, 7, 1, 1.8, 40],
      [18, 74, 7, 1, 1.8, 40]
    ],
    forest: [
      [10, 52, 4],
      [70, 48, 4]
    ]
  },
  {
    n: 'Weltenbaum',
    d: 'Ein gewaltiger Baum, dessen Krone das halbe Feld beschattet. Unter ihm sieht niemand weit – ideal für einen Hinterhalt, tödlich für Reiterei.',
    marks: [['riesenbaum', 40, 50, 10]],
    hills: [
      [14, 30, 6, 1.1, 2, 30],
      [66, 70, 6, 1.1, 2, 30]
    ],
    forest: [
      [70, 32, 4],
      [10, 68, 4]
    ],
    lakes: [
      [20, 52, 3, 2.5, 1.4],
      [60, 48, 3, 2.5, 1.4]
    ]
  },
  {
    n: 'Gefallener Koloss',
    bio: 'herbst',
    d: 'Die gestürzte Statue eines vergessenen Königs liegt quer über dem Schlachtfeld. Ihre Trümmer teilen das Feld in zwei Flügel.',
    marks: [['koloss', 40, 50, 9, -25]],
    rubble: [
      [29, 41, 4],
      [51, 59, 4]
    ],
    hills: [
      [14, 22, 8, 1.1, 1.6, 0],
      [66, 78, 8, 1.1, 1.6, 0]
    ],
    forest: [
      [70, 40, 5],
      [10, 60, 5]
    ]
  },
  {
    n: 'Wachtürme',
    bio: 'winter',
    d: 'Zwei verfallene Wachtürme krönen verschneite Grate. Zwischen ihnen liegt ein schmaler See – bei Frost eine Brücke aus Eis.',
    marks: [
      ['turm', 24, 30, 4],
      ['turm', 56, 70, 4]
    ],
    hills: [
      [24, 30, 7, 1.3, 2.4, -10],
      [56, 70, 7, 1.3, 2.4, -10]
    ],
    lakes: [[40, 50, 9, 3, 1.6]],
    forest: [
      [70, 30, 5],
      [10, 70, 5]
    ]
  },
  {
    n: 'Stufenpyramide',
    d: 'Eine überwucherte Stufenpyramide ragt aus dem Wald. Ihre Terrassen sind die höchste Anhöhe weit und breit – Fernkämpfer lieben sie.',
    marks: [['pyramide', 40, 50, 10]],
    forest: [
      [18, 40, 7],
      [62, 60, 7],
      [10, 22, 5],
      [70, 78, 5]
    ],
    swamp: [
      [62, 36, 5],
      [18, 64, 5]
    ]
  },
  /* Paket 6: 27 weitere Karten (Spiegelpaare über mir/mirM/riv, damit alles punktsymmetrisch bleibt) */
  {
    n: 'Vulkanschlund',
    bio: 'asche',
    d: 'Aus Rissen in der Erde quillt Lava, ringsum liegt Asche. Wer in die Glut gedrängt wird, verbrennt – Manöver hier wollen gut überlegt sein.',
    lava: [[40, 50, 4], ...mir([30, 38, 2.5])],
    ash: mir([22, 46, 7], [52, 30, 5]),
    hills: mir([14, 24, 7, 1.2, 1.8, 30], [62, 40, 5, 1, 1.5, -20]),
    rubble: mir([46, 40, 4])
  },
  {
    n: 'Mühlenhügel',
    d: 'Auf einer sanften Kuppe dreht sich eine Windmühle über reifen Feldern. Hecken teilen das Land in Parzellen.',
    marks: [['muehle', 40, 50, 6]],
    hills: [[40, 50, 9, 1, 1.4, 70]],
    fields: mir([18, 40, 16, 10], [24, 60, 12, 8]),
    hedges: mirL([10, 34, 28, 34], [32, 64, 32, 74]),
    forest: mir([70, 24, 5])
  },
  {
    n: 'Alter Friedhof',
    bio: 'heide',
    d: 'Ein ummauerter Friedhof mit Kapelle liegt im Nebelmoor. Grabsteine bieten Deckung, doch zwischen den Sümpfen ist wenig Platz.',
    marks: [['friedhof', 40, 50, 8, 0]],
    swamp: mir([20, 40, 6], [60, 30, 5]),
    forest: mir([10, 60, 6], [30, 22, 4]),
    hills: mir([66, 66, 6, 1, 1.6, 20])
  },
  {
    n: 'Kristallhöhen',
    bio: 'winter',
    d: 'Auf zwei Eiskuppen wachsen leuchtende Kristallfelsen aus dem Boden. Dazwischen glitzern zwei gefrorene Seen.',
    marks: mirM(['kristall', 24, 34, 5]),
    hills: mir([24, 34, 8, 1.3, 1.6, 50]),
    lakes: mir([56, 38, 5, 3, 1.4]),
    forest: mir([8, 56, 5], [66, 20, 4])
  },
  {
    n: 'Drachenhort',
    bio: 'asche',
    d: 'Der gewaltige Schädel eines Drachen liegt in einer Aschesenke. Seine Knochen bieten Deckung, die verbrannte Erde ringsum keine.',
    marks: [['drachenschaedel', 40, 50, 9, 90]],
    ash: [[40, 50, 14], ...mir([18, 30, 6])],
    rubble: mir([26, 58, 4], [66, 36, 4]),
    hills: mir([12, 74, 7, 1.1, 1.8, -30])
  },
  {
    n: 'Schreinwald',
    bio: 'herbst',
    d: 'Zwei alte Schreine stehen in lichten Herbstwäldern zu beiden Seiten eines Baches. Wer den Wald beherrscht, beherrscht die Flanken.',
    marks: mirM(['schrein', 18, 40, 4, 0]),
    forest: mir([18, 40, 9], [34, 24, 5]),
    rivers: [riv(4, [40, -2, 0.5], [44, 20, 0.6], [38, 36, 0.6], [40, 50, 0.3])],
    hills: mir([64, 30, 6, 1, 1.8, 10])
  },
  {
    n: 'Zwei Flüsse',
    d: 'Zwei Flüsse durchziehen das Feld, jeder mit nur einer Furt. Wer schnell übersetzt, kann den Gegner zwischen beiden Ufern fangen.',
    rivers: [
      { w: 6, p: [[-2, 36, 2], [20, 37, 2], [26, 37, 0.3], [32, 37, 0.3], [38, 36, 2], [82, 35, 2]] },
      { w: 6, p: [[-2, 65, 2], [42, 64, 2], [48, 63, 0.3], [54, 63, 0.3], [60, 63, 2], [82, 64, 2]] }
    ],
    forest: mir([12, 50, 5], [64, 22, 4]),
    hills: mir([40, 24, 6, 1, 1.6, 0])
  },
  {
    n: 'Seenplatte',
    d: 'Ein Dutzend kleiner Seen zersplittert das Feld in schmale Landbrücken. Große Regimenter tun sich schwer, Plänkler fühlen sich wohl.',
    lakes: [[40, 50, 4, 3, 1.6], ...mir([24, 40, 4, 3, 1.6], [54, 36, 3, 4, 1.6], [16, 58, 3, 3, 1.4], [32, 26, 3, 2.5, 1.4])],
    forest: mir([66, 54, 4], [8, 30, 4]),
    hills: mir([46, 22, 5, 1, 1.4, 60])
  },
  {
    n: 'Flussinsel',
    d: 'Ein Flussring umschließt eine bewaldete Insel. Nur über vier Furten gelangt man hinüber – die Insel ist eine natürliche Festung.',
    rivers: [mring(40, 50, 15, 16, 5)],
    forest: [[40, 50, 5]],
    hills: [[40, 50, 7, 1, 1, 0]],
    village: mir([14, 30, 4])
  },
  {
    n: 'Schlucht',
    bio: 'wueste',
    d: 'Zwei lange Felswände bilden eine Schlucht. Durch ihre Mitte führt der einzige schnelle Weg – von den Rändern aus beschießt man ihn mühelos.',
    hills: mir([22, 50, 7, 1.4, 4, 88]),
    rubble: mir([30, 32, 4], [14, 70, 4]),
    ruins: mir([40, 28, 3])
  },
  {
    n: 'Gletscherzunge',
    bio: 'winter',
    d: 'Eine Gletscherzunge hat Grate und Rinnen ins Eis geschliffen. Schmelzwasserseen liegen zwischen den Höhen.',
    hills: mir([28, 30, 6, 1.2, 3, -35], [58, 46, 5, 1.1, 2.5, -35]),
    lakes: mir([16, 48, 4, 3, 1.4]),
    forest: mir([66, 22, 4])
  },
  {
    n: 'Teufelsmoor',
    bio: 'heide',
    d: 'Fast das ganze Feld ist Moor. Nur wenige feste Pfade führen hindurch, an ihrem Kreuzungspunkt steht eine Ruine.',
    swamp: [[40, 50, 9], ...mir([18, 34, 9], [58, 30, 7], [16, 58, 6])],
    ruins: [[40, 50, 3]],
    forest: mir([70, 50, 4])
  },
  {
    n: 'Königsweg',
    d: 'Eine alte Handelsstraße verbindet drei Weiler. Felder und Hecken säumen den Weg, auf dem die Heere aufeinandertreffen.',
    village: [[40, 50, 5], ...mir([40, 32, 4])],
    fields: mir([22, 44, 12, 10], [58, 34, 10, 8]),
    hedges: mirL([14, 38, 30, 38], [50, 26, 50, 38]),
    forest: mir([8, 60, 5])
  },
  {
    n: 'Grenzfeste',
    d: 'Eine geschleifte Grenzfestung liegt quer über dem Feld. Zwei Turmruinen markieren die alten Tore.',
    ruins: mir([28, 50, 5], [52, 50, 5]),
    marks: mirM(['turm', 16, 50, 4]),
    rubble: mir([40, 38, 4]),
    hills: mir([16, 50, 6, 1, 1.4, 0]),
    forest: mir([66, 24, 5])
  },
  {
    n: 'Herbstmarkt',
    bio: 'herbst',
    d: 'Ein Marktflecken mit zwei Mühlen im goldenen Herbst. Zwischen Feldern und Gärten gibt es überall Deckung – und überall Engpässe.',
    village: [[40, 50, 7]],
    marks: mirM(['muehle', 20, 36, 4]),
    fields: mir([18, 54, 12, 10], [56, 30, 12, 8]),
    forest: mir([8, 24, 5])
  },
  {
    n: 'Dünenmeer',
    bio: 'wueste',
    d: 'Endlose Dünenkämme ziehen sich schräg über das Feld. Jeder Kamm ist eine kleine Anhöhe, jede Senke ein toter Winkel.',
    hills: [[40, 50, 6, 0.9, 2.6, -25], ...mir([20, 34, 6, 0.9, 2.6, -25], [56, 26, 5, 0.9, 2.4, -25], [8, 54, 5, 0.9, 2, -25])]
  },
  {
    n: 'Schlangenfluss',
    d: 'Ein Fluss windet sich in engen Schleifen über das Feld. Mehrere Furten erlauben Übergänge – aber nie dort, wo man sie braucht.',
    rivers: [riv(5, [-2, 22, 1.6], [16, 30, 1.6], [24, 46, 0.3], [14, 58, 1.6], [26, 66, 1.6], [40, 50, 0.3])],
    forest: mir([60, 22, 5], [8, 42, 4]),
    hills: mir([36, 30, 5, 1, 1.6, 20])
  },
  {
    n: 'Nebelhain',
    bio: 'heide',
    d: 'Verstreute Haine und ein verlassener Schrein im Nebel. Sicht ist hier ein kostbares Gut.',
    marks: [['schrein', 40, 50, 4, 0]],
    forest: mir([20, 30, 5], [56, 36, 4], [14, 54, 4], [34, 64, 3]),
    swamp: mir([66, 24, 4])
  },
  {
    n: 'Bärenwald',
    bio: 'winter',
    d: 'Ein tief verschneiter Nadelwald mit wenigen Lichtungen. Reiterei kommt kaum voran, Bogenschützen finden kaum Ziele.',
    forest: [[40, 50, 6], ...mir([16, 34, 9], [54, 26, 7], [10, 60, 6])],
    hills: mir([30, 38, 4, 1, 1.4, 0])
  },
  {
    n: 'Aschefeld',
    bio: 'asche',
    d: 'Ein ausgebranntes Dorf in einer Ebene aus Asche. Hier und da glimmt noch Glut im Boden.',
    ruins: [[40, 50, 6], ...mir([22, 36, 3])],
    ash: mir([30, 44, 10], [60, 28, 6]),
    lava: mir([18, 60, 1.6]),
    hills: mir([64, 44, 5, 1, 1.4, 45])
  },
  {
    n: 'Zwillingspyramiden',
    d: 'Zwei Stufenpyramiden stehen sich am Waldrand gegenüber. Wer seine Pyramide hält und die gegnerische nimmt, sieht das ganze Feld.',
    marks: mirM(['pyramide', 24, 38, 7]),
    forest: mir([8, 56, 6], [44, 26, 4]),
    swamp: mir([60, 44, 4])
  },
  {
    n: 'Riesengrab',
    bio: 'herbst',
    d: 'Ein Friedhof der Riesen: zwei Obelisken bewachen ein altes Gräberfeld unter rotem Laub.',
    marks: [['friedhof', 40, 50, 7, 90], ...mirM(['obelisk', 26, 34, 3])],
    forest: mir([10, 30, 6], [64, 38, 4]),
    hills: mir([26, 34, 5, 1, 1.4, 0])
  },
  {
    n: 'Hohe Mauer',
    d: 'Die Reste einer endlosen Mauer ziehen sich quer über das Feld, unterbrochen von Lücken. Wer eine Lücke hält, hält den Weg.',
    ruins: mir([6, 50, 3], [18, 50, 3], [30, 50, 3]),
    marks: mirM(['turm', 24, 50, 3]),
    forest: mir([60, 28, 5]),
    hills: mir([40, 30, 5, 1, 1.8, 0])
  },
  {
    n: 'Sumpfdorf',
    bio: 'heide',
    d: 'Ein Pfahldorf mitten im Sumpf. Seine Häuser sind die einzigen festen Inseln weit und breit.',
    village: [[40, 50, 5]],
    swamp: [[40, 50, 12], ...mir([16, 36, 6])],
    forest: mir([66, 30, 5]),
    hills: mir([14, 66, 5, 1, 1.4, 0])
  },
  {
    n: 'Kreuzfurt',
    d: 'Zwei Flüsse kreuzen sich in der Mitte des Feldes – genau dort, wo die einzige seichte Stelle liegt.',
    rivers: [
      { w: 6, p: [[-2, 26, 2], [30, 44, 2], [36, 48, 0.3], [44, 52, 0.3], [50, 56, 2], [82, 74, 2]] },
      { w: 6, p: [[82, 26, 2], [50, 44, 2], [44, 48, 0.3], [36, 52, 0.3], [30, 56, 2], [-2, 74, 2]] }
    ],
    forest: mir([40, 26, 5]),
    hills: mir([12, 50, 6, 1, 1.4, 90])
  },
  {
    n: 'Wüstenfeste',
    bio: 'wueste',
    d: 'Eine Lehmfestung bewacht zwei Brunnen in der Wüste. Wer das Wasser hält, hält die Stellung.',
    ruins: [[40, 50, 7]],
    lakes: mir([20, 36, 3, 2.5, 1.4]),
    forest: mir([24, 32, 3]),
    hills: mir([62, 28, 6, 1, 2, -10]),
    rubble: mir([50, 64, 4])
  },
  {
    n: 'Winterlager',
    bio: 'winter',
    d: 'Zwei verschneite Weiler mit Mühle an einem zugefrorenen Fluss. Bei Tauwetter trennt der Fluss die Heere, bei Frost verbindet er sie.',
    village: mir([22, 38, 5]),
    marks: mirM(['muehle', 32, 30, 3]),
    rivers: [riv(6, [-2, 50, 1.6], [20, 50, 1.6], [30, 49, 0.4], [40, 50, 0.4])],
    forest: mir([66, 30, 5])
  },
  /* Paket 7: 25 unsymmetrische Karten (asym: die Seiten sind verschieden – die Vorschau weist darauf hin) */
  {
    n: 'Bergsturz',
    asym: 1,
    d: 'Ein Bergsturz hat einen Grat schräg über das Feld gelegt, ein Geröllfächer liegt zu seinen Füßen. Eine Seite steht im Schatten des Hangs, die andere hat freie Bahn.',
    hills: [[30, 34, 8, 1.5, 3, -30]],
    rubble: [[42, 46, 7], [50, 52, 5], [36, 54, 4]],
    forest: [[66, 70, 6], [12, 66, 4]]
  },
  {
    n: 'Ufermarsch',
    asym: 1,
    d: 'Ein Fluss zieht an einer Flanke entlang, an seinem Ufer liegt sumpfiges Marschland. Auf der anderen Flanke ist der Boden fest und offen.',
    rivers: [{ w: 7, p: [[14, -2, 2], [12, 30, 2], [14, 48, 0.3], [11, 56, 0.3], [13, 70, 2], [16, 102, 2]] }],
    swamp: [[24, 36, 6], [22, 62, 5]],
    hills: [[60, 50, 6, 1, 1.8, 90]],
    forest: [[70, 26, 4]]
  },
  {
    n: 'Klippenrand',
    asym: 1,
    bio: 'wueste',
    d: 'Eine lange Felskante zieht sich durch ein Drittel des Feldes. Wer oben steht, überblickt die offene Ebene darunter – wer unten steht, muss hinauf.',
    hills: [[22, 34, 7, 1.4, 3.2, 5], [60, 34, 7, 1.4, 2.6, -5]],
    rubble: [[40, 40, 4], [16, 44, 3]],
    ruins: [[60, 30, 3]]
  },
  {
    n: 'Einsamer Riese',
    asym: 1,
    d: 'Ein einzelner hoher Hügel auf der einen Seite, ein gewaltiger Baum auf der anderen. Höhe gegen Deckung – was wiegt mehr?',
    hills: [[22, 38, 10, 1.5, 1.3, 20]],
    marks: [['riesenbaum', 56, 62, 8]],
    forest: [[70, 34, 4]],
    lakes: [[44, 30, 3, 2, 1.4]]
  },
  {
    n: 'Verbrannte Erde',
    asym: 1,
    bio: 'asche',
    d: 'Ein Waldbrand hat die halbe Ebene in Asche gelegt. Auf der einen Seite stehen noch dichte Wälder, die andere ist kahl und offen.',
    ash: [[56, 40, 12], [62, 64, 9], [40, 50, 6]],
    forest: [[14, 34, 8], [20, 62, 7], [8, 50, 5]],
    lava: [[60, 46, 1.6]],
    hills: [[38, 26, 5, 1, 1.6, 0]]
  },
  {
    n: 'Fischerdorf',
    asym: 1,
    d: 'Ein großer See nimmt eine Flanke ein, an seinem Ufer liegt ein Fischerdorf. Die andere Flanke ist offenes Weideland mit einer Kuppe.',
    lakes: [[18, 50, 10, 14, 2]],
    village: [[32, 42, 5]],
    hedges: [[34, 58, 44, 58]],
    hills: [[62, 60, 7, 1.1, 1.6, 40]],
    forest: [[66, 28, 4]]
  },
  {
    n: 'Waldrand',
    asym: 1,
    bio: 'herbst',
    d: 'Ein dichter Herbstwald bedeckt eine Hälfte des Feldes, die andere ist offenes Land. Schützen im Wald, Reiter auf der Ebene.',
    forest: [[10, 30, 10], [14, 56, 10], [8, 78, 6], [26, 44, 5]],
    hills: [[58, 40, 6, 1, 2, 60]],
    village: [[62, 66, 4]]
  },
  {
    n: 'Krater',
    asym: 1,
    bio: 'asche',
    d: 'Ein Meteoritenkrater mit Ringwall und Glutsee liegt abseits der Mitte. Sein Rand ist die beste Anhöhe des Feldes.',
    hills: [[50, 40, 4, 1.1, 2.6, 0], [58, 50, 4, 1.1, 2.6, 90], [50, 60, 4, 1.1, 2.6, 0], [42, 50, 4, 1.1, 2.6, 90]],
    lava: [[50, 50, 3]],
    ash: [[50, 50, 13]],
    rubble: [[20, 34, 5]],
    forest: [[14, 66, 5]]
  },
  {
    n: 'Mondsee',
    asym: 1,
    bio: 'winter',
    d: 'Ein sichelförmiger See schmiegt sich um eine verschneite Kuppe. Bei Frost wird aus dem Hindernis eine Abkürzung.',
    rivers: [{ w: 7, p: [[22, 30, 1.8], [36, 26, 1.8], [50, 30, 1.8], [58, 42, 1.8], [56, 56, 1.8], [46, 64, 1.8]] }],
    hills: [[42, 44, 6, 1.2, 1.2, 0]],
    forest: [[12, 60, 6], [68, 70, 4]]
  },
  {
    n: 'Klosterberg',
    asym: 1,
    bio: 'heide',
    d: 'Ein Kloster thront mit seinem Schrein auf einem Berg an einer Flanke. Unten im Moor ist der Weg dorthin mühsam.',
    hills: [[60, 34, 9, 1.4, 1.5, 30]],
    marks: [['schrein', 60, 32, 4, 30]],
    ruins: [[62, 38, 4]],
    swamp: [[30, 50, 8], [46, 62, 5]],
    forest: [[12, 30, 5]]
  },
  {
    n: 'Holzfällerlager',
    asym: 1,
    bio: 'winter',
    d: 'Ein Holzfällerdorf mitten im Winterwald. Gerodete Schneisen bieten die einzigen offenen Wege.',
    forest: [[16, 30, 8], [64, 26, 7], [20, 70, 7], [62, 66, 6], [40, 40, 4]],
    village: [[38, 56, 5]],
    rubble: [[48, 64, 3]]
  },
  {
    n: 'Karawanenrast',
    asym: 1,
    bio: 'wueste',
    d: 'Eine Wasserstelle, an der Karawanen rasten, liegt nahe an einer Seite. Zerfallene Gemäuer bieten Schatten, Dünen den Blick.',
    lakes: [[28, 62, 4, 3, 1.6]],
    forest: [[22, 58, 3], [34, 66, 3]],
    ruins: [[40, 56, 4], [56, 36, 4]],
    hills: [[62, 26, 7, 0.9, 2.2, -30], [16, 30, 6, 0.9, 2, 20]]
  },
  {
    n: 'Moorinsel',
    asym: 1,
    bio: 'heide',
    d: 'Ein Hügel ragt wie eine Insel aus dem Moor. Wer ihn erreicht, steht trocken und hoch – wer zu ihm will, watet durch Schlamm.',
    swamp: [[46, 46, 14], [30, 60, 6]],
    hills: [[48, 44, 5, 1.2, 1.2, 0]],
    ruins: [[48, 44, 2]],
    forest: [[12, 26, 5], [70, 70, 4]]
  },
  {
    n: 'Flussdelta',
    asym: 1,
    d: 'Ein Fluss teilt sich in drei Arme, die in seichten Mündungen versickern. Zwischen den Armen liegen schmale Landzungen mit Furten.',
    rivers: [
      { w: 6, p: [[40, -2, 2], [40, 30, 2], [40, 40, 1.6]] },
      { w: 5, p: [[40, 40, 1.6], [24, 56, 0.4], [14, 76, 1.4], [10, 84, 0.2]] },
      { w: 5, p: [[40, 40, 1.6], [40, 62, 0.4], [40, 76, 1.4], [40, 84, 0.2]] },
      { w: 5, p: [[40, 40, 1.6], [58, 56, 0.4], [66, 76, 1.4], [70, 84, 0.2]] }
    ],
    forest: [[14, 30, 5], [66, 28, 5]],
    hills: [[54, 76, 4, 1, 1.4, 0]]
  },
  {
    n: 'Steinbruch',
    asym: 1,
    d: 'Ein aufgelassener Steinbruch mit Halden und Mauerresten. Geröll bremst Reiterei – nur am Rand gibt es festen Boden.',
    rubble: [[30, 40, 9], [46, 52, 7], [26, 60, 5]],
    ruins: [[36, 46, 4]],
    hills: [[18, 46, 6, 1.3, 1.8, 80]],
    forest: [[66, 38, 6]]
  },
  {
    n: 'Drachenpass',
    asym: 1,
    bio: 'asche',
    d: 'Zwischen zwei Felskuppen liegt der Schädel eines Drachen im Pass. Daneben glüht eine Lavaspalte.',
    hills: [[24, 46, 8, 1.4, 1.4, 0], [60, 56, 6, 1.2, 1.6, 30]],
    marks: [['drachenschaedel', 42, 50, 6, 70]],
    lava: [[50, 38, 2]],
    ash: [[44, 50, 9]]
  },
  {
    n: 'Elfenhain',
    asym: 1,
    bio: 'herbst',
    d: 'Auf einer Lichtung im Herbstwald steht ein uralter Steinkreis. Rundum dichter Wald, nur eine Seite liegt offen.',
    marks: [['steinkreis', 38, 46, 6]],
    forest: [[20, 30, 8], [56, 30, 8], [18, 60, 7], [58, 50, 6]],
    hills: [[60, 74, 5, 1, 1.8, 0]]
  },
  {
    n: 'Hirtenland',
    asym: 1,
    bio: 'heide',
    d: 'Viele niedrige Kuppen, wie zufällig über die Heide gestreut. Jede bietet ein wenig Übersicht, keine beherrscht das Feld.',
    hills: [[18, 26, 4, 0.9, 1.4, 20], [44, 30, 5, 0.9, 1.6, -40], [66, 40, 4, 0.9, 1.2, 0], [28, 48, 5, 0.9, 1.8, 70], [52, 58, 4, 0.9, 1.3, 10], [14, 66, 5, 0.9, 1.5, -20], [64, 72, 4, 0.9, 1.6, 50]],
    forest: [[38, 70, 3]]
  },
  {
    n: 'Burghügel',
    asym: 1,
    d: 'Ein Turm wacht auf einem Hügel über einem Dorf. Wer die Burg nimmt, hat Deckung und Höhe zugleich.',
    hills: [[54, 36, 8, 1.3, 1.3, 0]],
    marks: [['turm', 54, 34, 4]],
    ruins: [[50, 40, 3]],
    village: [[34, 56, 6]],
    fields: [[16, 50, 12, 10]],
    forest: [[68, 64, 5]]
  },
  {
    n: 'Eisbrecher',
    asym: 1,
    bio: 'winter',
    d: 'Ein breiter Fluss zieht schräg über das Feld, nur eine Furt führt hinüber. Bei Frost ist er eine einzige Eisfläche.',
    rivers: [{ w: 8, p: [[-2, 30, 2], [26, 42, 2], [34, 46, 0.3], [42, 50, 0.3], [50, 54, 2], [82, 70, 2]] }],
    forest: [[14, 60, 6], [62, 30, 5]],
    hills: [[60, 76, 5, 1.1, 1.6, 20]]
  },
  {
    n: 'Sandsturmebene',
    asym: 1,
    bio: 'wueste',
    d: 'Auf der einen Seite treiben Dünen, auf der anderen ragt ein roter Felsklotz auf. Dazwischen nur Sand.',
    hills: [[18, 30, 5, 0.9, 2.4, -20], [30, 40, 5, 0.9, 2.2, -20], [14, 46, 4, 0.9, 2, -20], [60, 62, 8, 1.5, 1.2, 0]],
    rubble: [[56, 70, 4]]
  },
  {
    n: 'Ruinenstadt',
    asym: 1,
    d: 'Die Trümmer einer versunkenen Stadt sind ungleich über das Feld verteilt – Gassen, Plätze, eingestürzte Türme.',
    ruins: [[24, 36, 5], [40, 44, 6], [56, 38, 4], [30, 58, 4], [52, 62, 5]],
    rubble: [[46, 54, 3], [18, 50, 3]],
    marks: [['turm', 40, 44, 3], ['obelisk', 30, 58, 2]],
    forest: [[68, 52, 4]]
  },
  {
    n: 'Heiliger Hain',
    asym: 1,
    d: 'Ein uralter Baum, ein Schrein und eine heilige Quelle bilden ein Heiligtum am Rand des Feldes.',
    marks: [['riesenbaum', 58, 42, 7], ['schrein', 46, 54, 3, 15]],
    lakes: [[40, 58, 3, 2, 1.4]],
    forest: [[12, 60, 6], [66, 64, 4]],
    hills: [[22, 30, 6, 1.1, 1.6, 30]]
  },
  {
    n: 'Flussbiegung',
    asym: 1,
    bio: 'herbst',
    d: 'Ein Fluss beschreibt eine weite Schleife. Die Seite innerhalb der Biegung ist von drei Seiten durch Wasser geschützt.',
    rivers: [{ w: 6, p: [[-2, 30, 2], [30, 32, 2], [52, 40, 2], [56, 54, 0.3], [46, 66, 2], [20, 70, 2], [-2, 72, 2]] }],
    village: [[26, 50, 4]],
    forest: [[66, 30, 5], [64, 72, 5]],
    hills: [[36, 50, 5, 1, 1.4, 0]]
  },
  {
    n: 'Lavastrom',
    asym: 1,
    bio: 'asche',
    d: 'Ein Lavastrom wälzt sich schräg über das Feld. Nur an erkalteten Stellen kann man ihn queren.',
    lava: [[10, 24, 2.4], [18, 30, 2.4], [26, 36, 2.2], [46, 52, 2.2], [54, 58, 2.4], [62, 64, 2.4], [70, 70, 2.2]],
    ash: [[36, 44, 6], [24, 32, 8], [58, 60, 8]],
    hills: [[60, 30, 6, 1.2, 1.8, 40]],
    rubble: [[20, 64, 5]]
  },
  /* Paket 8: 25 weitere Karten, gemischt symmetrisch und unsymmetrisch; neue Wahrzeichen Portal, Wrack, Brunnen, Statue */
  {
    n: 'Weltentor',
    bio: 'heide',
    d: 'Ein steinernes Portal steht mitten im Moor, in seinem Bogen flimmert fremdes Licht. Ringsum liegen die Trümmer derer, die es bewachten.',
    marks: [['portal', 40, 50, 7, 0]],
    ruins: mir([30, 42, 3]),
    swamp: mir([14, 36, 6], [56, 26, 5]),
    hills: mir([64, 44, 5, 1, 1.6, 30])
  },
  {
    n: 'Gestrandet',
    asym: 1,
    d: 'Ein großes Schiff liegt gekentert am Ufer eines Sees. Sein Rumpf ist die beste Deckung weit und breit – wenn man nah genug herankommt.',
    lakes: [[24, 40, 12, 9, 2]],
    marks: [['wrack', 38, 50, 7, 20]],
    rubble: [[44, 56, 3]],
    forest: [[66, 30, 5], [64, 70, 5]],
    hills: [[54, 64, 5, 1, 1.6, -20]]
  },
  {
    n: 'Marktbrunnen',
    d: 'Ein Städtchen mit großem Marktbrunnen in der Mitte. Gassen, Gärten und Mauern machen jeden Vorstoß zum Häuserkampf.',
    marks: [['brunnen', 40, 50, 4]],
    village: [...mir([32, 42, 5], [48, 40, 4], [26, 52, 4])],
    hedges: mirL([14, 34, 24, 34]),
    fields: mir([12, 60, 10, 8])
  },
  {
    n: 'Heldenstatue',
    bio: 'herbst',
    d: 'Auf einem Hügel erhebt sich die Statue eines längst vergessenen Helden. Wer zu ihren Füßen steht, sieht weit über das herbstliche Land.',
    marks: [['statue', 40, 50, 4, 0]],
    hills: [[40, 50, 8, 1.2, 1.3, 0]],
    forest: mir([14, 30, 7], [62, 40, 4]),
    village: mir([22, 64, 4])
  },
  {
    n: 'Doppeltes Portal',
    bio: 'asche',
    d: 'Zwei Portale stehen sich auf verbrannter Erde gegenüber. Wer sie hält, bewacht die Tore zu einer anderen Welt – und das schwärzeste Feld weit und breit.',
    marks: mirM(['portal', 22, 38, 5, 0]),
    ash: mir([22, 38, 9], [50, 34, 5]),
    lava: mir([34, 56, 1.6]),
    rubble: mir([60, 30, 4])
  },
  {
    n: 'Wrackbucht',
    bio: 'wueste',
    asym: 1,
    d: 'An einer Bucht in der Wüste liegen die Gerippe zweier Schiffe aus einer Zeit, als hier noch Meer war.',
    lakes: [[14, 50, 10, 16, 2]],
    marks: [['wrack', 28, 38, 5, -30], ['wrack', 30, 62, 5, 40]],
    hills: [[58, 40, 7, 1, 2, 70], [62, 66, 5, 0.9, 2, 20]],
    rubble: [[46, 52, 4]]
  },
  {
    n: 'Statuenallee',
    d: 'Eine Allee aus steinernen Wächtern führt quer über das Feld. Zwischen den Statuen gibt es Deckung, auf der Allee freie Bahn.',
    marks: mirM(['statue', 16, 50, 3], ['statue', 28, 50, 3], ['statue', 4, 50, 3]),
    forest: mir([20, 30, 6], [56, 26, 5]),
    hills: [[40, 50, 5, 1, 2.6, 90]]
  },
  {
    n: 'Brunnenhof',
    bio: 'wueste',
    d: 'Ein ummauerter Hof mit tiefem Brunnen – das einzige Wasser im Umkreis. Ruinen und Palmen säumen den Platz.',
    marks: [['brunnen', 40, 50, 4]],
    ruins: mir([32, 44, 4], [48, 44, 3]),
    forest: mir([30, 58, 3]),
    hills: mir([14, 28, 7, 1, 2, -20])
  },
  {
    n: 'Nebelpforte',
    bio: 'winter',
    asym: 1,
    d: 'Hoch auf einem verschneiten Grat steht ein Portal, aus dem eisiger Nebel quillt. Der Weg hinauf ist steil und offen.',
    hills: [[50, 34, 8, 1.5, 2.4, -20]],
    marks: [['portal', 50, 32, 5, -20]],
    forest: [[14, 40, 7], [20, 66, 6], [66, 64, 5]],
    lakes: [[32, 56, 5, 3, 1.4]]
  },
  {
    n: 'Hafenruine',
    asym: 1,
    d: 'Die Reste einer Hafenstadt an einem See: eingestürzte Lagerhäuser, ein Wrack an der Mole, ein alter Leuchtturm.',
    lakes: [[62, 48, 12, 14, 2]],
    ruins: [[44, 40, 5], [46, 58, 4], [36, 50, 3]],
    marks: [['wrack', 52, 64, 5, 60], ['turm', 50, 34, 3]],
    village: [[24, 46, 4]],
    forest: [[12, 70, 5]]
  },
  {
    n: 'Brennende Felder',
    bio: 'asche',
    asym: 1,
    d: 'Ein Teil der Felder steht noch, der Rest ist verbrannt. Glut frisst sich durch das Korn – wer hier zögert, steht bald in den Flammen.',
    fields: [[14, 30, 18, 12], [16, 62, 14, 10]],
    ash: [[52, 42, 10], [56, 64, 8]],
    lava: [[48, 48, 1.4], [60, 58, 1.4]],
    village: [[30, 46, 4]],
    hedges: [[10, 46, 22, 46]]
  },
  {
    n: 'Zwei Brücken',
    d: 'Ein tiefer Fluss, über den nur zwei Furten führen – weit voneinander entfernt. Wer beide hält, diktiert den Kampf.',
    rivers: [riv(8, [-2, 50, 2.2], [14, 50, 0.3], [20, 50, 0.3], [28, 50, 2.2], [40, 50, 2.2])],
    forest: mir([40, 30, 5], [64, 34, 4]),
    village: mir([18, 36, 4])
  },
  {
    n: 'Schwarzer Wald',
    bio: 'asche',
    d: 'Ein toter, schwarzer Wald, in dem nichts mehr wächst. Zwischen den kahlen Stämmen glimmt es noch.',
    forest: [[40, 50, 6], ...mir([18, 34, 8], [56, 28, 6], [14, 60, 6])],
    ash: mir([30, 44, 6]),
    lava: mir([36, 36, 1.2])
  },
  {
    n: 'Hügelgräber',
    bio: 'heide',
    d: 'Ein Feld voller Hügelgräber, unter denen die Fürsten alter Zeiten ruhen. Jeder Grabhügel ist eine kleine Anhöhe.',
    hills: [[40, 50, 4, 1, 1, 0], ...mir([28, 40, 4, 1, 1, 0], [52, 38, 4, 1, 1, 0], [20, 54, 4, 1, 1, 0], [34, 28, 3, 0.9, 1, 0])],
    marks: [['friedhof', 40, 64, 4, 0], ['friedhof', 40, 36, 4, 180]],
    swamp: mir([66, 26, 4])
  },
  {
    n: 'Felsenlabyrinth',
    bio: 'wueste',
    d: 'Rote Felstürme und Geröll bilden ein Labyrinth aus Gängen. Große Formationen zerfallen hier, kleine Trupps sind im Vorteil.',
    hills: mir([22, 40, 4, 1.3, 1.2, 0], [40, 34, 4, 1.3, 1.6, 40], [58, 42, 4, 1.3, 1.2, 0], [30, 54, 3, 1.2, 1.4, -30]),
    rubble: mir([30, 34, 4], [48, 46, 3], [14, 50, 3])
  },
  {
    n: 'Eissee',
    bio: 'winter',
    d: 'Ein großer See füllt die Mitte des Feldes. Bei Tauwetter zwingt er zum Umweg über die Ufer, bei Frost wird er zur Bühne.',
    lakes: [[40, 50, 16, 10, 2]],
    forest: mir([10, 30, 6], [66, 40, 4]),
    hills: mir([20, 70, 5, 1.1, 1.8, 30])
  },
  {
    n: 'Mühlental',
    asym: 1,
    bio: 'herbst',
    d: 'Ein Bach treibt drei Mühlen in einem herbstlichen Tal. Die Mühlen stehen alle auf einer Seite des Wassers.',
    rivers: [{ w: 4, p: [[52, -2, 1.4], [50, 30, 1.4], [46, 46, 0.3], [48, 60, 1.4], [44, 102, 1.4]] }],
    marks: [['muehle', 38, 30, 3], ['muehle', 34, 48, 3], ['muehle', 36, 66, 3]],
    village: [[28, 50, 5]],
    forest: [[66, 36, 6], [64, 64, 6]],
    fields: [[12, 30, 12, 10]]
  },
  {
    n: 'Tempelruinen',
    bio: 'herbst',
    asym: 1,
    d: 'Zwei verfallene Tempel stehen schief zueinander zwischen roten Bäumen. Der größere bietet mehr Deckung, der kleinere den besseren Blick.',
    marks: [['tempel', 28, 40, 7, 10], ['tempel', 54, 62, 5, -20]],
    hills: [[54, 62, 6, 1.1, 1.4, -20]],
    forest: [[60, 30, 6], [16, 64, 6]],
    rubble: [[40, 50, 4]]
  },
  {
    n: 'Bergkloster',
    bio: 'winter',
    asym: 1,
    d: 'Ein Kloster auf einem verschneiten Bergsporn, darunter ein Brunnen im Tal. Die Mönche haben das Feld längst verlassen.',
    hills: [[26, 36, 8, 1.4, 1.8, 30]],
    ruins: [[26, 34, 4]],
    marks: [['schrein', 26, 34, 3, 30], ['brunnen', 52, 60, 3]],
    village: [[56, 62, 4]],
    forest: [[64, 30, 6], [12, 64, 5]]
  },
  {
    n: 'Riesenkreis',
    d: 'Ein gewaltiger Steinkreis umschließt einen alten Baum. Der Ring teilt das Feld in innen und außen.',
    marks: [['steinkreis', 40, 50, 14], ['riesenbaum', 40, 50, 5]],
    forest: mir([12, 30, 5]),
    hills: mir([66, 34, 5, 1, 1.6, 20])
  },
  {
    n: 'Statuengarten',
    bio: 'heide',
    asym: 1,
    d: 'Verstreute Statuen stehen in einer verwilderten Heide, als hätte sie jemand mitten in der Bewegung versteinert.',
    marks: [['statue', 24, 34, 3], ['statue', 50, 40, 3, 40], ['statue', 36, 58, 3, -30], ['statue', 60, 66, 3]],
    forest: [[14, 52, 5], [66, 30, 4]],
    swamp: [[46, 52, 5]]
  },
  {
    n: 'Grenzbach',
    d: 'Ein schmaler Bach mit vielen Furten trennt zwei Weiler. Felder und Hecken begleiten ihn auf beiden Seiten.',
    rivers: [riv(4, [-2, 48, 0.4], [16, 50, 1], [28, 49, 0.3], [40, 50, 1])],
    village: mir([20, 38, 4]),
    fields: mir([40, 36, 12, 8]),
    hedges: mirL([8, 42, 30, 42])
  },
  {
    n: 'Lavafelder',
    bio: 'asche',
    d: 'Erkaltete Lavaströme haben das Land in schwarze Inseln zerteilt, zwischen denen es noch glüht.',
    lava: [[40, 50, 2.6], ...mir([26, 42, 2], [54, 40, 1.8], [18, 56, 1.8], [36, 32, 1.6])],
    ash: [[40, 50, 12], ...mir([20, 30, 6])],
    hills: mir([64, 50, 5, 1.2, 1.4, 0])
  },
  {
    n: 'Oasenkette',
    bio: 'wueste',
    asym: 1,
    d: 'Drei kleine Wasserstellen liegen schräg über die Wüste verteilt, jede mit ein paar Palmen. Dazwischen nur Sand und Sonne.',
    lakes: [[20, 32, 3, 3, 1.4], [42, 50, 4, 3, 1.4], [62, 68, 3, 3, 1.4]],
    forest: [[24, 30, 3], [46, 48, 3], [58, 70, 3]],
    hills: [[60, 30, 6, 0.9, 2.4, -30], [18, 66, 6, 0.9, 2.2, 20]]
  },
  {
    n: 'Portalruinen',
    asym: 1,
    d: 'Ein zerbrochenes Portal, Ruinen einer Magierschule und ein Wald, in dem es nachts leuchtet.',
    marks: [['portal', 54, 40, 5, 25], ['turm', 30, 58, 3]],
    ruins: [[50, 46, 4], [34, 62, 4]],
    forest: [[16, 36, 7], [66, 66, 5]],
    hills: [[22, 70, 5, 1, 1.6, 0]]
  },
  /* Paket 8 (0.18): offene Felder und Waldgürtel. Flache Hügel (Höhe unter 0,5) sind nur Bild: sanft gewellter Boden
     ohne Anhöhen-Wirkung. Wald mit Streckung und Drehung: [x, y, r, Streckung, Drehung] */
  {
    n: 'Offenes Feld',
    d: 'Weites, freies Grasland. Nur zwei Wäldchen an den Rändern und sanfte Bodenwellen – hier entscheidet allein das Heer.',
    forest: mir([4, 42, 4, 1.4, 90]),
    hills: mir([58, 32, 9, 0.2, 2.2, 10], [22, 56, 8, 0.18, 2, -20])
  },
  {
    n: 'Weite Steppe',
    bio: 'steppe',
    d: 'Trockenes, goldenes Gras bis zum Horizont. Ein Tümpel, ein paar Bodenwellen, sonst nichts, was Reiter aufhalten könnte.',
    hills: mir([20, 40, 10, 0.2, 2.6, -10], [58, 44, 9, 0.18, 2, 30], [40, 30, 7, 0.15, 1.6, 0]),
    lakes: mir([72, 30, 2.5, 2, 1.2])
  },
  {
    n: 'Blütenwiese',
    bio: 'bluete',
    d: 'Eine blühende Wiese mit einzelnen Bäumen und einem seichten Bach, den man fast überall durchwaten kann.',
    forest: mir([18, 38, 2.6], [54, 30, 2.4], [68, 44, 2.8], [30, 44, 2.2]),
    rivers: [riv(3.5, [-2, 52, 0.4], [14, 49, 0.45], [28, 51, 0.4], [40, 50, 0.4])],
    hills: mir([60, 22, 8, 0.2, 2, 0])
  },
  {
    n: 'Schneefeld',
    bio: 'winter',
    d: 'Eine offene, verschneite Ebene. Nadelwald säumt die Seiten, in der Mitte liegt nur Schnee unter weitem Himmel.',
    forest: mir([2, 34, 6, 2.4, 90], [8, 62, 3]),
    hills: mir([30, 40, 9, 0.22, 2, 0], [62, 54, 6, 0.18, 1.6, 30])
  },
  {
    n: 'Waldgürtel',
    d: 'Ein langer Waldstreifen zieht sich schräg über das Feld. Drei Lücken führen hindurch – wer sie hält, hält das Feld.',
    forest: mir([14, 56, 6, 2.6, -22]),
    rubble: [[40, 50, 3]],
    hills: mir([60, 24, 6, 1, 1.5, 0]),
    swamp: mir([28, 56, 2.5])
  },
  {
    n: 'Waldlichtung',
    bio: 'herbst',
    d: 'Ein Kampf mitten im Wald: dichte Bäume an beiden Seiten, in der Mitte eine weite Lichtung mit einer alten Eiche.',
    forest: [[40, 50, 3.2], ...mir([4, 32, 8, 2.6, 90], [0, 68, 9, 2, 90], [17, 50, 3.4])],
    hills: mir([50, 34, 6, 0.2, 2, 0])
  },
  {
    n: 'Hügelkette',
    d: 'Eine Kette aus Hügeln riegelt die Mitte ab, mit Sätteln dazwischen. Bewaldete Hänge bieten Deckung beim Aufstieg.',
    hills: [[40, 50, 6, 1.1, 2.4, 0], ...mir([14, 52, 6, 1.05, 1.8, 8])],
    forest: mir([26, 44, 2.6], [6, 44, 3]),
    rivers: []
  },
  {
    n: 'Sanfte Hügel',
    bio: 'steppe',
    d: 'Gewelltes Hügelland mit flachen Kuppen und einzelnen Baumgruppen. Nur zwei Anhöhen sind hoch genug, um sie zu nutzen.',
    hills: mir([16, 30, 8, 0.22, 1.6, 20], [44, 34, 9, 0.2, 2, -10], [70, 44, 7, 0.22, 1.5, 0], [28, 62, 6, 1, 1.4, 30]),
    forest: mir([60, 30, 2.4], [8, 48, 3, 1.6, 70])
  },
  /* Paket 9 (0.19): große Karten (big: 1) – doppelte Fläche, für das letzte Drittel des Feldzugs (mapPool).
     Im selben Raster 80 × 100, aber weiter gespreizt (× MAPK): Gelände etwas kleiner angeben, dafür mehr davon. */
  {
    n: 'Königsfeld',
    big: 1,
    d: 'Ein weites Kernland: ein Dorf mit Feldern in der Mitte, Höhenzüge an beiden Flanken, Wälder und Hecken überall. Hier ist Platz für ganze Heere.',
    village: [[40, 50, 4]],
    fields: mir([30, 42, 10, 6], [50, 42, 8, 6]),
    hedges: mirL([22, 46, 22, 54], [58, 40, 66, 40]),
    hills: mir([10, 30, 5, 1, 2.4, 80], [70, 44, 4, 1, 1.6, 0]),
    forest: mir([28, 22, 5, 1.6, 10], [6, 60, 4], [52, 28, 3], [66, 62, 3.4], [44, 12, 4, 2, 0]),
    swamp: mir([16, 46, 2.4]),
    marks: mirM(['muehle', 44, 40, 2.5], ['schrein', 64, 54, 1.8]),
    lakes: mir([62, 24, 2.2, 1.6, 1.2])
  },
  {
    n: 'Großer Strom',
    big: 1,
    d: 'Ein breiter Strom teilt das Feld, nur drei Furten führen hinüber. Auf beiden Ufern Wälder, Hügel und ein Turm, der die mittlere Furt bewacht.',
    rivers: [riv(5, [-2, 50, 2], [12, 49, 1.8], [18, 49, 0.35], [24, 50, 2], [36, 51, 2], [40, 50, 0.35])],
    hills: mir([24, 34, 5, 1, 2, 10], [60, 30, 4, 1, 1.5, -20]),
    forest: mir([8, 30, 5, 1.8, 90], [42, 26, 4], [70, 40, 3.4], [56, 16, 4, 1.8, 20]),
    village: mir([62, 40, 3]),
    fields: mir([66, 32, 8, 5]),
    marks: mirM(['turm', 46, 44, 2.5]),
    swamp: mir([30, 56, 2.5])
  },
  {
    n: 'Fürstensteppe',
    big: 1,
    bio: 'steppe',
    d: 'Endlose Steppe mit Hügelgräbern alter Fürsten. Kaum Deckung – Reiterei hat hier alle Freiheit, Fußvolk sucht Schutz an den Kuppen.',
    hills: mir([20, 34, 4, 1, 1.2, 0], [58, 40, 4, 1, 1.2, 0], [36, 22, 10, 0.2, 2.4, 10], [8, 52, 9, 0.18, 2, 80]),
    marks: mirM(['statue', 20, 34, 2], ['statue', 58, 40, 2]),
    forest: mir([70, 22, 3], [44, 34, 2.4], [10, 14, 3]),
    lakes: mir([30, 46, 2.4, 1.6, 1]),
    rubble: mir([66, 56, 2.5])
  },
  {
    n: 'Wälderreich',
    big: 1,
    bio: 'herbst',
    d: 'Ein bunter Herbstwald, von Schneisen durchzogen. In der Mitte eine Lichtung mit einem Steinkreis – die Schneisen führen alle dorthin.',
    marks: [['steinkreis', 40, 50, 6]],
    forest: mir([12, 34, 6, 1.8, 30], [36, 30, 5, 1.6, -20], [64, 34, 5, 1.6, 40], [20, 54, 4], [70, 56, 3]),
    hills: mir([48, 20, 4, 1, 1.6, 0]),
    swamp: mir([28, 44, 2.5])
  },
  {
    n: 'Eisfeld',
    big: 1,
    bio: 'winter',
    d: 'Ein zugefrorener See in der Mitte, rundherum verschneite Grate und dunkle Tannen. Bei Frost trägt das Eis, sonst muss man um den See herum.',
    lakes: [[40, 50, 9, 6, 1.4]],
    hills: mir([14, 32, 5, 1, 2.6, 60], [56, 30, 4, 1, 1.8, -30], [34, 70, 8, 0.2, 2, 0]),
    forest: mir([4, 50, 5, 2, 90], [30, 24, 3], [70, 22, 3]),
    marks: mirM(['wrack', 26, 46, 2])
  },
  {
    n: 'Wüstenebene',
    big: 1,
    bio: 'wueste',
    d: 'Flimmernde Sandebene mit zwei Pyramiden an den Flanken und einer Oase in der Mitte. Dünenkämme brechen die Sicht, Ruinen bieten Deckung.',
    marks: mirM(['pyramide', 12, 40, 6]),
    lakes: [[40, 50, 3, 2.4, 1.2]],
    forest: mir([36, 46, 2], [46, 46, 1.8]),
    hills: mir([30, 30, 5, 1, 2.8, 20], [62, 46, 4, 1, 2, -40], [50, 22, 9, 0.2, 2.2, 0]),
    ruins: mir([24, 52, 3]),
    rubble: mir([56, 34, 3])
  },
  /* Paket 10 (0.19): die fünf besonderen Schlachtfelder (site = Art in HSITE, 33-heroes). Sie kommen nie in die normale
     Auswahl (mapPool), nur wenn ein Feld der Kartenwahl besonders ist. Der Ort liegt in der Mitte; Licht und Stimmung
     malt 41-site-mood. Jede gibt es zusätzlich als große Karte (unten angehängt) für das letzte Drittel des Feldzugs. */
  {
    n: 'Hain des Schwertes',
    site: 'sword',
    bio: 'herbst',
    d: 'Ein uralter Wald, so dicht, dass kaum Licht den Boden erreicht. Nur ein einzelner Strahl fällt auf die Lichtung – dort steckt ein Schwert im Stein.',
    forest: mir([2, 30, 10, 2.6, 90], [16, 10, 8, 2, 20], [60, 14, 8, 2, -10], [24, 32, 4.2, 1.4, 30], [56, 36, 3.6], [8, 58, 5], [36, 30, 3], [74, 30, 4, 1.6, 0])
  },
  {
    n: 'Wachtturm im Abendrot',
    site: 'hero',
    d: 'Ein Hügel mit dem Lagerfeuer eines einsamen Kriegers, im roten Licht der sinkenden Sonne. Wer den Hügel nimmt, gewinnt einen Gefährten.',
    hills: [[40, 50, 8, 0.9, 1.5, 0], ...mir([14, 30, 6, 0.2, 2, 20])],
    ruins: mir([30, 44, 2.2]),
    forest: mir([4, 26, 5, 1.8, 80], [70, 40, 3]),
    marks: mirM(['turm', 18, 56, 4])
  },
  {
    n: 'Gruftfeld',
    site: 'crown',
    bio: 'heide',
    d: 'Ein vergessener Friedhof der Gruftkönige. Kalter Nebel liegt zwischen den Grabsteinen, in der Mitte steht die offene Gruft.',
    marks: [['friedhof', 40, 50, 8, 0], ...mirM(['obelisk', 26, 34, 3], ['friedhof', 14, 28, 5, 90])],
    swamp: mir([12, 62, 3], [64, 30, 2.4]),
    forest: mir([2, 40, 5, 2, 90])
  },
  {
    n: 'Hügelgrab der Ahnen',
    site: 'horn',
    bio: 'heide',
    d: 'Ein flacher Grabhügel in der Heide, umringt von alten Steinkreisen. In der Dämmerung glüht das Horn der Ahnen auf seiner Kuppe.',
    hills: [[40, 50, 6, 0.6, 1.2, 0], ...mir([62, 28, 6, 0.2, 2, 30])],
    marks: mirM(['steinkreis', 16, 32, 5]),
    forest: mir([70, 52, 3.4], [6, 70, 4, 1.6, 60])
  },
  {
    n: 'Sternenkrater',
    site: 'stones',
    bio: 'asche',
    d: 'Nachts schlug hier ein Stern ein. Der Krater glüht noch, ringsum liegen Trümmer und funkelnde Splitter – seltene Steine für den Sieger.',
    rubble: mir([31, 46, 2.2], [36, 40, 2], [45, 40, 2], [50, 46, 2.2], [24, 30, 3]),
    marks: mirM(['kristall', 18, 44, 4]),
    hills: mir([58, 24, 7, 0.2, 2, 0])
  }
];
/* jede besondere Karte zusätzlich als große Karte (gleiches Raster, weiter gespreizt) */
MAPS.filter(M => M.site && !M.big).forEach(M => MAPS.push({ ...JSON.parse(JSON.stringify(M)), big: 1 }));
/* Kurzbeschreibung je Karte – erscheint als Vorschau vor dem Draft */
const MAPD = {
  'Furt am Weißen Fluss': 'Ein breiter Fluss teilt das Feld, nur zwei Furten führen hinüber. Wer sie zuerst besetzt, bestimmt, wo gekämpft wird.',
  Waldpass: 'Dichte Wälder an beiden Flanken lassen nur einen offenen Pass in der Mitte – ein Bach schlängelt sich hindurch.',
  Hochland: 'Ein Gewirr aus Kuppen rund um einen Bergsee. Wer die Höhen hält, schießt weiter und schlägt härter.',
  Sumpfebene: 'Morast in der Mitte bremst jeden Vorstoß; feste Wege führen nur über die Ränder und zwei kleine Weiher.',
  Steppe: 'Weites, offenes Grasland mit einem flachen Fluss – Reiterland. Kaum Deckung, nur ein paar Hügel.',
  Bergfeste: 'Hohe Kuppen in den Ecken und ein Gebirgsbach mit einer einzigen Furt in der Mitte.',
  'Dorf am Kreuzweg': 'Ein Dorf zwischen Feldern und Hecken. Die Häuser bieten Deckung, das Korn verbirgt anrückende Truppen.',
  'Alte Ruinen': 'Die Reste einer Festung auf einem Hügel, umgeben von Geröll. Deckung gibt es reichlich, Platz für Reiterei kaum.',
  Heckenland: 'Felder, durchzogen von dichten Hecken – jeder Sturmangriff bleibt hier hängen.',
  Geröllhang: 'Zwei breite Geröllhügel an den Flanken, dazwischen ein schmaler Korridor mit Wäldchen.',
  'Kornfelder am Fluss': 'Reife Felder an einem Fluss mit Furt; zwei Weiler wachen über den Übergang.',
  Trümmerfeste: 'Eine zerfallene Doppelfeste auf einem Hügel, flankiert von Sümpfen und Hecken.',
  Schneepass: 'Verschneite Grate ziehen sich diagonal über das Feld, Nadelwälder säumen die Ränder, in der Mitte ein stiller See.',
  Oase: 'Eine Wasserstelle mit Palmen inmitten von Dünen und roten Felsrücken – um jeden Schatten wird gekämpft.',
  Herbstwald: 'Bunte Wälder, ein Fluss quer übers Feld und zwei lange Höhenzüge, die den Blick versperren.',
  Heidemoor: 'Violette Heide, tückische Sümpfe und eine Ruine in der Mitte. Niedrige Kuppen bieten etwas Übersicht.',
  Gratweg: 'Zwei lange Grate an den Seiten formen ein Tal – wer oben steht, sieht alles, wer unten läuft, kommt schneller voran.'
};
MAPS.forEach(M => {
  if (!M.d) M.d = MAPD[M.n] || '';
});
MAPS.forEach(M => mapScale(M));
/* Raster 80 × 100 → Schritte; große Karten im selben Raster, nur weiter gespreizt (auch für Karten aus späteren Modulen,
   z. B. 20-sites2.js) */
function mapScale(M) {
  if (!M.d) M.d = (typeof MAPD !== 'undefined' && MAPD[M.n]) || '';
  const s = WS * (M.big ? MAPK : 1),
    p = a => a.map(v => [v[0] * s, v[1] * s, ...v.slice(2)]);
  ['forest', 'swamp', 'rubble', 'ruins', 'village', 'lava', 'ash'].forEach(k => {
    if (M[k]) M[k] = M[k].map(([x, y, r, ...e]) => [x * s, y * s, r * s, ...e]);
  });
  ['fields', 'hedges'].forEach(k => {
    if (M[k]) M[k] = M[k].map(v => v.map(c => c * s));
  });
  if (M.hills) M.hills = M.hills.map(([x, y, r, hh, ...e]) => [x * s, y * s, r * s, hh, ...e]);
  if (M.marks) M.marks = M.marks.map(([k, x, y, z, r = 0]) => [k, x * s, y * s, z * s, r]);
  if (M.lakes) M.lakes = M.lakes.map(([x, y, rx, ry, d]) => [x * s, y * s, rx * s, ry * s, d]);
  if (M.rivers) M.rivers = M.rivers.map(R => ({ w: R.w * s, p: p(R.p) }));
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
        if (k === 'tempel' && Math.abs(u) < z * 0.8 && Math.abs(v) < z * 0.5) t = TC.ruins;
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
    const k = (frost ? 'f' : 'n') + (m.flip ? 'r' : '') + 'v' + (m.v || 0) + (m.mods || []).length + 'L';
    if (!m._cl || m._cl.k !== k)
      Object.defineProperty(m, '_cl', {
        value: { k, R: rotR(withDisp(() => baked(m, frost))) },
        writable: true,
        configurable: true,
        enumerable: false
      });
    return m._cl.R;
  }
  const k = (frost ? 'f' : 'n') + (m.flip ? 'r' : '') + 'v' + (m.v || 0) + (m.mods || []).length;
  if (!m._c || m._c.k !== k)
    Object.defineProperty(m, '_c', {
      value: { k, R: bake(m, frost) },
      writable: true,
      configurable: true,
      enumerable: false
    });
  return m._c.R;
}
const ci = (x, y) =>
  Math.max(0, Math.min(GH - 1, Math.floor(y))) * GW + Math.max(0, Math.min(GW - 1, Math.floor(x)));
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
    W = wetArr(),
    /* Abstand vom Rand: nahe an Ufer und Hindernis teurer (21-bewegung.js) */
    EC = bewEdgeCost(cls),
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
          const nd = d + Math.round((10 + W[j] + (EC ? EC[j] : 0)) * (dx && dy ? 1.4 : 1));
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
  return spFT(u) * (CTX && u.brkT > CTX.t ? 1 + BRK.spd : 1) * (1 + stratFx(u.side, 'spd', u)); /* Völkerstrategie (22-volk-strat-2.js) */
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
