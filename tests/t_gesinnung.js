/* Gesinnungen (Rollenspiel Prio 17; 33-gesinnung.js; claude/rollenspiel-16-22.md): vier Achsen, Stufen ab ±4/±8,
   Wahlen bewegen sie (GESW), Gefährten und Wanderer haben eine Haltung (GESH), Wirkungen in Schlacht und Feldzug. */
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
const setG = (a, v) => ((S.ges = S.ges || {})[a] = v);
/* Kampfbild eines eigenen Regiments */
const kb = u => (u.pos || (u.pos = { x: 20, y: 20 }), bu(u, 0));
const bu1 = u => (u.pos || (u.pos = { x: 20, y: 20 }), bu(u, 1));
const AX = Object.keys(GESA);

/* ── Daten ── */
{
  chk(AX.join() === 'eh,gi,gl,or', 'vier Achsen: Ehre, Gier, Glaube, Ordnung');
  chk(AX.every(a => ['p', 'm'].every(p => GESA[a][p].n.length === 2 && GESA[a][p].d.length === 2) && GESS[a] && GESE[a]), 'jede Achse mit zwei Stufen je Pol, Sätzen und Generalsrede');
  /* jede getaggte Wahl gibt es wirklich (Karte und Antwort) – sonst wirkt sie nie */
  const bad = Object.keys(GESW).filter(k => {
    const [id, n] = k.split(':');
    return !EVT[id] || !EVT[id].o.some(o => o.n === n);
  });
  chk(!bad.length, `alle ${Object.keys(GESW).length} Wahlen in GESW gibt es als Karte und Antwort${bad.length ? ' – fehlt: ' + bad.join(', ') : ''}`);
  chk(Object.values(GESW).every(G => Object.keys(G).every(a => GESA[a] && Number.isInteger(G[a]) && G[a] && Math.abs(G[a]) <= 2)), 'Wahlen bewegen nur bekannte Achsen um ±1 oder ±2');
  chk(AX.every(a => Object.values(GESW).some(G => G[a] > 0) && Object.values(GESW).some(G => G[a] < 0)), 'jede Achse lässt sich durch Wahlen in beide Richtungen bewegen');
  const badH = Object.keys(GESH).filter(c => !HERO[c] || Object.keys(GESH[c]).some(a => !GESA[a] || ![-2, -1, 1, 2].includes(GESH[c][a])));
  chk(!badH.length, `Haltungen nur für benannte Charaktere und bekannte Achsen${badH.length ? ' – ' + badH.join(', ') : ''}`);
  chk(/Gesinnungen/.test(rulesHTML()) && clean(rulesHTML()), 'Regeln nennen die Gesinnungen');
}

/* ── Stufen, Grenzen, Meldungen ── */
{
  start('zw');
  chk(AX.every(a => gesV(a) === 0) && gesListe() === '' && gesHead() === '', 'neuer Feldzug: alles ausgeglichen, keine Kopfzeile');
  chk([[-10, -2], [-8, -2], [-7, -1], [-4, -1], [-3, 0], [0, 0], [3, 0], [4, 1], [7, 1], [8, 2], [10, 2]].every(([v, L]) => gesLv('eh', v) === L), 'Stufen ab ±4 und ±8');
  let n = 0;
  hookOn('gesAdd', () => n++);
  const t = gesAdd('eh', 3, 'Probe');
  chk(gesV('eh') === 3 && /Ehrbar \+3 \(Probe\)/.test(t) && n === 1, 'gesAdd: Wert, Protokoll, Haken');
  chk(!S.gesMsg, 'unter der Stufe: keine Meldung');
  gesAdd('eh', 1);
  chk(gesLv('eh') === 1 && /Ehrbar/.test(S.gesMsg) && gesListe() === 'Ehrbar', 'ab 4: Stufe „Ehrbar“, Meldung');
  chk((S.chron || []).some(c => /als Ehrbar/.test(c.t)), 'Chronik nennt die neue Stufe');
  chk(/Gesinnung <b>Ehrbar<\/b>/.test(gesHead()), 'Kopfzeile zeigt die Stufe');
  gesAdd('eh', 20);
  chk(gesV('eh') === GESQ.max && gesName('eh') === 'Ritterlich', `Obergrenze ${GESQ.max}, starke Stufe „Ritterlich“`);
  gesAdd('eh', -30);
  chk(gesV('eh') === GESQ.min && gesName('eh') === 'Verschlagen', `Untergrenze ${GESQ.min}, „Verschlagen“`);
  gesAdd('eh', 10);
  chk(/wieder ausgeglichen/.test(S.gesMsg), 'zurück auf 0: Meldung „ausgeglichen“');
  chk(gesAdd('xx', 3) === '' && gesAdd('gi', 0) === '' && gesV('gi') === 0, 'unbekannte Achse oder 0: nichts');
  /* Rundenmeldung */
  S.gesMsg = ' Gesinnung: Probe.';
  S.msg0 = '';
  hookEmit('round');
  chk(/Gesinnung: Probe/.test(S.msg0) && !S.gesMsg, 'Meldung erscheint zu Beginn der Runde und nur einmal');
  HOOKS.gesAdd.pop();
  /* neuer Feldzug */
  setG('or', 9);
  start('zw');
  chk(gesV('or') === 0, 'neuer Feldzug setzt die Gesinnungen zurück');
  /* Mehrspieler: aus */
  S.mp = 1;
  chk(gesAdd('eh', 5) === '' && gesV('eh') === 0, 'Mehrspieler: keine Gesinnung');
  S.mp = 0;
}

