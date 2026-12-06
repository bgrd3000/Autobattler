/* Autobattler · Karten der Landschaft Dschungel (Florens 5.12., Ideenliste Prio 11; erzeugt mit tools/karten_neu.py).
   Jede Karte meldet sich mit regKarte({ … }) an (20-world.js). Raster 80 × 100, Spieler unten; mir/riv/mirM spiegeln
   punktsymmetrisch (fair), natürlicher wird es beim Laden (20-karten-natur.js). */
regKarte({
  n: 'Die grüne Hölle von Xochtal',
  nd: 'der grünen Hölle von Xochtal',
  bio: 'dschungel',
  d: 'Dichter Urwald, nur wenige Pfade. Wer sich verirrt, sieht seine Armee nicht wieder.',
  forest: mir([17.6, 42.5, 7.5], [59.4, 13.4, 6.4], [8.3, 43, 7.4], [23.7, 42, 6.8], [48.8, 23.8, 8], [70.9, 34, 7.7]),
  lakes: mir([27.5, 27.4, 3.2, 2.8, 1.3])
});
regKarte({
  n: 'Der Krokodilfluss Itzala',
  nd: 'dem Krokodilfluss Itzala',
  bio: 'dschungel',
  d: 'Ein breiter, brauner Fluss mitten im Dschungel; zwei Furten, und etwas bewegt sich im Wasser.',
  forest: mir([43.1, 43.9, 6.1], [14.7, 40.8, 5.6], [60.5, 43.3, 6], [36, 31.3, 6], [37.6, 41.6, 4.8]),
  rivers: [riv(8, [-2, 45.7, 2], [11.6, 48.1, 2], [14.1, 49.7, 0.6], [17.1, 50.2, 0.3], [20.1, 50.2, 0.6], [28.8, 50.2, 2], [40, 50, 2])]
});
regKarte({
  n: 'Die Tempelstadt Tlacoyan',
  nd: 'der Tempelstadt Tlacoyan',
  bio: 'dschungel',
  d: 'Ein überwucherter Tempel und die Ruinen einer Stadt, die der Wald zurückgeholt hat.',
  forest: mir([61, 44.4, 5.9], [71.2, 31.4, 4.7], [37.3, 30, 6.5], [53.8, 45, 6]),
  rubble: mir([48.5, 39, 3.1], [20.9, 30.6, 3.4]),
  ruins: mir([13.6, 39.2, 3.4], [19.7, 28.9, 3.9]),
  marks: mirM(['tempel', 11.8, 36, 4, 1])
});
regKarte({
  n: 'Die Lichtung von Yaxun',
  nd: 'der Lichtung von Yaxun',
  bio: 'dschungel',
  d: 'Eine Lichtung inmitten von Baumriesen – der einzige Ort, an dem ein Heer Aufstellung nehmen kann.',
  forest: mir([59.9, 20.1, 5.5], [8.7, 27.9, 8], [64.4, 29.9, 4.5], [75.9, 25.5, 7.8], [13.7, 14.7, 5.3], [51.2, 21.5, 6.1], [69.7, 27.2, 4.6]),
  swamp: mir([71, 17.4, 3.1])
});
regKarte({
  n: 'Die Fälle von Quezal',
  nd: 'den Fällen von Quezal',
  bio: 'dschungel',
  d: 'Ein Fluss stürzt aus den Bergen in einen tiefen Teich und zieht weiter durch den Dschungel.',
  forest: mir([75.9, 40.1, 4.3], [17.4, 24.2, 4.3], [6.6, 21.3, 5.5], [20.8, 21.1, 5.6]),
  lakes: mir([16.9, 16, 4.9, 3.4, 1.1]),
  rivers: [riv(6, [20, -2, 2], [18.6, 14, 2], [20.7, 26, 0.6], [23.7, 30, 0.3], [27.2, 34, 0.6], [29.8, 44, 2], [40, 50, 2])]
});
regKarte({
  n: 'Die Pyramide von Chaakal',
  nd: 'der Pyramide von Chaakal',
  bio: 'dschungel',
  d: 'Eine Stufenpyramide ragt aus dem Blätterdach; um sie herum zerfallene Mauern.',
  forest: mir([62.6, 16.4, 5.5], [29.3, 30.6, 5.4], [26.2, 20.8, 6.2], [45.1, 41.2, 6.3]),
  rubble: mir([49.5, 25.5, 2.2], [5.9, 17.8, 2.5]),
  marks: mirM(['pyramide', 10.7, 32.2, 5, 55])
});
regKarte({
  n: 'Der Lianenwald von Ixmal',
  nd: 'dem Lianenwald von Ixmal',
  bio: 'dschungel',
  d: 'Lianen hängen bis zum Boden. Jeder Schritt muss freigeschlagen werden.',
  forest: mir([59.7, 39.1, 8.1], [51.8, 37.4, 8.3], [20.5, 36.1, 5.5], [30.1, 38.7, 5.8], [59.6, 35.3, 5.6], [58.4, 17.2, 8.1]),
  lakes: mir([5.6, 45.7, 3.2, 2, 1])
});
regKarte({
  n: 'Die Mangroven von Tzolan',
  nd: 'den Mangroven von Tzolan',
  bio: 'dschungel',
  d: 'Mangroven säumen einen trägen Fluss; zwischen den Wurzeln ist kein Durchkommen.',
  forest: mir([65, 34.2, 4.4], [8.2, 25, 5.5], [63.5, 40.3, 4.3], [75.5, 41.5, 6.8], [74.6, 25.3, 5.3]),
  rivers: [riv(8, [-2, 43.6, 2], [8.8, 45.6, 2], [18.7, 46.8, 0.6], [21.7, 47.3, 0.3], [24.7, 47.3, 0.6], [28.5, 47.2, 2], [40, 50, 2])]
});
regKarte({
  n: 'Die Affenfelsen von Huatli',
  nd: 'den Affenfelsen von Huatli',
  bio: 'dschungel',
  d: 'Felsen und Bäume voller Affen, die jede Bewegung mit Geschrei begleiten.',
  forest: mir([46.4, 29.5, 7.3], [49.5, 21.3, 5.9], [61.1, 15.3, 6.9], [20.5, 25.4, 4.7], [68.7, 32.6, 4.5], [66.3, 16.9, 7.2], [56, 20.2, 6.6]),
  swamp: mir([31.5, 24.4, 3.4])
});
regKarte({
  n: 'Der verborgene Tempel von Ochtli',
  nd: 'dem verborgenen Tempel von Ochtli',
  bio: 'dschungel',
  d: 'Ein Tempel, den keine Karte kennt – bis heute.',
  forest: mir([13.4, 32.3, 6.5], [69.9, 24.1, 5.4], [21.4, 34.4, 5.6], [64.1, 39.2, 5.2]),
  rubble: mir([44.2, 39.6, 3], [21.5, 31, 2.8]),
  ruins: mir([10.6, 30.4, 3.5], [43.4, 23.3, 3.2]),
  marks: mirM(['tempel', 27.9, 24.3, 4, 65])
});
regKarte({
  n: 'Die Blütenschlucht von Xilomen',
  nd: 'der Blütenschlucht von Xilomen',
  bio: 'dschungel',
  d: 'Ein Fluss in einer Schlucht voller Blüten, an seinem Ende ein See.',
  forest: mir([73.5, 14.2, 4.5], [28.3, 35, 4.9], [56.4, 43.6, 6.3], [32.7, 43, 7]),
  lakes: mir([39.8, 37.2, 5, 5, 1.3]),
  rivers: [riv(6, [23.3, -2, 2], [22.1, 14, 2], [26.5, 26, 0.6], [26.4, 30, 0.3], [29.5, 34, 0.6], [36.4, 44, 2], [40, 50, 2])]
});
regKarte({
  n: 'Die Sonnenpyramide von Kinich',
  nd: 'der Sonnenpyramide von Kinich',
  bio: 'dschungel',
  d: 'Die Pyramide der Sonne, umringt von Dschungel und Trümmern.',
  forest: mir([31.3, 32.6, 4], [6.6, 12.2, 4.5], [34.4, 43.8, 6.3], [29.1, 43.7, 6.1]),
  rubble: mir([54.6, 22.8, 2.6], [42.1, 45.4, 2.4]),
  marks: mirM(['pyramide', 15.1, 26.2, 5, 56])
});
regKarte({
  n: 'Der Dunkelwald von Ahmuul',
  nd: 'dem Dunkelwald von Ahmuul',
  bio: 'dschungel',
  d: 'Unter dem Blätterdach ist es selbst am Mittag dämmrig.',
  forest: mir([12.1, 43.6, 8.5], [14.2, 38.3, 7.4], [13.3, 20.8, 8.5], [52.9, 17.3, 7.9], [60.7, 36.9, 8.7], [10.9, 34.8, 7.8]),
  lakes: mir([48.1, 16.9, 2.6, 1.6, 1.1])
});
regKarte({
  n: 'Die Ufer des Yaxcal',
  nd: 'den Ufern des Yaxcal',
  big: 1,
  bio: 'dschungel',
  d: 'Ein Strom so breit wie ein See, gesäumt von Urwald.',
  forest: mir([18.2, 37.8, 5.4], [35.3, 20.6, 6.6], [40, 35.2, 4.2], [53, 38.3, 4.1], [71.2, 40.8, 4.3]),
  rivers: [riv(8, [-2, 46.7, 2], [11.5, 46.1, 2], [16.6, 46.8, 0.6], [19.6, 47.3, 0.3], [22.6, 47.3, 0.6], [29.3, 48.1, 2], [40, 50, 2])]
});
regKarte({
  n: 'Das Herz von Itzamal',
  nd: 'dem Herzen von Itzamal',
  big: 1,
  bio: 'dschungel',
  d: 'Tief im Urwald: Lichtungen, Baumriesen und kein Weg zurück.',
  forest: mir([19, 19.1, 8], [42.7, 28.6, 5.2], [22.1, 23.1, 5.8], [60.2, 31.7, 5.5], [59.8, 16.8, 7.2], [48.6, 27.1, 7.9], [4.8, 14.3, 4.2]),
  swamp: mir([8.1, 29.9, 3.9])
});
