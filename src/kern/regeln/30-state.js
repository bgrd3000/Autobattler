/* Autobattler · Spielzustand, Feldzug-Einstellungen, Rundenablauf, Draft */
let S, timer;
/* seltene Steine: RAREP je Spieler und Draft erzeugt; weil Packs weitergereicht werden, sieht jeder Spieler
   etwa das Doppelte – bei 0,1 rund einen seltenen Stein je vier bis fünf Drafts (0.16: vorher 0,75, war zu häufig) */
const RAREP = 0.1;
/* Gewicht der Rohstoffe im Draft nach ihrem Bedarf in den Rezepten (Florens, 1.12.): Eisen, Holz und Leder stecken in
   den meisten Rezepten, Stein, Kräuter, Arkan und Kristall in wenigen. Anteil = Gewicht / Summe (≈ 11 / 9 / 5,5 %). */
const RKW = steinTeil('draft');
const rollRK = () => {
  let y = Math.random() * RK.reduce((s, k) => s + RKW[k], 0);
  for (const k of RK) if ((y -= RKW[k]) < 0) return k;
  return RK[0];
};
/* Güte im Draft (Florens, 2.12., 23:02 und 10.12., 11:33 – Multiple Choice):
   · Güte 3 ist zu Beginn wirklich selten: Anteil je Stein im 1. Draft QHI.p0, steigt gleichmäßig bis Draft QHI.d auf
     QHI.p1 und bleibt dort. Gilt für Rohstoffe und Element-Steine gleich.
   · Güte 4–6 kommt vor Draft QHI.spaet nicht aus dem Draft („Steine der Güte 4–6“ kamen zu früh): man stellt Güte 3 her und veredelt
     mit Güte-3-Steinen weiter („dass ich Stufe-3-Steine herstelle und mit Stufe-3-Steinen weiter veredle“, 19-refine.js).
   · Ab Draft QHI.mitte nur noch mittlere Steine: keine Güte 1 mehr, meist Güte 2, ab und zu 3 („Güte 2–3 ab Draft 5“).
   · Ab Draft QHI.spaet nur noch hohe Steine (Florens, 10.12., 12:31: „ab draft 10 nur noch steine stufe 4+“): Rohstoffe
     Güte 4–6 (Anteile QHI.hoch), Element-Steine ihre höchste Güte 3.
   Davor: Güte 2 zu QHI.p2 (Element-Steine mit den Runden etwas öfter), sonst Güte 1. */
const QHI = { p0: 0.01, p1: 0.12, d: 10, mitte: 5, p2: 0.38, spaet: 10, hoch: [0.75, 0.2, 0.05] };
/* Draft-Nummer aus der Rundenskala r (rEq: Draft vor Schlacht 1, 3, 5 … → r = 1, 5, 9 …) */
const drN = r => Math.max(1, (r + 3) / 4),
  qHiP = r => QHI.p0 + (QHI.p1 - QHI.p0) * Math.min(1, (drN(r) - 1) / (QHI.d - 1)),
  qMitte = r => drN(r) >= QHI.mitte,
  qSpaet = r => drN(r) >= QHI.spaet;
/* Güte eines Element-Steins im Draft: Güte 3 nach qHiP, sonst meist 1, mit den Runden öfter 2; ab der Mitte nie 1;
   spät immer 3 */
const rollElQ = (k, r) => {
  if (qSpaet(r)) return { type: 'st', k, q: 3 };
  const y = Math.random(),
    h = qHiP(r),
    b = Math.min(0.08, r * 0.01);
  return { type: 'st', k, q: y < h ? 3 : qMitte(r) || y < h + 0.16 + b ? 2 : 1 };
};
/* Güte eines Rohstoffs im Draft: Güte 3 nach qHiP, sonst 2 (QHI.p2) oder 1; ab der Mitte nie 1, bis dahin nie über 3;
   spät nur Güte 4–6 */
