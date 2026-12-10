/* Autobattler · Formationen der Regimenter, Merkmale der Einheiten, Aufklärer, Strategien des Generals, Aufklärung */
/* Formationen: fest im Einheitenprofil (fmOf), keine Wahl im Spiel – wie im Tabletop steht jede Truppe in ihrer Ordnung */
const FM = {
  line: { n: 'Linie', d: 'Gewöhnliche Schlachtreihe in Gliedern.' },
  wedge: {
    n: 'Keil',
    ic: 'b-wedge',
    d: 'Schwere Reiterei, Spitze voran: Sturmangriff +0,4 stärker, aber Treffer in die Flanke +25 %.'
  },
  square: {
    n: 'Karree',
    ic: 'b-grid',
    d: 'Nach allen Seiten gedeckt: keine Flanke, kein Rücken, Sturmangriffe nur halb so wuchtig; aber nur 60 % Tempo und Beschuss +20 %.'
  },
  skirm: {
    n: 'Plänkler',
    d: 'Locker verstreut: Fernkampfschaden −40 %, aber Nahkampfschaden +25 % und Dichte −2.'
  },
  tight: {
    n: 'Schildwall',
    ic: 'b-shield',
    d: 'Schilde dicht an dicht: Fernkampfschaden −40 %, Dichte +1, aber nur 70 % Tempo.'
  },
  horde: {
    n: 'Horde',
    d: 'Viele schwache Kämpfer in einer tiefen Masse: Standhaftigkeit +1.'
  }
};
/* Tempo je Formation */
const FMSPD = { tight: 0.7, square: 0.6 };
/* Merkmale der Einheiten (meta an der Einheit): recon = Aufklärer (darf ins Vorfeld), drill = geübter im Manövrieren
   (setDens). Die übrigen Namen (loot, hunt, morale, camp, scent, siege, weather, burn …) stammen vom Tross, der am 5.12.
   entfernt wurde (Florens: „raus“); sie haben keine Wirkung mehr. */
/* Aufklärer (Einheiten mit dem Merkmal recon) dürfen SCOUT_Y Schritt vor dem Aufstellungsstreifen stehen.
   zoneY = vorderste erlaubte Linie (Mitte der Einheit kommt F.d / 2 dahinter). */
const SCOUT_Y = 15,
  isScout = t => !!U[t] && !U[t].king && (U[t].meta || []).includes('recon'),
  zoneY = t => (U[t].king ? ZC : isScout(t) ? ZY - SCOUT_Y : ZY);
/* Strategien des Generals. place = Aufstellung (formPos). Die Strategie bestimmt, welche Aufgaben der General im Kampf
   verteilt (22-command.js). Dazu je Volk eine eigene (Feld fac, 22-strat-volk.js). Die Karten nennen keine historischen
   Schlachten mehr (Florens, 4.12.: „Im UI die Referenz zur echten Schlacht rausnehmen“). */
