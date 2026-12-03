/* Autobattler · Neutrale Heere im Feldzug (Florens, 3.12.2026, 09:43; Völker und Einheiten in 19-neutral.js).
   KARTENWAHL: Mit NEUQ.p hält ab Schlacht NEUQ.from ein neutrales Heer eines der Felder (S.rneu = { i: Karte, f: Volk }).
   Wählst du es, kämpfst du in dieser Runde gegen das neutrale Heer statt gegen das geplante KI-Heer – dafür doppelte
   Beute (zweite Beute als b.plus, 33-belohnung.js). Welches Heer, hängt an der Landschaft (NEUBIO).
   EREIGNISSE: Banditen überfallen den Wagenzug, Raubritter fordern Wegzoll, eine Bestie lauert, Renegaten drohen –
   „Kämpfen“ macht das neutrale Heer zum Gegner dieser Runde (mit zusätzlicher Beute).
   STÄRKE: so viele Regimenter und so viel Wert (Wert × Sterne) wie das geplante KI-Heer, mindestens NEUQ.min je
   Regiment; der KI-Druck ab Schlacht 8 (33-ai-endlos.js) gilt auch für sie.
   Das neutrale Heer steht nicht in S.ai: keine Rangliste, kein Erzfeind, keine KI-Duelle. Gespeichert als S.neuOpp
   (36-save.js stellt es als Gegner wieder her). Nur Einzelspiel. */
const NEUQ = { p: 0.22, from: 3, grow: 1.05, min: 3 },
  /* Gewichte je Landschaft */
  NEUBIO = {
    '': { nb: 3, nk: 2, nr: 2, nm: 1 },
    bluete: { nb: 2, nk: 3, nr: 1, nm: 1 },
    herbst: { nb: 3, nk: 3, nr: 1, nm: 2 },
    heide: { nb: 2, nk: 1, nr: 1, nm: 3 },
    winter: { nb: 1, nk: 1, nr: 2, nm: 4 },
    steppe: { nb: 3, nk: 1, nr: 3, nm: 1 },
    wueste: { nb: 2, nk: 1, nr: 3, nm: 2 },
    asche: { nb: 1, nk: 1, nr: 2, nm: 4 }
  };
const neuOn = () => !!S && !S.mp && !!S.fac,
  wPick = w => {
    const ks = Object.keys(w).filter(k => w[k] > 0);
    let y = Math.random() * ks.reduce((s, k) => s + w[k], 0);
    for (const k of ks) if ((y -= w[k]) < 0) return k;
    return ks[0];
  },
  neuPick = i => wPick(NEUBIO[bioOf(i)] || NEUBIO['']),
  neuVal = L => (L || []).filter(u => !isK(u)).reduce((t, u) => t + (U[u.t].val || 1) * (MULT[u.s] || 1), 0),
  /* das KI-Heer, gegen das diese Runde eigentlich gekämpft würde */
  neuRef = () => foeFor(S.map && S.map.i, S.round);
/* ein neutrales Heer für die laufende Runde aufstellen; ref = Vorbild für Zahl und Wert der Regimenter */
function neuArmy(f, ref) {
  const R = ((ref && ref.army) || []).filter(u => !isK(u)),
    n = Math.max(3, R.length || 4),
    V = Math.max(neuVal(R) * NEUQ.grow, n * NEUQ.min),
    W = NEUF[f].w,
    q = Math.min(6, Math.floor(S.round / 3)),
    us = [];
  for (let i = 0; i < n; i++) us.push({ uid: S.uid++, t: wPick(W), s: 1, b: zero(), f: 0, pos: null, el: '', q, kip: 1 });
  /* Sterne verteilen, bis der Wert reicht (höchstens 3 Sterne) */
  for (let k = 0; k < 40 && neuVal(us) < V; k++) {
    const L = us.filter(u => u.s < 3);
    if (!L.length) break;
    L[rnd(L.length)].s++;
  }
  const king = { uid: S.uid++, t: 'KNG', s: 1, b: zero(), f: 0, pos: null, el: '', kr: S.round, ins: [] },
    army = [...us, king],
    L = NEUF[f].names;
  place(army, 1, S.map);
  army.forEach(u => {
    if (!isK(u)) u.pos = u.pos || { x: 0, y: 0 };
  });
  formPos(army, 1, S.map, 'linie');
  army.forEach(u => (u.ord = 'auto'));
  return { n: L[rnd(L.length)], fac: f, neu: 1, units: us, army, king, chr: [], stash: [], rels: [], form: '', smart: 0 };
}
/* Gegner dieser Runde durch ein neutrales Heer ersetzen */
function neuSwap(f) {
  const A = neuArmy(f, S.opp && !S.opp.neu ? S.opp : neuRef()),
    old = S.ename;
  S.neuOpp = A;
  S.neuR = S.round;
  S.opp = A;
  S.ename = `${A.n} · ${NEUF[f].n}`;
  if (old) {
    S.msg0 = (S.msg0 || '').split(old).join(S.ename);
    S.msg = (S.msg || '').split(old).join(S.ename);
  }
  if (S.enemy) S.enemy = A.army;
  if (typeof DUELQ !== 'undefined') DUELQ.key = '';
  return A;
}
/* Beute für einen Kampf gegen ein neutrales Heer: zur Beute des Feldes eine zweite */
function neuLoot() {
  if (typeof bxRoll !== 'function' || !S.map || MAPS[S.map.i].site) return;
  const b = S.rwdCur || bxRoll(S.map.i);
  if (!b.plus) S.rwdCur = { ...b, plus: bxRoll(S.map.i) };
}

