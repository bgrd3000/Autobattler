/* Autobattler · Figuren der Monsterfürsten (Boss-Schlachten, 33-boss.js): die Figur ihrer Art (48-gfx-neutral.js),
   größer und mit Zeichen des Fürsten – Krone aus Knochen und Gold, Narben. BOSSG: Vorbild, Größe, Zeichen.
   Neuer Monsterfürst: Eintrag in BOSSG. Ohne DOM-Zugriff beim Laden. */
const BOSSG = {
  bTK: { base: 'nTR', sc: 1.16, crown: '#c8a040' },
  bHK: { base: 'nRI', sc: 1.14, crown: '#e0c060' },
  bWM: { base: 'nSZ', sc: 1.3, pale: 1 }
};
/* Krone aus Zacken über dem Kopf (Kopf liegt bei y ≈ 0 in Blickrichtung −y) */
function gfBossCrown(g, r, c) {
  const y = -0.16 * r,
    w = 0.34 * r;
  gfPoly(g, [[-w, y], [-w * 0.8, y - 0.3 * r], [-w * 0.35, y - 0.1 * r], [0, y - 0.36 * r], [w * 0.35, y - 0.1 * r], [w * 0.8, y - 0.3 * r], [w, y]], c, 1);
  for (const x of [-0.8, 0, 0.8]) gfEll(g, x * w, y - (x ? 0.28 : 0.34) * r, 0.05 * r, 0.05 * r, '#b02020', 0, 0);
}
for (const t in BOSSG) {
  const B = BOSSG[t];
  RF(t, (g, r, s, fr) => {
    const F = RFIG[B.base];
    if (!F) return false;
    g.save();
    g.scale(B.sc, B.sc);
    if (B.pale) g.filter = 'brightness(1.5) saturate(0.25)';
    F(g, r, { ...s, u: B.base }, fr);
    g.filter = 'none';
    if (B.crown) gfBossCrown(g, r, B.crown);
    if (typeof gfLeadLate === 'function') gfLeadLate(g, r, s);
    g.restore();
    return true;
  });
}
