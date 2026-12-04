/* Völkerstrategien, zweite Reihe (Florens, 4.12., Multiple-Choice „Alle 7 einbauen“: die sieben Vorschläge aus dem
   Chat „Reiter/Bewegung“ zusätzlich zu den acht aus 22-volk-strat.js; claude/strategien-volk.md).
   Gleicher Aufbau wie dort (plan, kind, pre, fx – Beschreibung am Kopf von 22-volk-strat.js), dazu zwei Haken:
     fx.spd(u)        → Tempo-Zuschlag als Anteil (0,2 = 20 % schneller), abgefragt in spF (20-world.js)
     fx.setup(us, s)  → einmal vor der Schlacht für Seite s (Munition, Moral, Standhaftigkeit; simSetup in 21-combat.js)
   Warten bis zur Bindung: Aufgabe „bind“ aus 22-volk-strat.js mit Bedingung „spaet“ – ein eigenes Regiment steht im
   Nahkampf oder VSTRAT2.wartT Sekunden sind vorbei.
   Rollen für die Passung (stratRoles, 13-tactics.js): fly, horde, elite, light zusätzlich. */

/* Stellschrauben */
const VSTRAT2 = {
  wartT: 25 /* spätestens dann brechen Wartende los */,
  jagd: { t: 20, spd: 0.2 } /* Wilde Jagd: Bestien und Reiter in den ersten 20 s 20 % schneller */,
  ueberfall: { t: 15, spd: 0.15 } /* Blitzüberfall: das ganze Heer in den ersten 15 s 15 % schneller */,
  wall: { am: 1.25 } /* Eisenwall: Schützen und Geschütze 25 % mehr Munition */,
  hammer: { mor: 5 } /* Hammerschlag: +5 Moral */,
  wuchern: { ld: 1 } /* Unaufhaltsames Wuchern: Fußvolk +1 Standhaftigkeit */
};
VREL.spaet = (u, us) => ownPinned(us, u.side) || (CTX && CTX.t >= VSTRAT2.wartT);
const isFoot2 = r => r === 'line' || r === 'pike';
const isElite2 = u => ['schwer', 'linie', 'monster', 'reiter'].includes(ROLE[u.t]);
/* Jäger und Heiler behalten ihre eigene Aufgabe */
const vOwn = u => isHunter(u) || kindOf(u) === 'heil';
/* Ziel zum Durchbrechen: besonderes Ziel der Einheit oder die Feindlinie */
const vBrkT = (u, P) => kindTarget(u, P.foes, P.us) || P.pick(u, P.eLine);

