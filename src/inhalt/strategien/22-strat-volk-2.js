/* Autobattler · Zweite Strategien der Völker (Florens, 4.12., 05:29: „Neue Strategien, völkerspezifisch“; Multiple-Choice
   „alle Vorschläge“ und „Hochelfen: Tercio“; 05:52: mit 22-strat-volk.js zusammenführen – „Seiner als Basis, meine Extras
   drauf“; claude/voelker-strategien.md, claude/strategien-volk.md).
   Baut auf 22-strat-volk.js auf (Felder fac, fit, pk, setup, spd; Aufgabe „welle“; Schaubilder in SBILDV) und ergänzt drei Felder:
     kill(src, t)  – das Regiment src hat ein feindliches Regiment vernichtet
     mor(o, why)   – Zuschlag auf die Mutprobe des Regiments o
     sq(t, us)     – das Regiment t zählt im Nahkampf als Karree (keine Flanke, kein Rücken, halber Sturmangriff)
   Hüllen um morTest, hurt und hitMods (21-combat.js); greifen nur bei Strategien mit diesen Feldern. */
const SVX2 = {
  rausch: { t: 10, atk: 1, mor: 20 } /* Blutrausch: nach einer Vernichtung 10 s +1 Angriff, besteht jede Mutprobe */,
  groll: { hp: 0.5, mor: 20 } /* Grollschwur: über halben LP besteht jede Mutprobe */,
  tercio: { r: 10 } /* Tercio: Piken und Schützen in 10 Schritt einer Pike stehen als Karree */
};
/* Raserei wie beim Wuttrank (rageT/rageV in 21-combat.js): läuft sie noch, zählt der höhere Wert */
const sv2Rage = (o, t, v) => {
  o.rageV = o.rageT > CTX.t ? Math.max(o.rageV || 0, v) : v;
  o.rageT = Math.max(o.rageT || 0, CTX.t + t);
};
/* Schlüssel der zweiten Strategien (Tests: 22-strat-volk.js zählt nur die ersten) */
const SV2K = ['blutrausch', 'sklavenschild', 'grollschwur', 'tercio'];
const sv2Pike = (us, o) =>
  us.some(a => a !== o && a.side === o.side && a.hp > 0 && roleOf(a) === 'pike' && dist(a, o) <= SVX2.tercio.r);

Object.assign(STRAT, {
  blutrausch: {
    fac: 'ba',
    ic: 'b-wedge',
    place: 'keil',
    n: 'Blutrausch',
    d: `Alle stürmen sofort auf den nächsten Feind. Wer ein Regiment vernichtet, wird ${SVX2.rausch.t} s rasend: +${SVX2.rausch.atk} Angriff, und er flieht nicht.`,
    fit: R => svOk(R.n - R.rng >= R.n / 2, 2 + (R.n - R.rng) / R.n, `${R.n - R.rng} von ${R.n} Regimentern dürsten nach Blut`, 'braucht überwiegend Nahkämpfer'),
    pk: u => {
      const r = roleOf(u);
      return r === 'cav' ? 'brk' : svMelee(r) ? 'line' : null;
    },
    kill: src => sv2Rage(src, SVX2.rausch.t, SVX2.rausch.atk),
    mor: o => (o.rageT > CTX.t ? SVX2.rausch.mor : 0)
  },
  sklavenschild: {
    fac: 'de',
    ic: 'b-pincer',
    place: 'linie',
    n: 'Sklavenschild',
    d: 'Das Fußvolk geht voran und bindet den Feind. Reiterei, Minotauren und Bronzestiere warten dahinter, bis vorn gekämpft wird – dann fallen sie über die gebundenen Feinde her.',
    fit: R => svOk(R.foot >= 2 && R.cav + R.mon >= 1, 2 + R.cav + R.mon + R.foot / 3, `${R.foot} Regimenter binden, ${R.cav + R.mon} schlagen danach zu`, 'braucht 2 Regimenter Fußvolk und 1 Reiter- oder Ungeheuerregiment'),
    pk: u => {
      const r = roleOf(u);
      if (r === 'cav' || r === 'mon' || kindOf(u) === 'stoss') return 'welle';
      return r === 'line' || r === 'pike' ? 'line' : null;
    }
  },
  grollschwur: {
    fac: 'zw',
    ic: 'b-lines',
    place: 'linie',
    n: 'Grollschwur',
    d: `Fußvolk und Schützen rücken als geschlossener Block langsam vor; die Schützen schießen im Gehen. Solange ein Regiment noch über ${SVX2.groll.hp * 100} % seiner Stärke hat, weicht es nicht.`,
    fit: R => svOk(R.foot >= 2, 1.5 + R.foot / 2 + R.rng / 3, `${R.foot} Regimenter Fußvolk schwören, nicht zu weichen`, 'braucht 2 Regimenter Fußvolk'),
    pk: u => {
      const r = roleOf(u);
      return r === 'line' || r === 'pike' || r === 'shoot' ? 'slow' : null;
    },
    mor: o => (o.hp >= o.max * SVX2.groll.hp ? SVX2.groll.mor : 0)
  },
  tercio: {
    fac: 'he',
    ic: 'b-spikes',
    place: 'linie',
    n: 'Tercio',
    d: `Pikenblöcke, Fußvolk und Schützen rücken langsam als Festung vor. Piken und Schützen in ${SVX2.tercio.r} Schritt einer Pike stehen wie ein Karree: keine Flanke, kein Rücken, Sturmangriffe nur halb. Die Reiterei bleibt beim Block.`,
    fit: R => svOk(R.pike >= 2, 1.5 + 1.2 * R.pike + R.shoot / 2, `${R.pike} Pikenblöcke bilden das Tercio`, 'braucht 2 Piken- oder Karreeregimenter'),
    pk: u => {
      const r = roleOf(u);
      if (r === 'pike' || r === 'line' || r === 'shoot') return 'slow';
      return r === 'cav' ? 'hold' : null;
    },
    sq: (t, us) => {
      const r = roleOf(t);
      return r === 'pike' || (r === 'shoot' && sv2Pike(us, t));
    }
  }
});

