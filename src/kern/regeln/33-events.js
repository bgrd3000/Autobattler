/* Autobattler · Ereignisse zwischen den Schlachten (Florens, 1.12.; für 0.20)
   Zu Beginn einer Runde (ab Runde 2; im Mehrspieler nach dem Draft, 46-mp-feld.js) zieht der Feldzug mit EVQ.p ein Ereignis: eine Karte mit zwei
   oder drei Wahlmöglichkeiten. Viele Karten haben einen Auslöser (need): das Schlachtfeld, auf dem das Heer lagert
   (Gelände, Landschaft, Wetter, Name), Regimenter und Rollen im Heer, angelegte Gegenstände, Steine im Lager oder die
   letzten Schlachten (Schlachtbild X.bat und Draft-Picks X.pk: 33-ev-schlachtbild.js). Ausgelöste Karten werden bevorzugt gezogen (Gewicht EVQ.wt statt 1) – so erzählt das Lager,
   was das Heer gerade erlebt. Im Fenster steht, woher die Karte kommt (why).
   Wirkungen „für die nächste Schlacht“ stehen am Regiment (u.ev = { atk, arm, ini, ld, hpP }) – auch an den Regimentern
   des nächsten Gegners – und gelten nur dort (bu wird umhüllt, nach der Schlacht gelöscht).

   Neue Karte = ein Eintrag in EVT (Karten in 33-events-cards.js):
     n      Titel
     when   'win' | 'loss' | 'any' (Ausgang der letzten Schlacht)
     need?  (X) → Auslöser erfüllt? X = evCtx(): Lage des Heeres (siehe unten)
     why?   (X) → kurzer Grund fürs Fenster („Alter Friedhof“, „Feuer-Stein im Lager“)
     ok?    (X) → überhaupt möglich (ohne Bevorzugung)
     w?     Gewicht (Vorgabe: EVQ.wt mit need, sonst 1)
     prep?  (E, X) → Werte für diese Karte in E festlegen (E wird gespeichert)
     t      (E) → Text
     o      Wahlmöglichkeiten [{ n, d: (E) → Text, ok?: (E) → wählbar, go: (E) → Meldung }] */

/* base: Gewicht gewöhnlicher Karten ohne Bedingung, cap: Obergrenze, bis zu der die Spiegel-Gewichte (EVWF) eine Karte
   heben dürfen (Florens 5.12.: „Grundgewicht anheben“ – vorher 1 und ohne Deckel; Messung claude/selten-messung.md) */
const EVQ = { p: 0.6, ai: 0.5, wt: 8, keep: 8, base: 3, cap: 8 };
const EVT = {};
/* Gewicht einer Karte anpassen: f(id, T, X, w) → neues Gewicht (oder undefined = unverändert) */
const EVWF = [];
/* Lage des Heeres erweitern: f(X) hängt weitere Felder an X (Schlachtbild, Picks: 33-ev-schlachtbild.js) */
const EVX = [];
/* Protokoll der gewählten Möglichkeit (Florens, 2.12.: „Feedback über die Auswirkungen – ein zweites Dialogfeld mit
   meiner Entscheidung“). Während go() läuft, schreibt jede Wirkung eine Zeile hinein: { k: Bereich, t: Text }.
   Bereiche: feld (Schlachtfeld), feind (Gegner), heer (dein Heer), karte (Kartenwahl), lager (Steine, Gegenstände). */
let EWLOG = null;
const EWK = { feld: 'Schlachtfeld', feind: 'Gegner', heer: 'Dein Heer', karte: 'Kartenwahl', lager: 'Lager' },
  ewLog = (k, t) => {
    if (EWLOG && t) EWLOG.push({ k, t });
    return t;
  };

