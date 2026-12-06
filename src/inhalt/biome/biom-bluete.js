/* Autobattler · Landschaft „Blütenland“ – alles, was diese Landschaft ausmacht, an einer Stelle (regBiom, 20-biom-register.js).
   Neue Landschaft: diese Datei kopieren, Schlüssel und Werte ändern, in src/module.json eintragen; Karten bekommen sie über
   ihr Feld bio (20-world.js). Fehlt ein Teil, gilt der des Grünlands. */
regBiom('bluete', {
  n: 'Blütenland',
  /* Geschlecht für den Artikel im Satz (prBio, 20-biome.js): m, f, n; '' = ohne Artikel bzw. aus dem Namen */
  g: 'n',
  /* kurzer Name (Kartenkopf, Regeln) */
  kurz: 'Blütenwiese',
  /* Nachbarn auf dem Feldzug ('' = Grünland); die Nachbarschaft gilt beidseitig */
  nb: ['', 'steppe', 'dschungel'],
  /* Wetter: Gewichte */
  wetter: { klar: 55, regen: 20, nebel: 10, sturm: 10, frost: 0 },
  /* Beute je Schlachtfeld: Rohstoff-Sorten, Grundstein, seltener Stein, Gewichte der Beute-Art (33-belohnung.js) */
  beute: { raw: ['u', 'n', 'o'], el: 'B', sel: 'Y', w: { rek: 2 } },
  /* neutrale Heere: Gewichte Banditen (nb), Renegaten (nk), Raubritter (nr), Monster (nm) */
  neutrale: { nb: 2, nk: 3, nr: 1, nm: 1 },
  /* Spott des feindlichen Generals über das Land */
  spott: 'Ein schöner Ort zum Sterben, findet ihr nicht?',
  /* Farbwelt der Karte (nur Bild): g Ebene, h Kuppe, f Waldboden, tr Baumschatten/Kronen/Licht, tu Gras, fl Blumen, w Wasser */
  farben: {
    g: [[110, 156, 78], [146, 178, 96]],
    h: [150, 158, 100],
    f: [[42, 86, 44], [64, 106, 52]],
    tr: ['rgba(18,44,20,.55)', ['rgba(80,140,64,.95)'], 'rgba(150,196,110,.5)'],
    tu: ['rgba(50,100,40,.55)', 'rgba(164,200,104,.5)'],
    fl: ['#f4f0e0', '#f0d24a', '#e88ab0', '#b48ad2', '#ffffff', '#e86a5a'],
    fr: [0.06, 0.03],
    w: [[134, 186, 198], [36, 84, 132]]
  },
  /* Baumarten: Art (k), Anteil (w), Farben (c) (41-terrain-art.js) */
  baeume: [
    { k: 'laub', w: 6, c: ['#4c8a3c', '#5a9644', '#e8b4c8', '#f0d0dc'] },
    { k: 'nadel', w: 2, c: ['#2e5a34'] },
    { k: 'birke', w: 2, c: ['#8ab656'] }
  ]
});
