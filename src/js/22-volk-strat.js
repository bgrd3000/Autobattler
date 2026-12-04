/* Völkerstrategien (Florens, 4.12., Multiple-Choice: „Neue Strategien, völkerspezifisch“ – alle Vorschläge, dazu
   „Hochelfen: Tercio“; die KI nutzt sie, wenn sie passen).
   Jede steht in STRAT wie die allgemeinen (13-tactics.js), mit fac = Volk: nur dieses Volk kann sie wählen (stratFit).
   Felder über die allgemeinen hinaus – alle freiwillig:
     plan(u, P)  → [Aufgabe, Ziel, Zusatz] oder null (dann regelt plan() in 22-command.js wie gewohnt)
                    P = { r, melee, own, foes, us, s, pick, near1, eLine, eCav, eRng }
     kind(u, r, wing, strong) → Aufgabe für die Vorschau auf der Karte (planKind) oder null
     pre(u, r)   → Ziel vor dem ersten Befehl (STAY = stehen bleiben) oder undefined
     fx          → Wirkungen im Kampf über stratFx (13-tactics.js):
                    atk(u, t, ranged, us) Angriff +n · mor(o, why) Mutprobe +n · noFlank(t, us) keine Flanke/Rücken
                    kill(src, t) bei einer Vernichtung · fall(t, us) wenn ein eigenes Regiment fällt
   Eigene Aufgaben (STASK): goal(u, T, g, foesA, close, eng) → Ziel, oder undefined = weiter wie gewohnt.
   Schaubild im Strategie-Fenster: SBILD (42-strat-bild.js). */

/* Stellschrauben */
const VSTRAT = {
  rausch: { t: 10, atk: 1, mor: 20 } /* Blutrausch: nach einer Vernichtung 10 s +1 Angriff, flieht nicht */,
  groll: { hp: 0.5, mor: 20 } /* Grollschwur: über halben LP besteht jede Mutprobe */,
  salve: { r: 12, atk: 1 } /* Pike und Schuss: Schützen mit eigener Pike in 12 Schritt +1 Angriff */,
  tercio: { r: 10 } /* Tercio: Piken und Schützen in 10 Schritt einer Pike – keine Flanke, kein Rücken */,
  wald: { atk: 1 } /* Der Wald rückt vor: im Wald (auch Totholz) +1 Angriff */,
  flut: { r: 15, t: 8, atk: 1 } /* Flut aus dem Sumpf: fällt ein Regiment, schlagen Nachbarn in 15 Schritt 8 s lang +1 zu */
};
const isMeleeR = r => r === 'line' || r === 'pike' || r === 'mon';
const ownNear = (us, o, r, f) => us.some(a => a !== o && a.side === o.side && a.hp > 0 && !U[a.t].king && (!f || f(a)) && dist(a, o) <= r);
/* Bindung: ein eigenes Regiment (nach Bedingung f) steht im Nahkampf */
const ownPinned = (us, s, f) => us.some(o => o.side === s && o.hp > 0 && !U[o.t].king && o.pin && (!f || f(o)));
/* Bedingungen, auf die „Wartet auf die Bindung“ wartet (T.rel) */
const VREL = {
  front: (u, us) => ownPinned(us, u.side, o => roleOf(o) !== 'cav'),
  welle: (u, us) => ownPinned(us, u.side, o => o.wave === 1) || !us.some(o => o.side === u.side && o.hp > 0 && o.wave === 1),
  any: (u, us) => ownPinned(us, u.side)
};
/* Eigene Aufgabe: warten, bis die Bedingung erfüllt ist – dann wird T.go daraus (Flanke, Durchbruch) */
const STASK = {
  bind: {
    goal(u, T, g, foesA, close, eng) {
      if (VREL[T.rel || 'front'](u, CTX.us || [])) {
        T.k = T.go || 'flank';
        return undefined;
      }
      return close.length ? close[0] : eng || STAY;
    }
  }
};
TASKG.bind = ['…', 'h'];
TASKN.bind = 'Wartet auf die Bindung';
/* Aufgabe „warten, bis …, dann go“ – als Rückgabe für plan() */
const vBind = (u, P, go, rel, tg) => (VREL[rel](u, P.us) ? [go, tg] : ['bind', tg, { go, rel }]);
/* Raserei wie beim Wuttrank (rageT/rageV in 21-combat.js): läuft sie noch, zählt der höhere Wert */
const vRage = (o, t, v) => {
  o.rageV = o.rageT > CTX.t ? Math.max(o.rageV || 0, v) : v;
  o.rageT = Math.max(o.rageT || 0, CTX.t + t);
};
/* Lanzenwellen: Reiterei von links nach rechts abwechselnd erste und zweite Welle (einmal je Schlacht) */
function lzWave(u, us) {
  if (!u.wave)
    us.filter(o => o.side === u.side && o.hp > 0 && !U[o.t].king && roleOf(o) === 'cav')
      .sort((a, b) => a.x - b.x)
      .forEach((o, i) => (o.wave = o.wave || (i % 2 ? 2 : 1)));
  return u.wave;
}

