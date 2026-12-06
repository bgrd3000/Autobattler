/* Bewährt (31-bewaehrt.js; Florens, 6.12.): Kombinieren nur mit Regimentern, die eine Schlacht mitgemacht haben. */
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
  chk(!bewOk(a) && !bewPair(a, b), 'neue Regimenter sind nicht bewährt');
  S.selU = [a.uid, b.uid];
  combineA();
  chk(a.t === ta && S.units.includes(b) && /Schlacht/.test(S.msg), 'Kombinieren ist gesperrt, Meldung nennt die Schlacht');
  const o = bewOpt({ k: 'c', a, c: b, res: tc });
  chk(/bwlock/.test(o.cls) && o.note.includes(U[ta].n) && o.note.includes(U[tb].n), 'Bau-Option gesperrt und nennt beide Regimenter');
  chk(bewOpt({ k: 'm', a, c: b }).cls === '' && bewMark(a) === '', 'Verschmelzen nicht gesperrt, kein Abzeichen ohne Schlacht');
  /* Schlacht: nur aufgestellte Regimenter bewähren sich */
  a.pos = { x: 40, y: 120 };
  b.pos = null;
  hookEmit('battle', {});
  chk(a.bw === 1 && !b.bw, 'nur das aufgestellte Regiment ist bewährt');
  chk(/bwm/.test(bewMark(a)), 'Abzeichen am bewährten Regiment');
  S.selU = [a.uid, b.uid];
  combineA();
  chk(a.t === ta, 'ein unbewährter Partner sperrt weiter');
  b.pos = { x: 60, y: 120 };
  hookEmit('battle', {});
  S.selU = [a.uid, b.uid];
  combineA();
  chk(a.t === tc && !S.units.includes(b), 'beide bewährt: Kombinieren geht');
  chk(!a.bw, 'das neue Regiment muss sich erst wieder bewähren');
  /* Verschmelzen: frei, bewährt bleibt erhalten */
  const x = mk(ta, '', 0),
    y = mk(ta, '', 0);
  x.bw = 1;
  S.units.push(x, y);
  if (canMerge(y, x)) {
    S.selU = [y.uid, x.uid];
    mergeA();
    chk(y.s === 2 && y.bw === 1, 'Verschmelzen frei; Ergebnis bewährt, wenn eines es war');
  } else chk(false, 'Verschmelzen möglich');
  /* abschaltbar */
  BEW.on = false;
  chk(bewOk(mk(tb, '', 0)) && bewOpt({ k: 'c', a: x, c: y }).cls === '', 'BEW.on = false schaltet die Regel ab');
  BEW.on = true;
}
