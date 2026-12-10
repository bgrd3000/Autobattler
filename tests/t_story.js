/* Große Story-Ereignisse (Rollenspiel Prio 19; 33-ev-story.js; claude/rollenspiel-16-22.md): höchstens eine Geschichte
   je Feldzug ab Schlacht STORYQ.ab, drei Kapitel als Zwangskarten, Wirkung in der Schlacht, Entscheidungsschlacht. */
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
/* Geschichte k in Runde r beginnen lassen (nur der Haken der Geschichte) */
const HR = () => HOOKS.round.filter(f => /STORYQ/.test(String(f)));
const runde = r => {
  S.round = r;
  S.phase = 'build';
  S.msg0 = '';
  HR().forEach(f => f());
};
const beginne = (k, r = STORYQ.ab) => {
  const K0 = Object.keys(STORY).filter(x => x !== k),
    ok = K0.map(x => STORY[x].ok);
  K0.forEach(x => (STORY[x].ok = () => false));
  const p = STORYQ.p;
  STORYQ.p = 1;
  S.evt = null;
  runde(r);
  STORYQ.p = p;
  K0.forEach((x, i) => (STORY[x].ok = ok[i]));
};
/* Wahl treffen (wie der Knopf) und das zweite Fenster schließen */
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
  HOOKS.battle = HB.filter(f => /stAn\(\)/.test(String(f)));
  S.msg = '';
  hookEmit('battle', { out, casU: [], rep: [], frames: [] });
  HOOKS.battle = HB;
};
const rels = () => S.stash.filter(s => s.type === 'rel');

/* ── Daten ── */
{
  const K = Object.keys(STORY);
  chk(K.join() === 'inv,jagd,suche,krieg', 'vier Geschichten: Einfall, Verfolgung, Suche, Krieg');
  chk(K.every(k => STORY[k].kap.length === 3 && STORY[k].kap.every(id => EVT[id])), 'je drei Kapitel, alle als Karte angemeldet');
  chk(K.every(k => STORY[k].kap.every(id => EVT[id].need && !EVT[id].need(evCtx()))), 'Kapitel kommen nie über die gewöhnliche Ziehung');
  start('zw');
  S.round = 9;
  S.evLast = { out: 'win', fac: '' };
  let n = 0;
  for (let i = 0; i < 300; i++) {
    const E = evDraw('win');
    if (E && /^st[A-Z]/.test(E.id)) n++;
  }
  chk(!n, '300 gewöhnliche Ziehungen: kein Kapitel');
  chk(/Große Geschichten/.test(rulesHTML()), 'Regeln nennen die großen Geschichten');
}

/* ── Beginn: frühestens ab Schlacht STORYQ.ab, höchstens einmal ── */
{
  start('zw');
  const p = STORYQ.p;
  STORYQ.p = 1;
  for (let r = 2; r < STORYQ.ab; r++) runde(r);
  chk(!S.story, `vor Schlacht ${STORYQ.ab} keine Geschichte`);
  runde(STORYQ.ab);
  STORYQ.p = p;
  chk(S.story && S.story.st === 0 && S.evt && S.evt.id === STORY[S.story.k].kap[0], `Schlacht ${STORYQ.ab}: Geschichte beginnt mit Kapitel 1 (${S.story && STORY[S.story.k].n})`);
  chk(/Kapitel 1\/3/.test(S.evt.why) && clean(evtModal()), 'Fenster: „Große Geschichte · … · Kapitel 1/3“');
  chk((S.chron || []).some(c => /große Geschichte beginnt/.test(c.t)), 'Chronik: eine Geschichte beginnt');
  chk(S.msg0.includes(STORY[S.story.k].lage()), 'Rundentext nennt die Lage');
  /* zufällig: mit p = 0 nie */
  start('zw');
  STORYQ.p = 0;
  for (let r = 2; r < 20; r++) runde(r);
  STORYQ.p = p;
  chk(!S.story, 'Wahrscheinlichkeit 0: keine Geschichte');
  /* eine beendete Geschichte kommt nicht wieder */
  start('zw');
  beginne('suche');
  wahl(1); /* Tafel verkaufen */
  chk(S.story.ende, '„Die Tafel verkaufen“ beendet die Suche');
  STORYQ.p = 1;
  for (let r = STORYQ.ab + 1; r < STORYQ.ab + 6; r++) runde(r);
  STORYQ.p = p;
  chk(S.story.k === 'suche' && !S.evt, 'nach dem Ende keine zweite Geschichte im selben Feldzug');
  /* Mehrspieler: keine Geschichte */
  start('zw');
  S.mp = 1;
  STORYQ.p = 1;
  runde(STORYQ.ab);
  STORYQ.p = p;
  S.mp = 0;
  chk(!S.story, 'Mehrspieler: keine Geschichte');
  /* eine fällige Folge geht vor */
  start('zw');
  S.evt = { id: 'fol_bote' };
  STORYQ.p = 1;
  runde(STORYQ.ab);
  STORYQ.p = p;
  chk(!S.story && S.evt.id === 'fol_bote', 'fällige Folge (fol_…) geht vor, die Geschichte wartet');
  /* neuer Feldzug */
  beginne('inv');
  start('zw');
  chk(S.story === null, 'neuer Feldzug: keine Geschichte');
}

