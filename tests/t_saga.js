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
    chk(SAGA.wrack && SAGA.wrack.haupt && SAGA.wrack.kap.length === 30, 'Hauptstory: zehn Akte zu drei Kapiteln');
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

  /* Kapitel nach Name wählen (Reihenfolge der Optionen darf sich ändern) */
  const nimm = re => wahl(EVT[S.evt.id].o.findIndex(o => re.test(o.n)));
  /* ein ganzer Akt ohne das Heer: drei Kapitel, Fernbleiben */
  const akt = (id1, i0 = 0, i1 = 0) => {
    chk(runde(2) === id1, `Akt beginnt (${id1})`);
    wahl(i0);
    runde(3);
    wahl(i1);
    runde(4);
    nimm(/Fernbleiben/);
  };

  /* ── Akt I in einem Feldzug: Runde 2, 3, 4 ── */
  {
    SAGAQ.mem = {};
    neben(false);
    start('zw');
    chk(runde(1) === '', 'Runde 1: keine Sage (dort kommt das Vermächtnis)');
    chk(runde(2) === 'wk01', 'Runde 2: Akt I beginnt (Vor den Toren von Wrack)');
    chk(/Hauptstory · Das Gold von Wrack/.test(S.evt.why), 'Fenster nennt die Hauptstory');
    chk(/Gilden/.test(EVT.wk01.t(S.evt)) && /Ordinalisten/.test(EVT.wk01.t(S.evt)), 'Akt I stellt Wrack und seine Gilden vor');
    wahl(0);
    chk(sagaF('wrack', 'register') === 1 && S.sagaR === 2, 'ins Register eingetragen');
    chk(runde(3) === 'wk02' && /Flammenhüterinnen/.test(EVT.wk02.t(S.evt)), 'Runde 3: die Prozession des Lichts');
    wahl(2);
    chk(runde(4) === 'wk03' && /im Register/.test(EVT.wk03.t(S.evt)), 'Runde 4: die Karawane aus Azurell');
    wahl(0);
    chk(S.sagaFin && S.sagaFin.k === 'wrack', 'In die Schlacht: Entscheidungsschlacht in dieser Runde');
    const rel0 = S.stash.filter(s => s.type === 'rel').length;
    schlacht('win');
    chk(sagaM('wrack').st === 3 && sagaF('wrack', 'sold') === 2 && sagaF('wrack', 'r0') === 'sieg', 'Sieg: Lohn der Gilden in Münzen, Akt II steht an');
    chk(S.stash.filter(s => s.type === 'rel').length > rel0 && /Wrack/.test(S.msg), 'Sieg: Lohn und Meldung');
    chk(runde(6) === '', 'derselbe Feldzug erzählt keinen zweiten Akt');
    chk(/Wrack/.test(sagaBuchHTML()) && clean(sagaBuchHTML()), 'Sagenbuch zeigt die Hauptstory');
  }

  /* ── Akt II (Nachbarn) ohne das Heer, Akt III (Risse im Gold) mit Sold ── */
  {
    start('zw');
    chk(runde(2) === 'wk11' && /Was bisher geschah/.test(EVT.wk11.t(S.evt)) && /Karawane/.test(EVT.wk11.t(S.evt)), 'Akt II beginnt mit einem Rückblick');
    wahl(1);
    runde(3);
    wahl(0);
    runde(4);
    nimm(/Fernbleiben/);
    chk(sagaM('wrack').st === 6 && !!sagaF('wrack', 'r1'), 'Fernbleiben: Akt II ist entschieden');
    start('zw');
    chk(runde(2) === 'wk21' && /Nachbarn/.test(EVT.wk21.t(S.evt)), 'Akt III: Rückblick auf die Nachbarn');
    const r0 = evRawN();
    wahl(0);
    chk(sagaF('wrack', 'sold') === 5 && sagaF('wrack', 'glaube') === 2 && evRawN() === r0 + 3, 'Sold in Münzen: 3 Rohstoffe, gezählt; Glaube +1');
    chk(runde(3) === 'wk22' && /Soldtruhe/.test(EVT.wk22.t(S.evt)), 'Runde 3: Yema Sol starrt auf eure Soldtruhe');
    wahl(0);
    chk(sagaF('wrack', 'yema') === 1 && sagaF('wrack', 'zweifel') === 1, 'Yema misst: erster Weg zur Wahrheit, Zweifel +1');
    chk(runde(4) === 'wk23', 'Runde 4: Entscheidung (Die Eintreiber)');
    wahl(0);
    schlacht('win');
    chk(sagaM('wrack').st === 9 && sagaF('wrack', 'zweifel') === 2, 'Sieg: Akt IV steht an, Zweifel +1');
  }

  /* ── Akt IV: Feldzug endet mitten im Akt → die Welt entscheidet ohne das Heer ── */
  {
    start('he');
    chk(runde(2) === 'wk31' && /Yema/.test(EVT.wk31.t(S.evt)), 'Akt IV erinnert an Yema Sol');
    wahl(0);
    chk(sagaF('wrack', 'caelis') === 1, 'Caelis Vorr aufgenommen');
    /* Seite neu geladen: newRun läuft, dann stellt der Spielstand den Feldzug wieder her – nichts wird abgeschlossen */
    const keep = { id: S.sagaId, L: { ...S.sagaL }, fac: S.fac, units: S.units, stash: S.stash };
    newRun();
    Object.assign(S, { fac: keep.fac, units: keep.units, stash: keep.stash, sagaId: keep.id, sagaL: keep.L });
    chk(runde(3) === 'wk32' && sagaM('wrack').st === 10, 'Spielstand geladen: Akt IV geht im selben Feldzug weiter');
    chk(/Caelis Vorr/.test(EVT.wk32.o.find(o => /herausgeben/.test(o.n)).d(S.evt)), 'wer Caelis aufnahm, kann ihn herausgeben');
    start('he');
    chk(sagaM('wrack').st === 10, 'neuer Feldzug: erst beim ersten Sagen-Kapitel wird abgeschlossen');
    chk(runde(2) === 'wk41', 'Feldzug ohne Entscheidung: Akt IV ist trotzdem vorbei, Akt V beginnt');
    chk(/Ohne euch/.test(sagaM('wrack').log.map(l => l.t).join(' ')), 'Sagenbuch: „Ohne euch …“');
    chk(sagaF('wrack', 'r3') === 'gut' && sagaF('wrack', 'caelis') === 1, 'die Waage hat entschieden (Zweifel vorn: Caelis bleibt frei)');
    chk(/Caelis Vorr/.test(EVT.wk41.t(S.evt)), 'Akt V: Rückblick nennt Caelis');
    wahl(0);
    runde(3);
    wahl(0);
    runde(4);
    nimm(/Fernbleiben/);
  }

  /* ── Akte VI bis VIII, Belagerung, Ende ── */
  {
    start('or');
    akt('wk51');
    start('or');
    chk(runde(2) === 'wk61', 'Akt VII: Unterwanderung');
    wahl(0);
    chk(sagaF('wrack', 'saria') === 1, 'Saria Velm lügt für die Wahrheit');
    runde(3);
    nimm(/wegschicken/);
    runde(4);
    nimm(/Fernbleiben/);
    start('or');
    chk(runde(2) === 'wk71', 'Akt VIII: Die Gegenreaktion');
    wahl(0);
    runde(3);
    chk(/Yema Sol/.test(EVT.wk72.t(S.evt)) && /Saria Velm/.test(EVT.wk72.t(S.evt)), 'die Hüterinnen suchen eure Bekannten');
    nimm(/sechsten/);
    runde(4);
    nimm(/Mitmarschieren/);
    chk(sagaM('wrack').st === 24 && sagaF('wrack', 'r7') === 'schlecht', 'Mitmarschieren: Akt VIII ohne Schlacht beendet');
    start('or');
    chk(runde(2) === 'wk81', 'Akt IX: Gesandte aus Kaalth');
    nimm(/Kommune/);
    chk(sagaF('wrack', 'seite') === 'kommune', 'mit der Kommune');
    runde(3);
    wahl(0);
    runde(4);
    chk(/Mauer fällt/.test(EVT.wk83.o[0].d(S.evt)) && /auf der Mauer/i.test(EVT.wk83.t(S.evt)), 'Belagerung: Text und Lohn nach der Seite');
    wahl(0);
    schlacht('win');
    chk(sagaM('wrack').st === 27 && sagaF('wrack', 'bresche') === 1, 'Sieg mit der Kommune: Bresche, Akt X steht an');
    start('or');
    chk(runde(2) === 'wk91', 'Akt X: Die sechste Hüterin');
    chk(/Wege zur Wahrheit|einen Weg zur Wahrheit/.test(EVT.wk91.t(S.evt)), 'die Hüterin kennt eure Wege');
    wahl(0);
    runde(3);
    chk(S.evt.id === 'wk92', 'Wer darf es wissen?');
    wahl(0);
    chk(sagaF('wrack', 'weg') === 'alle', 'allen, sofort');
    runde(4);
    wahl(0);
    const r0 = evRawN();
    schlacht('win');
    const log = sagaM('wrack').log.map(l => l.t).join(' ');
    chk(sagaZu('wrack') && sagaF('wrack', 'ende') === 'kommune', 'Sieg mit Bresche: Ende „kommune“');
    chk(/Ende der Geschichte/.test(log) && /Kaalth/.test(log), 'Sagenbuch: Ende der Geschichte');
    chk(/Sold aus Wrack ist aus euren Truhen verschwunden/.test(log) && evRawN() < r0 + 1, 'die Wahrheit ist heraus: der Sold in Münzen zerfällt');
    start('or');
    chk(runde(2) === '', 'nach dem Ende: keine Hauptstory mehr');
    /* die anderen Enden */
    const ende = (f, sieg) => {
      SAGAQ.mem = { s: { wrack: { st: 29, seg: 27, f, vers: 1, log: [] } } };
      return wkEnde(sieg);
    };
    chk(ende({ weg: 'gilden' }, true) === 'wandel', 'Den Gilden zuerst + Sieg: Wandel');
    chk(ende({ weg: 'flamme' }, true) === 'herrscht', 'Flamme geschützt + Sieg: der Gott herrscht');
    chk(ende({ weg: 'alle' }, true) === 'sturz', 'Allen, ohne Bresche: Sturz');
    chk(ende({ weg: 'alle', glaube: 3 }, false) === 'herrscht', 'Niederlage, Glaube vorn: der Gott herrscht');
    chk(ende({ weg: 'flamme', zweifel: 2 }, false) === 'sturz', 'Niederlage, Zweifel vorn: Sturz');
    chk(Object.keys(WKENDE).every(e => clean(WKENDE[e]())), 'alle Enden ohne Fehler');
    chk(Object.keys(WKRUECK).length === 10 && SAGA.wrack.kap.filter(c => c.neu).every(c => WKRUECK[c.id]), 'jeder Akt beginnt mit Prolog oder Rückblick');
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
          SAGAQ.mem = { s: { [k]: { st: i, seg: i, f: { weg: 'auf', lehre: j % 2, seite: j % 2 ? 'kommune' : 'wrack', sold: 2, yema: 1, caelis: j % 2, saria: 1 }, vers: 1, log: [] } } };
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

/* ── Schlachtfelder passend zur Geschichte (Florens, 21:29) ── */
{
  const click = (a, v) => CLICK({ target: { closest: () => ({ dataset: { a, v } }) } });
  const chk = (c, m) => (c ? console.log('ok', m) : (console.log('FAIL', m), (process.exitCode = 1)));
  click('restart');
  click('fac', 'zw');
  click('autoD');
  const ort = st => {
    SAGAQ.mem = { s: { wrack: { st, seg: st - (st % 3), f: {}, vers: 1, log: [] } } };
    S.sagaL = { wrack: st - (st % 3) };
    return mapRoute(S.map.i, 4, 12);
  };
  let o = ort(11);
  chk(o.length === 3 && o.every(i => ['herbst'].includes(bioOf(i))), 'Akt IV im Splitterwald: alle Felder im Herbstland');
  o = ort(2);
  chk(S.sagaZiel && S.sagaZiel.i === o[0] && MAPS[o[0]].schau === 'wrack-splitter' && /Hauptstory/.test(routeTag(o[0])), 'vor der Entscheidung: der eigene Schauplatz zuerst, mit Schild');
  o = ort(5);
  chk(MAPS[o[0]].schau === 'wrack-muehle' && MAPS[o[0]].marks.some(m => m[0] === 'muehle') && new Set(o).size === 3, 'Grenzmühle: ihr Schauplatz, drei verschiedene Felder');
  o = ort(26);
  chk(MAPS[o[0]].schau === 'wrack-mauern' && !MAPS[o[0]].big, 'Belagerung: die Mauern von Wrack');
  o = mapRoute(S.map.i, 11, 12);
  chk(MAPS[o[0]].schau === 'wrack-mauern' && MAPS[o[0]].big, 'spät im Feldzug: die große Fassung des Schauplatzes');
  /* jede Entscheidung hat ihren Schauplatz; die Schauplätze kommen nie in die gewöhnliche Auswahl */
  chk(SAGA.wrack.kap.every((C, i) => i % 3 !== 2 || schauIndex(SAGA.wrack.ort(i).schau) >= 0), 'jede Entscheidung: eigener Schauplatz vorhanden');
  chk([2, 11, 12].every(r => !mapPool(r, 12).some(i => MAPS[i].schau)), 'Schauplätze nie in der gewöhnlichen Auswahl');
  /* Gelände der neuen Bausteine: Tor offen, Mauer Deckung, Gildenhaus Dorf */
  {
    const i = schauIndex('wrack-mauern'),
      R = bakeBase(i),
      M = MAPS[i],
      at = (x, y) => R.ter[Math.floor(y * WS) * Math.round(80 * WS) + Math.floor(x * WS)];
    chk(at(40, 50) === TC.plain && at(34, 50) !== TC.plain && at(10, 50) === TC.ruins && at(16, 50) === TC.rubble, 'Mauern: Tor frei, Mauer Deckung, Bresche Geröll');
    chk(M.marks.length && bakeBase(schauIndex('wrack-turm')).ter.some(t => t === TC.village), 'Gildenviertel: Häuser zählen als Dorf');
  }
  SAGAQ.mem = null;
  S.sagaL = {};
  o = mapRoute(S.map.i, 4, 12);
  chk(!S.sagaZiel && o.length === 3, 'ohne Sage: Kartenwahl wie immer');
}
