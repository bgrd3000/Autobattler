/* Feldherren der KI-Heere (33-feldherren.js): keine gewürfelten Namen fester Charaktere; ein Gefährte als Feldherr ist
   er selbst (Bild, Held im Heer) */
{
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

  /* 1. Namenssperre */
  chk(nameWie('Ulfgar Bluthand') === 'wulfgar' && nameWie('Skritt') === 'skritch' && nameWie('Malte der Große') === 'malte', 'ähnliche und gleiche Namen werden erkannt');
  chk(nameFrei('Grubnak Eisenherz') && nameFrei('Der Alte vom Berg') && nameFrei('Bluthand'), 'Titel und Artikel machen Namen nicht gleich');
  const pool = [...Object.values(NEMN).flat(), ...NEMB, ...Object.values(VOLK).flatMap(V => V.nem || [])],
    nah = pool.filter(n => !nameFrei(n)).map(n => `${n} ~ ${nameWie(n)}`);
  chk(!nah.length, `Namenslisten ohne Anklang an feste Charaktere (${pool.length} Namen${nah.length ? ': ' + nah.join(', ') : ''})`);
  chk(festNamen().includes('Ragnar Schädelthron'), 'Kriegsherren (33-boss.js) zählen als feste Namen');
  namenFest('Testmund Ohnegleichen');
  chk(!nameFrei('Testmund') && !nameFrei('Ohnegleichen'), 'namenFest meldet weitere Namen an (z. B. Figuren einer Sage)');
  start('zw');
  {
    const L = [];
    for (let i = 0; i < 300; i++) L.push(feindName(['ba', 'de', 'zw', 'or', 'he', 'gr', 'mb', 'sr'][i % 8]));
    const bad = L.filter(n => !nameFrei(n));
    chk(!bad.length, `300 gewürfelte Namen, alle frei${bad.length ? ': ' + bad.slice(0, 4).join(', ') : ''}`);
  }
  /* ohne Feldherrn: Generäle tragen verschiedene, freie Namen */
  {
    const g = FOEQ.gef;
    FOEQ.gef = 0;
    S.ai.forEach(a => (a.gn = null, a.held = null, a.gef = null));
    const N = S.ai.map(a => foeGen(a));
    FOEQ.gef = g;
    chk(N.every(nameFrei) && new Set(N).size === N.length && S.ai.every(a => !a.held), `KI-Generäle: ${N.join(', ')}`);
  }

  /* 2. ein Gefährte führt ein Heer – als er selbst */
  start('he');
  {
    const g = FOEQ.gef;
    FOEQ.gef = 1;
    S.ai.forEach(a => (a.gn = null, a.held = null, a.gef = null));
    const ai = S.ai[0];
    foeGen(ai);
    FOEQ.gef = g;
    const c = ai.held;
    chk(c && GEFH[c] && ai.gn === HERO[c].n && GEFN[ai.gef] === c, `Gefährte als Feldherr: ${ai.gn}`);
    chk(feldherrCh(ai) && feldherrCh(ai).c === c && foeGenCh(ai).c === c, 'er dient im Heer und ist sein Bild');
    chk(heroLeads(c) && !heroFree('he', 1).includes(c), 'nicht frei, solange er führt');
    S.opp = ai;
    S.round = 2;
    S.phase = 'build';
    hookEmit('round');
    const T = S.foeTalk;
    chk(T && T.c === c && T.held === c && T.P[0].startsWith(`Ich bin ${HERO[c].n}.`) && !T.her.includes(c), 'Rede: sein Bild, stellt sich vor, nicht doppelt als Held an seiner Seite');
    chk(new RegExp(HERO[c].ti.slice(1, 6)).test(foeModal()), 'Fenster nennt seinen Beinamen');
    /* besiegt: schließt sich an, verlässt das feindliche Heer */
    const sj = FOEQ.join;
    FOEQ.join = 1;
    S.heroNew = null;
    hookEmit('battle', { out: 'win', casU: [] });
    FOEQ.join = sj;
    chk(S.heroNew && S.heroNew.c === c && allCh().some(ch => ch.c === c), 'besiegt: schließt sich dir an');
    chk(!ai.held && !ai.gef && !feldherrCh(ai) && ![...(ai.chr || []), ...ai.units.map(u => u.ch)].some(ch => ch && ch.c === c), 'und ist nicht mehr im feindlichen Heer');
    S.ai.forEach(a => (a.gn = null, a.held = null, a.gef = null));
    FOEQ.gef = 1;
    S.ai.forEach(a => foeGen(a));
    FOEQ.gef = g;
    chk(!S.ai.some(a => a.held === c || a.gn.includes(HERO[c].n.split(' ')[0])), 'dein Held führt kein feindliches Heer mehr');
    chk(S.ai.every(a => !a.held || GEFH[a.held]), 'nur Gefährten führen (Florens: „Nur die 13 Gefährten“)');
  }
  /* Bote: neuer Name, der Gefährte führt nicht mehr */
  start('or');
  {
    const g = FOEQ.gef;
    FOEQ.gef = 1;
    S.opp = S.ai[0];
    S.opp.gn = null;
    foeGen(S.opp);
    FOEQ.gef = g;
    const E = {};
    FOLC.bote.prep(E);
    chk(!S.opp.held && !S.opp.gef && S.opp.gn === E.gn && nameFrei(E.gn), `Bote löst den Feldherrn ab: ${E.gn}`);
  }
}
