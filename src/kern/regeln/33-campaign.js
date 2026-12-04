/* Autobattler · Schlacht vorbereiten und rechnen (Seiten), Ergebnis, Rangliste, Feldzug */
/* ── Schlacht zwischen zwei Seiten ─────────────────────────────────────────────────────────
   Eine Seite beschreibt ein Heer in eigenen Koordinaten (eigener Aufstellungsstreifen unten).
   Seite B wird für die Rechnung um 180° gedreht (x → GW − x, y → GH − y), außer abs = 1
   (KI-Heer, das schon oben aufgestellt ist). So rechnet der Server auch Mensch gegen Mensch. */
const flipP = p => ({ ...p, x: +(GW - p.x).toFixed(2), y: +(GH - p.y).toFixed(2) });
/* Seiten-Beschreibung für battle(): Einheiten, Seitenbonus (b: Lagerwache), Tross-Vorteile (M), Strategie */
function mySide() {
  const M = fieldMeta();
  return {
    n: '',
    fac: S.fac,
    us: [...fielded()],
    b: { kHp: 8 * trossLv(M, 'camp') },
    M,
    form: genOnField() ? (STRAT[S.form] ? S.form : 'linie') : '',
    gen: freeGen(S.chr),
    know: reconLv() >= 3 ? 1 : 0,
    /* Welkender Hain: selbst gepflanzte Haine stehen schon in der Karte – dann kein Wäldchen unter dem Heer (42-hain.js) */
    hain: typeof hainMods === 'function' && S.fac === 'gr' && !S.mp ? hainMods().length : 0
  };
}
function aiSide(ai) {
  const M = actMeta(ai.army);
  return {
    abs: 1,
    n: ai.n,
    fac: ai.fac,
    us: [...ai.army],
    b: { kHp: 8 * trossLv(M, 'camp') },
    M,
    form: STRAT[ai.form] ? ai.form : '',
    gen: freeGen(ai.chr),
    know: 0
  };
}
/* Rechnet die Schlacht A (unten) gegen B (oben) auf Karte m. Verändert m.mods (Belagerung, Brand, Hain). */
function battle(A, B, m, wx) {
  if (!LATF.on) mapDims(m);
  /* seitliche Aufstellung: alles im gedrehten Rahmen (siehe withFrame in 20-world.js) */
  if (isLat(m) && !LATF.on) return latRun(m, () => battle(A, B, m, wx));
  const fl = B.abs ? p => p : flipP,
    bU = B.abs ? B.us : B.us.map(u => (u.pos ? { ...u, pos: fl(u.pos) } : u)),
    S2 = [A, B],
    R = baked(m),
    pt = (y0, y1, f) => {
      for (let k = 0; k < 120; k++) {
        const x = 4 + Math.random() * (GW - 8),
          y = y0 + Math.random() * (y1 - y0);
        if (f(ci(x, y), x, y)) return [x, y];
      }
      return null;
    },
    mod = o => {
      /* Geländeänderungen bleiben in Bildschirm-Koordinaten */
      if (LATF.on) [o.x, o.y] = toDisp(o.x, o.y);
      o.x = +o.x.toFixed(1);
      o.y = +o.y.toFixed(1);
      m.mods.push(o);
    },
    U2 = [A.us, bU];
  [0, 1].forEach(s => {
    const M = S2[s].M,
      foeHalf = y => (s ? y > GH / 2 : y < GH / 2);
    /* Tross: je Stufe eine Schanze einreißen, einen Wald niederbrennen, einen Wald wachsen lassen */
    const f = R.forts.filter(([, y]) => foeHalf(y));
    for (let n = trossLv(M, 'siege'); n > 0 && f.length; n--) {
      const [x, y] = f.splice(rnd(f.length), 1)[0];
      mod({ k: 'D', x, y, r: 1 });
    }
    const burnt = [];
    for (let n = trossLv(M, 'burn'); n > 0; n--) {
      const far = (i, x, y) => R.ter[i] === 1 && !burnt.some(b => Math.hypot(b[0] - x, b[1] - y) < 10),
        p = s ? pt(GH / 2 + 2, GH - 2, far) : pt(2, GH / 2 - 2, far);
      if (p) burnt.push(p), mod({ k: 'A', x: p[0], y: p[1], r: 6 });
    }
    const grown = [];
    for (let n = trossLv(M, 'grove'); n > 0; n--) {
      const ok = (i, x, y) =>
          !grown.some(g => Math.hypot(g[0] - x, g[1] - y) < 9) &&
          R.dep[i] < 0.15 &&
          R.ter[i] === 0 &&
          !U2[s].some(u => u.pos && Math.hypot(u.pos.x - x, u.pos.y - y) < 6),
        p = s ? pt(2, GH - ZY - 2, ok) : pt(ZY + 2, GH - 2, ok);
      if (p) grown.push(p), mod({ k: 'W', x: p[0], y: p[1], r: 4 });
    }
  });
  /* Startmoral: Zuversicht +5 je Stufe */
  const mor = s => 100 + 5 * trossLv(S2[s].M, 'morale'),
    bf = [A.form || '', B.form || ''];
  const r = simulate(U2[0], U2[1], false, A.b, B.b, {
    genFree: [A.gen || 0, B.gen || 0],
    form: bf,
    map: m,
    w: wx,
    drill: [trossLv(A.M, 'drill'), trossLv(B.M, 'drill')],
    mor: [mor(0), mor(1)],
    scent: [trossLv(A.M, 'scent'), trossLv(B.M, 'scent')],
    know: [A.know || 0, B.know || 0],
    hain: [A.hain || 0, B.hain || 0]
  });
  return Object.assign(r, { bf });
}
/* Ergebnis aus Sicht von Seite B: Karte um 180° gedreht, Seiten vertauscht */
function flipRes(r) {
  const P = a => [+(GW - a[0]).toFixed(2), +(GH - a[1]).toFixed(2), ...a.slice(2)],
    sw = s => (s === 0 ? 1 : s === 1 ? 0 : s),
    fm = o => ({ ...o, x: +(GW - o.x).toFixed(1), y: +(GH - o.y).toFixed(1) }),
    fe = e => {
      const o = evPts(e, P);
      if ('side' in o) o.side = sw(o.side);
      return o;
    },
    two = a => [a[1], a[0]];
  return {
    ...r,
    cas: [],
    out: { win: 'loss', loss: 'win' }[r.out] || r.out,
    kd: sw(r.kd),
    brk: sw(r.brk),
    ecas: r.ecas0,
    ecas0: r.ecas,
    frames: (r.frames || []).map(f => ({
      ...f,
      us: f.us.map(u => ({
        ...u,
        side: 1 - u.side,
        x: +(GW - u.x).toFixed(2),
        y: +(GH - u.y).toFixed(2),
        fa: +(u.fa + Math.PI).toFixed(3)
      })),
      ev: f.ev.map(fe),
      v0: f.v1,
      v1: f.v0,
      mor: two(f.mor)
    })),
    rep: r.rep.map(o => ({ ...o, side: 1 - o.side })),
    mor: two(r.mor),
    mods: r.mods.map(fm),
    all: r.all.map(fm),
    casU: r.casU.map(([s, id, d]) => [1 - s, id, d]),
    bf: two(r.bf),
    plan: r.plan ? two(r.plan) : null
  };
}
/* Ergebnis aus eigener Sicht übernehmen: Gelände, Bilder der Schlacht, Score (Regimenter sind danach wieder voll) */
function applyRes(r) {
  S.fid = (S.fid || 0) + 1;
  S.bmap = { i: S.map.i, n: S.map.n, flip: S.map.flip || 0, v: S.map.v || 0, mods: S.map.mods.slice() };
  S.bmods = r.all;
  if (S.map.mods.length < 220) S.map.mods = S.map.mods.concat(r.mods);
  S.frames = r.frames;
  S.res = r;
  /* Score dieser Schlacht (je Runde einmal, auch wenn ein Ergebnis zweimal ankommt) */
  (S.scB = S.scB || {})[S.round] = battleScore(r);
  hookEmit('battle', r);
  S.bf = r.bf;
}
/* Pioniere auf dem Feld setzen ihre Gratis-Schanzen (eine je Stufe) selbst vor die eigene Front */
function autoFort() {
  if (latBuild()) return withFrame(S.map, () => autoFort());
  const lv = trossLv(fieldMeta(), 'fort1');
  if (!lv || S.fort1 === S.round) return;
  S.fort1 = S.round;
  const R = baked(S.map),
    on = onboard(),
    cx = on.length ? on.reduce((a, u) => a + u.pos.x, 0) / on.length : GW / 2,
    set = [];
  for (let k = 0; k < 120 && set.length < lv; k++) {
    const x = cx + (Math.random() - 0.5) * 40,
      y = ZY + 2 + Math.random() * 6;
    if (
      standR(R, 'foot', x, y) &&
      !on.some(u => Math.hypot(u.pos.x - x, u.pos.y - y) < 5) &&
      !set.some(p => Math.hypot(p[0] - x, p[1] - y) < 9)
    ) {
      set.push([x, y]);
      S.map.mods.push({ k: 'X', x: +x.toFixed(1), y: +y.toFixed(1), r: 4.5 });
    }
  }
}
function fight() {
  if (!onboard().length) {
    S.msg = 'Stelle mindestens eine Einheit aufs Feld.';
    return;
  }
  if (S.picks > 0) autoDraft();
  autoFort();
  if (S.mp) return mpFight();
  const A = mySide(),
    B = aiSide(S.opp);
  aiDuel();
  const r = battle(A, B, S.map, S.wx);
  applyRes(r);
  rec('', r.out);
  rec(S.opp.n, inv(r.out));
  S.fi = 0;
  S.selB = null;
  S.phase = 'battle';
  clear();
  play();
}
function play() {
  clearInterval(timer);
  timer = setInterval(() => {
    if (S.fi < S.frames.length - 1) {
      S.fi++;
      /* laufende Schlacht: nur Feld, Seitenlisten und Statuszeile neu (renderTick) – der volle Aufbau der Seite
         je Schritt hielt auf dem Handy die Bewegung an */
      return tickShow();
    }
    clearInterval(timer);
    S.phase = 'result';
    S.showRep = true; /* Ergebnis-Fenster öffnet sich von selbst */
    render();
  }, S.spd);
}
/* Schritt zeigen – im nächsten Bild des Browsers statt sofort. Kommt ein langsames Gerät mit dem Takt nicht mit, liefen
   bisher mehrere Schritte im selben Bild auf (Haker-Protokoll 3.12.: „Schritt 309×4“). Jetzt wird nur der neueste
   gezeichnet; die Effekte (Geschosse, Funken) der übersprungenen Schritte laufen trotzdem (höchstens TICKFX). */