/* Zufall für ein neutrales Feld in der Kartenwahl (33-welt-wahl.js: statt Zufall die wandernden Heere der Karte) */
function neuRand() {
  return Math.random() < NEUQ.p;
}
const neuFree = i => !(S.rspec && S.rspec.i === i) && S.hort !== i && !MAPS[i].site;
/* ein neutrales Heer hält Feld i: Schild und doppelte Beute */
function neuHold(i, f, x) {
  S.rneu = { i, f, ...(x || {}) };
  if (S.rwd && typeof bxRoll === 'function') {
    const b = S.rwd[i] || bxRoll(i);
    S.rwd[i] = { ...b, plus: bxRoll(i) };
  }
}
/* ── Anschlüsse ── */
/* Kartenwahl: manchmal hält ein neutrales Heer eines der Felder (doppelte Beute) */
{
  const next0 = next;
  next = function () {
    next0();
    S.rneu = null;
    if (!neuOn() || S.phase !== 'route' || !S.ropts || S.round + 1 < NEUQ.from || !neuRand()) return;
    const free = S.ropts.filter(neuFree);
    if (!free.length) return;
    const i = free[rnd(free.length)];
    neuHold(i, neuPick(i));
  };
  const route0 = route;
  route = function (i) {
    S.neuNext = neuOn() && S.rneu && S.rneu.i === i ? S.rneu.f : null;
    return route0(i);
  };
  /* Rangliste: neutrale Heere zählen nicht */
  const rec0 = rec;
  rec = function (n, out) {
    if (S && S.opp && S.opp.neu && n === S.opp.n) return;
    return rec0(n, out);
  };
}
ROUTETAGS.push(i => {
  if (!S.rneu || S.rneu.i !== i) return '';
  const nx = foeFor(i, S.round + 1);
  return `<span class="hspec">⚔ <b>${S.rneu.hn ? S.rneu.hn + ' · ' : ''}${NEUF[S.rneu.f].n}</b> halten dieses Feld – du kämpfst gegen sie statt gegen ${nx ? nx.n : 'das nächste Heer'}. Doppelte Beute.</span>`;
});
hookOn('round', () => {
  if (!neuOn()) return;
  if (S.neuR !== S.round) S.neuOpp = null;
  if (S.neuNext) {
    const A = neuSwap(S.neuNext);
    S.neuNext = null;
    const t = ` <b>⚔ ${NEUF[A.fac].n}:</b> ${A.n} halten das Feld. ${NEUF[A.fac].d}`;
    S.msg0 = (S.msg0 || '') + t;
    S.msg = (S.msg || '') + t;
  }
});
hookOn('battle', r => {
  if (!neuOn() || !r || !S.opp || !S.opp.neu) return;
  /* ein neutrales Heer wird nicht zum Erzfeind (33-glory.js läuft vorher) */
  if (S.nem && S.nem.ai === S.opp.n) {
    S.nem = null;
    S.glNemMsg = '';
  }
});
hookOn('newRun', () => {
  S.rneu = null;
  S.neuOpp = null;
  S.neuNext = null;
});

/* ── Ereignisse: Begegnungen mit neutralen Heeren ── */
const neuFight = f => (neuSwap(f), neuLoot(), `${S.opp.n} stellen sich zur Schlacht – sie sind dein Gegner in dieser Runde. Sieg bringt zusätzliche Beute.`),
  neuEvOk = () => neuOn() && S.round >= NEUQ.from && !S.neuOpp && !!S.map;
