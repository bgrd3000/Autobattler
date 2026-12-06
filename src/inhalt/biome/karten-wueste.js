/* Autobattler · Karten der Landschaft Wüste (Umbau Stufe 5, claude/umbau-stufe-5d.md).
   Jede Karte meldet sich mit regKarte({ … }) an (20-world.js). Neue Karte: Block anhängen.
   Raster 80 × 100, Spieler unten; mir/mirM spiegeln punktsymmetrisch (fair). Felder: n Name, d Kurzbeschreibung,
   bio Landschaft, big große Karte, hills, forest, rivers, lakes, swamp, rubble, ruins, village, fields, hedges, marks … */
regKarte({
  n: 'Die Oase von Zahir',
  nd: 'der Oase von Zahir',
  d: 'Eine Wasserstelle mit Palmen inmitten von Dünen und roten Felsrücken – um jeden Schatten wird gekämpft.',
  bio: 'wueste',
  hills: [
    [15, 25, 8, 0.9, 2.4, -20],
    [65, 75, 8, 0.9, 2.4, -20],
    [64, 28, 7, 1.1, 1.8, 35],
    [16, 72, 7, 1.1, 1.8, 35]
  ],
  lakes: [[40, 50, 6, 5, 1.8]],
  forest: [
    [33, 44, 4],
    [47, 56, 4],
    [47, 43, 3],
    [33, 57, 3]
  ],
  rubble: [
    [10, 45, 4],
    [70, 55, 4]
  ],
  ruins: [
    [72, 40, 4],
    [8, 60, 4]
  ]
});
/* Paket 5: Wahrzeichen (marks: [Art, x, y, Größe, Drehung°]) – Bild in paintMarks, Wirkung über das Gelände darunter */
regKarte({
  n: 'Der Sonnentempel von Rashan',
  nd: 'dem Sonnentempel von Rashan',
  bio: 'wueste',
  d: 'Ein halb versandeter Säulentempel beherrscht die Mitte – wer ihn hält, steht in Deckung. Auf zwei Dünenkämmen wachen uralte Obelisken über das Feld.',
  marks: [
    ['tempel', 40, 50, 9, 0],
    ['obelisk', 16, 28, 3],
    ['obelisk', 64, 72, 3]
  ],
  hills: [
    [16, 28, 8, 1, 2.2, -15],
    [64, 72, 8, 1, 2.2, -15]
  ],
  rubble: [
    [28, 40, 4],
    [52, 60, 4]
  ],
  forest: [
    [70, 32, 3],
    [10, 68, 3]
  ]
});
regKarte({
  n: 'Die Schlucht von Qarim',
  nd: 'der Schlucht von Qarim',
  bio: 'wueste',
  d: 'Zwei lange Felswände bilden eine Schlucht. Durch ihre Mitte führt der einzige schnelle Weg – von den Rändern aus beschießt man ihn mühelos.',
  hills: mir([22, 50, 7, 1.4, 4, 88]),
  rubble: mir([30, 32, 4], [14, 70, 4]),
  ruins: mir([40, 28, 3])
});
regKarte({
  n: 'Das Dünenmeer von Kharun',
  nd: 'dem Dünenmeer von Kharun',
  bio: 'wueste',
  d: 'Endlose Dünenkämme ziehen sich schräg über das Feld. Jeder Kamm ist eine kleine Anhöhe, jede Senke ein toter Winkel.',
  hills: [[40, 50, 6, 0.9, 2.6, -25], ...mir([20, 34, 6, 0.9, 2.6, -25], [56, 26, 5, 0.9, 2.4, -25], [8, 54, 5, 0.9, 2, -25])]
});
regKarte({
  n: 'Die Feste Sahrim',
  nd: 'der Feste Sahrim',
  bio: 'wueste',
  d: 'Eine Lehmfestung bewacht zwei Brunnen in der Wüste. Wer das Wasser hält, hält die Stellung.',
  ruins: [[40, 50, 7]],
  lakes: mir([20, 36, 3, 2.5, 1.4]),
  forest: mir([24, 32, 3]),
  hills: mir([62, 28, 6, 1, 2, -10]),
  rubble: mir([50, 64, 4])
});
regKarte({
  n: 'Die Klippen von Ashtar',
  nd: 'den Klippen von Ashtar',
  asym: 1,
  bio: 'wueste',
  d: 'Eine lange Felskante zieht sich durch ein Drittel des Feldes. Wer oben steht, überblickt die offene Ebene darunter – wer unten steht, muss hinauf.',
  hills: [[22, 34, 7, 1.4, 3.2, 5], [60, 34, 7, 1.4, 2.6, -5]],
  rubble: [[40, 40, 4], [16, 44, 3]],
  ruins: [[60, 30, 3]]
});
regKarte({
  n: 'Die Karawanenrast von Tamrah',
  nd: 'der Karawanenrast von Tamrah',
  asym: 1,
  bio: 'wueste',
  d: 'Eine Wasserstelle, an der Karawanen rasten, liegt nahe an einer Seite. Zerfallene Gemäuer bieten Schatten, Dünen den Blick.',
  lakes: [[28, 62, 4, 3, 1.6]],
  forest: [[22, 58, 3], [34, 66, 3]],
  ruins: [[40, 56, 4], [56, 36, 4]],
  hills: [[62, 26, 7, 0.9, 2.2, -30], [16, 30, 6, 0.9, 2, 20]]
});
regKarte({
  n: 'Die Sturmebene von Haboor',
  nd: 'der Sturmebene von Haboor',
  asym: 1,
  bio: 'wueste',
  d: 'Auf der einen Seite treiben Dünen, auf der anderen ragt ein roter Felsklotz auf. Dazwischen nur Sand.',
  hills: [[18, 30, 5, 0.9, 2.4, -20], [30, 40, 5, 0.9, 2.2, -20], [14, 46, 4, 0.9, 2, -20], [60, 62, 8, 1.5, 1.2, 0]],
  rubble: [[56, 70, 4]]
});
regKarte({
  n: 'Die Wrackbucht von Saphar',
  nd: 'der Wrackbucht von Saphar',
  bio: 'wueste',
  asym: 1,
  d: 'An einer Bucht in der Wüste liegen die Gerippe zweier Schiffe aus einer Zeit, als hier noch Meer war.',
  lakes: [[14, 50, 10, 16, 2]],
  marks: [['wrack', 28, 38, 5, -30], ['wrack', 30, 62, 5, 40]],
  hills: [[58, 40, 7, 1, 2, 70], [62, 66, 5, 0.9, 2, 20]],
  rubble: [[46, 52, 4]]
});
regKarte({
  n: 'Der Brunnenhof von Ilmun',
  nd: 'dem Brunnenhof von Ilmun',
  bio: 'wueste',
  d: 'Ein ummauerter Hof mit tiefem Brunnen – das einzige Wasser im Umkreis. Ruinen und Palmen säumen den Platz.',
  marks: [['brunnen', 40, 50, 4]],
  ruins: mir([32, 44, 4], [48, 44, 3]),
  forest: mir([30, 58, 3]),
  hills: mir([14, 28, 7, 1, 2, -20])
});
regKarte({
  n: 'Das Labyrinth von Khessar',
  nd: 'dem Labyrinth von Khessar',
  bio: 'wueste',
  d: 'Rote Felstürme und Geröll bilden ein Labyrinth aus Gängen. Große Formationen zerfallen hier, kleine Trupps sind im Vorteil.',
  hills: mir([22, 40, 4, 1.3, 1.2, 0], [40, 34, 4, 1.3, 1.6, 40], [58, 42, 4, 1.3, 1.2, 0], [30, 54, 3, 1.2, 1.4, -30]),
  rubble: mir([30, 34, 4], [48, 46, 3], [14, 50, 3])
});
regKarte({
  n: 'Die Oasen von Nebira',
  nd: 'den Oasen von Nebira',
  bio: 'wueste',
  asym: 1,
  d: 'Drei kleine Wasserstellen liegen schräg über die Wüste verteilt, jede mit ein paar Palmen. Dazwischen nur Sand und Sonne.',
  lakes: [[20, 32, 3, 3, 1.4], [42, 50, 4, 3, 1.4], [62, 68, 3, 3, 1.4]],
  forest: [[24, 30, 3], [46, 48, 3], [58, 70, 3]],
  hills: [[60, 30, 6, 0.9, 2.4, -30], [18, 66, 6, 0.9, 2.2, 20]]
});
regKarte({
  n: 'Die Ebene von Sarun',
  nd: 'der Ebene von Sarun',
  big: 1,
  bio: 'wueste',
  d: 'Flimmernde Sandebene mit zwei Pyramiden an den Flanken und einer Oase in der Mitte. Dünenkämme brechen die Sicht, Ruinen bieten Deckung.',
  marks: mirM(['pyramide', 12, 40, 6]),
  lakes: [[40, 50, 3, 2.4, 1.2]],
  forest: mir([36, 46, 2], [46, 46, 1.8]),
  hills: mir([30, 30, 5, 1, 2.8, 20], [62, 46, 4, 1, 2, -40], [50, 22, 9, 0.2, 2.2, 0]),
  ruins: mir([24, 52, 3]),
  rubble: mir([56, 34, 3])
});