const TICKFX = 3;
let tickRaf = 0;
function tickShow() {
  if (typeof requestAnimationFrame !== 'function' || typeof document === 'undefined') return renderTick();
  if (tickRaf) return;
  tickRaf = requestAnimationFrame(() => {
    tickRaf = 0;
    if (S.phase !== 'battle' || !S.frames) return;
    if (lastFi >= 0 && S.fi > lastFi + 1) {
      for (let k = Math.max(lastFi + 1, S.fi - TICKFX); k < S.fi; k++) if (S.frames[k]) fx(S.frames[k]);
      lastFi = S.fi - 1;
    }
    renderTick();
  });
}
function skip() {
  clearInterval(timer);
  S.fi = S.frames.length - 1;
  S.phase = 'result';
  S.showRep = true;
}
function speed() {
  S.spd = S.spd === 250 ? 90 : 250;
  if (S.phase === 'battle') play();
}
function next() {
  S.showRep = false;
  S.routeHide = false; /* danach öffnet sich die Kartenwahl als Fenster */
  const o = S.res.out;
  if (o === 'win') {
    const M = fieldMeta(),
      add = k => {
        {
          S.stash.push({ type: 'st', k });
          S.col[k] = (S.col[k] || 0) + 1;
        }
      };
    for (let n = trossLv(M, 'loot'); n > 0; n--) add(RK[rnd(RK.length)]);
    for (let n = trossLv(M, 'hunt'); n > 0; n--) add('l');
  }
  if (S.mp) return mpNext();
  if (endless() && livesLeft() <= 0) {
    /* Endlosmodus: mit der letzten Niederlage endet der Feldzug; gewertet wird der Score */
    const t = S.tab[''] || { w: 0 };
    S.phase = 'over';
    S.won = false;
    S.msg = `<b>Feldzug beendet.</b> ${lives() === 1 ? 'Die erste Niederlage' : `${lives()} Niederlagen`} – dein Heer hielt ${S.round} Schlachten durch und gewann ${t.w}.`;
  } else if (!endless() && S.round >= NB()) {
    /* nach der letzten Schlacht entscheidet die Rangliste: Platz 1 gewinnt den Feldzug */
    S.phase = 'over';
    S.won = rankOrder()[0].n === '';
    S.msg = S.won
      ? `<b>Sieg!</b> Platz 1 nach ${NB()} Schlachten – dein Heer hat den Feldzug gewonnen.`
      : `<b>Feldzug beendet.</b> Platz ${rankOrder().findIndex(x => x.n === '') + 1} nach ${NB()} Schlachten.`;
  }
  if (S.phase === 'over') {
    LB.sent = false;
    LB.list = null;
    lbLoad();
  } else {
    /* nach jeder Schlacht: neues Gelände wählen, nächster Gegner ist das nächste Volk */
    S.phase = 'route';
    /* Auswahl passend zur nächsten Schlacht: im letzten Drittel des Feldzugs große Felder; die Landschaft wechselt
       nur zu Nachbarn (20-biome.js) */
    S.ropts = mapRoute(S.map.i, S.round + 1, mapNb());
    const nx = S.ai[S.round % S.ai.length];
    S.msg = `Schlacht ${S.round} geschlagen. Nächster Gegner: ${nx.n} · ${FAC[nx.fac].n}. Wähle das nächste Schlachtfeld.`;
  }
}
/* Rangliste: Siege und Niederlagen je Heer ('' = du). d bleibt 0 – alte Spielstände kannten Unentschieden. */
function rec(n, out) {
  const t = (S.tab[n] = S.tab[n] || { w: 0, d: 0, l: 0 });
  if (out === 'win') t.w++;
  else t.l++;
}
const inv = o => (o === 'win' ? 'loss' : 'win'),
  rankPts = t => t.w * 3;
