/* Autobattler · Wagnis-Felder (Florens, 9.12.2026, Multiple-Choice zur Beute: „1 und 2“ – mehr Arten je Feld und
   „Risiko-Felder: manche Felder bieten zwei Beuten, dafür steht dort ein stärkerer Gegner“). Doc: claude/beute-vielfalt.md
   In manchen Kartenwahlen (WAGQ.p) wird eines der gewöhnlichen Felder zum Wagnis: es bringt eine zweite Beute anderer
   Art, dafür kämpft der Gegner dort mit +WAGQ.hp % LP und +WAGQ.atk Angriff. Nicht auf besonderen Orten, dem Drachenhort,
   Feldern neutraler Heere und Endgegnern. Lädt nach 33-neutral.js und 33-boss.js (deren Felder stehen dann schon fest).
   Nur Einzelspiel, ab Schlacht WAGQ.ab. */
const WAGQ = { p: 0.35, ab: 3, hp: 25, atk: 1 };
const wagFrei = i =>
  !!(S.rwd && S.rwd[i]) &&
  !S.rwd[i].plus &&
  !(S.rspec && S.rspec.i === i) &&
  S.hort !== i &&
  !MAPS[i].site &&
  !(S.rneu && S.rneu.i === i) &&
  !(S.rboss && S.rboss.i === i);
{
  next = huelle('next', next, function (weiter) {
    weiter();
    if (!bxOn() || S.phase !== 'route' || !S.ropts || S.round + 1 < WAGQ.ab || Math.random() >= WAGQ.p) return;
    const L = S.ropts.filter(wagFrei);
    if (!L.length) return;
    const i = L[rnd(L.length)],
      b = S.rwd[i];
    S.rwd[i] = { ...b, plus: bxRoll(i, [b.k]), wag: 1 };
  });
}
/* der Gegner auf dem Wagnis-Feld ist stärker (S.rwdCur gilt von der Wahl bis zum Ende der Schlacht) */
EVB.push((u, b, side) => {
  if (side !== 1 || !S || S.mp || !S.rwdCur || !S.rwdCur.wag) return;
  evBuf(b, { hpP: WAGQ.hp, atk: WAGQ.atk });
});
ROUTETAGS.push(i => {
  const b = bxOn() && S.rwd && S.rwd[i];
  return b && b.wag ? `<span class="rwd wag">⚠ <b>Wagnis:</b> doppelte Beute – der Gegner hat +${WAGQ.hp} % LP und +${WAGQ.atk} Angriff</span>` : '';
});
function wagRules(ul) {
  return ul([
    `<b>Wagnis-Felder:</b> Ab Schlacht ${WAGQ.ab} ist manchmal eines der Felder ein Wagnis – es bringt zwei verschiedene Beuten, dafür kämpft der Gegner dort mit +${WAGQ.hp} % LP und +${WAGQ.atk} Angriff.`
  ]);
}
