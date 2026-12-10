/* Beziehungen zwischen Charakteren (Rollenspiel Prio 16; 33-paare.js; claude/rollenspiel-16-22.md): keine festen Paare,
   Freundschaft und Rivalität wachsen im Feldzug; Boni im selben Heer, Wirkung über das feindliche Heer, Lager-Karten. */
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
const kb = (u, side) => (u.pos || (u.pos = { x: 20, y: 20 }), bu(u, side));
/* Charakter c führt ein neues Regiment deines Heeres (bzw. eines KI-Heeres) */
const fuehre = (c, ai) => {
  if (!ai) {
    const { ch } = heroGrant(c, 'me'),
      u = mk(evBasic(S.fac));
    S.units.push(u);
    attach(ch, u);
    return u;
  }
  const { ch } = heroGrant(c, ai),
    u = mk(evBasic(ai.fac));
  ai.chr = ai.chr.filter(x => x !== ch);
  u.ch = ch;
  ai.units.unshift(u); /* vorn: die KI stellt die ersten Regimenter auf */
  return u;
};
const setB = (a, b, v) => ((S.bez = S.bez || {})[bezK(a, b)] = v);
/* Schlachtbericht von Hand: Regimenter im Feld (eigene und feindliche), Fluchten */
const bericht = (out, mine, foes = [], flee = []) => {
  let bid = 900;
  const rep = [...mine.map(u => ({ side: 0, id: u.uid, bid: ++bid, alive: !flee.includes(u) || out !== 'win' ? true : true, t: u.t })), ...foes.map(u => ({ side: 1, id: u.uid, bid: ++bid, alive: true, t: u.t }))];
  const ev = flee.map(u => ({ k: 'flee', side: 0, id: rep.find(o => o.id === u.uid && o.side === 0).bid }));
  return { out, casU: [], rep, frames: [{ t: 0, ev, us: [] }] };
};
const schlacht = (r, rd) => {
  S.round = rd;
  const HB = HOOKS.battle;
  HOOKS.battle = HB.filter(f => /bezR/.test(String(f)));
  hookEmit('battle', r);
  HOOKS.battle = HB;
};
const zieh = id => {
  const T = EVT[id],
    E = { id };
  if (T.why) E.why = T.why(evCtx());
  if (T.prep) T.prep(E, evCtx());
  S.evt = E;
  S.phase = 'build';
  return E;
};

/* ── Grundlagen ── */
{
  start('zw');
  chk(bezK('wSI', 'wMT') === bezK('wMT', 'wSI'), 'Schlüssel unabhängig von der Reihenfolge');
  bezAdd('wSI', 'wMT', 3, 'Probe');
  chk(bezV('wMT', 'wSI') === 3 && bezArt('wSI', 'wMT') === '', 'Wert +3: noch keine Freunde');
  bezAdd('wSI', 'wMT', 2);
  chk(bezArt('wSI', 'wMT') === 'freund' && /Freunde/.test(S.bezMsg) && S.bezNeu && S.bezNeu.art === 'freund', `ab ${BEZQ.freund}: Freunde, Meldung, neue Beziehung gemerkt`);
  chk((S.chron || []).some(c => /sind jetzt Freunde/.test(c.t)), 'Chronik: neue Freundschaft');
  bezAdd('wSI', 'wMT', 50);
  chk(bezV('wSI', 'wMT') === BEZQ.max, `Obergrenze ${BEZQ.max}`);
  bezAdd('wSI', 'wMT', -50);
  chk(bezV('wSI', 'wMT') === BEZQ.min && bezArt('wSI', 'wMT') === 'rival', `Untergrenze ${BEZQ.min}, Rivalen`);
  S.bezMsg = '';
  bezAdd('wSI', 'wMT', 7);
  chk(bezArt('wSI', 'wMT') === '' && /keine Rivalen mehr/.test(S.bezMsg), 'zurück über −5: „keine Rivalen mehr“');
  chk(bezAdd('wSI', 'wSI', 3) === '' && !S.bez[bezK('wSI', 'wSI')], 'mit sich selbst: nichts');
  chk((bezAdd('wSI', 'xyz', 3), !S.bez[bezK('wSI', 'xyz')]), 'nur benannte Charaktere');
  /* Rundenmeldung */
  S.bezMsg = ' Probe.';
  S.msg0 = '';
  HOOKS.round.filter(f => /bezMsg/.test(String(f))).forEach(f => f());
  chk(/Probe/.test(S.msg0) && !S.bezMsg, 'Meldung zu Beginn der Runde');
  start('zw');
  chk(!Object.keys(S.bez).length && !S.bezNeu, 'neuer Feldzug: keine Beziehungen');
  S.mp = 1;
  bezAdd('wSI', 'wMT', 5);
  S.mp = 0;
  chk(!bezV('wSI', 'wMT'), 'Mehrspieler: aus');
  chk(/Freunde und Rivalen/.test(rulesHTML()), 'Regeln nennen Freunde und Rivalen');
}