/* ── Wahlen im Lager bewegen die Gesinnung ── */
{
  start('zw');
  S.units.push(mk(evBasic('zw')));
  S.phase = 'build';
  S.round = 3;
  S.evt = { id: 'drill' };
  const i = EVT.drill.o.findIndex(o => o.n === 'Drillen');
  click('evtPick', String(i));
  chk(gesV('or') === GESW['drill:Drillen'].or, `„Drill · Drillen“: Ordnung +${GESW['drill:Drillen'].or}`);
  chk(S.evRes && S.evRes.fx.some(f => f.k === 'ges'), 'die Wahl steht im zweiten Fenster unter „Gesinnung“');
  chk(clean(evtResModal()) && /Gesinnung/.test(evtResModal()), 'zweites Fenster sauber');
  click('evtOk');
  /* Karte mit zwei Achsen */
  S.evt = { id: 'koloss' };
  const T = EVT.koloss,
    j = T.o.findIndex(o => o.n === 'Gaben bringen');
  if (T.o[j].ok && !T.o[j].ok(S.evt)) ['s', 'p', 'a', 'l', 'c', 'h', 't'].forEach(k => S.stash.push({ type: 'st', k, q: 2 }));
  click('evtPick', String(j));
  chk(gesV('gi') === 1 && gesV('gl') === 1, '„Koloss · Gaben bringen“: Großzügigkeit +1 und Glaube +1');
}

