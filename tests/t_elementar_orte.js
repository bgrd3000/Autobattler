/* Elementar-Orte (Rollenspiel Prio 20; 33-elementar-orte.js, src/inhalt/orte/ort-el*.js; claude/rollenspiel-16-22.md):
   fünf besondere Schlachtfelder, der Sieger beschwört ein Elementar; ein Element-Stein im Lager bestimmt die Stufe. */
const click = (a, v) => CLICK({ target: { closest: () => ({ dataset: { a, v } }) } });
const chk = (c, m) => {
  if (!c) {
    console.log('FAIL', m);
    process.exitCode = 1;
  } else console.log('ok', m);
};
const start = f => {
  click('restart');
  click('fac', f || 'zw');
  click('autoD');
};
const clean = h => !/undefined|NaN|\[object/.test(h || '');
/* Ort → Stein, Element, Landschaft */
const ELO = { elfeuer: ['F', 'f', 'asche'], elwasser: ['I', 'i', 'sumpf'], elluft: ['B', 'b', 'steppe'], elerde: ['R', 'r', 'heide'], eldunkel: ['D', 'd', 'totes'] };
const neu = () => S.units.filter(u => U[u.t].cre && !u.__alt);
const markAlt = () => S.units.forEach(u => (u.__alt = 1));
const steine = K => S.stash.filter(s => s && s.type === 'st' && s.k === K);

/* ── Anmeldung ── */
{
  const K = Object.keys(ELO);
  chk(K.every(k => SITE2[k] && typeof SITE2[k].win === 'function' && HSITE[k]), 'alle fünf Elementar-Orte angemeldet (SITE2, HSITE)');
  chk(K.every(k => ORTE[k].karte.bio === ELO[k][2]), 'jeder Ort in seiner Landschaft (Asche, Sumpf, Steppe, Heide, Totes Land)');
  chk(K.every(k => RES[ELO[k][0]] && RES[ELO[k][0]].el === ELO[k][1]), 'Stein und Element passen zusammen');
  chk(K.every(k => [1, 2, 3].every(q => elOrtT(ELO[k][1], q) && U[elOrtT(ELO[k][1], q)].tier === q && U[elOrtT(ELO[k][1], q)].cre)), 'je Element und Güte 1–3 ein Elementarwesen der passenden Stufe');
  chk(elOrtT('f', 0) === elOrtT('f', 1) && elOrtT('f', 6) === elOrtT('f', 3), 'Güte außerhalb 1–3 wird auf 1–3 begrenzt');
  chk(/Elementar-Orte/.test(rulesHTML()) && clean(rulesHTML()), 'Regeln nennen die Elementar-Orte');
}

/* ── Sieg ohne Stein: Stufe ELOQ.ohne ── */
{
  start('zw');
  for (const k in ELO) {
    S.stash = S.stash.filter(s => !(s.type === 'st' && s.k === ELO[k][0]));
    markAlt();
    const r = elOrtWin(ELO[k][0], k, 'me'),
      N = neu();
    chk(N.length === 1 && U[N[0].t].tier === ELOQ.ohne && U[N[0].t].el === ELO[k][1], `${SITE2[k].n} ohne Stein: ein Elementar der Stufe ${ELOQ.ohne} (${N[0] && U[N[0].t].n})`);
    chk(r && r.gen && clean(r.note) && r.t3 === U[N[0].t].n && /Ohne/.test(r.note), `${SITE2[k].n}: Fenster nennt das Elementar und „ohne Stein“`);
  }
}

/* ── Sieg mit Stein: Güte bestimmt die Stufe, der Stein wird verbraucht ── */
{
  start('he');
  for (const q of [1, 2, 3]) {
    S.stash = S.stash.filter(s => !(s.type === 'st' && s.k === 'F'));
    S.stash.push({ type: 'st', k: 'F', q });
    markAlt();
    const r = elOrtWin('F', 'elfeuer', 'me'),
      N = neu();
    chk(N.length === 1 && N[0].t === elOrtT('f', q) && !steine('F').length, `Feuer-Stein Güte ${q} → ${U[elOrtT('f', q)].n} (Stufe ${q}), Stein verbraucht`);
    chk(new RegExp(`Güte ${q}`).test(r.note) && clean(r.note), `Fenster nennt Güte ${q}`);
  }
  /* mehrere Steine: der beste reicht – ein Stein über Güte 3 wird nicht verschwendet, wenn einer mit Güte 3 genügt */
  S.stash = S.stash.filter(s => !(s.type === 'st' && s.k === 'F'));
  S.stash.push({ type: 'st', k: 'F', q: 1 }, { type: 'st', k: 'F', q: 5 }, { type: 'st', k: 'F', q: 3 }, { type: 'st', k: 'F', q: 2 });
  markAlt();
  elOrtWin('F', 'elfeuer', 'me');
  chk(neu().length === 1 && U[neu()[0].t].tier === 3, 'mehrere Feuer-Steine: höchste erreichbare Stufe (3)');
  chk(
    steine('F')
      .map(s => s.q)
      .sort()
      .join() === '1,2,5',
    `der kleinste Stein, der Stufe 3 erreicht (Güte 3), wird verbraucht – Güte 5 bleibt (übrig: ${steine('F').map(s => s.q).join(', ')})`
  );
  S.stash = S.stash.filter(s => !(s.type === 'st' && s.k === 'F'));
  S.stash.push({ type: 'st', k: 'F', q: 1 }, { type: 'st', k: 'F', q: 2 });
  markAlt();
  elOrtWin('F', 'elfeuer', 'me');
  chk(neu().length === 1 && U[neu()[0].t].tier === 2 && steine('F').map(s => s.q).join() === '1', 'ohne Stein ab Güte 3: Güte 2 wird verbraucht, Güte 1 bleibt');
  /* andere Steine bleiben unberührt */
  S.stash.push({ type: 'st', k: 'I', q: 3 });
  const n0 = steine('I').length;
  markAlt();
  elOrtWin('F', 'elfeuer', 'me');
  chk(steine('I').length === n0, 'Wasser-Stein bleibt beim Glutkessel liegen');
}

/* ── KI-Heer gewinnt: Elementar der Stufe ELOQ.ki ── */
{
  start('or');
  const ai = S.ai[0],
    n0 = ai.units.length,
    r = elOrtWin('R', 'elerde', ai);
  const nu = ai.units.slice(n0);
  chk(r && !r.gen && nu.length === 1 && U[nu[0].t].tier === ELOQ.ki && U[nu[0].t].el === 'r', `KI-Heer am Herz des Berges: ${nu[0] && U[nu[0].t].n} (Stufe ${ELOQ.ki})`);
}

/* ── über die Schlacht: Sieg am Ort, Fenster, einmalig je Feldzug ── */
{
  start('zw');
  S.stash.push({ type: 'st', k: 'D', q: 2 });
  S.map.hsite = { k: 'eldunkel' };
  markAlt();
  S.round = 2;
  S.heroNew = null;
  hookEmit('battle', { out: 'win', casU: [], rep: [], frames: [] });
  const N = neu();
  chk(N.length === 1 && N[0].t === elOrtT('d', 2), `Sieg am Schattenbrunnen: ${N[0] && U[N[0].t].n} in der Reserve`);
  chk(S.heroNew && S.heroNew.gen && S.heroNew.site === 'eldunkel', 'Glückwunsch-Fenster vorbereitet');
  const h = heroModal();
  chk(clean(h) && h.includes(SITE2.eldunkel.n) && h.includes(U[N[0].t].n), 'Fenster zeigt Ort und Elementar');
  chk(heroFound().includes('site:eldunkel') && !heroSpecKinds().includes('eldunkel'), 'gewonnener Ort kommt in diesem Feldzug nicht wieder');
  chk(heroSpecKinds().includes('elfeuer'), 'die anderen Elementar-Orte bleiben möglich');
  /* verloren gegen ein KI-Heer: der Gegner beschwört */
  S.opp = S.ai[0];
  S.map.hsite = { k: 'elluft' };
  const n0 = S.opp.units.length;
  S.round = 3;
  hookEmit('battle', { out: 'loss', casU: [], rep: [], frames: [] });
  chk(S.opp.units.length === n0 + 1 && U[S.opp.units[n0].t].el === 'b', 'Niederlage an der Windharfe: der Gegner beschwört ein Luft-Elementar');
  chk(S.heroLost && S.heroLost.k === 'elluft' && !heroSpecKinds().includes('elluft'), 'Meldung „verloren“, der Ort ist vergeben');
  /* ein neuer Feldzug gibt die Orte wieder frei */
  start('zw');
  chk(heroSpecKinds().includes('eldunkel') && heroSpecKinds().includes('elluft'), 'neuer Feldzug: alle Elementar-Orte wieder möglich');
}

/* ── Elementar aus dem Ort spielt mit: aufstellen und kämpfen ── */
{
  start('ba');
  S.stash.push({ type: 'st', k: 'F', q: 3 });
  markAlt();
  elOrtWin('F', 'elfeuer', 'me');
  const u = neu()[0];
  let err = '';
  try {
    click('go', 'deploy');
    click('autoP');
    click('fight');
    click('skip');
  } catch (e) {
    err = e.message;
  }
  chk(!err && S.res, 'Schlacht mit dem beschworenen Elementar ohne Fehler ' + err);
  chk(S.units.includes(u), 'das Elementar bleibt im Heer');
}
