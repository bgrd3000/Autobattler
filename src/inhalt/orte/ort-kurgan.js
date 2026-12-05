/* Autobattler · Besonderer Ort „Der Kurgan des Khans“ – Schlachtfeld, Ort und Stimmung an einer Stelle (regOrt, 20-ort-register.js).
   karte = das Schlachtfeld (wie jede Karte in 20-world.js; der Ort liegt in der Mitte bei 40|50, site = Schlüssel des Orts;
   die große Fassung für das letzte Drittel des Feldzugs entsteht von selbst) · ort = Name, w was der Sieger bekommt,
   ar Artefakt ODER win(who) eigene Belohnung, draw(g, X, Y, u, D) Bild in der Mitte · stimmung = d Abdunkeln, l Leuchten,
   p Teilchen, sky Licht vom Horizont (41-site-mood2.js). */
regOrt('kurgan', {
  /* feste Plätze in MAPS: [normale Karte, große Karte] */
  nr: [150, 151],
  karte: {
    n: 'Der Kurgan des Khans',
    site: 'kurgan',
    bio: 'steppe',
    d: 'Ein Grabhügel in der weiten Steppe, umringt von Pferdeschädeln auf Pfählen. Im Hügel liegt der Khan – und sein Bogen.',
    hills: [[40, 50, 7, 0.9, 1.1, 0], ...mir([12, 28, 6, 0.3, 2, 40])],
    marks: mirM(['steinkreis', 62, 36, 3])
  },
  ort: {
    n: 'Der Kurgan des Khans',
    w: 'der Bogen des Khans für den Sieger',
    ar: ['xKU', 'Bogen des Khans', { atk: 3, ini: 2 }, { haste: 0.25 }, 'LI', '#d8a060', 'w'],
    draw: (g, X, Y, u, D) => {
      D.sh(X, Y, 4 * u, 3 * u);
      D.ell(X, Y, 3.8 * u, 2.9 * u), D.fill('#8a9a5a', '#4a5a2a', 0.25);
      D.ell(X - 1 * u, Y - 0.8 * u, 2 * u, 1.2 * u), D.fill('rgba(255,255,220,0.18)');
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + 0.3,
          x = X + Math.cos(a) * 4.6 * u,
          y = Y + Math.sin(a) * 3.6 * u;
        D.rect(x - 0.1 * u, y - 1.6 * u, 0.2 * u, 1.6 * u), D.fill('#5a3a1e');
        D.ell(x, y - 1.8 * u, 0.4 * u, 0.6 * u), D.fill('#efe4c4', '#6b5a32', 0.08);
      }
    }
  },
  stimmung: { d: ['40,30,18', 0.3, 4, 0], l: [['255,220,150', 0.3, 5]], sky: ['255,160,80', 0.28] }
});
