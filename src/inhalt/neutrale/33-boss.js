/* Autobattler · Boss-Schlachten (Florens, 4.12.2026, 21:36: „Nach vielen gewonnenen Schlachten kommen schwierige
   Boss-Schlachten. High risk high reward. Nur mit starker ausgerüsteter Armee zu besiegen.“)
   Multiple-Choice: nach einer Siegesserie, wählbar · Niederlage: ein Regiment geht verloren · Sieg: einzigartiges
   Boss-Artefakt und ein Verbündeter aus dem Gefolge · Monsterfürsten und Kriegsherren im Wechsel.
   ABLAUF: Nach BOSSQ.streak Siegen in Folge (ab Schlacht BOSSQ.from) hält ein Boss eines der Felder der Kartenwahl
   (S.rboss). Ausweichen geht – das Angebot bleibt, solange die Serie hält. Wählst du das Feld, kämpfst du in dieser
   Runde gegen den Boss statt gegen das geplante KI-Heer (wie ein neutrales Heer: S.neuOpp, 33-neutral.js; keine
   Rangliste, kein Erzfeind). Danach beginnt die Serie von vorn, und der nächste Boss ist von der anderen Art.
   MONSTERFÜRST (BOSSM): ein Monsterheer (neuArmy 'nm') mit (BOSSQ.ret + BOSSQ.retR × Schlacht)-fachem Wert des KI-Heeres, dazu der Fürst selbst
   als eigenes, riesiges Regiment (Einheiten unten, Figur in 48-gfx-boss.js).
   KRIEGSHERR (BOSSH): die Elite des stärksten KI-Heeres eines fremden Volkes – jedes Regiment BOSSQ.hs Sterne
   und BOSSQ.hq Güte mehr, aufgefüllt bis BOSSQ.herr-fachem Wert, angeführt von einem Kriegsherrn mit eigenem Namen.
   Werte ändern: BOSSQ. Neuer Monsterfürst: Eintrag in BOSSM (+ Einheit in BOSSU, Figur in 48-gfx-boss.js);
   Kriegsherr eines neuen Volkes: Eintrag in BOSSH (sonst gilt BOSSH['*']). Nur Einzelspiel. */
/* ret + retR × Schlacht: Wert des Monster-Gefolges gegenüber dem KI-Heer (wächst, weil der Fürst selbst nicht mitwächst);
   herr: Wert der Kriegsherren-Elite, hs/hq: Sterne/Güte mehr je Regiment. Gemessen (4.12., stärkstes KI-Heer als
   „starke Armee“): gegen ein gewöhnliches Heer ~75 % Siege, gegen einen Boss rund ein Drittel bis zur Hälfte davon. */
const BOSSQ = { on: 1, streak: 3, from: 4, ret: 1.25, retR: 0.05, herr: 1.55, hs: 0, hq: 2, ally: 3 /* ★★ (Stufe u.s, 31-erfahrung.js) */, aq: 4 };

/* ── Fürsten der Wildnis: eigene, riesige Einheiten (Volk Monster, nicht baubar) ── */
const BOSSU = {
  bTK: { n: 'Grimmzahn, der Trollkönig', role: 'monster', hp: 230, atk: 13, arm: 4, ini: 3, val: 16, spd: 5, cls: 'beast', bd: 'giant', tr: 1, meta: ['morale'], rg: 8, fear: 1, splash: 1, wp: '', sym: 'u-bear', dx: 'Ein Troll so alt wie die Steinbrücke – jede Wunde schließt sich, während er zuschlägt' },
  bHK: { n: 'Ymir, König der Hügel', role: 'monster', hp: 280, atk: 17, arm: 3, ini: 2, val: 18, spd: 5, cls: 'beast', bd: 'giant', tr: 1, meta: ['morale'], fear: 1, splash: 1, wp: '', sym: 'u-bear', dx: 'Der größte der Riesen; sein Baumstamm fegt ganze Glieder um' },
  bWM: { n: 'Die Weiße Mutter', role: 'monster', hp: 190, atk: 15, arm: 2, ini: 8, val: 16, spd: 9, cls: 'beast', tr: 1, meta: ['scent'], hunt: 1, fear: 1, wp: '', bk: 'tiger', sym: 'u-bear', dx: 'Die Säbelzahnkatze, nach der die Rudel jagen – sie springt zuerst an die Verwundeten' }
};
for (const t in BOSSU) {
  const u = { ...BOSSU[t], fac: 'nm', tier: 1, boss: 1 };
  u.rk = volkRk(u);
  u.lpm = Math.max(0.05, Math.round((u.hp / u.tr) * 100) / 100);
  u.hp = Math.max(1, Math.round(u.tr * u.lpm));
  U[t] = u;
  ROLE[t] = u.role;
  setDens(u);
  FMX[t] = fmOf(t);
}

