/* Autobattler · Beute je Schlachtfeld (Florens, 3.12.2026: „Jedes Schlachtfeld gibt bestimmte Belohnungen, z. T.
   Rekruten, aber auch Steine oder Artefakte“; Skizze claude/rekruten-belohnungen.md).
   Die Kartenwahl zeigt bei jedem Feld, was ein Sieg dort einbringt. Die Art hängt an Landschaft und Gelände:
   Dörfer und Felder geben Rekruten (nur mit der Spieloption Rekruten), Berge und Geröll Erz, Ruinen und Sümpfe
   Gegenstände; die Rohstoff-Sorte und der Grundstein passen zur Landschaft. Große Felder geben mehr, dazu manchmal
   einen seltenen Stein. Besondere Schlachtfelder und der Drachenhort haben ihre eigene Belohnung und keine Beute.
   Die Beute wird beim Anzeigen der Kartenwahl ausgewürfelt (S.rwd[Karte]) und gilt für das gewählte Feld (S.rwdCur);
   nur ein Sieg bringt sie. Nur Einzelspiel. Die KI-Heere bekommen nach jedem Sieg ebenso Beute (bxAi). */
const BEUTE = {
  /* Arten (Register): n Name, ic Zeichen, w Grundgewicht, lager – auch für KI-Heere (landet im Lager);
     ok(i) – nur, wenn erfüllt; roll(i, X) – Inhalt (X = { big, late, B: Beute der Landschaft });
     txt(b) – Anzeige; give(b) – vergeben, gibt den Text zurück ('' = nichts bekommen).
     Weitere Arten: 33-beute-arten.js (Florens, 9.12.: „vielfältigere Belohnungen“) */
  k: {
    rek: {
      n: 'Rekruten',
      ic: '⚑',
      w: 0,
      ok: () => typeof rekOn === 'function' && rekOn(),
      roll: (i, X) => ({ n: BEUTE.rek * (X.big ? 2 : 1) }),
      txt: b => `${b.n} Rekruten`,
      give: b => ((S.rek = (S.rek || 0) + b.n), bxTxt(b))
    },
    roh: {
      n: 'Rohstoffe',
      ic: '⛏',
      w: 3,
      lager: 1,
      roll: (i, X) => ({ st: X.B.raw[rnd(X.B.raw.length)], n: X.big ? 3 : 2, q: (X.late ? 3 : 2) + (X.big ? 1 : 0) }),
      txt: b => bxStTxt(b, ''),
      give: b => bxStGive(b)
    },
    el: {
      n: 'Grundstein',
      ic: '◆',
      w: 2,
      lager: 1,
      roll: (i, X) => ({ st: X.B.el, n: 1, q: X.big || X.late ? 3 : 2 }),
      txt: b => bxStTxt(b, 'Grundstein '),
      give: b => bxStGive(b)
    },
    rel: {
      n: 'Gegenstand',
      ic: '⚔',
      w: 2,
      lager: 1,
      roll: (i, X) => {
        const q = (X.late ? 4 : 3) + (X.big ? 1 : 0);
        return { r: evRel('', q), q };
      },
      txt: b => `${RELI[b.r] ? RELI[b.r].n : 'Gegenstand'} (Güte ${b.q})`,
      give: b => (b.r ? (S.stash.push({ type: 'rel', r: b.r, q: b.q }), bxTxt(b)) : '')
    },
    sel: {
      n: 'seltener Stein',
      ic: '✦',
      w: 0,
      lager: 1,
      roll: (i, X) => ({ st: X.B.sel, n: 1, q: 1 }),
      txt: b => bxStTxt(b, 'seltener Stein '),
      give: b => bxStGive(b)
    }
  },
  /* Gewicht dazu je Gelände der Karte (MAPS[i][Gelände] nicht leer) und je Landschaft */
  feat: { village: { rek: 4, roh: 1 }, fields: { rek: 3 }, hills: { roh: 2 }, rubble: { roh: 2 }, ruins: { rel: 4 }, swamp: { rel: 2, el: 1 }, lava: { el: 3, sel: 1 }, forest: { roh: 1 } },
  /* Gewicht dazu auf großen Feldern (seltener Stein nur dort) */
  big: { sel: 2 },
  nurGross: ['sel'],
  bio: bioTeil('beute'),
  rek: 80 /* Rekruten; großes Feld ×2 */,
  /* Haken der Kartenwahl: vor(ropts) – vor dem Würfeln (darf Felder tauschen); nach() – danach */
  vor: [],
  nach: []
};
/* Steine: Text und Vergabe */
const bxStTxt = (b, pre) => `${b.n > 1 ? b.n + '× ' : ''}${pre}${RES[b.st].n} (Güte ${b.q})`,
  bxStGive = b => {
    for (let j = 0; j < b.n; j++) S.stash.push({ type: 'st', k: b.st, q: b.q });
    return bxTxt(b);
  };