/* Strategie einer Seite in der Schlacht, wenn sie das Feld k hat */
const sv2F = (side, k) => {
  const F = SVX.on && CTX && CTX.form && STRAT[CTX.form[side]];
  return F && F.fac && F[k] ? F : null;
};
{
  /* Mutprobe: xm wird abgezogen – ein Zuschlag geht also als negativer Wert hinein */
  morTest = huelle('morTest', morTest, function (weiter, o, us, why, xm) {
    const F = o && sv2F(o.side, 'mor'),
      b = F ? F.mor(o, why) : 0;
    return weiter(o, us, why, b ? (xm || 0) - b : xm);
  });
  /* Vernichtung durch ein Regiment der Seite */
  hurt = huelle('hurt', hurt, function (weiter, t, v, us, src) {
    const alive = t.hp > 0,
      r = weiter(t, v, us, src);
    if (alive && t.hp <= 0 && src && src.side !== t.side && !UB(t).king) {
      const F = sv2F(src.side, 'kill');
      if (F) F.kill(src, t);
    }
    return r;
  });
  /* als Karree stehen: nur für diesen Treffer */
  hitMods = huelle('hitMods', hitMods, function (weiter, u, t, us, B, T, ranged, ev, a) {
    const F = !ranged && t.fm !== 'square' && sv2F(t.side, 'sq');
    if (!F || !F.sq(t, us)) return weiter(u, t, us, B, T, ranged, ev, a);
    const fm = t.fm;
    t.fm = 'square';
    try {
      return weiter(u, t, us, B, T, ranged, ev, a);
    } finally {
      t.fm = fm;
    }
  });
}

/* Schaubilder (in SBILDV, 42-strat-bild.js übernimmt sie; SB erst beim Zeichnen) */
const sv2Spark = (x, y) =>
  `<path d="M${x} ${y - 3}L${x + 1} ${y - 0.8}L${x + 3} ${y}L${x + 1} ${y + 0.8}L${x} ${y + 3}L${x - 1} ${y + 0.8}L${x - 3} ${y}L${x - 1} ${y - 0.8}Z" class="sbk"/>`;
const sv2Sq = (x, y) => `<rect x="${x - 6}" y="${y - 5}" width="12" height="10" class="sbu"/>`;
Object.assign(SBILDV, {
  /* alle stürmen, wer vernichtet, rast (Funken) */
  blutrausch: () =>
    SB.ft(30, 44) + SB.arr(30, 41, 34, 16) + sv2Spark(40, 30) +
    SB.ft(50, 40) + SB.arr(50, 37, 50, 16) +
    SB.ft(70, 46) + SB.arr(70, 43, 66, 16) + sv2Spark(60, 26) +
    SB.cav(14, 50) + SB.arr(14, 47, 18, 16) +
    SB.cav(86, 50) + SB.arr(86, 47, 82, 16),
  /* Fußvolk bindet vorn, Reiterei wartet und fällt dann in die Flanken */
  sklavenschild: () =>
    [32, 50, 68].map(x => SB.ft(x, 40) + SB.arr(x, 37, x, 17)).join('') +
    SB.cav(14, 54) + SB.bar(14, 50, 9) + SB.arc(10, 51, -2, 20, 10, 8) +
    SB.cav(86, 54) + SB.bar(86, 50, 9) + SB.arc(90, 51, 102, 20, 90, 8),
  /* geschlossener Block, langsam, Schützen schießen im Gehen */
  grollschwur: () =>
    [36, 50, 64].map(x => SB.ft(x, 42) + SB.ft(x, 48) + SB.arr(x, 39, x, 31, ' sbs2')).join('') +
    [22, 78].map(x => SB.sh(x, 45) + SB.shot(x, 42, x < 50 ? 30 : 70, 15) + SB.arr(x, 41, x, 35, ' sbs2')).join(''),
  /* Pikenvierecke mit Schützen an den Ecken rücken als Festung vor, Reiterei bleibt beim Block */
  tercio: () =>
    [32, 68]
      .map(
        x =>
          sv2Sq(x, 44) +
          SB.arr(x, 38, x, 28, ' sbs2') +
          [[-8, -6], [8, -6], [-8, 6], [8, 6]].map(([dx, dy]) => `<rect x="${x + dx - 2}" y="${44 + dy - 1.5}" width="4" height="3" class="sbu sbs"/>`).join('') +
          SB.shot(x - 8, 37, x - 10, 15) +
          SB.shot(x + 8, 37, x + 10, 15)
      )
      .join('') +
    SB.cav(50, 54) + SB.bar(50, 50, 9)
});
