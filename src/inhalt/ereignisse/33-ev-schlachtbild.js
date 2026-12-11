/* Autobattler · Gedächtnis des Lagers für die Ereignisse (Florens, 11.12., 16:42: „mehr unterschiedliche ereignisse.
   basierend auf dem, was in der schlacht passiert ist, vorhandenen steinen, vorherigen picks“). Doc: claude/ereignisse-schlacht.md
   Zwei Aufzeichnungen, beide nur Daten (keine Karten – die stehen in 33-ev-schlacht.js und 33-ev-picks.js):
   - S.evB  Bild der letzten Schlacht (nach dem Haken 'battle', aus dem Bericht r.rep und den Bildern r.frames; führt
            der Bericht Vernichtungen je Einheitentyp (kt), werden sie mitgenommen):
            Ausgang, Gegnervolk, Verluste, je eigenes Regiment Vernichtungen/Schaden/Fluchten, gefallene Helden beider
            Seiten (Ereignis 'chfall'), erschlagene Ungeheuer und seltene Einheiten des Gegners, Elemente des Gegners.
   - S.evPk Draft-Picks des ganzen Feldzugs: [{ r: Runde, k: Stein, q: Güte, n: Anzahl }] (take aus 30-state.js umhüllt).
   Beides liest jede Karte über evCtx(): X.bat (oder null vor der ersten Schlacht) und X.pk (siehe unten).
   Neue Auswertung = ein Feld in batView/pkView; neue Karte = Eintrag in EVT mit need: X => X.bat && …
   Andere Module dürfen S.evB lesen (z. B. Statistiken je Charakter) – es wird nur hier geschrieben. */

const EVBQ = { top: 2, bloody: 0.45, close: 30, idle: 0, keepPk: 200 };

/* ── Bild der Schlacht aufnehmen ── */
function batRecord(r) {
  const rep = (r.rep || []).filter(o => !o.sg),
    own = rep.filter(o => o.side === 0),
    foe = rep.filter(o => o.side === 1),
    fall = [];
  for (const f of r.frames || []) for (const e of f.ev || []) if (e.k === 'chfall' && e.c) fall.push({ c: e.c, side: e.side, by: e.by || '', bid: e.id });
  const n0 = own.reduce((a, o) => a + (o.n0 || 0), 0),
    n1 = own.reduce((a, o) => a + (o.n || 0), 0);
  return {
    r: S.round,
    out: r.out === 'win' ? 'win' : 'loss',
    fac: S.opp ? S.opp.fac : '',
    to: !!r.timeout,
    mor: r.mor ? Math.round(r.mor[0]) : 100,
    share: n0 ? +((n0 - n1) / n0).toFixed(2) : 0,
    /* eigene Regimenter (nur solche aus dem Heer, mit Nummer) */
    reg: own
      .filter(o => o.id != null)
      .map(o => ({ id: o.id, t: o.t, ch: o.ch, kl: o.kl, dd: o.dd, dt: o.dt, fl: o.fl, alive: o.alive, rng: isRanged(o.t) ? 1 : 0, bid: o.bid, kt: o.kt || null })),
    /* vom Gegner vernichtet: Einheitentyp (für Ungeheuer, seltene, Helden) */
    foeDead: foe.filter(o => !o.alive).map(o => ({ t: o.t, ch: o.ch })),
    foeEl: [...new Set(foe.map(o => o.el).filter(Boolean))],
    /* gefallene Helden: side 0 = unsere, 1 = feindliche; by = Einheitentyp, der den Schlag führte */
    fall: fall.filter((o, i) => fall.findIndex(p => p.c === o.c && p.side === o.side) === i)
  };
}
hookOn('battle', r => {
  if (!S || mpOff('events') || !S.fac || !r) return;
  S.evB = batRecord(r);
});

/* ── Picks aufnehmen ── */
{
  take = huelle('take', take, function (weiter, it) {
    if (S && it && it.type === 'st' && RES[it.k]) {
      S.evPk = S.evPk || [];
      S.evPk.push({ r: S.round, k: it.k, q: it.q || 1, n: it.n || 1 });
      if (S.evPk.length > EVBQ.keepPk) S.evPk.splice(0, S.evPk.length - EVBQ.keepPk);
    }
    return weiter(it);
  });
}
hookOn('newRun', () => {
  S.evB = null;
  S.evPk = [];
});

