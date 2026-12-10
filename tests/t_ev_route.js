/* Ereignis-Wirkung „Weg nach …" (ew.route, 33-ev-wirkung.js): die nächste Kartenwahl folgt dem Wunsch und vergisst
   ihn danach (Fehlerrunde 10.12.: stand in der To-do-Liste als „nie ausgewertet" – ist angeschlossen) */
const click = (a, v) => CLICK({ target: { closest: () => ({ dataset: { a, v } }) } });
const chk = (c, m) => {
  if (!c) {
    console.log('FAIL', m);
    process.exitCode = 1;
  } else console.log('ok', m);
};
let ziel = '';
for (const [W, gut] of [
  [{ four: 1 }, () => S.ropts.length === 4],
  [{ stay: 1 }, b0 => S.ropts.every(i => bioOf(i) === b0)],
  [{ bio: '?' }, () => S.ropts.some(i => bioOf(i) === ziel)],
  [{ site: 1 }, () => S.ropts.some(i => MAPS[i] && MAPS[i].site)]
]) {
  click('restart');
  click('fac', 'zw');
  click('autoD');
  click('go', 'deploy');
  click('autoP');
  click('fight');
  /* mitten im Feldzug: dann stehen mehrere Landschaften zur Wahl. Landschaft, die erreichbar ist, aber nicht die jetzige */
  S.round = 6;
  ziel = mapPool(S.round + 1, mapNb()).map(i => bioOf(i)).find(b => b && b !== bioOf(S.map.i)) || '';
  S.evRoute = W.bio ? { bio: ziel } : { ...W };
  S.evRoute0 = { ...S.evRoute };
  click('skip');
  S.res.out = 'win';
  const b0 = bioOf(S.map.i);
  click('next');
  chk(S.phase === "route" && gut(b0), `Kartenwahl folgt ${JSON.stringify(S.evRoute0)} ziel ${ziel}: ${S.ropts.map(i => bioOf(i)).join(', ')}`);
  chk(!S.evRoute, 'Wunsch danach verbraucht');
}
