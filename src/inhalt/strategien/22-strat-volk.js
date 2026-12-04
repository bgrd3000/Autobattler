/* Autobattler · Strategien der Völker (Florens, 4.12.2026, 04:52: „Weitere Strategien je nach Volk erstellen“;
   claude/strategien-volk.md).
   Jedes Volk bekommt eine eigene Strategie, die nur sein General befehlen kann (Feld fac). Sie steht in STRAT wie die
   allgemeinen (13-tactics.js) und wird genauso gewählt, empfohlen und angezeigt.
   Aufbau einer Volksstrategie:
     fac   – Volk, das sie befehlen kann
     fit   – passt sie zum Heer? (Zahlen je Rolle aus svRoles)
     pk    – Aufgabe je Regiment: pk(u, wing, strong) → Aufgabe (TASKG) oder null (= wie die Schlachtreihe);
             dieselbe Funktion verteilt die Befehle in der Schlacht (plan) und zeichnet die Vorschau (planKind)
     setup – einmal vor der Schlacht: Zuschlag fürs Heer der Seite s (Moral, Munition, Standhaftigkeit)
     spd   – Tempo-Faktor eines Regiments (für die ersten Sekunden), sonst 1
   Neue Aufgabe „Welle“ (welle): wartet hinter der eigenen Front, bis ein eigenes Regiment im Nahkampf gebunden ist
   (spätestens SVX.welleT Sekunden), dann hinein in den nächsten gebundenen Feind. Hüllen um plan/planKind (über
   svTask, aufgerufen aus 22-command.js), taskGoal, simSetup und spF. Schalter SVX.on = 0 → nur die allgemeinen. */
const SVX = { on: 1, welleT: 25 };
TASKG.welle = ['⇢', 'h'];
TASKN.welle = 'Wartet auf den Einbruch';

/* Rollen eines Heeres für die Passung (feiner als stratRoles) */
function svRoles(units) {
  const R = { n: 0, foot: 0, cav: 0, fly: 0, mon: 0, rng: 0, shoot: 0, pike: 0, horde: 0, elite: 0, light: 0 };
  for (const u of units) {
    if (U[u.t].king) continue;
    const r = roleOf(u),
      RL = ROLE[u.t];
    R.n++;
    if (r === 'cav' && U[u.t].cls === 'fly') R.fly++;
    else if (r === 'cav') R.cav++;
    if (r === 'mon') R.mon++;
    if (r === 'shoot' || r === 'siege' || r === 'skir') R.rng++;
    if (r === 'shoot') R.shoot++;
    if (r === 'pike') R.pike++;
    if (r === 'line' || r === 'pike') R.foot++;
    if (RL === 'horde') R.horde++;
    else if (RL === 'schwer' || RL === 'linie' || RL === 'monster' || RL === 'reiter') R.elite++;
    if (RL === 'leicht' || RL === 'plaenkler' || RL === 'flieger') R.light++;
  }
  return R;
}
/* Volk eines Heeres: das Volk, das die meisten Regimenter stellt (Elementarwesen zählen nicht) */
function svFac(units) {
  const n = {};
  for (const u of units) {
    const T = U[u.t];
    if (T && !T.king && !T.cre && T.fac) n[T.fac] = (n[T.fac] || 0) + 1;
  }
  return Object.keys(n).sort((a, b) => n[b] - n[a])[0] || '';
}
const svMelee = r => r === 'line' || r === 'pike' || r === 'mon',
  svOk = (ok, sc, yes, no) => ({ ok, sc: ok ? sc : 0, why: ok ? yes : no });

