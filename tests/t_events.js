/* Ereignisse zwischen den Schlachten (33-events.js, Karten in 33-ev-*.js) */
const click = (a, v) => CLICK({ target: { closest: () => ({ dataset: { a, v } }) } });
const chk = (c, m) => {
  if (!c) {
    console.log('FAIL', m);
    process.exitCode = 1;
  } else console.log('ok', m);
};
Object.assign(EVQ, EVQ0 || {});
const IDS = Object.keys(EVT);
/* Kapitel der großen Geschichten (33-ev-story.js): das Schlusskapitel hat nur eine Wahl */
const STKAP = new Set(typeof STORY === 'undefined' ? [] : Object.values(STORY).flatMap(G => G.kap));
chk(IDS.length >= 50, `viele Karten: ${IDS.length}`);
chk(IDS.every(id => { const E = EVT[id]; return E.n && E.t && E.o.length >= (STKAP.has(id) ? 1 : 2) && ['win', 'loss', 'any'].includes(E.when) && E.o.every(o => o.n && o.d && o.go); }), 'Karten vollständig');
chk(IDS.filter(id => EVT[id].need).length >= 40, 'die meisten mit Auslöser: ' + IDS.filter(id => EVT[id].need).length);
chk(new Set(IDS.map(id => EVT[id].n)).size === IDS.length, 'Titel einmalig');

