/* Mehrspieler-Server: abwechselnde Aufstellung (mp.js aufkSetze/aufkErster, src/kern/mp/35-mp-aufstellung.js;
   claude/aufstell-reihe.md). Aufruf: node tests/mp_aufstellung.js */
const fs = require('fs');
const os = require('os');
const path = require('path');
const MP = require('../mp.js');
const T = MP._t;
let fail = 0,
  ok = 0;
const chk = (c, m) => (c ? ok++ : (fail++, console.log('  FAIL ' + m)));
const data = fs.mkdtempSync(path.join(os.tmpdir(), 'mpa-'));
MP.init(path.join(__dirname, '..'), data);
const X = T.X();

/* zwei Menschen, zwei Plätze: bis zur Bauphase */
const G = T.create('Test', 'P0', 2, { n: 2 });
T.join(G, 'P1');
T.setFac(G, 0, 'ba');
T.setFac(G, 1, 'zw');
for (let g = 0; g < 500 && G.phase === 'draft'; g++)
  for (const s of [0, 1]) {
    if (!G.dr) break;
    const q = G.dr.q[s];
    if (q.length) T.pick(G, s, q[0].id, 0);
  }
chk(G.phase === 'build', 'Bauphase erreicht');
const p = G.pairs[0];
chk(p && [p.a, p.b].sort().join() === '0,1', 'die beiden Menschen kämpfen gegeneinander');
const side = s => {
  X.setS({ round: G.round, uid: G.uid, map: T.view(G, s).pair.map, units: [] });
  const a = X.MPX.ai('bot' + s, G.seats[s].fac);
  const d = JSON.parse(JSON.stringify(X.MPX.testSide(a)));
  G.uid = X.getS().uid;
  return d;
};
/* noch keine Werte: keine Reihenfolge in der Ansicht */
chk(!T.view(G, 0).pair.aufk, 'ohne gemeldete Werte keine Reihenfolge');
T.aufkSetze(G, 0, 6);
T.aufkSetze(G, 1, 2);
const v0 = T.view(G, 0).pair.aufk,
  v1 = T.view(G, 1).pair.aufk;
chk(v0 && v0.first === 'foe' && v0.me === 6 && v0.foe === 2, 'Platz 0 klärt besser auf: stellt als Zweiter auf');
chk(v1 && v1.first === 'me' && !v1.foeUs, 'Platz 1 stellt zuerst auf');
let err = '';
try {
  T.ready(G, 0, { ...side(0), aufk: 6 }, []);
} catch (e) {
  err = e.message;
}
chk(/als Zweiter/.test(err) && !G.sub[0], 'der Zweite darf nicht vor dem Ersten bereit melden');
const s1 = { ...side(1), aufk: 2 };
T.ready(G, 1, s1, []);
const w0 = T.view(G, 0).pair.aufk;
chk(w0 && w0.first === 'foe' && Array.isArray(w0.foeUs) && w0.foeUs.length === s1.us.filter(u => u && u.pos).length, 'der Zweite sieht die Aufstellung des Ersten');
/* Werte ändern sich nach dem Bereitmelden nicht mehr */
T.aufkSetze(G, 1, 0);
chk(G.aufk[1] === 2, 'Wert des Ersten bleibt fest');
T.ready(G, 0, { ...side(0), aufk: 6 }, []);
chk(p.done, 'Schlacht gerechnet, als beide bereit waren');

/* gegen ein KI-Heer: der Server lässt die KI antworten, wenn der Mensch zuerst aufstellt */
{
  X.setS({ round: 3, uid: 50000, map: { i: 2, n: '', mods: [] }, units: [] });
  const ai = X.MPX.ai('KI', 'or');
  X.MPX.aiBuild(ai);
  const me = X.MPX.testSide(X.MPX.ai('ich', 'ba'));
  const pos0 = JSON.stringify(ai.army.map(u => u.pos));
  me.aufk = 20; /* Mensch klärt besser auf → KI stand zuerst, bleibt stehen */
  X.MPX.vsAI(me, ai, { i: 2, n: '', mods: [] }, 'klar', null);
  chk(JSON.stringify(ai.army.map(u => u.pos)) === pos0, 'gegen KI: Mensch als Zweiter → KI-Aufstellung bleibt');
  chk(X.MPX.aufkOn() === true && typeof X.MPX.aufkErster0(1, 2, 1, 1) === 'boolean', 'Engine meldet Regel und Los');
}
console.log(`mp_aufstellung.js: ${ok} ok, ${fail} Fehler`);
process.exit(fail ? 1 : 0);
