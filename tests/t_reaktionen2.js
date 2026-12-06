/* Das Spiel reagiert, zweite Runde: Blutfehde, Gefährten-Meinung, Ruf bei den Völkern, Vermächtnis, Rufe in der Schlacht
   (33-fehde, 33-gef-meinung, 33-voelker-ruf, 33-vermaechtnis, 33-rufe; claude/reaktionen-2.md) */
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
const rep = (o, u) => ({ side: 0, sg: false, id: u.uid, alive: true, fl: 0, kl: 0, klT: -1, n0: 10, n: 10, ...o });
const foeRep = alive => ({ side: 1, sg: false, id: null, alive, fl: 0, kl: 0, klT: -1, n0: 10, n: alive ? 10 : 0 });
const fakeBattle = (r, rd) => {
  S.round = rd;
  hookEmit('battle', { casU: [], ...r });
};
/* Speicher im Browser (Vermächtnis) */
const LS = {};
globalThis.clearTimeout = globalThis.clearTimeout || (() => 0);
globalThis.localStorage = { getItem: k => (k in LS ? LS[k] : null), setItem: (k, v) => (LS[k] = String(v)), removeItem: k => delete LS[k] };

/* ── Blutfehde ── */
{
  start('zw');
  const ai = S.ai[0];
  S.opp = ai;
  ai.gn = 'Grubnak Bluthand';
  const u = S.units.find(x => !U[x.t].king);
  u.tat = { k: 'blut', n: 'Die Bluttäufer', r: 1 };
  posAll([u]);
  const a0 = bu(u, 0).atk;
  fakeBattle({ out: 'loss', rep: [rep({ alive: false }, u)] }, 3);
  const F = S.feh['Grubnak Bluthand'];
  chk(F && F.fall[0].n === 'Bluttäufer' && F.fall[0].named, 'Fehde: gefallenes Regiment mit Namen (ohne Artikel)');
  chk(bu(u, 0).atk === a0 + FEHQ.atk + FEHQ.atkN, `gegen ihn: +${FEHQ.atk + FEHQ.atkN} Angriff (${a0} → ${bu(u, 0).atk})`);
  hookEmit('round');
  chk(/Blutfehde:<\/b> Grubnak Bluthand ließ eure Regimenter niedermachen: Bluttäufer/.test(S.msg) && /führt das nächste Heer/.test(S.msg), 'Meldung: Schwur und nächster Gegner');
  chk(foeSpeech(ai).P.some(p => /eure Bluttäufer/.test(p)), 'der General spricht davon');
  S.opp = S.ai[1];
  chk(bu(u, 0).atk === a0, 'gegen andere Heere kein Bonus');
  S.opp = ai;
  const n0 = S.stash.length;
  fakeBattle({ out: 'win', rep: [rep({}, u)] }, 4);
  chk(!S.feh['Grubnak Bluthand'] && S.stash.length >= n0 + FEHQ.loot, `Sieg: Fehde gesühnt, Beute (${Object.keys(S.feh)}, ${S.stash.length - n0})`);
  hookEmit('round');
  chk(/gesühnt/.test(S.msg) && S.chron.some(e => e.k === 'fehde'), 'Meldung und Chronik');
  fakeBattle({ out: 'loss', rep: [rep({ alive: false }, u)] }, 5);
  /* (als Erzfeind behielte er seinen Namen) */
  S.nem = null;
  ai.gn = 'jemand anderes';
  hookEmit('round');
  chk(!S.feh['Grubnak Bluthand'], `neuer General: Fehde erlischt (${Object.keys(S.feh)}, ${S.ai.map(a => a.gn)})`);
}

