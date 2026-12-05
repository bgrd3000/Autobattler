/* ── Fall des Lagers (Florens, 2.12.2026, 23:33: „Wenn das Lager vernichtet wird, gibt es nur noch einen Moral-Malus.
   Die Schlacht endet nicht sofort.“) ──────────────────────────────────────────────────────────────────────────
   Fällt ein Lager, verliert seine Armee einmalig LAGERFALL.mor Punkte Moral (Wahl: −30). Die Schlacht läuft weiter;
   sie endet wie sonst, wenn eine Armee gebrochen (Moral 0) oder vernichtet ist oder die Zeit abläuft.
   Im Ergebnis zählt der Fall weiter als „Lager gefallen“ (res.kd, Score). Aufruf aus hurt() in 21-combat.js. */
const LAGERFALL = { mor: 30 };
function campFall(t, src) {
  if (t.kdU || !CTX) return;
  t.kdU = 1;
  CTX.mor[t.side] = Math.max(0, CTX.mor[t.side] - LAGERFALL.mor);
  if (CTX.ev) CTX.ev.push({ k: 'campfall', a: [t.x, t.y], b: [t.x, t.y], id: t.id, tid: t.id, side: t.side, n: t.t, v: LAGERFALL.mor });
}
/* Text für Schlachtbericht und Statuszeile (über das Register der Ereignistexte aus 19-volk.js) */
if (typeof VTXT !== 'undefined')
  VTXT.campfall = e => (e.side === 0 ? 'Dein Lager ist gefallen' : 'Das feindliche Lager ist gefallen') + ` – Moral −${e.v}`;

/* ── Nach dem Fall des Lagers: Überlebende jagen (Florens, 3.12.2026, 21:53: „Wenn das feindliche Lager zerstört ist,
   versuchen die Einheiten überlebende Truppen zu zerstören“) ─────────────────────────────────────────────────────
   Gemessen (tools/bewegung.js, 300 Schlachten, 28 mit gefallenem Lager): danach marschierten die Regimenter der
   Seite, die es genommen hatte, in 68 % der Takte auf einen Punkt statt auf einen Feind – blind geradeaus vor
   (`known()` ohne Sichtung), zum Lagerplatz oder zu ihrem Stellungspunkt; die Überlebenden standen meist weit weg.
   Jetzt: Ist das feindliche Lager gefallen, wird jedes Ziel ohne Feind (Punkt) durch den nächsten überlebenden
   Feind ersetzt – die Lage des Gegners ist mit seinem Lager verraten. Das Ziel wird gehalten, bis ein anderer
   deutlich näher ist. Nicht für Geschütze (bleiben in Stellung) und nicht, wenn actGoal stehen bleiben will (null).
   Schalter LAGERJAGD.on = 0 → wie vorher. Hülle um actGoal (21-combat.js). */
const LAGERJAGD = { on: 1, halt: 1.35 };
const lagerFiel = s => {
  const c = (CTX.us || []).find(o => o.side === s && UB(o).king);
  return !!c && c.hp <= 0;
};
function lagerJagd(u, goal) {
  if (!LAGERJAGD.on || !goal || goal.stay || goal.id != null || !CTX || !lagerFiel(1 - u.side)) return goal;
  if (UB(u).king || roleOf(u) === 'siege') return goal;
  const F = CTX.us.filter(o => o.side !== u.side && o.hp > 0 && !UB(o).king);
  if (!F.length) return goal;
  let n = F[0];
  for (const o of F) if (dist(u, o) < dist(u, n)) n = o;
  const prev = u.jgId != null && F.find(o => o.id === u.jgId),
    g = prev && dist(u, prev) <= dist(u, n) * LAGERJAGD.halt + 4 ? prev : n;
  u.jgId = g.id;
  return g;
}
{
  actGoal = huelle('actGoal', actGoal, function (weiter, A) {
    return lagerJagd(A.u, weiter(A));
  });
}
