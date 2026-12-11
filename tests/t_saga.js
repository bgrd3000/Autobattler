/* Sagen über mehrere Feldzüge (kern/regeln/33-saga.js), Hauptstory „Der Gottkönig“ (33-saga-gottkoenig.js) und
   Nebensagen (33-saga-neben.js). Doc: claude/hauptstory.md. Testinhalt in { }: oberste Namen stoßen sonst mit dem Spiel zusammen. */
{
  const click = (a, v) => CLICK({ target: { closest: () => ({ dataset: { a, v } }) } });
  const chk = (c, m) => {
    if (!c) {
      console.log('FAIL', m);
      process.exitCode = 1;
    } else console.log('ok', m);
  };
  const clean = h => !/undefined|NaN|\[object/.test(h || '');
  const reich = () => ['e', 's', 'a', 'l', 'h', 't', 'u'].forEach(k => S.stash.push({ type: 'st', k, q: 2 }, { type: 'st', k, q: 2 }));
  const start = f => {
    click('restart');
    click('fac', f || 'zw');
    click('autoD');
    reich();
  };
  /* Runde r: nur die Ziehung (Sagen kommen vor der gewöhnlichen Ziehung, auch wenn EVQ.p = 0) */
  const runde = r => {
    S.round = r;
    S.evt = null;
    S.evRes = null;
    evRound();
    return S.evt ? S.evt.id : '';
  };
  const wahl = i => {
    const E = S.evt,
      o = EVT[E.id].o[i];
    if (o.ok && !o.ok(E)) return false;
    click('evtPick', String(i));
    click('evtOk');
    return true;
  };
  const schlacht = out => {
    const HB = HOOKS.battle;
    HOOKS.battle = HB.filter(f => /sagaFin/.test(String(f)));
    S.msg = '';
    hookEmit('battle', { out, casU: [], rep: [], frames: [] });
    HOOKS.battle = HB;
  };
  const neben = on => ['kind', 'schuld', 'klinge'].forEach(k => (SAGA[k].ok = on ? undefined : () => false));
  const IDS = Object.keys(SAGA).flatMap(k => SAGA[k].kap.map(c => c.id));

  /* ── ohne dauerhaften Speicher ruhen die Sagen ── */
  {
    SAGAQ.mem = null;
    start('zw');
    chk(!sagaOn() && runde(2) === '', 'ohne Speicher (Testlauf, Prüfstand): keine Sage');
  }
  SAGAQ.mem = {};

  /* ── Daten ── */
  {
    chk(SAGA.gott && SAGA.gott.haupt && SAGA.gott.kap.length === 15, 'Hauptstory: fünf Akte zu drei Kapiteln');
    chk(IDS.every(id => EVT[id]), `alle ${IDS.length} Kapitel als Karte angemeldet`);
    chk(new Set(IDS).size === IDS.length, 'keine Karte in zwei Sagen');
    start('zw');
    S.round = 9;
    let n = 0;
    for (let i = 0; i < 300; i++) {
      const E = evDraw('win');
      if (E && IDS.includes(E.id)) n++;
    }
    chk(!n, '300 gewöhnliche Ziehungen: kein Sagen-Kapitel');
    chk(/Sagen:/.test(rulesHTML()), 'Regeln nennen die Sagen');
  }

  /* ── Akt I in einem Feldzug: Runde 2, 4, 6; dazwischen Pause ── */
  {
    SAGAQ.mem = {};
    neben(false);
    start('zw');
    chk(runde(1) === '', 'Runde 1: keine Sage (dort kommt das Vermächtnis)');
    chk(runde(2) === 'gk11', 'Runde 2: Akt I beginnt (Rauch über Valdrun)');
    chk(/Hauptstory · Der Gottkönig/.test(S.evt.why), 'Fenster nennt die Hauptstory');
    wahl(0);
    chk(sagaF('gott', 'fluecht') === 1 && sagaF('gott', 'frei') === 1, 'Flüchtlinge aufgenommen: Merker und Freiheitskampf +1');
    chk(runde(3) === '', 'Runde 3: Pause (SAGAQ.gap)');
    chk(runde(4) === 'gk12', 'Runde 4: der Sohn des Gottkönigs');
    chk(/aufgenommen/.test(EVT.gk12.t(S.evt)), 'der Bote weiß von den Flüchtlingen');
    wahl(0);
    chk(runde(6) === 'gk13', 'Runde 6: Entscheidung (Die Aschenen Priester)');
    wahl(0);
    chk(S.sagaFin && S.sagaFin.k === 'gott', 'In die Schlacht: Entscheidungsschlacht in dieser Runde');
    const rel0 = S.stash.filter(s => s.type === 'rel').length;
    schlacht('win');
    chk(sagaM('gott').st === 3 && sagaF('gott', 'frei') === 2, 'Sieg: Akt II steht an, Freiheitskampf +1');
    chk(S.stash.filter(s => s.type === 'rel').length >= rel0 && /Gottkönig/.test(S.msg), 'Sieg: Lohn und Meldung');
    chk(runde(8) === '', 'derselbe Feldzug erzählt keinen zweiten Akt');
    chk(/Sage|Gottkönig|Akt/.test(sagaBuchHTML()) && clean(sagaBuchHTML()), 'Sagenbuch zeigt die Hauptstory');
  }

  /* ── nächster Feldzug: Akt II; Feldzug endet mitten im Akt → die Welt entscheidet ohne das Heer ── */
  {
    start('he');
    chk(runde(2) === 'gk21', 'neuer Feldzug: Akt II (Aufstand in den Salzgruben)');
    chk(/Valdrun/.test(EVT.gk21.t(S.evt)), 'Akt II erinnert an die Flüchtlinge aus Akt I');
    wahl(2);
    /* Seite neu geladen: newRun läuft, dann stellt der Spielstand den Feldzug wieder her – nichts wird abgeschlossen */
    const keep = { id: S.sagaId, L: { ...S.sagaL }, fac: S.fac, units: S.units, stash: S.stash };
    newRun();
    Object.assign(S, { fac: keep.fac, units: keep.units, stash: keep.stash, sagaId: keep.id, sagaL: keep.L });
    chk(runde(4) === 'gk22' && sagaM('gott').st === 4, 'Spielstand geladen: Akt II geht im selben Feldzug weiter');
    start('he');
    chk(sagaM('gott').st === 4, 'neuer Feldzug: erst beim ersten Sagen-Kapitel wird abgeschlossen');
    chk(runde(2) === 'gk31', 'Feldzug ohne Entscheidung: Akt II ist trotzdem vorbei, Akt III beginnt (Hintergrund)');
    const M = sagaM('gott');
    chk(/Ohne euch/.test(M.log.map(l => l.t).join(' ')), 'Sagenbuch: „Ohne euch …“');
    chk(sagaF('gott', 'urgunde_lebt') === 1, 'die Waage hat entschieden (Urgunde lebt)');
  }

  /* ── Fernbleiben, Pakt, Ende ── */
  {
    wahl(1);
    runde(4);
    chk(S.evt.id === 'gk32', 'der Bleiche Herold');
    wahl(0);
    chk(sagaF('gott', 'pakt') === 1, 'Pakt angenommen');
    runde(6);
    wahl(1);
    chk(sagaM('gott').st === 9 && !!sagaF('gott', 'weg'), 'Fernbleiben: die Waage entscheidet, Akt IV steht an');
    start('or');
    chk(runde(2) === 'gk41', 'Akt IV');
    const hb = EVT.gk41.o.find(o => /Herold/.test(o.n));
    chk(hb.ok(S.evt) && !(sagaF('gott', 'pakt', 0), hb.ok(S.evt)), 'wer den Pakt schloss, kann dem Herold berichten');
    sagaF('gott', 'pakt', 1);
    wahl(EVT.gk41.o.findIndex(o => /Gerücht/.test(o.n)));
    chk(sagaF('gott', 'wahrheit') === 1 && /Boltozar/.test(S.msg), 'dem Gerücht nachgegangen: die Wahrheit über den Stiefvater');
    sagaF('gott', 'wahrheit', 0);
    runde(4);
    wahl(0);
    runde(6);
    wahl(0);
    schlacht('loss');
    chk(sagaM('gott').st === 12, 'Niederlage vor Sarnoth: Akt V steht trotzdem an');
    start('or');
    chk(runde(2) === 'gk51', 'Akt V');
    wahl(0);
    runde(4);
    chk(!EVT.gk52.o[1].ok(S.evt), 'ohne die Wahrheit keine Versöhnung');
    sagaF('gott', 'wahrheit', 1);
    wahl(1);
    chk(sagaF('gott', 'weg') === 'frei' && sagaF('gott', 'versoehnt') === 1, 'Wahrheit enthüllt: Urgunde und Fordoroch versöhnt');
    runde(6);
    wahl(0);
    schlacht('win');
    chk(sagaZu('gott') && sagaF('gott', 'ende') === 'frei', 'Sieg: Ende „frei“');
    chk(/Fordoroch kniet neben ihr/.test(sagaM('gott').log.map(l => l.t).join(' ')), 'Ende erzählt die Versöhnung');
    chk(/Ende der Geschichte/.test(sagaM('gott').log.map(l => l.t).join(' ')), 'Sagenbuch: Ende der Geschichte');
    start('or');
    chk(runde(2) === '', 'nach dem Ende: keine Hauptstory mehr');
  }

  /* ── Nebensagen: ein Kapitel je Feldzug ── */
  {
    SAGAQ.mem = {};
    neben(true);
    SAGA.gott.ok = () => false;
    start('zw');
    chk(runde(2) === '', 'Nebensagen frühestens ab Runde 3');
    const a = runde(3);
    chk(['kind1', 'schuld1', 'klinge1'].includes(a), `Runde 3: eine Nebensage beginnt (${a})`);
    wahl(0);
    const b = runde(5),
      c = (wahl(0), runde(7));
    chk(new Set([a, b, c]).size === 3 && [b, c].every(x => /1$/.test(x)), 'je Feldzug höchstens ein Kapitel jeder Nebensage');
    wahl(0);
    chk(runde(9) === '', 'danach nichts mehr in diesem Feldzug');
    start('zw');
    const d = runde(3);
    chk(/2$/.test(d), `nächster Feldzug: das zweite Kapitel (${d})`);
    /* Schuldschein: Ablehnen im nächsten Feldzug → die Eintreiber */
    SAGAQ.mem = {};
    ['kind', 'klinge'].forEach(k => (SAGA[k].ok = () => false));
    start('zw');
    runde(3);
    chk(S.evt.id === 'schuld1', 'Der Wechsler Ossric');
    const r0 = evRawN();
    wahl(0);
    chk(evRawN() === r0 + NEBQ.schuld, `Kredit: ${NEBQ.schuld} Rohstoffe`);
    start('zw');
    runde(3);
    chk(S.evt.id === 'schuld2', 'nächster Feldzug: Ossric treibt ein');
    wahl(1);
    start('zw');
    runde(3);
    chk(S.evt.id === 'schuld3', 'übernächster Feldzug: die Schuldeneintreiber');
    wahl(0);
    schlacht('win');
    chk(sagaZu('schuld'), 'Schuldschein abgeschlossen');
    neben(true);
    SAGA.gott.ok = undefined;
  }

  /* ── jedes Kapitel, jede Wahl: Texte ohne Fehler (ok/d/t), go ohne Absturz ── */
  {
    let bad = 0,
      n = 0;
    for (const k of Object.keys(SAGA))
      SAGA[k].kap.forEach((C, i) =>
        EVT[C.id].o.forEach((o, j) => {
          SAGAQ.mem = { s: { [k]: { st: i, seg: i, f: { weg: 'auf', lehre: j % 2, fluecht: 1, pakt: 1 }, vers: 1, log: [] } } };
          start('zw');
          S.round = 5;
          S.evt = { id: C.id, why: 'Test' };
          try {
            const T = EVT[C.id],
              h = T.t(S.evt) + o.d(S.evt);
            if (!clean(h)) bad++;
            if (!o.ok || o.ok(S.evt)) {
              wahl(j);
              if (S.sagaFin) schlacht(n % 2 ? 'win' : 'loss');
              if (!clean(S.msg) || !clean(sagaBuchHTML())) bad++;
            }
            n++;
          } catch (e) {
            console.log('FAIL', C.id, j, e.message);
            bad++;
          }
        })
      );
    chk(!bad && n > 50, `${n} Wahlmöglichkeiten ohne undefined/Absturz`);
  }

  /* ── Mehrspieler und Vergessen ── */
  {
    SAGAQ.mem = {};
    start('zw');
    S.mp = { id: 'x' };
    chk(!sagaOn(), 'Mehrspieler: keine Sagen');
    S.mp = null;
    sagaF('gott', 'frei', 3);
    click('sagaReset');
    chk(!sagaF('gott', 'frei'), 'Sagen vergessen');
  }
  SAGAQ.mem = null;
}