/* Boss-Artefakte (Platz ✦ Artefakt der Charaktere, Werte schon in voller Stärke wie die Helden-Artefakte) */
const BOSSA = {
  xBTK: ['Trollherz', { hp: 24, arm: 2 }, { rg: 4 }, 'GE', '#7aa05a'],
  xBHK: ['Krone des Hügelkönigs', { hp: 20, atk: 4 }, { fear: 1 }, 'GE', '#c8a060'],
  xBWM: ['Fang der Weißen Mutter', { atk: 6, ini: 3 }, { hunt: 3 }, 'LI', '#f0ece0'],
  xBba: ['Kriegshorn des Großkhans', { hp: 16, atk: 4 }, { berserk: 1 }, 'GE', '#c06a3a'],
  xBde: ['Schattenkrone der Hexenkönigin', { atk: 4, ini: 4 }, { dodge: 0.25 }, 'MA', '#8a6ad0'],
  xBzw: ['Hammer des Hochkönigs', { atk: 6, arm: 2 }, { stun: 1 }, 'GE', '#d0a040'],
  xBor: ['Banner des Großmeisters', { hp: 20, ld: 4 }, { holy: 1 }, 'LI', '#e8e0c0'],
  xBhe: ['Sternenklinge des Phönixkönigs', { atk: 6, ini: 3 }, { echo: 0.25 }, 'LI', '#fff0a0'],
  xBgr: ['Herzholz des Ersten Baumes', { hp: 26, arm: 2 }, { root: 1 }, 'GE', '#6a8a3a'],
  xBmb: ['Schleimkrone des Moorkönigs', { hp: 22, atk: 3 }, { sap: 1 }, 'MA', '#6a9a8a'],
  xBsr: ['Sonnenschirm des Sonnenkönigs', { hp: 20, arm: 3 }, { banner: 1 }, 'GE', '#e0b040'],
  'xB*': ['Siegel des Kriegsherrn', { hp: 16, atk: 4, ini: 2 }, { fear: 1 }, 'GE', '#d0b060']
};
for (const id in BOSSA) {
  const [n, st, tr, ic, c] = BOSSA[id];
  RELI[id] = { n, ic, c, sl: 'a', leg: 1, boss: 1, tr: { ...tr }, d: '' };
  RS[id] = { ...st };
}

/* Monsterfürsten: Einheit, Gefolge (Gewichte), Artefakt, Verbündeter */
const BOSSM = [
  { u: 'bTK', w: { nTR: 4, nHB: 2, nWR: 1 }, a: 'xBTK', ally: 'nTR', t: 'Unter der Steinbrücke hat Grimmzahn seine Brut gesammelt.' },
  { u: 'bHK', w: { nRI: 2, nHB: 3, nTR: 2 }, a: 'xBHK', ally: 'nRI', t: 'Die Erde bebt: Ymir steigt mit seinen Riesen von den Hügeln.' },
  { u: 'bWM', w: { nSZ: 4, nWR: 3 }, a: 'xBWM', ally: 'nSZ', t: 'Im Schnee leuchten hundert Augenpaare – die Weiße Mutter jagt.' }
];
/* Kriegsherren je Volk: Namen und Artefakt ('*' für Völker ohne eigenen Eintrag) */
const BOSSH = {
  ...volkTeil('boss'),
  '*': { n: ['Der Kriegsherr'], a: 'xB*' }
};
/* Kriegsherren sind feste Charaktere: kein gewürfelter General trägt ihren Namen (33-feldherren.js) */
if (typeof namenFest === 'function') namenFest(...Object.values(BOSSH).flatMap(B => B.n));
const bossOn = () => !!BOSSQ.on && !!S && !S.mp && !!S.fac,
  bossKind = () => ((S.bossN || 0) % 2 ? 'herr' : 'monster'),
  bossH = f => BOSSH[f] || BOSSH['*'],
  /* stärkstes KI-Heer eines fremden Volkes (Vorbild des Kriegsherrn) */
  bossRefAi = () => {
    const L = (S.ai || []).filter(a => a.fac !== S.fac && !(VOLK[a.fac] && VOLK[a.fac].neu));
    return (L.length ? L : S.ai || []).slice().sort((a, b) => neuVal(b.army || b.units) - neuVal(a.army || a.units))[0] || null;
  };