function rollRawQ(r) {
  if (qSpaet(r)) {
    let z = Math.random();
    for (let i = 0; i < QHI.hoch.length; i++) if ((z -= QHI.hoch[i]) < 0) return 4 + i;
    return 4;
  }
  const y = Math.random(),
    h = qHiP(r);
  return y < h ? 3 : qMitte(r) || y < h + QHI.p2 ? 2 : 1;
}
/* Ein Stein für ein Pack: Rohstoffe gewichtet (RKW); Element-Steine ab der ersten Runde, dort seltener */
function roll(r) {
  /* seltene Steine: RAREP je Spieler und Draft (ein Draft = DRP Packs × DRS Steine je Spieler) */
  if (Math.random() < RAREP / (DRP * DRS)) return rollElQ(ESR[rnd(ESR.length)], r);
  if (Math.random() < (r >= 2 ? 0.15 : 0.06)) return rollElQ(ESK[rnd(ESK.length)], r);
  return { type: 'st', k: rollRK(), q: rollRawQ(r), n: 1 };
}
const rollItem = r => roll(r);
function mkPack(sz) {
  const P = [],
    fam = new Set();
  for (let g = 0; P.length < sz && g < 80; g++) {
    const it = rollItem(rEq(S.round));
    if (fam.has(it.k)) continue;
    fam.add(it.k);
    P.push(it);
  }
  /* benannte Helden (33-heroes): selten liegt ein Wanderer im Pack */
  if (typeof heroPack === 'function') heroPack(P);
  return P;
}
const aiPick = (ai, pk) => {
  let bi = 0,
    bv = -1;
  pk.forEach((it, i) => {
    const v = aiScore(ai, it);
    if (v > bv) {
      bv = v;
      bi = i;
    }
  });
  aiTake(ai, pk.splice(bi, 1)[0]);
};
/* Feldzug: NB() Schlachten, Draft vor jeder zweiten (1, 3, 5, 7).
   Draft zu fünft: jedes Volk sitzt am Tisch (Platz 0 = du, 1–4 = die KI-Heere). Jeder öffnet nacheinander
   DRP Packs mit DRS Steinen, nimmt einen und gibt das Pack weiter – Pack 1 nach links, Pack 2 nach rechts –,
   bis alle leer sind. So bekommt jeder DRP × DRS Steine pro Draft. */
/* Feldzug einstellbar (Spieloptionen, 47-setup.js): Zahl der Heere (2–NMAX), Völker im Spiel, Leben (LIVESOPT),
   Volk je KI-Platz (seat[i]: Kürzel oder '' = Zufall; ein Volk darf mehrfach antreten) und der Name deines Heeres.
   Seit 0.20 gibt es nur noch den Endlosmodus (nb = 0); eine feste Zahl Schlachten (nb > 0) kennen nur noch
   ältere Spielstände und ältere Mehrspieler-Partien. */