const bxOn = () => !!S && !S.mp,
  bxBio = i => BEUTE.bio[bioOf(i)] || BEUTE.bio[''],
  /* Gewichte der Arten für Karte i (ai: nur Arten, die ins Lager gehen) */
  bxW = (i, ai) => {
    const M = MAPS[i],
      w = {};
    for (const k in BEUTE.k) w[k] = BEUTE.k[k].w;
    const add = o => Object.entries(o || {}).forEach(([k, v]) => k in w && (w[k] += v));
    for (const f in BEUTE.feat) if (M[f] && M[f].length) add(BEUTE.feat[f]);
    add(bxBio(i).w);
    if (M.big) add(BEUTE.big);
    else BEUTE.nurGross.forEach(k => (w[k] = 0));
    for (const k in w) if ((ai && !BEUTE.k[k].lager) || (BEUTE.k[k].ok && !BEUTE.k[k].ok(i))) w[k] = 0;
    return w;
  },
  bxPick = (w, not) => {
    const ks = Object.keys(w).filter(k => w[k] > 0),
      pref = ks.filter(k => !not.includes(k)),
      L = pref.length ? pref : ks;
    let y = Math.random() * L.reduce((s, k) => s + w[k], 0);
    for (const k of L) if ((y -= w[k]) < 0) return k;
    return L[0];
  },
  /* Beute würfeln: Art und Inhalt (not: diese Arten möglichst nicht; ai: nur Lager-Arten) */
  bxRoll = (i, not = [], ai = false) => {
    const k = bxPick(bxW(i, ai), not);
    return { k, ...BEUTE.k[k].roll(i, { big: !!MAPS[i].big, late: S.round >= 10, B: bxBio(i) }) };
  },
  /* Text: „2× Eisen (Güte 2)“; b.plus = zweite Beute (neutrale Heere, Wagnis) */
  bxTxt = b => (!b ? '' : b.plus ? `${bxTxt({ ...b, plus: null })} + ${bxTxt(b.plus)}` : BEUTE.k[b.k] ? BEUTE.k[b.k].txt(b) : '');
/* Beute vergeben (nach einem Sieg) */
function bxGive(b) {
  if (!b) return '';
  if (b.plus) return [bxGive({ ...b, plus: null }), bxGive(b.plus)].filter(Boolean).join(' + ');
  return BEUTE.k[b.k] ? BEUTE.k[b.k].give(b) || '' : '';
}

/* ── Anschlüsse ── */
/* Kartenwahl: Beute je Feld würfeln (nach Schatzkarte und besonderen Feldern, die vorher eingesetzt werden) */
{
  next = huelle('next', next, function (weiter) {
    weiter();
    S.rwd = {};
    if (!bxOn() || S.phase !== 'route' || !S.ropts) return;
    BEUTE.vor.forEach(f => f(S.ropts));
    const had = [];
    for (const i of S.ropts) {
      if ((S.rspec && S.rspec.i === i) || S.hort === i || MAPS[i].site) continue;
      const b = bxRoll(i, had);
      if (b.k === 'rel' && !b.r) continue;
      S.rwd[i] = b;
      had.push(b.k);
    }
    BEUTE.nach.forEach(f => f());
  });
  route = huelle('route', route, function (weiter, i) {
    S.rwdCur = bxOn() && S.rwd ? S.rwd[i] || null : null;
    return weiter(i);
  });
}
ROUTETAGS.push(i => {
  const b = bxOn() && S.rwd && S.rwd[i];
  return b ? `<span class="rwd">${BEUTE.k[b.k].ic} <b>Beute bei Sieg:</b> ${bxTxt(b)}</span>` : '';
});
hookOn('battle', r => {
  if (!bxOn() || !r || S.bxR === S.round) return;
  S.bxR = S.round;
  const b = S.rwdCur;
  S.rwdCur = null;
  if (b && r.out === 'win') S.bxMsg = bxGive(b);
});
/* KI-Heere: nach jedem Sieg dieselbe Art Beute vom Schlachtfeld (Florens, 3.12., 09:43) – in ihr Lager (Steine, Gegenstände) */
function bxAi(h) {
  if (!bxOn() || !h || h === S || !S.map || MAPS[S.map.i].site) return;
  const b = bxRoll(S.map.i, [], true);
  if (b.k === 'rek') h.rek = (h.rek || 0) + b.n;
  else if (b.k === 'rel') b.r && (h.rels = h.rels || []).push(b.r);
  else for (let j = 0; j < b.n; j++) (h.stash = h.stash || []).push({ type: 'st', k: b.st, q: b.q });
  h.bxN = (h.bxN || 0) + 1;
}
hookOn('battle', r => {
  if (!bxOn() || !r || S.bxR2 === S.round || r.out !== 'loss') return;
  S.bxR2 = S.round;
  bxAi(S.opp);
});
hookOn('duel', (a, b, z) => z.out === 'win' ? bxAi(a) : z.out === 'loss' ? bxAi(b) : 0);
hookOn('round', () => {
  if (!S || !S.bxMsg) return;
  const t = ` <b>Beute vom Schlachtfeld:</b> ${S.bxMsg}.`;
  S.msg0 = (S.msg0 || '') + t;
  S.msg = (S.msg || '') + t;
  S.bxMsg = '';
});
hookOn('newRun', () => {
  S.rwd = {};
  S.rwdCur = null;
  S.bxMsg = '';
});
const bxRules = ul =>
  ul([
    `<b>Beute je Schlachtfeld:</b> In der Kartenwahl steht bei jedem Feld, was ein Sieg dort einbringt; verlierst du, gibt es nichts. Die Beute passt zum Gelände: ${typeof REKO !== 'undefined' ? `Dörfer und Felder geben ${BEUTE.rek} Rekruten (nur mit der Spieloption Rekruten), ` : ''}Berge und Geröll Rohstoffe, Ruinen und Sümpfe Gegenstände, Lava Grundsteine; welche Rohstoffe und welcher Grundstein, hängt an der Landschaft. Große Felder geben mehr und manchmal einen seltenen Stein. Ab Schlacht 10 steigt die Güte. Besondere Schlachtfelder und der Drachenhort haben ihre eigene Belohnung. Die KI-Heere bekommen nach ihren Siegen ebenso Beute (nur Rohstoffe, Steine und Gegenstände).`,
    ...(typeof bxRules2 === 'function' ? bxRules2(x => x) : []),
    ...(typeof wagRules === 'function' ? wagRules(x => x) : [])
  ]);
