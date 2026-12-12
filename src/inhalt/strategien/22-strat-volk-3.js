/* Autobattler · Strategien an die heutigen Heere (Florens, 12.12., 05:46: „Völker Strategien an neue roster anpassen.
   Magie Strategie hinzufügen.“; claude/rueckmeldung-0251.md).
   · Zweite Strategien für die Völker, die bisher nur eine hatten (Ork-Ritter, Grabhain, Sonnenreich, Moorbrut).
     Gleicher Aufbau wie 22-strat-volk-2.js (fac, fit, pk, setup, spd, mor, kill); die Schlüssel kommen in SV2K.
   · Angepasst in den Volkstabellen: Ork-Lanzenwelle (2 Reiterregimenter statt 2 Fußvolk; Keiler binden, Ritter als
     Welle), Feuer und Pike (Reiterei jagt Schützen, wie im Text), Sklavenschild (Text ohne Wagen, 22-strat-volk-2.js).
   · Arkaner Sturm: allgemeine Strategie für jedes Volk, sobald ein Magier einen Spruch oder Bannstein trägt. */
const SVX3 = {
  gral: { t: 15, spd: 1.15, mor: 15 } /* Gralsritt: Ritter in den ersten 15 s schneller, Mut +15 */,
  ernte: { heil: 0.15 } /* Letzte Ernte: wer vernichtet, heilt 15 % seiner LP */,
  sonne: { mor: 8 } /* Sonnenaufgang: der Feind beginnt mit 8 Moral weniger */,
  schilf: { t: 20, spd: 1.25 } /* Schilfhinterhalt: Plänkler und leichte in den ersten 20 s schneller */,
  arkan: { pause: 0.7, plus: 1 } /* Arkaner Sturm: Pause zwischen Sprüchen × 0,7, ein Wurf mehr */
};
SV2K.push('gralsritt', 'ernte', 'sonnenaufgang', 'schilf');
const sv3Leicht = u => ROLE[u.t] === 'leicht' || ROLE[u.t] === 'plaenkler';
/* Zahl der Regimenter mit Magie-Gegenstand (Spruchrolle oder Bannstein, am Regiment oder an seinem Charakter) */
const sv3Magier = units => units.filter(u => !U[u.t].king && ROLE[u.t] === 'magier' && mgVon(u)).length;

Object.assign(STRAT, {
  gralsritt: {
    fac: 'or',
    ic: 'b-wedge',
    place: 'keil',
    n: 'Gralsritt',
    d: `Alle Ritter reiten sofort an, in den ersten ${SVX3.gral.t} s ${Math.round((SVX3.gral.spd - 1) * 100)} % schneller; ihr Glaube gibt ihnen +${SVX3.gral.mor} auf jede Mutprobe. Das Fußvolk folgt langsam.`,
    fit: R => svOk(R.cav >= 2, 1.5 + 1.3 * R.cav, `${R.cav} Reiterregimenter reiten für den Gral`, 'braucht 2 Reiterregimenter'),
    pk: u => {
      const r = roleOf(u);
      if (r === 'cav') return 'brk';
      return r === 'line' || r === 'pike' ? 'slow' : null;
    },
    spd: u => (CTX.t < SVX3.gral.t && roleOf(u) === 'cav' ? SVX3.gral.spd : 1),
    mor: o => (roleOf(o) === 'cav' ? SVX3.gral.mor : 0)
  },
  ernte: {
    fac: 'gr',
    ic: 'b-swords',
    place: 'linie',
    n: 'Letzte Ernte',
    d: `Dornenkarrees und Speere halten das Totholz, Schnitterinnen und Geisterreiter jagen Schützen, die Krähen fallen hinter die Linie. Wer ein Regiment vernichtet, nährt sich davon und heilt ${SVX3.ernte.heil * 100} % seiner LP.`,
    fit: R => svOk(R.pike >= 1 && R.light >= 2, 1.5 + R.pike + R.light / 2, `${R.pike} Regimenter halten, ${R.light} jagen die Ernte`, 'braucht 1 Karree- oder Speerregiment und 2 leichte oder Flieger'),
    pk: u => {
      const r = roleOf(u);
      if (r === 'pike') return 'hold';
      if (U[u.t].cls === 'fly') return 'deep';
      if (sv3Leicht(u) || r === 'cav') return 'hunt';
      return r === 'line' || r === 'mon' ? 'line' : null;
    },
    kill: src => (src.hp = Math.min(src.max, src.hp + src.max * SVX3.ernte.heil))
  },
  sonnenaufgang: {
    fac: 'sr',
    ic: 'b-target',
    place: 'igel',
    n: 'Sonnenaufgang',
    d: `Spiegel, Geschütze und Schützen feuern sofort, das Fußvolk hält vor ihnen die Linie, Hornechsen und Tempelbullen warten auf den Einbruch. Die Sonne blendet den Feind: er beginnt mit ${SVX3.sonne.mor} Moral weniger.`,
    fit: R => svOk(R.rng >= 2 && R.foot >= 1, 1.5 + R.rng + R.foot / 2, `${R.rng} Regimenter feuern im Licht der Sonne`, 'braucht 2 Geschütz- oder Schützenregimenter und 1 Regiment Fußvolk'),
    pk: u => {
      const r = roleOf(u);
      if (r === 'shoot' || r === 'siege') return 'fire';
      if (r === 'mon' || (r === 'cav' && U[u.t].cls !== 'fly')) return 'welle';
      return r === 'line' || r === 'pike' ? 'hold' : null;
    },
    setup: (us, s) => (CTX.mor[1 - s] -= SVX3.sonne.mor)
  },
  schilf: {
    fac: 'mb',
    ic: 'b-eye',
    place: 'linie',
    n: 'Schilfhinterhalt',
    d: `Schleicher, Blasrohre und leichte Reiter brechen aus dem Schilf und jagen Schützen und Gerät, in den ersten ${SVX3.schilf.t} s ${Math.round((SVX3.schilf.spd - 1) * 100)} % schneller. Mörser und Glocken feuern, die Horden binden die Front, Ungetüme warten auf den Einbruch.`,
    fit: R => svOk(R.light + R.rng >= 2, 1.5 + R.light + R.rng / 2, `${R.light + R.rng} Regimenter lauern im Schilf oder feuern daraus`, 'braucht 2 Plänkler-, leichte oder Fernkampfregimenter'),
    pk: u => {
      const r = roleOf(u);
      if (sv3Leicht(u)) return 'hunt';
      if (r === 'siege' || r === 'shoot') return 'fire';
      if (r === 'mon' || r === 'cav') return 'welle';
      return r === 'line' || r === 'pike' ? 'line' : null;
    },
    spd: u => (CTX.t < SVX3.schilf.t && sv3Leicht(u) ? SVX3.schilf.spd : 1)
  },
  /* allgemein (ohne fac): jedes Volk, sobald ein Magier einen Magie-Gegenstand trägt */
  arkan: {
    fit: () => ({ ok: false, sc: 0, why: 'braucht einen Magier mit Spruchrolle oder Bannstein' }),
    place: 'linie',
    ic: 'b-spark',
    n: 'Arkaner Sturm',
    d: `Das Fußvolk rückt langsam vor und deckt die Magier, Schützen schießen. Die Magier zaubern schneller (Pause × ${SVX3.arkan.pause}) und einmal öfter.`,
    pk: u => {
      const r = roleOf(u);
      if (ROLE[u.t] === 'magier') return null; /* Rolle nach dem Spruch (22-magier-rolle.js) */
      if (r === 'shoot' || r === 'siege') return 'fire';
      return r === 'line' || r === 'pike' ? 'slow' : null;
    }
  }
});
{
  /* Arkaner Sturm passt erst mit Magier und Gegenstand (die allgemeine Passung kennt keine Gegenstände) */
  stratFit = huelle('stratFit', stratFit, function (weiter, k, units) {
    if (k !== 'arkan') return weiter(k, units);
    const n = sv3Magier(units);
    return n ? { ok: true, sc: 1.5 + n, why: `${n} Magier ${n > 1 ? 'tragen' : 'trägt'} Sprüche oder Bannsteine` } : weiter(k, units);
  });
  /* Arkaner Sturm in der Schlacht: kürzere Pause (pf in MAGIE.pause), ein Wurf mehr */
  simSetup = huelle('simSetup', simSetup, function (weiter, us, opt) {
    weiter(us, opt);
    if (!CTX.form) return;
    for (const o of us)
      if (o.mags && CTX.form[o.side] === 'arkan')
        for (const M of o.mags) {
          M.pf = SVX3.arkan.pause;
          if (M.art !== 'wesen') M.left += SVX3.arkan.plus;
        }
  });
}

