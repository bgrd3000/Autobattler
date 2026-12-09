/* Metagame (claude/metagame.md): klare Wirkungen der Ereignisse und Rückmeldung (33-ev-wirkung.js, 33-events.js),
   Wetter und Verweilen nach Landschaft (20-biome.js), 20 neue besondere Orte (20-sites2.js, 33-sites2.js,
   41-site-mood2.js), Rede des feindlichen Generals (33-foe-rede.js) */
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

/* ── keine ±1-Wirkungen mehr in den Karten ── */
{
  const bad = [];
  for (const id of Object.keys(EVT))
    EVT[id].o.forEach((o, i) => {
      const s = o.go.toString();
      if (/ev(All|Add)\([^;]*'(ld|ini|atk|arm)',\s*-?1\)/.test(s) || /'hpP',\s*-?(5|10|15)\)/.test(s)) bad.push(`${id}#${i}`);
    });
  chk(!bad.length, `keine ±1-Wirkungen mehr (${bad.join(', ') || 'keine'})`);
}

/* ── Wirkungen ── */
{
  start('zw');
  S.units.push(mk(evBasic('zw', 'linie') || evBasic('zw')), mk(evBasic('zw')));
  const foe = evFoe();
  chk(foe.length >= 1, 'Gegner hat Regimenter');
  /* Wetter */
  EWLOG = [];
  ew.wx('nebel');
  chk(S.wx === 'nebel' && EWLOG.length === 1 && EWLOG[0].k === 'feld', 'Wetter festgelegt und protokolliert');
  /* Gelände vor beiden Fronten */
  const m0 = S.map.mods.length;
  ew.terr('fort', 'me');
  ew.terr('swamp', 'foe');
  const add = S.map.mods.slice(m0);
  chk(add.length === 5 && add.filter(o => o.k === 'X').length === 3 && add.filter(o => o.k === 'M').length === 2, 'Palisaden und Sumpf angelegt');
  mapDims(S.map);
  /* eigene Seite: unten, auf seitlichen Karten links */
  const mine = o => (isLat(S.map) ? o.x < GWD / 2 : o.y > GHD / 2);
  chk(add.filter(o => o.k === 'X').every(mine) && add.filter(o => o.k === 'M').every(o => !mine(o)), `Palisaden vor der eigenen Front, Sumpf vor der feindlichen${isLat(S.map) ? ' (seitlich)' : ''}`);
  /* beide Lagen prüfen */
  for (const v of [0, 4]) {
    S.map.v = v;
    const k0 = S.map.mods.length;
    ew.terr('fort', 'me');
    const L = S.map.mods.slice(k0);
    chk(L.every(mine), `Palisaden vor der eigenen Front (${v ? 'seitlich' : 'normal'})`);
  }
  const R = baked(S.map);
  chk(R.forts.length >= 3, 'Palisaden stehen im Gelände');
  /* angeschlagen: im Kampfbild weniger LP, voller Balken bleibt */
  const u = S.units.find(x => !U[x.t].king);
  u.pos = u.pos || { x: 40, y: 120 };
  const b0 = bu(u, 0);
  ew.wnd([u], 40);
  const b1 = bu(u, 0);
  chk(b1.max === b0.max && Math.abs(b1.hp - Math.round(b0.max * 0.6)) <= 1, `angeschlagen: ${b1.hp} von ${b1.max} LP`);
  ew.calm([u]);
  ew.fear([u]);
  const b2 = bu(u, 0);
  chk(b2.ld === 0 && b2.fear, 'flieht nicht, verbreitet Furcht');
  chk(/flieht nicht/.test(unitTags(u)) && /angeschlagen/.test(unitTags(u)), 'Schilder am Regiment');
  /* fehlende Feinde */
  if (S.opp.units.filter(x => !U[x.t].king).length < 2) S.opp.units.push(mk(evBasic(S.opp.fac), ''));
  S.opp.army = S.opp.units.slice();
  S.opp.army.forEach(x => (x.pos = x.pos || { x: 40, y: 20 }));
  ew.out(1);
  const out = S.opp.units.filter(x => x.ev && x.ev.out);
  const B = aiSide(S.opp);
  chk(out.length === 1 && !B.us.includes(out[0]) && B.us.length === S.opp.army.length - 1, `fehlt in der Schlacht: ${out.map(x => U[x.t].n)}`);
  /* Söldner: eine Schlacht, dann weg */
  const n0 = S.units.length;
  ew.merc(ewMercT('linie'));
  chk(S.units.length === n0 + 1 && S.units[n0].tmp === S.round && /Söldner/.test(unitTags(S.units[n0])), 'Söldner kommen');
  S.round++;
  hookEmit('round');
  chk(S.units.length === n0, 'Söldner ziehen nach ihrer Schlacht weiter');
  /* große Werte */
  ew.big([u], 'atk', 3);
  chk(u.ev.atk === 3, '+3 Angriff');
  chk(EWLOG.length >= 9 && EWLOG.every(x => EWK[x.k] && clean(x.t)), `Protokoll vollständig (${EWLOG.length} Zeilen)`);
  EWLOG = null;
  /* nach der Schlacht ist alles weg */
  hookEmit('battle', { out: 'win', casU: [] });
  chk(!u.ev && !out[0].ev, 'Wirkungen nach der Schlacht gelöscht');
}

