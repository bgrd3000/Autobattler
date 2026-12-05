/* Autobattler · Schatzkarte und Artefakt-Sätze (Florens, 2.12.)
   SCHATZKARTE: drei Teile (S.tmap). Teile gibt es nach Siegen (TMQ.win) und aus Ereignissen (Ketten in 33-ev-ketten.js).
   Sind alle drei beisammen, ersetzt in der nächsten Kartenwahl der Drachenhort eines der Felder (Schild „Schatzkarte“).
   Gewinnst du dort, gehört dir der Hort: zwei Gegenstände der Güte 5, ein seltener Stein (Güte 2) und zwei Rohstoffe
   der Güte 4; die Karte ist verbraucht. Verlierst du, bleibt die Karte – der Hort taucht wieder auf.
   ARTEFAKT-SÄTZE (ASETS): Trägt das Heer alle Stücke eines Satzes (angelegt, an Regimentern oder Charakteren), wirkt der
   Satz-Bonus auf alle eigenen Regimenter. Sätze: das Erbe der Gruftkönige (die drei Fundstücke der besonderen
   Schlachtfelder), je Volk die drei Artefakte seiner Helden, die Artefakte der vier Wanderer. Nur Einzelspiel. */
const TMQ = { win: 0.2, need: 3 };
const ASETS = {
  gruft: { n: 'Erbe der Gruftkönige', r: ['xSW', 'xCR', 'xHO'], fx: { atk: 1, ld: 1 }, d: 'alle Regimenter +1 Angriff, +1 Mut' },
  wand: { n: 'Gefährten der Straße', r: ['xKA', 'xMI', 'xAN', 'xNA'], fx: { ini: 1, hpP: 5 }, d: 'alle Regimenter +1 Initiative, +5 % LP' }
};
/* je Volk ein Satz aus den Artefakten seiner drei Helden */
for (const f of FK) {
  const r = Object.keys(HERO)
    .filter(c => HERO[c].hf === f)
    .map(c => HERO[c].art[0]);
  if (r.length) ASETS['v' + f] = { n: `Schätze ${FAC[f].gn || 'der ' + FAC[f].n}`, r, fx: { hpP: 10 }, d: 'alle Regimenter +10 % LP' };
}
const hortIdx = () => MAPS.findIndex(M => M.n === 'Drachenhort' && !M.big && !M.site),
  /* angelegte Gegenstände des Heeres (Regimenter und Charaktere) */
  setGear = () => {
    const L = [];
    const add = o => Object.values(o.eq || {}).forEach(e => e && e.r && L.push(e.r));
    S.units.forEach(add);
    (typeof allCh === 'function' ? allCh() : S.chr).forEach(add);
    return L;
  },
  setsOn = () => {
    const G = new Set(setGear());
    return Object.keys(ASETS).filter(k => ASETS[k].r.every(r => G.has(r)));
  };

