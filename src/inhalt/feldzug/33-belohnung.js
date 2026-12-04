/* Autobattler · Beute je Schlachtfeld (Florens, 3.12.2026: „Jedes Schlachtfeld gibt bestimmte Belohnungen, z. T.
   Rekruten, aber auch Steine oder Artefakte“; Skizze claude/rekruten-belohnungen.md).
   Die Kartenwahl zeigt bei jedem Feld, was ein Sieg dort einbringt. Die Art hängt an Landschaft und Gelände:
   Dörfer und Felder geben Rekruten (nur mit der Spieloption Rekruten), Berge und Geröll Erz, Ruinen und Sümpfe
   Gegenstände; die Rohstoff-Sorte und der Grundstein passen zur Landschaft. Große Felder geben mehr, dazu manchmal
   einen seltenen Stein. Besondere Schlachtfelder und der Drachenhort haben ihre eigene Belohnung und keine Beute.
   Die Beute wird beim Anzeigen der Kartenwahl ausgewürfelt (S.rwd[Karte]) und gilt für das gewählte Feld (S.rwdCur);
   nur ein Sieg bringt sie. Nur Einzelspiel. Die KI-Heere bekommen nach jedem Sieg ebenso Beute (bxAi). */
const BEUTE = {
  /* Art: Name, Anzeige, Grundgewicht */
  k: {
    rek: { n: 'Rekruten', ic: '⚑', w: 0 },
    roh: { n: 'Rohstoffe', ic: '⛏', w: 3 },
    el: { n: 'Grundstein', ic: '◆', w: 2 },
    rel: { n: 'Gegenstand', ic: '⚔', w: 2 },
    sel: { n: 'seltener Stein', ic: '✦', w: 0 }
  },
  /* Gewicht dazu je Gelände der Karte (MAPS[i][Gelände] nicht leer) und je Landschaft */
  feat: { village: { rek: 4, roh: 1 }, fields: { rek: 3 }, hills: { roh: 2 }, rubble: { roh: 2 }, ruins: { rel: 4 }, swamp: { rel: 2, el: 1 }, lava: { el: 3, sel: 1 }, forest: { roh: 1 } },
  bio: {
    '': { raw: ['h', 'l', 'n'], el: 'R', sel: 'L', w: { rek: 2 } },
    bluete: { raw: ['u', 'n', 'o'], el: 'B', sel: 'Y', w: { rek: 2 } },
    herbst: { raw: ['h', 'u', 'l'], el: 'R', sel: 'X', w: { roh: 1 } },
    heide: { raw: ['u', 'c', 'a'], el: 'D', sel: 'V', w: { rel: 2 } },
    winter: { raw: ['s', 'e', 'k'], el: 'I', sel: 'G', w: { el: 1 } },
    steppe: { raw: ['o', 'l', 'n'], el: 'B', sel: 'Z', w: { rek: 1, roh: 1 } },
    wueste: { raw: ['t', 'p', 'c'], el: 'F', sel: 'C', w: { rel: 1, el: 1 } },
    asche: { raw: ['p', 'k', 'e'], el: 'F', sel: 'A', w: { el: 2, sel: 1 } }
  },
  rek: 80 /* Rekruten; großes Feld ×2 */,
  big: 2 /* großes Feld: seltener Stein möglich (Gewicht) */
};
const bxOn = () => !!S && !S.mp,
  bxBio = i => BEUTE.bio[bioOf(i)] || BEUTE.bio[''],
  /* Gewichte der Arten für Karte i */
  bxW = i => {
    const M = MAPS[i],
      w = {};
    for (const k in BEUTE.k) w[k] = BEUTE.k[k].w;
    const add = o => Object.entries(o || {}).forEach(([k, v]) => (w[k] += v));
    for (const f in BEUTE.feat) if (M[f] && M[f].length) add(BEUTE.feat[f]);
    add(bxBio(i).w);
    if (M.big) w.sel += BEUTE.big;
    else w.sel = 0;
    if (!(typeof rekOn === 'function' && rekOn())) w.rek = 0;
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
  /* Beute würfeln: Art und Inhalt */
  bxRoll = (i, not = []) => {
    const k = bxPick(bxW(i), not),
      B = bxBio(i),
      big = !!MAPS[i].big,
      late = S.round >= 10;
    if (k === 'rek') return { k, n: BEUTE.rek * (big ? 2 : 1) };
    if (k === 'roh') return { k, st: B.raw[rnd(B.raw.length)], n: big ? 3 : 2, q: (late ? 3 : 2) + (big ? 1 : 0) };
    if (k === 'el') return { k, st: B.el, n: 1, q: big || late ? 3 : 2 };
    if (k === 'sel') return { k, st: B.sel, n: 1, q: 1 };
    const q = (late ? 4 : 3) + (big ? 1 : 0);
    return { k: 'rel', r: evRel('', q), q };
  },
  /* Text: „2× Eisen (Güte 2)“; b.plus = zweite Beute (neutrale Heere, 33-neutral.js) */
  bxTxt = b =>
    !b
      ? ''
      : b.plus
        ? `${bxTxt({ ...b, plus: null })} + ${bxTxt(b.plus)}`
        : b.k === 'rek'
        ? `${b.n} Rekruten`
        : b.k === 'rel'
          ? `${RELI[b.r] ? RELI[b.r].n : 'Gegenstand'} (Güte ${b.q})`
          : `${b.n > 1 ? b.n + '× ' : ''}${b.k === 'el' ? 'Grundstein ' : b.k === 'sel' ? 'seltener Stein ' : ''}${RES[b.st].n} (Güte ${b.q})`;
/* Beute vergeben (nach einem Sieg) */
function bxGive(b) {
  if (!b) return '';
  if (b.plus) return [bxGive({ ...b, plus: null }), bxGive(b.plus)].filter(Boolean).join(' + ');
  if (b.k === 'rek') {
    S.rek = (S.rek || 0) + b.n;
    return bxTxt(b);
  }
  if (b.k === 'rel') {
    if (!b.r) return '';
    S.stash.push({ type: 'rel', r: b.r, q: b.q });
    return bxTxt(b);
  }
  for (let j = 0; j < b.n; j++) S.stash.push({ type: 'st', k: b.st, q: b.q });
  return bxTxt(b);
}

/* ── Anschlüsse ── */
/* Kartenwahl: Beute je Feld würfeln (nach Schatzkarte und besonderen Feldern, die vorher eingesetzt werden) */
{
  const next0 = next;
  next = function () {
    next0();
    S.rwd = {};
    if (!bxOn() || S.phase !== 'route' || !S.ropts) return;
    const had = [];
    for (const i of S.ropts) {
      if ((S.rspec && S.rspec.i === i) || S.hort === i || MAPS[i].site) continue;
      const b = bxRoll(i, had);
      if (b.k === 'rel' && !b.r) continue;
      S.rwd[i] = b;
      had.push(b.k);
    }
  };
  const route0 = route;
  route = function (i) {
    S.rwdCur = bxOn() && S.rwd ? S.rwd[i] || null : null;
    return route0(i);
  };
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
  const b = bxRoll(S.map.i);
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
    `<b>Beute je Schlachtfeld:</b> In der Kartenwahl steht bei jedem Feld, was ein Sieg dort einbringt; verlierst du, gibt es nichts. Die Beute passt zum Gelände: ${typeof REKO !== 'undefined' ? `Dörfer und Felder geben ${BEUTE.rek} Rekruten (nur mit der Spieloption Rekruten), ` : ''}Berge und Geröll Rohstoffe, Ruinen und Sümpfe Gegenstände, Lava Grundsteine; welche Rohstoffe und welcher Grundstein, hängt an der Landschaft. Große Felder geben mehr und manchmal einen seltenen Stein. Ab Schlacht 10 steigt die Güte. Besondere Schlachtfelder und der Drachenhort haben ihre eigene Belohnung. Die KI-Heere bekommen nach ihren Siegen ebenso Beute.`
  ]);
