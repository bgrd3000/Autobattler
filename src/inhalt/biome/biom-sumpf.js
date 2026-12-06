/* Autobattler · Landschaft „Sumpf“ (Florens 5.12., Ideenliste Prio 11 – neue Biome; Paket wie biom-heide.js).
   Nasser Boden, Tümpel und Schilf, Nebel; Frösche. Nachbarn: Heide und Grünland. Karten: karten-sumpf.js. */
regBiom('sumpf', {
  n: 'Sumpf',
  /* Geschlecht für den Artikel im Satz (prBio, 20-biome.js): m, f, n; '' = ohne Artikel bzw. aus dem Namen */
  g: 'm',
  kurz: 'Sumpf',
  nb: ['', 'heide'],
  wetter: { klar: 20, regen: 25, nebel: 40, sturm: 10, frost: 5 },
  beute: { raw: ['u', 'c', 'h'], el: 'I', sel: 'T', w: { rel: 1, roh: 1 } },
  neutrale: { nb: 1, nk: 1, nr: 1, nm: 4 },
  spott: 'Im Sumpf ertrinken Helden leiser als anderswo.',
  tier: 'frosch',
  farben: {
    g: [[82, 96, 64], [100, 112, 76]],
    h: [118, 120, 84],
    f: [[34, 50, 34], [46, 62, 42]],
    tr: ['rgba(10,22,12,.55)', ['rgba(52,76,48,.95)', 'rgba(62,86,52,.95)'], 'rgba(130,150,96,.4)'],
    tu: ['rgba(96,112,62,.6)', 'rgba(70,92,58,.5)'],
    fl: ['#e8e070', '#c8d0a0'],
    w: [[76, 96, 74], [22, 40, 34]]
  },
  lager: { d: [88, 78, 56], e: [70, 60, 44] },
  baeume: [
    { k: 'laub', w: 3, c: ['#3e5a34', '#46623a'] },
    { k: 'birke', w: 3, c: ['#62804a', '#6e8a50'] },
    { k: 'tot', w: 2, c: ['#4a4636', '#565040'] }
  ]
});
