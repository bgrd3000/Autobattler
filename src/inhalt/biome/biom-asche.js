/* Autobattler · Landschaft „Aschenland“ – alles, was diese Landschaft ausmacht, an einer Stelle (regBiom, 20-biom-register.js).
   Neue Landschaft: diese Datei kopieren, Schlüssel und Werte ändern, in src/module.json eintragen; Karten bekommen sie über
   ihr Feld bio (20-world.js). Fehlt ein Teil, gilt der des Grünlands. */
regBiom('asche', {
  n: 'Aschenland',
  /* Geschlecht für den Artikel im Satz (prBio, 20-biome.js): m, f, n; '' = ohne Artikel bzw. aus dem Namen */
  g: 'n',
  /* kurzer Name (Kartenkopf, Regeln) */
  kurz: 'Aschland',
  /* Nachbarn auf dem Feldzug ('' = Grünland); die Nachbarschaft gilt beidseitig */
  nb: ['wueste', 'totes'],
  /* Wetter: Gewichte */
  wetter: { klar: 40, regen: 0, nebel: 30, sturm: 30, frost: 0 },
  /* Beute je Schlachtfeld: Rohstoff-Sorten, Grundstein, seltener Stein, Gewichte der Beute-Art (33-belohnung.js) */
  beute: { raw: ['p', 'k', 'e'], el: 'F', sel: 'A', w: { el: 2, sel: 1 } },
  /* neutrale Heere: Gewichte Banditen (nb), Renegaten (nk), Raubritter (nr), Monster (nm) */
  neutrale: { nb: 1, nk: 1, nr: 2, nm: 4 },
  /* Spott des feindlichen Generals über das Land */
  spott: 'In diesem Aschenland wächst nichts. Auch eure Hoffnung nicht.',
  /* Farbwelt der Karte (nur Bild): g Ebene, h Kuppe, f Waldboden, tr Baumschatten/Kronen/Licht, tu Gras, fl Blumen, w Wasser */
  farben: {
    g: [[84, 80, 74], [104, 98, 90]],
    h: [124, 114, 102],
    f: [[50, 46, 40], [66, 60, 52]],
    tr: ['rgba(10,8,6,.5)', ['rgba(58,52,44,.95)', 'rgba(72,64,52,.95)'], 'rgba(140,120,100,.35)'],
    tu: ['rgba(60,56,50,.5)', 'rgba(120,110,96,.4)'],
    fl: ['#e86a2a'],
    w: [[92, 112, 120], [28, 38, 48]]
  },
  /* Boden im Feldlager (41-camp.js): d zertrampelt, e Weg */
  lager: { d: [76, 70, 66], e: [54, 50, 48] },
  /* Baumarten: Art (k), Anteil (w), Farben (c) (41-terrain-art.js) */
  baeume: [
    { k: 'tot', w: 6, c: ['#2e2824', '#3a322c'] },
    { k: 'nadel', w: 2, c: ['#3a3630', '#46403a'] }
  ]
});