/* ── Lage des Heeres ── */
function evCtx() {
  const M = (S.map && MAPS[S.map.i]) || S.map || {},
    regs = evRegs(),
    role = {},
    cls = {},
    raw = {},
    el = {},
    gear = [];
  regs.forEach(u => {
    const T = U[u.t];
    /* Rolle steht in ROLE (18-roles.js), nicht an der Einheit */
    role[roleKey(u.t)] = (role[roleKey(u.t)] || 0) + 1;
    cls[T.cls] = (cls[T.cls] || 0) + 1;
  });
  S.stash.forEach(s => {
    if (s.type !== 'st' || !RES[s.k]) return;
    const B = RES[s.k].el ? el : raw;
    B[s.k] = (B[s.k] || 0) + 1;
  });
  const eqOfAny = o => Object.entries(o.eq || {}).filter(([, e]) => e && e.r).map(([sl, e]) => ({ sl, r: e.r, q: e.q || 2, o }));
  regs.forEach(u => gear.push(...eqOfAny(u)));
  const chars = allCh();
  chars.forEach(ch => gear.push(...eqOfAny(ch)));
  const X = {
    M,
    n: (S.map && S.map.n) || M.n || '',
    has: k => !!(M[k] && (!Array.isArray(M[k]) || M[k].length)),
    bio: M.bio || '',
    wx: S.wx || 'klar',
    regs,
    role: r => role[r] || 0,
    cls: c => cls[c] || 0,
    foreign: regs.filter(u => U[u.t].fac && U[u.t].fac !== S.fac),
    rare: regs.filter(u => U[u.t].rare),
    chars,
    gen: chars.find(ch => CHR[ch.c].gen && !CHR[ch.c].free),
    heroes: chars.filter(ch => CHR[ch.c].hero),
    gear,
    relS: S.stash.filter(s => s.type === 'rel'),
    raw: k => raw[k] || 0,
    rawN: Object.values(raw).reduce((a, b) => a + b, 0),
    el: k => el[k] || 0,
    rareSt: Object.keys(el).filter(k => ESR.includes(k)),
    last: S.evLast || { out: 'any' },
    streak: S.evStreak || 0
  };
  for (const f of EVX) f(X);
  return X;
}