/* ── Haltung der Gefährten und Wanderer ── */
{
  start('zw');
  heroGrant('wKV', 'me'); /* Gefährte: Ordnung +2, Ehre −1 */
  heroGrant('wPL', 'me'); /* Wanderer ohne Treue: Ehre +2 */
  S.gefT = {};
  EWLOG = [];
  gesAdd('or', 1);
  chk(S.gefT.wKV === 2, 'Ordnung bewegt sich: wKV (stark für Ordnung) Treue +2');
  chk(!('wPL' in S.gefT), 'Wanderer ohne Meinung zur Ordnung: nichts');
  gesAdd('eh', -1);
  chk(S.gefT.wKV === 3, 'List: wKV (listig) Treue +1');
  chk(EWLOG.some(f => f.k === 'gef' && /„/.test(f.t)), 'Gefährten sagen etwas dazu');
  const n0 = EWLOG.length;
  gesAdd('eh', 1);
  chk(EWLOG.slice(n0).some(f => f.t.startsWith(gefFirst('wPL') + ':')) && !('wPL' in S.gefT), 'Wanderer mit Haltung spricht, gewinnt aber keine Treue');
  /* gegen die Haltung: Treue fällt bis zum Weggang */
  S.gefT.wKV = 0;
  for (let k = 0; k < 3; k++) gesAdd('or', -1);
  chk(S.gefT.wKV === GEFMQ.min, `dreimal Freiheit: wKV Treue −2 je Schritt bis zur Untergrenze (${S.gefT.wKV})`);
  chk((S.gefGo || []).includes('wKV'), 'zu tief gefallen: wKV verlässt das Heer zu Beginn der nächsten Runde');
  /* eine Wahl bewegt die Treue nur einmal (Gnade/Härte und Gesinnung) */
  start('zw');
  heroGrant('wKV', 'me');
  S.gefT = {};
  S.units.push(mk(evBasic('zw')));
  S.phase = 'build';
  S.round = 3;
  S.evt = { id: 'fol_bote' };
  const i = EVT.fol_bote ? EVT.fol_bote.o.findIndex(o => o.n === 'Seine Offiziere bestechen') : -1;
  if (i >= 0) {
    ['s', 'p', 'a', 'l', 'c', 'h', 't'].forEach(k => S.stash.push({ type: 'st', k, q: 2 }, { type: 'st', k, q: 2 }));
    click('evtPick', String(i));
    chk(Math.abs(S.gefT.wKV || 0) <= 2, `Wahl mit zwei Achsen: Treue nur einmal bewegt (${S.gefT.wKV || 0})`);
  } else chk(false, 'Karte fol_bote fehlt');
}

/* ── Wirkungen in der Schlacht ── */
{
  start('zw');
  const fuss = S.units.find(u => !U[u.t].king && ['foot', 'heavy'].includes(U[u.t].cls)),
    fern = S.units.find(u => !U[u.t].king && (U[u.t].rng || 0) > 1.5) || (S.units.push(mk(Object.keys(U).find(t => U[t].fac === 'zw' && U[t].rng > 1.5 && !U[t].king && !U[t].rare && U[t].tier === 1))), S.units[S.units.length - 1]),
    reiter = (S.units.push(mk(Object.keys(U).find(t => ['cav', 'fly'].includes(U[t].cls) && U[t].hp && !U[t].king && !U[t].rare && !U[t].cre))), S.units[S.units.length - 1]),
    king = S.units.find(u => U[u.t].king);
  const b0 = { fuss: kb(fuss), fern: kb(fern), reiter: kb(reiter) };
  const d = (u, k, L) => kb(u)[k] - b0[L][k];
  S.ges = { eh: 4 };
  chk(d(fuss, 'ld', 'fuss') === 1, 'Ehrbar: +1 Mut');
  S.ges = { eh: 8 };
  chk(d(fuss, 'ld', 'fuss') === 2, 'Ritterlich: +2 Mut');
  S.ges = { eh: -8 };
  chk(d(fuss, 'ini', 'fuss') === 2, 'Verschlagen: +2 Initiative');
  S.ges = { gl: 8 };
  chk(Math.abs(kb(fuss).hp / b0.fuss.hp - 1.1) < 0.02, 'Fromm: +10 % LP');
  S.ges = { gl: -4 };
  chk(d(fern, 'atk', 'fern') === 1 && d(fuss, 'atk', 'fuss') === 0, 'Wissbegierig: nur Fernkämpfer +1 Angriff');
  S.ges = { or: 8 };
  chk(d(fuss, 'arm', 'fuss') === 1 && d(fuss, 'ld', 'fuss') === 1 && d(reiter, 'arm', 'reiter') === 0, 'Eisern: Fußvolk +1 Rüstung +1 Mut, Reiter nicht');
  S.ges = { or: -8 };
  chk(d(reiter, 'atk', 'reiter') === 2 && d(fuss, 'atk', 'fuss') === 0, 'Ungebunden: Reiter und Flieger +2 Angriff, Fußvolk nicht');
  S.ges = { eh: 8, gl: 8 };
  chk(king && kb(king).ld === (S.ges = {}, kb(king).ld), 'General bleibt unberührt');
  /* nur das eigene Heer */
  const foe = S.opp.units.find(u => !U[u.t].king);
  S.ges = {};
  const f0 = bu1(foe).ld;
  S.ges = { eh: 8 };
  chk(bu1(foe).ld === f0, 'Gegner bekommt nichts von deiner Gesinnung');
}