const NMAX = 8,
  ARMYMAX = 20,
  LIVESOPT = [1, 3, 5],
  CFG0 = { n: 5, facs: FK.slice() /* alle Völker, auch die neuen (19-volk-*.js) */, nb: 0, lives: 3, rek: 0 /* Rekruten, 33-rekruten.js */, seat: [], army: '' },
  cfgFix = c => ({
    ...CFG0,
    ...c,
    /* gespeichert „alle fünf alten Völker“ heißt jetzt: alle Völker, auch die neuen (19-volk-*.js) */
    facs: (c.facs.length === 5 && ['ba', 'de', 'he', 'or', 'zw'].every(f => c.facs.includes(f)) ? FK.slice() : c.facs).filter(f => FAC[f]),
    seat: Array.isArray(c.seat) ? c.seat.map(f => (FAC[f] ? f : '')) : [],
    army: armyName(c.army),
    nb: 0,
    lives: LIVESOPT.includes(c.lives) ? c.lives : 3,
    /* nur, wenn das Modul geladen ist (src/build.json hält es derzeit zurück) */
    rek: typeof REKO !== 'undefined' && [0, 1, 2].includes(c.rek) ? c.rek : 0,
    /* Armee-Farbe (40-armeefarbe.js) */
    col: typeof ARMF !== 'undefined' && ARMF.some(f => f.k === c.col) ? c.col : 'perg'
  }),
  cfgLoad = () => {
    try {
      const c = JSON.parse(localStorage.getItem('kampagne.cfg'));
      if (c && c.n >= 2 && c.n <= NMAX && Array.isArray(c.facs) && c.facs.some(f => FAC[f])) return cfgFix(c);
    } catch (e) {
      /* kein Speicher */
    }
    return cfgFix({ ...CFG0, facs: CFG0.facs.slice(), army: lbName() });
  },
  cfgStore = c => {
    try {
      localStorage.setItem('kampagne.cfg', JSON.stringify(c));
      if (c.army) localStorage.setItem('kampagne.name', c.army);
    } catch (e) {
      /* privater Modus */
    }
  },
  /* Heeresname: ohne Steuerzeichen und spitze Klammern, wie ihn auch die Bestenliste annimmt */
  armyName = v =>
    String(v || '')
      .replace(/[\u0000-\u001f\u007f<>]/g, '')
      .trim()
      .slice(0, ARMYMAX),
  /* Endlosmodus (nb = 0): keine feste Zahl Schlachten, der Feldzug endet mit der lives()-ten eigenen Niederlage */
  endless = () => !!(S && S.cfg && S.cfg.nb === 0),
  lives = () => (S && S.cfg && LIVESOPT.includes(S.cfg.lives) ? S.cfg.lives : 3),
  NB = () => (endless() ? 0 : (S && S.cfg && S.cfg.nb) || 8),
  /* KI-Heere, die noch im Feldzug sind (ausgeschiedene: a.aus, inhalt/feldzug/33-ausscheiden.js), und der Gegner
     einer Runde reihum unter ihnen */
  aiAktiv = () => (S && S.ai ? S.ai.filter(a => !a.aus) : []),
  aiFor = r => {
    const L = aiAktiv().length ? aiAktiv() : S.ai;
    return L[(r - 1) % L.length];
  },
  livesLeft = () => lives() - ((S && S.tab && S.tab[''] && S.tab[''].l) || 0),
  /* Länge, nach der sich Kartenwahl und Spätphase richten: im Endlosmodus wie ein Feldzug über 12 Schlachten,
     danach bleibt es bei den großen Feldern */
  mapNb = () => (endless() ? 12 : NB()),
  /* „Schlacht 3/8“ bzw. im Endlosmodus „Schlacht 3 · Leben 2/3“ */
  roundTxt = () => (endless() ? `${S.round} · Leben ${livesLeft()}/${lives()}${pressTag()}${typeof marTag === 'function' ? marTag() : ''}${typeof jzTag === 'function' ? jzTag() : ''}` : `${S.round}/${NB()}`),
  nbTxt = nb => (nb === 0 ? 'Endlos' : `${nb} Schlachten`);
const isDraftR = r => r % 2 === 1,
  /* Fortschritt auf der alten 16-Runden-Skala (Steingüte, Feldgröße, KI-Ausbau) */
  rEq = r => 2 * r - 1,
  DRP = 2,
  DRS = 7,
  SEATS = () => 1 + S.ai.length,
  drDir = () => (S.dr.p % 2 ? -1 : 1),
  seatN = i => (i ? `${S.ai[i - 1].n}${S.ai[i - 1].fac ? ' (' + FAC[S.ai[i - 1].fac].n + ')' : ''}` : 'dir'),
  giveTo = () => seatN((SEATS() + drDir()) % SEATS()),
  getFrom = () => seatN((SEATS() - drDir()) % SEATS());
function openPacks() {
  S.dr.packs = Array.from({ length: SEATS() }, (_, i) => Object.assign(mkPack(DRS), { o: i }));
  S.dr.pk = 0;
  S.booster = S.dr.packs[0];
}
const zero = () => ({ hp: 0, atk: 0, arm: 0, ini: 0, dark: 0 });
function mk(t, el, q) {
  return { uid: S.uid++, t, s: 1, b: zero(), f: 0, pos: null, el: el || '', q: q || 0 };
}
const qOf = (a, b) =>
    U[fromStones(a, b).t] && U[fromStones(a, b).t].cre ? 0 : Math.min(10, Math.max(0, stQ(a) + stQ(b) - 2)),
  qStr = u => (u && u.q ? ' ' + '◆'.repeat(u.q) : '');
