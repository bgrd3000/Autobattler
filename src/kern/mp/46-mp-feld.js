/* Autobattler · Mehrspieler: Feldzug-Teile auch online (Florens, 3.12.: „Ich hätte gerne, dass so viele Features wie
   möglich auch im Mehrspieler funktionieren“; Multiple-Choice: alle Gruppen, gegen Menschen nur eigene Wirkungen,
   Ereignisse nach dem Draft, bei Mensch gegen Mensch gilt die Landschaft des Heim-Spielers). Doc:
   claude/mehrspieler-features.md. Lädt nach 46-mp.js.

   Welche Teile online laufen, steht in MPON (35-mpcore.js). Dieses Modul verbindet sie mit dem Ablauf im Browser:
   1. Generäle der Gegner bleiben über die Runden (S.mpGen) – für Rede, Rückblick, Blutfehde. Ein Mensch ist sein
      eigener General (sein Name).
   2. Nach dem Draft (einmal je Runde): Ereignis, späte Folge, Rede des Generals – so wartet niemand am Tisch, und das
      KI-Heer des Gegners ist dann bekannt (v.pair.foeAI).
   3. „Bereit“: Kampfwirkungen jedes Regiments als u.xb (mpXb, 35-mpcore.js); gegen ein KI-Heer zusätzlich die
      Wirkungen auf seine Regimenter (fev) und ein Wetterwunsch (wx).
   4. Gegen Menschen: Wahlen, die den Gegner treffen, wirken stattdessen auf das eigene Heer (MPSUB). */

/* ── 1. Generäle merken ── */
function mpGenLoad() {
  const G = (S.mpGen = S.mpGen || {});
  (S.ai || []).forEach(a => {
    if (a.human) a.gn = a.n;
    else if (G[a.seat]) Object.assign(a, G[a.seat]);
  });
}
function mpGenSave() {
  if (!S || !S.mp) return;
  const G = (S.mpGen = S.mpGen || {});
  (S.ai || []).forEach(a => {
    if (a.human) return;
    if (a.gn) G[a.seat] = { gn: a.gn, ...(a.gef ? { gef: a.gef } : {}), ...(a.held ? { held: a.held } : {}) };
    else delete G[a.seat];
  });
}
hookOn('battle', () => {
  if (S && S.mp) mpGenSave();
});

/* ── 2. Nach dem Draft ── */
/* Das KI-Heer des Gegners kommt erst nach dem Draft mit der Ansicht; Ereignisse treffen es über S.opp.units (evFoe) */
function mpFoeSync(v) {
  const p = v && v.pair,
    F = S.mpFoe;
  if (!p || !F || F.seat !== p.foe || F.human) return;
  if (p.foeAI && !(F.army && F.army.length)) {
    Object.assign(F, JSON.parse(JSON.stringify(p.foeAI)), { n: F.n });
    S.enemy = F.army;
  }
  if (F.army && F.army.length && !(F.units && F.units.length)) F.units = F.army;
}
/* einmal je Runde, sobald gebaut wird (Reihenfolge wie die Runden-Haken im Einzelspiel) */
function mpLate() {
  if (!S || !S.mp || !S.fac || S.phase !== 'build' || S.step === 'draft' || S.step === 'fac' || S.mpLateR === S.round) return;
  S.mpLateR = S.round;
  /* wer aussetzt, hat keinen Gegner */
  if (S.mp.rest) return;
  evRound();
  foeRound();
  folRound();
  echRound();
  mpGenSave();
}
{
  mpSync = huelle('mpSync', mpSync, function (weiter, v) {
    const r = weiter.apply(this, arguments);
    if (S && S.mp && v)
      try {
        mpFoeSync(v);
        mpLate();
      } catch (e) {
        /* Schmuck darf den Abgleich nie aufhalten */
        S.mpErr = String(e && e.message);
      }
    return r;
  });
}

/* ── 3. Mitschicken ── */
/* eigenes Heer: Kopie für den Server, jedes Regiment mit seinen Kampfwirkungen (u.xb); u.ev steckt darin */
function mpSideOut() {
  const A = mySide(),
    xb = A.us.map(u => (u && u.pos ? mpXb(u, A.b) : null)),
    C = JSON.parse(JSON.stringify(A));
  C.us.forEach((u, i) => {
    delete u.ev;
    if (xb[i]) u.xb = xb[i];
  });
  return C;
}
/* gegen ein KI-Heer: Wirkungen auf seine Regimenter ({ uid: ev }) und Wetterwunsch */
function mpFoeOut() {
  const F = S.opp,
    o = {};
  if (!F || F.human || S.mp.rest) return o;
  const fev = {};
  (F.army || []).forEach(u => {
    if (u.ev && Object.keys(u.ev).length) fev[u.uid] = u.ev;
  });
  if (Object.keys(fev).length) o.fev = fev;
  if (S.wx && S.wx !== S.mpWx) o.wx = S.wx;
  return o;
}

/* ── 4. Gegen Menschen: eigene statt gegnerischer Wirkungen ──
   Jeder Eintrag gibt [Wirkung, …Werte] zurück, wenn er ersetzt (sonst null). Beschreibung (ewD) und Wirkung (ew) werden
   gleich ersetzt, damit das Fenster stimmt. Kartenwahl-Wünsche wählt im Mehrspieler noch der Server (Paket 2) – bis
   dahin ersetzt. */
const mpVsH = () => !!(S && S.mp && S.opp && S.opp.human),
  mpOwn = n => ewTop(evRegs(), Math.max(1, n || 2)),
  /* Liste ohne eigenes Regiment = Gegner (gegen Menschen ist sie leer, weil sein Heer geheim ist) */
  mpFoeL = L => !Array.isArray(L) || !L.length || !L.some(u => evRegs().includes(u));
const MPSUB = {
  out: n => (mpVsH() ? ['big', mpOwn(n), 'atk', EWQ.big] : null),
  wnd: (L, p) => (mpVsH() && mpFoeL(L) ? ['big', mpOwn(L && L.length), 'hpP', p || EWQ.wnd] : null),
  big: (L, st, v) => (mpVsH() && mpFoeL(L) ? ['big', mpOwn(L && L.length), st, Math.abs(v)] : null),
  terr: (k, side) => (mpVsH() && side === 'foe' ? ['terr', 'fort', 'me'] : null),
  wx: () => (mpVsH() ? ['calm', mpOwn(2)] : null),
  route: () => (S && S.mp ? ['calm', mpOwn(2)] : null)
};
{
  const W0 = { ...ew },
    D0 = { ...ewD };
  for (const id in MPSUB) {
    if (!W0[id]) continue;
    ew[id] = (...a) => {
      const x = MPSUB[id](...a);
      return x ? W0[x[0]](...x.slice(1)) : W0[id](...a);
    };
    ewD[id] = (...a) => {
      const x = MPSUB[id](...a);
      return x ? D0[x[0]](...x.slice(1)) : D0[id](...a);
    };
  }
}
