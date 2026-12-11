/* Autobattler · Wehrgang: Schützen auf einem Einzelmodell (Florens, 11.12.: „Werte der wandelnden Festung … anpassen“ –
   die Figur ist seit den Pixel-Sprites ein Dampfwagen mit Zinnenplattform und drei Armbrustschützen).
   Fähigkeit wehr = Zahl der Schützen auf der Plattform. Sie schießen alle WEHR.t s gemeinsam auf den nächsten sichtbaren
   Feind bis WEHR.rng weit – unabhängig vom Zug des Trägers, also auch im Marsch und mitten im Nahkampf.
   Schaden je Salve: wehr × WEHR.a + Stern-Stufe − Rüstung des Ziels (mindestens 1). Keine Munitionsgrenze.
   Aufruf aus actAbilities (21-handeln.js); Text der Einheitenkarte über wehrTxt (42-panels-teile.js, abilList). */
const WEHR = { t: 2, rng: 22, a: 1 };
function actWehr(A) {
  const { u, us, ev, B, t, foes, gap, E } = A;
  if (!B.wehr || t < (u.whT || 0)) return;
  const tt = foes.filter(o => gap(o) <= WEHR.rng).sort((p, q) => gap(p) - gap(q))[0];
  if (!tt) return;
  u.whT = t + WEHR.t;
  const v = Math.max(1, B.wehr * WEHR.a + (u.st || 0) - Math.max(0, tt.arm || 0));
  hurt(tt, v, us, u);
  const e = E('shot', tt, { v });
  e.kill = tt.hp <= 0;
  ev.push(e);
}
const wehrTxt = B =>
  `Wehrgang: ${B.wehr} Armbrustschützen schießen alle ${WEHR.t} s auf den nächsten Feind bis ${WEHR.rng} weit (${B.wehr * WEHR.a} Schaden + Stern − Rüstung), auch im Marsch und im Nahkampf`;
