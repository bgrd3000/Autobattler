/* Autobattler · Karten der Landschaft Sumpf (Florens 5.12., Ideenliste Prio 11; erzeugt mit tools/karten_neu.py).
   Jede Karte meldet sich mit regKarte({ … }) an (20-world.js). Raster 80 × 100, Spieler unten; mir/riv/mirM spiegeln
   punktsymmetrisch (fair), natürlicher wird es beim Laden (20-karten-natur.js). */
regKarte({
  n: 'Die Moorfurt von Fennwick',
  nd: 'der Moorfurt von Fennwick',
  bio: 'sumpf',
  d: 'Ein träger Moorbach teilt das Feld; nur zwei Furten führen hinüber, an den Ufern saugt der Sumpf an den Stiefeln.',
  forest: mir([57.7, 18.1, 4.2], [74.9, 16.5, 3.4], [69.3, 14.5, 4.2]),
  swamp: mir([40, 35.3, 4.9], [65.7, 34.6, 5.1], [45.2, 37.3, 5.8], [24, 14.1, 6.4]),
  rivers: [riv(7, [-2, 49.3, 2], [11.1, 48, 2], [13.5, 49.9, 0.6], [16.5, 50.4, 0.3], [19.5, 50.4, 0.6], [31, 51.4, 2], [40, 50, 2])]
});
regKarte({
  n: 'Der Unkengrund von Glummer',
  nd: 'dem Unkengrund von Glummer',
  bio: 'sumpf',
  d: 'Tümpel an Tümpel, dazwischen nasse Wiesen. Wer sich verläuft, steht bis zur Hüfte im Wasser.',
  forest: mir([56.8, 14.1, 3.3], [52.4, 13, 3.7]),
  swamp: mir([69, 12.9, 4.8], [9.1, 37.5, 4.1], [60.7, 12.1, 4.7]),
  lakes: mir([65.7, 14.4, 2.8, 2.7, 1.5], [65.2, 39.2, 3.9, 3.8, 1.1], [9.6, 26.7, 3.8, 3.3, 1.4], [16.9, 21.5, 3.6, 2.5, 1.4])
});
regKarte({
  n: 'Das Schilfmeer von Sloog',
  nd: 'dem Schilfmeer von Sloog',
  bio: 'sumpf',
  d: 'Mannshohes Schilf und schwarzer Morast – Reiterei kommt hier kaum voran, Fußvolk nur mühsam.',
  forest: mir([70.8, 39.4, 2.7], [22.5, 28.7, 3.4]),
  swamp: mir([60.7, 32.6, 7.9], [71.1, 20.5, 6.6], [68.5, 34.8, 7.5], [34.5, 32.4, 7.4], [42.7, 31.7, 7.1], [65.4, 21.8, 5.7])
});
regKarte({
  n: 'Die Insel im Brackfenn',
  nd: 'der Insel im Brackfenn',
  bio: 'sumpf',
  d: 'Zwei dunkle Seen, dazwischen eine Insel mit den Resten eines Wachturms.',
  swamp: mir([12.8, 45, 5.4], [50, 15.3, 4.3], [5.3, 13.2, 5.7]),
  rubble: mir([35.6, 27.1, 2.7]),
  ruins: mir([36.4, 40, 2.5]),
  lakes: mir([57.7, 23.9, 6.2, 4.4, 1.2], [63.5, 36.3, 6.4, 4.4, 1.4])
});
regKarte({
  n: 'Der Erlenbruch von Morwick',
  nd: 'dem Erlenbruch von Morwick',
  bio: 'sumpf',
  d: 'Ein lichter Bruchwald auf nassem Grund. Die Bäume geben Deckung, der Boden nimmt sie wieder.',
  forest: mir([65.7, 14.6, 5.8], [22.5, 40.9, 6.2], [15.1, 16, 5.2], [27.2, 20.9, 4.8], [48.5, 41, 6]),
  swamp: mir([68.9, 39, 4.1], [60.7, 33.9, 3.7], [19.2, 13.7, 3])
});
regKarte({
  n: 'Der Krötenbach von Quarr',
  nd: 'dem Krötenbach von Quarr',
  bio: 'sumpf',
  d: 'Ein schmaler Bach schlängelt sich von Norden durch das Moor; eine seichte Stelle in der Mitte.',
  forest: mir([52.5, 29.2, 3.9], [22.3, 30, 4.1]),
  swamp: mir([24.3, 28, 5.8], [35.4, 39.4, 5.5], [45.6, 32.7, 5.2], [70.7, 27, 4.5]),
  rivers: [riv(5, [19.4, -2, 2], [18.3, 14, 2], [21.9, 26, 0.6], [24.4, 30, 0.3], [26.7, 34, 0.6], [29.3, 44, 2], [40, 50, 2])]
});
regKarte({
  n: 'Das Nebelmoor von Gloam',
  nd: 'dem Nebelmoor von Gloam',
  bio: 'sumpf',
  d: 'Der Nebel steigt aus dem Moor und verschluckt Banner und Rufe.',
  forest: mir([67.9, 14.1, 3.2], [42.1, 37.6, 2.5]),
  swamp: mir([58.6, 14.5, 6], [9.4, 35.7, 7], [8.7, 26.2, 6.7], [51, 16.7, 5.9], [5.9, 24.3, 7.9], [36.5, 37.7, 7])
});
regKarte({
  n: 'Der Totenteich von Murkwell',
  nd: 'dem Totenteich von Murkwell',
  bio: 'sumpf',
  d: 'Stille, dunkle Teiche. Man erzählt, sie hätten keinen Grund.',
  forest: mir([38.2, 18.8, 3.6], [40.3, 24.9, 3.9]),
  swamp: mir([24.2, 44.9, 5.5], [27.1, 29.3, 4.3], [75.6, 21, 4.6]),
  lakes: mir([56.9, 35, 2.8, 2, 1.1], [60.4, 35.3, 4.3, 3.9, 1.3], [61.6, 46, 3.2, 2, 1.4], [67.1, 18.8, 2.9, 2, 1.3])
});
regKarte({
  n: 'Die Weidenfurt am Slurr',
  nd: 'der Weidenfurt am Slurr',
  bio: 'sumpf',
  d: 'Alte Kopfweiden säumen den Bach. Zwei Furten – und zu wenig Zeit, beide zu halten.',
  forest: mir([70.4, 34.1, 4], [60, 32.1, 3.2], [73.3, 15.9, 3.1]),
  swamp: mir([52.5, 40.6, 6.8], [55.3, 42.6, 6.1], [35.4, 36.1, 5.3], [41, 22.3, 4.3]),
  rivers: [riv(7, [-2, 45.8, 2], [9.4, 46.8, 2], [16.7, 47.6, 0.6], [19.7, 48.1, 0.3], [22.7, 48.1, 0.6], [28.8, 47.9, 2], [40, 50, 2])]
});
regKarte({
  n: 'Die Moorbirken von Wendmoor',
  nd: 'den Moorbirken von Wendmoor',
  bio: 'sumpf',
  d: 'Weiße Birken im Moor, dazwischen Schlenken voller Wasser.',
  forest: mir([57.7, 44.2, 4.9], [65.9, 38.6, 4.2], [54.5, 14.2, 5.4], [75.4, 24.1, 5.1], [49.7, 32.9, 5.5]),
  swamp: mir([69, 25, 4.6], [26.5, 18.9, 3.9], [16.6, 41.9, 3.9])
});
regKarte({
  n: 'Das versunkene Dorf Olmswick',
  nd: 'dem versunkenen Dorf Olmswick',
  bio: 'sumpf',
  d: 'Wo einst ein Dorf stand, ragen nur noch Mauerreste aus dem Wasser.',
  swamp: mir([35.9, 39.4, 4.7], [73.6, 42.5, 4.8], [59.8, 43.4, 4.3]),
  rubble: mir([5.4, 16.3, 3.2]),
  ruins: mir([62.7, 35.9, 4.1]),
  lakes: mir([31.9, 20.8, 6.7, 5.2, 1.3], [74.9, 36, 5.3, 4.1, 1.3])
});
regKarte({
  n: 'Die Egelsenke von Dregg',
  nd: 'der Egelsenke von Dregg',
  bio: 'sumpf',
  d: 'Eine Senke voller Schlamm. Wer stehen bleibt, versinkt – wer läuft, wird müde.',
  forest: mir([29.5, 45.1, 2.5], [20.2, 18, 3.6]),
  swamp: mir([13.7, 31.6, 6.7], [5.7, 40.7, 6.3], [67.3, 16.2, 5.4], [65.9, 37.4, 6.2], [73.7, 43.4, 7], [17.9, 23.6, 6.7])
});
regKarte({
  n: 'Der Grund des Froschkönigs Brugga',
  nd: 'dem Grund des Froschkönigs Brugga',
  bio: 'sumpf',
  d: 'Ein Gewirr kleiner Weiher, aus denen abends tausend Frösche rufen.',
  forest: mir([61.5, 41.6, 3.2], [40.2, 39, 3.5]),
  swamp: mir([54.5, 38.1, 4.4], [73.5, 15.8, 5.9], [16.1, 40, 6]),
  lakes: mir([10.8, 42.4, 4.2, 3.8, 1.1], [39.2, 40.6, 4.2, 2.5, 1.4], [19.6, 41.6, 3.9, 2.8, 1.2], [22.3, 38.3, 2.6, 2, 1.3])
});
regKarte({
  n: 'Der Moorpfad nach Halveth',
  nd: 'dem Moorpfad nach Halveth',
  big: 1,
  bio: 'sumpf',
  d: 'Ein Bach und ein schmaler fester Pfad – sonst nur Morast.',
  forest: mir([53.4, 23.9, 3.3], [12.8, 13.4, 3.2]),
  swamp: mir([52.5, 33.6, 4.8], [12.1, 36.7, 4.8], [48.3, 44, 5.7], [4.3, 33.6, 4.1]),
  rivers: [riv(5, [20.7, -2, 2], [22.7, 14, 2], [21.8, 26, 0.6], [24, 30, 0.3], [28.6, 34, 0.6], [33.7, 44, 2], [40, 50, 2])]
});
regKarte({
  n: 'Das große Moor von Murrgal',
  nd: 'dem großen Moor von Murrgal',
  big: 1,
  bio: 'sumpf',
  d: 'Ein weites Moor mit Bruchwald und Schlenken, zu groß, um es zu umgehen.',
  forest: mir([60.6, 16.8, 5.1], [71.1, 26.2, 6.4], [45.4, 36.5, 4.9], [25.5, 18.4, 5.2], [52.4, 36, 5.4]),
  swamp: mir([22.2, 17.3, 4], [68.4, 44.8, 3.2], [23.4, 24.2, 4])
});
