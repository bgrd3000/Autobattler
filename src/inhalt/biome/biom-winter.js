/* Autobattler · Landschaft „Winterland“ – alles, was diese Landschaft ausmacht, an einer Stelle (regBiom, 20-biom-register.js).
   Neue Landschaft: diese Datei kopieren, Schlüssel und Werte ändern, in src/module.json eintragen; Karten bekommen sie über
   ihr Feld bio (20-world.js). Fehlt ein Teil, gilt der des Grünlands. */
regBiom('winter', {
  n: 'Winterland',
  /* Geschlecht für den Artikel im Satz (prBio, 20-biome.js): m, f, n; '' = ohne Artikel bzw. aus dem Namen */
  g: 'n',
  /* kurzer Name (Kartenkopf, Regeln) */
  kurz: 'Winter',
  /* Nachbarn auf dem Feldzug ('' = Grünland); die Nachbarschaft gilt beidseitig */
  nb: ['herbst', 'heide', 'totes'],
  /* Wetter: Gewichte */
  wetter: { klar: 30, regen: 0, nebel: 20, sturm: 20, frost: 45 },
  /* Beute je Schlachtfeld: Rohstoff-Sorten, Grundstein, seltener Stein, Gewichte der Beute-Art (33-belohnung.js) */
  beute: { raw: ['s', 'e', 'k'], el: 'I', sel: 'G', w: { el: 1 } },
  /* neutrale Heere: Gewichte Banditen (nb), Renegaten (nk), Raubritter (nr), Monster (nm) */
  neutrale: { nb: 1, nk: 1, nr: 2, nm: 4 },
  /* Spott des feindlichen Generals über das Land */
  spott: 'Der Schnee wird rot sein, bevor die Sonne untergeht.',
  /* Kleintiere auf freier Ebene (39-gfx-life.js); ohne Angabe: Hasen */
  tier: 'fuchs',
  /* Farbwelt der Karte (nur Bild): g Ebene, h Kuppe, f Waldboden, tr Baumschatten/Kronen/Licht, tu Gras, fl Blumen, w Wasser */
  farben: {
    g: [[206, 216, 222], [232, 236, 240]],
    h: [246, 248, 250],
    f: [[150, 166, 170], [178, 192, 196]],
    tr: ['rgba(40,60,70,.45)', ['rgba(40,74,60,.95)', 'rgba(52,88,72,.95)'], 'rgba(246,250,252,.9)'],
    tu: ['rgba(110,124,120,.45)', 'rgba(150,160,160,.45)'],
    fl: [],
    w: [[150, 182, 198], [40, 70, 104]]
  },
  /* Boden im Feldlager (41-camp.js): d zertrampelt, e Weg */
  lager: { d: [168, 166, 160], e: [118, 108, 96] },
  /* Baumarten: Art (k), Anteil (w), Farben (c) (41-terrain-art.js) */
  baeume: [
    { k: 'nadel', w: 8, c: ['#284a3c', '#2e5444', '#335a48'], snow: 1 },
    { k: 'tot', w: 2, c: ['#5a4c40'] }
  ]
});