const STRATV = {
  wildjagd: {
    fac: 'ba',
    ic: 'u-wolf',
    place: 'linie',
    n: 'Wilde Jagd',
    d: 'Bestien und Reiterei stürmen voraus und reißen Lücken, das Fußvolk folgt langsam nach. Die Vorhut ist in den ersten 20 s um 20 % schneller.',
    fit: R => svOk(R.mon + R.cav >= 2, 2 + R.mon + R.cav, `${R.mon + R.cav} Bestien und Reiter für die Vorhut`, 'braucht 2 Bestien- oder Reiterregimenter'),
    pk: u => {
      const r = roleOf(u);
      if (r === 'mon' || r === 'cav') return 'brk';
      if (r === 'line' || r === 'pike') return 'slow';
      return null;
    },
    spd: u => (CTX.t < 20 && ['mon', 'cav'].includes(roleOf(u)) ? 1.2 : 1)
  },
  ueberfall: {
    fac: 'de',
    ic: 'b-eye',
    place: 'linie',
    n: 'Blitzüberfall',
    d: 'Reiter, leichte Truppen und Flieger fallen sofort über Schützen und Gerät her, das Fußvolk greift ohne Zögern an. Das ganze Heer ist in den ersten 15 s um 15 % schneller.',
    fit: R => svOk(R.cav + R.fly + R.light >= 2, 2 + R.cav + R.fly + R.light / 2, `${R.cav + R.fly + R.light} schnelle Regimenter für den Überfall`, 'braucht 2 Reiter-, Flieger- oder leichte Regimenter'),
    pk: u => {
      const r = roleOf(u);
      if (r === 'cav' || (r === 'skir' && ROLE[u.t] === 'leicht')) return 'hunt';
      if (r === 'line' || r === 'pike' || r === 'mon') return 'line';
      return null;
    },
    spd: () => (CTX.t < 15 ? 1.15 : 1)
  },
  eisenwall: {
    fac: 'zw',
    ic: 'b-shield',
    place: 'igel',
    n: 'Eisenwall',
    d: 'Das Fußvolk steht als Mauer vor Schützen und Geschützen, die Reiterei wartet, bis der Feind an der Mauer gebunden ist, und bricht dann ein. Schützen und Geschütze haben 25 % mehr Munition.',
    fit: R => svOk(R.rng >= 2 && R.foot >= 2, 2 + R.rng + R.foot / 2, `${R.foot} Regimenter Fußvolk decken ${R.rng} Schützen und Geschütze`, 'braucht 2 Schützen- oder Geschützregimenter und 2 Regimenter Fußvolk'),
    pk: u => {
      const r = roleOf(u);
      if (r === 'line' || r === 'pike') return 'hold';
      if (r === 'cav' || r === 'mon') return 'welle';
      return null;
    },
    setup: (us, s) =>
      us.forEach(o => {
        if (o.side === s && o.am0 > 0) {
          o.am0 = Math.round(o.am0 * 1.25);
          o.am = Math.round(o.am * 1.25);
        }
      })
  },
  lanzenwelle: {
    fac: 'or',
    ic: 'b-wedge',
    place: 'linie',
    n: 'Lanzenwelle',
    d: 'Das Fußvolk rückt vor und bindet den Feind, die Ritter warten dahinter, bis die Front steht, und reiten dann in die gebundenen Feinde. +5 Moral.',
    fit: R => svOk(R.cav >= 1 && R.foot >= 2, 2 + 1.5 * R.cav + R.foot / 2, `${R.foot} Regimenter Fußvolk binden, ${R.cav} Reiterregiment${R.cav > 1 ? 'er brechen' : ' bricht'} ein`, 'braucht 1 Reiterregiment und 2 Regimenter Fußvolk'),
    pk: u => {
      const r = roleOf(u);
      if (r === 'cav') return 'welle';
      if (r === 'line' || r === 'pike') return 'line';
      return null;
    },
    setup: (us, s) => (CTX.mor[s] += 5)
  },
  feuerpike: {
    fac: 'he',
    ic: 'b-grid',
    place: 'linie',
    n: 'Feuer und Pike',
    d: 'Piken, Karrees und Fußvolk rücken geschlossen und langsam vor, die Schützen ziehen mit, bis der Feind in Schussweite ist, und feuern dann. Die Reiterei jagt Schützen.',
    fit: R => svOk(R.pike >= 1 && R.shoot >= 2, 2 + R.pike + R.shoot / 2, `${R.pike} Piken- oder Karreeregiment${R.pike > 1 ? 'er' : ''} decken ${R.shoot} Schützen`, 'braucht 1 Piken- oder Karreeregiment und 2 Schützenregimenter'),
    pk: u => {
      const r = roleOf(u);
      if (r === 'line' || r === 'pike') return 'slow';
      if (r === 'shoot') return 'kite';
      return null;
    }
  },
  wuchern: {
    fac: 'gr',
    ic: 'u-leafstaff',
    place: 'linie',
    n: 'Unaufhaltsames Wuchern',
    d: 'Das Fußvolk rückt ohne Halt langsam vor, Ungetüme brechen durch, Flieger fallen hinter die feindliche Linie. Das Fußvolk ist standhafter (+1).',
    fit: R => svOk(R.foot >= 3, 1.5 + R.foot / 2 + R.mon, `${R.foot} Regimenter Fußvolk wachsen auf den Feind zu`, 'braucht 3 Regimenter Fußvolk'),
    pk: u => {
      const r = roleOf(u);
      if (r === 'line' || r === 'pike') return 'slow';
      if (r === 'mon') return 'brk';
      if (U[u.t].cls === 'fly') return 'deep';
      return null;
    },
    setup: (us, s) =>
      us.forEach(o => {
        if (o.side === s && !U[o.t].king && ['line', 'pike'].includes(roleOf(o))) o.ld = (o.ld || 0) + 1;
      })
  },
  rattenflut: {
    fac: 'mb',
    ic: 'b-flag',
    place: 'linie',
    n: 'Rattenflut',
    d: 'Die Horden stürmen sofort auf den nächsten Feind, die Kerntruppen warten, bis er gebunden ist, und fallen dann über ihn her.',
    fit: R => svOk(R.horde >= 1 && R.elite >= 1, 2 + R.horde + R.elite / 2, `${R.horde} Horde${R.horde > 1 ? 'n binden' : ' bindet'}, ${R.elite} Kernregiment${R.elite > 1 ? 'er schlagen' : ' schlägt'} zu`, 'braucht 1 Horde und 1 Kernregiment (Schwere, Linie, Ungetüm oder Reiterei)'),
    pk: u => {
      const RL = ROLE[u.t];
      if (RL === 'horde') return 'line';
      if (RL === 'schwer' || RL === 'linie' || RL === 'monster' || RL === 'reiter') return 'welle';
      return null;
    }
  }
};
Object.assign(STRAT, STRATV);

