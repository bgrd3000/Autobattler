/* Autobattler · Ereignisse zwischen den Schlachten (Florens, 1.12.; für 0.20)
   Zu Beginn einer Runde (ab Runde 2, nur Einzelspiel) zieht der Feldzug mit EVQ.p ein Ereignis: eine Karte mit zwei
   oder drei Wahlmöglichkeiten. Viele Karten haben einen Auslöser (need): das Schlachtfeld, auf dem das Heer lagert
   (Gelände, Landschaft, Wetter, Name), Regimenter und Rollen im Heer, angelegte Gegenstände, Steine im Lager oder die
   letzten Schlachten. Ausgelöste Karten werden bevorzugt gezogen (Gewicht EVQ.wt statt 1) – so erzählt das Lager,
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

const EVQ = { p: 0.6, ai: 0.5, wt: 4, keep: 8 };
const EVT = {};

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
    role[T.role] = (role[T.role] || 0) + 1;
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
  return {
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
    return L.join(' und ');
  },
  evRegs = () => S.units.filter(u => !U[u.t].king),
  evVal = u => (U[u.t].val || 1) * (u.s || 1),
  evRole = r => evRegs().filter(u => U[u.t].role === r),
  evCls = c => evRegs().filter(u => U[u.t].cls === c),
  evPickU = L => (L.length ? L[rnd(L.length)] : null),
  evU = id => S.units.find(u => u.uid === id),
  evUN = id => (evU(id) ? U[evU(id).t].n : 'Das Regiment'),
  /* Wirkung für die nächste Schlacht an ein Regiment heften */
  evAdd = (u, k, v) => {
    if (!u) return;
    u.ev = u.ev || {};
    u.ev[k] = (u.ev[k] || 0) + v;
  },
  evAll = (L, k, v) => [...new Set(L)].forEach(u => evAdd(u, k, v)),
  evFoe = () => (S.opp && S.opp.units ? S.opp.units.filter(u => U[u.t] && !U[u.t].king) : []),
  /* einfachstes Regiment eines Volks (Stufe 1, kein Sonderfall); mit Rolle r: das einfachste dieser Rolle */
  evBasic = (f, r) =>
    Object.keys(U)
      .filter(t => U[t].fac === f && (r ? U[t].role === r : (U[t].tier || 1) === 1) && !U[t].rare && !U[t].king && !U[t].cre && !U[t].free && U[t].hp)
      .sort((a, b) => (U[a].val || 0) - (U[b].val || 0))[0] || '',
  /* ein gewöhnlicher Gegenstand für ein Regiment (Waffe, Rüstung, Banner) */
  evRel = sl => {
    const L = Object.keys(RELI).filter(r => (sl ? [sl] : ['w', 'r', 'b']).includes(slotOf(r)) && !RELI[r].leg && !RELI[r].alc && RS[r]);
    return L.length ? L[rnd(L.length)] : '';
  },
  evGiveRel = (r, q = 2) => (S.stash.push({ type: 'rel', r, q }), RELI[r].n),
  evNewU = t => (S.units.push(mk(t)), U[t].n),
  evTN = t => (U[t] ? U[t].n : 'Regiment'),
  /* Güte des besten Steins einer Sorte im Lager heben */
  evRaise = k => {
    const L = evStone(k).sort((a, b) => stQ(b[0]) - stQ(a[0]));
    if (!L.length) return '';
    const st = L[0][0];
    st.q = Math.min(RES[k].el ? (typeof ELQMAX !== 'undefined' ? ELQMAX : 3) : 6, stQ(st) + 1);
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
    L.push([id, T.w || (T.need ? EVQ.wt : 1)]);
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
  if (!S || S.mp || !S.fac || !r) return;
  const win = r.out === 'win',
    st = S.evStreak || 0;
  S.evStreak = win ? Math.max(0, st) + 1 : Math.min(0, st) - 1;
  S.evLast = { out: win ? 'win' : 'loss', fac: S.opp ? S.opp.fac : '' };
  [...S.units, ...evFoe()].forEach(u => delete u.ev);
});
/* neue Runde: vielleicht ein Ereignis; die KI-Heere bekommen zum Ausgleich ab und zu einen Rohstoff */
hookOn('round', () => {
  if (!S || S.mp || !S.fac || S.round < 2 || S.evt) return;
  if (Math.random() >= EVQ.p) return;
  const E = evDraw(S.evLast ? S.evLast.out : 'any');
  if (!E) return;
  S.evt = E;
  (S.ai || []).forEach(ai => {
    if (Math.random() < EVQ.ai) ai.stash.push({ type: 'st', k: typeof rollRK === 'function' ? rollRK() : RK[rnd(RK.length)], q: 1 });
  });
});
hookOn('newRun', () => {
  S.evt = null;
  S.evLast = null;
  S.evSeen = [];
  S.evStreak = 0;
});
regAct({
  evtPick: v => {
    const E = S.evt;
    if (!E || !EVT[E.id]) return;
    const o = EVT[E.id].o[+v];
    if (!o || (o.ok && !o.ok(E))) return;
    const m = o.go(E);
    S.evSeen = [...(S.evSeen || []), E.id].slice(-2 * EVQ.keep);
    S.evt = null;
    S.msg = `<b>${EVT[E.id].n}:</b> ${m}`;
  }
});

