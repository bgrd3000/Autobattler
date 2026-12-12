// Magie: eigener Reiter, Sprüche und Wesen aus Arkan, exakte Kombi, Fehlschläge, nur für Magier (18-magie.js, 21-magie-wirken.js, 42-magie.js)
const chk = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1; } else console.log('ok', m); };
{
  const KK = e => Object.keys(RES).find(k => RES[k].el === e);
  const st = (k, q) => ({ type: 'st', k, q });
  const es = (q, ...e) => e.map(x => st(KK(x), q));
  const id = (m, wq, q, ...e) => mgId(m, wq, es(q, ...e));

  /* Regeln */
  chk(!isGearRes(st('a', 2)) && isGearRes(st('c', 2)) && FORGE.form.c && FORGE.form.c.sl === 't' && !FORGE.form.a, 'Arkan ist kein Werkstoff der Schmiede mehr, Talismane aus Knochen');
  chk(SECRET.filter(s => s.w === 'c').length === 10 && !SECRET.some(s => s.w === 'a'), 'die 10 Talisman-Artefakte brauchen Knochen');
  chk(mgWas('s', 'ld').ok === false && mgWas('s', 'xy').ok === false && mgWas('s', 'vc').ok === false && mgWas('s', 'fi').ok === false, 'Gegensätze scheitern');
  chk(mgWas('s', 'bvc').art === 'meister' && mgWas('s', 'bvc').ok, 'Meisterspruch mit Gegensatz gelingt (Umkehr)');
  const T = mgTeile('ffz');
  chk(T.kern === 'f' && T.bei === 'z' && T.gr === 3 && !T.rein, 'Kern = häufigster Stein, Beiwirkung = zweiter, Größe = Zahl');
  chk(mgTeile('fz').kern === 'z', 'Gleichstand: der seltene Stein wird Kern');
  chk(mgTeile('rrr').rein && !mgTeile('r').rein, 'rein nur mit mehreren gleichen Steinen');
  chk(RELI[id('s', 3, 2, 'f', 'f', 'z')].n === 'Knisternder Feuerkreis', 'Name: ' + RELI[id('s', 3, 2, 'f', 'f', 'z')].n);
  chk(RELI[id('s', 5, 2, 'd', 'd', 'd', 'd', 'z')].n === 'Ewige Nacht des Donners', 'Mehrwort-Name mit Beiname: ' + RELI[id('s', 5, 2, 'd', 'd', 'd', 'd', 'z')].n);
  chk(!RELI[id('s', 2, 2, 'l', 'd')], 'Fehlschlag hat keinen Gegenstand');
  chk(RELI[id('s', 3, 2, 'b', 'z', 'z')].n === 'Kettenblitz' && RELI[id('s', 3, 2, 'f', 'd', 'd')].n === 'Schattenfeuer', 'frühere Kräuter-Zauber sind Meistersprüche');
  chk(Object.keys(MEISTER).every(k => mgWas('s', k).ok && RELI[mgId('s', 5, [...k].map(e => st(KK(e), 3)))]), 'alle ' + Object.keys(MEISTER).length + ' Meistersprüche entstehen');
  chk(Object.keys(MEISTER).every(k => essKey(k) === k && (MZB[k] || ZB[MEISTER[k].kz])), 'Meistersprüche: Schlüssel sortiert, jede Wirkung vorhanden');
  /* Wesen */
  chk(mgWesen('f') === CREC.f1 && mgWesen('ff') === CREC.f2 && mgWesen('fbz') === CREC.fb && !mgWesen('ra') && !mgWesen('rl'), 'Rufen: Grundstein → Stufe 1, Rezepte, sonst Fehlruf');
  chk(['l', 'z', 'y', 'x', 'g', 't', 'v', 'c', 'a'].every(e => { const t = mgWesen(e); return t && U[t].cre && U[t].tier === 2 && U[t].el === e && typeof PSPR !== 'undefined' ? true : t && U[t].el === e; }) && new Set(['l', 'z', 'y', 'x', 'g', 't', 'v', 'c', 'a'].map(mgWesen)).size === 9, 'jeder seltene Stein ruft sein eigenes Wesen (9 neue)');
  chk(RELI[id('r', 2, 2, 'f')].n === 'Bannstein: Salamander' && !RELI[id('r', 2, 2, 'r', 'a')], 'Bannstein und Fehlruf');
  chk(Object.keys(WESENREZ).every(k => RELI[mgId('r', 3, [...k].map(e => st(KK(e), 2)))]), 'jedes Wesen-Rezept gibt einen Bannstein');
  /* Stärke und Würfe */
  chk(RELI[id('s', 3, 4, 'f', 'f')].mag.v > RELI[id('s', 3, 1, 'f', 'f')].mag.v, 'bessere Steine: stärkerer Spruch');
  /* Florens 12.12.: „Sprüche mehrfach pro Schlacht“ – Güte 1 zweimal, je zwei Güte einmal mehr, höchstens fünfmal */
  chk(RELI[id('s', 1, 2, 'f')].mag.x === 2 && RELI[id('s', 3, 2, 'f')].mag.x === 3 && RELI[id('s', 4, 2, 'f')].mag.x === 4 && RELI[id('s', 6, 2, 'f')].mag.x === 5, 'Würfe nach Güte des Arkans (mehrmals je Schlacht)');
  chk(!mgParse('mgs1_F2F2') && mgParse('mgs2_F2F2'), 'nicht mehr Steine als Plätze');
  /* Zählen: alle Steinfolgen 1–5 aus 14 */
  const E = [...ESK, ...ESR].map(k => RES[k].el);
  let n = 0, f = 0, art = new Set();
  const rek = (k, i, a) => {
    if (a.length === k) {
      n++;
      const W = mgWas('s', essKey(a.join('')));
      if (!W.ok) f++;
      else if (W.art === 'spruch') art.add(W.kern + W.bei + W.gr);
      return;
    }
    for (let j = i; j < E.length; j++) rek(k, j, [...a, E[j]]);
  };
  for (let k = 1; k <= 5; k++) rek(k, 0, []);
  chk(n === 11627 && f > 2000 && f < 3000 && art.size > 600, `Steinfolgen ${n}, Fehlschläge ${f}, Grundsprüche ${art.size}`);
  /* Texte */
  const ids = [id('s', 3, 2, 'f', 'f', 'z'), id('s', 2, 2, 'y', 'i'), id('s', 1, 3, 'x'), id('s', 5, 2, 'c', 'c', 'a'), id('r', 3, 2, 'i', 'b'), ...Object.keys(MEISTER).map(k => mgId('s', 5, [...k].map(e => st(KK(e), 2))))];
  chk(ids.every(i => { const d = relDescQ(i, 3); return d.length > 20 && !/undefined|NaN/.test(d); }), 'alle Texte ohne Lücken');

  /* Wer trägt Magie */
  const MAGT = Object.keys(U).find(t => ROLE[t] === 'magier'),
    FUSS = Object.keys(U).find(t => U[t].cls === 'foot' && !isRanged(t) && ROLE[t] !== 'magier' && !U[t].rare && !U[t].cre);
  const CMA = Object.keys(CHR).find(c => klOf(c) === 'ma'),
    CKR = Object.keys(CHR).find(c => klOf(c) === 'kr' && !(CHR[c].fx && (CHR[c].fx.bolt || CHR[c].fx.spell)));
  chk(slotsOf(mk(MAGT)).includes('m') && !slotsOf(mk(FUSS)).includes('m'), 'Magier-Regimenter haben den Platz Zauber, andere nicht');
  chk(slotsOf({ c: CMA, id: 1 }).includes('m') && !slotsOf({ c: CKR, id: 2 }).includes('m'), 'Magier-Charaktere haben ihn, Krieger nicht');
  S.stash.push({ type: 'rel', r: id('s', 3, 2, 'f'), q: 3 });
  const u1 = mk(FUSS);
  chk(!equipSlot(u1, S.stash.length - 1) && /nur Magier/.test(S.msg), 'Anlegen an Nicht-Magier abgelehnt');
  const u2 = mk(MAGT);
  chk(equipSlot(u2, S.stash.length - 1) && u2.eq && u2.eq.m, 'Magier-Regiment legt die Spruchrolle an');

  /* Wirken im Reiter: Fehlschlag verbraucht alles, der Kreis merkt sich die Kombi */
  S.mgFund = {};
  const stash = [];
  const o1 = mgMake('s', [st('a', 2), ...es(2, 'l', 'd')], stash);
  chk(o1 && !o1.ok && !stash.length && S.mgFund['s:dl'] && !S.mgFund['s:dl'].ok, 'Fehlschlag: nichts entsteht, gemerkt');
  const o2 = mgMake('s', [st('a', 2), ...es(2, 'f', 'z')], stash);
  chk(o2 && o2.ok && stash.length === 1 && stash[0].r === o2.id && S.mgFund['s:fz'].ok, 'Spruch entsteht und wird gemerkt: ' + o2.n);
  chk(mgBekannt('s', es(3, 'z', 'f')).n === o2.n && mgBekannt('r', es(3, 'z', 'f')) === null, 'bekannt unabhängig von Güte und Reihenfolge, getrennt nach Rufen/Schreiben');
  chk(!mgOk([st('a', 1), ...es(2, 'f', 'f')]) && mgOk([st('a', 2), ...es(2, 'f', 'f')]) && !mgOk(es(2, 'f')), 'Plätze nach Güte des Arkans, ohne Arkan nichts');

  /* Schlacht */
  const m = mkMap(0);
  const lauf = (rid, chItem, A0, G) => {
    mapDims(m);
    const A = A0 || [0, 1, 2].map(() => Object.assign(mk(FUSS), { pos: { x: 0, y: 0 } })),
      B = [0, 1, 2, 3].map(() => Object.assign(mk(FUSS), { pos: { x: 0, y: 0 } }));
    if (!A0) {
      const Mg = Object.assign(mk(MAGT), { pos: { x: 0, y: 0 } });
      if (chItem) Mg.ch = { id: 991, c: CMA, lv: 3, q: 0, eq: { m: { r: rid, q: 4 } } };
      else Mg.eq = { m: { r: rid, q: 4 } };
      A.push(Mg);
    }
    /* G: mit Lager und freiem General (Befehle wie im Feldzug, 22-command.js) */
    const K = () => Object.assign(mk('KNG', ''), { kr: 1, ins: [], pos: { x: 0, y: 0 } }),
      A1 = G ? [K(), ...A] : A,
      B1 = G ? [K(), ...B] : B;
    place(A1, 0, m);
    place(B1, 1, m);
    const r = simulate(A1, B1, false, null, null, { map: m, w: 'klar', genFree: G || [0, 0] });
    const evs = r.frames.flatMap(f => f.ev || []).filter(e => e.k === 'zaub' && e.side === 0);
    return { r, evs, A };
  };
  const sp = lauf(id('s', 4, 3, 'f', 'f', 'z'));
  chk(sp.evs.filter(e => e.nm === 'Knisternder Feuerkreis').length >= 2, 'Spruch wird mehrmals gewirkt bei Arkan Güte 4 (' + sp.evs.length + ')');
  /* Florens 12.12.: Rolle des Magiers nach seinem Spruch – Angriffsspruch hält Abstand und zaubert, Bannstein ruft von hinten */
  const tkM = r => r.frames.flatMap(f => (f.us || []).filter(o => o.side === 0 && o.t === MAGT).map(o => o.tkk));
  chk(tkM(lauf(id('s', 4, 3, 'f', 'f', 'z'), false, null, [1, 1]).r).includes('zaub'), 'Magier mit Angriffsspruch: Aufgabe „Zaubert aus der zweiten Reihe“');
  const ch = lauf(id('s', 3, 3, 'r', 'r', 'y'), true);
  chk(ch.evs.some(e => e.nm === 'Wurzelgriff'), 'Magier-Charakter wirkt einen Meisterspruch (Wurzelgriff)');
  const kz = lauf(id('s', 3, 3, 'b', 'z', 'z'));
  chk(kz.evs.some(e => e.nm === 'Kettenblitz'), 'früherer Kräuter-Zauber wirkt als Meisterspruch');
  const ws = lauf(id('r', 3, 3, 'f', 'f'));
  chk(ws.evs.some(e => e.z === 'mgRuf') && ws.r.rep.some(o => o.side === 0 && o.t === CREC.f2), 'Bannstein: das Wesen erscheint in der Schlacht');
  const wsG = tkM(lauf(id('r', 3, 3, 'f', 'f'), false, null, [1, 1]).r);
  chk(wsG.includes('zaubR') && !wsG.includes('zaub'), 'Magier mit Bannstein: Aufgabe „Ruft ein Wesen“');
  chk(tkM(lauf(id('s', 3, 3, 'y', 'y'), false, null, [1, 1]).r).includes('zaubS'), 'Magier mit Heilspruch: Aufgabe „Stärkt die eigenen Reihen“');
  const vorher = S.units.length;
  chk(S.units.length === vorher && !S.units.some(u => u.t === CREC.f2 && u.uid == null), 'das Wesen bleibt nicht im Heer');
  /* Florens 12.12., 05:47 „Mehr Wesen erschaffen.“: zwei verschiedene seltene Steine rufen ein Stufe-3-Wesen mit eigener Figur */
  {
    const neuW = { ly: 'Einhorn', lz: 'Donnervogel', xg: 'Todesross', tv: 'Schlundwurm', ya: 'Riesenegel', xa: 'Blutwyvern', lc: 'Sonnensphinx', gv: 'Leerenwandler' };
    const falsch = Object.entries(neuW).filter(([k, n]) => {
      const W = mgWas('r', k);
      return !W || !W.ok || U[W.t].n !== n || U[W.t].tier !== 3 || !PXS.V.we.einheiten[W.t];
    });
    chk(!falsch.length, 'neue Wesen aus zwei seltenen Steinen, je mit Pixel-Figur' + (falsch.length ? ' – fehlt: ' + falsch.map(x => x[0]).join(', ') : ''));
    const wn = lauf(id('r', 3, 3, 'l', 'y'));
    chk(wn.evs.some(e => e.z === 'mgRuf') && wn.r.rep.some(o => o.side === 0 && U[o.t].n === 'Einhorn'), 'Bannstein Licht + Leben: das Einhorn erscheint in der Schlacht');
  }
  /* jeder Kern einmal: wird gewirkt, ohne Fehler */
  const nie = [];
  for (const e of Object.keys(MKERN)) {
    let ok = false;
    for (let i = 0; i < 6 && !ok; i++) ok = lauf(id('s', 3, 3, e, e)).evs.length > 0;
    if (!ok) nie.push(e);
  }
  chk(!nie.length, 'jeder Kern wird in der Schlacht gewirkt' + (nie.length ? ' – nie: ' + nie.join(', ') : ''));
  const neu = ['bvc', 'gv', 'xca', 'yaa', 'ilgg'].filter(k => {
    for (let i = 0; i < 6; i++) if (lauf(mgId('s', 5, [...k].map(e => st(KK(e), 3)))).evs.some(ev => ev.nm === mgMeisterN(k))) return false;
    return true;
  });
  chk(!neu.length, 'neue Meistersprüche werden gewirkt' + (neu.length ? ' – nie: ' + neu.join(', ') : ''));

  /* Ruf der Toten: braucht Gefallene – ein Feind liegt schon, ein zweiter steht daneben */
  {
    const m = mkMap(0);
    mapDims(m);
    CTX = Object.assign(simCtx(m, 'klar', {}), { t: 10 });
    const mkB = (side, x, y) => { const o = bu(Object.assign(mk('bAX'), { pos: { x, y } }), side, {}); o.x = x; o.y = y; return o; };
    const a = mkB(0, 60, 80), tot = mkB(1, 62, 86), e = mkB(1, 60, 90);
    tot.hp = 0;
    const us = [a, tot, e], ev = [], h0 = e.hp;
    const M = Object.assign({ n: 'Ruf der Toten' }, RELI[mgId('s', 4, [...'xxgg'].map(x => st(KK(x), 3)))].mag);
    chk(MZB.xxgg(a, us, ev, M) && e.hp < h0 && ev.some(x => x.nm === 'Ruf der Toten'), 'Ruf der Toten: der Gefallene schlägt auf den Feind (' + Math.round(h0 - e.hp) + ')');
    const ev2 = [], n0 = us.length;
    chk(MZB.ilgg(a, us, ev2, Object.assign({}, RELI[mgId('s', 4, [...'ilgg'].map(x => st(KK(x), 3)))].mag)) && us.length === n0 + 1 && us[n0].side === 0 && us[n0].t === e.t && us[n0].hp < us[n0].max, 'Spiegelheer: Spiegelbild des Feindes kämpft für den Zauberer');
  }
  /* Florens 12.12.: Bannsteine und Spruchrollen werden nicht verbraucht – in jeder Schlacht wieder */
  {
    const r1 = lauf(id('r', 3, 3, 'f', 'f')), A0 = r1.A, Mg = A0[A0.length - 1];
    const r2 = lauf(null, false, A0);
    chk(r1.evs.some(e => e.z === 'mgRuf') && Mg.eq.m && r2.evs.some(e => e.z === 'mgRuf'), 'Bannstein bleibt angelegt und ruft in der nächsten Schlacht wieder');
  }
  /* KI (18-magie-ki.js): Magier rüsten sich, Fehlschläge vermeidet sie, die Liste des Spielers bleibt unberührt */
  {
    const MT = Object.keys(U).find(t => ROLE[t] === 'magier' && !U[t].rare && U[t].tier === 1);
    S.mgFund = {};
    const u1 = mk(MT), ai1 = { fac: U[MT].fac, stash: [st('a', 3), ...es(2, 'f', 'f', 'z')], chr: [] };
    aiMagie(ai1, [u1], 6);
    chk(u1.eq && u1.eq.m && RELI[u1.eq.m.r].mag.art === 'wesen' && ai1.stash.length === 1 && !Object.keys(S.mgFund).length, 'KI: Magier-Regiment ruft ein Wesen (' + (u1.eq && u1.eq.m && RELI[u1.eq.m.r].n) + ')');
    const ch = { id: 77, c: CMA, lv: 3, q: 0 }, ai2 = { fac: 'zw', stash: [st('a', 3), ...es(2, 'l', 'd', 'f')], chr: [ch] };
    aiMagie(ai2, [], 6);
    chk(ch.eq && ch.eq.m && RELI[ch.eq.m.r].mag.art === 'spruch' && !/Fehl/.test(JSON.stringify(ai2.mgFund)) && Object.values(ai2.mgFund).every(f => f.ok), 'KI: Magier-Charakter schreibt einen Spruch ohne Gegensatz (' + (ch.eq && ch.eq.m && RELI[ch.eq.m.r].n) + ')');
    const ai3 = { fac: 'zw', stash: [st('a', 3), ...es(2, 'r', 'r', 'y')], chr: [{ id: 78, c: CMA, lv: 3, q: 0 }] };
    aiMagie(ai3, [], 6);
    chk(RELI[ai3.chr[0].eq.m.r].n === 'Wurzelgriff', 'KI: Meisterspruch, wenn die Steine da sind');
    const ai4 = { fac: 'zw', stash: [st('a', 4), ...es(2, 'f')], chr: [{ id: 79, c: CMA, lv: 3, q: 0 }] };
    aiMagie(ai4, [], 2);
    chk(!(ai4.chr[0].eq || {}).m && ai4.stash.length === 2, 'KI wartet früh, bis der Arkan voll belegt werden kann');
    chk(itemVal(st('a', 2), {}, [st(KK('f'), 1)], 'zw') > itemVal(st('a', 2), {}, [], 'zw'), 'Draft: Arkan mit Element-Stein ist mehr wert');
  }
  /* Reiter Magie (42-magie.js): Kreis füllen, schreiben, Fehlschlag verpufft, Ergebnis und Liste */
  {
    const click = (a, v) => CLICK({ target: { closest: () => ({ dataset: { a, v } }) } });
    S.phase = 'build';
    S.step = 'build';
    S.btab = 'magie';
    S.mgFund = {};
    S.mg = [];
    S.stash = [st('a', 3), ...es(2, 'f', 'f', 'z'), st('a', 2), ...es(1, 'l', 'd')];
    const h0 = magiePanel();
    chk(/<h3>Magie<\/h3>/.test(h0) && /data-a="mgModus" data-v="r"/.test(h0) && /data-a="mgGo" disabled/.test(h0), 'Tafel Magie mit Wahl Spruch/Wesen, Knopf erst gesperrt');
    [0, 1, 2, 3].forEach(i => click('mgPick', i));
    const h1 = magiePanel();
    chk(S.mg.length === 4 && /data-a="mgGo">/.test(h1) && /noch niemand versucht/.test(h1), 'Kreis gefüllt, unbekannte Mischung');
    click('mgPick', 4);
    chk(S.mg.length === 4, 'zweiter Arkan passt nicht hinein');
    click('mgGo');
    chk(S.stash.length === 4 && S.stash.some(x => x.type === 'rel' && RELI[x.r].n === 'Knisternder Feuerkreis') && S.mgOut && S.mgOut.ok, 'Schreiben verbraucht die Steine und gibt die Spruchrolle');
    chk(/Knisternder Feuerkreis/.test(magiePanel()) && /<svg/.test(magSVG(S.mgOut.id, S.mgOut.q)), 'Ergebnis auf der Tafel mit Bild');
    /* Fehlschlag: Licht + Dunkelheit */
    const ia = S.stash.findIndex(x => x.type === 'st' && x.k === 'a');
    click('mgPick', ia);
    S.stash.forEach((x, i) => { if (x.type === 'st' && x.k !== 'a') click('mgPick', i); });
    click('mgGo');
    chk(S.stash.length === 1 && S.mgOut && !S.mgOut.ok && /Verpufft/.test(magiePanel()), 'Fehlschlag: alles verpufft, nichts entsteht');
    const hf = magiePanel();
    chk(/Gefundene Mischungen \(2\)/.test(hf) && /class="weg"/.test(hf), 'Kreis merkt sich Gelungenes und Gescheitertes');
    /* bekannte Mischung wird vorher genannt */
    S.stash.push(st('a', 2), ...es(1, 'l', 'd'));
    S.mg = [];
    [1, 2, 3].forEach(i => click('mgPick', i));
    chk(/Bekannt: scheitert/.test(magiePanel()), 'bekannter Fehlschlag wird vorher gezeigt');
    renderTabs(true, []);
  }
}