/* Reihenfolge der Rangliste; bei Gleichstand zählen die Siege, danach liegst du vorn */
const rankOrder = () =>
  [{ n: '', f: S.fac }, ...S.ai.map(a => ({ n: a.n, f: a.fac }))]
    .map(x => ({ ...x, t: S.tab[x.n] || { w: 0, d: 0, l: 0 } }))
    .sort((a, b) => rankPts(b.t) - rankPts(a.t) || b.t.w - a.t.w);
/* Die übrigen KI-Heere kämpfen paarweise; bei ungerader Zahl setzt eines aus (reihum).
   Diese Schlachten hängen nicht von der eigenen Aufstellung ab. Früher wurden sie beim Tipp auf „Schlacht“ gerechnet und
   machten dort rund zwei Drittel der Wartezeit aus. Jetzt rechnet sie der Browser vorab in einer ruhigen Minute nach
   dem Draft (aiDuelSoon); beim Start der Schlacht wird nur noch das Ergebnis eingetragen. Passt der Vorrat nicht mehr
   (anderes Wetter, andere Karte, geladener Spielstand, kein Leerlauf gewesen), wird wie früher sofort gerechnet. */
const DUELQ = { key: '', S: null, pr: null, i: 0, out: [], rest: '', h: 0 };
const duelKey = () =>
  [S.round, S.map.i, S.map.v || 0, S.map.flip || 0, S.wx, S.opp ? S.opp.n : '', S.ai.map(a => (a.army || []).length).join('.')].join('|');