/* Passung: Volksstrategien nur für das eigene Volk; dazu die feineren Rollen */
{
  const fit0 = stratFit;
  stratFit = function (k, units) {
    const F = STRAT[k];
    if (!F || !F.fac) return fit0(k, units);
    if (!SVX.on) return { ok: false, sc: 0, why: 'abgeschaltet' };
    const own = units.filter(u => !U[u.t].king);
    if (!own.length) return { ok: false, sc: 0, why: 'stell zuerst Regimenter auf' };
    if (svFac(own) !== F.fac) return { ok: false, sc: 0, why: `nur für ${FAC[F.fac] ? FAC[F.fac].n : F.fac}` };
    return F.fit(svRoles(own));
  };
}
/* Aufgabe nach der Volksstrategie (22-command.js: plan und planKind fragen zuerst hier) */
function svTask(st, u, wing, strong) {
  const F = SVX.on && STRAT[st];
  if (!F || !F.pk || isHunter(u) || kindOf(u) === 'heil') return null;
  return F.pk(u, wing, strong) || null;
}
/* Ziel zur Aufgabe (in plan); I = { foes, us, pick, near1, eLine, eCav, eRng } */
function svTarget(k, u, I) {
  switch (k) {
    case 'brk':
    case 'deep':
      return kindTarget(u, I.foes, I.us) || I.pick(u, I.eLine);
    case 'hunt':
      return I.pick(u, I.eRng.length ? I.eRng : I.eLine);
    case 'fire':
    case 'kite':
      return I.near1(u);
    default:
      return I.pick(u, I.eLine);
  }
}
/* Welle: hinter der Front warten, bis ein eigenes Regiment im Nahkampf steht (oder SVX.welleT vorbei ist) */
function svWelle(u, foesA) {
  const us = CTX.us || [],
    al = us.filter(o => o.side === u.side && o.hp > 0 && !U[o.t].king && o !== u),
    bound = al.some(o => o.pin);
  const near = foesA.filter(o => !U[o.t].king && o.hp > 0 && dist(u, o) <= 14 + (o.r || 0) + (u.r || 0));
  if (near.length) return near.sort((a, b) => dist(u, a) - dist(u, b))[0];
  if (!bound && CTX.t < SVX.welleT) return STAY;
  const tg = foesA.filter(o => !U[o.t].king && o.hp > 0 && o.pin).sort((a, b) => dist(u, a) - dist(u, b))[0];
  return tg || null;
}
{
  const tg0 = taskGoal;
  taskGoal = function (u, foesA) {
    const T = u.task;
    if (T && T.k === 'welle' && CTX.t >= T.at) {
      const g = svWelle(u, foesA);
      if (g) return g;
    }
    return tg0(u, foesA);
  };
  /* Zuschläge der Volksstrategie vor der Schlacht */
  const setup0 = simSetup;
  simSetup = function (us, opt) {
    setup0(us, opt);
    if (!SVX.on || !CTX.form) return;
    for (const s of [0, 1]) {
      const F = STRAT[CTX.form[s]];
      if (F && F.fac && F.setup) F.setup(us, s);
    }
  };
  /* Tempo in den ersten Sekunden */
  const spF0 = spF;
  spF = function (u) {
    const f = spF0(u);
    if (!SVX.on || !CTX || !CTX.form || u.side == null) return f;
    const F = STRAT[CTX.form[u.side]];
    return F && F.fac && F.spd ? f * F.spd(u) : f;
  };
}

