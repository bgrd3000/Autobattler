/* Autobattler · Rollen der Einheiten (30.11.2026, claude/einheiten-rollen.md)
   Jede Einheit hat eine feste Rolle nach ihrem heutigen Namen – nicht nach den Eigenschaften, die sie von ihren
   Eltern geerbt hat. Die Rolle bestimmt, wie ein Regiment kämpft (roleOf/kindOf in 22-command.js), ob es als
   Schütze hinten bleibt (isRanged in 11-units.js) und wie es seine Fernwaffe nutzt (fireMode, unten).
   Neue Einheit: role in ihrer Paketzeile. Fehlt die Rolle, leitet das Spiel sie wie früher ab. */

/* Rollen: Name und Auftrag (Einheitenkarte, Regeln) */
const RL = {
  linie: { n: 'Linie', d: 'marschiert in der Spur und bindet den Gegner gegenüber' },
  schwer: { n: 'Schweres Fußvolk', d: 'langsam, hält die Mitte und weicht nicht' },
  speere: { n: 'Speere', d: 'stellt sich der Reiterei in den Weg' },
  karree: { n: 'Karree', d: 'von allen Seiten sicher; Anker an der Flanke oder vor den Schützen, rückt kaum vor' },
  schuetzen: { n: 'Schützen', d: 'steht hinter der Linie und schießt' },
  plaenkler: { n: 'Plänkler', d: 'weicht aus, hält Abstand, geht nie in den Block' },
  leicht: { n: 'Leichte Reiterei', d: 'umgeht die Front, lauert und schlägt hinten zu' },
  reiter: { n: 'Schwere Reiterei', d: 'ein Anlauf auf die schwächste Stelle' },
  flieger: { n: 'Flieger', d: 'überspringt die Front und greift das wertvollste Ziel hinten an' },
  artillerie: { n: 'Artillerie', d: 'schießt von weit hinten auf dichte Blöcke und große Ziele' },
  monster: { n: 'Ungeheuer', d: 'bricht in die Mitte und bindet mehrere Regimenter' },
  horde: { n: 'Horde', d: 'überflutet und umschließt' },
  magier: { n: 'Magier/Unterstützer', d: 'bleibt hinten in Reichweite der eigenen Front' }
};
/* Rolle je Einheit: steht in ihrer Paketzeile (role) und liegt in ROLE (11-units.js) */
const roleKey = t => ROLE[t] || '';

/* Fernwaffe nach Rolle: 'ranged' = Schütze (bleibt hinten, weicht aus), 'approach' = feuert im Anmarsch und
   kämpft dann im Nahkampf (Reiterei mit Pistolen, Blöcke mit Wurfspeeren), 'stand' = hält die Stellung und
   schießt (Karree mit Feuerwaffen), '' = keine Fernwaffe */
const APF = { am: 3 }; /* Schüsse im Anmarsch je Schlacht; Flieger behalten ihre volle Munition */
function fireMode(t) {
  const B = U[t];
  if (!B || !(B.rng || B.line)) return '';
  if (isRanged(t)) return 'ranged';
  return ROLE[t] === 'karree' ? 'stand' : 'approach';
}
/* Rolle bestimmt, wer als Fernkämpfer geführt wird (isRanged in 11-units.js fragt hier nach) */
function rangedByRole(t, B) {
  const r = ROLE[t];
  if (r === 'schuetzen' || r === 'artillerie') return true;
  if (r === 'plaenkler') return !!(B.rng || B.line);
  if (r === 'leicht') return !!(B.skir && B.rng);
  if (r === 'magier') return !!(B.rng || B.line || B.heal || B.hail);
  return false;
}
/* Heilen ohne Aufgabe des Angriffs: Kämpfer mit Heilung heilen alle HEALSIDE.t Sekunden nebenbei */
const HEALSIDE = { t: 3 };

/* Sicht der Artillerie (Florens, 2.12.): Belagerungsgerät sieht mindestens so weit, wie es schießt.
   vis ist die Grundsicht in 10 Schritt (visR/visC in 21-combat.js; der Kegel nach vorn reicht 1,8-mal so weit). */
const SIEGEVIS = { min: 4 };