function duelPairs() {
  const oth = S.ai.filter(a => a !== S.opp && a.army && a.army.length),
    rest = oth.length % 2 ? oth[(S.round - 1) % oth.length] : null;
  return { pr: oth.filter(a => a !== rest), rest: rest ? rest.n : '' };
}
function duelOne(a, b) {
  const cp = (x, side) => {
    const L = x.army.map(u => ({ ...u, pos: null }));
    place(L, side, S.map);
    return L;
  };
  const r = simulate(cp(a, 0), cp(b, 1), true, null, null, { map: S.map, w: S.wx });
  /* cas: Verluste je Regiment (für die Rekruten, 33-rekruten.js) */
  return { a: a.n, b: b.n, out: r.out, cas: r.casU };
}
/* nach dem Draft: je Leerlauf-Moment ein Duell vorausrechnen */
function aiDuelSoon() {
  if (S.mp || typeof setTimeout !== 'function') return;
  const idle = f => (typeof requestIdleCallback === 'function' ? requestIdleCallback(f, { timeout: 4000 }) : setTimeout(f, 700));
  const key = duelKey(),
    P = duelPairs();
  Object.assign(DUELQ, { key, S, pr: P.pr, rest: P.rest, i: 0, out: [], h: (DUELQ.h || 0) + 1 });
  const h = DUELQ.h,
    step = () => {
      /* inzwischen überholt (neue Runde, Neustart, Schlacht läuft schon)? */
      if (DUELQ.h !== h || !S || DUELQ.S !== S || S.mp || S.phase !== 'build' || duelKey() !== key || DUELQ.i + 1 >= DUELQ.pr.length) return;
      DUELQ.out.push(duelOne(DUELQ.pr[DUELQ.i], DUELQ.pr[DUELQ.i + 1]));
      DUELQ.i += 2;
      if (DUELQ.i + 1 < DUELQ.pr.length) idle(step);
    };
  if (P.pr.length > 1) idle(step);
}
function aiDuel() {
  const P = duelPairs(),
    pre = DUELQ.S === S && DUELQ.key === duelKey() ? DUELQ.out : [];
  DUELQ.h = (DUELQ.h || 0) + 1; /* laufendes Vorausrechnen anhalten */
  DUELQ.key = '';
  DUELQ.S = null;
  S.duel = null;
  S.duels = [];
  for (let i = 0; i + 1 < P.pr.length; i += 2) {
    const a = P.pr[i],
      b = P.pr[i + 1],
      z = pre.find(d => d.a === a.n && d.b === b.n) || duelOne(a, b);
    rec(a.n, z.out);
    rec(b.n, inv(z.out));
    S.duels.push({ a: a.n, b: b.n, out: z.out });
    hookEmit('duel', a, b, z);
  }
  S.duelRest = P.rest;
}
function route(i) {
  if (S.mp) return mpRoute(i);
  S.map = mkMap(i);
  S.round++;
  S.units.forEach(u => {
    u.pos = null;
  });
  place(S.units.filter(isK), 0, S.map);
  startRound();
}
function restart() {
  clearInterval(timer);
  if (S.mp) return mpLeave();
  newRun();
}