/* ── Schatzkarte ── */
function tmapGain(n = 1) {
  S.tmap = Math.min(TMQ.need, (S.tmap || 0) + n);
  return S.tmap >= TMQ.need
    ? 'Die Schatzkarte ist vollständig – sie führt zum Drachenhort.'
    : `Ein Teil der Schatzkarte (${S.tmap} von ${TMQ.need}).`;
}
{
  next = huelle('next', next, function (weiter) {
    weiter();
    S.hort = null;
    if (S.mp || S.phase !== 'route' || !S.ropts || !S.ropts.length || (S.tmap || 0) < TMQ.need) return;
    const h = hortIdx();
    S.hortWay = null;
    if (h < 0 || (S.map && S.map.i === h)) return;
    const free = S.ropts.map((_, j) => j).filter(j => !(S.rspec && S.rspec.i === S.ropts[j]));
    /* Der Hort liegt im Aschenland. Ist er nicht in Reichweite (Landschaft kein Nachbar), weist die Karte den Weg:
       ein Feld, das der Asche näher ist (Florens, 2.12.: keine Sprünge zwischen Landschaften) */
    if (S.map && !bioOk(S.map.i, h)) {
      const d0 = bioDist(bioOf(S.map.i), bioOf(h)),
        closer = i => bioDist(bioOf(i), bioOf(h)) < d0 && bioOk(S.map.i, i);
      let w = S.ropts.find(closer);
      if (w == null && free.length) {
        const L = MAPS.map((_, i) => i).filter(i => !MAPS[i].site && !!MAPS[i].big === !!MAPS[S.ropts[free[0]]].big && closer(i));
        if (L.length) S.ropts[free[free.length - 1]] = w = L[rnd(L.length)];
      }
      if (w != null) S.hortWay = w;
      return;
    }
    if (!S.ropts.includes(h)) {
      if (!free.length) return;
      S.ropts[free[free.length - 1]] = h;
    }
    S.hort = h;
  });
}
ROUTETAGS.push(i =>
  S.hort === i
    ? `<span class="hspec">🗺 <b>Schatzkarte:</b> Hier liegt der Drachenhort – gewinne die Schlacht und er gehört dir</span>`
    : S.hortWay === i
      ? `<span class="hspec">🗺 <b>Schatzkarte:</b> Der Weg zum Drachenhort führt hier entlang (${bioName(bioOf(i))})</span>`
      : ''
);
hookOn('round', () => {
  if (!S || mpOff('sets') || !S.fac) return;
  S.hortOn = !!(S.map && S.map.i === hortIdx() && (S.tmap || 0) >= TMQ.need);
  if (S.hortOn) {
    const t = ' <b>🗺 Drachenhort:</b> Gewinne diese Schlacht, und der Hort gehört dir.';
    S.msg0 = (S.msg0 || '') + t;
    S.msg = (S.msg || '') + t;
  }
  /* Sätze: neu vollständige melden */
  const on = setsOn(),
    neu = on.filter(k => !(S.setSeen || []).includes(k));
  if (neu.length) {
    S.setSeen = [...(S.setSeen || []), ...neu];
    const t = ' ' + neu.map(k => `<b>Satz vollständig: ${ASETS[k].n}</b> (${ASETS[k].d}).`).join(' ');
    S.msg0 = (S.msg0 || '') + t;
    S.msg = (S.msg || '') + t;
  }
});
hookOn('battle', r => {
  if (!S || S.mp || !S.fac || !r || S.trR === S.round) return;
  S.trR = S.round;
  if (S.hortOn && r.out === 'win') {
    const L = [evRel('', 5), evRel('', 5)].filter(Boolean);
    L.forEach(x => S.stash.push({ type: 'rel', r: x, q: 5 }));
    const k = ESR[rnd(ESR.length)];
    S.stash.push({ type: 'st', k, q: 2 });
    const raw = evGain(2, null, 4);
    S.tmap = 0;
    S.hortOn = false;
    S.heroNew = S.heroNew || { hort: 1, rel: L, st: k, raw };
    return;
  }
  if (r.out === 'win' && (S.tmap || 0) < TMQ.need && Math.random() < TMQ.win) S.trMsg = tmapGain(1);
});
hookOn('round', () => {
  if (S && S.trMsg) {
    S.msg0 = (S.msg0 || '') + ' 🗺 ' + S.trMsg;
    S.msg = (S.msg || '') + ' 🗺 ' + S.trMsg;
    S.trMsg = '';
  }
});
hookOn('newRun', () => {
  S.tmap = 0;
  S.hort = null;
  S.hortOn = false;
  S.setSeen = [];
  S.trMsg = '';
});

/* ── Artefakt-Sätze in der Schlacht (nur eigene Regimenter) ── */
EVB.push((u, b) => {
  if (!S || !S.units || !S.units.includes(u)) return;
  for (const k of setsOn()) evBuf(b, ASETS[k].fx);
});

const trRules = ul =>
  ul([
    `<b>Schatzkarte:</b> Nach einem Sieg findet ihr manchmal ein Teil (${Math.round(TMQ.win * 100)} %), dazu kommen Teile aus Ereignissen. Sind ${TMQ.need} Teile beisammen, führt sie zum <b>Drachenhort</b> im Aschenland: Steht das Heer in der Wüste oder im Aschenland, liegt er in der nächsten Kartenwahl; sonst zeigt die Karte Feld für Feld den Weg dorthin. Gewinnt ihr dort, gehört euch der Hort: zwei Gegenstände der Güte 5, ein seltener Stein und zwei edle Rohstoffe.`,
    `<b>Artefakt-Sätze:</b> Trägt das Heer alle Stücke eines Satzes, wirkt ein Bonus auf alle eigenen Regimenter – ${Object.values(ASETS)
      .map(s => `<b>${s.n}</b> (${s.r.map(r => (RELI[r] ? RELI[r].n : r)).join(', ')}: ${s.d})`)
      .join('; ')}.`
  ]);