Object.assign(EVT, {
  neuUeberfall: {
    n: 'Überfall auf den Wagenzug',
    when: 'any',
    ok: neuEvOk,
    t: () => 'Banditen springen aus dem Unterholz und fallen über den Wagenzug her.',
    o: [
      { n: 'Kämpfen', d: () => 'Die Banditen sind dein Gegner in dieser Runde (statt des geplanten Heeres). Sieg: zusätzliche Beute.', go: () => neuFight('nb') },
      { n: 'Wagen opfern', d: () => 'Gib 2 Rohstoffe ab.', ok: () => evRawN() >= 2, go: () => (evPayAny(2), 'Die Banditen ziehen mit ihrer Beute ab.') },
      { n: 'Fliehen', d: () => ewD.big(evRegs(), 'ld', -2, 'Alle Regimenter') + '.', go: () => (ew.big(evRegs(), 'ld', -2), 'Das Heer entkommt, aber die Männer sind erschüttert.') }
    ]
  },
  neuZoll: {
    n: 'Wegzoll',
    when: 'any',
    ok: neuEvOk,
    t: () => 'Gepanzerte Reiter versperren die Furt. Ihr Herr fordert Zoll für jedes Banner.',
    o: [
      { n: 'Zahlen', d: () => 'Gib 1 Silber ab.', ok: () => evStone('s').length > 0, go: () => (evPay('s'), 'Der Zoll ist gezahlt. Die Ritter lassen euch passieren.') },
      { n: 'Verweigern', d: () => 'Die Raubritter sind dein Gegner in dieser Runde. Sieg: zusätzliche Beute.', go: () => neuFight('nk') }
    ]
  },
  neuBestie: {
    n: 'Spuren im Schnee',
    when: 'any',
    ok: neuEvOk,
    t: () => 'Gerissene Ochsen, Spuren so groß wie Schilde. Etwas jagt das Heer.',
    o: [
      { n: 'Jagen', d: () => 'Die Bestien sind dein Gegner in dieser Runde. Sieg: zusätzliche Beute.', go: () => neuFight('nm') },
      { n: 'Wachen verdoppeln', d: () => ewD.big(evRegs(), 'ini', -2, 'Alle Regimenter') + ' (müde Wachen).', go: () => (ew.big(evRegs(), 'ini', -2), 'Die Nacht bleibt ruhig, aber das Heer ist müde.') }
    ]
  },
  neuRenegat: {
    n: 'Abtrünnige',
    when: 'any',
    ok: neuEvOk,
    t: () => 'Ein Haufen Fahnenflüchtiger lagert am Weg. Ihr Hauptmann verlangt Silber – oder er holt es sich.',
    o: [
      { n: 'Abfinden', d: () => 'Gib 1 Silber ab.', ok: () => evStone('s').length > 0, go: () => (evPay('s'), 'Die Renegaten nehmen das Silber und ziehen weiter.') },
      { n: 'Angreifen', d: () => 'Die Renegaten sind dein Gegner in dieser Runde. Sieg: zusätzliche Beute.', go: () => neuFight('nr') }
    ]
  }
});
function neuRules(ul) {
  return ul([
    `<b>Neutrale Heere:</b> ${Object.values(NEUF)
      .map(N => `<b>${N.n}</b> – ${N.d}`)
      .join(' ')}`,
    `Ab Schlacht ${NEUQ.from} hält manchmal (${Math.round(NEUQ.p * 100)} %) ein neutrales Heer eines der Felder in der Kartenwahl. Wählst du es, kämpfst du in dieser Runde gegen das neutrale Heer statt gegen das geplante KI-Heer – dafür gibt es doppelte Beute. Welches Heer, hängt an der Landschaft (Monster im Winter und im Aschenland, Raubritter im Herbst- und Blütenland …). Auch Ereignisse bringen Begegnungen: Überfall auf den Wagenzug, Wegzoll, eine Bestie, Abtrünnige.`,
    `Neutrale Heere sind so groß und so stark wie das KI-Heer der gleichen Schlacht; der Druck ab Schlacht ${AIX.from} gilt auch für sie. Sie stehen nicht in der Rangliste und werden nicht zum Erzfeind. Ein verlorener Kampf kostet ein Leben wie jeder andere.`
  ]);
}
