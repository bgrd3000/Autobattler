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

const STRATV = volkTeilFlach('strategien');
Object.assign(STRAT, STRATV);

/* Passung: Volksstrategien nur für das eigene Volk; dazu die feineren Rollen */
{
  stratFit = huelle('stratFit', stratFit, function (weiter, k, units) {
    const F = STRAT[k];
    if (!F || !F.fac) return weiter(k, units);
    if (!SVX.on) return { ok: false, sc: 0, why: 'abgeschaltet' };
    const own = units.filter(u => !U[u.t].king);
    if (!own.length) return { ok: false, sc: 0, why: 'stell zuerst Regimenter auf' };
    if (svFac(own) !== F.fac) return { ok: false, sc: 0, why: `nur ${FAC[F.fac] ? prVolk('für', F.fac) : 'für ' + F.fac}` };
    return F.fit(svRoles(own));
  });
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
  taskGoal = huelle('taskGoal', taskGoal, function (weiter, u, foesA) {
    const T = u.task;
    if (T && T.k === 'welle' && CTX.t >= T.at) {
      const g = svWelle(u, foesA);
      if (g) return g;
    }
    return weiter(u, foesA);
  });
  /* Zuschläge der Volksstrategie vor der Schlacht */
  simSetup = huelle('simSetup', simSetup, function (weiter, us, opt) {
    weiter(us, opt);
    if (!SVX.on || !CTX.form) return;
    for (const s of [0, 1]) {
      const F = STRAT[CTX.form[s]];
      if (F && F.fac && F.setup) F.setup(us, s);
    }
  });
  /* Tempo in den ersten Sekunden */
  spF = huelle('spF', spF, function (weiter, u) {
    const f = weiter(u);
    if (!SVX.on || !CTX || !CTX.form || u.side == null) return f;
    const F = STRAT[CTX.form[u.side]];
    return F && F.fac && F.spd ? f * F.spd(u) : f;
  });
}

/* Schaubilder der Volksstrategien für das Strategie-Fenster (42-strat-bild.js übernimmt sie in SBILD; SB erst dort
   definiert, deshalb erst beim Zeichnen aufgerufen) */
const SBILDV = volkTeilFlach('strategiebilder');
