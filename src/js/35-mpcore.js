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
  /* fev: Wirkungen aus den Ereignissen des Menschen auf Regimenter dieses KI-Heeres ({ uid: ev }, mpFevClean) */
  vsAI(A, ai, map, wx, fev) {
    return battle(mpSideClean(A), aiSide(mpFevOn(ai, fev)), map, wx);
  },
  /* Mensch gegen Mensch: [Sicht A, Sicht B] */
  pvp(A, B, map, wx) {
    const r = battle(mpSideClean(A), mpSideClean(B), map, wx);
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
  /* Wetterwunsch eines Menschen (Ereignis „Wetter festlegen“) – nur gegen KI-Heere */
  wxOk: k => !!(k && WX[k]),
  fevClean: f => mpFevClean(f),
  sideClean: A => mpSideClean(A),
  isKing: u => isK(u),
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

/* ── Feldzug-Teile im Mehrspieler (Florens, 3.12.: „so viele Features wie möglich auch im Mehrspieler“;
   claude/mehrspieler-features.md) ──
   MPON: welche Teile im Mehrspieler laufen. Ein Modul fragt mpOff(k) statt S.mp – so steht an einer Stelle, was online
   geht. Teile ohne Eintrag bleiben im Mehrspieler aus (Kartenwahl, KI-Heere: Erzfeind, Konter, Rekruten …). */
const MPON = {
  events: 1 /* Ereignisse, Ketten, späte Folgen – im Mehrspieler nach dem Draft (46-mp-feld.js) */,
  glory: 1 /* Ruhm und Narben (der Erzfeind braucht den Server: aus) */,
  heroWin: 1 /* Held nach einem Sieg */,
  quests: 1,
  chron: 1,
  taten: 1,
  rufe: 1,
  marsch: 1,
  gefm: 1 /* Gefährten mit Meinung */,
  fehde: 1,
  ruf: 1,
  vruf: 1 /* Ruf bei den Völkern: Meldungen, Bündnis-Söldner; Bonus für fremde Heere nur im Einzelspiel */,
  rede: 1 /* Rede des feindlichen Generals (gegen Menschen ohne Heer) */,
  echo: 1,
  sets: 1 /* Artefakt-Sätze */
};
const mpOff = k => !!(typeof S !== 'undefined' && S && S.mp) && !MPON[k];

/* ── Kampfwirkungen mitschicken ──
   Im Mehrspieler rechnet der Server die Schlacht; dort ist S nur { round, uid, map }. Was die EVB-Haken aus S lesen
   (Ruhm, Sätze, Taten, Fehde, Marsch …), würde dort fehlen. Der Browser rechnet deshalb beim „Bereit“ für jedes
   Regiment aus, was alle EVB-Haken und u.ev an seinem Kampfbild ändern (mpXb), und schickt das als u.xb mit. Auf dem
   Server legt nur der Eintrag unten u.xb an; die übrigen EVB-Haken überspringen ein solches Regiment (33-events.js).
   Grenzen (MPXB) halten veränderte Browser im Rahmen. */
const MPXB = { atk: [-6, 10], arm: [-6, 8], ini: [-6, 6], ld: [-4, 4], maxR: [0.5, 2], hpF: [0.15, 1] };
const mpClamp = (v, [a, b]) => Math.max(a, Math.min(b, +v || 0));
function mpXb(u, bn) {
  const full = bu(u, 0, bn),
    keep = EVB.splice(0, EVB.length),
    ev = u.ev;
  delete u.ev;
  let base;
  try {
    base = bu(u, 0, bn);
  } finally {
    EVB.push(...keep);
    if (ev) u.ev = ev;
  }
  const d = {};
  for (const k of ['atk', 'arm', 'ini']) if (full[k] !== base[k]) d[k] = full[k] - base[k];
  if (base.ld > 0 && full.ld !== base.ld) full.ld === 0 ? (d.ld0 = 1) : (d.ld = full.ld - base.ld);
  if (full.max !== base.max && base.max > 0) d.maxR = +(full.max / base.max).toFixed(4);
  if (full.max > 0 && full.hp !== full.max) d.hpF = +(full.hp / full.max).toFixed(4);
  if (full.fear && !base.fear) d.fear = 1;
  return Object.keys(d).length ? d : null;
}
/* Server: u.xb prüfen (nur bekannte Felder, in Grenzen); u.ev der Menschen gilt nicht mehr (steckt in u.xb) */
function mpXbClean(x) {
  if (!x || typeof x !== 'object') return null;
  const d = {};
  for (const k in MPXB) if (x[k] != null) d[k] = mpClamp(x[k], MPXB[k]);
  if (x.ld0) d.ld0 = 1;
  if (x.fear) d.fear = 1;
  return d;
}
function mpSideClean(A) {
  if (!A || !Array.isArray(A.us)) return A;
  A.us = A.us.map(u => {
    if (!u || !u.xb) return u;
    const v = { ...u, xb: mpXbClean(u.xb) };
    delete v.ev;
    return v;
  });
  return A;
}
/* Im Kampfbild: u.xb anlegen (f.xb = 1: läuft auch für Regimenter mit u.xb, die übrigen EVB-Haken nicht) */
{
  const f = (u, b) => {
    const x = u.xb;
    if (!x) return;
    if (x.atk) b.atk = Math.max(1, b.atk + x.atk);
    if (x.arm) b.arm = Math.max(0, b.arm + x.arm);
    if (x.ini && b.ini) b.ini = Math.max(1, b.ini + x.ini);
    if (x.ld && b.ld) b.ld = Math.max(1, b.ld + x.ld);
    if (x.ld0) b.ld = 0;
    if (x.maxR) b.hp = b.max = Math.max(1, Math.round(b.max * x.maxR));
    if (x.hpF) b.hp = Math.max(1, Math.round(b.max * x.hpF));
    if (x.fear) b.fear = true;
  };
  f.xb = 1;
  EVB.push(f);
}
/* Wirkungen eines Menschen auf das KI-Heer, gegen das er kämpft (Ereignisse: Feind fehlt, angeschlagen, ±Werte).
   Höchstens MPFEV.n Regimenter, Werte in Grenzen; „fehlt“ höchstens MPFEV.out, eins bleibt immer. */
const MPFEV = { n: 6, out: 2, atk: [-6, 6], arm: [-6, 6], ini: [-6, 6], ld: [-4, 4], hpP: [-50, 50], wnd: [0, 80] };
function mpFevClean(f) {
  if (!f || typeof f !== 'object') return null;
  const o = {};
  let n = 0,
    out = 0;
  for (const id in f) {
    if (n >= MPFEV.n) break;
    const e = f[id];
    if (!e || typeof e !== 'object') continue;
    const v = {};
    for (const k of ['atk', 'arm', 'ini', 'ld', 'hpP', 'wnd']) if (e[k]) v[k] = mpClamp(e[k], MPFEV[k]);
    if (e.calm) v.calm = 1;
    if (e.fear) v.fear = 1;
    if (e.out && out < MPFEV.out) (v.out = 1), out++;
    if (Object.keys(v).length) (o[id] = v), n++;
  }
  return n ? o : null;
}
function mpFevOn(ai, fev) {
  if (!fev || !ai) return ai;
  const army = (ai.army || []).map(u => (fev[u.uid] && !isK(u) ? { ...u, ev: fev[u.uid] } : u)),
    keep = army.filter(u => !(u.ev && u.ev.out));
  return { ...ai, army: keep.some(u => !isK(u)) ? keep : army };
}
