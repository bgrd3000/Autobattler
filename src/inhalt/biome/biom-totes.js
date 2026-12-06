/* Autobattler · Landschaft „Totes Land“ (Florens 5.12., Ideenliste Prio 11 – neue Biome; Paket wie biom-heide.js).
   Ausgelaugter grauer Boden, kahle Bäume, Gräber und Gebeine; Krähen. Nachbarn: Aschland, Heide, Winter. Karten: karten-totes.js. */
regBiom('totes', {
  n: 'Totes Land',
  /* Geschlecht für den Artikel im Satz (prBio, 20-biome.js): m, f, n; '' = ohne Artikel bzw. aus dem Namen */
  g: '',
  kurz: 'Totes Land',
  nb: ['asche', 'heide', 'winter'],
  wetter: { klar: 25, regen: 5, nebel: 35, sturm: 30, frost: 5 },
  beute: { raw: ['c', 'k', 'a'], el: 'D', sel: 'X', w: { rel: 2, sel: 1 } },
  neutrale: { nb: 1, nk: 1, nr: 2, nm: 5 },
  spott: 'Hier wächst nichts mehr – bald auch dein Heer nicht.',
  tier: 'kraehe',
  farben: {
    g: [[108, 104, 92], [124, 118, 104]],
    h: [138, 128, 110],
    f: [[58, 54, 46], [72, 66, 56]],
    tr: ['rgba(14,12,10,.5)', ['rgba(70,64,54,.95)', 'rgba(82,74,62,.95)'], 'rgba(150,140,120,.3)'],
    tu: ['rgba(96,92,78,.5)', 'rgba(120,114,96,.4)'],
    fl: ['#a8a090'],
    w: [[70, 74, 72], [20, 24, 26]]
  },
  lager: { d: [96, 90, 80], e: [76, 70, 62] },
  baeume: [
    { k: 'tot', w: 7, c: ['#3a342c', '#4a4238', '#5a5246'] },
    { k: 'nadel', w: 1, c: ['#3e3c34', '#48443a'] }
  ]
});