const STRAT = {
  linie: {
    fit: () => ({ ok: true, sc: 1, why: 'passt zu jedem Heer' }),
    place: 'linie',
    ic: 'b-lines',
    n: 'Schlachtreihe',
    d: 'Linie gegen Linie: Fußvolk bindet die feindliche Front, Reiterei jagt Schützen oder greift in die Flanke, Schützen halten Feuerstellung. +10 Moral.'
  },
  sturm: {
    fit: R => ({ ok: R.melee * 2 >= R.n, sc: 2 + R.melee / R.n + (R.rng ? 0 : 1), why: R.melee * 2 >= R.n ? `${R.melee} von ${R.n} Regimentern sind Nahkämpfer` : 'braucht überwiegend Nahkämpfer' }),
    place: 'keil',
    ic: 'b-wedge',
    n: 'Ansturm',
    d: 'Alles stürmt sofort auf den nächsten Feind, ohne Rücksicht auf die Ordnung. +1 Angriff in den ersten 20 s.'
  },
  stellung: {
    fit: R => ({ ok: R.rng >= 2, sc: 1.5 + R.rng, why: R.rng >= 2 ? `${R.rng} Regimenter schießen – lass den Feind kommen` : 'braucht 2 Schützen- oder Geschützregimenter' }),
    place: 'igel',
    ic: 'b-spikes',
    n: 'Feste Stellung',
    d: 'Alle halten ihre Stellung und lassen den Feind kommen. Schützen schießen, Nahkämpfer greifen nur an, wer bis auf 18 Schritt heranrückt. Die Regimenter brechen nicht aus, um Schützen zu jagen – Beschuss im Stillstand kostet deshalb Moral. Gegenmittel: Zermürben.'
  },
  amboss: {
    fit: R => ({ ok: R.cav >= 1 && R.foot >= 2, sc: 2 + R.cav + R.foot / 2, why: R.cav >= 1 && R.foot >= 2 ? `${R.foot} Regimenter Fußvolk halten, ${R.cav} ${R.cav > 1 ? 'Reiterregimenter schlagen' : 'Reiterregiment schlägt'} zu` : 'braucht 1 Reiterregiment und 2 Regimenter Fußvolk' }),
    place: 'hammer',
    ic: 'b-pincer',
    n: 'Hammer und Amboss',
    d: 'Das Fußvolk hält die Mitte (Amboss), die Reiterei schlägt in Flanke und Rücken (Hammer). Flankenangriffe ×1,75.'
  },
  schief: {
    fit: R => ({ ok: R.melee >= 3, sc: 1.5 + R.melee / 2, why: R.melee >= 3 ? `${R.melee} Nahkämpfer: genug für einen starken Flügel` : 'braucht 3 Nahkampfregimenter' }),
    place: 'linie',
    ic: 'b-wedge',
    n: 'Schiefe Schlachtordnung',
    d: 'Der stärkere Flügel greift zuerst an, der schwächere folgt gestaffelt und langsam nach.'
  },
  umfassung: {
    fit: R => ({ ok: R.cav >= 2, sc: 1 + 1.5 * R.cav, why: R.cav >= 2 ? `${R.cav} Reiterregimenter für beide Flügel` : 'braucht 2 Reiterregimenter' }),
    place: 'linie',
    ic: 'b-pincer',
    n: 'Doppelte Umfassung',
    d: 'Die Mitte rückt langsam vor und bindet, die Flügel ziehen außen herum und fassen den Gegner von beiden Seiten.'
  },
  zermuerben: {
    fit: R => ({ ok: R.rng >= 2 && R.melee >= 1, sc: 1 + R.rng + (R.melee ? 0.5 : 0), why: R.rng >= 2 && R.melee >= 1 ? `${R.rng} Regimenter schießen den Feind mürbe` : 'braucht 2 Schützenregimenter und 1 Nahkämpfer' }),
    place: 'linie',
    ic: 'b-target',
    n: 'Zermürben',
    d: 'Schützen halten Abstand und weichen vor Nahkämpfern zurück, Reiterei jagt Schützen. Das Fußvolk wartet, bis der Gegner unter 75 % Stärke ist, dann greift es an.'
  }
};
/* Passt die Strategie zum Heer? R = Zahl der Regimenter je Rolle (stratRoles); fit liefert { ok, sc, why }:
   ok = wählbar, sc = wie gut sie passt (für die Empfehlung), why = Begründung bzw. was fehlt.
   Die Stufe des Generals schaltet nichts frei – sie macht ihn schneller (Befehle, Nachsteuern; 22-command.js). */
function stratRoles(units) {
  const R = { n: 0, melee: 0, foot: 0, cav: 0, rng: 0 };
  for (const u of units) {
    if (U[u.t].king) continue;
    const r = roleOf(u);
    R.n++;
    if (r === 'cav') R.cav++;
    /* Fernkampf zählt nur, wer wirklich schießt – Heiler und Seher (Rolle Schützen, ohne Reichweite) bleiben zwar
       hinten, tragen eine Feste Stellung aber nicht (Fehlerrunde 10.12.: Stellung mit 1 Schützen und 2 Sehern gegen
       eine Linie, die das Lager hütet – kein Treffer in 60 s) */
    const B = U[u.t];
    if ((r === 'shoot' || r === 'siege' || r === 'skir') && (B.rng || B.line || B.hail || r === 'siege')) R.rng++;
    else if (r !== 'shoot') R.melee++;
    if (r === 'line' || r === 'pike' || r === 'mon') R.foot++;
  }
  return R;
}
/* als Funktion (nicht const): 22-strat-volk.js hüllt sie für die Strategien der Völker ein */
function stratFit(k, units) {
  return units.filter(u => !U[u.t].king).length ? STRAT[k].fit(stratRoles(units)) : { ok: k === 'linie', sc: 0, why: 'stell zuerst Regimenter auf' };
}
/* die bis zu drei am besten passenden Strategien */
const stratBest = units =>
    Object.keys(STRAT)
      .map(k => [k, stratFit(k, units)])
      .filter(x => x[1].ok)
      .sort((a, b) => b[1].sc - a[1].sc)
      .slice(0, 3)
      .map(x => x[0]);

/* Stufe des Generals auf dem Feld (oder im Stab ohne Regiment); 0 = keiner da */
const genOnField = () =>
    genLv(
      S.units.filter(u => u.pos),
      S.chr || []
    ),
  /* General vorhanden, aber sein Regiment steht in der Reserve */
  genRes = () => !genOnField() && genLv(S.units, S.chr || []) > 0,
  genResTxt = () =>
    `Dein General (${(u => (u ? CHR[u.ch.c].n : genName(S.fac)))(S.units.find(u => u.ch && CHR[u.ch.c].gen))}) steht mit dem eigenen Regiment in der Reserve – stell es auf, sonst gilt der General als abwesend.`;
