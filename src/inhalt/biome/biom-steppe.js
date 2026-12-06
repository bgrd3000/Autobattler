/* Autobattler · Landschaft „Steppe“ – alles, was diese Landschaft ausmacht, an einer Stelle (regBiom, 20-biom-register.js).
   Neue Landschaft: diese Datei kopieren, Schlüssel und Werte ändern, in src/module.json eintragen; Karten bekommen sie über
   ihr Feld bio (20-world.js). Fehlt ein Teil, gilt der des Grünlands. */
regBiom('steppe', {
  n: 'Steppe',
  /* Geschlecht für den Artikel im Satz (prBio, 20-biome.js): m, f, n; '' = ohne Artikel bzw. aus dem Namen */
  g: 'f',
  /* kurzer Name (Kartenkopf, Regeln) */
  kurz: 'Steppe',
  /* Nachbarn auf dem Feldzug ('' = Grünland); die Nachbarschaft gilt beidseitig */
  nb: ['', 'bluete', 'wueste', 'dschungel'],
  /* Wetter: Gewichte */
  wetter: { klar: 50, regen: 10, nebel: 5, sturm: 30, frost: 3 },
  /* Beute je Schlachtfeld: Rohstoff-Sorten, Grundstein, seltener Stein, Gewichte der Beute-Art (33-belohnung.js) */
  beute: { raw: ['o', 'l', 'n'], el: 'B', sel: 'Z', w: { rek: 1, roh: 1 } },
  /* neutrale Heere: Gewichte Banditen (nb), Renegaten (nk), Raubritter (nr), Monster (nm) */
  neutrale: { nb: 3, nk: 1, nr: 3, nm: 1 },
  /* Spott des feindlichen Generals über das Land */
  spott: 'Auf offener Steppe gibt es kein Versteck.',
  /* Farbwelt der Karte (nur Bild): g Ebene, h Kuppe, f Waldboden, tr Baumschatten/Kronen/Licht, tu Gras, fl Blumen, w Wasser */
  farben: {
    g: [[178, 164, 100], [198, 182, 116]],
    h: [168, 146, 96],
    f: [[82, 94, 48], [102, 110, 58]],
    tr: ['rgba(40,40,14,.5)', ['rgba(110,120,56,.95)'], 'rgba(200,196,120,.4)'],
    tu: ['rgba(132,112,54,.6)', 'rgba(214,196,120,.55)'],
    fl: ['#e0c040', '#c07040'],
    w: [[130, 168, 164], [40, 80, 104]]
  },
  /* Baumarten: Art (k), Anteil (w), Farben (c) (41-terrain-art.js) */
  baeume: [
    { k: 'laub', w: 5, c: ['#6a7a3a', '#7a8640'] },
    { k: 'akazie', w: 3, c: ['#8a8a48'] },
    { k: 'nadel', w: 2, c: ['#3c5a34'] }
  ]
});
