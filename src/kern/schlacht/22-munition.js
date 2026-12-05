/* Autobattler · Ohne Munition in den Nahkampf (Florens, 3.12.2026, 22:49: „Wenn Fernkampf-Einheiten ihre Munition
   verbraucht haben, gehen sie in den Nahkampf“; claude/munition-nahkampf.md).
   Vorher: roleOf machte ausgeschossene Schützen schon zur Linie, kindOf aber nicht – danach richten sich die Aufgaben
   des Generals (taskGoal: Schützen „line“/„fire“/„back“, Plänkler „screen“). Gemessen (tools/bewegung.js, 300 Schlachten):
   ausgeschossene Schützen standen oder gingen in 29 % der Takte zu einem Punkt statt zum Feind.
   Jetzt: ausgeschossen (Munition aufgebraucht, kann Nahkampf) zählt als Nahkämpfer – Fußvolk als Linie (mit Stoß
   als Stoßtrupp), Reiter als Reiterei. Geschütze (Rolle Artillerie) und Einheiten ohne Nahkampf (nomelee) bleiben,
   was sie sind. Im Moment des letzten Schusses verfällt die alte Schützen-Aufgabe (Abschirmen, Feuern, Zurückweichen …),
   der General gibt eine neue nach der neuen Art. Schalter MUNX.on = 0 → wie vorher.
   Hüllen um kindOf, roleOf (22-command.js) und actGoal (21-combat.js). */
const MUNX = { on: 1 };
const ausgeschossen = u =>
  !!MUNX.on && !!u && !!u.am0 && u.am <= 0 && isRanged(u.t) && !U[u.t].nomelee && ROLE[u.t] !== 'artillerie';
function munKind(u) {
  const B = U[u.t];
  if (B.cls === 'cav' || B.cls === 'fly') return B.cls === 'fly' ? 'flieger' : 'cav';
  return B.br ? 'stoss' : 'line';
}
/* Ziel eines ausgeschossenen Regiments: will es stehen bleiben oder zu einem Punkt (Linie halten, warten, Stellung),
   geht es stattdessen auf den nächsten gesehenen Feind los; das Ziel wird gehalten, bis ein anderer deutlich näher ist.
   Nicht bei „Halten“, Leibwache, Moral unter 25 oder ohne gesehenen Feind. */
function munGoal(A, g) {
  const u = A.u,
    F = (A.foes || []).filter(o => o.hp > 0 && !UB(o).king);
  if (g && g.id != null && g.side !== u.side && !g.stay) return g;
  if (u.ord !== 'auto' || u.flee || !F.length || CTX.mor[u.side] < 25) return g;
  let n = F[0];
  for (const o of F) if (dist(u, o) < dist(u, n)) n = o;
  const prev = u.muId != null && F.find(o => o.id === u.muId),
    z = prev && dist(u, prev) <= dist(u, n) * 1.35 + 4 ? prev : n;
  u.muId = z.id;
  return z;
}
{
  kindOf = huelle('kindOf', kindOf, function (weiter, u) {
    return ausgeschossen(u) && !isHunter(u) ? munKind(u) : weiter(u);
  });
  roleOf = huelle('roleOf', roleOf, function (weiter, o) {
    return ausgeschossen(o) && U[o.t].cls === 'cav' ? 'cav' : weiter(o);
  });
  actGoal = huelle('actGoal', actGoal, function (weiter, A) {
    const u = A.u;
    if (!u.munX && ausgeschossen(u)) {
      u.munX = 1;
      u.task = null;
      u.tkLast = null;
    }
    const g = weiter(A);
    return ausgeschossen(u) ? munGoal(A, g) : g;
  });
}
