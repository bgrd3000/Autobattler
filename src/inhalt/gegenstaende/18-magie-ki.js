/* Autobattler · Magie der KI-Heere (Florens, 12.12.: „Magie fertig bauen“ – die KI soll sie auch nutzen).
   Nach dem Bauen (aiBuild, 32-ai.js – vor der Schmiede, damit die Element-Steine nicht alle dort landen): jeder Magier
   ohne Zauber-Gegenstand bekommt einen, solange Arkan im Lager liegt.
     · Regimenter mit Rolle Magier rufen lieber Wesen: das stärkste Wesen, dessen Steine im Lager liegen (feste Rezepte,
       zwei gleiche, ein Stein); ohne Wesen der Stufe 2 oder höher schreiben sie einen Spruch.
     · Charaktere schreiben Sprüche: ein Meisterspruch, wenn seine Steine da sind, sonst die besten Steine ohne Gegensatz.
   Früh (vor Runde AIFG.wait) wartet die KI wie in der Schmiede, bis der Arkan voll belegt werden kann.
   Die KI merkt sich Funde in ai.mgFund (nicht in der Liste des Spielers). Werte im Draft: itemVal (30-state.js) sieht
   Arkan + Element-Stein als Paar. */

/* Steine zu einem Schlüssel aus dem Lager nehmen (je Element den besten), sonst null */
function mgNimm(E, key) {
  const frei = [...E].sort((a, b) => stQ(b) - stQ(a)),
    L = [];
  for (const e of key) {
    const i = frei.findIndex(st => RES[st.k].el === e);
    if (i < 0) return null;
    L.push(frei.splice(i, 1)[0]);
  }
  return L;
}
/* bestes Wesen, das sich mit höchstens k Steinen rufen lässt: { key, steine, tier } oder null */
function mgKiWesen(E, k) {
  const keys = [...Object.keys(WESENREZ), ...ELS.map(e => e + e), ...ELS];
  let best = null;
  for (const key of keys) {
    if (key.length > k) continue;
    const t = mgWesen(essKey(key));
    if (!t) continue;
    const L = mgNimm(E, key);
    if (!L) continue;
    const w = U[t].tier * 10 + L.reduce((s, st) => s + stQ(st), 0) / L.length;
    if (!best || w > best.w) best = { key, steine: L, tier: U[t].tier, w };
  }
  return best;
}
/* Spruch: Meisterspruch, wenn möglich; sonst die besten Steine, ohne Gegensätze */
function mgKiSpruch(E, k) {
  for (const key of Object.keys(MEISTER).sort((a, b) => b.length - a.length)) {
    if (key.length > k) continue;
    const L = mgNimm(E, key);
    if (L) return L;
  }
  const wert = st => Math.min(5, stQ(st)) * (ESK.includes(st.k) ? 1 : 2),
    L = [];
  for (const st of [...E].sort((a, b) => wert(b) - wert(a))) {
    if (L.length >= k) break;
    if (!mgGegen(mgKey(mgEls([...L, st])))) L.push(st);
  }
  return L.length ? L : null;
}
function aiMagie(ai, us, r) {
  const ziele = [
    ...us.filter(u => !isK(u) && magSlot(u)),
    ...[...(ai.chr || []), ...us.filter(u => u.ch).map(u => u.ch)].filter(c => magSlot(c))
  ].filter(x => !eqOf(x).m);
  ai.mgFund = ai.mgFund || {};
  for (const x of ziele) {
    const w = ai.stash.filter(isArkan).sort((a, b) => stQ(b) - stQ(a))[0],
      E = ai.stash.filter(isElSt);
    if (!w || !E.length) return;
    const k = mgPlaetze(w);
    if (r !== undefined && r < AIFG.wait && E.length < k) return;
    const wes = !x.c ? mgKiWesen(E, k) : null,
      mode = wes && wes.tier >= 2 ? 'r' : 's',
      steine = mode === 'r' ? wes.steine : mgKiSpruch(E, k);
    if (!steine) continue;
    const loot = [],
      o = mgMake(mode, [w, ...steine], loot, ai.mgFund);
    const use = [w, ...steine];
    ai.stash = ai.stash.filter(st => !use.includes(st));
    if (o && o.ok && loot[0]) eqOf(x).m = { r: loot[0].r, q: loot[0].q || 2 };
  }
}
