// Schwierigkeit: Start leicht, Gegner stark/sehr stark, Score-Faktor (47-schwierigkeit.js, Florens 5.12.)
const click = (a, v) => CLICK({ target: { closest: () => ({ dataset: { a, v } }) } });
const chk = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1; } else console.log('ok', m); };
const neu = (st, ge, fac) => {
  click('restart');
  S.cfg.st = st;
  S.cfg.ge = ge;
  const n0 = S.stash.length;
  click('fac', fac || 'zw');
  return n0;
};
// Normal/Normal: alles wie bisher
neu(0, 0);
chk(diffLv('st') === 0 && diffLv('ge') === 0 && diffF() === 1 && diffTag() === '', 'Normal: Faktor 1, keine Kennung');
chk(aiPress(7) === null && aiPress(8).hpP === 4, 'Normal: Druck ab Schlacht 8 wie bisher');
click('autoD');
const ai = S.ai[0], u = ai.army.find(x => !isK(x));
S.round = 1;
const bN = bu(u, 1).max;
// Start leicht: KI in Schlacht 1–3 schwächer, Geschenk zum Start
const n0 = neu(1, 0);
chk(S.stash.some(s => s.type === 'rel' && s.q === 4) && S.stash.filter(s => s.type === 'st' && s.q === 3).length >= 2, 'Leicht: Gegenstand Güte 4 und zwei Rohstoffe Güte 3 zum Start (' + S.stash.length + ' im Lager)');
const g0 = S.stash.length;
setFac('zw');
chk(S.stash.length === g0, 'Geschenk nur einmal je Feldzug');
click('autoD');
const u1 = S.ai[0].army.find(x => !isK(x));
const lp = r => ((S.round = r), bu(u1, 1).max);
S.cfg.st = 0;
const r0 = lp(1);
S.cfg.st = 1;
const r1 = lp(1), r2 = lp(2), r3 = lp(3), r4 = lp(4);
chk(Math.abs(r1 / r0 - 0.7) < 0.03 && Math.abs(r2 / r0 - 0.8) < 0.03 && Math.abs(r3 / r0 - 0.9) < 0.03 && r4 === r0, 'Leicht: KI-Regiment −30/−20/−10 % LP in Schlacht 1–3, danach normal (' + [r0, r1, r2, r3, r4].join(' · ') + ')');
const mine = S.units[0];
S.round = 1;
const m1 = bu(mine, 0).max;
S.cfg.st = 0;
chk(bu(mine, 0).max === m1, 'Leicht wirkt nicht auf das eigene Heer');
S.cfg.st = 1;
chk(Math.abs(diffF() - 0.7) < 1e-9 && diffTag() === '10' && diffTxt('10') === 'Leichter Start', 'Leicht: Score ×0,7, Kennung „10“');
// Gegner stark / sehr stark: Druck früher und stärker, AIX bleibt unverändert
const A0 = JSON.stringify(AIX);
S.cfg.st = 0;
S.cfg.ge = 1;
const p6 = aiPress(6), p5 = aiPress(5);
chk(p5 === null && p6 && p6.hpP === 5 && aiPress(9).atk === 1, 'Stark: Druck ab Schlacht 6, +5 % je Schlacht, +1 Angriff nach 3');
S.cfg.ge = 2;
chk(aiPress(3) === null && aiPress(4).hpP === 6 && aiPress(8).hpP === 30, 'Sehr stark: Druck ab Schlacht 4, +6 % je Schlacht');
chk(JSON.stringify(AIX) === A0, 'AIX nach dem Rechnen unverändert');
chk(/Feinde \+/.test((S.round = 5, roundTxt())), 'Kopfzeile zeigt den früheren Druck: ' + roundTxt());
// KI-Charaktere früher: General schon in Runde 1 bei „sehr stark“ (sonst ab Runde 3)
const gen = (ge, r) => {
  S.cfg.ge = ge;
  const a = { fac: 'zw', units: [], chr: [], stash: [] };
  aiChars(a, r);
  return a.chr.some(ch => realGen(ch.c));
};
chk(!gen(0, 1) && gen(2, 1) && !gen(1, 1) && gen(1, 2), 'KI-General: Normal ab Runde 3, Stark ab 2, Sehr stark ab 1');
// Score-Faktor
const R = { out: 'win', rep: [{ side: 0, t: u1.t, n: 50, n0: 60, dd: 300 }, { side: 1, t: u1.t, n: 0, n0: 60, dd: 100 }], frames: [{ t: 60 }], kd: -1, brk: -1 };
S.cfg.st = 0; S.cfg.ge = 0;
const s0 = battleScore(R);
S.cfg.ge = 2;
const s2 = battleScore(R);
chk(s0 > 0 && Math.abs(s2 - Math.round(s0 * 1.6)) <= 1, 'Score je Schlacht ×1,6 bei sehr starken Gegnern (' + s0 + ' → ' + s2 + ')');
chk(runRes().df === '02' && diffTxt('02') === 'Gegner sehr stark', 'Bestenliste: Kennung „02“ = „Gegner sehr stark“');
S.cfg.ge = 0;
chk(!('df' in runRes()), 'Normal: keine Kennung in der Bestenliste');
// Mehrspieler: immer Normal
S.cfg.ge = 2; S.cfg.st = 1; S.mp = { x: 1 };
chk(diffLv('st') === 0 && diffLv('ge') === 0 && diffF() === 1, 'Mehrspieler: Schwierigkeit wirkt nicht');
S.mp = null;
// Spieloptionen: zwei Zeilen, Schalter
SETUP.c = cfgLoad();
let H = setupPage();
chk(/>Start</.test(H) && /Leicht/.test(H) && />Gegner</.test(H) && /Sehr stark/.test(H), 'Spieloptionen: Zeilen „Start“ und „Gegner“');
click('suGe', '2'); click('suSt', '1');
H = setupPage();
chk(SETUP.c.ge === 2 && SETUP.c.st === 1 && /Score ×1,12/.test(H) && /Leichter Start · Gegner sehr stark/.test(H), 'Auswahl übernommen, Faktor 0,7 × 1,6 = 1,12 und Zusammenfassung');
chk(cfgFix({ ...SETUP.c }).ge === 2, 'Spieloptionen werden gespeichert (cfgFix behält st/ge)');
SETUP.c = null;
