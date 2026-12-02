/* Autobattler · Mehrspieler-Kern: Spiellogik, die der Server mit derselben Engine ausführt.
   Alles hier braucht kein DOM. Der Server setzt vor jedem Aufruf S auf einen kleinen Zustand
   { round, uid, map } und liest uid danach zurück, damit Einheiten-Nummern eindeutig bleiben. */
const MPX = {
  /* KI-Heer mit Startheer seines Volks */
  ai(n, fac) {
    const a = {
      n,
      fac,
      chr: [],
      stash: [],
      units: [],
      col: {},
      rels: [],
      rp: [],
      plan: '',
      king: { uid: S.uid++, t: 'KNG', s: 1, b: zero(), f: 0, pos: null, el: '', kr: 1, ins: [] }
    };
    [RECF[fac].el, RECF[fac].hn].filter(Boolean).forEach(t => a.units.push(mk(t, '')));
    return a;
  },
  /* je Platz ein Pack mit DRS Steinen; jedes Pack bekommt eine Nummer, damit Picks eindeutig sind */
  packs(n) {
    return Array.from({ length: n }, () => ({ id: S.uid++, it: mkPack(DRS) }));
  },
  aiPick(ai, pk) {
    aiPick(ai, pk);
  },
  /* KI baut ihr Heer für die Schlacht auf Karte S.map auf (Seite 1, oben) */
  aiBuild(ai) {
    aiBuild(ai, rEq(S.round));
  },
  vsAI(A, ai, map, wx) {
    return battle(A, aiSide(ai), map, wx);
  },
  /* Mensch gegen Mensch: [Sicht A, Sicht B] */
  pvp(A, B, map, wx) {
    const r = battle(A, B, map, wx);
    return [r, flipRes(r)];
  },
  /* KI gegen KI, ohne Bilder: nur das Ergebnis aus Sicht von a */
  duel(a, b, map, wx) {
    const cp = (x, side) => {
      const L = (x.army || []).map(u => ({ ...u, pos: null }));
      place(L, side, map);
      return L;
    };
    /* ohne Heer verliert, wer keins hat (Unentschieden gibt es nicht) */
    if (!(a.army || []).length) return 'loss';
    if (!(b.army || []).length) return 'win';
    return simulate(cp(a, 0), cp(b, 1), true, null, null, { map, w: wx }).out;
  },
  /* Objektverweise entfernen, damit das Ergebnis als JSON gespeichert werden kann */
  slim(r) {
    delete r.cas;
    return r;
  },
  /* nur für Tests: ein KI-Heer als „menschliche“ Seite in eigenen Koordinaten */
  testSide(ai) {
    aiBuild(ai, rEq(S.round));
    const d = aiSide(ai);
    d.abs = 0;
    d.us = d.us.map(u => (u.pos ? { ...u, pos: flipP(u.pos) } : u));
    return d;
  },
  rollWx,
  NBAT: 8,
  DRP,
  DRS,
  isDraftR,
  names: () => AIN.slice(),
  facs: () => FK.slice(),
  maps: () => MAPS.map(m => m.n),
  /* Karten für Schlacht r von nb (große Felder im letzten Drittel; endlos, nb = 0: wie 12 Schlachten) und Maße einer Karte */
  mapPool: (r, nb) => mapPool(r, nb || 12),
  dims: i => mapWH(!!(MAPS[i] && MAPS[i].big))
};