/* Angebot für die nächste Kartenwahl festlegen: Art und welcher Boss */
function bossPlan() {
  const k = bossKind();
  if (k === 'monster') {
    const m = (S.bossM || 0) % BOSSM.length;
    return { k, m, n: U[BOSSM[m].u].n };
  }
  const ai = bossRefAi();
  if (!ai) return null;
  const H = bossH(ai.fac);
  return { k, f: ai.fac, ai: ai.n, n: H.n[(S.bossHn || 0) % H.n.length] };
}
const bossClone = o => JSON.parse(JSON.stringify(o));
/* Heer eines Monsterfürsten */
function bossMonster(P, ref) {
  const B = BOSSM[P.m],
    g0 = NEUQ.grow,
    w0 = NEUF.nm.w;
  NEUQ.grow = BOSSQ.ret + BOSSQ.retR * S.round;
  NEUF.nm.w = B.w;
  let A;
  try {
    A = neuArmy('nm', ref);
  } finally {
    NEUQ.grow = g0;
    NEUF.nm.w = w0;
  }
  const q = Math.min(10, Math.floor(S.round / 3) + BOSSQ.hq),
    s = S.round >= 16 ? 3 : S.round >= 9 ? 2 : 1,
    boss = { uid: S.uid++, t: B.u, s, b: zero(), f: 0, pos: null, el: '', q, kip: 1, lead: 1, ord: 'auto' };
  A.units.forEach(u => (u.lead = 0));
  A.units.unshift(boss);
  A.army.unshift(boss);
  return A;
}
/* Heer eines Kriegsherrn: Elite des stärksten fremden KI-Heeres */
function bossHerr(P, ref) {
  const ai = (S.ai || []).find(a => a.n === P.ai) || bossRefAi(),
    src = (ai.army && ai.army.length ? ai.army : ai.units).filter(u => !isK(u)),
    us = bossClone(src).map(u => {
      u.uid = S.uid++;
      u.s = Math.min(STMAX, (u.s || 1) + BOSSQ.hs);
      u.q = Math.min(10, (u.q || 0) + BOSSQ.hq);
      u.pos = null;
      u.lead = 0;
      if (u.ch) u.ch.id = S.uid++;
      return u;
    }),
    V = Math.max(neuVal(ref && ref.army) || 0, neuVal(src)) * BOSSQ.herr;
  /* bis zu 8 Klone (vorher 4): seit den neuen Bäumen (10.12.) bestehen KI-Heere öfter aus billigen Stufe-1-Regimentern,
     4 Klone reichten dann nicht bis zum BOSSQ.herr-fachen Wert (t_boss) */
  for (let k = 0; k < 8 && us.length && neuVal(us) < V; k++) {
    const c = bossClone(us[rnd(us.length)]);
    c.uid = S.uid++;
    c.ch = null;
    c.eq = {};
    us.push(c);
  }
  const best = us.slice().sort((a, b) => neuVal([b]) - neuVal([a]))[0];
  if (best) best.lead = 1;
  const king = { uid: S.uid++, t: 'KNG', s: 1, b: zero(), f: 0, pos: null, el: '', kr: S.round };
  return { n: P.n, fac: ai.fac, neu: 1, units: us, army: [...us, king], king, chr: [], stash: [], rels: [], form: '', smart: ai.smart || 1 };
}
/* Boss-Heer aufstellen (ref = Vorbild für den Wert, meist das geplante KI-Heer) */
function bossBuild(P, ref) {
  const A = P.k === 'monster' ? bossMonster(P, ref) : bossHerr(P, ref);
  A.boss = P;
  A.n = P.n;
  A.lead = P.n;
  A.gn = P.n;
  place(A.army, 1, S.map);
  A.army.forEach(u => {
    if (!isK(u)) u.pos = u.pos || { x: 0, y: 0 };
  });
  formPos(A.army, 1, S.map, 'linie');
  A.army.forEach(u => (u.ord = u.ord || 'auto'));
  return A;
}
/* Boss als Gegner dieser Runde (wie neuSwap in 33-neutral.js) */
function bossSwap(P) {
  const A = bossBuild(P, S.opp && !S.opp.neu ? S.opp : neuRef()),
    old = S.ename;
  S.neuOpp = A;
  S.neuR = S.round;
  S.bossR = S.round;
  S.opp = A;
  S.ename = `${A.n} · Boss`;
  if (old) {
    S.msg0 = (S.msg0 || '').split(old).join(S.ename);
    S.msg = (S.msg || '').split(old).join(S.ename);
  }
  if (S.enemy) S.enemy = A.army;
  if (typeof DUELQ !== 'undefined') DUELQ.key = '';
  return A;
}
const bossIsOpp = () => !!(S && S.opp && S.opp.boss && S.bossR === S.round);
/* Sieg: Artefakt (einzigartig – schon erbeutete werden durch ein anderes Boss-Artefakt ersetzt) und Verbündeter */
function bossWin(P) {
  const got = (S.bossArt = S.bossArt || []),
    want = P.k === 'monster' ? BOSSM[P.m].a : bossH(P.f).a,
    free = Object.keys(BOSSA).filter(id => !got.includes(id)),
    id = !got.includes(want) ? want : free.length ? free[rnd(free.length)] : '',
    out = [];
  if (id) {
    got.push(id);
    S.stash.push({ type: 'rel', r: id, q: BOSSQ.aq });
    out.push(`Artefakt <b>${RELI[id].n}</b> (✦, für einen Charakter) liegt im Lager`);
  }
  const at = P.k === 'monster' ? BOSSM[P.m].ally : ((S.opp.units || []).filter(u => !U[u.t].boss).sort((a, b) => (U[b.t].val || 0) - (U[a.t].val || 0))[0] || {}).t;
  if (at && U[at]) {
    const u = mk(at, '', Math.min(10, Math.floor(S.round / 3)));
    u.s = BOSSQ.ally;
    u.gn = `Gefolge ${prName('von', P.n)}`;
    S.units.push(u);
    out.push(`<b>${U[at].n}</b> (${sternTxt(u.s)}) aus dem Gefolge schließen sich dir an`);
  }
  return out.join(' · ');
}
/* Niederlage: das Regiment mit den schwersten Verlusten ist verloren (Charakter und Ausrüstung bleiben im Lager);
   das letzte Regiment bleibt immer */
