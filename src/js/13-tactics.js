/* Autobattler · Formationen der Regimenter, Feldlager-Boni (META), Formationen und Strategien des Generals, Aufklärung */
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
const META = {
  loot: { n: 'Plünderer', d: 'Nach jedem Sieg 1 zufälliger Rohstoff ins Lager.' },
  drill: { n: 'Drill', d: 'Jeder Verlust kostet ein Drittel weniger Moral.' },
  recon: { n: 'Aufklärung', d: 'Auch ohne Spione siehst du die vorderste Linie des Gegners.' },
  escort: { n: 'Geleitschutz', d: '+5 Moral zu Beginn jeder Schlacht – die Reiter sichern den Tross.' },
  hunt: { n: 'Jagd', d: 'Nach jedem Sieg 1 Leder ins Lager.' },
  siege: { n: 'Belagerungsgerät', d: 'Reißt vor jeder Schlacht 1 gegnerische Schanze ein.' },
  morale: { n: 'Zuversicht', d: '+10 Moral zu Beginn jeder Schlacht.' },
  scent: {
    n: 'Spürnase',
    d: 'Versteckte Gegner (Wald, Dorf, Kornfeld) bemerkt dein Heer aus doppelter Entfernung; vor der Schlacht siehst du die vorderste Linie des Gegners.'
  },
  weather: { n: 'Wetterkunde', d: 'Einmal je Schlacht das Wetter neu bestimmen (Knopf beim Aufstellen).' },
  camp: { n: 'Lagerwache', d: 'Dein Lager hat +10 LP in jeder Schlacht.' },
  spy: { n: 'Späher-Netz', d: 'Vor der Schlacht siehst du das ganze gegnerische Heer und seine Strategie.' },
  fort1: { n: 'Pioniere', d: '1 Schanze gratis vor jeder Schlacht (selbst platzieren).' },
  burn: { n: 'Brandrodung', d: 'Vor jeder Schlacht brennt 1 Wald im Feindgebiet nieder.' },
  grove: { n: 'Hain', d: 'Vor jeder Schlacht wächst 1 Wald in deinem Gebiet.' }
};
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
/* Strategien des Generals – nach historischen Vorbildern. place = Aufstellung (formPos), lv = nötige Stufe des Generals.
   Die Strategie bestimmt, welche Aufgaben der General im Kampf verteilt (22-command.js). */
const STRAT = {
  linie: {
    place: 'linie',
    lv: 1,
    ic: 'b-lines',
    n: 'Schlachtreihe',
    hist: 'Grundform von der Phalanx bis zur Lineartaktik',
    d: 'Linie gegen Linie: Fußvolk bindet die feindliche Front, Reiterei jagt Schützen oder greift in die Flanke, Schützen halten Feuerstellung. +10 Moral.'
  },
  sturm: {
    place: 'keil',
    lv: 1,
    ic: 'b-wedge',
    n: 'Ansturm',
    hist: 'Highland Charge, Killiecrankie 1689',
    d: 'Alles stürmt sofort auf den nächsten Feind, ohne Rücksicht auf die Ordnung. +1 Angriff in den ersten 20 s.'
  },
  stellung: {
    place: 'igel',
    lv: 1,
    ic: 'b-spikes',
    n: 'Feste Stellung',
    hist: 'Crécy 1346, Azincourt 1415',
    d: 'Alle halten ihre Stellung und lassen den Feind kommen. Schützen schießen, Nahkämpfer greifen nur an, wer bis auf 18 Schritt heranrückt. Die Regimenter brechen nicht aus, um Schützen zu jagen – Beschuss im Stillstand kostet deshalb Moral. Gegenmittel: Zermürben.'
  },
  amboss: {
    place: 'hammer',
    lv: 2,
    ic: 'b-pincer',
    n: 'Hammer und Amboss',
    hist: 'Alexander bei Gaugamela 331 v. Chr.',
    d: 'Das Fußvolk hält die Mitte (Amboss), die Reiterei schlägt in Flanke und Rücken (Hammer). Flankenangriffe ×1,75.'
  },
  schief: {
    place: 'linie',
    lv: 2,
    ic: 'b-wedge',
    n: 'Schiefe Schlachtordnung',
    hist: 'Epaminondas bei Leuktra 371 v. Chr., Friedrich II. bei Leuthen 1757',
    d: 'Der stärkere Flügel greift zuerst an, der schwächere folgt gestaffelt und langsam nach.'
  },
  umfassung: {
    place: 'linie',
    lv: 3,
    ic: 'b-pincer',
    n: 'Doppelte Umfassung',
    hist: 'Hannibal bei Cannae 216 v. Chr.',
    d: 'Die Mitte rückt langsam vor und bindet, die Flügel ziehen außen herum und fassen den Gegner von beiden Seiten.'
  },
  zermuerben: {
    place: 'linie',
    lv: 3,
    ic: 'b-target',
    n: 'Zermürben',
    hist: 'Mongolen bei Liegnitz 1241, Parther bei Carrhae 53 v. Chr.',
    d: 'Schützen halten Abstand und weichen vor Nahkämpfern zurück, Reiterei jagt Schützen. Das Fußvolk wartet, bis der Gegner unter 75 % Stärke ist, dann greift es an.'
  }
};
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
    `Dein ${genName(S.fac)} steht mit seinem Regiment in der Reserve – stell es auf, sonst gilt er als abwesend.`,
  /* Aufklärung vor der Schlacht: Silberschatz Stufe 1 (Späher) oder Späher-Netz zeigen das ganze gegnerische Heer,
     Aufklärer (recon) und Spürnasen (scent) nur seine vorderste Linie */
  hasSpy = () => lvl(S.col, 's') >= 1 || !!fieldMeta().spy,
  hasRecon = () => hasSpy() || !!fieldMeta().recon || !!fieldMeta().scent,
  fullView = () => hasSpy();