Object.assign(STRAT, {
  wildjagd: {
    fac: 'ba',
    fit: R => ({ ok: R.mon + R.cav >= 2, sc: 2 + R.mon + R.cav, why: R.mon + R.cav >= 2 ? `${R.mon + R.cav} Bestien und Reiter für die Vorhut` : 'braucht 2 Bestien- oder Reiterregimenter' }),
    place: 'linie',
    ic: 'u-wolf',
    n: 'Wilde Jagd',
    d: `Bestien und Reiterei stürmen voraus und reißen Lücken, das Fußvolk folgt langsam. Die Vorhut ist in den ersten ${VSTRAT2.jagd.t} s um ${VSTRAT2.jagd.spd * 100} % schneller.`,
    plan: (u, P) => (vOwn(u) ? null : P.r === 'mon' || P.r === 'cav' ? ['brk', vBrkT(u, P)] : isFoot2(P.r) ? ['slow', P.pick(u, P.eLine)] : null),
    kind: (u, r) => (r === 'mon' || r === 'cav' ? 'brk' : isFoot2(r) ? 'slow' : null),
    fx: { spd: u => (CTX.t < VSTRAT2.jagd.t && ['mon', 'cav'].includes(roleOf(u)) ? VSTRAT2.jagd.spd : 0) }
  },
  ueberfall: {
    fac: 'de',
    fit: R => ({ ok: R.cav + R.light >= 2, sc: 2 + R.cav + R.light / 2, why: R.cav + R.light >= 2 ? `${R.cav + R.light} schnelle Regimenter für den Überfall` : 'braucht 2 Reiter-, Flieger- oder leichte Regimenter' }),
    place: 'linie',
    ic: 'b-eye',
    n: 'Blitzüberfall',
    d: `Reiter und leichte Truppen fallen sofort über Schützen und Gerät her, das Fußvolk greift ohne Zögern an. Das ganze Heer ist in den ersten ${VSTRAT2.ueberfall.t} s um ${VSTRAT2.ueberfall.spd * 100} % schneller.`,
    plan: (u, P) => {
      if (vOwn(u)) return null;
      if (P.r === 'cav' || (P.r === 'skir' && ROLE[u.t] === 'leicht')) return ['hunt', P.pick(u, P.eRng.length ? P.eRng : P.eLine)];
      return P.melee ? ['line', P.pick(u, P.eLine)] : null;
    },
    kind: (u, r) => (r === 'cav' || (r === 'skir' && ROLE[u.t] === 'leicht') ? 'hunt' : isFoot2(r) || r === 'mon' ? 'line' : null),
    fx: { spd: () => (CTX.t < VSTRAT2.ueberfall.t ? VSTRAT2.ueberfall.spd : 0) }
  },
  eisenwall: {
    fac: 'zw',
    fit: R => ({ ok: R.rng >= 2 && R.line + R.pike >= 2, sc: 2 + R.rng + (R.line + R.pike) / 2, why: R.rng >= 2 && R.line + R.pike >= 2 ? `${R.line + R.pike} Regimenter Fußvolk decken ${R.rng} Schützen und Geschütze` : 'braucht 2 Schützen- oder Geschützregimenter und 2 Regimenter Fußvolk' }),
    place: 'igel',
    ic: 'b-shield',
    n: 'Eisenwall',
    d: `Das Fußvolk steht als Mauer vor Schützen und Geschützen. Reiterei und Ungetüme warten, bis der Feind an der Mauer kämpft (spätestens ${VSTRAT2.wartT} s), und brechen dann ein. Schützen und Geschütze haben ${Math.round((VSTRAT2.wall.am - 1) * 100)} % mehr Munition.`,
    plan: (u, P) => (vOwn(u) ? null : isFoot2(P.r) ? ['hold', P.pick(u, P.eLine)] : P.r === 'cav' || P.r === 'mon' ? vBind(u, P, 'brk', 'spaet', vBrkT(u, P)) : null),
    kind: (u, r) => (isFoot2(r) ? 'hold' : r === 'cav' || r === 'mon' ? 'bind' : null),
    pre: (u, r) => (r === 'cav' || r === 'mon' ? STAY : undefined),
    fx: {
      setup: (us, s) =>
        us.forEach(o => {
          if (o.side === s && o.am0 > 0) {
            o.am0 = Math.round(o.am0 * VSTRAT2.wall.am);
            o.am = Math.round(o.am * VSTRAT2.wall.am);
          }
        })
    }
  },
  /* Vorschlag hieß „Lanzenwelle“ – umbenannt, weil die Orks schon „Lanzenwellen“ haben */
  hammerschlag: {
    fac: 'or',
    fit: R => ({ ok: R.cav >= 1 && R.line + R.pike >= 2, sc: 2 + 1.5 * R.cav + (R.line + R.pike) / 2, why: R.cav >= 1 && R.line + R.pike >= 2 ? `${R.line + R.pike} Regimenter Fußvolk binden, ${R.cav} Reiterregiment${R.cav > 1 ? 'er brechen' : ' bricht'} ein` : 'braucht 1 Reiterregiment und 2 Regimenter Fußvolk' }),
    place: 'linie',
    ic: 'b-wedge',
    n: 'Hammerschlag',
    d: `Das Fußvolk greift an und bindet den Feind, die Reiter warten dahinter, bis vorn gekämpft wird (spätestens ${VSTRAT2.wartT} s), und reiten dann hinein. +${VSTRAT2.hammer.mor} Moral.`,
    plan: (u, P) => (vOwn(u) ? null : P.r === 'cav' ? vBind(u, P, 'brk', 'spaet', vBrkT(u, P)) : isFoot2(P.r) ? ['line', P.pick(u, P.eLine)] : null),
    kind: (u, r) => (r === 'cav' ? 'bind' : isFoot2(r) ? 'line' : null),
    pre: (u, r) => (r === 'cav' ? STAY : undefined),
    fx: { setup: (us, s) => (CTX.mor[s] += VSTRAT2.hammer.mor) }
  },
  /* Vorschlag hieß „Feuer und Pike“ – umbenannt und anders gebaut, weil die Hochelfen schon „Pike und Schuss“ haben:
     hier rückt niemand vor, die Schützen weichen schießend zurück */
  pfeilschleier: {
    fac: 'he',
    fit: R => ({ ok: R.pike >= 1 && R.shoot >= 2, sc: 1.5 + R.pike / 2 + R.shoot, why: R.pike >= 1 && R.shoot >= 2 ? `${R.pike} Pikenregiment${R.pike > 1 ? 'er schirmen' : ' schirmt'} ${R.shoot} Schützen ab` : 'braucht 1 Pikenregiment und 2 Schützenregimenter' }),
    place: 'linie',
    ic: 'b-grid',
    n: 'Schleier der Pfeile',
    d: 'Die Piken halten als Schirm, die Schützen schießen und weichen zurück, sobald der Feind herankommt. Die Reiterei jagt die feindlichen Schützen.',
    plan: (u, P) => {
      if (vOwn(u)) return null;
      if (P.r === 'shoot') return ['kite', P.near1(u)];
      if (P.r === 'pike' || P.r === 'line') return ['hold', P.pick(u, P.eLine)];
      return P.r === 'cav' ? ['hunt', P.pick(u, P.eRng.length ? P.eRng : P.eLine)] : null;
    },
    kind: (u, r) => (r === 'shoot' ? 'kite' : isFoot2(r) ? 'hold' : r === 'cav' ? 'hunt' : null)
  },
  wuchern: {
    fac: 'gr',
    fit: R => ({ ok: R.line + R.pike >= 3, sc: 1.5 + (R.line + R.pike) / 2 + R.mon, why: R.line + R.pike >= 3 ? `${R.line + R.pike} Regimenter Fußvolk wachsen auf den Feind zu` : 'braucht 3 Regimenter Fußvolk' }),
    place: 'linie',
    ic: 'u-leafstaff',
    n: 'Unaufhaltsames Wuchern',
    d: `Das Fußvolk rückt ohne Halt langsam vor, Ungetüme brechen durch, Flieger fallen hinter die feindliche Linie. Das Fußvolk ist standhafter (+${VSTRAT2.wuchern.ld}).`,
    plan: (u, P) => {
      if (vOwn(u)) return null;
      if (isFoot2(P.r)) return ['slow', P.pick(u, P.eLine)];
      if (P.r === 'mon') return ['brk', vBrkT(u, P)];
      return U[u.t].cls === 'fly' ? ['deep', vBrkT(u, P)] : null;
    },
    kind: (u, r) => (isFoot2(r) ? 'slow' : r === 'mon' ? 'brk' : U[u.t].cls === 'fly' ? 'deep' : null),
    fx: {
      setup: (us, s) =>
        us.forEach(o => {
          if (o.side === s && !U[o.t].king && isFoot2(roleOf(o))) o.ld = (o.ld || 0) + VSTRAT2.wuchern.ld;
        })
    }
  },
  /* Vorschlag hieß „Rattenflut“ – umbenannt, weil der Krötenthron schon Rattenfluten ruft */
  hordevoran: {
    fac: 'mb',
    fit: R => ({ ok: R.horde >= 1 && R.elite >= 1, sc: 2 + R.horde + R.elite / 2, why: R.horde >= 1 && R.elite >= 1 ? `${R.horde} Horde${R.horde > 1 ? 'n binden' : ' bindet'}, ${R.elite} Kernregiment${R.elite > 1 ? 'er schlagen' : ' schlägt'} zu` : 'braucht 1 Horde und 1 Kernregiment (Schwere, Linie, Ungetüm oder Reiterei)' }),
    place: 'linie',
    ic: 'b-flag',
    n: 'Horde voran',
    d: `Die Horden stürmen sofort auf den nächsten Feind, die Kerntruppen warten, bis er gebunden ist (spätestens ${VSTRAT2.wartT} s), und fallen dann über ihn her.`,
    plan: (u, P) => {
      if (vOwn(u)) return null;
      if (ROLE[u.t] === 'horde') return ['line', P.near1(u)];
      return isElite2(u) ? vBind(u, P, 'brk', 'spaet', vBrkT(u, P)) : null;
    },
    kind: u => (ROLE[u.t] === 'horde' ? 'line' : isElite2(u) ? 'bind' : null),
    pre: u => (isElite2(u) ? STAY : undefined)
  }
});
