/* Autobattler · Namen und Seltenheit der Alchemie-Ergebnisse (0.18)
   Jedes Ergebnis hat einen eigenen Namen – keine Sammelnamen wie „Talisman: Feuer · Wasser“ mehr.
   · TALN: von Hand benannte Mischungen aus einfachen Element-Steinen ohne Rezept (Werte bleiben die Summe der Stein-Boni).
   · Reliquien seltener Steine und Ausrüstung ohne Rezept: Grundname + Beiwort und Beiname aus den übrigen Element-Steinen,
     z. B. Donnerwaffen + Feuer, Wasser → „Glühende Donnerwaffen der Gezeiten“ (nameMod).
   · Seltenheit: folgt allein der Güte des Ergebnisses (2 Gewöhnlich … 6 Legendär), nur Anzeige – ändert keine Werte. */

/* Seit 0.17 hat jede dieser Mischungen ein eigenes Rezept (ALCS in 17-gear.js); die Talismane (tl…) entstehen nicht mehr
   neu und leben nur in alten Spielständen weiter. Ihre Namen dürfen keinem Rezept-Gegenstand gleichen. */
/* ── Mischungen aus einfachen Element-Steinen ohne Rezept (Schlüssel wie essKey) ──────────────────── */
const TALN = {
  f: 'Glutfunke', ff: 'Zornesglut', ffb: 'Funkenregen', ffr: 'Schmiedeglut', ffd: 'Rachefeuer',
  fi: 'Nebelkessel', fib: 'Dampfwolke', fir: 'Schwefelquelle', fid: 'Irrlichtkerze', fbb: 'Glutwind', fbd: 'Rauchzeichen',
  frr: 'Lavafaust', frd: 'Aschekrug', fd: 'Schwelbrand', fdd: 'Nachtfackel',
  i: 'Tautropfen', ii: 'Brunnenschale', iii: 'Meeresmuschel', iib: 'Gischtkranz', iir: 'Lehmkrug', iid: 'Sumpfkelch',
  ibb: 'Wellenreiter', ibr: 'Frühlingsregen', ibd: 'Nebelhorn', ird: 'Moorwurzel', id: 'Schwarzwasser', idd: 'Mondsee',
  b: 'Federkiel', bb: 'Windspiel', bbb: 'Wirbelwind', bbr: 'Falkenauge', br: 'Wüstenwind', brr: 'Gipfelwind',
  brd: 'Krähenfeder', bd: 'Nachtfalter', bdd: 'Eulenruf',
  r: 'Ackerscholle', rr: 'Felsschild', rrr: 'Bergwall', rd: 'Hügelgrab', rdd: 'Gruftsiegel',
  d: 'Schattenfaden', dd: 'Dunkelschleier', ddd: 'Mitternachtsglocke'
};

/* ── Beiwort (Adjektiv-Stamm) und Beiname (Genitiv) je Element ─────────────────────────────────────── */
const ELADJ = {
  f: 'Glühend', i: 'Perlend', b: 'Wehend', r: 'Steinern', d: 'Finster', l: 'Strahlend', z: 'Knisternd',
  y: 'Grünend', x: 'Bleich', g: 'Spukend', t: 'Versunken', v: 'Hohl', c: 'Uralt', a: 'Blutrot'
};
const ELGEN = {
  f: 'der Glut', i: 'der Gezeiten', b: 'der Winde', r: 'der Berge', d: 'der Nacht', l: 'des Morgens',
  z: 'des Donners', y: 'des Frühlings', x: 'der Gräber', g: 'der Geister', t: 'der Tiefe', v: 'des Nichts',
  c: 'der Äonen', a: 'des Blutes'
};
/* starke Beugung ohne Artikel (Nominativ): m -er, f -e, n -es, Mehrzahl -e */
const ADJE = { m: 'er', f: 'e', n: 'es', pl: 'e' };
/* Grundname + bis zu zwei Element-Steine: erster gibt das Beiwort, zweiter den Beinamen. g = Geschlecht des Grundnamens */
function nameMod(base, g, els) {
  const [a, b] = els || [];
  return (a ? ELADJ[a] + ADJE[g || 'f'] + ' ' : '') + base + (b ? ' ' + ELGEN[b] : '');
}

/* ── Seltenheit ─────────────────────────────────────────────────────────────────────────────────────── */
/* Farben wie die Rahmen der Rohstoffe (GQC in 40-icons.js): grau · grün · blau · lila · … · höchste Stufe rot */
const RAR = [
  { q: 2, n: 'Gewöhnlich', c: '#8a8580' },
  { q: 3, n: 'Ungewöhnlich', c: '#4cbf5a' },
  { q: 4, n: 'Selten', c: '#3d8bff' },
  { q: 5, n: 'Episch', c: '#b05cff' },
  { q: 6, n: 'Legendär', c: '#e8403a' }
];
/* Seltenheit zur Güte (alte Gegenstände mit Güte über 6 zählen als Legendär) */
const rarOf = q => RAR[Math.max(0, Math.min(RAR.length - 1, (q || 2) - 2))];
/* kleines Schild für Menüs */
const rarTag = q => {
  const R = rarOf(q);
  return `<em class="rar" style="--rc:${R.c}">${R.n}</em>`;
};