/* ── Helfer für die Karten ── */
const evStone = k => S.stash.map((s, i) => [s, i]).filter(([s]) => s.type === 'st' && s.k === k),
  /* n Steine der Sorte k abgeben (jeweils der schlechteste) */
  evPay = (k, n = 1) => {
    for (let i = 0; i < n; i++) {
      const L = evStone(k).sort((a, b) => stQ(a[0]) - stQ(b[0]));
      if (!L.length) return false;
      S.stash.splice(L[0][1], 1);
    }
    ewLog('lager', `− ${n} ${RES[k] ? RES[k].n : k}`);
    return true;
  },
  /* n Rohstoffe abgeben: die häufigste Sorte zuerst, jeweils der schlechteste */
  evPayAny = n => {
    for (let i = 0; i < n; i++) {
      const raw = S.stash.map((s, j) => [s, j]).filter(([s]) => s.type === 'st' && RES[s.k] && !RES[s.k].el);
      if (!raw.length) return false;
      const cnt = {};
      raw.forEach(([s]) => (cnt[s.k] = (cnt[s.k] || 0) + 1));
      raw.sort((a, b) => cnt[b[0].k] - cnt[a[0].k] || stQ(a[0]) - stQ(b[0]));
      S.stash.splice(raw[0][1], 1);
    }
    ewLog('lager', `− ${n} Rohstoff${n > 1 ? 'e' : ''}`);
    return true;
  },
  evRawN = () => S.stash.filter(s => s.type === 'st' && RES[s.k] && !RES[s.k].el).length,
  /* n Steine dazu: Sorte k (sonst gewichtet zufällig), Güte q; Ergebnis = Namen */
  evGain = (n, k, q = 1) => {
    const L = [];
    for (let i = 0; i < n; i++) {
      const st = { type: 'st', k: k || (typeof rollRK === 'function' ? rollRK() : RK[rnd(RK.length)]), q };
      S.stash.push(st);
      L.push(stName(st));
    }
    ewLog('lager', `+ ${L.join(', ')}`);
    return L.join(' und ');
  },
  evRegs = () => S.units.filter(u => !U[u.t].king),
  evVal = u => (U[u.t].val || 1) * (u.s || 1),
  evRole = r => evRegs().filter(u => roleKey(u.t) === r),
  evCls = c => evRegs().filter(u => U[u.t].cls === c),
  evPickU = L => (L.length ? L[rnd(L.length)] : null),
  evU = id => S.units.find(u => u.uid === id),
  evUN = id => (evU(id) ? U[evU(id).t].n : 'Das Regiment'),
  /* Regiment im Satz (kern/basis/02-sprache.js) – Einheiten heißen mal in der Mehrzahl („Axtbrüder“), mal in der
     Einzahl („Burgwache“, „Der Uralte“); Karten-Texte nehmen deshalb:
       evDer(id, fall)      das Regiment mit Artikel: „die Axtbrüder“ / 'g' „der Burgwache“ / 'd' „dem Uralten“
       evPr(p, id, fall)    mit Präposition: evPr('von', id) → „von den Axtbrüdern“, „vom Uralten“
       evV(id, einz, mehrz) Verbform: evV(id, 'liegt', 'liegen')
       evEs(id, fall)       Fürwort: sie/er/es, 'd' ihnen/ihr/ihm, 'a' sie/ihn/es */
  evDer = (id, fall) => (evU(id) ? uFall(evU(id).t, fall || 'n', 1) : sprForm('Das Regiment', fall || 'n', { def: 1, ding: 1 })),
  evPr = (p, id, fall) => (evU(id) ? prU(p, evU(id).t, fall, 1) : prDing(p, 'Das Regiment', { fall })),
  evPl = id => !!(evU(id) && uPl(evU(id).t)),
  evV = (id, ez, mz) => (evPl(id) ? mz : ez),
  evEs = (id, fall) => sprEs(evU(id) ? uGen(evU(id).t) : 'n', fall),
  /* Wirkung für die nächste Schlacht an ein Regiment heften */
  evAdd0 = (u, k, v) => {
    if (!u) return;
    u.ev = u.ev || {};
    u.ev[k] = (u.ev[k] || 0) + v;
  },
  evAdd = (u, k, v) => {
    if (!u) return;
    evAdd0(u, k, v);
    if (EVTN[k]) ewLog(evFoe().includes(u) ? 'feind' : 'heer', `${U[u.t].n}: ${v > 0 ? '+' : ''}${v}${EVTN[k]} in der nächsten Schlacht`);
  },
  evAll = (L, k, v) => {
    const M = [...new Set(L)].filter(Boolean);
    M.forEach(u => evAdd0(u, k, v));
    if (M.length) ewLog(evFoe().includes(M[0]) ? 'feind' : 'heer', `${M.length > 2 ? `${M.length} Regimenter` : M.map(u => U[u.t].n).join(' und ')}: ${v > 0 ? '+' : ''}${v}${EVTN[k]} in der nächsten Schlacht`);
  },
  evFoe = () => (S.opp && S.opp.units ? S.opp.units.filter(u => U[u.t] && !U[u.t].king) : []),
  /* einfachstes Regiment eines Volks (Stufe 1, kein Sonderfall); mit Rolle r: das einfachste dieser Rolle */
  evBasic = (f, r) =>
    Object.keys(U)
      .filter(t => U[t].fac === f && (r ? roleKey(t) === r : (U[t].tier || 1) === 1) && !U[t].rare && !U[t].king && !U[t].cre && !U[t].free && U[t].hp)
      .sort((a, b) => (U[a].val || 0) - (U[b].val || 0))[0] || '',
  /* ein gewöhnlicher Gegenstand für ein Regiment (Waffe, Rüstung, Banner) */
  /* Fund: ein geschmiedeter Gegenstand (17-forge.js), so gut wie die Güte q – nicht mehr die alten Gegenstände mit festen
     Werten aus 12-items.js (Florens, 4.12.: „Einige der Artefakte haben noch alte Werte"). Details in evForge (33-ev-fund.js) */
  evRel = (sl, q = 3) => (typeof evForge === 'function' ? evForge(sl, q) : ''),
  evGiveRel = (r, q = 2) => (S.stash.push({ type: 'rel', r, q }), ewLog('lager', `+ ${RELI[r].n} (Güte ${q})`), RELI[r].n),
  evNewU = t => (S.units.push(mk(t)), ewLog('heer', `Neu in der Reserve: ${U[t].n}`), U[t].n),
  /* neues Regiment als Satzanfang mit passendem Verb: evNeuSatz(t, 'steht') → „Die Axtbrüder stehen“ */
  evNeuSatz = (t, v) => (evNewU(t), uSatz(t, v)),
  evTN = t => (U[t] ? U[t].n : 'Regiment'),
  /* Güte des besten Steins einer Sorte im Lager heben */
  evRaise = k => {
    const L = evStone(k).sort((a, b) => stQ(b[0]) - stQ(a[0]));
    if (!L.length) return '';
    const st = L[0][0];
    st.q = Math.min(RES[k].el ? (typeof ELQMAX !== 'undefined' ? ELQMAX : 3) : 6, stQ(st) + 1);
    ewLog('lager', `Veredelt: ${stName(st)}`);
    return stName(st);
  },
  /* Gegenstand mit Kürzel r im Heer (angelegt) oder im Lager; Güte heben */
  evGear = (X, r) => X.gear.find(g => g.r === r),
  evGearAny = r => evGear(evCtx(), r) || S.stash.find(s => s.type === 'rel' && s.r === r),
  evGearUp = r => {
    const g = evGearAny(r);
    if (!g) return;
    if (g.o) g.o.eq[g.sl].q = Math.min(6, (g.o.eq[g.sl].q || 2) + 1);
    else g.q = Math.min(6, (g.q || 2) + 1);
    ewLog('lager', `${RELI[r] ? RELI[r].n : 'Gegenstand'}: Güte +1`);
  },
  evMapHas = (X, ...ks) => ks.some(k => X.has(k)),
  evName = (X, re) => re.test(X.n),
  pct = p => Math.random() < p,
  evElK = () => ESK[rnd(ESK.length)];
