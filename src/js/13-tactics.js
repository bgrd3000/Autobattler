/* Autobattler · Formationen der Regimenter, Tross (META: Heeresvorteile mit Stufen), Formationen und Strategien des Generals, Aufklärung */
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
/* Tross: Vorteile fürs ganze Heer. Jedes aufgestellte Regiment bringt seinen Vorteil mit; gleiche Vorteile sammeln sich:
   1 / 3 / 5 Regimenter (TROSS_LV) = Stufe I / II / III. t = Wirkung je Stufe.
   VORERST ABGESCHALTET (TROSS.on = false): keine Wirkung, keine Anzeige, kein Regel- und Tutorialtext.
   Zum Wiedereinschalten TROSS.on auf true setzen – alles Übrige ist vorhanden und getestet.
   Neuer Vorteil: hier eintragen, Einheiten zuordnen (11-units), Wirkung über trossLv(M, k) abfragen. */
const TROSS = { on: false },
  TROSS_LV = [1, 3, 5];
const META = {
  loot: { n: 'Plünderer', ic: 'b-coin', t: ['1 zufälliger Rohstoff', '2 zufällige Rohstoffe', '3 zufällige Rohstoffe'], d: 'Beute nach jedem Sieg.' },
  hunt: { n: 'Jagd', ic: 'u-arrows', t: ['1 Leder', '2 Leder', '3 Leder'], d: 'Leder nach jedem Sieg.' },
  drill: { n: 'Drill', ic: 'b-lines', t: ['20 % weniger', '33 % weniger', '45 % weniger'], d: 'Verluste kosten weniger Armee-Moral.' },
  morale: { n: 'Zuversicht', ic: 'b-flag', t: ['+5 Moral', '+10 Moral', '+15 Moral'], d: 'Höhere Armee-Moral zu Beginn der Schlacht.' },
  camp: { n: 'Lagerwache', ic: 'b-camp', t: ['Lager +8 LP', 'Lager +16 LP', 'Lager +24 LP'], d: 'Dein Lager hält mehr aus.' },
  recon: {
    n: 'Aufklärung',
    ic: 'b-eye',
    t: ['vorderste Linie des Gegners sichtbar', 'ganzes gegnerisches Heer sichtbar', 'ganzes Heer sichtbar, dein Heer kennt die Stellungen von Beginn an'],
    d: 'Vor der Schlacht siehst du den Gegner („Gegner zeigen“).'
  },
  scent: { n: 'Spürnase', ic: 'u-wolf', t: ['aus 1,5-facher Entfernung', 'aus doppelter Entfernung', 'aus 2,5-facher Entfernung'], d: 'Versteckte Gegner (Wald, Dorf, Kornfeld) werden früher bemerkt.' },
  siege: { n: 'Belagerungsgerät', ic: 'u-cannon', t: ['1 Schanze', '2 Schanzen', '3 Schanzen'], d: 'Reißt vor der Schlacht gegnerische Schanzen ein.' },
  fort1: { n: 'Pioniere', ic: 'b-grid', t: ['1 Schanze', '2 Schanzen', '3 Schanzen'], d: 'Gratis-Schanzen vor deiner Front.' },
  weather: { n: 'Wetterkunde', ic: 'u-star', t: ['1-mal', '2-mal', '3-mal'], d: 'Wetter beim Aufstellen neu bestimmen (nicht im Mehrspieler).' },
  burn: { n: 'Brandrodung', ic: 'u-torch', t: ['1 Wald', '2 Wälder', '3 Wälder'], d: 'Vor der Schlacht brennt Wald im Feindgebiet nieder.' },
  grove: { n: 'Hain', ic: 'u-leafstaff', t: ['1 Wald', '2 Wälder', '3 Wälder'], d: 'Vor der Schlacht wächst Wald in deinem Gebiet.' }
};
/* Aufklärer (Einheiten mit dem Vorteil „Aufklärung“) dürfen SCOUT_Y Schritt vor dem Aufstellungsstreifen stehen.
   Gilt unabhängig vom abgeschalteten Tross. zoneY = vorderste erlaubte Linie (Mitte der Einheit kommt F.d / 2 dahinter). */
const SCOUT_Y = 15,
  isScout = t => !!U[t] && !U[t].king && (U[t].meta || []).includes('recon'),
  zoneY = t => (U[t].king ? ZC : isScout(t) ? ZY - SCOUT_Y : ZY);
/* Vorteile eines Heeres: { Vorteil: [Namen der Regimenter, die ihn bringen] } */
const actMeta = units => {
  const M = {};
  units.forEach(u => {
    if (!U[u.t].king)
      (U[u.t].meta || []).forEach(m => {
        (M[m] = M[m] || []).push(U[u.t].n);
      });
  });
  return M;
};
/* Stufe 0–3 eines Vorteils und Zahl der Regimenter bis zur nächsten Stufe */
const trossN = (M, k) => (TROSS.on && M && Array.isArray(M[k]) ? M[k].length : 0),
  trossLv = (M, k) => TROSS_LV.filter(x => trossN(M, k) >= x).length,
  trossTxt = k => `${META[k].d} ${META[k].t.map((x, i) => 'I'.repeat(i + 1) + ': ' + x).join(' · ')}`;
