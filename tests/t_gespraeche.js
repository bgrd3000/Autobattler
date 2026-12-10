/* Lagergespräche (Rollenspiel Prio 18; 33-ev-gespraeche.js; claude/rollenspiel-16-22.md): ein Charakter mit Haltung
   spricht dich am Feuer an, die Antwort bewegt die Gesinnung; „Das Versprechen“ kommt zwei Runden später zurück. */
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
const reich = () => ['s', 'p', 'a', 'l', 'c', 'h', 't'].forEach(k => S.stash.push({ type: 'st', k, q: 2 }, { type: 'st', k, q: 2 }));
/* Karte ziehen wie das Spiel (prep), Wahl i treffen */
const zieh = id => {
  const T = EVT[id],
    E = { id };
  if (T.why) E.why = T.why(evCtx());
  if (T.prep) T.prep(E, evCtx());
  S.evt = E;
  S.phase = 'build';
  return E;
};
const IDS = Object.keys(GSPR);

/* ── Daten ── */
{
  chk(IDS.length === 5 && IDS.every(id => EVT[id] && GESA[GSPR[id].a]), 'fünf Gespräche, jedes zu einer Gesinnung');
  chk(Object.keys(GESA).every(a => IDS.some(id => GSPR[id].a === a)), 'zu jeder Achse ein Gespräch');
  chk(Object.keys(GESA).every(a => Object.keys(GESH).some(c => GESH[c][a])), 'zu jeder Achse gibt es Sprecher');
  chk(EVT.gspVerspr2 && EVT.gspVerspr2.need && !EVT.gspVerspr2.ok, 'Folge „Das Versprechen“ angemeldet');
  chk(/Lagergespräche/.test(rulesHTML()), 'Regeln nennen die Lagergespräche');
}

/* ── ohne Sprecher keine Gespräche ── */
{
  start('zw');
  chk(IDS.every(id => !EVT[id].ok()), 'niemand mit Haltung im Heer: kein Gespräch');
  heroGrant('wFR', 'me'); /* nur Großzügigkeit */
  chk(EVT.gspGier.ok() && !EVT.gspEhre.ok() && !EVT.gspGlaube.ok() && !EVT.gspOrdnung.ok(), 'wFR (Großzügigkeit): nur das Gespräch über Beute');
  heroGrant('wGU', 'me'); /* Freiheit stark */
  heroGrant('wRS', 'me'); /* Ordnung schwach */
  chk(gspWer('or') === 'wGU', 'stärkste Haltung spricht zuerst');
  /* ein KI-Heer mit Haltung zählt nicht */
  start('zw');
  heroGrant('wKV', S.ai[0]);
  chk(!EVT.gspOrdnung.ok(), 'Charakter im feindlichen Heer spricht dich nicht an');
}

/* ── jedes Gespräch, jede Antwort ── */
{
  const bad = [];
  for (const id of IDS)
    for (let i = 0; i < EVT[id].o.length; i++) {
      start('zw');
      ['wKV', 'wPL', 'wFR', 'wLR', 'wGU'].forEach(c => heroGrant(c, 'me'));
      S.units.push(mk(evBasic('zw')), mk(evBasic('zw')));
      reich();
      S.round = 3;
      const E = zieh(id),
        a = GSPR[id].a;
      if (!E.c || !GESH[E.c][a]) bad.push(id + ' ohne Sprecher');
      const h = evtModal();
      if (!clean(h) || !h.includes(gspVor(E.c))) bad.push(id + ' Fenster');
      const o = EVT[id].o[i];
      if (o.ok && !o.ok(E)) {
        bad.push(id + '#' + i + ' nicht wählbar');
        continue;
      }
      const g0 = gesV(a);
      try {
        click('evtPick', String(i));
      } catch (e) {
        bad.push(id + '#' + i + ': ' + e.message);
        continue;
      }
      if (gesV(a) === g0) bad.push(id + '#' + i + ' Gesinnung unbewegt');
      /* Antworttext nennt die Richtung, und sie stimmt: „Ehre +2“ → +2 */
      const m = o.d(E).match(/(Ehre|List|Großzügigkeit|Gier|Glaube|Wissen|Ordnung|Freiheit) \+(\d)/);
      const plus = { Ehre: 1, Großzügigkeit: 1, Glaube: 1, Ordnung: 1, List: -1, Gier: -1, Wissen: -1, Freiheit: -1 };
      if (!m || gesV(a) - g0 !== plus[m[1]] * +m[2]) bad.push(`${id}#${i} Text „${m && m[0]}“ ≠ ${gesV(a) - g0}`);
      if (!S.evRes || !clean(evtResModal())) bad.push(id + '#' + i + ' Rückmeldung');
      click('evtOk');
    }
  chk(!bad.length, `alle Gespräche und Antworten (${bad.join(', ') || 'ok'})`);
}