Object.assign(STRAT, {
  blutrausch: {
    fac: 'ba',
    fit: R => ({ ok: R.melee * 2 >= R.n, sc: 2.5 + R.melee / R.n, why: R.melee * 2 >= R.n ? `${R.melee} von ${R.n} Regimentern dürsten nach Blut` : 'braucht überwiegend Nahkämpfer' }),
    place: 'keil',
    ic: 'b-wedge',
    n: 'Blutrausch',
    hist: 'Die Kimbern bei Arausio 105 v. Chr.',
    d: `Alle stürmen auf den nächsten Feind. Wer ein Regiment vernichtet, wird ${VSTRAT.rausch.t} s rasend: +${VSTRAT.rausch.atk} Angriff und er flieht nicht.`,
    plan: (u, P) => (P.r === 'shoot' || P.r === 'siege' ? null : [P.r === 'cav' ? 'brk' : 'line', P.near1(u)]),
    kind: (u, r) => (r === 'cav' ? 'brk' : isMeleeR(r) ? 'line' : null),
    fx: {
      kill: src => vRage(src, VSTRAT.rausch.t, VSTRAT.rausch.atk),
      mor: o => (o.rageT > CTX.t ? VSTRAT.rausch.mor : 0)
    }
  },
  sklavenschild: {
    fac: 'de',
    fit: R => ({ ok: R.foot >= 2 && R.cav >= 1, sc: 2 + R.cav + R.foot / 3, why: R.foot >= 2 && R.cav >= 1 ? `${R.foot} Regimenter binden, ${R.cav} schlagen danach zu` : 'braucht 2 Regimenter Fußvolk und 1 Reiterregiment' }),
    place: 'linie',
    ic: 'b-pincer',
    n: 'Sklavenschild',
    hist: 'Hannibals Kelten und Iberer bei Cannae, die Elite dahinter',
    d: 'Das Fußvolk geht voran und bindet den Feind. Reiterei und Streitwagen warten, bis vorn gekämpft wird – dann fallen sie in Flanke und Rücken.',
    plan: (u, P) => {
      if (P.r === 'cav' || kindOf(u) === 'stoss') return vBind(u, P, 'flank', 'front', P.pick(u, P.eLine.filter(f => !U[f.t].pike)));
      if (isMeleeR(P.r)) return ['line', P.pick(u, P.eLine)];
      return null;
    },
    kind: (u, r) => (r === 'cav' || kindOf(u) === 'stoss' ? 'bind' : isMeleeR(r) ? 'line' : null),
    pre: (u, r) => (r === 'cav' || kindOf(u) === 'stoss' ? STAY : undefined)
  },
  grollschwur: {
    fac: 'zw',
    fit: R => ({ ok: R.foot >= 2, sc: 1.5 + R.foot / 2 + R.rng / 3, why: R.foot >= 2 ? `${R.foot} Regimenter Fußvolk schwören, nicht zu weichen` : 'braucht 2 Regimenter Fußvolk' }),
    place: 'linie',
    ic: 'b-lines',
    n: 'Grollschwur',
    hist: 'Die Schweizer Gewalthaufen bei Sempach 1386',
    d: `Fußvolk und Schützen rücken als geschlossener Block langsam vor; die Schützen schießen im Gehen. Solange ein Regiment noch über ${VSTRAT.groll.hp * 100} % seiner Stärke hat, weicht es nicht.`,
    plan: (u, P) => (isMeleeR(P.r) ? ['slow', P.pick(u, P.eLine)] : P.r === 'shoot' ? ['slow', P.near1(u)] : null),
    kind: (u, r) => (isMeleeR(r) || r === 'shoot' ? 'slow' : null),
    fx: { mor: o => (o.hp >= o.max * VSTRAT.groll.hp ? VSTRAT.groll.mor : 0) }
  },
  lanzenwellen: {
    fac: 'or',
    fit: R => ({ ok: R.cav >= 2, sc: 1.5 + 1.6 * R.cav, why: R.cav >= 2 ? `${R.cav} Reiterregimenter für zwei Wellen` : 'braucht 2 Reiterregimenter' }),
    place: 'linie',
    ic: 'b-wedge',
    n: 'Lanzenwellen',
    hist: 'Die Kreuzritter bei Arsuf 1191',
    d: 'Die Reiterei reitet in zwei Wellen: die erste sofort, die zweite erst, wenn die erste gebunden ist – mit vollem Anlauf in die Lücke. Das Fußvolk folgt langsam.',
    plan: (u, P) => {
      if (P.r === 'cav') {
        lzWave(u, P.us);
        const tg = P.pick(u, P.eLine.filter(f => !U[f.t].pike).length ? P.eLine.filter(f => !U[f.t].pike) : P.eLine);
        return u.wave === 2 ? vBind(u, P, 'brk', 'welle', tg) : ['brk', tg];
      }
      return isMeleeR(P.r) ? ['slow', P.pick(u, P.eLine)] : null;
    },
    kind: (u, r) => {
      if (r === 'cav') {
        const cav = fielded()
          .filter(o => !U[o.t].king && roleOf(o) === 'cav')
          .sort((a, b) => a.pos.x - b.pos.x);
        return cav.indexOf(u) % 2 ? 'bind' : 'brk';
      }
      return isMeleeR(r) ? 'slow' : null;
    },
    pre: (u, r) => (r === 'cav' && lzWave(u, CTX.us || []) === 2 ? STAY : undefined)
  },
  pikeschuss: {
    fac: 'he',
    fit: R => ({ ok: R.pike >= 1 && R.shoot >= 1, sc: 2 + R.pike + R.shoot, why: R.pike >= 1 && R.shoot >= 1 ? `${R.pike} Piken decken ${R.shoot} Schützen` : 'braucht 1 Pikenregiment und 1 Schützenregiment' }),
    place: 'linie',
    ic: 'b-target',
    n: 'Pike und Schuss',
    hist: 'Moritz von Oranien, Nieuwpoort 1600',
    d: `Die Piken rücken langsam vor, die Schützen gehen dahinter mit und schießen Salven: mit eigener Pike in ${VSTRAT.salve.r} Schritt +${VSTRAT.salve.atk} Angriff. Die Reiterei hält die Flügel.`,
    plan: (u, P) => (P.r === 'pike' || P.r === 'shoot' ? ['slow', P.r === 'pike' ? P.pick(u, P.eLine) : P.near1(u)] : P.r === 'cav' ? ['hold', P.near1(u)] : null),
    kind: (u, r) => (r === 'pike' || r === 'shoot' ? 'slow' : r === 'cav' ? 'hold' : null),
    fx: { atk: (u, t, ranged, us) => (ranged && ownNear(us, u, VSTRAT.salve.r, a => roleOf(a) === 'pike') ? VSTRAT.salve.atk : 0) }
  },
  tercio: {
    fac: 'he',
    fit: R => ({ ok: R.pike >= 2, sc: 1.5 + 1.2 * R.pike + R.shoot / 2, why: R.pike >= 2 ? `${R.pike} Pikenblöcke bilden das Tercio` : 'braucht 2 Pikenregimenter' }),
    place: 'linie',
    ic: 'b-spikes',
    n: 'Tercio',
    hist: 'Die spanischen Tercios, Pavia 1525',
    d: `Pikenblöcke und Schützen rücken langsam als Festung vor. Piken und Schützen in ${VSTRAT.tercio.r} Schritt einer Pike lassen sich weder in die Flanke noch in den Rücken fassen. Die Reiterei bleibt dicht beim Block.`,
    plan: (u, P) => (P.r === 'pike' || P.r === 'shoot' || P.r === 'line' ? ['slow', P.r === 'shoot' ? P.near1(u) : P.pick(u, P.eLine)] : P.r === 'cav' ? ['hold', P.near1(u)] : null),
    kind: (u, r) => (r === 'pike' || r === 'shoot' || r === 'line' ? 'slow' : r === 'cav' ? 'hold' : null),
    fx: {
      noFlank: (t, us) => {
        const r = roleOf(t);
        return r === 'pike' || (r === 'shoot' && ownNear(us, t, VSTRAT.tercio.r, a => roleOf(a) === 'pike')) ? 1 : 0;
      }
    }
  },
  waldvor: {
    fac: 'gr',
    fit: R => ({ ok: R.mon >= 1, sc: 1.5 + R.mon + R.rng / 2, why: R.mon >= 1 ? `${R.mon} Baumwesen führen den Wald an` : 'braucht 1 Baumwesen' }),
    place: 'linie',
    ic: 'b-lines',
    n: 'Der Wald rückt vor',
    hist: 'Birnams Wald zieht nach Dunsinane (Macbeth)',
    d: `Baumwesen und Fußvolk gehen langsam voran, die Schützen bleiben stehen, bis vorn gekämpft wird. Wer im Wald oder Totholz steht, schlägt und schießt mit +${VSTRAT.wald.atk} Angriff.`,
    plan: (u, P) => (isMeleeR(P.r) ? ['slow', P.pick(u, P.eLine)] : P.r === 'shoot' ? ['hold', P.near1(u)] : null),
    kind: (u, r) => (isMeleeR(r) ? 'slow' : r === 'shoot' ? 'hold' : null),
    pre: (u, r) => (r === 'shoot' ? STAY : undefined),
    fx: { atk: u => (inForest(u) ? VSTRAT.wald.atk : 0) }
  },
  sumpfflut: {
    fac: 'mb',
    fit: R => ({ ok: R.line >= 2, sc: 1.5 + R.line / 2 + R.mon, why: R.line >= 2 ? `${R.line} Regimenter fluten voran` : 'braucht 2 Regimenter Fußvolk' }),
    place: 'keil',
    ic: 'b-wedge',
    n: 'Flut aus dem Sumpf',
    hist: 'Die Moorbauern der Dithmarscher bei Hemmingstedt 1500',
    d: `Die Masse stürmt zuerst in die Front, die Ungeheuer erst, wenn der Feind gebunden ist. Fällt ein Regiment, schlagen die Nachbarn in ${VSTRAT.flut.r} Schritt ${VSTRAT.flut.t} s lang mit +${VSTRAT.flut.atk} zu.`,
    plan: (u, P) => {
      if (P.r === 'mon') return vBind(u, P, 'brk', 'any', P.near1(u));
      return P.r === 'line' || P.r === 'pike' ? ['line', P.near1(u)] : null;
    },
    kind: (u, r) => (r === 'mon' ? 'bind' : r === 'line' || r === 'pike' ? 'line' : null),
    pre: (u, r) => (r === 'mon' ? STAY : undefined),
    fx: {
      fall: (t, us) =>
        us
          .filter(o => o !== t && o.side === t.side && o.hp > 0 && !U[o.t].king && dist(o, t) <= VSTRAT.flut.r)
          .forEach(o => vRage(o, VSTRAT.flut.t, VSTRAT.flut.atk))
    }
  }
});
