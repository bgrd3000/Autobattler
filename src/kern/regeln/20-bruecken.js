/* Autobattler · Brücken über Flüsse mit Furten (Florens, 10.12.: „furten breiter machen, oder … Brücken?“ – Wahl „Breitere
   Furten plus Brücke“, claude/furten.md).
   kartBruecken(M) legt beim Zusammenstellen (20-karten.js, nach kartNatur, vor mapScale, Raster 80 × 100) je Fluss mit Furt
   eine Steinbrücke an die Stelle des Flusses, die der Kartenmitte am nächsten liegt – als dritter Übergang zwischen den
   beiden Furten, für beide Seiten gleich weit. Die Brücke ist ein Wahrzeichen ['bruecke', x, y, z, Drehung°] (z = halbe
   Länge quer über den Fluss): so dreht und spiegelt sie sich mit der Karte. Wirkung: unter der Fahrbahn ist kein Wasser
   (brueckeTrocken, aus bakeBase); Gelände bleibt offen, also volles Tempo. Bild: paintMarks (41-board-gelaende.js);
   fließendes Wasser und Wiesenwogen lassen die Fahrbahn aus (39-gfx-life.js, aufBruecke).
   Keine Brücke: Ringflüsse (Anfang = Ende), Flüsse ohne Furt oder ohne tiefes Wasser nahe der Mitte, und wenn eine Furt
   näher als BRUECKE.furtAbst an der Stelle liegt (dann bringt sie nichts). on: 0 schaltet alles ab. */
const BRUECKE = {
  on: 1,
  breit: 14 /* Breite der Fahrbahn (Schritte) – gemessen mit tools/furten.js: 9 Schritte halfen kaum */,
  mitte: 12 /* höchstens so weit von der Kartenmitte (Raster) */,
  furtAbst: 12 /* so weit (Lauflänge, Raster) muss die nächste Furt entfernt sein */,
  tief: 0.9 /* Mindesttiefe an der Stelle (tiefer, als Fußvolk waten kann) */,
  rand: 2.5 /* über das Ufer hinaus (Raster) */,
  lauf: 12 /* Laufrichtung des Flusses aus den Punkten so weit links und rechts der Brücke (Raster) */
};
function kartBruecken(M) {
  if (!BRUECKE.on || !M || !M.rivers || M.brueckeFertig) return M;
  M.brueckeFertig = 1;
  for (const R of M.rivers) {
    const P = R.p,
      n = P.length;
    if (n < 3 || Math.hypot(P[0][0] - P[n - 1][0], P[0][1] - P[n - 1][1]) < 1) continue;
    if (!P.some(p => p[2] < 1)) continue;
    let b = -1,
      bd = 1e9;
    P.forEach(([x, y], i) => {
      const d = Math.hypot(x - 40, y - 50);
      if (d < bd) (bd = d), (b = i);
    });
    if (bd > BRUECKE.mitte || b <= 0 || b >= n - 1 || P[b][2] < BRUECKE.tief) continue;
    /* Abstand zur nächsten Furt entlang des Flusses */
    let s = 0,
      frei = true;
    for (let i = b + 1; i < n && frei && s < BRUECKE.furtAbst; i++) {
      s += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
      if (P[i][2] < 1 && s < BRUECKE.furtAbst) frei = false;
    }
    s = 0;
    for (let i = b - 1; i >= 0 && frei && s < BRUECKE.furtAbst; i--) {
      s += Math.hypot(P[i][0] - P[i + 1][0], P[i][1] - P[i + 1][1]);
      if (P[i][2] < 1 && s < BRUECKE.furtAbst) frei = false;
    }
    if (!frei) continue;
    /* quer zum Fluss: Drehung = Richtung der Normalen, Laufrichtung über einige Punkte gemittelt (Mäander) */
    let i0 = b,
      i1 = b;
    while (i0 > 0 && Math.hypot(P[i0][0] - P[b][0], P[i0][1] - P[b][1]) < BRUECKE.lauf) i0--;
    while (i1 < n - 1 && Math.hypot(P[i1][0] - P[b][0], P[i1][1] - P[b][1]) < BRUECKE.lauf) i1++;
    const tx = P[i1][0] - P[i0][0],
      ty = P[i1][1] - P[i0][1],
      rot = (Math.atan2(tx, -ty) * 180) / Math.PI;
    (M.marks || (M.marks = [])).push(['bruecke', P[b][0], P[b][1], R.w * 0.6 + BRUECKE.rand, rot]);
  }
  return M;
}
/* liegt (u, v) – Lage im gedrehten Rahmen der Brücke, Schritte – auf der Fahrbahn? z = halbe Länge */
const brueckeTrocken = (u, v, z) => Math.abs(u) < z && Math.abs(v) < BRUECKE.breit / 2;
/* Punkt (Schritte) auf einer Brücke der gebackenen Karte R? (für Bild-Ebenen, die Wasser oder Wiese bewegen) */
function aufBruecke(R, x, y) {
  for (const [k, a, b, z, rot] of R.marks || []) {
    if (k !== 'bruecke') continue;
    const dx = x - a,
      dy = y - b,
      co = Math.cos((rot * Math.PI) / 180),
      si = Math.sin((rot * Math.PI) / 180);
    if (brueckeTrocken(dx * co + dy * si, -dx * si + dy * co, z + 0.5)) return true;
  }
  return false;
}