/* ── Wirkungen der Antworten ── */
{
  start('zw');
  heroGrant('wPL', 'me');
  S.units.push(mk(evBasic('zw')));
  S.round = 3;
  zieh('gspEhre');
  click('evtPick', '0');
  chk(S.units.filter(u => !U[u.t].king).every(u => u.ev && u.ev.ld === 1), '„Wir stellen uns offen“: alle Regimenter +1 Mut in der nächsten Schlacht');
  /* Beute: „Truhe bleibt zu“ gibt 2 Rohstoffe, „Teilt“ kostet 2 */
  start('zw');
  heroGrant('wFR', 'me');
  S.round = 3;
  const n0 = evRawN();
  zieh('gspGier');
  click('evtPick', '1');
  chk(evRawN() === n0 + 2, '„Die Truhe bleibt zu“: 2 Rohstoffe');
  zieh('gspGier');
  click('evtPick', '0');
  chk(evRawN() === n0, '„Teilt die Beute“: 2 Rohstoffe weg');
  S.stash = S.stash.filter(s => s.type !== 'st');
  zieh('gspGier');
  chk(/disabled/.test(evtModal()), 'ohne 2 Rohstoffe ist „Teilt die Beute“ gesperrt');
}

/* ── Das Versprechen ── */
{
  for (const [halten, c] of [
    [1, 'wPL'],
    [0, 'wMH'],
    [1, 'wMH']
  ]) {
    start('zw');
    heroGrant(c, 'me');
    S.units.push(mk(evBasic('zw')));
    S.gefT = {};
    S.round = 3;
    const E = zieh('gspVerspr');
    chk(E.c === c, `${gspVor(c)} bittet um ein Versprechen`);
    click('evtPick', '0');
    click('evtOk');
    chk(evF('verspr') && evF('verspr').v === c && !EVT.gspVerspr.ok(), 'versprochen: Merker gesetzt, die Bitte kommt nicht wieder');
    S.round = 4;
    chk(!EVT.gspVerspr2.need(), 'eine Runde später noch nicht');
    S.round = 5;
    chk(EVT.gspVerspr2.need(), 'zwei Runden später kommt das Versprechen zurück');
    zieh('gspVerspr2');
    const h = evtModal();
    chk(clean(h) && h.includes(gspVor(c)) && /seiner Familie/.test(h), `Text nennt ${gspVor(c)} (seiner Familie)`);
    const t0 = (S.gefT || {})[c] || 0,
      e0 = gesV('eh');
    click('evtPick', halten ? '0' : '1');
    const dt = ((S.gefT || {})[c] || 0) - t0;
    if (GEFM[c]) chk(dt === (halten ? 2 : -2), `${halten ? 'Wort gehalten' : 'Weitergezogen'}: Treue ${dt > 0 ? '+' : ''}${dt}`);
    else chk(dt === 0, `${gspVor(c)} ist Wanderer: keine Treue`);
    chk(gesV('eh') - e0 === (halten ? 2 : -1), `Ehre ${halten ? '+2' : 'List +1'}`);
    if (halten) chk(S.units.filter(u => !U[u.t].king).every(u => u.ev && u.ev.wnd === 10), 'Umweg: alle Regimenter −10 % LP');
    chk(!EVT.gspVerspr2.need() && !EVT.gspVerspr.ok(), 'danach ist das Versprechen erledigt – keine Bitte, keine Folge mehr');
  }
  /* Silvia (die einzige Frau unter den Gefährten): „ihrer Familie“ */
  start('zw');
  heroGrant('wSI', 'me');
  S.round = 3;
  evSetF('verspr', 'wSI');
  S.round = 5;
  zieh('gspVerspr2');
  chk(/ihrer Familie/.test(evtModal()), 'Versprechen an Silvia: „ihrer Familie“');
  /* „Ich verspreche nichts“: keine Folge */
  start('zw');
  heroGrant('wPL', 'me');
  S.round = 3;
  zieh('gspVerspr');
  click('evtPick', '1');
  S.round = 6;
  chk(!evF('verspr') && !EVT.gspVerspr2.need() && EVT.gspVerspr.ok(), '„Ich verspreche nichts“: keine Folge, die Bitte kann wiederkommen');
}

/* ── Gespräche kommen im Feldzug ── */
{
  start('ba');
  ['wKV', 'wPL', 'wFR', 'wLR'].forEach(c => heroGrant(c, 'me'));
  IDS.forEach(id => (EVT[id].w = 200));
  EVQ.p = 1;
  const seen = new Set();
  let err = '';
  try {
    for (let r = 0; r < 8 && S.phase !== 'over'; r++) {
      if (S.picks > 0) click('autoD');
      if (S.heroNew) click('heroOk');
      if (S.evt) {
        seen.add(S.evt.id);
        const E = S.evt,
          i = EVT[E.id].o.findIndex(o => !o.ok || o.ok(E));
        click('evtPick', String(Math.max(0, i)));
      }
      if (S.evRes) click('evtOk');
      click('go', 'deploy');
      click('autoP');
      click('fight');
      click('skip');
      if (S.tab['']) S.tab[''].l = 0;
      click('next');
      if (S.phase === 'route') click('route0');
    }
  } catch (e) {
    err = e.stack;
  }
  EVQ.p = EVQ0.p;
  IDS.forEach(id => (EVT[id].w = GSPQ.w));
  chk(!err, '8 Schlachten mit Gesprächen ohne Fehler ' + err);
  chk(IDS.some(id => seen.has(id)), `Gespräche kommen im Feldzug (${[...seen].filter(id => /^gsp/.test(id)).join(', ')})`);
}