/* Zuschläge: Kombinationen sollen spürbar mehr sein als ihre zwei Eltern (Ziel: ~70 % Siege gegen beide zusammen) */
const CMBB = [0, 0, 0.2, 0.4], /* LP je Stufe (0.13: von 0.4/0.6 – Stufe 2 schlug zwei Stufe-1-Regimenter zu 60–65 %) */
  CMBA = [0, 0, 1, 2]; /* Angriff je Stufe */
function extraF(B) {
  const c = B.par && !B.cre ? 1 : 0;
  return {
    hp: 1 + (c ? CMBB[B.tier] : 0),
    atk: c ? CMBA[B.tier] : 0
  };
}
function stats(u) {
  const B = U[u.t],
    m = MULT[u.s];
  if (B.king) {
    /* Lager (Florens, 4.12.): feste Werte ohne Zuwachs je Runde (20 LP, Angriff 2); die Lager-Ausbauten aus dem Draft
       gibt es nicht mehr. u.kr (Runde) bleibt am Lager, wirkt aber nicht mehr. u.b.hp = alte Dauerboni aus dem früheren Füttern */
    return {
      hp: 20 + u.b.hp,
      atk: 2,
      arm: 2,
      ini: 1,
      heal: 2
    };
  }
  const lvF = u.lv ? 1 + 0.3 * (u.lv - 1) : 1,
    R = eqStats(u),
    P = eqPct(u); /* Angriff und LP der Ausrüstung als Anteil der eigenen Werte (17-gear.js) */
  const q = u.q || 0,
    C = u.ch ? chFx(u.ch) : {},
    xF = extraF(B);
  const hp0 = Math.round(B.hp * m * (1 + 0.08 * q) * lvF * (1 + (C.hpP || 0) / 100) * xF.hp) + u.b.hp,
    atk0 = Math.max(1, Math.round(B.atk * m)) + Math.floor(q / 2) + (u.lv ? u.lv - 1 : 0) + u.b.atk + xF.atk,
    /* Angriff mit Ausrüstung: genauer Wert (atkF) für den Kampf – der Schaden wird dort ohnehin erst am Ende gerundet,
       so wirken auch +10 % auf Angriff 5; die Karte zeigt den gerundeten Wert */
    atkF = Math.max(1, atk0 * (1 + P.atk) + (R.atk || 0) + (C.atk || 0));
  return {
    hp: Math.max(1, hp0 + Math.round(hp0 * P.hp)) + (R.hp || 0) + (C.hpF || 0),
    atk: Math.round(atkF),
    atkF,
    armF: B.arm + u.b.arm + (R.armF || 0) + (q >= 4 ? 1 : 0) + (C.arm || 0),
    arm: B.arm + u.b.arm + (R.arm || 0) + (q >= 4 ? 1 : 0) + (C.arm || 0),
    ini: B.ini + u.b.ini + (R.ini || 0) + (C.ini || 0),
    heal: B.heal ? Math.round(B.heal * u.s) : 0
  };
}
/* Füttern gibt es seit 0.19 nicht mehr. u.b (Dauerboni) und u.f (Zähler) bleiben am Regiment, damit alte Spielstände ihre Boni behalten. */
/* Beim Kombinieren bleibt ein Charakter, ein zweiter kehrt in den Stab zurück */
function keepCh(a, b, pool) {
  if (!b.ch) return;
  if (!a.ch) a.ch = b.ch;
  else if (pool) pool.push(b.ch);
  b.ch = null;
}
function combine(a, b, pool) {
  keepCh(a, b, pool);
  a.q = Math.max(a.q || 0, b.q || 0);
  a.t = comboOf(a, b);
  a.el = U[a.t].el || '';
  /* Erfahrung (31-erfahrung.js, Florens 10.12.): das neue Regiment beginnt ohne Stern und ohne Erfahrung */
  a.s = 1;
  a.xp = 0;
  for (const p in b.b) a.b[p] = (a.b[p] || 0) + b.b[p];
  a.ench = a.ench || b.ench;
  a.f += b.f;
  if (!a.pos) a.pos = b.pos;
}
/* Feldlimit: fest FELD.max Regimenter in jeder Schlacht, für Spieler und KI (Florens, 10.12., 14:03: „einheitenlimit pro
   schlacht aufheben“ – Multiple-Choice: „max limit 12 für alle“; vorher 3 in Schlacht 1, +1 je Schlacht, höchstens 10).
   Die Armee selbst ist unbegrenzt. */
