/* Ereignisse zwischen den Schlachten (33-events.js) */
const click = (a, v) => CLICK({ target: { closest: () => ({ dataset: { a, v } }) } });
const chk = (c, m) => {
  if (!c) {
    console.log('FAIL', m);
    process.exitCode = 1;
  } else console.log('ok', m);
};
click('restart');
click('fac', 'zw');
click('autoD');
chk(Object.keys(EVT).length >= 10 && Object.values(EVT).every(E => E.n && E.t && E.o.length >= 2 && ['win', 'loss', 'any'].includes(E.when)), 'Karten vollständig');
/* jede Karte: vorbereiten, Text, jede wählbare Möglichkeit ohne Fehler */
{
  S.evLast = { out: 'win', fac: S.opp.fac };
  let bad = [];
  for (const id of Object.keys(EVT)) {
    for (let i = 0; i < EVT[id].o.length; i++) {
      click('restart');
      click('fac', 'zw');
      click('autoD');
      S.evLast = { out: 'win', fac: S.opp.fac };
      S.stash.push(...['u', 's', 'e', 'e', 'h', 'h', 'l'].map(k => ({ type: 'st', k, q: 1 })));
      if (S.units.some(u => !U[u.t].king) && !S.units.some(u => u.ch && !CHR[u.ch.c].free)) {
        const g = S.chr.find(ch => !CHR[ch.c].free) || heroGrant('wKA', 'me').ch;
        const u = S.units.find(x => !U[x.t].king && canLead(x));
        u.ch = g;
        S.chr = S.chr.filter(x => x !== g);
      }
      while (S.units.filter(u => !U[u.t].king).length < 5) S.units.push(mk(evBasic('zw')));
      S.units[0].eq = Object.assign(S.units[0].eq || {}, { w: { r: evRel(), q: 2 } });
      if (EVT[id].ok && !EVT[id].ok({})) {
        bad.push(id + ' nicht möglich');
        continue;
      }
      const E = { id };
      if (EVT[id].prep) EVT[id].prep(E);
      S.evt = E;
      S.phase = 'build';
      const html = evtModal();
      if (/undefined|NaN/.test(html)) bad.push(id + ' Text');
      const o = EVT[id].o[i];
      if (o.ok && !o.ok(E)) {
        bad.push(id + '/' + i + ' nicht wählbar');
        continue;
      }
      const n0 = S.stash.length;
      click('evtPick', '' + i);
      if (S.evt || !/<b>/.test(S.msg) || /undefined|NaN/.test(S.msg)) bad.push(id + '/' + i + ' ' + S.msg);
    }
  }
  chk(!bad.length, 'alle Karten und Wahlmöglichkeiten: ' + bad.join('; '));
}
/* Wirkung in der Schlacht und danach gelöscht */
{
  click('restart');
  click('fac', 'zw');
  click('autoD');
  const u = S.units.find(x => !U[x.t].king);
  u.pos = u.pos || { x: 40, y: 80 };
  const b0 = bu(u, 0, {});
  u.ev = { atk: 2, ld: 1, hpP: -20 };
  const b1 = bu(u, 0, {});
  chk(b1.atk === b0.atk + 2 && (b0.ld ? b1.ld === b0.ld + 1 : true) && b1.hp === Math.round(b0.hp * 0.8), 'Angriff, Mut, LP in der Schlacht');
  chk(/\+2 Angriff/.test(evTag(u)), 'Anzeige am Regiment');
  const f = evFoe()[0];
  f.ev = { atk: 1 };
  hookEmit('battle', { out: 'win' });
  chk(!u.ev && !f.ev && S.evLast.out === 'win', 'nach der Schlacht gelöscht, Ausgang gemerkt');
}
/* Ziehen: passt zum Ausgang, nicht dreimal dieselbe */
{
  let ok = true;
  for (let i = 0; i < 60; i++) {
    const E = evDraw('loss');
    if (E && EVT[E.id].when === 'win') ok = false;
  }
  chk(ok, 'nach Niederlage keine Sieges-Karten');
  S.evSeen = ['fest', 'gefangene'];
  let seen = false;
  for (let i = 0; i < 60; i++) {
    const E = evDraw('win');
    if (E && ['fest', 'gefangene'].includes(E.id)) seen = true;
  }
  chk(!seen, 'zuletzt gesehene Karten kommen nicht gleich wieder');
}
/* Runde: Ereignis kommt, KI bekommt Ausgleich, Fenster */
{
  Object.assign(EVQ, EVQ0 || {});
  const p0 = EVQ.p;
  EVQ.p = 1;
  S.evt = null;
  S.round = 3;
  const a0 = S.ai.map(a => a.stash.length);
  const q0 = EVQ.ai;
  EVQ.ai = 1;
  hookEmit('round');
  EVQ.p = p0;
  EVQ.ai = q0;
  chk(S.evt && EVT[S.evt.id], 'Ereignis zu Beginn der Runde: ' + (S.evt && EVT[S.evt.id].n));
  chk(S.ai.every((a, i) => a.stash.length === a0[i] + 1), 'KI-Heere bekommen einen Rohstoff');
  S.phase = 'build';
  chk(evtShow() && /data-a="evtPick"/.test(evtModal()), 'Fenster mit Wahlmöglichkeiten');
}
{
  const h = rulesHTML();
  chk(/Ereignisse zwischen den Schlachten/.test(h), 'Regeltext');
}
click('restart');
chk(!S.evt && !S.evLast, 'neuer Feldzug setzt zurück');
