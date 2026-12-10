/* Autobattler · Glückwunsch-Fenster für ein geschmiedetes Rezept-Artefakt (17-secret.js)
   Das Rezeptbuch und die Gerücht-Ereignisse sind am 10.12. entfernt (Florens: „Alles weg, Gerücht-Ereignisse auch“,
   claude/aufraeumen-code-stile.md) – Artefakt-Rezepte findet man nur durch Ausprobieren. */
function secModal() {
  const id = S.rareNew.sec,
    R = RELI[id],
    s0 = SECRET[S.rareNew.si];
  return `<div class="smin rwin"><div class="rsp" aria-hidden="true"><i>✦</i><i>✧</i><i>✦</i><i>✧</i><i>✦</i></div><p class="rkick">✦ Glückwunsch ✦</p><h2>Artefakt!</h2><div class="rtok">${itemSVG({ type: 'rel', r: id, q: 6 })}</div><h3>${esc(R.n)}</h3><p class="note">${s0 ? esc(secretIng(s0)) : ''}</p><p>${esc(relDescQ(id, 6))}</p><button class="btn pri rok" data-a="rareOk">Ins Lager!</button></div>`;
}
if (typeof document !== 'undefined' && typeof SERVER === 'undefined') {
  hookOn('alc', o => {
    const x = o.o && o.o.secret;
    /* Glückwunsch-Fenster wie bei seltenen Einheiten (42-panels.js rareModal); es zeigt sich nur mit einem Regiment
       in uid, darum das erste des Heeres */
    const u0 = x && x.hit && S.units.find(u => !isK(u));
    if (u0) S.rareNew = { uid: u0.uid, sec: o.o.R.r, si: x.i };
  });
  const rare0 = rareModal;
  rareModal = () => (S.rareNew && S.rareNew.sec && RELI[S.rareNew.sec] ? secModal() : rare0());
}