/* ── jede Geschichte, jeder Weg bis zum Ende ── */
{
  const bad = [];
  /* Wege: Wahl je Kapitel; 'w'/'l' am Ende = Entscheidungsschlacht gewonnen/verloren */
  const WEGE = {
    inv: [[0, 0, 0, 'w'], [0, 1, 0, 'l'], [1]],
    jagd: [[0, 0, 0, 'w'], [1, 0, 'l'], [0, 1, 0, 'w']],
    suche: [[0, 0, 0], [0, 1, 1], [1]],
    krieg: [[0, 0, 0, 'w'], [1, 1, 0, 'l'], [2]]
  };
  for (const k in WEGE)
    for (const W of WEGE[k]) {
      start('he');
      S.units.push(mk(evBasic('he')), mk(evBasic('he')));
      reich();
      const name = `${STORY[k].n} [${W.join(' ')}]`;
      beginne(k);
      let r = STORYQ.ab,
        kap = 0;
      const n0 = S.units.length,
        r0 = rels().length;
      try {
        for (const w of W) {
          if (w === 'w' || w === 'l') {
            if (S.story.fin !== S.round) bad.push(name + ': keine Entscheidungsschlacht');
            schlacht(w === 'w' ? 'win' : 'loss');
            break;
          }
          if (!S.evt || !STORY[k].kap.includes(S.evt.id)) {
            bad.push(`${name}: Kapitel fehlt in Runde ${r}`);
            break;
          }
          const h = evtModal();
          if (!clean(h)) bad.push(`${name}: Fenster ${S.evt.id}`);
          kap++;
          if (!wahl(w)) {
            bad.push(`${name}: Wahl ${w} in ${S.evt.id} gesperrt`);
            break;
          }
          if (!clean(S.msg)) bad.push(`${name}: Meldung ${S.msg}`);
          if (S.story.fin === S.round) continue;
          if (S.story.ende) break;
          runde(++r);
        }
      } catch (e) {
        bad.push(`${name}: ${e.message}`);
      }
      if (!S.story.ende) bad.push(name + ': endet nicht');
      runde(r + 1);
      runde(r + 2);
      if (S.evt && /^st[A-Z]/.test(S.evt.id)) bad.push(name + ': Kapitel nach dem Ende');
      /* Lohn */
      const last = W[W.length - 1];
      if (k === 'inv' && last === 'w' && rels().length !== r0 + 1) bad.push(name + ': kein Gegenstand');
      if (k === 'jagd' && last === 'w' && !rels().some(s => s.q === STORYQ.lohnQ + 1)) bad.push(name + `: kein Gegenstand der Güte ${STORYQ.lohnQ + 1}`);
      if (k === 'suche' && W.length === 3 && rels().length !== r0 + 1) bad.push(name + ': Heiligtum ohne Gegenstand');
      if (k === 'krieg' && last === 'w' && !S.units.slice(n0).some(u => U[u.t].fac === S.story.d.x && !u.tmp)) bad.push(name + ': kein Regiment der Verbündeten');
      if (last === 'w' || last === 'l')
        if (!(S.chron || []).some(c => new RegExp(`Entscheidungsschlacht ist ${last === 'w' ? 'gewonnen' : 'verloren'}`).test(c.t))) bad.push(name + ': Chronik');
    }
  chk(!bad.length, `alle Wege durch die vier Geschichten (${bad.join(' · ') || 'ok'})`);
}