/* ── Sicht für die Karten (in evCtx: X.bat, X.pk) ── */
/* Regimenter aus dem Bild, die es im Heer noch gibt (Söldner sind weg) */
const batU = o => (o ? evU(o.id) : null);
function batView(B) {
  if (!B || B.r !== S.round - 1) return null;
  const mine = B.reg.filter(o => batU(o)),
    by = f => mine.filter(f).map(batU),
    top = mine.filter(o => o.kl >= EVBQ.top).sort((a, b) => b.kl - a.kl || b.dd - a.dd)[0] || null,
    dd = mine.reduce((a, o) => a + o.dd, 0),
    myCh = new Set(allCh().map(ch => ch.c));
  return {
    B,
    out: B.out,
    fac: B.fac,
    share: B.share,
    dead: by(o => !o.alive),
    fled: by(o => o.fl > 0),
    idle: by(o => o.alive && !o.dd && !o.dt),
    top: top ? batU(top) : null,
    topKl: top ? top.kl : 0,
    /* Held, dessen Regiment am meisten vernichtet hat */
    champ: mine.filter(o => o.ch && o.kl >= 1 && myCh.has(o.ch)).sort((a, b) => b.kl - a.kl || b.dd - a.dd)[0] || null,
    rngShare: dd ? mine.filter(o => o.rng).reduce((a, o) => a + o.dd, 0) / dd : 0,
    myFall: B.fall.filter(o => o.side === 0 && myCh.has(o.c)),
    foeFall: B.fall.filter(o => o.side === 1 && CHR[o.c]),
    /* erschlagene Ungeheuer und seltene Einheiten; by = Regiment, das sie vernichtet hat (wenn der Bericht Vernichtungen
       je Einheitentyp führt – r.rep[].kt aus dem Heeresbuch, feature/charakter-statistik) */
    foeBig: B.foeDead
      .filter(o => U[o.t] && (U[o.t].rare || roleKey(o.t) === 'monster'))
      .map(o => ({ t: o.t, by: (mine.find(m => m.kt && m.kt[o.t]) || {}).id ?? null })),
    foeN: B.foeDead.length,
    foeEl: B.foeEl.filter(k => RES[k]),
    flawless: B.out === 'win' && !B.reg.some(o => !o.alive || o.fl > 0),
    bloody: B.share >= EVBQ.bloody,
    close: B.out === 'win' && B.mor <= EVBQ.close,
    to: B.to
  };
}
function pkView(L) {
  L = L || [];
  const cnt = {},
    by = {};
  L.forEach(p => {
    cnt[p.k] = (cnt[p.k] || 0) + p.n;
    (by[p.r] = by[p.r] || []).push(p);
  });
  const total = L.reduce((a, p) => a + p.n, 0),
    top = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0] || '',
    last = by[S.round - 1] || [],
    stash = k => S.stash.filter(s => s.type === 'st' && s.k === k).length;
  return {
    L,
    total,
    n: k => cnt[k] || 0,
    kinds: Object.keys(cnt).length,
    top,
    topShare: total ? (cnt[top] || 0) / total : 0,
    last,
    /* bester Stein der letzten Runde */
    lastBest: last.slice().sort((a, b) => b.q - a.q)[0] || null,
    /* Sorte, die in jeder der letzten n Runden genommen wurde */
    every: n => Object.keys(cnt).find(k => [...Array(n)].every((_, i) => (by[S.round - 1 - i] || []).some(p => p.k === k))) || '',
    /* Element-Stein, der seit mindestens zwei Runden unberührt im Lager liegt */
    oldEl: ESK.find(k => stash(k) > 0 && cnt[k] && L.filter(p => p.k === k).every(p => p.r <= S.round - 2) && stash(k) >= cnt[k]) || '',
    /* Rohstoff, von dem nichts verbaut wurde, obwohl viel genommen */
    hoard: Object.keys(cnt).find(k => RES[k] && !RES[k].el && cnt[k] >= 4 && stash(k) >= cnt[k]) || '',
    firstR: k => (L.find(p => p.k === k) || { r: 0 }).r
  };
}
EVX.push(X => {
  X.bat = batView(S.evB);
  X.pk = pkView(S.evPk);
});
