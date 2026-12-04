/* ── Überflug (Florens, 2.12.2026: „Flieger werden von anderen Einheiten blockiert") ─────────────
   Ein Flieger in der Luft (nicht im Nahkampf gebunden) zieht über Regimenter am Boden hinweg:
   - eigene Bodentruppen blockieren ihn nicht und werden nicht von ihm weggeschoben (friendOv, separate),
   - feindliche Bodentruppen binden ihn nicht, außer es ist seine Beute: Schützen, Geschütze, sein Befehlsziel –
     oder es gibt keine solchen Feinde mehr, dann greift er an, worauf er trifft (inC, Nahkampf in actMelee),
   - ein Regiment am Boden wird von einem Flieger, der nur darüber hinwegzieht, nicht gebunden.
   Gelandet (gebunden) ist ein Flieger ein ganz normales Regiment. Flieger untereinander stoßen weiter zusammen.
   FLUG.on = false: Verhalten bis 0.19 (für Messungen). */
const FLUG = { on: true };
const isFlier = o => o.cls === 'fly';
/* in der Luft: Flieger, nicht gebunden */
const inAir = o => FLUG.on && isFlier(o) && !o.pin && o.hp > 0;
/* Beute eines Fliegers: Schützen, Geschütze, sein Befehlsziel; ohne solche Feinde jeder */
function flyPrey(u, o) {
  if (u.task && u.task.tid === o.id) return true;
  if (isRanged(o.t) || roleOf(o) === 'siege') return true;
  return !(CTX.us || []).some(e => e.hp > 0 && e.side !== u.side && !isFlier(e) && !UB(e).king && (isRanged(e.t) || roleOf(e) === 'siege'));
}
/* zwei Regimenter berühren sich nicht, weil eines darüber hinwegfliegt */
function flyPast(a, b) {
  if (!FLUG.on || isFlier(a) === isFlier(b)) return false;
  return inAir(a) || inAir(b);
}
/* Kann u den Feind o im Nahkampf stellen bzw. von ihm gestellt werden? */
function flyEngage(u, o) {
  if (!FLUG.on || isFlier(u) === isFlier(o)) return true;
  if (inAir(u)) return flyPrey(u, o); /* der Flieger stürzt sich nur auf seine Beute */
  if (inAir(o)) return false; /* über mich hinweg: kein Kampf, bis er landet */
  return true;
}