/* ── Einzelheiten ── */
{
  /* Die Verfolgung, „Sie stellen“: das mittlere Kapitel fällt weg */
  start('zw');
  beginne('jagd');
  wahl(1);
  runde(STORYQ.ab + 1);
  chk(S.evt && S.evt.id === 'stJagd3', '„Sie stellen“: als Nächstes kommt „Gestellt“');
  /* Kapitel 2 der Suche: Rätsel mit Arkan oder 2 Rohstoffen */
  start('zw');
  S.stash = S.stash.filter(s => s.type !== 'st');
  beginne('suche');
  wahl(0);
  runde(STORYQ.ab + 1);
  chk(S.evt.id === 'stSuche2' && /disabled/.test(evtModal()), 'ohne Arkan und Rohstoffe ist das Rätsel gesperrt');
  S.stash.push({ type: 'st', k: 'a', q: 1 });
  const nA = S.stash.length;
  wahl(0);
  chk(S.stash.length === nA - 1 && !S.stash.some(s => s.type === 'st' && s.k === 'a'), 'Rätsel kostet den Arkan-Stein');
  /* Der große Konflikt: nur mit zwei fremden Völkern; die Seiten sind verschieden */
  start('zw');
  beginne('krieg');
  const d = S.story.d;
  chk(d.a && d.b && d.a !== d.b && d.a !== S.fac && d.b !== S.fac, `Konflikt zwischen zwei fremden Völkern (${d.a}, ${d.b})`);
  chk(/führen Krieg/.test(evtModal()) && clean(evtModal()), 'Kapitel 1 nennt beide Völker');
  wahl(0);
  chk(d.x === d.a && d.y === d.b, '„Für die erste Seite“: x = erste, y = zweite');
  chk(clean(STORY.krieg.lage()) && STORY.krieg.lage().includes('+1 Angriff'), 'Lage nennt den Zuschlag');
}

/* ── Wirkung in der Schlacht ── */
{
  start('zw');
  beginne('inv');
  const f = S.story.d.f,
    me = S.units.find(u => !U[u.t].king);
  S.story.st = 1;
  const ld0 = (S.story.ende = 1, kb(me, 0).ld);
  S.story.ende = 0;
  chk(kb(me, 0).ld === ld0 + 1, 'Einfall: eigene Regimenter +1 Mut');
  /* Gegner aus dem Volk der Eindringlinge: +1 Angriff; anderer Gegner nicht */
  const ai = S.ai.find(a => a.fac === f) || S.ai[0];
  S.opp = ai;
  const fu = ai.units.find(u => !U[u.t].king);
  S.story.ende = 1;
  const a0 = kb(fu, 1).atk;
  S.story.ende = 0;
  chk(kb(fu, 1).atk === a0 + (ai.fac === f ? 1 : 0), `Eindringlinge (${f}) +1 Angriff, andere nicht (Gegner ${ai.fac})`);
  /* Regiment, das gar nicht in der Schlacht steht (anderes KI-Heer), bleibt unberührt */
  const other = S.ai.find(a => a !== ai);
  if (other) {
    const ou = other.units.find(u => !U[u.t].king);
    S.story.ende = 1;
    const o0 = kb(ou, 1).atk;
    S.story.ende = 0;
    chk(kb(ou, 1).atk === o0, 'fremdes KI-Heer (nicht der Gegner) unberührt');
  }
  /* Verfolgung: gehetzt */
  start('zw');
  beginne('jagd');
  const u = S.units.find(x => !U[x.t].king);
  S.story.ende = 1;
  const b0 = kb(u, 0);
  S.story.ende = 0;
  const b1 = kb(u, 0);
  chk(b1.ini === b0.ini + 1 && b1.ld === Math.max(1, b0.ld - 1), 'Verfolgung: +1 Initiative, −1 Mut');
  /* Suche: keine Wirkung */
  start('zw');
  beginne('suche');
  const v = S.units.find(x => !U[x.t].king),
    c0 = JSON.stringify(((S.story.ende = 1), kb(v, 0)).atk);
  S.story.ende = 0;
  chk(JSON.stringify(kb(v, 0).atk) === c0, 'Suche: keine Wirkung in der Schlacht');
}

/* ── ganzer Feldzug mit Geschichte ── */
{
  start('or');
  STORYQ.p = 1;
  EVQ.p = 1;
  let err = '',
    erlebt = '';
  try {
    for (let r = 0; r < 12 && S.phase !== 'over'; r++) {
      if (S.picks > 0) click('autoD');
      if (S.heroNew) click('heroOk');
      if (S.evt) {
        const E = S.evt,
          i = EVT[E.id].o.findIndex(o => !o.ok || o.ok(E));
        if (/^st[A-Z]/.test(E.id)) erlebt += E.id + ' ';
        click('evtPick', String(Math.max(0, i)));
      }
      if (S.evRes) click('evtOk');
      click('go', 'deploy');
      click('autoP');
      click('fight');
      click('skip');
      if (S.tab['']) S.tab[''].l = 0;
      click('next');
      if (S.phase === 'route') click('route0');
    }
  } catch (e) {
    err = e.stack;
  }
  STORYQ.p = 0.3;
  EVQ.p = EVQ0.p;
  chk(!err, '12 Schlachten mit großer Geschichte ohne Fehler ' + err);
  chk(S.story && erlebt.trim().split(' ').length >= 2, `Geschichte im Feldzug erlebt (${erlebt.trim()})`);
  chk(S.story && S.story.ende, 'und zu Ende gebracht');
  chk(clean(S.msg || '') && clean(S.msg0 || ''), 'Meldungen sauber');
}
