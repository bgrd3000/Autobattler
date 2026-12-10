/* Autobattler · Namen und Seltenheit der Ergebnisse der Schmiede (0.18)
   · Geschmiedetes: Grundname + Beiwort und Beiname aus den stärksten Element-Steinen,
     z. B. Donnerwaffen + Feuer, Wasser → „Glühende Donnerwaffen der Gezeiten“ (nameMod, 17-forge.js).
   · Seltenheit: folgt allein der Güte des Ergebnisses (2 Gewöhnlich … 6 Legendär), nur Anzeige – ändert keine Werte. */

/* ── Beiwort (Adjektiv-Stamm) und Beiname (Genitiv) je Element ─────────────────────────────────────── */
const ELADJ = steinTeil('beiwort', 'el');
const ELGEN = steinTeil('beiname', 'el');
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
