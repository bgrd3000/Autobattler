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
  /* Test „Karten 4×“ (20-karten-gross.js, KGR): große Karten mit vierfacher Fläche statt doppelter */
  kgrAn = () => typeof KGR !== 'undefined' && KGR.an,
  mapK = () => (kgrAn() ? KGR.k : MAPK),
  mapWH = big => (big ? [Math.round(120 * mapK()), Math.round(150 * mapK())] : [120, 150]),
  /* Spreizung des Rasters [Lage, Größe]: normal 1, große Karten MAPK; im Test liegt das Gelände weiter auseinander,
     bleibt aber so groß wie auf den bisherigen großen Karten */
  mapSpread = M => (!M.big ? [1, 1] : kgrAn() ? [KGR.k, MAPK] : [MAPK, MAPK]);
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
const lateBattle = (r, nb) => kgrAn() || r > nb - Math.ceil(nb / 3),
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
  /* Test „Karten 4×“: Aufstellung und Lager bleiben so tief wie auf normalen Karten (Florens: „Startzone bleibt ähnlich“) */
  if (kgrAn() && GH > 200) {
    ZY = GH - KGR.zone;
    ZC = GH - KGR.lager;
  }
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
    d: 'Deckung: halber Fernkampfschaden. Verdeckt die Sicht; wer im Wald steht, ist nur aus 8 Schritt Nähe zu sehen. Bremst – Reiterei am stärksten.'
  },
  H: { n: 'Hügel', d: 'Anhöhe: +1 Angriff, +10 Reichweite. Verdeckt, was dahinter liegt; von oben sieht man über Regimenter hinweg. Es zählt, was innerhalb der dunklen Höhenlinie liegt – flache Bodenwellen ohne diese Linie sind nur Landschaft.' },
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
    d: 'Häuser: halber Fernkampfschaden, +1 Rüstung, verdecken die Sicht; wer darin steht, ist nur aus 8 Schritt Nähe zu sehen. Reiterei kann nicht hineinstürmen und kommt nur langsam voran.'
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
/* Karten-Register (Umbau Stufe 5): Jede Karte meldet sich mit regKarte an. Die Karten stehen bei ihrer Landschaft
   (src/inhalt/biome/karten-<landschaft>.js), die Karten der besonderen Orte in ihrem Paket (src/inhalt/orte/).
   Der Platz in MAPS folgt der Anmeldung; Spielstände nennen Karten nach diesem Platz – neue Karten deshalb am Ende ihrer
   Datei anhängen, wenn laufende Feldzüge heil bleiben sollen (Florens, 5.12.: Spielstände müssen nicht halten). */
const KARTEN = [];
function regKarte(M) {
  KARTEN.push(M);
}