/* ── Wirkung in der Schlacht: bu (21-combat) umhüllt ── */
{
  const bu0 = bu;
  bu = function (u, side, bn) {
    const b = bu0(u, side, bn),
      e = u && u.ev;
    if (!e) return b;
    if (e.atk) b.atk = Math.max(1, b.atk + e.atk);
    if (e.arm) b.arm = Math.max(0, b.arm + e.arm);
    if (e.ini && b.ini) b.ini = Math.max(1, b.ini + e.ini);
    if (e.ld && b.ld) b.ld = Math.max(1, b.ld + e.ld);
    if (e.hpP) b.hp = b.max = Math.max(1, Math.round(b.hp * (1 + e.hpP / 100)));
    return b;
  };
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
  const bu1 = bu;
  bu = function (u, side, bn) {
    const b = bu1(u, side, bn);
    if (u) for (const f of EVB) f(u, b, side);
    return b;
  };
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
const evtShow = () => !!(S && S.evt && S.phase === 'build' && !(typeof heroShow === 'function' && heroShow()));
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
  const on = evtShow();
  M.innerHTML = on ? evtModal() : '';
  M.classList.toggle('on', on);
});

/* Regeltext (43-rules, über evRules) */
const evRules = ul =>
  ul([
    `<b>Ereignisse:</b> Zu Beginn einer Runde (ab der zweiten) kommt mit ${Math.round(EVQ.p * 100)} % ein Ereignis – eine Karte mit zwei oder drei Wahlmöglichkeiten. Es gibt ${Object.keys(EVT).length} Karten. Die meisten haben einen <b>Auslöser</b>: das Schlachtfeld, auf dem ihr lagert (Sumpf, Ruinen, Dorf, Friedhof, Wüste, Frost …), Regimenter im Heer (Ungeheuer, Magier, Reiterei, Schützen, fremde oder seltene Einheiten, Helden), angelegte Gegenstände, Steine im Lager oder eure letzten Schlachten. Passt ein Auslöser, kommt die Karte ${EVQ.wt}-mal so oft. Oben im Fenster steht, was sie ausgelöst hat.`,
    `Wirkungen „in der nächsten Schlacht“ (Angriff, Rüstung, Initiative, Mut, LP) gelten nur für diese eine Schlacht – auch, wenn sie den Gegner treffen; in der Heeresliste stehen sie am Regiment. Dieselbe Karte kommt erst nach ${EVQ.keep} anderen wieder. Zum Ausgleich bekommen die KI-Heere ab und zu einen Rohstoff. Im Mehrspieler gibt es keine Ereignisse.`
  ]);
