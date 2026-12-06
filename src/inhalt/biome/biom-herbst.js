/* Autobattler · Landschaft „Herbstland“ – alles, was diese Landschaft ausmacht, an einer Stelle (regBiom, 20-biom-register.js).
   Neue Landschaft: diese Datei kopieren, Schlüssel und Werte ändern, in src/module.json eintragen; Karten bekommen sie über
   ihr Feld bio (20-world.js). Fehlt ein Teil, gilt der des Grünlands. */
regBiom('herbst', {
  n: 'Herbstland',
  /* Geschlecht für den Artikel im Satz (prBio, 20-biome.js): m, f, n; '' = ohne Artikel bzw. aus dem Namen */
  g: 'n',
  /* kurzer Name (Kartenkopf, Regeln) */
  kurz: 'Herbst',
  /* Nachbarn auf dem Feldzug ('' = Grünland); die Nachbarschaft gilt beidseitig */
  nb: ['', 'heide', 'winter'],
  /* Wetter: Gewichte */
  wetter: { klar: 30, regen: 25, nebel: 25, sturm: 15, frost: 8 },
  /* Beute je Schlachtfeld: Rohstoff-Sorten, Grundstein, seltener Stein, Gewichte der Beute-Art (33-belohnung.js) */
  beute: { raw: ['h', 'u', 'l'], el: 'R', sel: 'X', w: { roh: 1 } },
  /* neutrale Heere: Gewichte Banditen (nb), Renegaten (nk), Raubritter (nr), Monster (nm) */
  neutrale: { nb: 3, nk: 3, nr: 1, nm: 2 },
  /* Spott des feindlichen Generals über das Land */
  spott: 'Die Blätter fallen. Ihr auch.',
  /* Farbwelt der Karte (nur Bild): g Ebene, h Kuppe, f Waldboden, tr Baumschatten/Kronen/Licht, tu Gras, fl Blumen, w Wasser */
  farben: {
    g: [[146, 140, 80], [180, 162, 98]],
    h: [178, 150, 96],
    f: [[104, 70, 36], [130, 92, 46]],
    tr: ['rgba(50,30,14,.5)', ['rgba(196,98,40,.95)', 'rgba(214,150,48,.95)', 'rgba(160,60,36,.95)', 'rgba(130,124,52,.95)'], 'rgba(244,206,120,.45)'],
    tu: ['rgba(130,96,44,.55)', 'rgba(192,162,90,.5)'],
    fl: ['#e0a030', '#c05030'],
    w: [[112, 152, 162], [34, 70, 96]]
  },
  /* Boden im Feldlager (41-camp.js): d zertrampelt, e Weg */
  lager: { d: [116, 90, 58], e: [88, 66, 42] },
  /* Baumarten: Art (k), Anteil (w), Farben (c) (41-terrain-art.js) */
  baeume: [
    { k: 'laub', w: 7, c: ['#c46228', '#d6962e', '#a83c24', '#8a7c30', '#c8a03a'] },
    { k: 'nadel', w: 2, c: ['#3a5a36', '#40603a'] },
    { k: 'birke', w: 1, c: ['#e0b840'] }
  ]
});