/* Strategien des Generals (ohne Bezug auf echte Schlachten – Florens, 4.12., 04:52: „Im UI die Referenz zur echten Schlacht
   rausnehmen“). place = Aufstellung (formPos), lv = nötige Stufe des Generals.
   Die Strategie bestimmt, welche Aufgaben der General im Kampf verteilt (22-command.js). */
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
  const R = { n: 0, melee: 0, foot: 0, cav: 0, rng: 0, line: 0, pike: 0, shoot: 0, mon: 0, fly: 0, horde: 0, elite: 0, light: 0, fac: stratFac(units) };
  for (const u of units) {
    if (U[u.t].king) continue;
    const r = roleOf(u);
    R.n++;
    if (r === 'line' || r === 'pike' || r === 'shoot' || r === 'mon') R[r]++;
    if (r === 'cav') R.cav++;
    if (r === 'shoot' || r === 'siege' || r === 'skir') R.rng++;
    else R.melee++;
    if (r === 'line' || r === 'pike' || r === 'mon') R.foot++;
    /* feinere Rollen für die Völkerstrategien (22-volk-strat-2.js) */
    const RL = typeof ROLE !== 'undefined' ? ROLE[u.t] : '';
    if (U[u.t].cls === 'fly') R.fly++;
    if (RL === 'horde') R.horde++;
    else if (RL === 'schwer' || RL === 'linie' || RL === 'monster' || RL === 'reiter') R.elite++;
    if (RL === 'leicht' || RL === 'plaenkler' || RL === 'flieger') R.light++;
  }
  return R;
}
/* Volk eines Heeres: das häufigste Volk seiner Regimenter (für Völkerstrategien, STRAT[k].fac) */
function stratFac(units) {
  const c = {};
  for (const u of units) if (!U[u.t].king && U[u.t].fac) c[U[u.t].fac] = (c[U[u.t].fac] || 0) + 1;
  return Object.keys(c).sort((a, b) => c[b] - c[a])[0] || '';
}
/* Völkerstrategie (STRAT[k].fac): nur für dieses Volk; die allgemeinen für alle */
const stratOpen = (k, fac) => !!STRAT[k] && (!STRAT[k].fac || STRAT[k].fac === fac);
/* Wirkung der Strategie einer Seite im Kampf (Feld fx der Strategie, z. B. 22-volk-strat.js): Zahl oder 0 */
const stratFx = (side, k, ...a) => {
  const f = CTX && CTX.form && STRAT[CTX.form[side]];
  return f && f.fx && f.fx[k] ? f.fx[k](...a) || 0 : 0;
};
const stratFit = (k, units) => {
  if (STRAT[k].fac && stratFac(units) !== STRAT[k].fac) return { ok: false, sc: 0, why: `nur für ${(FAC[STRAT[k].fac] || {}).n || STRAT[k].fac}`, off: 1 };
  return units.filter(u => !U[u.t].king).length ? STRAT[k].fit(stratRoles(units)) : { ok: k === 'linie', sc: 0, why: 'stell zuerst Regimenter auf' };
},
  /* die bis zu drei am besten passenden Strategien */
  stratBest = units =>
    Object.keys(STRAT)
      .map(k => [k, stratFit(k, units)])
      .filter(x => x[1].ok)
      .sort((a, b) => b[1].sc - a[1].sc)
      .slice(0, 3)
      .map(x => x[0]);

/* Boni geben nur Regimenter, die auf dem Feld stehen (Reserve zählt nicht) – wie bei den KI-Heeren */
const fieldMeta = () => actMeta(S.units.filter(u => u.pos)),
  /* Stufe des Generals auf dem Feld (oder im Stab ohne Regiment); 0 = keiner da */
  genOnField = () =>
    genLv(
      S.units.filter(u => u.pos),
      S.chr || []
    ),
  /* General vorhanden, aber sein Regiment steht in der Reserve */
  genRes = () => !genOnField() && genLv(S.units, S.chr || []) > 0,
  genResTxt = () =>
    `Dein ${(u => (u ? CHR[u.ch.c].n : genName(S.fac)))(S.units.find(u => u.ch && CHR[u.ch.c].gen))} steht mit seinem Regiment in der Reserve – stell es auf, sonst gilt er als abwesend.`,
  /* Aufklärung vor der Schlacht (Tross): Stufe I zeigt die vorderste Linie, ab II das ganze Heer,
     III gibt dem eigenen Heer zusätzlich die gegnerischen Stellungen von Beginn an (know) */
  reconLv = () => trossLv(fieldMeta(), 'recon'),
  hasRecon = () => reconLv() >= 1,
  fullView = () => reconLv() >= 2;
