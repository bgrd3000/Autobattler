/* Autobattler · Karten der Landschaft Grasland (Umbau Stufe 5, claude/umbau-stufe-5d.md).
   Jede Karte meldet sich mit regKarte({ … }) an (20-world.js). Neue Karte: Block anhängen.
   Raster 80 × 100, Spieler unten; mir/mirM spiegeln punktsymmetrisch (fair). Felder: n Name, d Kurzbeschreibung,
   bio Landschaft, big große Karte, hills, forest, rivers, lakes, swamp, rubble, ruins, village, fields, hedges, marks … */
regKarte({
  n: 'Die Furt an der Albrin',
  nd: 'der Furt an der Albrin',
  d: 'Ein breiter Fluss teilt das Feld, nur zwei Furten führen hinüber. Wer sie zuerst besetzt, bestimmt, wo gekämpft wird.',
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
});
regKarte({
  n: 'Der Pass von Dunhelm',
  nd: 'dem Pass von Dunhelm',
  d: 'Dichte Wälder an beiden Flanken lassen nur einen offenen Pass in der Mitte – ein Bach schlängelt sich hindurch.',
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
});
regKarte({
  n: 'Das Hochland von Caern',
  nd: 'dem Hochland von Caern',
  d: 'Ein Gewirr aus Kuppen rund um einen Bergsee. Wer die Höhen hält, schießt weiter und schlägt härter.',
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
});
regKarte({
  n: 'Die Sümpfe von Morvel',
  nd: 'den Sümpfen von Morvel',
  d: 'Morast in der Mitte bremst jeden Vorstoß; feste Wege führen nur über die Ränder und zwei kleine Weiher.',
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
});
regKarte({
  n: 'Die Grasweite von Ostrel',
  nd: 'der Grasweite von Ostrel',
  d: 'Weites, offenes Grasland mit einem flachen Fluss – Reiterland. Kaum Deckung, nur ein paar Hügel.',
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
});
regKarte({
  n: 'Die Feste Dravenhold',
  nd: 'der Feste Dravenhold',
  d: 'Hohe Kuppen in den Ecken und ein Gebirgsbach mit einer einzigen Furt in der Mitte.',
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
});
/* Paket 3: neue Karten mit Dorf, Feldern, Hecken, Ruinen und Geröll (punktsymmetrisch, damit fair) */
regKarte({
  n: 'Aldwick am Kreuzweg',
  nd: 'Aldwick am Kreuzweg',
  d: 'Ein Dorf zwischen Feldern und Hecken. Die Häuser bieten Deckung, das Korn verbirgt anrückende Truppen.',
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
});
regKarte({
  n: 'Die Ruinen von Varnhal',
  nd: 'den Ruinen von Varnhal',
  d: 'Die Reste einer Festung auf einem Hügel, umgeben von Geröll. Deckung gibt es reichlich, Platz für Reiterei kaum.',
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
});
regKarte({
  n: 'Das Heckenland von Brannoc',
  nd: 'dem Heckenland von Brannoc',
  d: 'Felder, durchzogen von dichten Hecken – jeder Sturmangriff bleibt hier hängen.',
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
});
regKarte({
  n: 'Der Geröllhang von Skarth',
  nd: 'dem Geröllhang von Skarth',
  d: 'Zwei breite Geröllhügel an den Flanken, dazwischen ein schmaler Korridor mit Wäldchen.',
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
});
regKarte({
  n: 'Die Kornfelder an der Velmar',
  nd: 'den Kornfeldern an der Velmar',
  d: 'Reife Felder an einem Fluss mit Furt; zwei Weiler wachen über den Übergang.',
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
});
regKarte({
  n: 'Die Trümmer von Burg Orsk',
  nd: 'den Trümmern von Burg Orsk',
  d: 'Eine zerfallene Doppelfeste auf einem Hügel, flankiert von Sümpfen und Hecken.',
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
});
regKarte({
  n: 'Der Gratweg von Kelmor',
  nd: 'dem Gratweg von Kelmor',
  d: 'Zwei lange Grate an den Seiten formen ein Tal – wer oben steht, sieht alles, wer unten läuft, kommt schneller voran.',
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
});
regKarte({
  n: 'Der Weltenbaum Ysgar',
  nd: 'dem Weltenbaum Ysgar',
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
});
regKarte({
  n: 'Die Stufenpyramide von Ankhar',
  nd: 'der Stufenpyramide von Ankhar',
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
});
regKarte({
  n: 'Der Mühlenhügel von Thalbrück',
  nd: 'dem Mühlenhügel von Thalbrück',
  d: 'Auf einer sanften Kuppe dreht sich eine Windmühle über reifen Feldern. Hecken teilen das Land in Parzellen.',
  marks: [['muehle', 40, 50, 6]],
  hills: [[40, 50, 9, 1, 1.4, 70]],
  fields: mir([18, 40, 16, 10], [24, 60, 12, 8]),
  hedges: mirL([10, 34, 28, 34], [32, 64, 32, 74]),
  forest: mir([70, 24, 5])
});
regKarte({
  n: 'Der Zusammenfluss von Ydra und Senn',
  nd: 'dem Zusammenfluss von Ydra und Senn',
  d: 'Zwei Flüsse durchziehen das Feld, jeder mit nur einer Furt. Wer schnell übersetzt, kann den Gegner zwischen beiden Ufern fangen.',
  rivers: [
    { w: 6, p: [[-2, 36, 2], [20, 37, 2], [26, 37, 0.3], [32, 37, 0.3], [38, 36, 2], [82, 35, 2]] },
    { w: 6, p: [[-2, 65, 2], [42, 64, 2], [48, 63, 0.3], [54, 63, 0.3], [60, 63, 2], [82, 64, 2]] }
  ],
  forest: mir([12, 50, 5], [64, 22, 4]),
  hills: mir([40, 24, 6, 1, 1.6, 0])
});
regKarte({
  n: 'Die Seen von Lirwen',
  nd: 'den Seen von Lirwen',
  d: 'Ein Dutzend kleiner Seen zersplittert das Feld in schmale Landbrücken. Große Regimenter tun sich schwer, Plänkler fühlen sich wohl.',
  lakes: [[40, 50, 4, 3, 1.6], ...mir([24, 40, 4, 3, 1.6], [54, 36, 3, 4, 1.6], [16, 58, 3, 3, 1.4], [32, 26, 3, 2.5, 1.4])],
  forest: mir([66, 54, 4], [8, 30, 4]),
  hills: mir([46, 22, 5, 1, 1.4, 60])
});
regKarte({
  n: 'Die Insel im Senn',
  nd: 'der Insel im Senn',
  d: 'Ein Flussring umschließt eine bewaldete Insel. Nur über vier Furten gelangt man hinüber – die Insel ist eine natürliche Festung.',
  rivers: [mring(40, 50, 15, 16, 5)],
  forest: [[40, 50, 5]],
  hills: [[40, 50, 7, 1, 1, 0]],
  village: mir([14, 30, 4])
});
regKarte({
  n: 'Die Königsstraße nach Aldhaven',
  nd: 'der Königsstraße nach Aldhaven',
  d: 'Eine alte Handelsstraße verbindet drei Weiler. Felder und Hecken säumen den Weg, auf dem die Heere aufeinandertreffen.',
  village: [[40, 50, 5], ...mir([40, 32, 4])],
  fields: mir([22, 44, 12, 10], [58, 34, 10, 8]),
  hedges: mirL([14, 38, 30, 38], [50, 26, 50, 38]),
  forest: mir([8, 60, 5])
});
regKarte({
  n: 'Die Grenzfeste Wardholm',
  nd: 'der Grenzfeste Wardholm',
  d: 'Eine geschleifte Grenzfestung liegt quer über dem Feld. Zwei Turmruinen markieren die alten Tore.',
  ruins: mir([28, 50, 5], [52, 50, 5]),
  marks: mirM(['turm', 16, 50, 4]),
  rubble: mir([40, 38, 4]),
  hills: mir([16, 50, 6, 1, 1.4, 0]),
  forest: mir([66, 24, 5])
});
regKarte({
  n: 'Die Schlingen der Ydra',
  nd: 'den Schlingen der Ydra',
  d: 'Ein Fluss windet sich in engen Schleifen über das Feld. Mehrere Furten erlauben Übergänge – aber nie dort, wo man sie braucht.',
  rivers: [riv(5, [-2, 22, 1.6], [16, 30, 1.6], [24, 46, 0.3], [14, 58, 1.6], [26, 66, 1.6], [40, 50, 0.3])],
  forest: mir([60, 22, 5], [8, 42, 4]),
  hills: mir([36, 30, 5, 1, 1.6, 20])
});
regKarte({
  n: 'Die Zwillingspyramiden von Sethra',
  nd: 'den Zwillingspyramiden von Sethra',
  d: 'Zwei Stufenpyramiden stehen sich am Waldrand gegenüber. Wer seine Pyramide hält und die gegnerische nimmt, sieht das ganze Feld.',
  marks: mirM(['pyramide', 24, 38, 7]),
  forest: mir([8, 56, 6], [44, 26, 4]),
  swamp: mir([60, 44, 4])
});
regKarte({
  n: 'Die Hohe Mauer von Kastrel',
  nd: 'der Hohen Mauer von Kastrel',
  d: 'Die Reste einer endlosen Mauer ziehen sich quer über das Feld, unterbrochen von Lücken. Wer eine Lücke hält, hält den Weg.',
  ruins: mir([6, 50, 3], [18, 50, 3], [30, 50, 3]),
  marks: mirM(['turm', 24, 50, 3]),
  forest: mir([60, 28, 5]),
  hills: mir([40, 30, 5, 1, 1.8, 0])
});
regKarte({
  n: 'Die Kreuzfurt von Brennholm',
  nd: 'der Kreuzfurt von Brennholm',
  d: 'Zwei Flüsse kreuzen sich in der Mitte des Feldes – genau dort, wo die einzige seichte Stelle liegt.',
  rivers: [
    { w: 6, p: [[-2, 26, 2], [30, 44, 2], [36, 48, 0.3], [44, 52, 0.3], [50, 56, 2], [82, 74, 2]] },
    { w: 6, p: [[82, 26, 2], [50, 44, 2], [44, 48, 0.3], [36, 52, 0.3], [30, 56, 2], [-2, 74, 2]] }
  ],
  forest: mir([40, 26, 5]),
  hills: mir([12, 50, 6, 1, 1.4, 90])
});
/* Paket 7: 25 unsymmetrische Karten (asym: die Seiten sind verschieden – die Vorschau weist darauf hin) */
regKarte({
  n: 'Der Bergsturz von Haldor',
  nd: 'dem Bergsturz von Haldor',
  asym: 1,
  d: 'Ein Bergsturz hat einen Grat schräg über das Feld gelegt, ein Geröllfächer liegt zu seinen Füßen. Eine Seite steht im Schatten des Hangs, die andere hat freie Bahn.',
  hills: [[30, 34, 8, 1.5, 3, -30]],
  rubble: [[42, 46, 7], [50, 52, 5], [36, 54, 4]],
  forest: [[66, 70, 6], [12, 66, 4]]
});
regKarte({
  n: 'Die Marschen am Senn',
  nd: 'den Marschen am Senn',
  asym: 1,
  d: 'Ein Fluss zieht an einer Flanke entlang, an seinem Ufer liegt sumpfiges Marschland. Auf der anderen Flanke ist der Boden fest und offen.',
  rivers: [{ w: 7, p: [[14, -2, 2], [12, 30, 2], [14, 48, 0.3], [11, 56, 0.3], [13, 70, 2], [16, 102, 2]] }],
  swamp: [[24, 36, 6], [22, 62, 5]],
  hills: [[60, 50, 6, 1, 1.8, 90]],
  forest: [[70, 26, 4]]
});
regKarte({
  n: 'Der Einsame Riese von Thorvik',
  nd: 'dem Einsamen Riesen von Thorvik',
  asym: 1,
  d: 'Ein einzelner hoher Hügel auf der einen Seite, ein gewaltiger Baum auf der anderen. Höhe gegen Deckung – was wiegt mehr?',
  hills: [[22, 38, 10, 1.5, 1.3, 20]],
  marks: [['riesenbaum', 56, 62, 8]],
  forest: [[70, 34, 4]],
  lakes: [[44, 30, 3, 2, 1.4]]
});
regKarte({
  n: 'Das Fischerdorf Kelpwick',
  nd: 'dem Fischerdorf Kelpwick',
  asym: 1,
  d: 'Ein großer See nimmt eine Flanke ein, an seinem Ufer liegt ein Fischerdorf. Die andere Flanke ist offenes Weideland mit einer Kuppe.',
  lakes: [[18, 50, 10, 14, 2]],
  village: [[32, 42, 5]],
  hedges: [[34, 58, 44, 58]],
  hills: [[62, 60, 7, 1.1, 1.6, 40]],
  forest: [[66, 28, 4]]
});
regKarte({
  n: 'Das Delta der Velmar',
  nd: 'dem Delta der Velmar',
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
});
regKarte({
  n: 'Der Steinbruch von Granmoor',
  nd: 'dem Steinbruch von Granmoor',
  asym: 1,
  d: 'Ein aufgelassener Steinbruch mit Halden und Mauerresten. Geröll bremst Reiterei – nur am Rand gibt es festen Boden.',
  rubble: [[30, 40, 9], [46, 52, 7], [26, 60, 5]],
  ruins: [[36, 46, 4]],
  hills: [[18, 46, 6, 1.3, 1.8, 80]],
  forest: [[66, 38, 6]]
});
regKarte({
  n: 'Der Burghügel von Eldmark',
  nd: 'dem Burghügel von Eldmark',
  asym: 1,
  d: 'Ein Turm wacht auf einem Hügel über einem Dorf. Wer die Burg nimmt, hat Deckung und Höhe zugleich.',
  hills: [[54, 36, 8, 1.3, 1.3, 0]],
  marks: [['turm', 54, 34, 4]],
  ruins: [[50, 40, 3]],
  village: [[34, 56, 6]],
  fields: [[16, 50, 12, 10]],
  forest: [[68, 64, 5]]
});
regKarte({
  n: 'Die Ruinenstadt Thalassar',
  nd: 'der Ruinenstadt Thalassar',
  asym: 1,
  d: 'Die Trümmer einer versunkenen Stadt sind ungleich über das Feld verteilt – Gassen, Plätze, eingestürzte Türme.',
  ruins: [[24, 36, 5], [40, 44, 6], [56, 38, 4], [30, 58, 4], [52, 62, 5]],
  rubble: [[46, 54, 3], [18, 50, 3]],
  marks: [['turm', 40, 44, 3], ['obelisk', 30, 58, 2]],
  forest: [[68, 52, 4]]
});
regKarte({
  n: 'Der Heilige Hain von Ilwen',
  nd: 'dem Heiligen Hain von Ilwen',
  asym: 1,
  d: 'Ein uralter Baum, ein Schrein und eine heilige Quelle bilden ein Heiligtum am Rand des Feldes.',
  marks: [['riesenbaum', 58, 42, 7], ['schrein', 46, 54, 3, 15]],
  lakes: [[40, 58, 3, 2, 1.4]],
  forest: [[12, 60, 6], [66, 64, 4]],
  hills: [[22, 30, 6, 1.1, 1.6, 30]]
});
regKarte({
  n: 'Das Wrack am Kelmsee',
  nd: 'dem Wrack am Kelmsee',
  asym: 1,
  d: 'Ein großes Schiff liegt gekentert am Ufer eines Sees. Sein Rumpf ist die beste Deckung weit und breit – wenn man nah genug herankommt.',
  lakes: [[24, 40, 12, 9, 2]],
  marks: [['wrack', 38, 50, 7, 20]],
  rubble: [[44, 56, 3]],
  forest: [[66, 30, 5], [64, 70, 5]],
  hills: [[54, 64, 5, 1, 1.6, -20]]
});
regKarte({
  n: 'Der Marktbrunnen von Tressel',
  nd: 'dem Marktbrunnen von Tressel',
  d: 'Ein Städtchen mit großem Marktbrunnen in der Mitte. Gassen, Gärten und Mauern machen jeden Vorstoß zum Häuserkampf.',
  marks: [['brunnen', 40, 50, 4]],
  village: [...mir([32, 42, 5], [48, 40, 4], [26, 52, 4])],
  hedges: mirL([14, 34, 24, 34]),
  fields: mir([12, 60, 10, 8])
});
regKarte({
  n: 'Die Statuenallee von Caeradon',
  nd: 'der Statuenallee von Caeradon',
  d: 'Eine Allee aus steinernen Wächtern führt quer über das Feld. Zwischen den Statuen gibt es Deckung, auf der Allee freie Bahn.',
  marks: mirM(['statue', 16, 50, 3], ['statue', 28, 50, 3], ['statue', 4, 50, 3]),
  forest: mir([20, 30, 6], [56, 26, 5]),
  hills: [[40, 50, 5, 1, 2.6, 90]]
});
regKarte({
  n: 'Die Hafenruinen von Saltmere',
  nd: 'den Hafenruinen von Saltmere',
  asym: 1,
  d: 'Die Reste einer Hafenstadt an einem See: eingestürzte Lagerhäuser, ein Wrack an der Mole, ein alter Leuchtturm.',
  lakes: [[62, 48, 12, 14, 2]],
  ruins: [[44, 40, 5], [46, 58, 4], [36, 50, 3]],
  marks: [['wrack', 52, 64, 5, 60], ['turm', 50, 34, 3]],
  village: [[24, 46, 4]],
  forest: [[12, 70, 5]]
});
regKarte({
  n: 'Die zwei Furten der Hesk',
  nd: 'den zwei Furten der Hesk',
  d: 'Ein tiefer Fluss, über den nur zwei Furten führen – weit voneinander entfernt. Wer beide hält, diktiert den Kampf.',
  rivers: [riv(8, [-2, 50, 2.2], [14, 50, 0.3], [20, 50, 0.3], [28, 50, 2.2], [40, 50, 2.2])],
  forest: mir([40, 30, 5], [64, 34, 4]),
  village: mir([18, 36, 4])
});
regKarte({
  n: 'Der Riesenkreis von Gorm',
  nd: 'dem Riesenkreis von Gorm',
  d: 'Ein gewaltiger Steinkreis umschließt einen alten Baum. Der Ring teilt das Feld in innen und außen.',
  marks: [['steinkreis', 40, 50, 14], ['riesenbaum', 40, 50, 5]],
  forest: mir([12, 30, 5]),
  hills: mir([66, 34, 5, 1, 1.6, 20])
});
regKarte({
  n: 'Der Grenzbach Wendel',
  nd: 'dem Grenzbach Wendel',
  d: 'Ein schmaler Bach mit vielen Furten trennt zwei Weiler. Felder und Hecken begleiten ihn auf beiden Seiten.',
  rivers: [riv(4, [-2, 48, 0.4], [16, 50, 1], [28, 49, 0.3], [40, 50, 1])],
  village: mir([20, 38, 4]),
  fields: mir([40, 36, 12, 8]),
  hedges: mirL([8, 42, 30, 42])
});
regKarte({
  n: 'Die Portalruinen von Ys',
  nd: 'den Portalruinen von Ys',
  asym: 1,
  d: 'Ein zerbrochenes Portal, Ruinen einer Magierschule und ein Wald, in dem es nachts leuchtet.',
  marks: [['portal', 54, 40, 5, 25], ['turm', 30, 58, 3]],
  ruins: [[50, 46, 4], [34, 62, 4]],
  forest: [[16, 36, 7], [66, 66, 5]],
  hills: [[22, 70, 5, 1, 1.6, 0]]
});
/* Paket 8 (0.18): offene Felder und Waldgürtel. Flache Hügel (Höhe unter 0,5) sind nur Bild: sanft gewellter Boden
   ohne Anhöhen-Wirkung. Wald mit Streckung und Drehung: [x, y, r, Streckung, Drehung] */
