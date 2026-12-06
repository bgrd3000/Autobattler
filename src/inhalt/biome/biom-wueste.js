/* Autobattler · Landschaft „Wüste“ – alles, was diese Landschaft ausmacht, an einer Stelle (regBiom, 20-biom-register.js).
   Neue Landschaft: diese Datei kopieren, Schlüssel und Werte ändern, in src/module.json eintragen; Karten bekommen sie über
   ihr Feld bio (20-world.js). Fehlt ein Teil, gilt der des Grünlands. */
regBiom('wueste', {
  n: 'Wüste',
  /* Geschlecht für den Artikel im Satz (prBio, 20-biome.js): m, f, n; '' = ohne Artikel bzw. aus dem Namen */
  g: 'f',
  /* kurzer Name (Kartenkopf, Regeln) */
  kurz: 'Wüste',
  /* Nachbarn auf dem Feldzug ('' = Grünland); die Nachbarschaft gilt beidseitig */
  nb: ['steppe', 'asche', 'dschungel'],
  /* Wetter: Gewichte */
  wetter: { klar: 60, regen: 0, nebel: 0, sturm: 40, frost: 0 },
  /* Beute je Schlachtfeld: Rohstoff-Sorten, Grundstein, seltener Stein, Gewichte der Beute-Art (33-belohnung.js) */
  beute: { raw: ['t', 'p', 'c'], el: 'F', sel: 'C', w: { rel: 1, el: 1 } },
  /* neutrale Heere: Gewichte Banditen (nb), Renegaten (nk), Raubritter (nr), Monster (nm) */
  neutrale: { nb: 2, nk: 1, nr: 3, nm: 2 },
  /* Spott des feindlichen Generals über das Land */
  spott: 'Die Sonne wird euch ausdörren, bevor wir es tun.',
  /* Kleintiere auf freier Ebene (39-gfx-life.js); ohne Angabe: Hasen */
  tier: 'echse',
  /* Farbwelt der Karte (nur Bild): g Ebene, h Kuppe, f Waldboden, tr Baumschatten/Kronen/Licht, tu Gras, fl Blumen, w Wasser */
  farben: {
    g: [[206, 172, 114], [228, 204, 150]],
    h: [190, 132, 84],
    f: [[112, 124, 64], [136, 146, 78]],
    tr: ['rgba(60,46,20,.45)', ['rgba(92,128,56,.95)', 'rgba(112,142,62,.95)'], 'rgba(190,206,120,.5)'],
    tu: ['rgba(140,118,60,.5)', 'rgba(168,150,80,.45)'],
    fl: ['#d86a3a'],
    w: [[112, 176, 172], [28, 92, 112]]
  },
  /* Boden im Feldlager (41-camp.js): d zertrampelt, e Weg */
  lager: { d: [176, 142, 96], e: [146, 112, 72] },
  /* Baumarten: Art (k), Anteil (w), Farben (c) (41-terrain-art.js) */
  baeume: [
    { k: 'palme', w: 4, c: ['#6f8a3a', '#7c9640'] },
    { k: 'akazie', w: 5, c: ['#7c8a44', '#8a9450'] }
  ]
});