/* bestes Stück für den Schmied: angelegte Waffe oder Rüstung mit Güte unter 6 (die schlechteste zuerst) */
function evSmithT() {
  let best = null;
  S.units.forEach(u =>
    Object.entries(u.eq || {}).forEach(([w, e]) => {
      if (e && e.r && ['w', 'r'].includes(w) && (e.q || 2) < 6 && (!best || (e.q || 2) < (best.e.q || 2))) best = { e, w: U[u.t].n };
    })
  );
  return best;
}

/* ── Ablauf ── */
/* Gewicht einer ziehbaren Karte: fest (T.w) oder nach Art; die Lage des Heeres (EVWF: Ruf, Draft, Marsch …;
   33-ev-spiegel.js u. a.) kann es ändern, heben aber höchstens bis EVQ.cap (feste Gewichte wie Ketten-Folgen bleiben) */
function evWeight(id, T, X) {
  const w0 = T.w || (T.need ? EVQ.wt : EVQ.base);
  let w = w0;
  for (const f of EVWF) w = f(id, T, X, w) ?? w;
  return w > w0 ? Math.min(w, Math.max(w0, EVQ.cap)) : w;
}
function evDraw(out) {
  const X = evCtx(),
    L = [];
  for (const id of Object.keys(EVT)) {
    const T = EVT[id];
    if (T.when !== 'any' && T.when !== out) continue;
    if ((S.evSeen || []).slice(-EVQ.keep).includes(id)) continue;
    try {
      if (T.need && !T.need(X)) continue;
      if (T.ok && !T.ok(X)) continue;
    } catch (e) {
      continue;
    }
    const w = evWeight(id, T, X);
    if (w > 0) L.push([id, w]);
  }
  if (!L.length) return null;
  let y = Math.random() * L.reduce((a, [, w]) => a + w, 0),
    id = L[L.length - 1][0];
  for (const [k, w] of L)
    if ((y -= w) < 0) {
      id = k;
      break;
    }
  const T = EVT[id],
    E = { id };
  if (T.why) E.why = T.why(X);
  if (T.prep) T.prep(E, X);
  return E;
}
/* nach der Schlacht: Ausgang und Serie merken, Wirkungen „für die nächste Schlacht“ löschen */
hookOn('battle', r => {
  if (!S || mpOff('events') || !S.fac || !r) return;
  const win = r.out === 'win',
    st = S.evStreak || 0;
  S.evStreak = win ? Math.max(0, st) + 1 : Math.min(0, st) - 1;
  S.evLast = { out: win ? 'win' : 'loss', fac: S.opp ? S.opp.fac : '' };
  [...S.units, ...evFoe()].forEach(u => delete u.ev);
});
/* neue Runde: vielleicht ein Ereignis; die KI-Heere bekommen zum Ausgleich ab und zu einen Rohstoff.
   Im Mehrspieler ruft 46-mp-feld.js evRound erst nach dem Draft auf (der Tisch wartet nicht); die KI-Heere dort
   gehören dem Server und bekommen nichts. */