regKarte({
  n: 'Das Feld von Aranthe',
  nd: 'dem Feld von Aranthe',
  d: 'Weites, freies Grasland. Nur zwei Wäldchen an den Rändern und sanfte Bodenwellen – hier entscheidet allein das Heer.',
  forest: mir([4, 42, 4, 1.4, 90]),
  hills: mir([58, 32, 9, 0.2, 2.2, 10], [22, 56, 8, 0.18, 2, -20])
});
regKarte({
  n: 'Der Waldgürtel von Tannwyr',
  nd: 'dem Waldgürtel von Tannwyr',
  d: 'Ein langer Waldstreifen zieht sich schräg über das Feld. Drei Lücken führen hindurch – wer sie hält, hält das Feld.',
  forest: mir([14, 56, 6, 2.6, -22]),
  rubble: [[40, 50, 3]],
  hills: mir([60, 24, 6, 1, 1.5, 0]),
  swamp: mir([28, 56, 2.5])
});
regKarte({
  n: 'Die Hügelkette von Orrin',
  nd: 'der Hügelkette von Orrin',
  d: 'Eine Kette aus Hügeln riegelt die Mitte ab, mit Sätteln dazwischen. Bewaldete Hänge bieten Deckung beim Aufstieg.',
  hills: [[40, 50, 6, 1.1, 2.4, 0], ...mir([14, 52, 6, 1.05, 1.8, 8])],
  forest: mir([26, 44, 2.6], [6, 44, 3]),
  rivers: []
});
/* Paket 9 (0.19): große Karten (big: 1) – doppelte Fläche, für das letzte Drittel des Feldzugs (mapPool).
   Im selben Raster 80 × 100, aber weiter gespreizt (× MAPK): Gelände etwas kleiner angeben, dafür mehr davon. */
regKarte({
  n: 'Das Königsfeld von Corvant',
  nd: 'dem Königsfeld von Corvant',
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
});
regKarte({
  n: 'Die Ufer der Morwenna',
  nd: 'den Ufern der Morwenna',
  big: 1,
  d: 'Ein breiter Strom teilt das Feld, nur drei Furten führen hinüber. Auf beiden Ufern Wälder, Hügel und ein Turm, der die mittlere Furt bewacht.',
  rivers: [riv(5, [-2, 50, 2], [12, 49, 1.8], [18, 49, 0.35], [24, 50, 2], [36, 51, 2], [40, 50, 0.35])],
  hills: mir([24, 34, 5, 1, 2, 10], [60, 30, 4, 1, 1.5, -20]),
  forest: mir([8, 30, 5, 1.8, 90], [42, 26, 4], [70, 40, 3.4], [56, 16, 4, 1.8, 20]),
  village: mir([62, 40, 3]),
  fields: mir([66, 32, 8, 5]),
  marks: mirM(['turm', 46, 44, 2.5]),
  swamp: mir([30, 56, 2.5])
});
