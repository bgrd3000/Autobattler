/* Autobattler · Karten der Landschaft Heide (Umbau Stufe 5, claude/umbau-stufe-5d.md).
   Jede Karte meldet sich mit regKarte(Nummer, { … }) an (20-world.js). Die Nummer ist ihr fester Platz in MAPS – sie steht
   in Spielständen und darf sich nie ändern. Neue Karte: nächste freie Nummer (tests/t_karten_paket.js nennt sie).
   Raster 80 × 100, Spieler unten; mir/mirM spiegeln punktsymmetrisch (fair). Felder: n Name, d Kurzbeschreibung,
   bio Landschaft, big große Karte, hills, forest, rivers, lakes, swamp, rubble, ruins, village, fields, hedges, marks … */
regKarte(15, {
  n: 'Heidemoor',
  d: 'Violette Heide, tückische Sümpfe und eine Ruine in der Mitte. Niedrige Kuppen bieten etwas Übersicht.',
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
});
regKarte(18, {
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
});
regKarte(25, {
  n: 'Alter Friedhof',
  bio: 'heide',
  d: 'Ein ummauerter Friedhof mit Kapelle liegt im Nebelmoor. Grabsteine bieten Deckung, doch zwischen den Sümpfen ist wenig Platz.',
  marks: [['friedhof', 40, 50, 8, 0]],
  swamp: mir([20, 40, 6], [60, 30, 5]),
  forest: mir([10, 60, 6], [30, 22, 4]),
  hills: mir([66, 66, 6, 1, 1.6, 20])
});
regKarte(34, {
  n: 'Teufelsmoor',
  bio: 'heide',
  d: 'Fast das ganze Feld ist Moor. Nur wenige feste Pfade führen hindurch, an ihrem Kreuzungspunkt steht eine Ruine.',
  swamp: [[40, 50, 9], ...mir([18, 34, 9], [58, 30, 7], [16, 58, 6])],
  ruins: [[40, 50, 3]],
  forest: mir([70, 50, 4])
});
regKarte(40, {
  n: 'Nebelhain',
  bio: 'heide',
  d: 'Verstreute Haine und ein verlassener Schrein im Nebel. Sicht ist hier ein kostbares Gut.',
  marks: [['schrein', 40, 50, 4, 0]],
  forest: mir([20, 30, 5], [56, 36, 4], [14, 54, 4], [34, 64, 3]),
  swamp: mir([66, 24, 4])
});
regKarte(46, {
  n: 'Sumpfdorf',
  bio: 'heide',
  d: 'Ein Pfahldorf mitten im Sumpf. Seine Häuser sind die einzigen festen Inseln weit und breit.',
  village: [[40, 50, 5]],
  swamp: [[40, 50, 12], ...mir([16, 36, 6])],
  forest: mir([66, 30, 5]),
  hills: mir([14, 66, 5, 1, 1.4, 0])
});
regKarte(59, {
  n: 'Klosterberg',
  asym: 1,
  bio: 'heide',
  d: 'Ein Kloster thront mit seinem Schrein auf einem Berg an einer Flanke. Unten im Moor ist der Weg dorthin mühsam.',
  hills: [[60, 34, 9, 1.4, 1.5, 30]],
  marks: [['schrein', 60, 32, 4, 30]],
  ruins: [[62, 38, 4]],
  swamp: [[30, 50, 8], [46, 62, 5]],
  forest: [[12, 30, 5]]
});
regKarte(62, {
  n: 'Moorinsel',
  asym: 1,
  bio: 'heide',
  d: 'Ein Hügel ragt wie eine Insel aus dem Moor. Wer ihn erreicht, steht trocken und hoch – wer zu ihm will, watet durch Schlamm.',
  swamp: [[46, 46, 14], [30, 60, 6]],
  hills: [[48, 44, 5, 1.2, 1.2, 0]],
  ruins: [[48, 44, 2]],
  forest: [[12, 26, 5], [70, 70, 4]]
});
regKarte(67, {
  n: 'Hirtenland',
  asym: 1,
  bio: 'heide',
  d: 'Viele niedrige Kuppen, wie zufällig über die Heide gestreut. Jede bietet ein wenig Übersicht, keine beherrscht das Feld.',
  hills: [[18, 26, 4, 0.9, 1.4, 20], [44, 30, 5, 0.9, 1.6, -40], [66, 40, 4, 0.9, 1.2, 0], [28, 48, 5, 0.9, 1.8, 70], [52, 58, 4, 0.9, 1.3, 10], [14, 66, 5, 0.9, 1.5, -20], [64, 72, 4, 0.9, 1.6, 50]],
  forest: [[38, 70, 3]]
});
/* Paket 8: 25 weitere Karten, gemischt symmetrisch und unsymmetrisch; neue Wahrzeichen Portal, Wrack, Brunnen, Statue */
regKarte(75, {
  n: 'Weltentor',
  bio: 'heide',
  d: 'Ein steinernes Portal steht mitten im Moor, in seinem Bogen flimmert fremdes Licht. Ringsum liegen die Trümmer derer, die es bewachten.',
  marks: [['portal', 40, 50, 7, 0]],
  ruins: mir([30, 42, 3]),
  swamp: mir([14, 36, 6], [56, 26, 5]),
  hills: mir([64, 44, 5, 1, 1.6, 30])
});
regKarte(88, {
  n: 'Hügelgräber',
  bio: 'heide',
  d: 'Ein Feld voller Hügelgräber, unter denen die Fürsten alter Zeiten ruhen. Jeder Grabhügel ist eine kleine Anhöhe.',
  hills: [[40, 50, 4, 1, 1, 0], ...mir([28, 40, 4, 1, 1, 0], [52, 38, 4, 1, 1, 0], [20, 54, 4, 1, 1, 0], [34, 28, 3, 0.9, 1, 0])],
  marks: [['friedhof', 40, 64, 4, 0], ['friedhof', 40, 36, 4, 180]],
  swamp: mir([66, 26, 4])
});
regKarte(95, {
  n: 'Statuengarten',
  bio: 'heide',
  asym: 1,
  d: 'Verstreute Statuen stehen in einer verwilderten Heide, als hätte sie jemand mitten in der Bewegung versteinert.',
  marks: [['statue', 24, 34, 3], ['statue', 50, 40, 3, 40], ['statue', 36, 58, 3, -30], ['statue', 60, 66, 3]],
  forest: [[14, 52, 5], [66, 30, 4]],
  swamp: [[46, 52, 5]]
});