/* ── Kartenwahl: vier Felder, Landschaft, bleiben, besonderer Ort ── */
{
  start('zw');
  S.res = { out: 'win' };
  S.evRoute = { four: 1 };
  next();
  chk(S.ropts.length === 4 && S.ropts.every(i => bioOk(S.map.i, i)) && !S.evRoute, 'vier Felder zur Wahl, alle passend');
  route(S.ropts[0]);
  S.res = { out: 'win' };
  S.evRoute = { site: 1 };
  next();
  chk(!!S.rspec && S.ropts.includes(S.rspec.i), 'Ereignis holt einen besonderen Ort in die Kartenwahl');
  chk(/Besonderes Schlachtfeld/.test(routeModal()) && clean(routeModal()), 'Ort steht in der Kartenwahl');
  /* Landschaft: Weg nach … */
  route(S.ropts.find(i => i !== (S.rspec && S.rspec.i)) || S.ropts[0]);
  const b = (BIOM[bioOf(S.map.i)] || BIOM['']).nb[0];
  S.res = { out: 'win' };
  S.evRoute = { bio: b };
  S.bioStay = 3;
  next();
  chk(S.ropts.some(i => bioOf(i) === b), `Weg nach ${bioName(b)} in der Kartenwahl`);
}

/* ── Rückmeldung nach der Wahl ── */
{
  start('zw');
  S.units.push(mk(evBasic('zw')));
  S.phase = 'build';
  S.evt = { id: 'fest' };
  click('evtPick', '0');
  chk(!S.evt && S.evRes && S.evRes.id === 'fest' && S.evRes.fx.length >= 1, 'Rückmeldung gespeichert');
  const h = evtResModal();
  chk(/deine Entscheidung/.test(h) && /Weiterfeiern/.test(h) && /fliehen nicht/.test(h) && /evtOk/.test(h) && clean(h), 'zweites Fenster mit Wahl und Folgen');
  chk(evtShow(), 'Fenster bleibt offen bis „Weiter“');
  click('evtOk');
  chk(!S.evRes && !evtShow(), 'Weiter schließt es');
  /* Kosten und Gewinne erscheinen auch */
  S.stash.push({ type: 'st', k: 'u', q: 1 });
  S.evt = { id: 'seuche', u: S.units.find(x => !U[x.t].king).uid };
  click('evtPick', '0');
  chk(S.evRes.fx.some(x => x.k === 'lager' && /Kräuter/.test(x.t)), 'Kosten stehen in der Rückmeldung');
  click('evtOk');
}

