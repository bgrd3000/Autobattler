/* Sagen über mehrere Feldzüge (kern/regeln/33-saga.js), Hauptstory „Das Gold von Wrack“ (33-saga-wrack.js) und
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
    chk(SAGA.wrack && SAGA.wrack.haupt && SAGA.wrack.kap.length === 18, 'Hauptstory: sechs Akte zu drei Kapiteln');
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
    chk(runde(2) === 'wk01', 'Runde 2: Akt I beginnt (Vor den Toren von Wrack)');
    chk(/Hauptstory · Das Gold von Wrack/.test(S.evt.why), 'Fenster nennt die Hauptstory');
    chk(/Gilden/.test(EVT.wk01.t(S.evt)) && /Ordinalisten/.test(EVT.wk01.t(S.evt)), 'Akt I stellt Wrack und seine Gilden vor');
    wahl(0);
    chk(sagaF('wrack', 'register') === 1, 'ins Register eingetragen');
    chk(runde(3) === 'wk02' && /Flammenhüterinnen/.test(EVT.wk02.t(S.evt)), 'Runde 3: die Prozession des Lichts');
    wahl(2);
    chk(runde(4) === 'wk03' && /im Register/.test(EVT.wk03.t(S.evt)), 'Runde 4: die Karawane aus Azurell');
    wahl(0);
    schlacht('win');
    chk(sagaM('wrack').st === 3 && sagaF('wrack', 'sold') === 2 && sagaF('wrack', 'r0') === 'sieg', 'Sieg: Lohn der Gilden in Münzen, Akt II steht an');
    start('zw');
    chk(runde(2) === 'wk11', 'nächster Feldzug: Akt II (Ein Vertrag aus Wrack)');
    chk(/Was bisher geschah/.test(EVT.wk11.t(S.evt)) && /Karawane/.test(EVT.wk11.t(S.evt)), 'Akt II beginnt mit einem Rückblick');
    const r0 = evRawN();
    wahl(0);
    chk(sagaF('wrack', 'sold') === 5 && sagaF('wrack', 'glaube') === 2 && evRawN() === r0 + 3, 'Sold in Münzen: 3 Rohstoffe, gezählt; Glaube +1');
    chk(S.sagaR === 2, 'Kapitel gemerkt (Runde 2)');
    chk(runde(3) === 'wk12', 'Runde 3: Yema Sol');
    chk(/Soldtruhe/.test(EVT.wk12.t(S.evt)), 'Yema starrt auf eure Soldtruhe');
    wahl(0);
    chk(sagaF('wrack', 'yema') === 1 && sagaF('wrack', 'zweifel') === 1, 'Yema misst: erster Weg zur Wahrheit, Zweifel +1');
    chk(runde(4) === 'wk13', 'Runde 4: Entscheidung (Die Eintreiber)');
    wahl(0);
    chk(S.sagaFin && S.sagaFin.k === 'wrack', 'In die Schlacht: Entscheidungsschlacht in dieser Runde');
    const rel0 = S.stash.filter(s => s.type === 'rel').length;
    schlacht('win');
    chk(sagaM('wrack').st === 6 && sagaF('wrack', 'zweifel') === 2, 'Sieg: Akt III steht an, Zweifel +1');
    chk(S.stash.filter(s => s.type === 'rel').length > rel0 && /Wrack/.test(S.msg), 'Sieg: Lohn und Meldung');
    chk(runde(8) === '', 'derselbe Feldzug erzählt keinen zweiten Akt');
    chk(/Wrack/.test(sagaBuchHTML()) && clean(sagaBuchHTML()), 'Sagenbuch zeigt die Hauptstory');
  }

  /* ── nächster Feldzug: Akt II; Feldzug endet mitten im Akt → die Welt entscheidet ohne das Heer ── */
  {
    start('he');
    chk(runde(2) === 'wk21', 'neuer Feldzug: Akt II (Der Flüchtling aus dem Goldkreis)');
    chk(/Yema/.test(EVT.wk21.t(S.evt)), 'Akt II erinnert an Yema Sol aus Akt I');
    wahl(2);
    /* Seite neu geladen: newRun läuft, dann stellt der Spielstand den Feldzug wieder her – nichts wird abgeschlossen */
    const keep = { id: S.sagaId, L: { ...S.sagaL }, fac: S.fac, units: S.units, stash: S.stash };
    newRun();
    Object.assign(S, { fac: keep.fac, units: keep.units, stash: keep.stash, sagaId: keep.id, sagaL: keep.L });
    chk(runde(3) === 'wk22' && sagaM('wrack').st === 7, 'Spielstand geladen: Akt II geht im selben Feldzug weiter');
    start('he');
    chk(sagaM('wrack').st === 7, 'neuer Feldzug: erst beim ersten Sagen-Kapitel wird abgeschlossen');
    chk(runde(2) === 'wk31', 'Feldzug ohne Entscheidung: Akt II ist trotzdem vorbei, Akt III beginnt (Hintergrund)');
    const M = sagaM('wrack');
    chk(/Ohne euch/.test(M.log.map(l => l.t).join(' ')), 'Sagenbuch: „Ohne euch …“');
    chk(sagaF('wrack', 'chronik') === 1, 'die Waage hat entschieden (Zweifel vorn: die Chronik ist gerettet)');
  }

  /* ── Fernbleiben, Belagerung, Ende ── */
  {
    wahl(1);
    runde(3);
    chk(S.evt.id === 'wk32', 'Das Lächeln im Lager');
    wahl(0);
    chk(sagaF('wrack', 'saria') === 1, 'Saria Velm lügt für die Wahrheit');
    runde(4);
    wahl(1);
    chk(sagaM('wrack').st === 12, 'Fernbleiben: die Waage entscheidet, Akt IV steht an');
    start('or');
    chk(runde(2) === 'wk41', 'Akt IV: Gesandte aus Kaalth');
    wahl(0);
    chk(sagaF('wrack', 'seite') === 'kommune', 'mit der Kommune');
    runde(3);
    wahl(0);
    runde(4);
    chk(/Mauer fällt/.test(EVT.wk43.o[0].d(S.evt)) && /auf der Mauer/i.test(EVT.wk43.t(S.evt)), 'Belagerung: Text und Lohn nach der Seite');
    wahl(0);
    schlacht('win');
    chk(sagaM('wrack').st === 15 && sagaF('wrack', 'bresche') === 1, 'Sieg mit der Kommune: Bresche, Akt V steht an');
    start('or');
    chk(runde(2) === 'wk51', 'Akt V: Die sechste Hüterin');
    chk(/einen Weg zur Wahrheit/.test(EVT.wk51.t(S.evt)), 'die Hüterin kennt eure Wege (einen)');
    wahl(0);
    runde(3);
    chk(S.evt.id === 'wk52', 'Wer darf es wissen?');
    wahl(0);
    chk(sagaF('wrack', 'weg') === 'alle', 'allen, sofort');
    runde(4);
    wahl(0);
    const r0 = evRawN();
    schlacht('win');
    const log = sagaM('wrack').log.map(l => l.t).join(' ');
    chk(sagaZu('wrack') && sagaF('wrack', 'ende') === 'kommune', 'Sieg mit Bresche: Ende „kommune“');
    chk(/Ende der Geschichte/.test(log) && /Kaalth/.test(log), 'Sagenbuch: Ende der Geschichte');
    chk(/Sold aus Wrack zerfällt/.test(log) && evRawN() < r0 + 1, 'die Wahrheit ist heraus: der Sold in Münzen zerfällt');
    start('or');
    chk(runde(2) === '', 'nach dem Ende: keine Hauptstory mehr');
    /* die anderen Enden */
    const ende = (f, sieg) => {
      SAGAQ.mem = { s: { wrack: { st: 17, seg: 15, f, vers: 1, log: [] } } };
      return wkEnde(sieg);
    };
    chk(ende({ weg: 'gilden' }, true) === 'wandel', 'Den Gilden zuerst + Sieg: Wandel');
    chk(ende({ weg: 'flamme' }, true) === 'herrscht', 'Flamme geschützt + Sieg: der Gott herrscht');
    chk(ende({ weg: 'alle' }, true) === 'sturz', 'Allen, ohne Bresche: Sturz');
    chk(ende({ weg: 'alle', glaube: 3 }, false) === 'herrscht', 'Niederlage, Glaube vorn: der Gott herrscht');
    chk(ende({ weg: 'flamme', zweifel: 2 }, false) === 'sturz', 'Niederlage, Zweifel vorn: Sturz');
    chk(Object.keys(WKENDE).every(e => clean(WKENDE[e]())), 'alle Enden ohne Fehler');
  }

  /* ── Nebensagen: ein Kapitel je Feldzug ── */
  {
    SAGAQ.mem = {};
    neben(true);
    SAGA.wrack.ok = () => false;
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
    SAGA.wrack.ok = undefined;
  }

  /* ── jedes Kapitel, jede Wahl: Texte ohne Fehler (ok/d/t), go ohne Absturz ── */
  {
    let bad = 0,
      n = 0;
    for (const k of Object.keys(SAGA))
      SAGA[k].kap.forEach((C, i) =>
        EVT[C.id].o.forEach((o, j) => {
          SAGAQ.mem = { s: { [k]: { st: i, seg: i, f: { weg: 'auf', lehre: j % 2, seite: j % 2 ? 'kommune' : 'wrack', sold: 2, yema: 1 }, vers: 1, log: [] } } };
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
    sagaF('wrack', 'zweifel', 3);
    click('sagaReset');
    chk(!sagaF('wrack', 'zweifel'), 'Sagen vergessen');
  }
  SAGAQ.mem = null;
}
