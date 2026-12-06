/* Autobattler · Charaktere aus dem Baukasten (Florens, 6.12.: „Einheitenbaukasten, den ich auch auf Railway hosten kann,
   wo Leute ihren eigenen Charakter bauen können“; Multiple-Choice: Unterseite /baukasten, Rolle + Freitext, jeder mit
   Link, etwa 80 neue Bauteile).
   Ablauf: Wer baut, reicht über /baukasten ein (kern/ui/60-baukasten.js, Server baukasten.js). Florens prüft die
   Einreichungen auf derselben Seite (mit Schlüssel), lädt die angenommenen als Datei herunter, und ein Thread übernimmt
   sie mit `node tools/baukasten.js uebernehmen <datei>` in 33-helden-baukasten-daten.js. Erst mit dem nächsten Push
   sind sie im Spiel.
   Hier: die Rollen (Werte, mit denen ein neuer Charakter startet – Florens kann sie in den Daten je Charakter ändern)
   und das Einhängen der Daten. Neue Charaktere sind benannte Helden (HERO, 33-heroes.js) ihres Volks oder Wanderer. */
const BAU_ROLLEN = {
  warrior: { n: 'Kämpfer', ic: 'ic-HE', fx: { atk: 2, ini: 1 }, art: { atk: 3 }, sym: 'LI' },
  guard: { n: 'Verteidiger', ic: 'ic-SI', fx: { arm: 2 }, art: { hp: 8, arm: 1 }, sym: 'SI' },
  mage: { n: 'Magier', ic: 'ic-MA', fx: { bolt: 2 }, art: { ini: 2, hp: 4 }, sym: 'MA' },
  priest: { n: 'Heiler', ic: 'ic-KL', fx: { heal: 3 }, art: { hp: 8, arm: 1 }, sym: 'KL' },
  banner: { n: 'Bannerträger', ic: 'u-banner2', fx: { atk: 1, arm: 1, tr: { steady: 1 } }, art: { arm: 2, hp: 6 }, sym: 'SI' },
  gunner: { n: 'Schütze', ic: 'u-cannon', fx: { atk: 2, vis: 1 }, art: { atk: 2, ini: 1 }, sym: 'LI' },
  beast: { n: 'Tiermeister', ic: 'u-wolf', fx: { atk: 1, ini: 1, spd: 0.5 }, art: { atk: 2, hp: 4 }, sym: 'LI' },
  tinker: { n: 'Tüftler', ic: 'u-gear', fx: { atk: 1, arm: 1 }, art: { arm: 2, ini: 1 }, sym: 'GE' },
  scout: { n: 'Späher', ic: 'u-hood', fx: { atk: 1, ini: 2, vis: 2 }, art: { ini: 2, hp: 4 }, sym: 'GE' }
};
/* Daten (33-helden-baukasten-daten.js, geschrieben von tools/baukasten.js):
   HELDB      neue Charaktere, Aufbau wie HERO;            HELDB_PIX  ihre Porträts (CPX_HERO, 40-chrpix.js)
   HELDB_AEND Änderungen an bestehenden Charakteren: { <Schlüssel>: { n, ti, lore, pix } }
   HELDB_OK   bestehende Charaktere, die so bleiben, wie sie sind („Approved“): [Schlüssel, …] */
const bauDaten = k => (typeof HELDB_DATEN !== 'undefined' && HELDB_DATEN[k]) || (k === 'ok' ? [] : {});
/* von 33-heroes.js aufgerufen, nachdem alle Helden in HERO stehen und bevor sie als Charaktere angemeldet werden */
function bauHelden(HERO) {
  Object.assign(HERO, bauDaten('neu'));
  const A = bauDaten('aend');
  for (const c in A)
    if (HERO[c]) for (const k of ['n', 'ti', 'lore']) if (A[c][k]) HERO[c][k] = A[c][k];
}
/* Porträts für CPX_HERO (40-chrpix.js): neue Charaktere und geänderte Bilder */
function bauPix() {
  const P = { ...bauDaten('pix') },
    A = bauDaten('aend');
  for (const c in A) if (A[c].pix) P[c] = A[c].pix;
  return P;
}