/* ── Landschaften: Wetter und Verweilen ── */
{
  start('zw');
  const roll = b => {
    S.map = mkMap(MAPS.findIndex(M => (M.bio || '') === b && !M.big && !M.site));
    const c = {};
    for (let i = 0; i < 1500; i++) {
      const w = rollWx();
      c[w] = (c[w] || 0) + 1;
    }
    return c;
  };
  const dW = roll('wueste'),
    dWi = roll('winter'),
    dA = roll('asche');
  chk(!dW.frost && !dW.regen && !dA.frost, `kein Frost/Regen in der Wüste, kein Frost im Aschenland (${JSON.stringify(dW)})`);
  chk((dWi.frost || 0) > 400, `im Winter oft Frost (${dWi.frost} von 1500)`);
  /* Verweilen: nach der ersten Schlacht in einer Landschaft nur Felder derselben (wo es genug gibt) */
  const cur = MAPS.findIndex(M => M.bio === 'winter' && !M.big && !M.site);
  S.bioStay = 1;
  let ok = 0;
  for (let k = 0; k < 20; k++) ok += mapRoute(cur, 2, 30).every(i => bioOf(i) === 'winter') ? 1 : 0;
  chk(ok === 20, 'nach der ersten Schlacht: alle drei Felder in derselben Landschaft');
  S.bioStay = 2;
  chk(mapRoute(cur, 2, 30).filter(i => bioOf(i) === 'winter').length === 2, 'nach der zweiten: zwei derselben, ein Nachbar');
  S.bioStay = 3;
  chk(mapRoute(cur, 2, 30).filter(i => bioOf(i) === 'winter').length === 1, 'danach: eins derselben, zwei Nachbarn');
  /* Zählen beim Rundenbeginn */
  S.bioCur = null;
  S.bioStay = 0;
  S.map = mkMap(cur);
  hookEmit('round');
  hookEmit('round');
  chk(S.bioStay === 2 && S.bioCur === 'winter', 'Schlachten in einer Landschaft werden gezählt');
  /* langer Weg: Wüste → Winter dauert viele Schlachten */
  let n = 0;
  for (let k = 0; k < 30; k++) {
    let c = MAPS.findIndex(M => M.bio === 'wueste' && !M.big && !M.site),
      st = 1,
      r = 2;
    S.bioStay = 1;
    while (bioOf(c) !== 'winter' && r < 60) {
      const L = mapRoute(c, r, 200),
        nx = L.slice().sort((a, b) => bioDist(bioOf(a), 'winter') - bioDist(bioOf(b), 'winter'))[0];
      st = bioOf(nx) === bioOf(c) ? st + 1 : 1;
      S.bioStay = st;
      c = nx;
      r++;
    }
    n += r - 2;
  }
  /* Mittel über 30 Wege; mit den neuen Landschaften und fester Saat 7,8 (vorher knapp über 8) */
  chk(n / 30 >= 7, `Wüste → Winter auf dem kürzesten Weg: im Mittel ${(n / 30).toFixed(1)} Schlachten`);
}

/* ── besondere Orte ── */
{
  chk(HEROQ0.spec === 0.08, 'besonderes Feld nur noch zu 8 %');
  const K = Object.keys(SITE2);
  chk(K.length === 25 && Object.keys(HSITE).length === 30, `25 neue Orte (20 + 5 Elementar-Orte), zusammen ${Object.keys(HSITE).length}`);
  chk(K.every(k => MAPS.some(M => M.site === k && !M.big) && MAPS.some(M => M.site === k && M.big)), 'jeder neue Ort hat eine normale und eine große Karte');
  chk(K.every(k => MOOD[k] && MOOD[k].dk && MOOD[k].lt), 'jeder neue Ort hat eine Stimmung');
  chk(!mapPool(1, 12).concat(mapPool(12, 12)).some(i => MAPS[i].site), 'Orte nie in der normalen Kartenwahl');
  const bios = new Set(K.map(k => MAPS.find(M => M.site === k).bio || ''));
  chk(bios.size === 10, `Orte in zehn Landschaften (${[...bios].map(bioName).join(', ')})`);
  /* jede Belohnung, für dich und für ein KI-Heer */
  const bad = [];
  for (const k of K) {
    start('zw');
    S.units.forEach(x => (x.eq = x.eq || {}));
    const w = S.units.find(x => !U[x.t].king);
    if (w) w.eq.w = { r: evRel('w'), q: 2 };
    const n0 = S.stash.length + S.units.length,
      u0 = S.units.length;
    try {
      const r = heroSiteWin(k, 'me');
      S.heroNew = r;
      S.phase = 'build';
      const h = heroModal();
      if (!r || !clean(h) || !/Ins Lager|Willkommen/.test(h)) bad.push(k + ' (Fenster)');
      /* Elementar-Orte tauschen einen Stein gegen ein Elementar – dort zählt das neue Regiment */
      if (SITE2[k].win && k !== 'schmiede' && k !== 'kloster' && S.stash.length + S.units.length <= n0 && S.units.length <= u0) bad.push(k + ' (nichts bekommen)');
      if (k === 'kloster' && (S.tmap || 0) < 2) bad.push(k + ' (Schatzkarte)');
      if (k === 'schmiede' && w && w.eq.w.q !== 3) bad.push(k + ' (Härten)');
      if (SITE2[k].ar && !S.stash.some(s => s.type === 'rel' && s.r === SITE2[k].ar[0])) bad.push(k + ' (Artefakt)');
      const ai = S.ai[0];
      ai.rels = ai.rels || [];
      heroSiteWin(k, ai);
    } catch (e) {
      bad.push(k + ': ' + e.message);
    }
    S.heroNew = null;
  }
  chk(!bad.length, `alle Belohnungen (${bad.join(', ') || 'ok'})`);
  chk(K.every(k => SITE2[k].ar ? RELI[SITE2[k].ar[0]] && RS[SITE2[k].ar[0]] : true), 'Artefakte der Orte angemeldet');
  /* einmalig: gewonnen = kommt nicht wieder */
  start('zw');
  heroSiteWin('kaserne', 'me');
  heroSiteWin('quelle', S.ai[0]);
  chk(!heroSpecKinds().includes('kaserne') && !heroSpecKinds().includes('quelle') && heroSpecKinds().includes('glas'), 'gewonnene Orte kommen nicht wieder');
  /* gefrorene Seen: Frost */
  S.map = mkMap(MAPS.findIndex(M => M.site === 'eisheer' && !M.big));
  S.wx = 'klar';
  hookEmit('round');
  chk(S.wx === 'frost', 'Die gefrorene Armee: immer Frost');
  /* der Ort wird auf seiner Karte in die Mitte gelegt, mit Stimmung */
  start('zw');
  S.rspec = { i: MAPS.findIndex(M => M.site === 'schmiede' && !M.big), k: 'schmiede' };
  route(S.rspec.i);
  chk(S.map.hsite && S.map.hsite.k === 'schmiede' && S.map.hsite.mood === 'schmiede', 'Ort in der Mitte, mit Stimmung');
  /* Regeln verraten nur die ersten fünf Orte */
  const rr = heroRules(L => L.join(' '));
  chk(/30 solcher Orte/.test(rr) && !/Glasmeer/.test(rr), 'Regeln: Zahl der Orte, keine Namen der neuen');
}

