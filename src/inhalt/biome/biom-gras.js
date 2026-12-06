/* Autobattler · Landschaft „Grünland“ – alles, was diese Landschaft ausmacht, an einer Stelle (regBiom, 20-biom-register.js).
   Neue Landschaft: diese Datei kopieren, Schlüssel und Werte ändern, in src/module.json eintragen; Karten bekommen sie über
   ihr Feld bio (20-world.js). Fehlt ein Teil, gilt der des Grünlands. */
regBiom('', {
  n: 'Grünland',
  /* Geschlecht für den Artikel im Satz (prBio, 20-biome.js): m, f, n; '' = ohne Artikel bzw. aus dem Namen */
  g: 'n',
  /* kurzer Name (Kartenkopf, Regeln) */
  kurz: 'Grasland',
  /* Nachbarn auf dem Feldzug ('' = Grünland); die Nachbarschaft gilt beidseitig */
  nb: ['herbst', 'heide', 'steppe', 'bluete', 'sumpf'],
  /* Wetter: Gewichte */
  wetter: { klar: 40, regen: 20, nebel: 15, sturm: 15, frost: 5 },
  /* Beute je Schlachtfeld: Rohstoff-Sorten, Grundstein, seltener Stein, Gewichte der Beute-Art (33-belohnung.js) */
  beute: { raw: ['h', 'l', 'n'], el: 'R', sel: 'L', w: { rek: 2 } },
  /* neutrale Heere: Gewichte Banditen (nb), Renegaten (nk), Raubritter (nr), Monster (nm) */
  neutrale: { nb: 3, nk: 2, nr: 2, nm: 1 },
  /* Farbwelt der Karte (nur Bild): g Ebene, h Kuppe, f Waldboden, tr Baumschatten/Kronen/Licht, tu Gras, fl Blumen, w Wasser */
  farben: {
    g: [[128, 146, 86], [164, 160, 104]],
    h: [150, 142, 98],
    f: [[46, 82, 44], [70, 104, 52]],
    tr: ['rgba(20,44,22,.55)', ['rgba(84,124,64,.95)'], 'rgba(140,176,98,.5)'],
    tu: ['rgba(52,80,34,.55)', 'rgba(176,180,98,.5)'],
    fl: ['#f4f0e0', '#f0d24a', '#b48ad2', '#e86a5a'],
    w: [[134, 182, 198], [38, 82, 128]]
  },
  /* Boden im Feldlager (41-camp.js): d zertrampelt, e Weg */
  lager: { d: [112, 92, 62], e: [86, 70, 48] },
  /* Baumarten: Art (k), Anteil (w), Farben (c) (41-terrain-art.js) */
  baeume: [
    { k: 'laub', w: 6, c: ['#3f6e34', '#4f7e3a', '#5a8a40', '#466f30'] },
    { k: 'nadel', w: 3, c: ['#2c5530', '#335e36'] },
    { k: 'birke', w: 1, c: ['#7aa04c'] }
  ]
});
