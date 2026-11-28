/* Autobattler · Schlacht vorbereiten und rechnen (Seiten, Silberschatz), Ergebnis, Rangliste, Feldzug */
/* ── Schlacht zwischen zwei Seiten ─────────────────────────────────────────────────────────
   Eine Seite beschreibt ein Heer in eigenen Koordinaten (eigener Aufstellungsstreifen unten).
   Seite B wird für die Rechnung um 180° gedreht (x → GW − x, y → GH − y), außer abs = 1
   (KI-Heer, das schon oben aufgestellt ist). So rechnet der Server auch Mensch gegen Mensch. */
const flipP = p => ({ ...p, x: +(GW - p.x).toFixed(2), y: +(GH - p.y).toFixed(2) });
/* Söldner dieser Runde: einmal ausgelost, damit er schon beim Aufstellen angekündigt werden kann */
function mercType() {
  if (!S.mercR || S.mercR.r !== S.round) {
    const L = UBASE.filter(r => r[0] !== S.fac && U[r[1]]);
    S.mercR = { r: S.round, t: L[rnd(L.length)][1] };
  }
  return S.mercR.t;
}
/* das schwächste Regiment einer Liste (Ziel der Bestechung) */
const weakest = L =>
  L.filter(u => !U[u.t].king && !U[u.t].cre && !U[u.t].twr).sort(
    (a, b) => stats(a).hp * stats(a).atk - stats(b).hp * stats(b).atk
  )[0];