/* ── Quellen: Schlacht, Rettung, Gesinnung, gegeneinander ── */
{
  start('zw');
  const a = fuehre('wSI'),
    b = fuehre('wMT'),
    c = fuehre('wQU');
  schlacht(bericht('win', [a, b]), 2);
  chk(bezV('wSI', 'wMT') === BEZQ.schlacht && !bezV('wSI', 'wQU'), 'gemeinsame Schlacht: +1 nur für die, die im Feld standen');
  schlacht(bericht('win', [a, b]), 2);
  chk(bezV('wSI', 'wMT') === BEZQ.schlacht, 'je Runde nur einmal');
  schlacht(bericht('win', [a, b, c], [], [a]), 3);
  chk(bezV('wSI', 'wMT') === BEZQ.schlacht * 2 + BEZQ.rettung && bezV('wSI', 'wQU') === BEZQ.schlacht + BEZQ.rettung, 'Rettung: wSI floh, die anderen hielten bis zum Sieg: +3');
  chk(bezV('wMT', 'wQU') === BEZQ.schlacht, 'zwei, die beide hielten: nur die gemeinsame Schlacht');
  const v0 = bezV('wMT', 'wQU');
  schlacht(bericht('loss', [b, c], [], [b]), 4);
  chk(bezV('wMT', 'wQU') === v0 + BEZQ.schlacht, 'Niederlage: keine Rettung');
  /* gegensätzliche Haltung: wMT (Ehre +1) und wRE (Ehre −1) */
  start('zw');
  fuehre('wMT');
  fuehre('wRE');
  fuehre('wGE'); /* Ehre +1 wie wMT */
  gesAdd('eh', 1);
  chk(bezV('wMT', 'wRE') === -BEZQ.haltung && bezV('wGE', 'wRE') === -BEZQ.haltung && !bezV('wMT', 'wGE'), 'Gesinnung bewegt sich: entgegengesetzte Haltung −1, gleiche nichts');
  gesAdd('gl', 1);
  chk(bezV('wMT', 'wRE') === -BEZQ.haltung, 'Achse ohne Haltung der beiden: nichts');
  /* gegeneinander im Feld */
  start('zw');
  const m = fuehre('wPL');
  S.opp = S.ai[0];
  const f = fuehre('wLR', S.opp);
  schlacht(bericht('win', [m], [f]), 2);
  chk(bezV('wPL', 'wLR') === -BEZQ.gegner, 'eigener gegen feindlichen Charakter im Feld: −1');
}