/* ── Gefährten haben eine Meinung ── */
{
  start('zw');
  S.stash.push({ type: 'st', k: 'u', q: 1 }, { type: 'st', k: 's', q: 1 });
  const si = heroGrant('wSI', 'me').ch,
    kv = heroGrant('wKV', 'me').ch;
  S.round = 3;
  S.phase = 'build';
  S.evt = { id: 'muehle' };
  click('evtPick', '1'); /* Mehl requirieren: Härte */
  /* nicht doppelt (Florens, 6.12.): Härte −2 zählt; dass die Wahl auch gegen Silvias Haltung (Gesinnung) geht, kostet keine weitere Treue */
  chk(gefT('wSI') === -2 && gefT('wKV') === 2, `Silvia −2, Kevin +2 – eine Wahl zählt je Gefährte nur einmal (${gefT('wSI')}, ${gefT('wKV')})`);
  chk(!GEFEIN.on, 'Fenster „einmal je Wahl“ ist nach der Wahl wieder zu');
  chk(S.evRes.fx.some(f => f.k === 'gef' && /Silvia: „/.test(f.t)) && /Deine Gefährten/.test(evtResModal()), 'Sätze im zweiten Fenster');
  click('evtOk');
  gefJudge(-1);
  chk(gefT('wSI') === -4 && S.gefGo.includes('wSI'), 'Silvia will gehen');
  chk(gefT('wKV') >= GEFMQ.true, 'Kevin ergeben');
  const host = S.units.find(x => !U[x.t].king);
  S.chr = S.chr.filter(x => x !== kv);
  host.ch = kv;
  posAll([host]);
  const a1 = bu(host, 0).atk;
  host.ch = null;
  const a0 = bu(host, 0).atk;
  host.ch = kv;
  chk(a1 >= a0 + 1, `ergebener Gefährte: Regiment +1 Angriff (${a0} → ${a1})`);
  chk(/Kevin: ergeben/.test(UNITTAGS.map(f => f(host)).join('')), 'Schild am Regiment');
  hookEmit('round');
  const to = S.ai.find(a => a.gef === 'Silvia');
  chk(!allCh().some(c => c.c === 'wSI') && to && to.gn === 'Silvia die Abtrünnige' && to.chr.some(c => c.c === 'wSI'), 'Silvia läuft über und führt ein feindliches Heer');
  chk(/Silvia Nachtpinsel verlässt euch/.test(S.msg) && /Sie führt jetzt/.test(S.msg), 'Abschied in der Meldung');
  chk(heroLeads('wSI') && !heroFree('zw').includes('wSI'), 'sie ist nicht mehr frei');
  chk(clean(S.msg), 'Meldung sauber');
}

/* ── Ruf bei den Völkern ── */
{
  start('zw');
  const ai = S.ai.find(a => a.fac !== S.fac);
  S.opp = ai;
  fakeBattle({ out: 'win', rep: [foeRep(false)] }, 2);
  chk(vrV(ai.fac) === VRQ.crush, 'vernichtender Sieg −2');
  fakeBattle({ out: 'win', rep: [foeRep(true)] }, 3);
  chk(vrV(ai.fac) === VRQ.crush + VRQ.win && vrLv(ai.fac) === -1, 'Sieg −1 → Blutfeind');
  hookEmit('round');
  chk(/Blutfeind/.test(S.msg), 'Meldung zum Stufenwechsel');
  const fu = ai.units.find(x => !U[x.t].king);
  posAll([fu]);
  const v = S.vr[ai.fac];
  S.vr[ai.fac] = 0;
  const a0 = bu(fu, 1).atk,
    l0 = bu(fu, 1).ld;
  S.vr[ai.fac] = v;
  chk(bu(fu, 1).atk === a0 + 1 && (!l0 || bu(fu, 1).ld === l0 + 1), 'Blutfeind: +1 Angriff, +1 Mut');
  chk(foeSpeech(ai).P.some(p => /rächen/.test(p)), 'der General spricht davon');
  S.phase = 'build';
  S.evt = { id: 'vrBesiegt' };
  EVT.vrBesiegt.prep(S.evt);
  chk(clean(evtModal()), 'Karte „Die Besiegten“ sauber');
  click('evtPick', '0');
  chk(vrV(ai.fac) === v + 2 && S.evRes.fx.some(f => f.k === 'volk'), 'Ziehen lassen: +2, Rückmeldung');
  click('evtOk');
  S.vr[ai.fac] = VRQ.bund;
  chk(EVT.vrGesandt.need(evCtx()), 'Gesandte kommen bei Freundlichen');
  S.evt = { id: 'vrGesandt' };
  EVT.vrGesandt.prep(S.evt);
  chk(S.evt.why && clean(evtModal()), 'Gesandte: Fenster mit Grund');
  const bf = S.evt.f;
  click('evtPick', '2');
  chk(S.vrBund === bf, 'Bündnis geschlossen');
  click('evtOk');
  const n0 = S.units.length;
  S.round = 6;
  hookEmit('round');
  chk(S.units.length === n0 + 1 && S.units[S.units.length - 1].tmp && /Verbündeten/.test(S.msg), 'Bündnis: Hilfsregiment jede Runde');
  vrAdd(S.vrBund, -3, 'Test');
  chk(!S.vrBund, 'Ruf fällt: Bündnis zerbricht');
}