/* Schaubilder (in SBILDV, 42-strat-bild.js übernimmt sie) */
const sv3Stern = (x, y) => `<circle cx="${x}" cy="${y}" r="3" class="sbk"/>`;
Object.assign(SBILDV, {
  /* alle Ritter reiten sofort, Fußvolk folgt langsam */
  gralsritt: () =>
    [26, 50, 74].map(x => SB.cav(x, 40) + SB.arr(x, 37, x, 16)).join('') +
    [38, 62].map(x => SB.ft(x, 54) + SB.arr(x, 51, x, 45, ' sbs2')).join(''),
  /* Karrees halten, Leichte jagen Schützen über die Flügel, Krähen hinter die Linie */
  ernte: () =>
    [38, 62].map(x => sv2Sq(x, 44) + SB.bar(x, 37, 12)).join('') +
    SB.cav(14, 50) + SB.arc(14, 47, 4, 26, 12, 13) +
    SB.cav(86, 50) + SB.arc(86, 47, 96, 26, 88, 13) +
    SB.cav(50, 56) + SB.arc(50, 53, 50, 0, 50, 4),
  /* Schützen feuern sofort, Fußvolk hält davor, Ungeheuer warten; die Sonne */
  sonnenaufgang: () =>
    [36, 64].map(x => SB.ft(x, 38) + SB.bar(x, 34)).join('') +
    [22, 50, 78].map(x => SB.sh(x, 50) + SB.shot(x, 47, x, 15)).join('') +
    SB.cav(50, 58) + SB.bar(50, 55, 9) + sv3Stern(90, 56),
  /* Leichte brechen über die Flügel auf Schützen, Horden binden vorn */
  schilf: () =>
    [38, 62].map(x => SB.ft(x, 40) + SB.arr(x, 37, x, 17)).join('') +
    SB.sh(14, 46) + SB.arc(14, 43, 2, 24, 12, 13) +
    SB.sh(86, 46) + SB.arc(86, 43, 98, 24, 88, 13) +
    SB.sh(50, 56) + SB.shot(50, 53, 50, 15),
  /* Fußvolk deckt, Magier zaubern aus der zweiten Reihe */
  arkan: () =>
    [32, 50, 68].map(x => SB.ft(x, 38) + SB.arr(x, 35, x, 28, ' sbs2')).join('') +
    [41, 59].map(x => sv3Stern(x, 52) + SB.shot(x, 49, x + (x < 50 ? -6 : 6), 14)).join('')
});