/* ── Boni in der Schlacht ── */
{
  start('zw');
  const a = fuehre('wSI'),
    b = fuehre('wMT'),
    c = fuehre('wQU'),
    a0 = kb(a, 0),
    c0 = kb(c, 0);
  setB('wSI', 'wMT', BEZQ.freund);
  let a1 = kb(a, 0);
  chk(a1.ld === a0.ld + 1 && a1.arm === a0.arm + 1 && a1.atk === a0.atk, 'Freunde im selben Heer: +1 Mut, +1 Rüstung');
  chk(kb(c, 0).ld === c0.ld, 'Unbeteiligte ohne Bonus');
  setB('wSI', 'wQU', BEZQ.freund + 2);
  a1 = kb(a, 0);
  chk(a1.ld === a0.ld + 1 && a1.arm === a0.arm + 1, 'zwei Freunde: Bonus nur einmal');
  setB('wSI', 'wMT', -BEZQ.rival);
  setB('wSI', 'wQU', 0);
  a1 = kb(a, 0);
  chk(a1.atk === a0.atk + 2 && a1.ld === Math.max(1, a0.ld - 1), 'Rivalen: +2 Angriff, −1 Mut');
  /* Schilder */
  const tag = unitTags(a);
  chk(/Rivale: /.test(tag) && tag.includes(bezVor('wMT')) && clean(tag), `Schild am Regiment: ${tag.replace(/<[^>]+>/g, '').trim()}`);
  chk(!/Freund|Rivale/.test(unitTags(c)), 'kein Schild ohne Beziehung');
  /* ein Partner in einem fernen KI-Heer zählt nicht */
  start('zw');
  const x = fuehre('wSI'),
    x0 = kb(x, 0),
    fern = S.ai.find(ai => ai !== S.opp);
  fuehre('wMT', fern);
  setB('wSI', 'wMT', BEZQ.freund);
  chk(bezWo('wMT') === 'fern' && kb(x, 0).atk === x0.atk && kb(x, 0).ld === x0.ld && !/Freund/.test(unitTags(x)), 'Freund in einem anderen KI-Heer: keine Wirkung, kein Schild');
}

/* ── feindliches Heer ── */
{
  start('zw');
  const a = fuehre('wSI'),
    a0 = kb(a, 0);
  const g = fuehre('wMT', S.opp),
    g0 = kb(g, 1);
  setB('wSI', 'wMT', BEZQ.freund);
  chk(bezWo('wMT') === 'feind', 'Partner steht im Heer des nächsten Gegners');
  chk(kb(a, 0).atk === Math.max(1, a0.atk - 1) && kb(g, 1).atk === Math.max(1, g0.atk - 1), 'Freund auf der anderen Seite: beide zögern (−1 Angriff)');
  chk(/Freund: .*beim Feind/.test(unitTags(a)), 'Schild „(beim Feind)“');
  setB('wSI', 'wMT', -BEZQ.rival);
  chk(kb(a, 0).atk === a0.atk + 1 && kb(a, 0).ld === a0.ld + 1 && kb(g, 1).atk === g0.atk + 1 && kb(g, 1).ld === (g0.ld ? g0.ld + 1 : 0), 'Rivale beim Feind: beide +1 Angriff, +1 Mut');
  /* ein Gefährte, der das feindliche Heer führt (Gefährten als Generäle) */
  start('zw');
  fuehre('wSI');
  const L = Object.keys(GEFN).find(k => GEFN[k] === 'wMT');
  if (L) {
    S.opp.gef = L;
    chk(bezOpp().includes('wMT'), 'Gefährte als feindlicher General zählt zum Heer des Gegners');
  } else chk(true, 'wMT führt kein Heer (GEFN) – übersprungen');
}

