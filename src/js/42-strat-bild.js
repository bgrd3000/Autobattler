/* Schaubild je Strategie im Strategie-Fenster (Florens, 4.12.: „Auswählen einer Strategie stellt die Einheiten nicht um.
   Kleines Miniatur-Schaubild erklärt die Strategie.“)
   Kleine Karte 100 × 64: oben die feindliche Linie (grau), unten das eigene Heer (Fußvolk, Reiterei, Schützen).
   Zeichen wie beim Plan auf der Karte (planSVG in 41-board.js): Pfeil = Angriff, Bogen = Flanke, Balken = halten,
   kurzer Pfeil = langsam nach, gestrichelt = schießen. Neue Strategie: Eintrag in SBILD, sonst bleibt die Karte ohne Bild. */
const SB = {
  /* Bausteine; x, y = Mitte */
  foe: (x, y = 10) => `<rect x="${x - 7}" y="${y - 2.5}" width="14" height="5" class="sbf"/>`,
  ft: (x, y) => `<rect x="${x - 7}" y="${y - 2.5}" width="14" height="5" class="sbu"/>`,
  cav: (x, y) => `<rect x="${x - 4.5}" y="${y - 2.5}" width="9" height="5" rx="2" class="sbu sbc"/>`,
  sh: (x, y) => `<rect x="${x - 6}" y="${y - 1.75}" width="12" height="3.5" class="sbu sbs"/>`,
  /* Pfeilspitze an (x, y) in Richtung (dx, dy) */
  head(x, y, dx, dy) {
    const l = Math.hypot(dx, dy) || 1,
      ux = dx / l,
      uy = dy / l,
      p = (a, b) => `${(x - ux * 3 + a * uy * 2).toFixed(1)} ${(y - uy * 3 - a * ux * 2).toFixed(1)}`;
    return `<path d="M${p(1)}L${x} ${y}L${p(-1)}" class="sba"/>`;
  },
  arr: (x1, y1, x2, y2, c = '') => `<path d="M${x1} ${y1}L${x2} ${y2}" class="sba${c}"/>` + SB.head(x2, y2, x2 - x1, y2 - y1),
  /* Bogen über den Kontrollpunkt (qx, qy) */
  arc: (x1, y1, qx, qy, x2, y2) => `<path d="M${x1} ${y1}Q${qx} ${qy} ${x2} ${y2}" class="sba"/>` + SB.head(x2, y2, x2 - qx, y2 - qy),
  bar: (x, y, w = 14) => `<path d="M${x - w / 2} ${y}H${x + w / 2}" class="sba sbb"/>`,
  shot: (x1, y1, x2, y2) => `<path d="M${x1} ${y1}L${x2} ${y2}" class="sba sbd"/>`,
  /* Ungeheuer, Baumwesen, Pikenviereck (Tercio), Wald, Funke der Raserei */
  mon: (x, y) => `<rect x="${x - 6}" y="${y - 4.5}" width="12" height="9" rx="3" class="sbu"/>`,
  tree: (x, y) => `<circle cx="${x}" cy="${y}" r="4.2" class="sbu sbt"/>`,
  sq: (x, y) => `<rect x="${x - 6}" y="${y - 5}" width="12" height="10" class="sbu"/>`,
  wood: (x, y, rx = 13, ry = 7) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" class="sbw"/>`,
  spark: (x, y) => `<path d="M${x} ${y - 3}L${x + 1} ${y - 0.8}L${x + 3} ${y}L${x + 1} ${y + 0.8}L${x} ${y + 3}L${x - 1} ${y + 0.8}L${x - 3} ${y}L${x - 1} ${y - 0.8}Z" class="sbk"/>`,
  /* Feind rückt heran (grauer Pfeil) */
  come: (x, y1, y2) => `<path d="M${x} ${y1}V${y2}" class="sbfa"/>` + `<path d="M${x - 2} ${y2 - 3}L${x} ${y2}L${x + 2} ${y2 - 3}" class="sbfa"/>`
};
const SBFOE = [14, 32, 50, 68, 86].map(x => SB.foe(x)).join('');
const SBILD = {
  /* Linie gegen Linie, Reiterei auf die Flanke, Schützen schießen */
  linie: () =>
    [32, 50, 68].map(x => SB.ft(x, 44) + SB.arr(x, 41, x, 17)).join('') +
    SB.cav(12, 46) + SB.arc(12, 43, 4, 26, 9, 13) +
    SB.cav(88, 46) + SB.arc(88, 43, 96, 26, 91, 13) +
    [41, 59].map(x => SB.sh(x, 55) + SB.shot(x, 52, x, 15)).join(''),
  /* alle sofort nach vorn, ohne Ordnung */
  sturm: () =>
    SB.ft(50, 38) + SB.arr(50, 35, 50, 16) +
    SB.ft(35, 46) + SB.arr(35, 43, 42, 16) +
    SB.ft(65, 46) + SB.arr(65, 43, 58, 16) +
    SB.cav(20, 52) + SB.arr(20, 49, 30, 16) +
    SB.cav(80, 52) + SB.arr(80, 49, 70, 16),
  /* halten, schießen, der Feind kommt */
  stellung: () =>
    SB.come(32, 14, 26) + SB.come(68, 14, 26) +
    [32, 50, 68].map(x => SB.ft(x, 46) + SB.bar(x, 41)).join('') +
    [23, 41, 59, 77].map(x => SB.sh(x, 56) + SB.shot(x, 53, x < 50 ? x + 6 : x - 6, 15)).join(''),
  /* Mitte hält (Amboss), Reiterei fasst Flanke und Rücken (Hammer) */
  amboss: () =>
    [34, 50, 66].map(x => SB.ft(x, 44) + SB.bar(x, 39)).join('') +
    SB.cav(12, 48) + SB.arc(12, 45, -4, 0, 24, 4) +
    SB.cav(88, 48) + SB.arc(88, 45, 104, 0, 76, 4) +
    SB.sh(50, 55) + SB.shot(50, 52, 50, 15),
  /* starker Flügel greift zuerst, der schwache folgt gestaffelt */
  schief: () =>
    SB.ft(18, 40) + SB.ft(18, 47) + SB.arr(18, 37, 18, 16) +
    SB.ft(36, 44) + SB.arr(36, 41, 34, 16) +
    SB.ft(56, 49) + SB.arr(56, 46, 56, 38, ' sbs2') +
    SB.ft(74, 53) + SB.arr(74, 50, 74, 44, ' sbs2') +
    SB.cav(90, 56) + SB.bar(90, 52, 9),
  /* Mitte bindet langsam, beide Flügel ziehen außen herum */
  umfassung: () =>
    [35, 50, 65].map(x => SB.ft(x, 44) + SB.arr(x, 41, x, 31, ' sbs2')).join('') +
    SB.cav(12, 48) + SB.arc(12, 45, -6, 6, 24, 3) +
    SB.cav(88, 48) + SB.arc(88, 45, 106, 6, 76, 3),
  /* Schützen halten Abstand und schießen, Fußvolk wartet */
  zermuerben: () =>
    SB.come(50, 14, 22) +
    [30, 50, 70].map(x => SB.sh(x, 36) + SB.shot(x, 33, x, 15) + SB.arr(x + 4, 38, x + 4, 44, ' sbs2')).join('') +
    [38, 62].map(x => SB.ft(x, 54) + SB.bar(x, 49)).join('') +
    SB.cav(12, 50) + SB.arc(12, 47, 4, 30, 12, 15)
};
/* Völkerstrategien (22-volk-strat.js) */
Object.assign(SBILD, {
  /* alle stürmen, wer vernichtet, rast (Funken) */
  blutrausch: () =>
    SB.ft(30, 44) + SB.arr(30, 41, 34, 16) + SB.spark(40, 30) +
    SB.ft(50, 40) + SB.arr(50, 37, 50, 16) +
    SB.ft(70, 46) + SB.arr(70, 43, 66, 16) + SB.spark(60, 26) +
    SB.cav(14, 50) + SB.arr(14, 47, 18, 16) +
    SB.cav(86, 50) + SB.arr(86, 47, 82, 16),
  /* Fußvolk bindet vorn, Reiterei wartet und fällt dann in die Flanken */
  sklavenschild: () =>
    [32, 50, 68].map(x => SB.ft(x, 40) + SB.arr(x, 37, x, 17)).join('') +
    SB.cav(14, 54) + SB.bar(14, 50, 9) + SB.arc(10, 51, -2, 20, 10, 8) +
    SB.cav(86, 54) + SB.bar(86, 50, 9) + SB.arc(90, 51, 102, 20, 90, 8),
  /* geschlossener Block, langsam, Schützen schießen im Gehen */
  grollschwur: () =>
    [36, 50, 64].map(x => SB.ft(x, 42) + SB.ft(x, 48) + SB.arr(x, 39, x, 31, ' sbs2')).join('') +
    [22, 78].map(x => SB.sh(x, 45) + SB.shot(x, 42, x < 50 ? 30 : 70, 15) + SB.arr(x, 41, x, 35, ' sbs2')).join(''),
  /* erste Welle sofort, zweite wartet und reitet nach */
  lanzenwellen: () =>
    [20, 50, 80].map(x => SB.cav(x, 38) + SB.arr(x, 35, x, 16)).join('') +
    [35, 65].map(x => SB.cav(x, 50) + SB.bar(x, 46, 9) + SB.arr(x, 44, x, 26, ' sbs2')).join('') +
    [35, 65].map(x => SB.ft(x, 58)).join(''),
  /* Piken vorn langsam, Schützen dahinter schießen, Reiterei hält die Flügel */
  pikeschuss: () =>
    [34, 50, 66].map(x => SB.ft(x, 40) + SB.arr(x, 37, x, 29, ' sbs2')).join('') +
    [38, 62].map(x => SB.sh(x, 48) + SB.shot(x, 45, x, 15)).join('') +
    SB.cav(12, 42) + SB.bar(12, 38, 9) + SB.cav(88, 42) + SB.bar(88, 38, 9),
  /* Pikenvierecke mit Schützen an den Ecken rücken als Festung vor */
  tercio: () =>
    [32, 68]
      .map(x => SB.sq(x, 44) + SB.arr(x, 38, x, 28, ' sbs2') + [[-8, -6], [8, -6], [-8, 6], [8, 6]].map(([dx, dy]) => `<rect x="${x + dx - 2}" y="${44 + dy - 1.5}" width="4" height="3" class="sbu sbs"/>`).join('') + SB.shot(x - 8, 37, x - 10, 15) + SB.shot(x + 8, 37, x + 10, 15))
      .join('') +
    SB.cav(50, 54) + SB.bar(50, 50, 9),
  /* Baumwesen gehen voran, Schützen bleiben im Wald */
  waldvor: () =>
    SB.wood(22, 52) + SB.wood(78, 52) +
    [38, 50, 62].map(x => SB.tree(x, 42) + SB.arr(x, 37, x, 28, ' sbs2')).join('') +
    [22, 78].map(x => SB.sh(x, 52) + SB.bar(x, 48, 12) + SB.shot(x, 49, x < 50 ? 30 : 70, 15)).join(''),
  /* die Masse flutet voran, Ungeheuer warten und brechen nach */
  sumpfflut: () =>
    [18, 34, 50, 66, 82].map((x, i) => SB.ft(x, 38 + (i % 2) * 6) + SB.arr(x, 35 + (i % 2) * 6, x, 16)).join('') +
    [26, 74].map(x => SB.mon(x, 57) + SB.bar(x, 51, 12) + SB.arr(x, 50, x, 46, ' sbs2')).join('')
});
/* Völkerstrategien, zweite Reihe (22-volk-strat-2.js) */
Object.assign(SBILD, {
  /* Bestien und Reiter voraus, Fußvolk folgt langsam */
  wildjagd: () =>
    SB.mon(26, 36) + SB.arr(26, 31, 32, 16) + SB.cav(50, 32) + SB.arr(50, 29, 50, 16) + SB.mon(74, 36) + SB.arr(74, 31, 68, 16) +
    [32, 50, 68].map(x => SB.ft(x, 52) + SB.arr(x, 49, x, 42, ' sbs2')).join(''),
  /* schnelle Truppen auf Schützen und Gerät, Fußvolk greift an */
  ueberfall: () =>
    [38, 62].map(x => SB.ft(x, 44) + SB.arr(x, 41, x, 16)).join('') +
    SB.cav(12, 46) + SB.arc(12, 43, 2, 14, 16, 6) + SB.cav(88, 46) + SB.arc(88, 43, 98, 14, 84, 6),
  /* Fußvolk als Mauer, Schützen dahinter, Reiterei wartet in der Mitte */
  eisenwall: () =>
    SB.come(32, 14, 26) + SB.come(68, 14, 26) +
    [32, 50, 68].map(x => SB.ft(x, 36) + SB.bar(x, 31)).join('') +
    [23, 41, 59, 77].map(x => SB.sh(x, 46) + SB.shot(x, 43, x < 50 ? x + 6 : x - 6, 15)).join('') +
    SB.cav(50, 57) + SB.bar(50, 53, 9) + SB.arr(50, 51, 44, 41, ' sbs2'),
  /* Fußvolk greift an, die Reiter warten und reiten dann hinein */
  hammerschlag: () =>
    [32, 50, 68].map(x => SB.ft(x, 36) + SB.arr(x, 33, x, 16)).join('') +
    [41, 59].map(x => SB.cav(x, 54) + SB.bar(x, 50, 9) + SB.arr(x, 48, x, 41, ' sbs2')).join(''),
  /* Piken halten, Schützen schießen und weichen zurück, Reiterei jagt Schützen */
  pfeilschleier: () =>
    SB.come(41, 14, 24) + SB.come(59, 14, 24) +
    [32, 50, 68].map(x => SB.ft(x, 34) + SB.bar(x, 29)).join('') +
    [32, 50, 68].map(x => SB.sh(x, 48) + SB.shot(x, 45, x, 15) + SB.arr(x + 4, 51, x + 4, 58, ' sbs2')).join('') +
    SB.cav(90, 52) + SB.arc(90, 49, 98, 28, 88, 13),
  /* breite Front wächst langsam vor, Ungetüm bricht durch, Flieger hinter die Linie */
  wuchern: () =>
    [20, 35, 65, 80].map(x => SB.ft(x, 46) + SB.arr(x, 43, x, 35, ' sbs2')).join('') +
    SB.tree(50, 32) + SB.arr(50, 27, 50, 15) + SB.cav(88, 58) + SB.arc(88, 55, 104, 24, 70, 3),
  /* Horden stürmen sofort, die Kerntruppen warten dahinter */
  hordevoran: () =>
    [20, 35, 50, 65, 80].map(x => SB.ft(x, 34) + SB.arr(x, 31, x, 16)).join('') +
    [38, 62].map(x => SB.mon(x, 54) + SB.bar(x, 48, 12)).join('')
});
/* SVG des Schaubilds oder '' */
function stratBild(k) {
  const f = SBILD[k];
  if (!f) return '';
  return `<span class="sbild"><svg viewBox="0 0 100 64" role="img" aria-label="Schaubild ${STRAT[k] ? STRAT[k].n : ''}">${SBFOE}${f()}</svg></span>`;
}