const FELD = { max: 12 };
const capN = () => FELD.max;
const BMAX = Infinity;
const cap = () => capN();
/* Lager als Inventar: gleiche Steine (Rohstoff + Güte) bzw. Gegenstände bilden einen Stapel mit Zähler */
const stKey = st => (st.type === 'rel' ? 'r' + st.r + ':' + (st.q || 0) : st.k + ':' + stQ(st)),
  stGroups = () => {
    const G = new Map();
    S.stash.forEach((st, i) => {
      const k = stKey(st);
      if (!G.has(k)) G.set(k, []);
      G.get(k).push(i);
    });
    const ord = st => (st.type === 'rel' ? 99 : RES[st.k].el ? 50 + ESK.indexOf(st.k) : RK.indexOf(st.k));
    return [...G.values()].sort(
      (a, b) => ord(S.stash[a[0]]) - ord(S.stash[b[0]]) || stQ(S.stash[b[0]]) - stQ(S.stash[a[0]])
    );
  };
const isK = u => !!(u && U[u.t] && U[u.t].king),
  bench = () => S.units.filter(u => !u.pos && !isK(u)),
  onboard = () => S.units.filter(u => u.pos && !isK(u)),
  fielded = () => S.units.filter(u => u.pos),
  gu = id => S.units.find(u => u.uid === id);
function toggle(arr, v, max) {
  const j = arr.indexOf(v);
  if (j >= 0) arr.splice(j, 1);
  else {
    arr.push(v);
    if (arr.length > max) arr.shift();
  }
}
function newRun() {
  S = {
    btab: 'units',
    round: 1,
    stash: [],
    units: [],
    chr: [],
    booster: [],
    picks: 0,
    pend: -1,
    selS: [],
    selU: [],
    uid: 1,
    phase: 'build',
    msg: '',
    spd: 250,
    prev: false,
    col: {},
    extra: 0,
    mi: 0,
    tab: {}
  };
  /* erste Schlacht: immer ein normales Feld (große Felder erst im letzten Drittel, siehe mapPool) */
  const P0 = mapPool(1, mapNb());
  S.map = mkMap(P0[rnd(P0.length)]);
  S.units.push({ uid: S.uid++, t: 'KNG', s: 1, b: zero(), f: 0, pos: null, el: '', kr: 1 });
  place([S.units[0]], 0, S.map);
  S.cfg = typeof SERVER === 'undefined' ? cfgLoad() : cfgFix({ ...CFG0 });
  S.army = S.cfg.army || 'Dein Heer';
  S.ai = AIN.slice()
    .sort(() => Math.random() - 0.5)
    .slice(0, S.cfg.n - 1)
    .map(n => ({
      n,
      fac: '',
      chr: [],
      stash: [],
      units: [],
      col: {},
      rels: [],
      rp: [],
      plan: '',
      king: { uid: S.uid++, t: 'KNG', s: 1, b: zero(), f: 0, pos: null, el: '', kr: 1 }
    }));
  startRound();
  S.step = 'fac';
  hookEmit('newRun');
  S.msg =
    'Wähle dein Volk. Alle draften dieselben Rohstoffe, aber jedes Volk baut daraus eigene Einheiten und nutzt Element-Steine anders.';
}
/* Völker der KI-Plätze: fest gewählte bleiben (auch dein eigenes Volk darf mehrfach antreten); „Zufall“ nimmt aus den
   Völkern im Spiel das bisher seltenste – erst alle verschiedenen, dann kommt eines doppelt vor */
