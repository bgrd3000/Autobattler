/* Landschaften, Ruhm und Narben, Erzfeind, Schatzkarte, Artefakt-Sätze, Ereignis-Ketten, Heldenaufträge */
const click = (a, v) => CLICK({ target: { closest: () => ({ dataset: { a, v } }) } });
const chk = (c, m) => {
  if (!c) {
    console.log('FAIL', m);
    process.exitCode = 1;
  } else console.log('ok', m);
};
Object.assign(EVQ, EVQ0 || {});
Object.assign(HEROQ, HEROQ0 || {});
const start = f => {
  click('restart');
  click('fac', f || 'zw');
  click('autoD');
};
/* ── Landschaften ── */
{
  chk(Object.values(BIOM).every(b => b.nb.every(n => BIOM[n] && BIOM[n].nb.includes(Object.keys(BIOM).find(k => BIOM[k] === b)))), 'Nachbarschaft beidseitig');
  chk(bioDist('winter', 'wueste') >= 2 && bioDist('winter', 'herbst') === 1 && bioDist('', '') === 0, 'Eis und Wüste sind keine Nachbarn');
  start('zw');
  let bad = 0,
    n = 0,
    same = 0;
  for (let r = 1; r <= 12; r++)
    for (const cur of MAPS.map((_, i) => i).filter(i => !MAPS[i].site)) {
      const R = mapRoute(cur, r, 12);
      n++;
      if (R.length !== 3 || new Set(R).size !== 3 || R.includes(cur)) bad++;
      if (!R.some(i => bioOk(cur, i))) bad++;
      same += R.filter(i => bioOk(cur, i)).length;
    }
  chk(!bad, `Kartenwahl immer drei verschiedene Felder mit mindestens einem passenden (${n} Fälle)`);
  chk(same === n * 3, `alle Felder passen zur Landschaft: ${Math.round((same / (n * 3)) * 100)} %`);
  /* ganzer Weg: Übergänge */
  let jumps = 0;
  for (let k = 0; k < 40; k++) {
    let cur = mapPool(1, 12)[k % 50];
    for (let r = 2; r <= 12; r++) {
      const R = mapRoute(cur, r, 12),
        nx = R[rnd(R.length)];
      if (!bioOk(cur, nx)) jumps++;
      cur = nx;
    }
  }
  chk(jumps === 0, `zufälliger Weg über 40 Feldzüge: ${jumps} Sprünge über mehr als eine Landschaft (nur, wo große Felder fehlen)`);
  chk(/class="sbio"/.test(routeTag(0)), 'Landschaft in der Kartenwahl');
}
/* ── Ruhm und Narben ── */
{
  start('zw');
  const u = evRegs()[0];
  u.pos = { x: 40, y: 80 };
  const b0 = bu(u, 0, {});
  for (let i = 0; i < GLQ.fame; i++) {
    S.round = 10 + i;
    hookEmit('battle', { out: 'win', casU: [[0, u.uid, 0]] });
  }
  chk(u.vw === GLQ.fame && glLv(u) === 2 && /^Die /.test(u.gn), 'Ruhm: nach Siegen Veteranen, dann Name: ' + u.gn);
  /* Übermut und Erschöpfung (33-marsch.js) aus der Rechnung nehmen */
  S.evStreak = 0;
  S.mar = 0;
  const b1 = bu(u, 0, {});
  chk(b1.atk === b0.atk + 1 && (b0.ld ? b1.ld === b0.ld + 1 : true), 'Ruhm in der Schlacht: +1 Angriff, +1 Mut');
  chk(/Siege/.test(unitTags(u)), 'Schild am Regiment: ' + unitTags(u).replace(/<[^>]+>/g, ''));
  const s0 = GLQ.scar;
  GLQ.scar = 1;
  S.round = 30;
  hookEmit('battle', { out: 'loss', casU: [[0, u.uid, 999]] });
  S.round = 31;
  hookEmit('battle', { out: 'loss', casU: [[0, u.uid, 999]] });
  GLQ.scar = s0;
  /* Übermut und Erschöpfung (33-marsch.js) aus der Rechnung nehmen */
  S.evStreak = 0;
  S.mar = 0;
  const b2 = bu(u, 0, {});
  chk(u.sc === 2 && b2.hp < b1.hp, 'Narben: −LP je Narbe');
}
/* ── Erzfeind ── */
{
  start('or');
  const foe = S.opp;
  S.round = 2;
  hookEmit('battle', { out: 'loss', casU: [] });
  chk(S.nem && S.nem.ai === foe.n && S.nem.lv === 1 && S.nem.n.split(' ').length >= 2, 'Niederlage: Erzfeind mit Namen ' + (S.nem && S.nem.n));
  S.round = 3;
  hookEmit('battle', { out: 'loss', casU: [] });
  chk(S.nem.lv === 2, 'zweite Niederlage gegen ihn: Stufe 2');
  const fu = foe.units.find(x => !U[x.t].king);
  const S0 = S.nem;
  S.nem = null;
  const b0 = bu(fu, 1, {});
  S.nem = S0;
  const b1 = bu(fu, 1, {});
  chk(b1.hp > b0.hp && b1.atk === b0.atk + 1, 'Heer des Erzfeinds stärker');
  hookEmit('round');
  chk(!nemIsOpp() || /Erzfeind/.test(S.msg), 'Hinweis, wenn er der nächste Gegner ist');
  S.opp = foe;
  S.round = 4;
  const r0 = S.stash.filter(s => s.type === 'rel').length;
  hookEmit('battle', { out: 'win', casU: [] });
  chk(!S.nem && S.stash.filter(s => s.type === 'rel').length === r0 + 1 && (S.nemDone || []).length === 1, 'Erzfeind besiegt: Trophäe, neuer Erzfeind möglich');
}
/* ── Schatzkarte ── */
{
  start('zw');
  chk(/Teil/.test(tmapGain(1)) && S.tmap === 1, 'Teil der Schatzkarte');
  tmapGain(2);
  /* fern vom Aschenland (Winter): die Karte weist den Weg, kein Sprung */
  const mapOf = b => MAPS.findIndex(M => M.bio === b && !M.big && !M.site);
  S.map = mkMap(mapOf('winter'));
  S.res = { out: 'win' };
  next();
  chk(S.phase === 'route' && S.hort == null && S.hortWay != null && S.ropts.includes(S.hortWay) && bioOk(S.map.i, S.hortWay) && bioDist(bioOf(S.hortWay), 'asche') < bioDist('winter', 'asche') && /Weg zum Drachenhort/.test(routeModal()), 'Schatzkarte im Winter: Weg Richtung Asche, kein Sprung');
  /* aus der Wüste: der Hort liegt in der Kartenwahl */
  S.map = mkMap(mapOf('wueste'));
  S.phase = 'build';
  next();
  chk(S.phase === 'route' && S.hort === hortIdx() && S.ropts.includes(hortIdx()) && /Schatzkarte/.test(routeModal()), 'vollständige Karte: Drachenhort in der Kartenwahl');
  route(hortIdx());
  chk(S.hortOn, 'auf dem Drachenhort');
  const n0 = S.stash.length;
  S.heroNew = null;
  /* nur der Hort-Haken: andere Sieg-Haken (z. B. zufälliger Held) belegen sonst je nach Zufallsfolge das Fenster */
  HOOKS.battle.filter(f => /hortOn/.test(String(f))).forEach(f => f({ out: 'win', casU: [] }));
  chk(S.stash.length >= n0 + 5 && S.tmap === 0 && S.heroNew && S.heroNew.hort && /Hort/.test(heroModal()) && !/undefined|NaN/.test(heroModal()), 'Hort gewonnen: Schätze, Karte verbraucht, Fenster');
  S.heroNew = null;
}
/* ── Artefakt-Sätze ── */
{
  start('zw');
  const u = evRegs()[0];
  u.pos = { x: 40, y: 80 };
  const b0 = bu(u, 0, {});
  const regs = evRegs();
  regs[0].eq = { w: { r: 'xSW', q: 4 } };
  const ch = heroGrant('wKA', 'me').ch;
  ch.eq = { a: { r: 'xCR', q: 4 } };
  const ch2 = heroGrant('wMI', 'me').ch;
  ch2.eq = { a: { r: 'xHO', q: 4 } };
  chk(setsOn().includes('gruft'), 'Satz „Erbe der Gruftkönige“ vollständig');
  const b1 = bu(u, 0, {});
  chk(b1.atk >= b0.atk + 1, 'Satz-Bonus in der Schlacht');
  hookEmit('round');
  chk(/Satz vollständig/.test(S.msg), 'Meldung beim ersten Mal');
  chk(Object.keys(ASETS).length === 2 + FK.length && Object.values(ASETS).every(s => s.r.every(r => RELI[r])), 'alle Sätze mit bekannten Stücken');
}
/* ── Ereignis-Ketten ── */
{
  start('zw');
  S.stash.push({ type: 'st', k: 'u', q: 1 });
  S.evt = { id: 'bote1' };
  S.phase = 'build';
  click('evtPick', '0');
  chk(evF('bote') && evF('bote').v === 'hilf', 'Kette: Merker gesetzt');
  chk(!EVT.bote2.need(evCtx()), 'Folgekarte nicht in derselben Runde');
  S.round += 1;
  chk(EVT.bote2.need(evCtx()) && !EVT.bote3.need(evCtx()), 'Folgekarte eine Runde später, passend zur Wahl');
  let hit = 0;
  S.evSeen = [];
  /* gemessen 31–41 % bei 22–27 wählbaren Karten (je nach Zufallsstand); 15 von 50 lag zu nah daran und schlug gelegentlich fehl */
  for (let i = 0; i < 400; i++) if ((evDraw('any') || {}).id === 'bote2') hit++;
  chk(hit > 80, `Folgekarte wird bevorzugt (${hit}/400)`);
  /* alle Ketten-Karten laufen */
  const bad = [];
  for (const id of ['bote1', 'bote2', 'bote3', 'karte1', 'karte2', 'krank1', 'krank2', 'pred1', 'pred2', 'pred3', 'hexe1', 'hexe2'])
    for (let i = 0; i < EVT[id].o.length; i++) {
      start('zw');
      ['u', 'u', 's', 'h', 'e', 'l', 'c'].forEach(k => S.stash.push({ type: 'st', k, q: 2 }));
      const X = evCtx(),
        E = { id };
      if (EVT[id].prep) EVT[id].prep(E, X);
      S.evt = E;
      S.phase = 'build';
      if (/undefined|NaN/.test(evtModal())) bad.push(id + ' Text');
      const o = EVT[id].o[i];
      if (o.ok && !o.ok(E)) continue;
      try {
        click('evtPick', '' + i);
      } catch (e) {
        bad.push(id + '/' + i + ' ' + e.message);
      }
      if (S.evt || /undefined|NaN/.test(S.msg)) bad.push(id + '/' + i + ' ' + S.msg);
    }
  chk(!bad.length, 'alle Ketten-Karten laufen: ' + bad.join('; '));
}
/* ── Heldenaufträge ── */
{
  start('zw');
  const ch = heroGrant('wKA', 'me').ch,
    u = evRegs()[0];
  u.ch = ch;
  S.chr = S.chr.filter(x => x !== ch);
  u.pos = { x: 40, y: 80 };
  u.eq = {};
  ch.eq = { a: { r: 'xKA', q: 4 } };
  chk(EVT.auftrag.need(evCtx()), 'Held im Heer: Auftrag möglich');
  const E = { id: 'auftrag' };
  EVT.auftrag.prep(E, evCtx());
  E.q = { k: 'own', c: 'wKA', until: S.round + QQ.len };
  S.evt = E;
  S.phase = 'build';
  chk(!/undefined|NaN/.test(evtModal()), 'Auftrag-Fenster');
  click('evtPick', '0');
  chk(qActive().length === 1, 'Auftrag angenommen');
  S.round += 1;
  /* gezählt werden die seltenen Element-Steine: am Ereignis „battle“ hängen auch andere Module, die das Lager ändern
     können – die Länge des Lagers schwankte darum zufällig (schlug etwa jedes vierte Mal fehl) */
  const rareN = () => S.stash.filter(x => x.type === 'st' && ESR.includes(x.k)).reduce((a, x) => a + (x.n || 1), 0),
    n0 = rareN();
  hookEmit('battle', { out: 'win', casU: [] });
  chk(qActive().length === 0 && ch.eq.a.q === 5 && rareN() >= n0 + 1, 'Auftrag erfüllt: Artefakt +1 Güte, seltener Stein');
  /* verfehlt */
  S.quests.push({ k: 'fac', f: 'xx', c: 'wKA', until: S.round + 1 });
  S.round += 1;
  hookEmit('battle', { out: 'loss', casU: [] });
  chk(S.quests[S.quests.length - 1].done === 'fail', 'Auftrag verfehlt nach Ablauf');
  hookEmit('round');
  chk(evRegs().every(x => x.ev && x.ev.atk === -2), 'verfehlt: alle −2 Angriff in der nächsten Schlacht');
  chk(Object.keys(QT).every(k => { const Q = qMake('wKA'); return !!qText(Q); }), 'alle Auftragsarten mit Text');
}
{
  const h = rulesHTML();
  chk(['Landschaften auf dem Feldzug', 'Ruhm, Narben und Erzfeind', 'Schatzkarte und Artefakt-Sätze', 'Heldenaufträge'].every(t => h.includes(t)) && !/undefined|NaN/.test(h), 'Regeltexte');
}
click('restart');
chk(!S.nem && !S.tmap && !(S.quests || []).length && !Object.keys(S.evF || {}).length, 'neuer Feldzug setzt zurück');