/* Vor der Schlacht: was Silberschätze beider Seiten bewirken */
function silverInfo() {
  const mine = lvl(S.col, 's'),
    opp = S.opp && !S.opp.human ? lvl(S.opp.col || {}, 's') : 0,
    L = [];
  if (mine >= 1) L.push('<b>Späher</b>: Das gegnerische Heer ist sichtbar („Gegner zeigen“).');
  if (mine >= 2)
    L.push(`<b>Söldner</b>: ${U[mercType()].n} (${FAC[U[mercType()].fac].n}) kämpft auf deiner Seite mit.`);
  if (mine >= 3) {
    const w = S.enemy && weakest(S.enemy);
    L.push(
      `<b>Bestechung</b>: ${w ? U[w.t].n : 'Das schwächste feindliche Regiment'} desertiert vor der Schlacht.`
    );
  }
  if (opp >= 2) L.push(`<b>Gegner</b>: Ein Söldner-Regiment kämpft auf seiner Seite mit.`);
  if (opp >= 3) {
    const w = weakest(fielded());
    L.push(
      `<b>Gegner</b>: Er besticht ${w ? 'dein Regiment ' + U[w.t].n : 'dein schwächstes Regiment'} – es fehlt in der Schlacht.`
    );
  }
  if (S.opp && S.opp.human) L.push('Ob dein Gegner Silber-Effekte hat, siehst du erst in der Schlacht.');
  return L.length
    ? `<div class="silv"><b>Silberschatz</b>${L.map(x => `<span>${x}</span>`).join('')}</div>`
    : '';
}
/* Seiten-Beschreibung für battle(): Einheiten, Boni (b), Feldlager-Boni (M), Strategie, Silber-Effekte */
function mySide() {
  const M = fieldMeta(),
    b = bonus(S.col),
    sv = lvl(S.col, 's');
  if (M.camp) b.kHp += 10;
  syncPieces();
  /* Silberschatz II: Söldner – ein fremdes Grundregiment kämpft mit; III: Bestechung */
  const extra = [];
  let merc = '';
  if (sv >= 2) {
    const m = mk(mercType(), '');
    place([m], 0, S.map);
    extra.push(m);
    merc = U[m.t].n + ' (' + FAC[U[m.t].fac].n + ')';
  }
  return {
    n: '',
    fac: S.fac,
    us: [...fielded(), ...extra, ...towerUnits(S.pieces)],
    bribe: sv >= 3,
    eyes: eyeList(S.pieces, lvl(S.col, 'a')),
    b,
    M,
    form: genOnField() ? (STRAT[S.form] ? S.form : 'linie') : '',
    gen: freeGen(S.chr),
    know: hasSpy() ? 1 : 0,
    merc
  };
}
function aiSide(ai) {
  const M = actMeta(ai.army),
    b = bonus(ai.col),
    sv = lvl(ai.col, 's'),
    extra = [];
  if (sv >= 2) {
    const L = UBASE.filter(r => r[0] !== ai.fac && U[r[1]]),
      m = mk(L[rnd(L.length)][1], '');
    place([m], 1, S.map);
    extra.push(m);
  }
  if (M.camp) b.kHp += 10;
  const P = aiPieces(ai.col);
  return {
    abs: 1,
    n: ai.n,
    fac: ai.fac,
    us: [...ai.army, ...extra, ...towerUnits(P)],
    eyes: eyeList(P, lvl(ai.col, 'a')),
    b,
    bribe: sv >= 3,
    M,
    form: STRAT[ai.form] ? ai.form : '',
    gen: freeGen(ai.chr),
    know: 0,
    merc: ''
  };
}
/* Rechnet die Schlacht A (unten) gegen B (oben) auf Karte m. Verändert m.mods (Belagerung, Brand, Hain). */
function battle(A, B, m, wx) {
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
    if (M.siege) {
      const f = R.forts.filter(([, y]) => foeHalf(y));
      if (f.length) {
        const [x, y] = f[rnd(f.length)];
        mod({ k: 'D', x, y, r: 1 });
      }
    }
    if (M.burn) {
      const p = s ? pt(GH / 2 + 2, GH - 2, i => R.ter[i] === 1) : pt(2, GH / 2 - 2, i => R.ter[i] === 1);
      if (p) mod({ k: 'A', x: p[0], y: p[1], r: 6 });
    }
    if (M.grove) {
      const ok = (i, x, y) =>
          R.dep[i] < 0.15 &&
          R.ter[i] === 0 &&
          !U2[s].some(u => u.pos && Math.hypot(u.pos.x - x, u.pos.y - y) < 6),
        p = s ? pt(2, GH - ZY - 2, ok) : pt(ZY + 2, GH - 2, ok);
      if (p) mod({ k: 'W', x: p[0], y: p[1], r: 4 });
    }
  });
  /* Silber: Bestechung – das schwächste feindliche Regiment fehlt */
  const bribed = ['', ''];
  [0, 1].forEach(s => {
    if (!S2[s].bribe) return;
    const f = U2[1 - s],
      c = f
        .filter(u => !U[u.t].king && !U[u.t].cre && !U[u.t].twr)
        .sort((a, b) => stats(a).hp * stats(a).atk - stats(b).hp * stats(b).atk)[0];
    if (c) {
      U2[1 - s] = f.filter(u => u !== c);
      bribed[s] = U[c.t].n;
    }
  });
  /* Startmoral: Zuversicht +10, Geleitschutz +5 */
  const mor = s => 100 + (S2[s].M.morale ? 10 : 0) + (S2[s].M.escort ? 5 : 0),
    eyes = [A.eyes || [], (B.eyes || []).map(fl)],
    bf = [A.form || '', B.form || ''];
  const r = simulate(U2[0], U2[1], false, A.b, B.b, {
    eyes,
    genFree: [A.gen || 0, B.gen || 0],
    form: bf,
    map: m,
    w: wx,
    drill: [A.M.drill ? 1 : 0, B.M.drill ? 1 : 0],
    mor: [mor(0), mor(1)],
    scent: [A.M.scent ? 1 : 0, B.M.scent ? 1 : 0],
    know: [A.know || 0, B.know || 0]
  });
  return Object.assign(r, { bribed, eyes, bf, merc: [A.merc || '', B.merc || ''] });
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
    bribed: two(r.bribed),
    merc: two(r.merc),
    bf: two(r.bf),
    eyes: two(r.eyes).map(L => L.map(fm))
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
  S.merc = r.merc[0];
  S.bribed = r.bribed[0];
  S.eyes = r.eyes;
  S.bf = r.bf;
}
/* Pioniere auf dem Feld setzen ihre Gratis-Schanze selbst vor die eigene Front */
function autoFort() {
  if (latBuild()) return withFrame(S.map, () => autoFort());
  if (!fieldMeta().fort1 || S.fort1 === S.round) return;
  S.fort1 = S.round;
  const R = baked(S.map),
    on = onboard(),
    cx = on.length ? on.reduce((a, u) => a + u.pos.x, 0) / on.length : GW / 2;
  for (let k = 0; k < 60; k++) {
    const x = cx + (Math.random() - 0.5) * 30,
      y = ZY + 2 + Math.random() * 6;
    if (standR(R, 'foot', x, y) && !on.some(u => Math.hypot(u.pos.x - x, u.pos.y - y) < 5)) {
      S.map.mods.push({ k: 'X', x: +x.toFixed(1), y: +y.toFixed(1), r: 4.5 });
      return;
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
    if (S.fi < S.frames.length - 1) S.fi++;
    else {
      clearInterval(timer);
      S.phase = 'result';
    }
    render();
  }, S.spd);
}
function skip() {
  clearInterval(timer);
  S.fi = S.frames.length - 1;
  S.phase = 'result';
}
function speed() {
  S.spd = S.spd === 250 ? 90 : 250;
  if (S.phase === 'battle') play();
}
function next() {
  S.showRep = false;
  const o = S.res.out;
  if (o === 'win') {
    const M = fieldMeta(),
      add = k => {
        {
          S.stash.push({ type: 'st', k });
          S.col[k] = (S.col[k] || 0) + 1;
        }
      };
    if (M.loot) add(RK[rnd(RK.length)]);
    if (M.hunt) add('l');
  }
  if (S.mp) return mpNext();
  if (S.round >= NB()) {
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
    S.ropts = MAPS.map((_, i) => i)
      .filter(i => i !== S.map.i)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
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
/* Die beiden KI-Heere, die nicht gegen dich kämpfen, schlagen eine eigene Schlacht; eines setzt aus */
/* die übrigen KI-Heere kämpfen paarweise; bei ungerader Zahl setzt eines aus (reihum) */
function aiDuel() {
  const oth = S.ai.filter(a => a !== S.opp && a.army && a.army.length),
    rest = oth.length % 2 ? oth[(S.round - 1) % oth.length] : null,
    pr = oth.filter(a => a !== rest);
  S.duel = null;
  S.duels = [];
  const cp = (a, side) => {
    const L = a.army.map(u => ({ ...u, pos: null, lost: 0 }));
    place(L, side, S.map);
    return L;
  };
  for (let i = 0; i + 1 < pr.length; i += 2) {
    const a = pr[i],
      b = pr[i + 1],
      z = simulate(cp(a, 0), cp(b, 1), true, bonus(a.col), bonus(b.col), { map: S.map, w: S.wx });
    rec(a.n, z.out);
    rec(b.n, inv(z.out));
    S.duels.push({ a: a.n, b: b.n, out: z.out });
  }
  S.duelRest = rest ? rest.n : '';
}
function route(i) {
  if (S.mp) return mpRoute(i);
  const was = isLat(S.map);
  S.map = mkMap(i);
  /* Türme und Augen bleiben stehen: bei Wechsel zwischen normaler und seitlicher Aufstellung umrechnen */
  if (was !== isLat(S.map)) (S.pieces || []).forEach(p => Object.assign(p, remapPt(p, isLat(S.map))));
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
