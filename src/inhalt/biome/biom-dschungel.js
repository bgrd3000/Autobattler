/* Autobattler · Landschaft „Dschungel“ (Florens 5.12., Ideenliste Prio 11 – neue Biome; Paket wie biom-heide.js).
   Dichtes sattes Grün, Palmen und Laubriesen, viel Regen; Affen. Nachbarn: Steppe, Wüste, Blütenland. Karten: karten-dschungel.js. */
regBiom('dschungel', {
  n: 'Dschungel',
  /* Geschlecht für den Artikel im Satz (prBio, 20-biome.js): m, f, n; '' = ohne Artikel bzw. aus dem Namen */
  g: 'm',
  kurz: 'Dschungel',
  nb: ['steppe', 'wueste', 'bluete'],
  wetter: { klar: 25, regen: 45, nebel: 25, sturm: 10, frost: 0 },
  beute: { raw: ['h', 'u', 'n'], el: 'R', sel: 'Y', w: { roh: 2 } },
  neutrale: { nb: 2, nk: 1, nr: 1, nm: 4 },
  spott: 'Der Dschungel frisst Wege, Karten und Heere.',
  tier: 'affe',
  farben: {
    g: [[70, 112, 52], [88, 132, 62]],
    h: [104, 132, 70],
    f: [[22, 52, 26], [32, 66, 32]],
    tr: ['rgba(6,24,8,.6)', ['rgba(36,92,40,.95)', 'rgba(46,108,44,.95)'], 'rgba(150,200,100,.45)'],
    tu: ['rgba(70,120,50,.6)', 'rgba(96,140,60,.5)'],
    fl: ['#e84a8a', '#f0a030', '#c070e0'],
    w: [[84, 132, 110], [22, 70, 64]]
  },
  lager: { d: [96, 84, 52], e: [80, 66, 40] },
  baeume: [
    { k: 'laub', w: 5, c: ['#2e6a30', '#367436', '#2a5e2c'] },
    { k: 'palme', w: 4, c: ['#3e7a34', '#4a8a3a'] }
  ]
});
