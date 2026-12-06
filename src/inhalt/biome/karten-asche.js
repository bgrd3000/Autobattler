/* Autobattler · Karten der Landschaft Aschland (Umbau Stufe 5, claude/umbau-stufe-5d.md).
   Jede Karte meldet sich mit regKarte({ … }) an (20-world.js). Neue Karte: Block anhängen.
   Raster 80 × 100, Spieler unten; mir/mirM spiegeln punktsymmetrisch (fair). Felder: n Name, d Kurzbeschreibung,
   bio Landschaft, big große Karte, hills, forest, rivers, lakes, swamp, rubble, ruins, village, fields, hedges, marks … */
/* Paket 6: 27 weitere Karten (Spiegelpaare über mir/mirM/riv, damit alles punktsymmetrisch bleibt) */
regKarte({
  n: 'Der Schlund des Kharbrak',
  nd: 'dem Schlund des Kharbrak',
  bio: 'asche',
  d: 'Aus Rissen in der Erde quillt Lava, ringsum liegt Asche. Wer in die Glut gedrängt wird, verbrennt – Manöver hier wollen gut überlegt sein.',
  lava: [[40, 50, 4], ...mir([30, 38, 2.5])],
  ash: mir([22, 46, 7], [52, 30, 5]),
  hills: mir([14, 24, 7, 1.2, 1.8, 30], [62, 40, 5, 1, 1.5, -20]),
  rubble: mir([46, 40, 4])
});
regKarte({
  n: 'Drachenhort',
  nd: 'dem Drachenhort',
  bio: 'asche',
  d: 'Der gewaltige Schädel eines Drachen liegt in einer Aschesenke. Seine Knochen bieten Deckung, die verbrannte Erde ringsum keine.',
  marks: [['drachenschaedel', 40, 50, 9, 90]],
  ash: [[40, 50, 14], ...mir([18, 30, 6])],
  rubble: mir([26, 58, 4], [66, 36, 4]),
  hills: mir([12, 74, 7, 1.1, 1.8, -30])
});
regKarte({
  n: 'Die Aschefelder von Surth',
  nd: 'den Aschefeldern von Surth',
  bio: 'asche',
  d: 'Ein ausgebranntes Dorf in einer Ebene aus Asche. Hier und da glimmt noch Glut im Boden.',
  ruins: [[40, 50, 6], ...mir([22, 36, 3])],
  ash: mir([30, 44, 10], [60, 28, 6]),
  lava: mir([18, 60, 1.6]),
  hills: mir([64, 44, 5, 1, 1.4, 45])
});
regKarte({
  n: 'Die verbrannte Erde von Ignarr',
  nd: 'der verbrannten Erde von Ignarr',
  asym: 1,
  bio: 'asche',
  d: 'Ein Waldbrand hat die halbe Ebene in Asche gelegt. Auf der einen Seite stehen noch dichte Wälder, die andere ist kahl und offen.',
  ash: [[56, 40, 12], [62, 64, 9], [40, 50, 6]],
  forest: [[14, 34, 8], [20, 62, 7], [8, 50, 5]],
  lava: [[60, 46, 1.6]],
  hills: [[38, 26, 5, 1, 1.6, 0]]
});
regKarte({
  n: 'Der Krater von Morghast',
  nd: 'dem Krater von Morghast',
  asym: 1,
  bio: 'asche',
  d: 'Ein Meteoritenkrater mit Ringwall und Glutsee liegt abseits der Mitte. Sein Rand ist die beste Anhöhe des Feldes.',
  hills: [[50, 40, 4, 1.1, 2.6, 0], [58, 50, 4, 1.1, 2.6, 90], [50, 60, 4, 1.1, 2.6, 0], [42, 50, 4, 1.1, 2.6, 90]],
  lava: [[50, 50, 3]],
  ash: [[50, 50, 13]],
  rubble: [[20, 34, 5]],
  forest: [[14, 66, 5]]
});
regKarte({
  n: 'Der Drachenpass von Vyrm',
  nd: 'dem Drachenpass von Vyrm',
  asym: 1,
  bio: 'asche',
  d: 'Zwischen zwei Felskuppen liegt der Schädel eines Drachen im Pass. Daneben glüht eine Lavaspalte.',
  hills: [[24, 46, 8, 1.4, 1.4, 0], [60, 56, 6, 1.2, 1.6, 30]],
  marks: [['drachenschaedel', 42, 50, 6, 70]],
  lava: [[50, 38, 2]],
  ash: [[44, 50, 9]]
});
regKarte({
  n: 'Der Lavastrom des Brakhul',
  nd: 'dem Lavastrom des Brakhul',
  asym: 1,
  bio: 'asche',
  d: 'Ein Lavastrom wälzt sich schräg über das Feld. Nur an erkalteten Stellen kann man ihn queren.',
  lava: [[10, 24, 2.4], [18, 30, 2.4], [26, 36, 2.2], [46, 52, 2.2], [54, 58, 2.4], [62, 64, 2.4], [70, 70, 2.2]],
  ash: [[36, 44, 6], [24, 32, 8], [58, 60, 8]],
  hills: [[60, 30, 6, 1.2, 1.8, 40]],
  rubble: [[20, 64, 5]]
});
regKarte({
  n: 'Die Zwillingstore von Azhur',
  nd: 'den Zwillingstoren von Azhur',
  bio: 'asche',
  d: 'Zwei Portale stehen sich auf verbrannter Erde gegenüber. Wer sie hält, bewacht die Tore zu einer anderen Welt – und das schwärzeste Feld weit und breit.',
  marks: mirM(['portal', 22, 38, 5, 0]),
  ash: mir([22, 38, 9], [50, 34, 5]),
  lava: mir([34, 56, 1.6]),
  rubble: mir([60, 30, 4])
});
regKarte({
  n: 'Die brennenden Felder von Pyrrhak',
  nd: 'den brennenden Feldern von Pyrrhak',
  bio: 'asche',
  asym: 1,
  d: 'Ein Teil der Felder steht noch, der Rest ist verbrannt. Glut frisst sich durch das Korn – wer hier zögert, steht bald in den Flammen.',
  fields: [[14, 30, 18, 12], [16, 62, 14, 10]],
  ash: [[52, 42, 10], [56, 64, 8]],
  lava: [[48, 48, 1.4], [60, 58, 1.4]],
  village: [[30, 46, 4]],
  hedges: [[10, 46, 22, 46]]
});
regKarte({
  n: 'Der schwarze Wald von Charnak',
  nd: 'dem schwarzen Wald von Charnak',
  bio: 'asche',
  d: 'Ein toter, schwarzer Wald, in dem nichts mehr wächst. Zwischen den kahlen Stämmen glimmt es noch.',
  forest: [[40, 50, 6], ...mir([18, 34, 8], [56, 28, 6], [14, 60, 6])],
  ash: mir([30, 44, 6]),
  lava: mir([36, 36, 1.2])
});
regKarte({
  n: 'Die Lavafelder von Thrakul',
  nd: 'den Lavafeldern von Thrakul',
  bio: 'asche',
  d: 'Erkaltete Lavaströme haben das Land in schwarze Inseln zerteilt, zwischen denen es noch glüht.',
  lava: [[40, 50, 2.6], ...mir([26, 42, 2], [54, 40, 1.8], [18, 56, 1.8], [36, 32, 1.6])],
  ash: [[40, 50, 12], ...mir([20, 30, 6])],
  hills: mir([64, 50, 5, 1.2, 1.4, 0])
});