/* ── Vermächtnis ── */
{
  delete LS[ERBQ.key];
  start('zw');
  S.round = 6;
  heroGrant('wMC', 'me');
  S.opp = S.ai[0];
  S.opp.gn = 'Skarr Witwenmacher';
  S.res = { out: 'loss' };
  S.stash.push({ type: 'rel', r: 'xMT', q: 4 });
  erbSave();
  const E = JSON.parse(LS[ERBQ.key] || 'null');
  chk(E && E.n === 6 && E.gn === 'Skarr Witwenmacher' && E.her.includes('wMC') && E.rel && !E.used, 'am Ende festgehalten: Schlachten, General, Held, Artefakt');
  start('or');
  chk(S.evt && S.evt.id === 'erbe' && S.round === 1, 'neuer Feldzug: Karte „Das Vermächtnis“ in der ersten Runde');
  S.phase = 'build';
  chk(clean(evtModal()) && /Skarr Witwenmacher/.test(evtModal()), 'Fenster sauber, nennt den General');
  chk(EVT.erbe.o[1].ok() && /Marcus/.test(EVT.erbe.o[1].d()), 'alter Held ist zu finden');
  click('evtPick', '2');
  chk(S.nem && S.nem.n === 'Skarr Witwenmacher' && S.ai.some(a => a.gn === 'Skarr Witwenmacher'), 'Rache geschworen: Erzfeind von Anfang an');
  click('evtOk');
  const ai = S.ai.find(a => a.gn === 'Skarr Witwenmacher');
  chk(foeSpeech(ai).P.some(p => /Wir kennen uns/.test(p)), 'er erkennt dich wieder');
  chk(JSON.parse(LS[ERBQ.key]).used === 1, 'Vermächtnis verbraucht');
  start('or');
  chk(!(S.evt && S.evt.id === 'erbe'), 'nur einmal');
  let w = 1;
  for (const f of EVWF) w = f('erbe', EVT.erbe, evCtx(), w) ?? w;
  chk(w === 0, 'nie in der normalen Ziehung');
  /* ohne Speicher: kein Fehler */
  const ls = globalThis.localStorage;
  delete globalThis.localStorage;
  let err = '';
  try {
    start('zw');
    S.round = 6;
    erbSave();
  } catch (e) {
    err = e.message;
  }
  globalThis.localStorage = ls;
  chk(!err, 'ohne localStorage kein Fehler ' + err);
}

/* ── Rufe in der Schlacht ── */
{
  start('or');
  const u = S.units.find(x => !U[x.t].king);
  u.tat = { k: 'blut', n: 'Die Bluttäufer', r: 1 };
  S.round = 3;
  S.feh = { [S.opp.gn || foeGen(S.opp)]: { gn: S.opp.gn, ai: S.opp.n, fall: [{ uid: -1, n: 'Eisernen von Glasmeer', named: true }], r: 1 } };
  click('go', 'deploy');
  click('autoP');
  click('fight');
  const R = S.rufe;
  chk(Array.isArray(R) && R.length >= 1 && R.length <= RFQ.max, `Rufe geplant (${R.length})`);
  chk(R.every(x => x.fi >= 0 && x.fi < S.frames.length && clean(x.t) && clean(x.who)), 'alle Rufe mit Bild und sauberem Text');
  const T = R.map(x => S.frames[x.fi].t);
  chk(T.every((t, i) => !i || t - T[i - 1] >= RFQ.gap - 1e-6), 'Abstand zwischen den Rufen');
  chk(R[0].k === 'rache' && /Eisernen von Glasmeer/.test(R[0].t), `Blutfehde: erster Ruf nach Rache („${R[0].t}“)`);
  chk(R.filter(x => x.side === 1).every(x => S.frames[x.fi].t >= RFQ.foeT0), 'Gegner ruft erst nach dem Spott');
  S.phase = 'battle';
  S.fi = R[0].fi;
  hookEmit('fx', S.frames[S.fi]);
  const Q = document.getElementById('rufQ');
  chk(Q.innerHTML.includes(R[0].t) && /me/.test(Q.className), 'Sprechblase erscheint');
  click('skip');
}

/* ── ganzer Feldzug mit allem ── */
{
  start('ba');
  heroGrant('wSI', 'me');
  heroGrant('wMT', 'me');
  let err = '';
  try {
    for (let r = 0; r < 10 && S.phase !== 'over'; r++) {
      if (S.picks > 0) click('autoD');
      if (S.evt) click('evtPick', '0');
      if (S.evRes) click('evtOk');
      click('go', 'deploy');
      click('autoP');
      click('fight');
      (S.rufe || []).forEach(x => {
        S.fi = x.fi;
        hookEmit('fx', S.frames[x.fi]);
      });
      click('skip');
      if (S.tab['']) S.tab[''].l = 0;
      click('next');
      if (S.phase === 'route') click('route0');
    }
  } catch (e) {
    err = e.stack;
  }
  chk(!err, '10 Schlachten mit allen Reaktionen ohne Fehler ' + err);
  chk(clean(S.msg || ''), 'Meldungen sauber');
  const h = rulesHTML();
  chk(/Blutfehde/.test(h) && /Ruf bei den Völkern/.test(h) && /Vermächtnis/.test(h) && /Rufe in der Schlacht/.test(h) && /eine Meinung/.test(h) && clean(h), 'Regeln nennen alle fünf');
}
