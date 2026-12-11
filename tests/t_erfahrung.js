/* Erfahrung statt Verschmelzen (31-erfahrung.js; Florens, 10.12.): Sterne aus Schlachten, Kombinieren nur mit ★,
   das neue Regiment beginnt ohne Stern; Ausbilder-Karten (33-ev-ausbilder.js). */
{
  const chk = (c, m) => console.log((c ? 'ok ' : 'FAIL ') + m);
  const click = (a, v) => CLICK({ target: { closest: () => ({ dataset: { a, v } }) } });
  click('restart');
  click('fac', 'ba');
  const [ta, tb, tc] = HYB.find(h => U[h[0]].fac === 'ba');
  S.units = S.units.filter(isK);
  const a = mk(ta, '', 0),
    b = mk(tb, '', 0);
  S.units.push(a, b);
  chk(typeof mergeA === 'undefined' && typeof canMerge === 'undefined', 'Verschmelzen gibt es nicht mehr');
  chk(a.s === 1 && sternTxt(a.s) === '' && !bewOk(a) && !bewPair(a, b), 'neue Regimenter: ohne Stern, nicht bewährt');
  chk(xpLv(1) === 1 && xpLv(2) === 2 && xpLv(7) === 2 && xpLv(8) === 3 && xpLv(16) === 4 && xpLv(99) === 4, 'Schwellen 2 / 8 / 16');
  S.selU = [a.uid, b.uid];
  combineA();
  chk(a.t === ta && S.units.includes(b) && /Stern/.test(S.msg), 'Kombinieren ohne Stern gesperrt, Meldung nennt den Stern');
  const o = bewOpt({ k: 'c', a, c: b, res: tc });
  chk(/bwlock/.test(o.cls) && o.note.includes(U[ta].n), 'Bau-Option gesperrt und nennt die Regimenter');
  chk(/EP 0\/2/.test(bewMark(a)) && /Erfahrung/.test(xpZeile(a)), 'Abzeichen und Zeile zeigen Erfahrung');
  /* Schlachten: a steht auf dem Feld und überlebt (+2), b fehlt */
  const sl = () => {
    S.fid = (S.fid || 0) + 1;
    hookEmit('battle', { casU: [[0, a.uid, 0]] });
  };
  sl();
  chk(a.xp === 2 && a.s === 2 && sternTxt(a.s) === '★' && bewOk(a) && /★/.test(bewMark(a)) && !b.xp, 'eine Schlacht: +1 Teilnahme +1 Überleben, nur wer aufgestellt war – schon ★');
  hookEmit('battle', { casU: [[0, a.uid, 0]] });
  chk(a.xp === 2, 'dasselbe Ergebnis zählt nur einmal');
  sl();
  chk(a.s === 2 && a.xp === 4, 'nach der 2. Schlacht noch ★');
  sl(), sl();
  chk(a.s === 3, 'nach der 4. Schlacht ★★');
  for (let i = 0; i < 4; i++) sl();
  chk(a.s === 4 && xpNext(a) === null, 'nach der 8. Schlacht ★★★, dann Schluss');
  /* aufgerieben: nur Teilnahme */
  const d0 = b.xp || 0;
  S.fid++;
  hookEmit('battle', { casU: [[0, b.uid, troopsOf(b)]] });
  chk(b.xp === d0 + 1, 'aufgeriebenes Regiment: nur +1');
  chk(MULT[2] > MULT[1] && MULT[2] < MULT[3], 'der erste Stern gibt einen kleinen Wertanstieg');
  /* Kombinieren mit ★: das neue Regiment beginnt bei 0 */
  b.xp = 2;
  b.s = 2;
  /* Stufe 2 braucht einen Nebenstein (19-nebenstein.js) */
  if (U[tc].neben) S.stash.push({ type: 'st', k: U[tc].neben, q: 1 });
  S.selU = [a.uid, b.uid];
  combineA();
  chk(a.t === tc && !S.units.includes(b) && a.s === 1 && !a.xp, 'beide mit ★: Kombinieren geht, Ergebnis ohne Stern und Erfahrung');
  /* KI-Duell */
  const A = { units: [mk(ta, '', 0)] },
    B = { units: [mk(tb, '', 0)] };
  hookEmit('duel', A, B, { cas: [[0, A.units[0].uid, 0], [1, B.units[0].uid, 0]] });
  chk(A.units[0].xp === 2 && B.units[0].xp === 2, 'KI-Duelle geben beiden Seiten Erfahrung');
  /* Ausbilder-Karten */
  const c = mk(ta, '', 0);
  S.units.push(c);
  EWLOG = [];
  ew.xp([c], 2);
  chk(c.s === 2 && EWLOG.length && /Erfahrung/.test(EWLOG[0].t), 'ew.xp gibt Erfahrung und schreibt ins Protokoll');
  EWLOG = null;
  for (const k of ['drillmeister', 'manoever', 'haudegen']) {
    const T = EVT[k];
    chk(T && T.o.every(x => !/undefined|NaN/.test(x.d({}))), `Karte ${k}: Texte ohne Lücken`);
  }
  /* abschaltbar */
  BEW.on = false;
  chk(bewOk(mk(tb, '', 0)) && bewOpt({ k: 'c', a: c, c: mk(tb, '', 0) }).cls === '', 'BEW.on = false schaltet die Sperre ab');
  BEW.on = true;
}