function bossLoss(r) {
  const L = S.units.filter(u => !isK(u));
  if (L.length < 2) return '';
  const dead = {};
  (r.casU || []).forEach(([s, id, d]) => s === 0 && (dead[id] = (dead[id] || 0) + d));
  const sh = u => (dead[u.uid] || 0) / Math.max(1, typeof glTroops === 'function' ? glTroops(u) : U[u.t].tr || 1),
    v = L.slice().sort((a, b) => sh(b) - sh(a) || (U[b.t].val || 0) - (U[a.t].val || 0))[0];
  if (v.ch) {
    S.chr.push(v.ch);
    v.ch = null;
  }
  Object.values(eqOf(v)).forEach(e => e && e.r && S.stash.push({ type: 'rel', r: e.r, q: e.q || 2 }));
  v.eq = {};
  S.units = S.units.filter(u => u !== v);
  return `<b>${v.gn || U[v.t].n}</b> sind gefallen – das Regiment ist verloren. Charakter und Ausrüstung liegen im Lager.`;
}

/* ── Anschlüsse ── */
{
  /* Kartenwahl: nach der Siegesserie hält ein Boss eines der Felder */
  next = huelle('next', next, function (weiter) {
    weiter();
    S.rboss = null;
    if (!bossOn() || S.phase !== 'route' || !S.ropts || (S.bossW || 0) < BOSSQ.streak || S.round + 1 < BOSSQ.from) return;
    const free = S.ropts.filter(i => !(S.rspec && S.rspec.i === i) && S.hort !== i && !MAPS[i].site && !(S.rneu && S.rneu.i === i));
    const P = free.length && bossPlan();
    if (!P) return;
    S.rboss = { ...P, i: free[rnd(free.length)] };
  });
  route = huelle('route', route, function (weiter, i) {
    S.bossNext = bossOn() && S.rboss && S.rboss.i === i ? S.rboss : null;
    return weiter(i);
  });
}
ROUTETAGS.push(i => {
  const P = S.rboss;
  if (!P || P.i !== i) return '';
  const what = P.k === 'monster' ? 'Monsterfürst' : `Kriegsherr ${FAC[P.f] ? volkFall(P.f, 'g') : ''}`;
  return `<span class="hspec bossrt">☠ <b>Boss: ${P.n}</b> (${what}) hält dieses Feld – weit stärker als jedes Heer bisher. <b>Sieg:</b> einzigartiges Artefakt und ein Verbündeter aus dem Gefolge. <b>Niederlage:</b> dein Regiment mit den schwersten Verlusten ist verloren.</span>`;
});
hookOn('round', () => {
  if (!bossOn()) return;
  if (S.bossMsg) {
    S.msg0 = (S.msg0 || '') + S.bossMsg;
    S.msg = (S.msg || '') + S.bossMsg;
    S.bossMsg = '';
  }
  if (!S.bossNext) return;
  const P = S.bossNext;
  S.bossNext = null;
  const A = bossSwap(P),
    t = ` <b>☠ Boss-Schlacht:</b> ${P.k === 'monster' ? BOSSM[P.m].t : `${A.n} führt die Elite ${volkFall(A.fac, 'g')} – jedes Regiment erfahrener und besser ausgerüstet.`} Sieg: Artefakt und Verbündeter. Niederlage: ein Regiment ist verloren.`;
  S.msg0 = (S.msg0 || '') + t;
  S.msg = (S.msg || '') + t;
  if (typeof foeRound === 'function') foeRound();
});
hookOn('battle', r => {
  if (!bossOn() || !r || S.bossBR === S.round) return;
  S.bossBR = S.round;
  if (bossIsOpp()) {
    const P = S.opp.boss,
      t = r.out === 'win' ? bossWin(P) : r.out === 'loss' ? bossLoss(r) : '';
    S.bossMsg = t ? ` <b>☠ ${P.n}${r.out === 'win' ? ' ist besiegt' : ' siegt'}:</b> ${t}.` : '';
    (S.bossLog = S.bossLog || []).push({ r: S.round, n: P.n, out: r.out });
    S.bossW = 0;
    S.bossN = (S.bossN || 0) + 1;
    if (P.k === 'monster') S.bossM = (S.bossM || 0) + 1;
    else S.bossHn = (S.bossHn || 0) + 1;
    return;
  }
  if (r.out === 'win') S.bossW = (S.bossW || 0) + 1;
  else if (r.out === 'loss') S.bossW = 0;
});
hookOn('newRun', () => {
  S.bossW = 0;
  S.bossN = 0;
  S.bossM = 0;
  S.bossHn = 0;
  S.rboss = null;
  S.bossNext = null;
  S.bossMsg = '';
  S.bossArt = [];
  S.bossLog = [];
});
function bossRules(ul) {
  return ul([
    `<b>Boss-Schlachten:</b> Nach ${BOSSQ.streak} Siegen in Folge (ab Schlacht ${BOSSQ.from}) hält ein Boss eines der Felder in der Kartenwahl. Du kannst ausweichen – das Angebot bleibt, solange deine Siegesserie hält.`,
    `Im Wechsel: <b>Monsterfürsten</b> (${BOSSM.map(B => U[B.u].n).join(', ')}) mit ihrem Gefolge und <b>Kriegsherren</b>, die die Elite des stärksten fremden KI-Heeres führen (jedes Regiment ${BOSSQ.hs ? `${BOSSQ.hs} Stern und ` : ''}${BOSSQ.hq} Güte mehr, dazu Verstärkung). Ein Boss ist weit stärker als ein gewöhnliches Heer – nur ein gut ausgerüstetes Heer hat eine Chance.`,
    `<b>Sieg:</b> ein einzigartiges Boss-Artefakt (✦, für einen Charakter) und ein Verbündeter aus dem Gefolge (${sternTxt(BOSSQ.ally)}). <b>Niederlage:</b> wie jede Niederlage ein Leben – und dein Regiment mit den schwersten Verlusten ist verloren (Charakter und Ausrüstung kommen ins Lager). Danach beginnt die Serie von vorn.`
  ]);
}