function seatFacs(mine) {
  const pool = (S.cfg && S.cfg.facs.length ? S.cfg.facs : FK).filter(k => FAC[k]),
    seat = (S.cfg && S.cfg.seat) || [],
    out = S.ai.map((_, i) => (pool.includes(seat[i]) ? seat[i] : '')),
    cnt = k => [mine, ...out].filter(x => x === k).length;
  out.forEach((k, i) => {
    if (k) return;
    const c = pool.slice().sort(() => Math.random() - 0.5);
    out[i] = c.reduce((b, x) => (cnt(x) < cnt(b) ? x : b), c[0]);
  });
  return out;
}
/* Startheer eines Volkes: Teil „startheer“ im Volkspaket (seit 9.12., Völker schärfen – nicht jedes Volk hat noch
   Grundeinheiten aus Eisen + Leder und Holz + Hanf), sonst je eine Grundeinheit aus Eisen + Leder und Holz + Hanf */
const STARTH = volkTeil('startheer');
const startHeer = k => (STARTH[k] || [RECF[k].el, RECF[k].hn]).filter(t => U[t]);
/* Volkswahl: Die KI-Heere bekommen ihr Volk nach den Spieloptionen, du kämpfst reihum gegen jedes */
function setFac(f) {
  if (!FAC[f] || S.step !== 'fac') return;
  if (S.cfg && !S.cfg.facs.includes(f)) return;
  S.fac = f;
  seatFacs(f).forEach((k, i) => (S.ai[i].fac = k));
  /* Startheer (startHeer, oben) */
  const start = startHeer;
  start(f).forEach(t => S.units.push(mk(t, '')));
  /* jedes Heer beginnt mit dem kostenlosen Feldhauptmann */
  ensureGen(S.chr, S.units, f, () => S.uid++);
  S.ai.forEach(a => start(a.fac).forEach(t => a.units.push(mk(t, ''))));
  S.ai.forEach(a => {
    a.stash = [];
    a.col = {};
    a.rp = [];
  });
  openPacks();
  S.step = 'draft';
  S.msg0 = S.msg0.replace(S.ename, S.opp.n + ' · ' + FAC[S.opp.fac].n);
  S.ename = S.opp.n + ' · ' + FAC[S.opp.fac].n;
  S.msg =
    `Du führst ${volkFall(f, 'a')}. Reihenfolge der Gegner: ${S.ai.map(a => FAC[a.fac].n).join(', ')}, dann von vorn. Dein Startheer: ${start(
      f
    )
      .map(t => U[t].n)
      .join(' und ')}. ` + S.msg0;
  $('rules').innerHTML = rulesHTML();
}
function startRound() {
  const dr = isDraftR(S.round);
  S.picks = dr ? DRP * DRS : 0;
  S.dr = { p: 0, packs: [], pk: 0 };
  S.alcOut = null;
  S.mgOut = null;
  S.wx = S.mp ? S.mpWx || 'klar' : rollWx();
  S.phase = 'build';
  S.step = 'draft';
  S.pend = -1;
  S.units.forEach(u => {
    if (isK(u)) u.kr = S.round;
  });
  /* Feldhauptmann nachrüsten (alte Spielstände, Mehrspieler) */
  if (S.fac) ensureGen(S.chr, S.units, S.fac, () => S.uid++);
  S.opp = S.mp ? S.mpFoe || S.ai[0] : aiFor(S.round);
  S.ai.forEach(a => (a.rp = []));
  openPacks();
  S.ename = S.opp.n + (S.opp.fac ? ' · ' + FAC[S.opp.fac].n : '');
  S.enemy = null;
  S.msg0 =
    `Schlacht ${roundTxt()} ${kartBei(S.map)} ${prName('gegen', S.ename)}. Wetter: ${WX[S.wx].n} (${WX[S.wx].d}). ` +
    (dr
      ? `Erst Draft mit allen Heeren (${DRP} Packs zu je ${DRS} Steinen), dann bauen und aufstellen.`
      : `Diesmal kein Draft (nur vor jeder zweiten Schlacht) – direkt bauen und aufstellen.`);
  S.msg = S.msg0;
  /* Mehrspieler: mpRound setzt danach eine eigene Meldung – was die Haken der Runde anhängen, merkt sich S.msgHk */
  const m0 = S.msg0.length;
  if (!dr) {
    /* ohne Draft gleich weiter zum Bauen */
    if (S.fac) {
      draftDone();
      S.msg = S.msg0 + ' ' + S.msg;
    }
  }
  hookEmit('round');
  S.msgHk = (S.msg0 || '').slice(m0);
}
function itemVal(it, col, stash, f) {
  if (it.type === 'st') {
    const R = RES[it.k];
    let v =
      R.v + (R.el ? (facOf(f) === 'ba' ? 1.4 : 0.6) : 0) + 0.45 * (stQ(it) - 1) + ((it.n || 1) > 1 ? 0.9 : 0);
    for (const o of stash || []) {
      if (o.type !== 'st') continue;
      const r = fromStones(it, o, f);
      if (r.t) v = Math.max(v, R.v + 1.5 + U[r.t].val * 0.5);
      /* Schmiede (17-forge.js): Element-Stein und Werkstoff sind Partner – so viel wert wie ein Einheiten-Stein mit Partner */
      if ((R.el && isForm(o)) || (isForm(it) && isElSt(o))) v = Math.max(v, R.v + 2.5);
      /* Magie (18-magie.js): Arkan und Element-Stein sind ebenfalls Partner */
      if (typeof isArkan === 'function' && ((isArkan(it) && isElSt(o)) || (R.el && isArkan(o)))) v = Math.max(v, R.v + 2);
    }
    return v;
  }
  if (it.type === 'rel') return 2.6;
  if (it.type === 'hero') return 6;
  return 2.2;
}
const itName = it =>
  it.type === 'st'
    ? ((it.n || 1) > 1 ? it.n + '× ' : '') + stName(it)
    : it.type === 'rel'
      ? RELI[it.r].n
      : it.type === 'hero'
        ? HERO[it.h].n
        : '';
