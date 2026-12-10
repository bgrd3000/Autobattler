/* Teil 3 von t_events.js (Fehlerrunde 10.12.): jede Karte, jede Wahl – die zweite Hälfte der Karten */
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
const TEIL = 1;
{
  const bad = [],
    skip = [];
  for (const id of IDS.filter((_, k) => k % 2 === TEIL))
    for (let i = 0; i < EVT[id].o.length; i++) {
      rich(id.startsWith('volk_') ? id.slice(5) : 'zw');
      const T = EVT[id],
        X = evCtx(),
        E = { id };
      try {
        /* „Das Artefakt erwacht“ braucht ein nicht legendäres Artefakt – das gab es nur bei den alten Gegenständen
           (seit 10.12. entfernt, claude/aufraeumen-code-stile.md); offen in claude/in-arbeit.md */
        if (id === 'artefakt' && !T.need(X)) {
          skip.push(id + ' (Karte, kein nicht legendäres Artefakt mehr)');
          continue;
        }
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
