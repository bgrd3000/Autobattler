/* Autobattler · Karten der Landschaft Blütenwiese (Umbau Stufe 5, claude/umbau-stufe-5d.md).
   Jede Karte meldet sich mit regKarte(Nummer, { … }) an (20-world.js). Die Nummer ist ihr fester Platz in MAPS – sie steht
   in Spielständen und darf sich nie ändern. Neue Karte: nächste freie Nummer (tests/t_karten_paket.js nennt sie).
   Raster 80 × 100, Spieler unten; mir/mirM spiegeln punktsymmetrisch (fair). Felder: n Name, d Kurzbeschreibung,
   bio Landschaft, big große Karte, hills, forest, rivers, lakes, swamp, rubble, ruins, village, fields, hedges, marks … */
regKarte(102, {
  n: 'Blütenwiese',
  bio: 'bluete',
  d: 'Eine blühende Wiese mit einzelnen Bäumen und einem seichten Bach, den man fast überall durchwaten kann.',
  forest: mir([18, 38, 2.6], [54, 30, 2.4], [68, 44, 2.8], [30, 44, 2.2]),
  rivers: [riv(3.5, [-2, 52, 0.4], [14, 49, 0.45], [28, 51, 0.4], [40, 50, 0.4])],
  hills: mir([60, 22, 8, 0.2, 2, 0])
});