/* ── Lager-Karten ── */
{
  /* Streit: −2 … −4 */
  start('zw');
  const a = fuehre('wSI'),
    b = fuehre('wMT');
  reich();
  S.round = 3;
  setB('wSI', 'wMT', -1);
  chk(!EVT.bezStreit.need(), 'Streit erst ab −2');
  setB('wSI', 'wMT', -3);
  chk(EVT.bezStreit.need(), 'bei −3: Streit im Lager möglich');
  let E = zieh('bezStreit');
  chk([E.a, E.b].sort().join() === 'wMT,wSI' && clean(evtModal()), 'Karte nennt das Paar');
  click('evtPick', '0');
  chk(bezV('wSI', 'wMT') === -3 - BEZQ.streit && gesV('or') === 1, 'Schlichten: näher (+3), Ordnung +1');
  click('evtOk');
  setB('wSI', 'wMT', -3);
  zieh('bezStreit');
  click('evtPick', '1');
  chk(bezArt('wSI', 'wMT') === 'rival' && a.ev && a.ev.atk === 2 && b.ev && b.ev.atk === 2 && gesV('or') === 0, 'Austragen: Rivalen, beide +2 Angriff, Freiheit +1');
  click('evtOk');
  setB('wSI', 'wMT', -6);
  chk(!EVT.bezStreit.need(), 'schon Rivalen: kein Streit mehr');
  /* Kameraden: +2 … +4 */
  setB('wSI', 'wMT', 2);
  chk(EVT.bezKamerad.need(), 'bei +2: Kameraden');
  zieh('bezKamerad');
  const r0 = evRawN();
  click('evtPick', '0');
  chk(bezArt('wSI', 'wMT') === 'freund' && evRawN() === r0 - 1, 'Fass aufmachen: 1 Rohstoff, Freunde');
  click('evtOk');
  setB('wSI', 'wMT', 4);
  delete a.ev;
  zieh('bezKamerad');
  click('evtPick', '1');
  chk(bezV('wSI', 'wMT') === 2 && a.ev && a.ev.calm, 'Trennen: ferner (−2), Regiment flieht nicht');
  click('evtOk');
  /* Bund und Bruch: kommen nach einer neuen Beziehung */
  S.bezNeu = null;
  setB('wSI', 'wMT', 4);
  bezAdd('wSI', 'wMT', 1);
  chk(EVT.bezBund.need() && !EVT.bezBruch.need(), 'eben Freunde geworden: „Ein Bund fürs Leben“');
  S.gefT = {};
  zieh('bezBund');
  chk(!S.bezNeu, 'die Karte verbraucht die neue Beziehung');
  click('evtPick', '0');
  chk(S.gefT.wSI === 1 && S.gefT.wMT === 1, `Schwur bezeugen: Treue beider +1, nicht doppelt durch die Ehre (${S.gefT.wSI}, ${S.gefT.wMT})`);
  click('evtOk');
  bezAdd('wSI', 'wMT', -20);
  chk(EVT.bezBruch.need() && !EVT.bezBund.need(), 'eben Rivalen geworden: „Offene Rivalität“');
  zieh('bezBruch');
  S.gefT = {};
  click('evtPick', '1');
  chk(bezV('wSI', 'wMT') === BEZQ.min + 2 && S.gefT.wSI === -1 && S.gefT.wMT === -1, `Machtwort: näher (+2), Treue beider −1 (${S.gefT.wSI}, ${S.gefT.wMT})`);
  click('evtOk');
  /* Partner im feindlichen Heer */
  start('zw');
  const m = fuehre('wPL');
  fuehre('wLR', S.opp);
  reich();
  S.round = 3;
  setB('wPL', 'wLR', BEZQ.freund);
  chk(EVT.bezFeindFreund.need() && !EVT.bezFeindRival.need(), 'Freund beim Gegner: „Ein Freund auf der anderen Seite“');
  E = zieh('bezFeindFreund');
  chk(E.me === 'wPL' && E.fr === 'wLR' && clean(evtModal()), 'Karte nennt beide');
  click('evtPick', '1');
  chk(m.ev && m.ev.atk === 3 && bezArt('wPL', 'wLR') === '', 'Keine Gnade: +3 Angriff, die Freundschaft zerbricht');
  click('evtOk');
  setB('wPL', 'wLR', -BEZQ.rival);
  chk(EVT.bezFeindRival.need(), 'Rivale beim Gegner: „Eine alte Rechnung“');
  zieh('bezFeindRival');
  delete m.ev;
  click('evtPick', '0');
  chk(m.ev && m.ev.atk === 2 && m.ev.fear, 'Duell erlauben: +2 Angriff, Furcht');
  click('evtOk');
  /* Rivale in einem fernen Heer: keine Karte */
  S.opp = S.ai.find(x => x !== S.opp);
  chk(!EVT.bezFeindRival.need(), 'Rivale in einem anderen KI-Heer: keine Karte');
}

