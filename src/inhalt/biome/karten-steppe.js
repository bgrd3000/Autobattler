/* Autobattler · Karten der Landschaft Steppe (Umbau Stufe 5, claude/umbau-stufe-5d.md).
   Jede Karte meldet sich mit regKarte(Nummer, { … }) an (20-world.js). Die Nummer ist ihr fester Platz in MAPS – sie steht
   in Spielständen und darf sich nie ändern. Neue Karte: nächste freie Nummer (tests/t_karten_paket.js nennt sie).
   Raster 80 × 100, Spieler unten; mir/mirM spiegeln punktsymmetrisch (fair). Felder: n Name, d Kurzbeschreibung,
   bio Landschaft, big große Karte, hills, forest, rivers, lakes, swamp, rubble, ruins, village, fields, hedges, marks … */
regKarte(101, {
  n: 'Weite Steppe',
  bio: 'steppe',
  d: 'Trockenes, goldenes Gras bis zum Horizont. Ein Tümpel, ein paar Bodenwellen, sonst nichts, was Reiter aufhalten könnte.',
  hills: mir([20, 40, 10, 0.2, 2.6, -10], [58, 44, 9, 0.18, 2, 30], [40, 30, 7, 0.15, 1.6, 0]),
  lakes: mir([72, 30, 2.5, 2, 1.2])
});
regKarte(107, {
  n: 'Sanfte Hügel',
  bio: 'steppe',
  d: 'Gewelltes Hügelland mit flachen Kuppen und einzelnen Baumgruppen. Nur zwei Anhöhen sind hoch genug, um sie zu nutzen.',
  hills: mir([16, 30, 8, 0.22, 1.6, 20], [44, 34, 9, 0.2, 2, -10], [70, 44, 7, 0.22, 1.5, 0], [28, 62, 6, 1, 1.4, 30]),
  forest: mir([60, 30, 2.4], [8, 48, 3, 1.6, 70])
});
regKarte(110, {
  n: 'Fürstensteppe',
  big: 1,
  bio: 'steppe',
  d: 'Endlose Steppe mit Hügelgräbern alter Fürsten. Kaum Deckung – Reiterei hat hier alle Freiheit, Fußvolk sucht Schutz an den Kuppen.',
  hills: mir([20, 34, 4, 1, 1.2, 0], [58, 40, 4, 1, 1.2, 0], [36, 22, 10, 0.2, 2.4, 10], [8, 52, 9, 0.18, 2, 80]),
  marks: mirM(['statue', 20, 34, 2], ['statue', 58, 40, 2]),
  forest: mir([70, 22, 3], [44, 34, 2.4], [10, 14, 3]),
  lakes: mir([30, 46, 2.4, 1.6, 1]),
  rubble: mir([66, 56, 2.5])
});
