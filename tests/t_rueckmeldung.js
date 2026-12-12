// Florens' Rückmeldungen zu 0.25.1 (12.12.): Zähler an den Reitern, Magie im Armeelager, Charaktere auf der
// Armeeliste, Spuren, Seitenleiste ohne gerufene Wesen, Testschalter nur im Test
{
  const chk = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1; } else console.log('ok', m); };
  const LS = {};
  globalThis.localStorage = { getItem: k => (k in LS ? LS[k] : null), setItem: (k, v) => { LS[k] = String(v); }, removeItem: k => delete LS[k] };
  const KK = e => Object.keys(RES).find(k => RES[k].el === e);
  const st = (k, q) => ({ type: 'st', k, q });
  newRun();
  setFac('de');
  S.stash = [];
  /* gelbe Zahl Truppen: gesperrte Einträge zählen nicht */
  chk(rzTruppen(['<div class="opt bopt hslock" aria-disabled="true">x</div>', '<button class="opt nostone" data-a="pku">y</button>', '<button class="opt" data-a="pku" disabled>z</button>', '<div class="opt bopt" data-a="pkb">ok</div>']) === 1, 'Truppen: nur baubare Einträge zählen');
  /* Magie: Arkan allein zählt nicht, mit Element-Stein schon */
  S.stash = [st('a', 2)];
  chk(rzMagie() === 0, 'Magie: Arkan ohne Element-Stein – keine Zahl');
  S.stash.push(st(KK('f'), 2));
  chk(rzMagie() === 1, 'Magie: Arkan und Element-Stein – Zahl 1');
  /* Armeelager: Spruchrolle ohne Magier zählt nicht, mit Magier schon; sie steht im Regal */
  const MT = Object.keys(U).find(t => ROLE[t] === 'magier' && U[t].fac === 'de' && U[t].tier === 1),
    FUSS = Object.keys(U).find(t => U[t].fac === 'de' && U[t].cls === 'foot' && ROLE[t] !== 'magier');
  S.units = [mk(FUSS)];
  S.chr = [];
  const rid = magDef(mgId('r', 3, [st(KK('l'), 3)]));
  S.stash = [{ type: 'rel', r: rid, q: 3 }];
  chk(rzLager() === 0, 'Armeelager: Bannstein ohne Magier – keine Zahl');
  S.units.push(mk(MT));
  chk(rzLager() === 1, 'Armeelager: Bannstein mit freiem Magier – Zahl 1');
  S.step = 'build';
  chk(campPanel().includes('data-a="fitem"') && campPanel().includes(RELI[rid].n), 'Armeelager: Bannstein steht im Regal „Gegenstände im Lager“');
  /* Charaktere auf der Armeeliste */
  const C = mcVolk('de')[0];
  mcSet(C, true);
  chk(mcHat(C) && markNeeds().some(x => x.t === C) && marksHTML().includes(CHR[C].n), 'Charakter gemerkt: steht im Überblick, fehlende Steine im Draft markiert');
  S.stash = CHR[C].need.map(k => st(k, 2));
  chk(Object.keys(mcFehlt(C)).length === 0 && /anwerben/.test(marksHTML()), 'Charakter gemerkt, Steine da: „anwerben“');
  chk(bpChars().some(h => /bchr bm/.test(h)), 'Jetzt möglich: gemerkter Charakter hervorgehoben');
  mcSet(C, false);
  chk(!mcHat(C), 'Charakter von der Liste genommen');
  /* Spuren */
  const T = n => Object.keys(U).find(t => U[t].n === n);
  chk(trkKind(T('Dampfwagen')) === 'wheel' && trkKind(T('Königliche Kanonade')) === 'wheel', 'Spuren: Dampfwagen und Kanonade rollen');
  chk(trkKind(T('Greifenreiter')) === null && trkKind(T('Moorgeist')) === null && trkKind(T('Feuerelementar')) === null, 'Spuren: Flieger und schwebende Wesen ohne Spur');
  chk(trkKind(T('Knochenwyrm')) === 'snake' && trkKind(T('Wandelnde Festung')) === 'giant' && trkKind(T('Bronzestiere')) === 'hoof', 'Spuren: Wyrm kriecht, Festung stampft, Stiere mit Hufen');
  /* Seitenleiste: gerufene Wesen zählen nicht als Regiment */
  const f0 = { us: [{ id: 1, side: 0, t: FUSS, hp: 10, max: 10 }], mor: [100, 100] },
    fr = { us: [{ id: 1, side: 0, t: FUSS, hp: 10, max: 10 }, { id: 9, side: 0, t: 'LHI', hp: 50, max: 50 }], mor: [100, 100] };
  chk(/1 von 1 Regimentern/.test(bsHead(0, fr, f0, 'x')) && /Stärke <b>100 %/.test(bsHead(0, fr, f0, 'x')), 'Seitenleiste: gerufenes Wesen zählt nicht mit (1 von 1, 100 %)');
  /* Strategien: jedes Volk hat zwei, die Ork-Lanzenwelle passt zu reinen Ritterheeren, Arkaner Sturm braucht Magie */
  for (const f of ['ba', 'de', 'zw', 'he', 'or', 'gr', 'sr', 'mb']) {
    const n = Object.keys(STRAT).filter(k => STRAT[k].fac === f).length;
    chk(n === 2 && SBILD[Object.keys(STRAT).find(k => STRAT[k].fac === f && SV2K.includes(k))], 'Strategien ' + f + ': zwei mit Schaubild (' + n + ')');
  }
  const OT = r => Object.keys(U).find(t => U[t].fac === 'or' && ROLE[t] === r && U[t].tier === 1 && U[t].cls !== 'fly');
  const ritter = [mk(OT('reiter')), mk(OT('reiter')), mk(OT('leicht'))];
  chk(stratFit('lanzenwelle', ritter).ok && stratFit('gralsritt', ritter).ok, 'Ork-Ritter ohne Fußvolk: Lanzenwelle und Gralsritt passen');
  chk(STRAT.lanzenwelle.pk(Object.assign(mk(OT('leicht')), {})) === 'line' && STRAT.lanzenwelle.pk(mk(OT('reiter'))) === 'welle', 'Lanzenwelle: Keiler binden, Ritter als Welle');
  const MG = mk(MT);
  chk(!stratFit('arkan', [mk(FUSS), MG]).ok, 'Arkaner Sturm: ohne Magie-Gegenstand nicht wählbar');
  MG.eq = { m: { r: magDef(mgId('s', 3, [st(KK('f'), 3), st(KK('f'), 3)])), q: 3 } };
  chk(stratFit('arkan', [mk(FUSS), MG]).ok && SBILD.arkan, 'Arkaner Sturm: mit Spruchrolle wählbar, mit Schaubild');
  {
    const m = mkMap(0);
    mapDims(m);
    CTX = simCtx(m, 'klar', { form: ['arkan', 'linie'] });
    const b = bu(Object.assign(MG, { pos: { x: 60, y: 80 } }), 0, {}), w0 = b.mags[0].left, p0 = MAGIE.pause(b.mags[0]);
    simSetup([b], { form: ['arkan', 'linie'] });
    chk(b.mags[0].left === w0 + 1 && MAGIE.pause(b.mags[0]) < p0, 'Arkaner Sturm: ein Wurf mehr, kürzere Pause');
  }
  /* Florens 12.12., 07:54: aus Magiern kombinierte Einheiten behalten den Zauber-Platz – und den angelegten Spruch */
  {
    const T = n => Object.keys(U).find(t => U[t].n === n);
    chk(['Paladine', 'Dampfwagen', 'Silberbüchsen', 'Orden der Zauberklinge'].every(n => isMagier({ t: T(n) }) && slotsOf({ t: T(n) }).includes('m')) && !isMagier({ t: T('Hauerritter') }), 'Kombiniert aus Magier: Zauber-Platz bleibt (Paladine, Dampfwagen …), ohne Magier keiner');
    newRun();
    setFac('or');
    const KP = mk(T('Feldkaplan')), HR = mk(T('Hauerritter'));
    KP.eq = { m: { r: magDef(mgId('s', 3, [st(KK('f'), 3), st(KK('f'), 3)])), q: 3 } };
    S.units = [HR, KP];
    S.stash = [];
    const k = comboOf(HR, KP);
    if (U[k].needEl) S.stash.push(st(U[k].needEl, 2));
    if (kombiNeben(k)) S.stash.push(st(kombiStein(k), 2));
    HR.s = KP.s = 2;
    S.selU = [HR.uid, KP.uid];
    combineA();
    chk(U[HR.t].n === 'Paladine' && HR.eq && HR.eq.m && !S.stash.some(x => x.type === 'rel'), 'Hauerritter + Feldkaplan → Paladine: die Spruchrolle bleibt angelegt');
  }
  /* Testschalter: im Testlauf ist TESTORT an (Test-Build) */
  chk(TESTORT === true && /Karten \(Test\)/.test(setupPage()) && /Draft \(Test\)/.test(setupPage()), 'Testschalter im Test-Build sichtbar');
}