function evRound() {
  if (!S || mpOff('events') || !S.fac || S.round < 2 || S.evt) return;
  if (Math.random() >= EVQ.p) return;
  const E = evDraw(S.evLast ? S.evLast.out : 'any');
  if (!E) return;
  S.evt = E;
  if (!S.mp)
    (S.ai || []).forEach(ai => {
      if (Math.random() < EVQ.ai) ai.stash.push({ type: 'st', k: typeof rollRK === 'function' ? rollRK() : RK[rnd(RK.length)], q: 1 });
    });
}
hookOn('round', () => {
  if (S && !S.mp) evRound();
});
hookOn('newRun', () => {
  S.evt = null;
  S.evRes = null;
  S.evLast = null;
  S.evSeen = [];
  S.evStreak = 0;
});
regAct({
  evtPick: v => {
    /* Ereignisse nehmen und geben Lager-Stapel – eine stehende Auswahl zeigte danach ins Leere */
    S.selS = [];
    const E = S.evt;
    if (!E || !EVT[E.id]) return;
    const o = EVT[E.id].o[+v];
    if (!o || (o.ok && !o.ok(E))) return;
    EWLOG = [];
    let m = '';
    try {
      m = o.go(E);
    } finally {
      /* Rückmeldung: zweites Fenster mit der Wahl und allem, was sie bewirkt (evtOk schließt es) */
      /* andere Module reagieren auf die Wahl (Ruf, späte Folgen, Chronik); ihre Zeilen landen im selben Protokoll */
      hookEmit('evtPick', { id: E.id, o: +v, n: o.n, E });
      S.evRes = { id: E.id, o: +v, why: E.why || '', m: m || '', fx: EWLOG };
      EWLOG = null;
    }
    S.evSeen = [...(S.evSeen || []), E.id].slice(-2 * EVQ.keep);
    S.evt = null;
    S.msg = `<b>${EVT[E.id].n}:</b> ${m}`;
  },
  evtOk: () => {
    S.evRes = null;
  }
});

