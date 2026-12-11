/* Nebensteine für Stufe 2 (19-nebenstein.js, Doc claude/nebensteine.md): jede Stufe-2-Kombination eines Volkes braucht
   einen Rohstoff; Paar-Liste nennt ihn und sperrt ohne ihn, Kombinieren verbraucht den schwächsten; seltene Stränge und
   Stufe 3 ohne; KI hebt ihn auf, wertet ihn im Draft und kombiniert mit ihm. */
{
  const chk = (c, m) => console.log((c ? 'ok ' : 'FAIL ') + m);
  const click = (a, v) => CLICK({ target: { closest: () => ({ dataset: { a, v } }) } });
  globalThis.clearTimeout = () => 0;
  const LS = {};
  globalThis.localStorage = { getItem: k => (k in LS ? LS[k] : null), setItem: (k, v) => { LS[k] = String(v); }, removeItem: k => delete LS[k] };
  const t2 = Object.keys(U).filter(c => FK.includes(U[c].fac) && U[c].tier === 2 && U[c].par && !U[c].rare && !U[c].rsec && !U[c].cre && !U[c].king);
  chk(t2.length >= 40 && t2.every(c => U[c].neben && RES[U[c].neben] && !RES[U[c].neben].el), `jede Stufe-2-Kombination hat einen Rohstoff als Nebenstein (${t2.length})`);
  chk(Object.keys(U).every(c => !U[c].neben || (U[c].tier === 2 && !U[c].rsec)), 'nur Stufe 2, keine seltenen Stränge');
  chk(Object.keys(U).every(c => !(U[c].neben && U[c].needEl)), 'kein Regiment braucht beides');
  /* Nebenstein = vom Volk wenig genutzt: höchstens zwei Einheiten-Rezepte der Stufe 1 */
  const nutz = (f, k) => Object.keys(RECF[f] || {}).filter(r => [...r].includes(k)).length;
  chk(t2.every(c => nutz(U[c].fac, U[c].neben) <= 2), 'Nebenstein steckt in höchstens zwei Rezepten der Stufe 1 seines Volkes');
  chk(U.bAR.neben === 'k' && U.ePG.neben === 'k' && U.eSL.neben === 't', 'Beispiele: Ahnenrufer und Pegasusreiter Kristall, Schattenlanzen Stein');
  /* Spieler */
  cfgStore({ n: 2, nb: 4, facs: FK.slice(), seat: [], army: 'T' });
  newRun();
  click('fac', 'ba');
  autoDraft();
  S.phase = 'build';
  S.units = S.units.filter(isK);
  S.stash = [];
  const a = mk('bSC', ''),
    b = mk('bHU', '');
  a.s = b.s = 2;
  S.units.push(a, b);
  const line = () => buildOpts({}, armyPairs()).find(x => /Ahnenrufer/.test(x)) || '';
  chk(/ disabled/.test(line()) && /Nebenstein Kristall/.test(line()) && /fehlt/.test(line()), 'Paar-Liste ohne Nebenstein: gesperrt, nennt ihn');
  click('pku', 'c' + a.uid + ',' + b.uid);
  chk(!S.units.some(u => u.t === 'bAR'), 'ohne Nebenstein wird nicht kombiniert');
  take({ type: 'st', k: 'k', q: 3 });
  take({ type: 'st', k: 'k', q: 1 });
  chk(!/ disabled/.test(line()) && !/fehlt/.test(line()), 'Paar-Liste mit Nebenstein: frei');
  const q0 = a.q || 0;
  click('pku', 'c' + a.uid + ',' + b.uid);
  const neu = S.units.find(u => u.uid === a.uid);
  chk(neu && U[neu.t].tier === 2, 'mit Nebenstein: kombiniert');
  chk(S.stash.filter(s => s.type === 'st' && s.k === 'k').length === 1 && S.stash.some(s => s.k === 'k' && stQ(s) === 3), 'der schwächste Kristall ist verbraucht, der gute bleibt');
  chk((neu.q || 0) === q0, 'Güte des Nebensteins zählt nicht');
  chk(/Nebenstein/.test(S.msg), 'Meldung nennt den Nebenstein');
  /* Stufe 3 unverändert: Element-Stein, kein Nebenstein */
  chk(Object.keys(U).filter(c => U[c].tier === 3 && FK.includes(U[c].fac) && !U[c].rsec && !U[c].cre).every(c => U[c].needEl && !U[c].neben), 'Stufe 3 braucht weiter nur den Element-Stein');
  /* Texte */
  { const h = rulesHTML(); chk(/Nebenstein/.test(h), 'Regeltext nennt den Nebenstein'); }
  chk(/Stufe 2 braucht einen Nebenstein/.test(volkHelpHTML('gr') || volkHelpHTML('ba') || ''), 'Volks-Erklärung listet die Nebensteine');
  chk(/Nebenstein/.test(abilList(U.bAR).map(x => x.join(' ')).join(' ')), 'Einheitenkarte nennt den Nebenstein');
  /* KI */
  const ai = { fac: 'ba', units: [mk('bSC', ''), mk('bHU', '')], stash: [{ type: 'st', k: 'k', q: 1 }, { type: 'st', k: 'h', q: 1 }], chr: [], rels: [], col: {}, rp: [] };
  chk(aiNebenBedarf(ai).k === 1 && !aiNebenFehlt(ai).k, 'KI: Bedarf Kristall erkannt, liegt schon im Lager');
  ai.stash = [];
  chk(aiNebenFehlt(ai).k === 1 && AIWERT.reduce((x, f) => x + f(ai, { type: 'st', k: 'k' }), 0) >= NEBQ.wert, 'KI: fehlender Nebenstein ist im Draft mehr wert');
  /* KI hebt den Kristall auf: die Schmiede (Kristall = Waffe) nimmt ihn nicht, solange das Paar ihn braucht */
  S.round = 9;
  const kiMit = us => Object.assign(S.ai[0], { fac: 'ba', units: [...S.ai[0].units.filter(isK), ...us], stash: [{ type: 'st', k: 'k', q: 3 }, { type: 'st', k: 'F', q: 2 }, { type: 'st', k: 'F', q: 2 }, { type: 'st', k: 'R', q: 2 }], chr: [] });
  const ai2 = kiMit([mk('bSC', ''), mk('bHU', '')]);
  ai2.units.forEach(u => isK(u) || (u.s = 0));
  aiBuild(ai2, 9);
  chk(ai2.stash.some(s => s.type === 'st' && s.k === 'k'), 'KI: Kristall bleibt als Nebenstein im Lager (nicht geschmiedet)');
  chk(ai2.stash.every(s => !s.nb), 'KI: Markierung nach dem Bauen wieder weg');
  const ai3 = kiMit([mk('bSC', '')]);
  aiBuild(ai3, 9);
  chk(!ai3.stash.some(s => s.type === 'st' && s.k === 'k'), 'Gegenprobe: ohne Paar schmiedet die KI den Kristall');
}