/* reiches Lager: alles, was Karten brauchen könnten */
function rich(f) {
  click('restart');
  click('fac', f || 'zw');
  click('autoD');
  S.evLast = { out: 'win', fac: S.opp.fac };
  S.evStreak = 2;
  const add = (k, n, q) => { for (let i = 0; i < n; i++) S.stash.push({ type: 'st', k, q: q || 1 }); };
  RK.forEach(k => add(k, 3));
  add('t', 1, 5);
  ['F', 'I', 'B', 'R', 'D', 'L'].forEach(k => add(k, 1));
  const fac = S.fac;
  const pick = r => Object.keys(U).find(t => U[t].fac === fac && roleKey(t) === r && !U[t].rare && U[t].hp);
  ['magier', 'magier', 'schuetzen', 'schuetzen', 'reiter', 'reiter', 'leicht', 'leicht', 'artillerie', 'linie', 'speere', 'horde', 'plaenkler', 'monster', 'flieger'].forEach(r => pick(r) && S.units.push(mk(pick(r))));
  const rare = Object.keys(U).find(t => U[t].rare && U[t].fac === fac);
  if (rare) S.units.push(mk(rare));
  S.units.push(mk(evBasic(FK.find(x => x !== fac))));
  while (evRegs().length < 10) S.units.push(mk(evBasic(fac)));
  const regs = evRegs();
  regs[0].eq = { w: { r: evRel('w'), q: 2 }, b: { r: evRel('b'), q: 2 } };
  const g = heroGrant('wAN', 'me').ch;
  regs[1].ch = g;
  S.chr = S.chr.filter(x => x !== g);
  ['wMI', 'wNA', 'wKA'].forEach((c, i) => { const ch = heroGrant(c, 'me').ch; regs[2 + i].ch = ch; S.chr = S.chr.filter(x => x !== ch); });
  heroGrant('hZW3', 'me');
  const k = S.chr.find(ch => !CHR[ch.c].hero) || S.chr[0];
  if (k) (k.eq = k.eq || {}), (k.eq.a = { r: Object.keys(RELI).find(r => slotOf(r) === 'a' && !RELI[r].leg && RS[r]), q: 2 });
  S.stash.push({ type: 'rel', r: 'xSW', q: 4 }, { type: 'rel', r: 'xCR', q: 4 });
  regs[6].eq = { a: { r: 'xHO', q: 4 } };
  S.phase = 'build';
}
/* jede Karte, jede Wahl: vorbereiten, Text, Wirkung ohne Fehler und ohne „undefined/NaN“ */
/* Beziehungs-Karten (33-paare.js) brauchen zwei benannte Charaktere mit passendem Wert bzw. einen beim Gegner */
function bezStell(id) {
  if (bezMeine().length < 2) heroGrant(Object.keys(HERO).find(c => HERO[c].fac === S.fac && !bezMeine().includes(c)), 'me');
  const [a, b] = bezMeine(),
    x = Object.keys(HERO).find(c => !bezMeine().includes(c)),
    v = { bezStreit: -3, bezKamerad: 3, bezBund: BEZQ.freund, bezBruch: -BEZQ.rival, bezFeindFreund: BEZQ.freund, bezFeindRival: -BEZQ.rival }[id];
  S.bez = {};
  S.bezNeu = null;
  if (/Feind/.test(id)) {
    S.opp.chr = [{ c: x }];
    S.bez[bezK(a, x)] = v;
  } else {
    S.bez[bezK(a, b)] = v;
    if (id === 'bezBund' || id === 'bezBruch') S.bezNeu = { a, b, art: id === 'bezBund' ? 'freund' : 'rival' };
  }
}
{
  const bad = [],
    skip = [];
  for (const id of IDS)
    for (let i = 0; i < EVT[id].o.length; i++) {
      rich(id.startsWith('volk_') ? id.slice(5) : 'zw');
      const T = EVT[id],
        X = evCtx(),
        E = { id };
      try {
        if (T.ok && !T.ok(X)) {
          skip.push(id + ' (Karte)');
          continue;
        }
        if (id.startsWith('bez')) bezStell(id);
        /* Folgekarten mit Vorgeschichte: das Versprechen (33-ev-gespraeche.js), Kapitel einer Geschichte */
        if (id === 'gspVerspr2') evSetF('verspr', bezMeine()[0] || Object.keys(HERO)[0]);
        if (STKAP.has(id)) {
          const k = Object.keys(STORY).find(k => STORY[k].kap.includes(id)),
            d = {};
          STORY[k].start(d);
          S.story = { k, st: STORY[k].kap.indexOf(id), r: S.round - 1, d };
        }
        if (T.why) E.why = T.why(X);
        if (T.prep) T.prep(E, X);
        S.evt = E;
        if (/undefined|NaN/.test(evtModal())) bad.push(id + ' Text');
        const o = T.o[i];
        if (o.ok && !o.ok(E)) {
          skip.push(id + '/' + i);
          continue;
        }
        click('evtPick', '' + i);
        if (S.evt || !/<b>/.test(S.msg) || /undefined|NaN/.test(S.msg)) bad.push(id + '/' + i + ': ' + S.msg);
      } catch (e) {
        bad.push(id + '/' + i + ' Absturz ' + e.message);
      }
    }
  chk(!bad.length, 'alle Karten und Wahlmöglichkeiten laufen: ' + bad.slice(0, 6).join('; '));
  chk(skip.filter(x => !/Karte/.test(x)).length <= 3, 'im reichen Lager fast alles wählbar (übersprungen: ' + skip.join(', ') + ')');
}
/* Auslöser: im reichen Lager sind viele erfüllt, im leeren Lager keine der Heer- und Lager-Karten */
{
  rich('zw');
  const X = evCtx(),
    on = IDS.filter(id => EVT[id].need && EVT[id].need(X));
  chk(on.length >= 20, 'reiches Heer löst viele aus: ' + on.length);
  click('restart');
  click('fac', 'zw');
  S.stash = [];
  const Y = evCtx(),
    heer = ['bestien', 'zauberstreit', 'flieger', 'fremde', 'selten', 'barde', 'anselm', 'klinge', 'krone', 'tross', 'funke', 'fluestern', 'traenke', 'soeldner', 'palisaden'];
  chk(heer.every(id => !EVT[id].need(Y)), 'leeres Heer löst keine Heer- und Lager-Karten aus');
  /* Schlachtfeld */
  const at = n => { const i = MAPS.findIndex(m => m.n === n); S.map = { i, n, mods: [] }; return evCtx(); };
  chk(EVT.friedhof.need(at('Der alte Friedhof von Haskel')) && !EVT.friedhof.need(at('Die Grasweite von Ostrel')), 'Friedhof nur auf dem Friedhof');
  chk(EVT.irrlichter.need(at('Die Sümpfe von Morvel')) && EVT.dorf.need(at('Aldwick am Kreuzweg')) && EVT.glut.need(at('Der Schlund des Kharbrak')), 'Sumpf, Dorf, Lava');
  S.wx = 'frost';
  chk(EVT.frost.need(evCtx()), 'Frost-Wetter');
}
/* Ziehen: ausgelöste Karten kommen öfter */
{
  rich('zw');
  const i = MAPS.findIndex(m => m.n === 'Der alte Friedhof von Haskel');
  S.map = { i, n: MAPS[i].n, mods: [] };
  S.evSeen = [];
  let fr = 0,
    se = 0;
  for (let n = 0; n < 400; n++) {
    const E = evDraw('win');
    if (E && E.id === 'friedhof') fr++;
    if (E && E.id === 'seuche') se++;
  }
  /* Gewicht statt Zählung: bei ~150 Karten fallen auf beide nur wenige Treffer – die Zählung hing an der Saat */
  const X = evCtx(), wF = evWeight('friedhof', EVT.friedhof, X), wS = evWeight('seuche', EVT.seuche, X);
  chk(wF >= 2 * wS, `Auslöser zieht öfter: Gewicht Friedhof ${wF}, Seuche ohne Auslöser ${wS} (gezogen ${fr} : ${se})`);
  let w = true;
  for (let n = 0; n < 100; n++) {
    const E = evDraw('loss');
    if (E && EVT[E.id].when === 'win') w = false;
  }
  chk(w, 'nach Niederlage keine Sieges-Karten');
  S.evSeen = IDS.slice(0, 8);
  let rep = false;
  for (let n = 0; n < 100; n++) {
    const E = evDraw('win');
    if (E && S.evSeen.includes(E.id)) rep = true;
  }
  chk(!rep, 'zuletzt gesehene Karten kommen nicht gleich wieder');
}
/* Wirkung in der Schlacht und danach gelöscht */
{
  rich('zw');
  const u = evRegs()[0];
  u.pos = u.pos || { x: 40, y: 80 };
  const b0 = bu(u, 0, {});
  u.ev = { atk: 2, arm: 1, ini: -1, ld: 1, hpP: -20 };
  const b1 = bu(u, 0, {});
  chk(b1.atk === b0.atk + 2 && b1.arm === b0.arm + 1 && b1.ini === Math.max(1, b0.ini - 1) && (b0.ld ? b1.ld === b0.ld + 1 : true) && Math.abs(b1.hp - b0.hp * 0.8) <= 2, 'Angriff, Rüstung, Initiative, Mut, LP in der Schlacht');
  chk(/\+2 Angriff/.test(evTag(u)) && /−|-1 Initiative/.test(evTag(u)), 'Anzeige am Regiment: ' + evTag(u));
  const f = evFoe()[0];
  f.ev = { atk: 1 };
  hookEmit('battle', { out: 'loss' });
  chk(!u.ev && !f.ev && S.evLast.out === 'loss' && S.evStreak === -1, 'nach der Schlacht gelöscht, Ausgang und Serie gemerkt');
}
/* Runde: Ereignis kommt, KI bekommt Ausgleich, Fenster mit Grund */
{
  rich('zw');
  const p0 = EVQ.p,
    q0 = EVQ.ai;
  EVQ.p = EVQ.ai = 1;
  S.evt = null;
  S.round = 3;
  const a0 = S.ai.map(a => a.stash.length);
  hookEmit('round');
  EVQ.p = p0;
  EVQ.ai = q0;
  chk(S.evt && EVT[S.evt.id], 'Ereignis zu Beginn der Runde: ' + (S.evt && EVT[S.evt.id].n));
  chk(S.ai.every((a, i) => a.stash.length === a0[i] + 1), 'KI-Heere bekommen einen Rohstoff');
  S.phase = 'build';
  chk(evtShow() && /data-a="evtPick"/.test(evtModal()), 'Fenster mit Wahlmöglichkeiten');
}
chk(/Ereignisse zwischen den Schlachten/.test(rulesHTML()), 'Regeltext');
click('restart');
chk(!S.evt && !S.evLast && !S.evStreak, 'neuer Feldzug setzt zurück');