/* ── Wirkung in der Schlacht: bu (21-combat) umhüllt ── */
{
  bu = huelle('bu', bu, function (weiter, u, side, bn) {
    const b = weiter(u, side, bn),
      /* Mehrspieler: u.xb trägt schon alle Wirkungen (35-mpcore.js) */
      e = u && !u.xb && u.ev;
    if (!e) return b;
    if (e.atk) b.atk = Math.max(1, b.atk + e.atk);
    if (e.arm) b.arm = Math.max(0, b.arm + e.arm);
    if (e.ini && b.ini) b.ini = Math.max(1, b.ini + e.ini);
    if (e.ld && b.ld) b.ld = Math.max(1, b.ld + e.ld);
    if (e.hpP) b.hp = b.max = Math.max(1, Math.round(b.hp * (1 + e.hpP / 100)));
    return b;
  });
}
/* Weitere Wirkungen in der Schlacht (Ruhm, Narben, Erzfeind, Artefakt-Sätze …): je Modul eine Funktion (u, b) in EVB.
   Sie ändert das Kampfbild b des Regiments u; evBuf hilft mit denselben Werten wie u.ev. */
const EVB = [],
  evBuf = (b, e) => {
    if (e.atk) b.atk = Math.max(1, b.atk + e.atk);
    if (e.arm) b.arm = Math.max(0, b.arm + e.arm);
    if (e.ini && b.ini) b.ini = Math.max(1, b.ini + e.ini);
    if (e.ld && b.ld) b.ld = Math.max(1, b.ld + e.ld);
    if (e.hpP) b.hp = b.max = Math.max(1, Math.round(b.hp * (1 + e.hpP / 100)));
    return b;
  };
{
  bu = huelle('bu', bu, function (weiter, u, side, bn) {
    const b = weiter(u, side, bn);
    if (u) for (const f of EVB) if (!u.xb || f.xb) f(u, b, side);
    return b;
  });
}
/* Schilder am Regiment in der Heeresliste (42-panels urow): je Modul eine Funktion u → HTML in UNITTAGS */
const UNITTAGS = [u => (evTag(u) ? ` <span class="tag evtag">nächste Schlacht: ${evTag(u)}</span>` : '')],
  unitTags = u => UNITTAGS.map(f => f(u) || '').join('');
/* Text für Listen: was ein Regiment in die nächste Schlacht mitnimmt */
const EVTN = { atk: ' Angriff', arm: ' Rüstung', ini: ' Initiative', ld: ' Mut', hpP: ' % LP' };
const evTag = u =>
  u && u.ev
    ? Object.keys(EVTN)
        .filter(k => u.ev[k])
        .map(k => `${u.ev[k] > 0 ? '+' : ''}${u.ev[k]}${EVTN[k]}`)
        .join(', ')
    : '';

/* ── Fenster (eigener Behälter #evtM, wird beim ersten Zeichnen angelegt) ── */
function evtModal() {
  const E = S.evt,
    T = E && EVT[E.id];
  if (!T) return '';
  const opts = T.o
    .map((o, i) => {
      const ok = !o.ok || o.ok(E);
      return `<button class="btn${i === 0 && ok ? ' pri' : ''} evo" data-a="evtPick" data-v="${i}"${ok ? '' : ' disabled'}><b>${o.n}</b><small>${o.d(E)}</small></button>`;
    })
    .join('');
  return `<div class="smin rwin evw"><p class="rkick">Ereignis${E.why ? ` · ${E.why}` : ''}</p><h2>${T.n}</h2><p class="evt">${T.t(E)}</p><div class="evos">${opts}</div></div>`;
}
/* zweites Fenster: deine Entscheidung und ihre Folgen, nach Bereich geordnet */
function evtResModal() {
  const R = S.evRes,
    T = R && EVT[R.id];
  if (!T) return '';
  const o = T.o[R.o] || { n: '' },
    by = {};
  (R.fx || []).forEach(f => (by[f.k] = by[f.k] || []).push(f.t));
  const fx = Object.keys(EWK)
    .filter(k => by[k])
    .map(k => `<div class="evfx"><b>${EWK[k]}</b><ul>${by[k].map(t => `<li>${t}</li>`).join('')}</ul></div>`)
    .join('');
  return `<div class="smin rwin evw evres"><p class="rkick">Ereignis · deine Entscheidung</p><h2>${T.n}</h2><p class="evpick">Du hast gewählt: <b>${o.n}</b></p>${R.m ? `<p class="evt">${R.m}</p>` : ''}${fx || '<p class="note">Keine weiteren Folgen.</p>'}<div class="evos"><button class="btn pri" data-a="evtOk">Weiter</button></div></div>`;
}
const evtShow = () => !!(S && (S.evt || S.evRes) && S.phase === 'build' && !(typeof heroShow === 'function' && heroShow()));
hookOn('render', () => {
  if (typeof document === 'undefined' || !document.body || !document.getElementById) return;
  let M = document.getElementById('evtM');
  if (!M) {
    const ref = document.getElementById('heroM') || document.getElementById('rareM');
    if (!ref || !ref.parentNode || !document.createElement) return;
    M = document.createElement('div');
    M.id = 'evtM';
    M.className = 'rep';
    M.setAttribute('role', 'dialog');
    M.setAttribute('aria-label', 'Ereignis');
    ref.parentNode.insertBefore(M, ref);
  }
  const on = evtShow(),
    html = on ? (S.evt ? evtModal() : evtResModal()) : '';
  /* nur bei geändertem Inhalt neu aufbauen: sonst begann bei jedem Zeichnen das Einblenden (rareIn) von vorn und der
     Bildlauf sprang nach oben – das Fenster flackerte (Florens, 11.12., 22:22: „Die Kampagnentexte flickern öfter“) */
  if (M.evH !== html) {
    M.innerHTML = html;
    M.evH = html;
  }
  M.classList.toggle('on', on);
});

