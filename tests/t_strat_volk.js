// Strategien der Völker (22-strat-volk.js, Florens 4.12., 04:52)
const chk = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1; } else console.log('ok', m); };
{
  /* nur die ersten Strategien je Volk; die zweiten (22-strat-volk-2.js) prüft t_strat_volk2.js */
  const VS = Object.keys(STRAT).filter(k => STRAT[k].fac && !(typeof SV2K !== 'undefined' && SV2K.includes(k)));
  chk(VS.length === FK.length && new Set(VS.map(k => STRAT[k].fac)).size === FK.length, 'je Volk eine eigene Strategie: ' + VS.join(', '));
  chk(Object.values(STRAT).every(f => !f.hist), 'keine Strategie nennt mehr ein historisches Vorbild');
  const mkA = (fac, sets) => {
    const T = Object.keys(U).filter(t => U[t].fac === fac && !U[t].king && !U[t].cre && !U[t].rare);
    const L = [];
    for (const [rl, n] of sets) L.push(...T.filter(t => ROLE[t] === rl).slice(0, n));
    return L.map(t => mk(t, ''));
  };
  /* volle Heere je Volk, die zu ihrer Strategie passen */
  const ARM = {
    ba: [['monster', 1], ['reiter', 1], ['linie', 2], ['schuetzen', 1]],
    de: [['reiter', 1], ['leicht', 2], ['linie', 2]],
    zw: [['schuetzen', 2], ['artillerie', 1], ['schwer', 2], ['monster', 1]],
    or: [['reiter', 2], ['linie', 1], ['schwer', 2]],
    he: [['karree', 1], ['schuetzen', 2], ['linie', 2]],
    gr: [['reiter', 1], ['leicht', 2], ['speere', 1], ['flieger', 1]],
    mb: [['horde', 2], ['linie', 1], ['monster', 1]],
    sr: [['linie', 2], ['schwer', 1], ['speere', 1], ['leicht', 1]]
  };
  let own = 0, foreign = 0, nf = 0;
  for (const k of VS) {
    const f = STRAT[k].fac;
    if (stratFit(k, mkA(f, ARM[f])).ok) own++;
    for (const g in ARM) if (g !== f) { nf++; if (!stratFit(k, mkA(g, ARM[g])).ok) foreign++; }
  }
  chk(own === VS.length, 'jede Volksstrategie passt zu einem typischen Heer ihres Volkes (' + own + '/' + VS.length + ')');
  chk(foreign === nf, 'kein Volk kann die Strategie eines anderen wählen (' + foreign + '/' + nf + ')');
  chk(/nur für/.test(stratFit('eisenwall', mkA('ba', ARM.ba)).why), 'fremde Volksstrategie mit Grund „nur für …“');
  /* Aufgaben der Vorschau */
  const pv = (k, f) => { const A = mkA(f, ARM[f]); A.forEach((u, i) => (u.pos = { x: 20 + i * 12, y: 140 })); return planPreview(k, A).map(p => [ROLE[p.u.t], p.k]); };
  const has = (L, rl, k) => L.some(([r, q]) => r === rl && q === k);
  const P = Object.fromEntries(VS.map(k => [k, pv(k, STRAT[k].fac)]));
  chk(has(P.wildjagd, 'monster', 'brk') && has(P.wildjagd, 'reiter', 'brk') && has(P.wildjagd, 'linie', 'slow'), 'Wilde Jagd: Bestien und Reiter brechen durch, Fußvolk folgt langsam');
  chk(has(P.ueberfall, 'leicht', 'hunt') && has(P.ueberfall, 'linie', 'line'), 'Blitzüberfall: leichte Truppen jagen, Fußvolk greift an');
  chk(has(P.eisenwall, 'schwer', 'hold') && has(P.eisenwall, 'monster', 'welle') && has(P.eisenwall, 'schuetzen', 'fire'), 'Eisenwall: Fußvolk hält, Dampfwagen warten auf den Einbruch, Schützen feuern');
  chk(has(P.lanzenwelle, 'reiter', 'welle') && has(P.lanzenwelle, 'schwer', 'line'), 'Lanzenwelle: Ritter warten, Fußvolk bindet');
  chk(has(P.feuerpike, 'karree', 'slow') && has(P.feuerpike, 'schuetzen', 'kite'), 'Feuer und Pike: Piken rücken langsam vor, Schützen ziehen mit');
  chk(has(P.wuchern, 'reiter', 'brk') && has(P.wuchern, 'leicht', 'prey') && has(P.wuchern, 'speere', 'hold'), 'Fahle Hatz: Totenjäger brechen durch, Hirsche jagen, Speere halten');
  chk(has(P.rattenflut, 'horde', 'line') && has(P.rattenflut, 'linie', 'welle'), 'Rattenflut: Horden stürmen, Kerntruppen warten');
  chk(has(P.gleichschritt, 'linie', 'line') && has(P.gleichschritt, 'schwer', 'line') && has(P.gleichschritt, 'speere', 'line'), 'Gleichschritt: alle Glieder rücken gemeinsam vor ' + JSON.stringify(P.gleichschritt));
  chk(TASKG.welle && TASKN.welle, 'Aufgabe „Welle“ hat Zeichen und Namen');
  /* Schlacht: Welle wartet, bis die Front gebunden ist; Zuschläge der Strategie wirken */
  const R0 = Math.random; let sd = 1204; Math.random = () => ((sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296);
  const withK = (A, fac) => { const K = mk('KNG', ''); K.kr = 1; K.ins = []; const g = Object.keys(CHR).find(k => CHR[k].gen && CHR[k].fac === fac); if (A[0] && g) A[0].ch = { id: 901, c: g, lv: 2, q: 0 }; return [K, ...A]; };
  let wOk = 0, wN = 0, early = 0;
  /* Bilder merken sich hier auch „pin“ (Feindkontakt) – darauf reagiert die Welle */
  const SNAP0 = simSnap;
  simSnap = (us, ev) => { const s = SNAP0(us, ev), P = new Set(us.filter(o => o.pin).map(o => o.id)); s.us.forEach(o => (o.pin = P.has(o.id))); return s; };
  /* erlaubt: ein Feind kommt der Welle selbst nahe (svWelle: 14 Schritt plus beide Radien) */
  const nah = (fr, o) => fr.us.some(e => e.side === 1 && !U[e.t].king && Math.hypot(e.x - o.x, e.y - o.y) <= 15 + (e.r || 0) + (o.r || 0));
  for (const [k, f, e] of [['lanzenwelle', 'or', 'he'], ['rattenflut', 'mb', 'zw'], ['eisenwall', 'zw', 'ba']]) {
    const m = mkMap(2); m.v &= 3;
    const A = withK(mkA(f, ARM[f]), f), B = withK(mkA(e, ARM[e]), e);
    A.forEach(u => (u.pos = u.pos || { x: 0, y: 0 })); formPos(A, 0, m, STRAT[k].place); place(B, 1, m);
    const r = simulate(A, B, false, null, null, { map: m, w: 'klar', form: [k, 'linie'], genFree: [0, 0] }), F = r.frames;
    /* bis zum ersten Nahkampf eines eigenen Regiments steht ein Regiment mit Welle (marschiert höchstens kurz) */
    const pin0 = F.findIndex(fr => fr.us.some(o => o.side === 0 && !U[o.t].king && (o.ac === 'm' || o.pin)));
    /* einmal ausgelöst (Feind kam nahe), bleibt die Welle in Bewegung, auch wenn der Feind wieder abzieht.
       „Marschiert“ heißt: kommt dem nächsten Feind spürbar näher (Seitschritt beim Gasse-Bilden zählt nicht) */
    const los = new Set(), vor = new Map();
    const fern = (fr, o) => Math.min(...fr.us.filter(e => e.side === 1 && !U[e.t].king).map(e => Math.hypot(e.x - o.x, e.y - o.y)));
    for (const fr of F.slice(0, pin0 < 0 ? F.length : pin0))
      for (const o of fr.us)
        if (o.side === 0 && o.tkk === 'welle') {
          wN++;
          if (nah(fr, o)) los.add(o.id);
          const p = vor.get(o.id), d = fern(fr, o);
          if (p && o.ac === 'w' && !los.has(o.id) && Math.hypot(o.x - p.x, o.y - p.y) > 0.5 && fern(fr, p) - d > 0.3) early++;
          vor.set(o.id, { x: o.x, y: o.y });
        }
    if (F.some(fr => fr.us.some(o => o.side === 0 && o.tkk === 'welle'))) wOk++;
  }
  simSnap = SNAP0;
  chk(wOk === 3, 'Welle wird in der Schlacht befohlen (' + wOk + '/3)');
  chk(wN > 20 && early <= wN * 0.1, 'Welle wartet, bis die eigene Front kämpft: marschiert in ' + early + ' von ' + wN + ' Bildern davor');
  /* Zuschläge */
  const m = mkMap(1);
  const Z = withK(mkA('zw', ARM.zw), 'zw'), Bz = withK(mkA('ba', ARM.ba), 'ba');
  Z.forEach(u => (u.pos = u.pos || { x: 0, y: 0 })); formPos(Z, 0, m, 'igel'); place(Bz, 1, m);
  const am = form => { const r = simulate(Z.map(u => ({ ...u })), Bz.map(u => ({ ...u })), false, null, null, { map: m, w: 'klar', form: [form, ''], genFree: [0, 0] }); return r.frames[0].us.filter(o => o.side === 0 && o.am0 > 0).reduce((a, o) => a + o.am0, 0); };
  const a1 = am('stellung'), a2 = am('eisenwall');
  chk(a1 > 0 && a2 >= a1 * 1.2, 'Eisenwall: mehr Munition (' + a1 + ' → ' + a2 + ')');
  Math.random = R0;
  SVX.on = 0;
  chk(!stratFit('eisenwall', mkA('zw', ARM.zw)).ok, 'Schalter aus: keine Volksstrategien');
  SVX.on = 1;
}
// Strategie-Fenster: nur die eigene Volksstrategie, kein „Vorbild“ mehr; Regeln und General-Text ebenso
{
  const click = (a, v) => CLICK({ target: { closest: () => ({ dataset: { a, v } }) } });
  click('restart');
  click('fac', 'zw');
  click('autoD');
  click('go', 'deploy');
  click('autoP');
  const H = stratModal(),
    names = [...H.matchAll(/<b>([^<]+)<\/b>/g)].map(m => m[1]);
  chk(!/Vorbild/.test(H) && !/Cannae|Gaugamela|Crécy|Leuktra/.test(H), 'Strategie-Fenster nennt keine historische Schlacht');
  chk(names.includes('Eisenwall') && !names.includes('Rattenflut') && !names.includes('Wilde Jagd') && /class="vks">Zwerge</.test(H), 'Strategie-Fenster der Zwerge: Eisenwall mit Volksmarke, keine fremde Volksstrategie');
  const RT = typeof rulesHTML === 'function' ? rulesHTML() : '';
  chk(!RT || (!/Vorbild/.test(RT) && /Strategien der Völker/.test(RT) && /Rattenflut/.test(RT)), 'Regeln: Volksstrategien beschrieben, kein „Vorbild“');
}
