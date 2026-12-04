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
/* SVG des Schaubilds oder '' */
function stratBild(k) {
  const f = SBILD[k];
  if (!f) return '';
  return `<span class="sbild"><svg viewBox="0 0 100 64" role="img" aria-label="Schaubild ${STRAT[k] ? STRAT[k].n : ''}">${SBFOE}${f()}</svg></span>`;
}
/* Schaubilder der Volksstrategien (22-strat-volk.js) */
if (typeof SBILDV !== 'undefined') Object.assign(SBILD, SBILDV);
