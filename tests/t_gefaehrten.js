/* Die Gefährten (33-gefaehrten.js, 33-ev-gefaehrten.js, 33-foe-rede.js) */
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
const clean = h => !/undefined|NaN|\[object/.test(h);
const NAMES = ['Malte', 'René', 'Mathis', 'Philipp', 'Kevin', 'Silvia', 'Marcus', 'Frederick', 'Florens', 'Quarto', 'Berthold', 'Georg', 'Nils'];

/* Helden */
chk(NAMES.every(n => Object.values(HERO).some(H => H.n.startsWith(n + ' ') && H.hf === '*')), 'alle ' + NAMES.length + ' als Wanderer-Helden');
chk(Object.keys(GEFH).every(c => CHR[c] && CHR[c].hero && RELI[GEFH[c].art[0]]), 'als Charaktere und mit Artefakt angemeldet');
chk(cpxSex('wSI', CHR.wSI) === 'w' && cpxSex('wMT', CHR.wMT) === 'm', 'Silvia als Frau gezeichnet');
start('zw');
chk(Object.keys(GEFH).every(c => heroFree('zw', 1).includes(c)), 'frei für jedes Volk');

/* Begegnungen: jede Karte, jede Wahl */
{
  const bad = [];
  for (const c of Object.keys(GEFH)) {
    const id = 'gef' + c.slice(1);
    for (let i = 0; i < EVT[id].o.length; i++) {
      start('or');
      S.units.push(mk(evBasic('or')), mk(evBasic('or')));
      ['s', 'p', 'a', 'l', 'c', 'h', 't'].forEach(k => S.stash.push({ type: 'st', k, q: 2 }, { type: 'st', k, q: 2 }));
      S.phase = 'build';
      S.evt = { id };
      const T = EVT[id];
      if (T.ok && !T.ok()) {
        bad.push(id + ' nicht möglich');
        continue;
      }
      const h = evtModal();
      if (!clean(h) || !h.includes(gefN(c))) bad.push(id + ' Fenster');
      const n0 = S.chr.length;
      try {
        click('evtPick', String(i));
      } catch (e) {
        bad.push(id + '#' + i + ': ' + e.message);
        continue;
      }
      if (!S.evRes || !clean(evtResModal())) bad.push(id + '#' + i + ' Rückmeldung');
      if (heroFound().includes(c)) {
        if (S.chr.length !== n0 + 1 || !S.heroNew || S.heroNew.c !== c || !clean(heroModal())) bad.push(id + '#' + i + ' Held');
        if (EVT[id].ok()) bad.push(id + ' kommt nach dem Anwerben wieder');
      }
    }
  }
  chk(!bad.length, `Begegnungen (${bad.join(', ') || 'alle Wahlen ok'})`);
}

/* Generäle */
{
  start('he');
  const save = FOEQ.gef;
  FOEQ.gef = 1;
  const got = S.ai.map(a => foeGen(a));
  FOEQ.gef = save;
  const first = got.map(g => g.split(' ')[0]);
  chk(first.every(n => NAMES.includes(n)) && new Set(first).size === first.length, `KI-Heere von Gefährten geführt, jeder einmal: ${got.join(', ')}`);
  chk(got.every(g => Object.values(GEFH).some(H => H.n === g)), 'unter vollem Namen, ohne gewürfelten Beinamen');
  /* wer ein Heer führt, ist kein freier Held */
  const led = GEFN[S.ai[0].gef];
  chk(!heroFree('he', 1).includes(led) && !EVT['gef' + led.slice(1)].ok(), 'Gefährte als General: nicht anwerbbar, keine Begegnung');
  /* Rede: stellt sich vor */
  S.opp = S.ai[0];
  S.round = 2;
  S.phase = 'build';
  hookEmit('round');
  chk(S.foeTalk.P[0].startsWith(`Ich bin ${S.opp.gn}.`), 'stellt sich in der Rede vor');
  /* besiegt: schließt sich manchmal an */
  const sj = FOEQ.join;
  FOEQ.join = 1;
  S.heroNew = null;
  hookEmit('battle', { out: 'win', casU: [] });
  FOEQ.join = sj;
  chk(heroFound().includes(led) && S.heroNew && S.heroNew.c === led && S.heroNew.src === 'foe' && !S.opp.gef && /ergibt sich/.test(heroModal()), `besiegter Gefährte schließt sich an: ${HERO[led].n}`);
  /* als Held: führt kein Heer mehr */
  S.foeGef = [];
  FOEQ.gef = 1;
  S.ai.forEach(a => (a.gn = null, a.gef = null));
  const again = S.ai.map(a => foeGen(a));
  FOEQ.gef = save;
  chk(!again.some(g => g.startsWith(HERO[led].n.split(' ')[0] + ' ')), 'dein Held führt kein feindliches Heer');
  chk(/Silvia/.test(foeRules(L => L.join(' '))), 'Regeltext nennt die Gefährten');
}
