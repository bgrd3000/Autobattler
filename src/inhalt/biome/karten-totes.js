/* Autobattler · Karten der Landschaft Totes Land (Florens 5.12., Ideenliste Prio 11; erzeugt mit tools/karten_neu.py).
   Jede Karte meldet sich mit regKarte({ … }) an (20-world.js). Raster 80 × 100, Spieler unten; mir/riv/mirM spiegeln
   punktsymmetrisch (fair), natürlicher wird es beim Laden (20-karten-natur.js). */
regKarte({
  n: 'Das Gebeinfeld von Ashkar',
  nd: 'dem Gebeinfeld von Ashkar',
  bio: 'totes',
  d: 'Gebleichte Knochen und der Schädel eines Drachen – hier wurde schon einmal eine Schlacht verloren.',
  ash: mir([12.5, 32.8, 4.2], [28.3, 22, 5.6], [22.5, 45.3, 4.8], [66.9, 24.6, 4.7]),
  rubble: mir([18.1, 20.4, 3.4], [22.7, 37.4, 2.5], [16.5, 24.3, 3.1], [46, 23.4, 3.2]),
  marks: mirM(['drachenschaedel', 68.6, 26.7, 3, 64])
});
regKarte({
  n: 'Die stillen Gräber von Vhal',
  nd: 'den stillen Gräbern von Vhal',
  bio: 'totes',
  d: 'Ein alter Friedhof zwischen kahlen Bäumen. Niemand pflegt die Gräber mehr.',
  forest: mir([14.1, 22, 3.6], [7.9, 39.2, 3.2], [61.9, 21.2, 3.6]),
  ash: mir([64.3, 38.5, 3.4], [50.2, 20.7, 4.1]),
  marks: mirM(['friedhof', 11.9, 43.4, 4, 67])
});
regKarte({
  n: 'Die zerfallene Feste Drakmor',
  nd: 'der zerfallenen Feste Drakmor',
  bio: 'totes',
  d: 'Trümmer einer Feste, deren Namen niemand mehr kennt; Asche liegt in den Höfen.',
  ash: mir([53.3, 25.8, 3.1], [48.2, 25.1, 4.3], [39.8, 18.5, 3.1]),
  rubble: mir([36.7, 37.5, 3.4], [73.2, 31.1, 2.4], [53.7, 24.3, 3]),
  ruins: mir([66.9, 20.7, 2.6], [42, 30.1, 3.8], [47.7, 22.8, 3.5])
});
regKarte({
  n: 'Der Kahlwald von Nekhar',
  nd: 'dem Kahlwald von Nekhar',
  bio: 'totes',
  d: 'Ein Wald aus toten Stämmen. Er bietet Deckung, aber kein Leben.',
  forest: mir([56.4, 39.6, 4.5], [10, 25.9, 6.4], [21.3, 17.1, 6.6], [39.3, 44.9, 4.2], [35.1, 27.9, 4.5]),
  rubble: mir([24.6, 28.6, 2.9], [10, 32.3, 2.3])
});
regKarte({
  n: 'Das Schwarzwasser von Ombrak',
  nd: 'dem Schwarzwasser von Ombrak',
  bio: 'totes',
  d: 'Ein schwarzer Fluss, zwei Furten. Was er mitnimmt, gibt er nicht zurück.',
  forest: mir([51.6, 13.4, 3.6], [47.5, 39.3, 4.8]),
  ash: mir([57.6, 42.9, 4.5], [54, 40.5, 5], [6.6, 37.1, 3.5]),
  rivers: [riv(6, [-2, 46.6, 2], [9.9, 49.2, 2], [15.6, 49.9, 0.6], [18.6, 50.4, 0.3], [21.6, 50.4, 0.6], [29.1, 49.9, 2], [40, 50, 2])]
});
regKarte({
  n: 'Die Obelisken von Zharuun',
  nd: 'den Obelisken von Zharuun',
  bio: 'totes',
  d: 'Schwarze Obelisken auf kahlen Hügeln; ihre Inschriften sind abgeschlagen.',
  hills: mir([11.4, 42.3, 6.6, 0.5, 1, 14], [18.6, 32.9, 8.1, 0.4, 2.2, 49]),
  ash: mir([66.8, 20.6, 3.2], [19.8, 33, 3.6]),
  marks: mirM(['obelisk', 12.4, 33.3, 2.5, 51], ['obelisk', 52.2, 43.4, 2.5, 15])
});
regKarte({
  n: 'Der Aschenacker von Grimmhal',
  nd: 'dem Aschenacker von Grimmhal',
  bio: 'totes',
  d: 'Ein Feld aus Asche und Knochen, auf dem nichts mehr wächst.',
  ash: mir([26.5, 22.7, 5.4], [75.2, 34.8, 4.8], [73.9, 23.4, 4.7], [36, 38.3, 4.5]),
  rubble: mir([75, 43.2, 3.3], [61, 34.1, 3], [54, 16.3, 3.2], [13.5, 16.4, 2.4]),
  marks: mirM(['drachenschaedel', 56.2, 26.9, 3, 6])
});
regKarte({
  n: 'Die Krähenwacht von Corvhal',
  nd: 'der Krähenwacht von Corvhal',
  bio: 'totes',
  d: 'Tote Bäume voller Krähen, die jede Bewegung melden.',
  forest: mir([22.7, 35.1, 4.9], [75.6, 40.5, 4.9], [73.2, 24.9, 6.2], [72.9, 37.4, 4.5], [66.2, 31.2, 4.8]),
  rubble: mir([74.5, 18, 2.3], [49, 45.2, 2.7])
});
regKarte({
  n: 'Die verlorene Stadt Ulmaroth',
  nd: 'der verlorenen Stadt Ulmaroth',
  bio: 'totes',
  d: 'Die Ruinen einer Stadt, verlassen in einer einzigen Nacht.',
  ash: mir([56.6, 43.4, 4.3], [19.4, 45.4, 3.1], [73.1, 30.1, 5]),
  rubble: mir([53.1, 26.6, 3.3], [8.5, 25.7, 2.5], [28.2, 22.6, 3.2]),
  ruins: mir([49.5, 40, 4.4], [12.7, 24, 4], [47.3, 37.5, 3.7])
});
regKarte({
  n: 'Die Seelenfurt am Lethys',
  nd: 'der Seelenfurt am Lethys',
  bio: 'totes',
  d: 'Ein träger, dunkler Strom. Man sagt, die Toten überqueren ihn an den Furten.',
  forest: mir([75.5, 22.8, 3.4], [21.4, 36.1, 4.8]),
  ash: mir([6.7, 39.7, 3.5], [65, 40.1, 3.2], [74.4, 26.7, 5.2]),
  rivers: [riv(6, [-2, 45, 2], [8.1, 47.9, 2], [18.3, 48.9, 0.6], [21.3, 49.4, 0.3], [24.3, 49.4, 0.6], [30.4, 50.6, 2], [40, 50, 2])]
});
regKarte({
  n: 'Die Grabhügel von Drauth',
  nd: 'den Grabhügeln von Drauth',
  bio: 'totes',
  d: 'Gräber und kahle Bäume, so weit das Auge reicht.',
  forest: mir([50.6, 22.6, 4.9], [60.7, 20.1, 3.2], [72.7, 42.5, 3.7]),
  ash: mir([27.6, 16.4, 4.9], [73.1, 42, 4.6]),
  marks: mirM(['friedhof', 42.1, 25, 4, 13])
});
regKarte({
  n: 'Der Steinwald von Petrak',
  nd: 'dem Steinwald von Petrak',
  bio: 'totes',
  d: 'Obelisken wie versteinerte Bäume, dazwischen graue Hügel.',
  hills: mir([58.6, 31.3, 6.6, 0.3, 1.5, -37], [24.9, 19.6, 8.5, 0.3, 1.8, 51]),
  ash: mir([66.8, 25.5, 4], [25.5, 36.7, 3.2]),
  marks: mirM(['obelisk', 35.9, 25, 2.5, 17], ['obelisk', 51, 31.1, 2.5, 7])
});
regKarte({
  n: 'Die Ödnis von Nuul',
  nd: 'der Ödnis von Nuul',
  bio: 'totes',
  d: 'Graues Land ohne Halm und Laut – nur der Wind.',
  ash: mir([16.7, 43.3, 4.3], [36, 44.8, 5.8], [35.9, 42, 6.9], [44.1, 28.9, 6.2]),
  rubble: mir([14.6, 35.4, 2.4], [24.1, 40.1, 2.8], [36.7, 19, 2.3], [54.1, 28.3, 3.3]),
  marks: mirM(['drachenschaedel', 38.2, 34.5, 3, 25])
});
regKarte({
  n: 'Das Leichentuch von Vhaldris',
  nd: 'dem Leichentuch von Vhaldris',
  big: 1,
  bio: 'totes',
  d: 'Ein weites Land unter grauem Himmel, kahle Wälder an den Rändern.',
  forest: mir([60.9, 15.5, 6.1], [39.4, 29.4, 4.5], [39.1, 43.9, 4.1], [23.2, 28.4, 6.2], [57.9, 27.7, 6]),
  rubble: mir([71.3, 41.6, 2.9], [57.9, 14.4, 2.9])
});
regKarte({
  n: 'Die Trümmerebene von Kaldrith',
  nd: 'der Trümmerebene von Kaldrith',
  big: 1,
  bio: 'totes',
  d: 'Trümmer und Asche bis zum Horizont – Überreste eines Reiches.',
  ash: mir([51.4, 23.2, 3.4], [22, 31.4, 4.2], [53.1, 18.8, 3.7]),
  rubble: mir([27.7, 32.2, 2.8], [49.1, 20.3, 3.2], [28.1, 33.5, 2.9]),
  ruins: mir([65.4, 19.9, 2.7], [28.8, 39.1, 3.7], [27.1, 33.7, 2.8])
});
