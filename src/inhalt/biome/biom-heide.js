/* Autobattler · Landschaft „Heide und Moor“ – alles, was diese Landschaft ausmacht, an einer Stelle (regBiom, 20-biom-register.js).
   Neue Landschaft: diese Datei kopieren, Schlüssel und Werte ändern, in src/module.json eintragen; Karten bekommen sie über
   ihr Feld bio (20-world.js). Fehlt ein Teil, gilt der des Grünlands. */
regBiom('heide', {
  n: 'Heide und Moor',
  /* Geschlecht für den Artikel im Satz (prBio, 20-biome.js): m, f, n; '' = ohne Artikel bzw. aus dem Namen */
  g: '',
  /* kurzer Name (Kartenkopf, Regeln) */
  kurz: 'Heide',
  /* Nachbarn auf dem Feldzug ('' = Grünland); die Nachbarschaft gilt beidseitig */
  nb: ['', 'herbst', 'winter', 'sumpf', 'totes'],
  /* Wetter: Gewichte */
  wetter: { klar: 25, regen: 20, nebel: 35, sturm: 15, frost: 8 },
  /* Beute je Schlachtfeld: Rohstoff-Sorten, Grundstein, seltener Stein, Gewichte der Beute-Art (33-belohnung.js) */
  beute: { raw: ['u', 'c', 'a'], el: 'D', sel: 'V', w: { rel: 2 } },
  /* neutrale Heere: Gewichte Banditen (nb), Renegaten (nk), Raubritter (nr), Monster (nm) */
  neutrale: { nb: 2, nk: 1, nr: 1, nm: 3 },
  /* Spott des feindlichen Generals über das Land */
  spott: 'Das Moor hier hat schon ganze Heere verschluckt.',
  /* Kleintiere auf freier Ebene (39-gfx-life.js); ohne Angabe: Hasen */
  tier: 'schaf',
  /* Farbwelt der Karte (nur Bild): g Ebene, h Kuppe, f Waldboden, tr Baumschatten/Kronen/Licht, tu Gras, fl Blumen, w Wasser */
  farben: {
    g: [[108, 108, 80], [128, 122, 92]],
    h: [148, 138, 104],
    f: [[38, 58, 42], [56, 74, 54]],
    tr: ['rgba(14,26,16,.55)', ['rgba(54,84,58,.95)', 'rgba(64,92,62,.95)'], 'rgba(120,150,100,.45)'],
    tu: ['rgba(132,78,128,.6)', 'rgba(96,110,70,.5)'],
    fl: ['#b070c0', '#d090d8'],
    w: [[98, 124, 124], [30, 52, 64]]
  },
  /* Boden im Feldlager (41-camp.js): d zertrampelt, e Weg */
  lager: { d: [110, 90, 66], e: [84, 68, 50] },
  /* Baumarten: Art (k), Anteil (w), Farben (c) (41-terrain-art.js) */
  baeume: [
    { k: 'nadel', w: 5, c: ['#304e36', '#36563a'] },
    { k: 'birke', w: 3, c: ['#6a8a4a', '#7a9650'] },
    { k: 'laub', w: 2, c: ['#46663c', '#4e6e40'] }
  ]
});