/* Regeltext (43-rules, über evRules) */
const evRules = ul =>
  ul([
    `<b>Ereignisse:</b> Zu Beginn einer Runde (ab der zweiten) kommt mit ${Math.round(EVQ.p * 100)} % ein Ereignis – eine Karte mit zwei oder drei Wahlmöglichkeiten. Es gibt ${Object.keys(EVT).length} Karten. Die meisten haben einen <b>Auslöser</b>: das Schlachtfeld, auf dem ihr lagert (Sumpf, Ruinen, Dorf, Friedhof, Wüste, Frost …), Regimenter im Heer (Ungeheuer, Magier, Reiterei, Schützen, fremde oder seltene Einheiten, Helden), angelegte Gegenstände, Steine im Lager, eure Picks im Draft oder was in der letzten Schlacht geschah (Gefallene, Geflohene, Heldentaten, erschlagene Ungeheuer, teure oder makellose Siege). Passt ein Auslöser, kommt die Karte ${EVQ.wt}-mal so oft. Oben im Fenster steht, was sie ausgelöst hat.`,
    `<b>Was eine Wahl bewirkt</b>, ist in der nächsten Schlacht oder der nächsten Kartenwahl zu sehen: das <b>Wetter</b>, <b>Gelände</b> (Palisaden, Wald, ein Hügel, Sumpf vor einer Front), Regimenter des Gegners, die <b>fehlen</b> oder <b>angeschlagen</b> beginnen, eigene Regimenter, die <b>nicht fliehen</b> oder <b>Furcht verbreiten</b>, große Zuschläge (±3 Angriff, ±2 Rüstung, ±3 Initiative, +20 % LP), <b>Söldner</b> für eine Schlacht, und in der Kartenwahl ein <b>besonderer Ort</b>, <b>vier Felder</b> statt drei oder ein Weg in eine bestimmte Landschaft. Nach der Wahl zeigt ein zweites Fenster deine Entscheidung und alle Folgen.`,
    `Wirkungen „in der nächsten Schlacht“ gelten nur für diese eine Schlacht – auch, wenn sie den Gegner treffen; in der Heeresliste stehen sie am Regiment. Dieselbe Karte kommt erst nach ${EVQ.keep} anderen wieder. Zum Ausgleich bekommen die KI-Heere ab und zu einen Rohstoff. Im Mehrspieler gibt es keine Ereignisse.`
  ]);