/* nach deinem Pick nehmen die KI-Heere aus ihren Packs, dann wandern alle Packs einen Platz weiter */
function advance() {
  S.picks--;
  const P = S.dr.packs,
    n = SEATS(),
    d = drDir();
  for (let i = 1; i < n; i++) if (P[i].length) aiPick(S.ai[i - 1], P[i]);
  const Q = [];
  P.forEach((pk, i) => (Q[(i + d + n) % n] = pk));
  S.dr.packs = Q;
  S.dr.pk++;
  if (Q.every(pk => !pk.length)) {
    S.dr.p++;
    if (S.dr.p < DRP && S.picks > 0) openPacks();
    else return draftDone();
  }
  S.booster = S.dr.packs[0];
}
function draftDone() {
  S.step = 'build';
  if (!S.mp) S.ai.forEach(ai => aiBuild(ai, rEq(S.round)));
  S.enemy = S.opp.army;
  if (typeof aiDuelSoon === 'function') aiDuelSoon();
  S.booster = [];
  S.msg =
    S.mp && !S.enemy
      ? S.mp.rest
        ? 'Draft abgeschlossen. Du setzt diese Runde aus – bau dein Heer für die nächste Schlacht.'
        : `Draft abgeschlossen. ${S.ename} stellt selbst auf – das Heer siehst du erst in der Schlacht.`
      : `Draft abgeschlossen. ${S.ename} hat aufgestellt.`;
}
const canTake = it => true;
function take(it) {
  if (it.type === 'st') {
    for (let i = 0; i < (it.n || 1); i++) S.stash.push({ type: 'st', k: it.k, q: it.q || 1 });
    S.col[it.k] = (S.col[it.k] || 0) + (it.n || 1);
    return;
  }
  if (it.type === 'rel') S.stash.push(it);
}
function autoDraft() {
  if (S.mp) {
    S.mp.auto = 1;
    S.msg = 'Automatisch: aus jedem ankommenden Pack wird der beste Stein genommen.';
    return mpAuto();
  }
  while (S.picks > 0) {
    let bi = -1,
      bv = -1;
    S.booster.forEach((it, i) => {
      if (!canTake(it)) return;
      const need =
          cap() - (bench().length + onboard().length + S.stash.filter(x => x.type === 'st').length / 2) > 0,
        v =
          itemVal(it, S.col, S.stash, S.fac) +
          (need ? (it.type === 'st' ? 1.5 : -1) : 0) +
          Math.random() * 0.3;
      if (v > bv) {
        bv = v;
        bi = i;
      }
    });
    if (bi >= 0) take(S.booster.splice(bi, 1)[0]);
    S.pend = -1;
    advance();
  }
}