/* ── Wirkungen im Feldzug: Gier, Großzügigkeit ── */
{
  start('zw');
  setG('gi', -8);
  /* nur der Haken der Gesinnung (andere Haken nach der Schlacht geben auch Beute) */
  const HB = HOOKS.battle;
  HOOKS.battle = HB.filter(f => /gesR/.test(String(f)));
  const n0 = S.stash.length;
  S.round = 2;
  hookEmit('battle', { out: 'win', casU: [], rep: [], frames: [] });
  chk(S.stash.length === n0 + 2, 'Raffgierig: nach dem Sieg 2 Rohstoffe');
  hookEmit('battle', { out: 'win', casU: [], rep: [], frames: [] });
  chk(S.stash.length === n0 + 2, 'nur einmal je Runde');
  S.round = 3;
  hookEmit('battle', { out: 'loss', casU: [], rep: [], frames: [] });
  chk(S.stash.length === n0 + 2, 'nach einer Niederlage nichts');
  setG('gi', -4);
  S.round = 4;
  hookEmit('battle', { out: 'win', casU: [], rep: [], frames: [] });
  chk(S.stash.length === n0 + 3, 'Gierig: 1 Rohstoff');
  HOOKS.battle = HB;
  /* Großzügig: jede 3. Runde Treue +1, freigebig jede 2. */
  heroGrant('wSI', 'me');
  S.gefT = {};
  setG('gi', 4);
  const T = [];
  for (let r = 2; r <= 7; r++) {
    S.round = r;
    S.msg0 = '';
    hookEmit('round');
    T.push(S.gefT.wSI || 0);
  }
  chk(T.join() === '0,1,1,1,2,2', `Großzügig: Treue +1 in Runde 3 und 6 (${T.join()})`);
  S.gefT = {};
  setG('gi', 8);
  const T2 = [];
  for (let r = 2; r <= 7; r++) {
    S.round = r;
    hookEmit('round');
    T2.push(S.gefT.wSI || 0);
  }
  chk(T2.join() === '1,1,2,2,3,3', `Freigebig: jede 2. Runde (${T2.join()})`);
  chk(Math.max(...T2) <= GEFMQ.max, 'nie über die Obergrenze');
}

/* ── der feindliche General spricht starke Gesinnungen an ── */
{
  start('zw');
  setG('gl', -9);
  const R = foeSpeech(S.opp);
  chk(R.P.some(p => p === GESE.gl.m), 'Rede nennt die starke Gesinnung „Gelehrt“');
  setG('gl', -5);
  chk(!foeSpeech(S.opp).P.some(p => p === GESE.gl.m), 'bei schwacher Stufe nicht');
}

/* ── ganzer Feldzug mit Gesinnungen, Gefährten und Ereignissen ── */
{
  start('he');
  heroGrant('wKV', 'me');
  heroGrant('wPL', 'me');
  EVQ.p = 1;
  let nG = 0;
  hookOn('gesAdd', () => nG++);
  let err = '';
  try {
    for (let r = 0; r < 8 && S.phase !== 'over'; r++) {
      if (S.picks > 0) click('autoD');
      if (S.heroNew) click('heroOk');
      if (S.evt) {
        /* eine Antwort mit Gesinnung, sonst die erste mögliche */
        const E = S.evt,
          O = EVT[E.id].o,
          frei = O.map((o, i) => i).filter(i => !O[i].ok || O[i].ok(E)),
          i = frei.find(i => GESW[`${E.id}:${O[i].n}`]) ?? frei[0] ?? 0;
        click('evtPick', String(i));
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
  EVQ.p = EVQ0.p;
  chk(!err, '8 Schlachten mit Gesinnungen ohne Fehler ' + err);
  HOOKS.gesAdd.pop();
  chk(nG > 0, `Gesinnung hat sich bewegt (${nG}-mal; jetzt ${AX.map(a => a + ' ' + gesV(a)).join(', ')})`);
  chk(clean(S.msg || '') && clean(S.msg0 || '') && clean(gesHead()), 'Meldungen und Kopfzeile sauber');
}