/* Schaubilder der Volksstrategien für das Strategie-Fenster (42-strat-bild.js übernimmt sie in SBILD; SB erst dort
   definiert, deshalb erst beim Zeichnen aufgerufen) */
const SBILDV = {
  /* Bestien und Reiter voraus, Fußvolk folgt langsam */
  wildjagd: () =>
    SB.cav(26, 36) + SB.arr(26, 33, 32, 16) + SB.cav(50, 32) + SB.arr(50, 29, 50, 16) + SB.cav(74, 36) + SB.arr(74, 33, 68, 16) +
    [32, 50, 68].map(x => SB.ft(x, 52) + SB.arr(x, 49, x, 42, ' sbs2')).join(''),
  /* schnelle Truppen auf Schützen und Gerät, Fußvolk greift an */
  ueberfall: () =>
    [38, 62].map(x => SB.ft(x, 44) + SB.arr(x, 41, x, 16)).join('') +
    SB.cav(12, 46) + SB.arc(12, 43, 2, 14, 16, 6) + SB.cav(88, 46) + SB.arc(88, 43, 98, 14, 84, 6),
  /* Fußvolk als Mauer, Schützen dahinter, Reiterei wartet in der Mitte */
  eisenwall: () =>
    SB.come(32, 14, 26) + SB.come(68, 14, 26) +
    [32, 50, 68].map(x => SB.ft(x, 40) + SB.bar(x, 35)).join('') +
    [23, 41, 59, 77].map(x => SB.sh(x, 50) + SB.shot(x, 47, x < 50 ? x + 6 : x - 6, 15)).join('') +
    SB.cav(50, 58) + SB.arr(46, 56, 40, 40, ' sbs2'),
  /* Fußvolk bindet, die Ritter warten und reiten dann hinein */
  lanzenwelle: () =>
    [32, 50, 68].map(x => SB.ft(x, 36) + SB.arr(x, 33, x, 16)).join('') +
    SB.cav(41, 54) + SB.bar(41, 50, 9) + SB.arr(41, 48, 41, 41, ' sbs2') +
    SB.cav(59, 54) + SB.bar(59, 50, 9) + SB.arr(59, 48, 59, 41, ' sbs2'),
  /* Piken rücken geschlossen langsam vor, Schützen ziehen mit und schießen */
  feuerpike: () =>
    [32, 50, 68].map(x => SB.ft(x, 40) + SB.arr(x, 37, x, 29, ' sbs2')).join('') +
    [23, 41, 59, 77].map(x => SB.sh(x, 50) + SB.shot(x, 47, x < 50 ? x + 6 : x - 6, 15)).join('') +
    SB.cav(90, 52) + SB.arc(90, 49, 98, 28, 88, 13),
  /* breite Front wächst langsam vor, Ungetüm bricht durch, Flieger hinter die Linie */
  wuchern: () =>
    [20, 35, 50, 65, 80].map(x => SB.ft(x, 46) + SB.arr(x, 43, x, 35, ' sbs2')).join('') +
    SB.cav(50, 30) + SB.arr(50, 27, 50, 15) + SB.arc(88, 56, 104, 24, 70, 3),
  /* Horden stürmen sofort, die Kerntruppen warten dahinter */
  rattenflut: () =>
    [20, 35, 50, 65, 80].map(x => SB.ft(x, 34) + SB.arr(x, 31, x, 16)).join('') +
    [38, 62].map(x => SB.ft(x, 54) + SB.bar(x, 49)).join('')
};