/* ── der feindliche General ── */
{
  start('or');
  S.round = 2;
  S.phase = 'build';
  hookEmit('round');
  const T = S.foeTalk;
  chk(T && T.gn && T.P.length >= 3 && T.core.length >= 1, `Rede gehalten: ${T && T.gn}`);
  /* die Rede prahlt nur mit Einheiten in der Mehrzahl (claude/sprache-praepositionen.md) – mit der wertvollsten davon */
  const pl = T.core.filter(u => uPl(u.t));
  chk(!pl.length || T.P.some(p => p.includes(uFall(pl[0].t, 'n', 1).replace(/^die /, ''))), 'nennt seine wertvollste Einheit (Mehrzahl)');
  const h = foeModal();
  chk(/Er baut auf/.test(h) && /foeOk/.test(h) && clean(h), 'Fenster mit Kerneinheiten');
  chk(S.opp.gn === T.gn, 'Name bleibt am Heer');
  /* Gegenstand des Gegners wird verraten */
  const fu = S.opp.units.find(x => !U[x.t].king);
  fu.eq = { w: { r: 'xSW', q: 4 } };
  hookEmit('round');
  chk(S.foeTalk.gear.some(g => g.r === 'xSW') && /Klinge der Wahl/.test(S.foeTalk.P.join(' ')), 'nennt seine Gegenstände');
  /* Reihenfolge: Ereignis zuerst, dann die Rede */
  S.evt = { id: 'fest' };
  chk(!foeShow(), 'Rede wartet, solange ein Ereignis offen ist');
  S.evt = null;
  S.evRes = null;
  chk(foeShow(), 'danach kommt die Rede');
  click('foeOk');
  chk(!S.foeTalk, 'Rede geschlossen');
  /* Rückblick nach einer Begegnung */
  hookEmit('battle', { out: 'loss', casU: [] });
  chk(S.foeH[S.opp.n].last === 'win', 'Begegnung gemerkt');
  hookEmit('round');
  /* seit den Stimmen (33-foe-stimmen.js) würfelt `won` je Abruf einen von mehreren Sätzen */
  {
    const W = new Set();
    for (let i = 0; i < 200; i++) W.add(foeVoice(S.opp.fac).won);
    chk(S.foeTalk.P.some(p => W.has(p)), 'erinnert an seinen Sieg');
  }
  /* Erzfeind behält den Namen */
  chk(S.nem && S.nem.n === S.opp.gn, `Erzfeind heißt wie der General: ${S.nem && S.nem.n}`);
  /* Spott vor der Schlacht */
  start('he');
  click('go', 'deploy');
  click('autoP');
  click('fight');
  chk(S.phase === 'battle' && S.foeTaunt && S.foeTaunt.t && foeVoice(S.opp.fac).taunt.includes(S.foeTaunt.t), 'Spott vor der Schlacht');
  chk(Object.keys(FOEV).filter(k => k !== '_').every(k => FAC[k]), 'Stimmen nur für vorhandene Völker');
  chk(/feindliche General/.test(foeRules(L => L.join(' '))), 'Regeltext');
}
