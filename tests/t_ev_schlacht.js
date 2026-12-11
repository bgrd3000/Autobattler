/* Ereignisse aus Schlacht, Steinen und Picks (33-ev-schlachtbild.js, 33-ev-schlacht.js, 33-ev-picks.js;
   claude/ereignisse-schlacht.md): Schlachtbild und Picks werden aufgezeichnet, jede Karte springt auf ihren Auslöser an
   und läuft mit jeder Wahl ohne Fehler. */
{
const click = (a, v) => CLICK({ target: { closest: () => ({ dataset: { a, v } }) } });
const chk = (c, m) => {
  if (!c) {
    console.log('FAIL', m);
    process.exitCode = 1;
  } else console.log('ok', m);
};
const clean = h => !/undefined|NaN|\[object/.test(h || '');
const neu = () => {
  cfgStore({ n: 4, nb: 0, lives: 5, rek: 0, facs: FK.slice(), seat: [], army: 'T' });
  newRun();
  click('fac', 'zw');
};
const kampf = () => {
  click('autoD');
  click('go', 'deploy');
  click('autoP');
  click('fight');
};

/* 1. echte Schlacht: Bild und Picks werden aufgezeichnet */
neu();
kampf();
const B = S.evB;
chk(B && B.r === S.round && ['win', 'loss'].includes(B.out) && B.reg.length > 0, 'Schlachtbild nach der Schlacht: ' + (B ? `${B.out}, ${B.reg.length} Regimenter, Verluste ${B.share}` : 'fehlt'));
chk(B.reg.every(o => typeof o.kl === 'number' && typeof o.dd === 'number' && o.id != null), 'je Regiment Vernichtungen, Schaden, Nummer');
chk((S.evPk || []).length > 0 && S.evPk.every(p => RES[p.k] && p.r === 1 && p.q >= 1), 'Picks der ersten Runde aufgezeichnet: ' + (S.evPk || []).length);
click('skip');
click('next');
if (S.phase === 'route') click('route' + S.ropts[0]);
chk(S.round === B.r + 1 && !!evCtx().bat, 'nächste Runde: X.bat liegt vor');
chk(evCtx().pk.total === S.evPk.reduce((a, p) => a + p.n, 0), 'X.pk zählt alle Picks');
newRun();
chk(!S.evB && !(S.evPk || []).length, 'neuer Feldzug: Gedächtnis leer');

/* 2. jede neue Karte: Auslöser stellen, Karte ziehen lassen, jede Wahl */
neu();
click('autoD');
S.phase = 'build';
const zw = Object.keys(U).filter(t => U[t].fac === S.fac && !U[t].rare && !U[t].king && U[t].hp);
const rng = zw.find(t => isRanged(t)),
  mag = zw.find(t => roleKey(t) === 'magier'),
  rei = zw.find(t => roleKey(t) === 'reiter' || roleKey(t) === 'leicht');
[rng, rng, mag, rei].filter(Boolean).forEach(t => S.units.push(mk(t)));
while (evRegs().length < 8) S.units.push(mk(evBasic(S.fac)));
const regs = evRegs();
regs[0].eq = { w: { r: evRel('w'), q: 2 } };
const held = heroGrant('wAN', 'me').ch;
regs[1].ch = held;
S.chr = S.chr.filter(x => x !== held);
const foeHero = Object.keys(CHR).find(c => CHR[c].hero && CHR[c].fac !== S.fac);
const monster = Object.keys(U).find(t => U[t].fac !== S.fac && roleKey(t) === 'monster');
const reich = () => {
  S.stash = S.stash.filter(s => s.type !== 'st');
  RK.forEach(k => [1, 2, 3].forEach(q => S.stash.push({ type: 'st', k, q })));
};
/* Bild einer Schlacht der letzten Runde mit allem, was Karten auslöst */
const bild = (out, f) => {
  const R = regs.map((u, i) => ({ id: u.uid, t: u.t, ch: u.ch ? u.ch.c : '', kl: i === 1 ? 3 : 0, dt: i < 5 ? 100 : 0, dd: i < 2 ? 500 : i < 5 && isRanged(u.t) ? 900 : 0, fl: i === 2 || i === 3 ? 1 : 0, alive: i !== 4, rng: isRanged(u.t) ? 1 : 0, kt: i === 0 ? { [monster]: 1 } : null }));
  S.evB = Object.assign({ r: S.round - 1, out, fac: S.opp.fac, to: true, mor: 20, share: 0.6, reg: R, foeDead: [{ t: monster, ch: '' }], foeEl: ['F'], fall: [{ c: held.c, side: 0, by: monster }, { c: foeHero, side: 1, by: regs[0].t }] }, f || {});
};
S.round = 5;
const PK0 = [
  { r: 1, k: 'D', q: 1, n: 1 },
  ...[2, 3, 4].map(r => ({ r, k: 'e', q: 1, n: 2 })),
  { r: 4, k: 'k', q: 4, n: 1 },
  ...['h', 'l', 'o', 'n', 't', 'p', 'a', 'u', 's', 'c'].map(k => ({ r: 2, k, q: 1, n: 1 }))
];
/* einseitiger Draft: fast nur Eisen */
const PK = { pkEinseitig: [...PK0.filter(p => p.k === 'e'), { r: 4, k: 'e', q: 1, n: 4 }, { r: 3, k: 'h', q: 1, n: 1 }] };
const NEU = Object.keys(EVT).filter(id => /^(sb|pk)[A-Z]/.test(id));
chk(NEU.length >= 20, `neue Karten: ${NEU.length}`);
const bad = [],
  stumm = [],
  skip = [];
for (const id of NEU) {
  const T = EVT[id];
  for (let i = 0; i < T.o.length; i++) {
    bild(T.when === 'loss' ? 'loss' : 'win', id === 'sbMakellos' ? { reg: [] } : null);
    reich();
    S.evPk = (PK[id] || PK0).map(p => ({ ...p }));
    /* „Der Hort“: Eisen genommen, nichts verbaut; „Der vergessene Stein“: Dunkelheit seit Runde 1 */
    for (let j = 0; j < 8; j++) S.stash.push({ type: 'st', k: 'e', q: 1 });
    S.stash.push({ type: 'st', k: 'D', q: 1 }, { type: 'st', k: 'F', q: 1 }, { type: 'st', k: 'I', q: 1 });
    S.evt = null;
    const X = evCtx();
    try {
      if (T.need && !T.need(X)) {
        stumm.push(id);
        break;
      }
      if (T.ok && !T.ok(X)) {
        stumm.push(id + ' (ok)');
        break;
      }
      const E = { id };
      if (T.why) E.why = T.why(X);
      if (T.prep) T.prep(E, X);
      S.evt = E;
      const h = evtModal();
      if (!clean(h) || !clean(E.why)) bad.push(id + ' Text: ' + (E.why || ''));
      const o = T.o[i];
      if (o.ok && !o.ok(E)) {
        skip.push(id + '/' + i);
        continue;
      }
      click('evtPick', '' + i);
      if (S.evt || !clean(S.msg) || !S.evRes) bad.push(id + '/' + i + ': ' + S.msg);
      click('evtOk');
      [...S.units, ...evFoe()].forEach(u => delete u.ev);
    } catch (e) {
      bad.push(id + '/' + i + ' Absturz ' + e.message);
    }
  }
}
chk(!stumm.length, 'jede neue Karte springt auf ihren Auslöser an: ' + stumm.join(', '));
chk(!bad.length, 'alle Wahlmöglichkeiten laufen sauber: ' + bad.slice(0, 5).join('; '));
chk(skip.length <= 2, 'fast alles wählbar (übersprungen: ' + skip.join(', ') + ')');

/* 3. ohne Schlacht oder mit altem Bild: keine Schlachtkarte */
S.evB = null;
let X = evCtx();
chk(!NEU.filter(id => id.startsWith('sb')).some(id => EVT[id].need(X) || (EVT[id].ok && EVT[id].ok(X))), 'ohne Schlachtbild keine Schlachtkarte');
bild('win');
S.evB.r = S.round - 3;
X = evCtx();
chk(X.bat === null, 'Bild älter als eine Runde zählt nicht');
/* Ausgang: makelloser Sieg nur ohne Verluste und Flucht */
bild('win', { reg: regs.map(u => ({ id: u.uid, t: u.t, ch: '', kl: 0, dd: 1, dt: 1, fl: 0, alive: true, rng: 0 })) });
chk(evCtx().bat.flawless && !EVT.sbFlucht.need(evCtx()), 'makelloser Sieg erkannt, keine Fluchtkarte');
/* Bezwinger des Ungeheuers aus den Vernichtungen je Einheitentyp (kt, Heeresbuch) */
bild('win');
X = evCtx();
chk(X.bat.foeBig[0].by === regs[0].uid, 'Kadaver: Bezwinger erkannt');
{
  const E = { id: 'sbKadaver' };
  EVT.sbKadaver.prep(E, X);
  chk(E.by === regs[0].uid && /erschlagen von/.test(EVT.sbKadaver.t(E)) && /Furcht/.test(EVT.sbKadaver.o[1].d(E)), 'Kadaver nennt den Bezwinger: ' + EVT.sbKadaver.t(E).slice(0, 90));
}
/* Auslöser bevorzugen: die Karte kommt mit Gewicht EVQ.wt */
bild('win');
chk(evWeight('sbSchlaechter', EVT.sbSchlaechter, evCtx()) >= EVQ.wt, 'ausgelöste Karte mit vollem Gewicht');
}
