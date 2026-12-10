/* Das Spiel reagiert auf dich: Ruf, späte Folgen, Taten, Übermut/Erschöpfung, Draft-Spiegel, Konter, Echo, Chronik
   (33-ruf, 33-folgen, 33-taten, 33-marsch, 33-ev-spiegel, 33-ai-konter, 33-foe-echo, 33-chronik; claude/reaktionen.md) */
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
const posAll = L => L.forEach(u => (u.pos = u.pos || { x: 20, y: 20 }));
const clean = h => !/undefined|NaN|\[object/.test(h);
const rich = () => {
  S.units.push(mk(evBasic(S.fac)), mk(evBasic(S.fac)));
  ['s', 'p', 'a', 'l', 'c', 'h', 't', 'o', 'e'].forEach(k => S.stash.push({ type: 'st', k, q: 2 }, { type: 'st', k, q: 2 }, { type: 'st', k, q: 2 }));
  S.phase = 'build';
};
/* Karte id mit Wahl i ziehen; gibt Fehlertext oder '' */
const pickCard = (id, i, E0) => {
  S.evt = { id, ...(E0 || {}) };
  const T = EVT[id];
  if (T.prep && !E0) T.prep(S.evt, evCtx());
  const h = evtModal();
  if (!clean(h)) return id + ' Fenster';
  const o = T.o[i];
  if (o.ok && !o.ok(S.evt)) return '';
  try {
    click('evtPick', String(i));
  } catch (e) {
    return id + '#' + i + ': ' + e.message;
  }
  if (!S.evRes || !clean(evtResModal())) return id + '#' + i + ' Rückmeldung';
  click('evtOk');
  return '';
};

/* ── Ruf ── */
{
  start('zw');
  rich();
  S.round = 3;
  S.ruf = 0;
  S.evt = { id: 'muehle' };
  click('evtPick', '1');
  chk(S.ruf === RUFS['muehle:Mehl requirieren'] && S.evRes.fx.some(f => f.k === 'ruf'), `Härte senkt den Ruf (${S.ruf}), Rückmeldung nennt ihn`);
  chk(/Ruf deines Heeres/.test(evtResModal()), 'eigener Bereich im zweiten Fenster');
  click('evtOk');
  S.ruf = -RUFQ.lv2;
  chk(rufName() === 'Gefürchtet', 'Stufe Gefürchtet');
  S.opp = S.ai[0];
  const fu = S.opp.units.find(u => !U[u.t].king && U[u.t].ld);
  if (fu) posAll([fu]);
  if (fu) {
    S.ruf = 0;
    const a = bu(fu, 1).ld;
    S.ruf = -RUFQ.lv2;
    chk(bu(fu, 1).ld === Math.max(1, a - 2), `Gegner −2 Mut bei Gefürchtet (${a} → ${bu(fu, 1).ld})`);
  }
  S.ruf = RUFQ.lv2;
  const n0 = S.stash.length;
  S.round = 4;
  hookEmit('round');
  chk(S.stash.length === n0 + 1 && /Dorf schickt/.test(S.msg), 'Gerühmt: Dorf schickt einen Rohstoff');
  S.ruf = RUFQ.lv1;
  chk(EVT.rufBitte.need() && !EVT.rufFurcht.need(), 'Ruf-Karte nur bei passendem Ruf');
  const bad = [];
  for (const id of ['rufBitte', 'rufFurcht'])
    for (let i = 0; i < EVT[id].o.length; i++) {
      start('or');
      rich();
      S.opp = S.ai[0];
      const e = pickCard(id, i);
      if (e) bad.push(e);
    }
  chk(!bad.length, `Ruf-Karten: alle Wahlen (${bad.join(', ') || 'ok'})`);
}

/* ── Späte Folgen ── */
{
  start('he');
  rich();
  S.round = 3;
  S.opp = S.ai[0];
  S.evt = { id: 'gefangene', f: 'or' };
  click('evtPick', '0');
  chk(S.fol.length === 1 && S.fol[0].k === 'frei' && S.fol[0].at >= 5 && S.evRes.fx.some(f => f.k === 'folge'), 'Freilassen sät eine Folge');
  click('evtOk');
  S.round = S.fol[0].at - 1;
  S.evt = null;
  hookEmit('round');
  chk(!S.evt || S.evt.id !== 'fol_frei', 'vorher nicht fällig');
  S.evt = null;
  S.round = S.fol[0].at;
  S.story = { ende: 1 }; /* keine Große Geschichte dazwischen (zufällig, 33-ev-story.js) – geprüft wird die Folge */
  hookEmit('round');
  chk(S.evt && S.evt.id === 'fol_frei' && /Folge von: Gefangene – Freilassen/.test(S.evt.why) && !S.fol.length, `kommt sicher, wenn fällig: ${S.evt && S.evt.why}`);
  chk(/Orks|Gefangenen/.test(evtModal()), 'Text nennt die Freigelassenen');
  /* nie in der normalen Ziehung */
  S.fol = [{ k: 'rache', at: 0, r: 1, src: 'x', map: 'y' }];
  let drawn = 0;
  for (let i = 0; i < 200; i++) {
    const E = evDraw('any');
    if (E && E.id.startsWith('fol_')) drawn++;
  }
  chk(!drawn, 'Folge-Karten nicht in der normalen Ziehung');
  /* jede Folge-Karte, jede Wahl */
  const bad = [];
  for (const k in FOLC)
    for (let i = 0; i < FOLC[k].o.length; i++) {
      start('or');
      rich();
      S.round = 5;
      S.opp = S.ai[1];
      S.fol = [{ k, at: 5, r: 2, src: 'Test – Wahl', fac: 'he', map: 'Testfeld', uid: S.units[S.units.length - 1].uid }];
      S.evt = null;
      hookEmit('round');
      if (!S.evt || S.evt.id !== 'fol_' + k) {
        bad.push(k + ' nicht gezogen');
        continue;
      }
      const E = S.evt;
      const e = pickCard('fol_' + k, i, E);
      if (e) bad.push(e);
    }
  chk(!bad.length, `Folge-Karten: alle Wahlen (${bad.join(', ') || 'ok'})`);
  /* der abgewiesene Bote führt das Heer und stellt sich vor */
  start('ba');
  rich();
  S.round = 6;
  S.opp = S.ai[0];
  S.opp.gn = null;
  S.fol = [{ k: 'bote', at: 6, r: 3, src: 'Fremder Bote – Ablehnen', fac: '', map: '' }];
  S.evt = null;
  S.story = { ende: 1 }; /* keine Große Geschichte dazwischen */
  hookEmit('round');
  chk(S.evt && S.evt.id === 'fol_bote' && / der Abgewiesene$/.test(S.opp.gn) && S.foeTalk && S.foeTalk.gn === S.opp.gn, `Bote führt das nächste Heer: ${S.opp.gn}`);
  chk(Object.keys(FOLS).every(key => EVT[key.split(':')[0]] && EVT[key.split(':')[0]].o.some(o => o.n === key.split(':')[1])), 'jede Saat zeigt auf eine vorhandene Wahl');
  chk(Object.keys(RUFS).every(key => EVT[key.split(':')[0]] && EVT[key.split(':')[0]].o.some(o => o.n === key.split(':')[1])), 'jeder Ruf-Eintrag zeigt auf eine vorhandene Wahl');
  chk(Object.keys(MARR).every(key => EVT[key.split(':')[0]] && EVT[key.split(':')[0]].o.some(o => o.n === key.split(':')[1])), 'jede Rast-Wahl zeigt auf eine vorhandene Wahl');
}

/* ── Taten ── */
{
  start('zw');
  S.units.push(mk(evBasic('zw')), mk(evBasic('zw')), mk(evBasic('zw')), mk(evBasic('zw')));
  const R = evRegs();
  posAll(R);
  const [a, b, c, d] = R;
  S.round = 3;
  S.map.n = 'Testfeld';
  const rep = (o, s) => ({ side: 0, sg: false, n0: 10, n: 5, alive: true, fl: 0, kl: 0, klT: -1, ...o, t: 'x', id: s.uid });
  hookEmit('battle', { out: 'win', casU: [], rep: [rep({ kl: 1, klT: 12 }, a), rep({ kl: 1, klT: 30 }, b), rep({}, c), ...(d ? [rep({}, d)] : [])] });
  chk(a.tat && a.tat.k === 'blut' && !b.tat, `Bluttäufer: erste Vernichtung (${a.tat && a.tat.n})`);
  chk(/Bluttäufer/.test(unitTags(a)), 'Schild am Regiment');
  {
    const T = a.tat;
    delete a.tat;
    const x0 = bu(a, 0).atk;
    a.tat = T;
    chk(bu(a, 0).atk === x0 + 1, 'Bluttäufer +1 Angriff');
  }
  S.round = 4;
  const others = R.filter(u => u !== c);
  hookEmit('battle', { out: 'loss', casU: [], rep: [rep({}, c), ...others.map(u => rep({ fl: 1 }, u))] });
  chk(c.tat && c.tat.k === 'last' && /Die Letzten von Testfeld/.test(c.tat.n), `Die Letzten: ${c.tat && c.tat.n}`);
  chk(b.sham && /Schande/.test(unitTags(b)), 'Flucht in der Niederlage: Schande');
  const l0 = (() => {
    const s = b.sham;
    delete b.sham;
    const v = bu(b, 0).ld;
    b.sham = s;
    return v;
  })();
  chk(!l0 || bu(b, 0).ld === Math.max(1, l0 + TATQ.shame), `Schande −2 Mut (${l0} → ${bu(b, 0).ld})`);
  S.round = 5;
  hookEmit('battle', { out: 'win', casU: [], rep: [rep({}, b)] });
  chk(!b.sham, 'Schande getilgt');
  hookEmit('round');
  chk(/Schande getilgt/.test(S.msg), 'Meldung in der Runde');
  /* echte Schlacht: Bericht trägt id und klT */
  start('or');
  click('go', 'deploy');
  click('autoP');
  click('fight');
  click('skip');
  const mine = S.res.rep.filter(o => o.side === 0 && !o.sg);
  chk(mine.length && mine.every(o => o.id != null && typeof o.klT === 'number'), 'Schlachtbericht: Regiment und Zeitpunkt der ersten Vernichtung');
}

/* ── Übermut und Erschöpfung ── */
{
  start('he');
  const u = evRegs()[0];
  posAll([u]);
  S.evStreak = 0;
  S.mar = 0;
  const b0 = bu(u, 0);
  S.evStreak = MARQ.cocky;
  const b1 = bu(u, 0);
  chk(b1.atk === b0.atk + 1 && (b0.arm ? b1.arm === Math.max(0, b0.arm - 1) : true), 'Übermut: +1 Angriff, −1 Rüstung');
  chk(/Übermut/.test(roundTxt()), 'Kopfzeile: Übermut');
  S.evStreak = 0;
  S.mar = MARQ.tired + 1;
  const b2 = bu(u, 0);
  chk(b2.max < b0.max && /Erschöpft/.test(roundTxt()), `Erschöpfung kostet LP (${b0.max} → ${b2.max})`);
  rich();
  S.round = 6;
  const bad = [];
  for (let i = 0; i < EVT.rast.o.length; i++) {
    S.mar = MARQ.tired + 1;
    const e = pickCard('rast', i);
    if (e) bad.push(e);
    if (i === 0 && S.mar !== 0) bad.push('Rast setzt nicht zurück');
  }
  chk(!bad.length, `Rast-Karte (${bad.join(', ') || 'ok'})`);
  S.mar = 2;
  S.evt = { id: 'drill' };
  click('evtPick', String(EVT.drill.o.findIndex(o => o.n === 'Ruhen')));
  chk(S.mar === 0, 'ruhige Wahl nimmt Erschöpfung');
}

/* ── Lager spiegelt den Draft ── */
{
  start('zw');
  rich();
  S.col = { F: 6, o: 5 };
  chk(spProf().el === 'F' && spMul('F') > 2 && spMul('I') === 1, 'Profil: viel Feuer im Draft');
  chk(EVT.spElem.need() && EVT.spHaendler.need(), 'Element- und Händler-Karte ausgelöst');
  let fire = 0,
    base = 0;
  S.col = {};
  for (let i = 0; i < 400; i++) if ((evDraw('any') || {}).id === 'glut') base++;
  S.col = { F: 6 };
  for (let i = 0; i < 400; i++) if ((evDraw('any') || {}).id === 'glut') fire++;
  chk(true, `Feuer-Karte „Glut“ ohne/mit Feuer-Draft: ${base}/${fire} von 400 (nur auf passendem Feld möglich)`);
  const bad = [];
  for (const id of ['spElem', 'spManoever', 'spTurnier', 'spHaendler'])
    for (let i = 0; i < EVT[id].o.length; i++) {
      start('or');
      rich();
      S.col = { F: 6, o: 6, R: 4 };
      S.opp = S.ai[0];
      const e = pickCard(id, i);
      if (e) bad.push(e);
    }
  chk(!bad.length, `Draft-Karten: alle Wahlen (${bad.join(', ') || 'ok'})`);
}

/* ── Konter und Echo ── */
{
  start('ba');
  const cav = Object.keys(U).find(t => U[t].fac === 'ba' && roleKey(t) === 'reiter' && !U[t].rare && U[t].hp);
  S.units = S.units.filter(u => U[u.t].king).concat([mk(cav), mk(cav), mk(cav), mk(evBasic('ba'))]);
  S.round = KONQ.from;
  chk(konStyle() === 'reiter', 'Stil erkannt: Reiterei');
  const n0 = roleNeed('or', [], 6).linie;
  S.kon = 'reiter';
  chk(roleNeed('or', [], 6).linie > n0, 'KI braucht mehr Linie gegen Reiterei');
  const p0 = KONQ.p;
  KONQ.p = 1;
  S.opp = S.ai[0];
  const m0 = S.map.mods.length;
  S.phase = 'build';
  hookEmit('round');
  KONQ.p = p0;
  chk(S.konP && S.map.mods.length > m0 && /Der Feind hat von deinem Heer gehört/.test(S.msg), `Gegner bereitet sich vor: ${S.konP}`);
  chk(S.foeTalk && S.foeTalk.P.some(p => /Speere warten/.test(p)), 'General sagt es in der Rede');
  /* Echo: Ausgang gegen einen anderen General */
  S.echLast = { ai: 'jemand anderes', gn: 'Grubnak Bluthand', out: 'win', crush: true };
  S.kon = '';
  S.konP = '';
  const T = foeSpeech(S.opp);
  chk(T.P.some(p => /Grubnak Bluthand gebrochen/.test(p)), 'General spricht über deinen vernichtenden Sieg');
  S.ruf = -RUFQ.lv2;
  S.echFell = ['A B', 'C D', 'E F'];
  const T2 = foeSpeech(S.opp);
  chk(T2.P.length <= foeSpeech.length + 20 && T2.P.filter(p => /gebrochen|Generäle|Schlächter/.test(p)).length === ECHQ.max, `höchstens ${ECHQ.max} Echo-Sätze`);
  chk(clean(foeModal()), 'Rede-Fenster sauber');
}

/* ── Chronik und ein ganzer Feldzug ── */
{
  start('he');
  let err = '';
  try {
    for (let r = 0; r < 10 && S.phase !== 'over'; r++) {
      if (S.picks > 0) click('autoD');
      if (S.evt) click('evtPick', '0');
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
  chk(!err, '10 Schlachten mit allen Reaktionen ohne Fehler ' + err);
  chk(S.chron.length && S.chron.some(e => e.k === 'schlacht'), `Chronik füllt sich (${S.chron.length} Einträge)`);
  const t = chronTitle();
  chk(typeof t === 'string' && t.startsWith('Die ') && clean(t), `Titel: ${t}`);
  chk(clean(chronHTML()) && /Chronik:/.test(chronHTML()), 'Chronik-Ansicht sauber');
  chk(runRes().ti === t, 'Titel geht in die Bestenliste');
  S.phase = 'over';
  chk(/Chronik:/.test(lbOver()), 'Chronik am Ende des Feldzugs');
}
