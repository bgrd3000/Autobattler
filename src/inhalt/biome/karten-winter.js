/* Autobattler · Karten der Landschaft Winter (Umbau Stufe 5, claude/umbau-stufe-5d.md).
   Jede Karte meldet sich mit regKarte({ … }) an (20-world.js). Neue Karte: Block anhängen.
   Raster 80 × 100, Spieler unten; mir/mirM spiegeln punktsymmetrisch (fair). Felder: n Name, d Kurzbeschreibung,
   bio Landschaft, big große Karte, hills, forest, rivers, lakes, swamp, rubble, ruins, village, fields, hedges, marks … */
/* Paket 4: unregelmäßige Hügel und Höhenzüge ([x, y, r, Höhe, Streckung, Winkel°]) und eigene Biome (bio) */
regKarte({
  n: 'Der Schneepass von Hrimgard',
  nd: 'dem Schneepass von Hrimgard',
  d: 'Verschneite Grate ziehen sich diagonal über das Feld, Nadelwälder säumen die Ränder, in der Mitte ein stiller See.',
  bio: 'winter',
  hills: [
    [20, 30, 7, 1.3, 2.6, 25],
    [60, 70, 7, 1.3, 2.6, 25],
    [62, 22, 6, 1.1, 1.6, -40],
    [18, 78, 6, 1.1, 1.6, -40]
  ],
  forest: [
    [8, 50, 7],
    [72, 50, 7],
    [38, 20, 5],
    [42, 80, 5]
  ],
  lakes: [[40, 50, 7, 4, 1.4]]
});
regKarte({
  n: 'Die Wachtürme von Isvald',
  nd: 'den Wachtürmen von Isvald',
  bio: 'winter',
  d: 'Zwei verfallene Wachtürme krönen verschneite Grate. Zwischen ihnen liegt ein schmaler See – bei Frost eine Brücke aus Eis.',
  marks: [
    ['turm', 24, 30, 4],
    ['turm', 56, 70, 4]
  ],
  hills: [
    [24, 30, 7, 1.3, 2.4, -10],
    [56, 70, 7, 1.3, 2.4, -10]
  ],
  lakes: [[40, 50, 9, 3, 1.6]],
  forest: [
    [70, 30, 5],
    [10, 70, 5]
  ]
});
regKarte({
  n: 'Die Kristallhöhen von Skaldr',
  nd: 'den Kristallhöhen von Skaldr',
  bio: 'winter',
  d: 'Auf zwei Eiskuppen wachsen leuchtende Kristallfelsen aus dem Boden. Dazwischen glitzern zwei gefrorene Seen.',
  marks: mirM(['kristall', 24, 34, 5]),
  hills: mir([24, 34, 8, 1.3, 1.6, 50]),
  lakes: mir([56, 38, 5, 3, 1.4]),
  forest: mir([8, 56, 5], [66, 20, 4])
});
regKarte({
  n: 'Die Gletscherzunge des Fimbur',
  nd: 'der Gletscherzunge des Fimbur',
  bio: 'winter',
  d: 'Eine Gletscherzunge hat Grate und Rinnen ins Eis geschliffen. Schmelzwasserseen liegen zwischen den Höhen.',
  hills: mir([28, 30, 6, 1.2, 3, -35], [58, 46, 5, 1.1, 2.5, -35]),
  lakes: mir([16, 48, 4, 3, 1.4]),
  forest: mir([66, 22, 4])
});
regKarte({
  n: 'Der Bärenwald von Ursgard',
  nd: 'dem Bärenwald von Ursgard',
  bio: 'winter',
  d: 'Ein tief verschneiter Nadelwald mit wenigen Lichtungen. Reiterei kommt kaum voran, Bogenschützen finden kaum Ziele.',
  forest: [[40, 50, 6], ...mir([16, 34, 9], [54, 26, 7], [10, 60, 6])],
  hills: mir([30, 38, 4, 1, 1.4, 0])
});
regKarte({
  n: 'Das Winterlager von Frostholm',
  nd: 'dem Winterlager von Frostholm',
  bio: 'winter',
  d: 'Zwei verschneite Weiler mit Mühle an einem zugefrorenen Fluss. Bei Tauwetter trennt der Fluss die Heere, bei Frost verbindet er sie.',
  village: mir([22, 38, 5]),
  marks: mirM(['muehle', 32, 30, 3]),
  rivers: [riv(6, [-2, 50, 1.6], [20, 50, 1.6], [30, 49, 0.4], [40, 50, 0.4])],
  forest: mir([66, 30, 5])
});
regKarte({
  n: 'Der Mondsee von Silvarn',
  nd: 'dem Mondsee von Silvarn',
  asym: 1,
  bio: 'winter',
  d: 'Ein sichelförmiger See schmiegt sich um eine verschneite Kuppe. Bei Frost wird aus dem Hindernis eine Abkürzung.',
  rivers: [{ w: 7, p: [[22, 30, 1.8], [36, 26, 1.8], [50, 30, 1.8], [58, 42, 1.8], [56, 56, 1.8], [46, 64, 1.8]] }],
  hills: [[42, 44, 6, 1.2, 1.2, 0]],
  forest: [[12, 60, 6], [68, 70, 4]]
});
regKarte({
  n: 'Das Holzfällerlager von Tannvik',
  nd: 'dem Holzfällerlager von Tannvik',
  asym: 1,
  bio: 'winter',
  d: 'Ein Holzfällerdorf mitten im Winterwald. Gerodete Schneisen bieten die einzigen offenen Wege.',
  forest: [[16, 30, 8], [64, 26, 7], [20, 70, 7], [62, 66, 6], [40, 40, 4]],
  village: [[38, 56, 5]],
  rubble: [[48, 64, 3]]
});
regKarte({
  n: 'Die Eisfurt der Hrimma',
  nd: 'der Eisfurt der Hrimma',
  asym: 1,
  bio: 'winter',
  d: 'Ein breiter Fluss zieht schräg über das Feld, nur eine Furt führt hinüber. Bei Frost ist er eine einzige Eisfläche.',
  rivers: [{ w: 8, p: [[-2, 30, 2], [26, 42, 2], [34, 46, 0.3], [42, 50, 0.3], [50, 54, 2], [82, 70, 2]] }],
  forest: [[14, 60, 6], [62, 30, 5]],
  hills: [[60, 76, 5, 1.1, 1.6, 20]]
});
regKarte({
  n: 'Die Nebelpforte von Skjald',
  nd: 'der Nebelpforte von Skjald',
  bio: 'winter',
  asym: 1,
  d: 'Hoch auf einem verschneiten Grat steht ein Portal, aus dem eisiger Nebel quillt. Der Weg hinauf ist steil und offen.',
  hills: [[50, 34, 8, 1.5, 2.4, -20]],
  marks: [['portal', 50, 32, 5, -20]],
  forest: [[14, 40, 7], [20, 66, 6], [66, 64, 5]],
  lakes: [[32, 56, 5, 3, 1.4]]
});
regKarte({
  n: 'Der Eissee von Kaldvann',
  nd: 'dem Eissee von Kaldvann',
  bio: 'winter',
  d: 'Ein großer See füllt die Mitte des Feldes. Bei Tauwetter zwingt er zum Umweg über die Ufer, bei Frost wird er zur Bühne.',
  lakes: [[40, 50, 16, 10, 2]],
  forest: mir([10, 30, 6], [66, 40, 4]),
  hills: mir([20, 70, 5, 1.1, 1.8, 30])
});
regKarte({
  n: 'Das Bergkloster von Hvitfell',
  nd: 'dem Bergkloster von Hvitfell',
  bio: 'winter',
  asym: 1,
  d: 'Ein Kloster auf einem verschneiten Bergsporn, darunter ein Brunnen im Tal. Die Mönche haben das Feld längst verlassen.',
  hills: [[26, 36, 8, 1.4, 1.8, 30]],
  ruins: [[26, 34, 4]],
  marks: [['schrein', 26, 34, 3, 30], ['brunnen', 52, 60, 3]],
  village: [[56, 62, 4]],
  forest: [[64, 30, 6], [12, 64, 5]]
});
regKarte({
  n: 'Die Schneefelder von Vinterhal',
  nd: 'den Schneefeldern von Vinterhal',
  bio: 'winter',
  d: 'Eine offene, verschneite Ebene. Nadelwald säumt die Seiten, in der Mitte liegt nur Schnee unter weitem Himmel.',
  forest: mir([2, 34, 6, 2.4, 90], [8, 62, 3]),
  hills: mir([30, 40, 9, 0.22, 2, 0], [62, 54, 6, 0.18, 1.6, 30])
});
regKarte({
  n: 'Das Eisfeld von Glaccor',
  nd: 'dem Eisfeld von Glaccor',
  big: 1,
  bio: 'winter',
  d: 'Ein zugefrorener See in der Mitte, rundherum verschneite Grate und dunkle Tannen. Bei Frost trägt das Eis, sonst muss man um den See herum.',
  lakes: [[40, 50, 9, 6, 1.4]],
  hills: mir([14, 32, 5, 1, 2.6, 60], [56, 30, 4, 1, 1.8, -30], [34, 70, 8, 0.2, 2, 0]),
  forest: mir([4, 50, 5, 2, 90], [30, 24, 3], [70, 22, 3]),
  marks: mirM(['wrack', 26, 46, 2])
});