/* ── Wechselruf in der Schlacht ── */
{
  start('zw');
  const a = fuehre('wSI'),
    b = fuehre('wMT');
  setB('wSI', 'wMT', BEZQ.freund);
  const r = bericht('win', [a, b]);
  r.frames = Array.from({ length: 40 }, (_, i) => ({ t: i, ev: [], us: [] }));
  S.rufe = [];
  schlacht(r, 2);
  const P = S.rufe.filter(x => x.k === 'paar');
  chk(P.length === 2 && P[0].fi < P[1].fi && r.frames[P[1].fi].t - r.frames[P[0].fi].t >= RFQ.gap, `Wechselruf: zwei Rufe mit Abstand (${P.map(x => x.who + ': ' + x.t).join(' / ')})`);
  chk(P.every(x => clean(x.t) && clean(x.who)), 'Rufe sauber');
}

/* ── ganzer Feldzug: Freundschaften wachsen von selbst ── */
{
  start('he');
  const a = fuehre('wSI'),
    b = fuehre('wMT');
  EVQ.p = 0;
  /* Gefährten bleiben: kein Abschied aus Unmut (sonst hängt der Test am Zufall der Ereignisse) */
  const go0 = GEFMQ.go;
  GEFMQ.go = -99;
  let err = '';
  const out = [];
  try {
    for (let r = 0; r < 6 && S.phase !== 'over'; r++) {
      if (S.picks > 0) click('autoD');
      if (S.heroNew) click('heroOk');
      if (S.evt) click('evtPick', '0');
      if (S.evRes) click('evtOk');
      click('go', 'deploy');
      click('autoP');
      [a, b].forEach(u => S.units.includes(u) && !u.pos && (u.pos = { x: 10 + S.units.indexOf(u), y: 30 }));
      click('fight');
      out.push(S.res && S.res.out);
      click('skip');
      if (S.tab['']) S.tab[''].l = 0;
      click('next');
      if (S.phase === 'route') click('route0');
    }
  } catch (e) {
    err = e.stack;
  }
  EVQ.p = EVQ0.p;
  GEFMQ.go = go0;
  chk(!err, '6 Schlachten mit Beziehungen ohne Fehler ' + err);
  chk(bezV('wSI', 'wMT') >= out.length * BEZQ.schlacht, `Silvia und Malte kämpfen gemeinsam: Wert ${bezV('wSI', 'wMT')} nach ${out.length} Schlachten`);
  chk(clean(S.msg || '') && clean(S.msg0 || ''), 'Meldungen sauber');
}

/* ── echte Schlacht: der Bericht kennt die feindlichen Regimenter (id = uid), „gegeneinander im Feld“ greift ── */
{
  start('zw');
  const a = fuehre('wPL');
  /* die KI verteilt ihre Charaktere vor der Schlacht selbst auf die Regimenter */
  heroGrant('wLR', S.opp);
  aiBuild(S.opp, rEq(S.round));
  EVQ.p = 0;
  click('go', 'deploy');
  click('autoP');
  if (!a.pos) a.pos = { x: 12, y: 30 };
  click('fight');
  EVQ.p = EVQ0.p;
  const foe = (S.res.rep || []).filter(o => o.side === 1),
    OU = [...(S.opp.units || []), ...(S.opp.army || [])];
  chk(foe.length && foe.every(o => o.id == null || OU.some(u => u.uid === o.id)), 'Bericht: feindliche Regimenter tragen ihre uid');
  const imFeld = foe.some(o => OU.some(u => u.uid === o.id && u.ch && u.ch.c === 'wLR'));
  chk(imFeld, 'Leopold führt ein Regiment des Gegners');
  chk(bezV('wPL', 'wLR') === -BEZQ.gegner, `gegeneinander im Feld: ${bezV('wPL', 'wLR')}`);
}
