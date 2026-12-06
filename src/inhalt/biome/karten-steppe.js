/* Autobattler · Karten der Landschaft Steppe (Umbau Stufe 5, claude/umbau-stufe-5d.md).
   Jede Karte meldet sich mit regKarte({ … }) an (20-world.js). Neue Karte: Block anhängen.
   Raster 80 × 100, Spieler unten; mir/mirM spiegeln punktsymmetrisch (fair). Felder: n Name, d Kurzbeschreibung,
   bio Landschaft, big große Karte, hills, forest, rivers, lakes, swamp, rubble, ruins, village, fields, hedges, marks … */
regKarte({
  n: 'Die Weite von Khurgal',
  nd: 'der Weite von Khurgal',
  bio: 'steppe',
  d: 'Trockenes, goldenes Gras bis zum Horizont. Ein Tümpel, ein paar Bodenwellen, sonst nichts, was Reiter aufhalten könnte.',
  hills: mir([20, 40, 10, 0.2, 2.6, -10], [58, 44, 9, 0.18, 2, 30], [40, 30, 7, 0.15, 1.6, 0]),
  lakes: mir([72, 30, 2.5, 2, 1.2])
});
regKarte({
  n: 'Die sanften Hügel von Ulaan',
  nd: 'den sanften Hügeln von Ulaan',
  bio: 'steppe',
  d: 'Gewelltes Hügelland mit flachen Kuppen und einzelnen Baumgruppen. Nur zwei Anhöhen sind hoch genug, um sie zu nutzen.',
  hills: mir([16, 30, 8, 0.22, 1.6, 20], [44, 34, 9, 0.2, 2, -10], [70, 44, 7, 0.22, 1.5, 0], [28, 62, 6, 1, 1.4, 30]),
  forest: mir([60, 30, 2.4], [8, 48, 3, 1.6, 70])
});
regKarte({
  n: 'Die Fürstensteppe von Sarkhan',
  nd: 'der Fürstensteppe von Sarkhan',
  big: 1,
  bio: 'steppe',
  d: 'Endlose Steppe mit Hügelgräbern alter Fürsten. Kaum Deckung – Reiterei hat hier alle Freiheit, Fußvolk sucht Schutz an den Kuppen.',
  hills: mir([20, 34, 4, 1, 1.2, 0], [58, 40, 4, 1, 1.2, 0], [36, 22, 10, 0.2, 2.4, 10], [8, 52, 9, 0.18, 2, 80]),
  marks: mirM(['statue', 20, 34, 2], ['statue', 58, 40, 2]),
  forest: mir([70, 22, 3], [44, 34, 2.4], [10, 14, 3]),
  lakes: mir([30, 46, 2.4, 1.6, 1]),
  rubble: mir([66, 56, 2.5])
});
/* ── Ergänzung 5.12. (tools/karten_neu.py) ── */
regKarte({
  n: 'Die Windsteppe von Toghai',
  nd: 'der Windsteppe von Toghai',
  bio: 'steppe',
  d: 'Wind, Gras und Himmel. Ein Tümpel, ein paar flache Kuppen.',
  hills: mir([70.6, 45.5, 9.9, 0.2, 2.3, 8], [9.9, 19.9, 8.3, 0.2, 2, -17], [58, 28.4, 8.6, 0.2, 1.9, -15]),
  lakes: mir([59.2, 45.1, 2.5, 1.8, 1.2])
});
regKarte({
  n: 'Die Fürstengräber von Orkhai',
  nd: 'den Fürstengräbern von Orkhai',
  bio: 'steppe',
  d: 'Zwei hohe Grabhügel alter Fürsten, darauf steinerne Wächter.',
  hills: mir([28.5, 29.9, 4.6, 1.1, 1.4, -45], [47.4, 20.5, 4.8, 1.1, 2.3, 22]),
  forest: mir([59.8, 41, 2.4], [50.3, 43.6, 2.2]),
  marks: mirM(['statue', 20.9, 33.7, 2, 67])
});
regKarte({
  n: 'Die Ufer des Tolgai',
  nd: 'den Ufern des Tolgai',
  bio: 'steppe',
  d: 'Ein flacher Fluss durch die Steppe; die Furten sind breit, die Ufer offen.',
  hills: mir([36.5, 21.6, 10.5, 0.2, 2, 57], [71, 40.6, 8.9, 0.2, 2.4, -56]),
  rivers: [riv(6, [-2, 45.1, 2], [9.2, 47.7, 2], [12.8, 48.4, 0.6], [15.8, 48.9, 0.3], [18.8, 48.9, 0.6], [32, 49.5, 2], [40, 50, 2])]
});
regKarte({
  n: 'Der Ahnenstein von Ochir',
  nd: 'dem Ahnenstein von Ochir',
  bio: 'steppe',
  d: 'Ein Kreis aus Steinen auf einer Kuppe, Ort alter Schwüre.',
  hills: mir([8.5, 31.4, 9.2, 0.3, 1.1, 5], [55.7, 21.9, 7.1, 0.3, 2, 27]),
  rubble: mir([42, 17.5, 2.1], [34.9, 35.2, 2.8]),
  marks: mirM(['steinkreis', 48.3, 24.2, 4, 17])
});
regKarte({
  n: 'Das Lager von Jurtai',
  nd: 'dem Lager von Jurtai',
  bio: 'steppe',
  d: 'Verlassene Jurten zwischen Hügeln; die Nomaden sind weitergezogen.',
  hills: mir([26.9, 40.2, 10.7, 0.1, 1.2, 52], [48.4, 26.6, 10.2, 0.3, 2, 44]),
  village: mir([59.4, 39.8, 3.5]),
  lakes: mir([36.1, 33.3, 2.8, 2.3, 1.4])
});
regKarte({
  n: 'Die Goldene Weite',
  nd: 'der Goldenen Weite',
  bio: 'steppe',
  d: 'Gras bis zum Horizont, golden in der Abendsonne.',
  hills: mir([7.3, 12.2, 9.6, 0.2, 2.1, 15], [57.7, 44.9, 10, 0.2, 1.5, -23], [24.4, 40.6, 9.2, 0.2, 1.7, 28]),
  lakes: mir([60.8, 26.6, 2.2, 1.9, 1.2])
});
regKarte({
  n: 'Der Wächterhügel von Borjin',
  nd: 'dem Wächterhügel von Borjin',
  bio: 'steppe',
  d: 'Grabhügel mit Steinfiguren, die über das Land wachen.',
  hills: mir([55.6, 20.7, 5, 0.8, 1.5, -52], [38.2, 26.4, 5.4, 1, 1.6, -48]),
  forest: mir([6.6, 38.8, 2.6], [15.8, 41.7, 2.8]),
  marks: mirM(['statue', 65.3, 39.6, 2, 20])
});
regKarte({
  n: 'Die Pferdefurt am Tolgai',
  nd: 'der Pferdefurt am Tolgai',
  bio: 'steppe',
  d: 'Hier tränken die Herden; zwei Furten, zertrampelte Ufer.',
  hills: mir([8.8, 16.6, 9.3, 0.2, 2.4, 43], [23.5, 20.9, 8.2, 0.2, 2.4, 24]),
  rivers: [riv(6, [-2, 43.2, 2], [9, 44.6, 2], [16.1, 46.1, 0.6], [19.1, 46.6, 0.3], [22.1, 46.6, 0.6], [31.1, 46.1, 2], [40, 50, 2])]
});
regKarte({
  n: 'Der Ahnenring von Tengrai',
  nd: 'dem Ahnenring von Tengrai',
  bio: 'steppe',
  d: 'Ein Steinring und verstreutes Geröll auf flachen Hügeln.',
  hills: mir([21.4, 12.6, 9, 0.3, 1.2, -48], [75.7, 17.6, 9.9, 0.2, 1.9, 19]),
  rubble: mir([70, 38.9, 2.2], [30.5, 17.9, 2.5]),
  marks: mirM(['steinkreis', 23.8, 29, 4, 56])
});
regKarte({
  n: 'Die Sommerweiden von Altan',
  nd: 'den Sommerweiden von Altan',
  bio: 'steppe',
  d: 'Eine Sommerweide mit Lagerplatz und Wasserloch.',
  hills: mir([24.4, 27.1, 9.8, 0.2, 1.5, 58], [37, 42, 9.1, 0.2, 2.3, -56]),
  village: mir([28, 31.6, 3.4]),
  lakes: mir([69.2, 42.1, 2.2, 2.1, 1.2])
});
regKarte({
  n: 'Die Kuppen von Shirak',
  nd: 'den Kuppen von Shirak',
  bio: 'steppe',
  d: 'Zwei steile Kuppen mit Steinfiguren – die einzigen Anhöhen weit und breit.',
  hills: mir([59.8, 32.1, 5.4, 1.1, 1.4, 42], [41.9, 27.9, 4.2, 1, 1.5, 52]),
  forest: mir([41.1, 17.4, 2.8], [18.4, 34.5, 2.2]),
  marks: mirM(['statue', 15.7, 37.1, 2, 53])
});
regKarte({
  n: 'Das Grasmeer von Ulaanor',
  nd: 'dem Grasmeer von Ulaanor',
  big: 1,
  bio: 'steppe',
  d: 'Kein Baum, kein Fels – nur Bodenwellen.',
  hills: mir([56.6, 43.7, 9.5, 0.2, 1.8, 32], [18.7, 41.7, 11.7, 0.3, 2, -36], [7.7, 27.6, 11.3, 0.2, 2.4, -10]),
  lakes: mir([54.4, 17, 2.4, 1.9, 1.1])
});
