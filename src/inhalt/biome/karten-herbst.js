/* Autobattler · Karten der Landschaft Herbst (Umbau Stufe 5, claude/umbau-stufe-5d.md).
   Jede Karte meldet sich mit regKarte({ … }) an (20-world.js). Neue Karte: Block anhängen.
   Raster 80 × 100, Spieler unten; mir/mirM spiegeln punktsymmetrisch (fair). Felder: n Name, d Kurzbeschreibung,
   bio Landschaft, big große Karte, hills, forest, rivers, lakes, swamp, rubble, ruins, village, fields, hedges, marks … */
regKarte({
  n: 'Der Herbstwald von Kupferlaub',
  nd: 'dem Herbstwald von Kupferlaub',
  d: 'Bunte Wälder, ein Fluss quer übers Feld und zwei lange Höhenzüge, die den Blick versperren.',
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
});
regKarte({
  n: 'Der gefallene Koloss von Aurelon',
  nd: 'dem gefallenen Koloss von Aurelon',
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
});
regKarte({
  n: 'Der Schreinwald von Falwen',
  nd: 'dem Schreinwald von Falwen',
  bio: 'herbst',
  d: 'Zwei alte Schreine stehen in lichten Herbstwäldern zu beiden Seiten eines Baches. Wer den Wald beherrscht, beherrscht die Flanken.',
  marks: mirM(['schrein', 18, 40, 4, 0]),
  forest: mir([18, 40, 9], [34, 24, 5]),
  rivers: [riv(4, [40, -2, 0.5], [44, 20, 0.6], [38, 36, 0.6], [40, 50, 0.3])],
  hills: mir([64, 30, 6, 1, 1.8, 10])
});
regKarte({
  n: 'Der Herbstmarkt von Ambrel',
  nd: 'dem Herbstmarkt von Ambrel',
  bio: 'herbst',
  d: 'Ein Marktflecken mit zwei Mühlen im goldenen Herbst. Zwischen Feldern und Gärten gibt es überall Deckung – und überall Engpässe.',
  village: [[40, 50, 7]],
  marks: mirM(['muehle', 20, 36, 4]),
  fields: mir([18, 54, 12, 10], [56, 30, 12, 8]),
  forest: mir([8, 24, 5])
});
regKarte({
  n: 'Das Riesengrab von Gundmar',
  nd: 'dem Riesengrab von Gundmar',
  bio: 'herbst',
  d: 'Ein Friedhof der Riesen: zwei Obelisken bewachen ein altes Gräberfeld unter rotem Laub.',
  marks: [['friedhof', 40, 50, 7, 90], ...mirM(['obelisk', 26, 34, 3])],
  forest: mir([10, 30, 6], [64, 38, 4]),
  hills: mir([26, 34, 5, 1, 1.4, 0])
});
regKarte({
  n: 'Der Saum des Faellwalds',
  nd: 'dem Saum des Faellwalds',
  asym: 1,
  bio: 'herbst',
  d: 'Ein dichter Herbstwald bedeckt eine Hälfte des Feldes, die andere ist offenes Land. Schützen im Wald, Reiter auf der Ebene.',
  forest: [[10, 30, 10], [14, 56, 10], [8, 78, 6], [26, 44, 5]],
  hills: [[58, 40, 6, 1, 2, 60]],
  village: [[62, 66, 4]]
});
regKarte({
  n: 'Der Elfenhain Lothaen',
  nd: 'dem Elfenhain Lothaen',
  asym: 1,
  bio: 'herbst',
  d: 'Auf einer Lichtung im Herbstwald steht ein uralter Steinkreis. Rundum dichter Wald, nur eine Seite liegt offen.',
  marks: [['steinkreis', 38, 46, 6]],
  forest: [[20, 30, 8], [56, 30, 8], [18, 60, 7], [58, 50, 6]],
  hills: [[60, 74, 5, 1, 1.8, 0]]
});
regKarte({
  n: 'Die Biegung der Aurin',
  nd: 'der Biegung der Aurin',
  asym: 1,
  bio: 'herbst',
  d: 'Ein Fluss beschreibt eine weite Schleife. Die Seite innerhalb der Biegung ist von drei Seiten durch Wasser geschützt.',
  rivers: [{ w: 6, p: [[-2, 30, 2], [30, 32, 2], [52, 40, 2], [56, 54, 0.3], [46, 66, 2], [20, 70, 2], [-2, 72, 2]] }],
  village: [[26, 50, 4]],
  forest: [[66, 30, 5], [64, 72, 5]],
  hills: [[36, 50, 5, 1, 1.4, 0]]
});
regKarte({
  n: 'Die Heldenstatue von Valdrin',
  nd: 'der Heldenstatue von Valdrin',
  bio: 'herbst',
  d: 'Auf einem Hügel erhebt sich die Statue eines längst vergessenen Helden. Wer zu ihren Füßen steht, sieht weit über das herbstliche Land.',
  marks: [['statue', 40, 50, 4, 0]],
  hills: [[40, 50, 8, 1.2, 1.3, 0]],
  forest: mir([14, 30, 7], [62, 40, 4]),
  village: mir([22, 64, 4])
});
regKarte({
  n: 'Das Mühlental von Ruskell',
  nd: 'dem Mühlental von Ruskell',
  asym: 1,
  bio: 'herbst',
  d: 'Ein Bach treibt drei Mühlen in einem herbstlichen Tal. Die Mühlen stehen alle auf einer Seite des Wassers.',
  rivers: [{ w: 4, p: [[52, -2, 1.4], [50, 30, 1.4], [46, 46, 0.3], [48, 60, 1.4], [44, 102, 1.4]] }],
  marks: [['muehle', 38, 30, 3], ['muehle', 34, 48, 3], ['muehle', 36, 66, 3]],
  village: [[28, 50, 5]],
  forest: [[66, 36, 6], [64, 64, 6]],
  fields: [[12, 30, 12, 10]]
});
regKarte({
  n: 'Die Tempelruinen von Oranth',
  nd: 'den Tempelruinen von Oranth',
  bio: 'herbst',
  asym: 1,
  d: 'Zwei verfallene Tempel stehen schief zueinander zwischen roten Bäumen. Der größere bietet mehr Deckung, der kleinere den besseren Blick.',
  marks: [['tempel', 28, 40, 7, 10], ['tempel', 54, 62, 5, -20]],
  hills: [[54, 62, 6, 1.1, 1.4, -20]],
  forest: [[60, 30, 6], [16, 64, 6]],
  rubble: [[40, 50, 4]]
});
regKarte({
  n: 'Die Lichtung im Faellwald',
  nd: 'der Lichtung im Faellwald',
  bio: 'herbst',
  d: 'Ein Kampf mitten im Wald: dichte Bäume an beiden Seiten, in der Mitte eine weite Lichtung mit einer alten Eiche.',
  forest: [[40, 50, 3.2], ...mir([4, 32, 8, 2.6, 90], [0, 68, 9, 2, 90], [17, 50, 3.4])],
  hills: mir([50, 34, 6, 0.2, 2, 0])
});
regKarte({
  n: 'Die tiefen Wälder von Eschmar',
  nd: 'den tiefen Wäldern von Eschmar',
  big: 1,
  bio: 'herbst',
  d: 'Ein bunter Herbstwald, von Schneisen durchzogen. In der Mitte eine Lichtung mit einem Steinkreis – die Schneisen führen alle dorthin.',
  marks: [['steinkreis', 40, 50, 6]],
  forest: mir([12, 34, 6, 1.8, 30], [36, 30, 5, 1.6, -20], [64, 34, 5, 1.6, 40], [20, 54, 4], [70, 56, 3]),
  hills: mir([48, 20, 4, 1, 1.6, 0]),
  swamp: mir([28, 44, 2.5])
});
