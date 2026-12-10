/* Auftakt vor der Schlacht (42-auftakt.js): endet, sobald die Schlacht vorbei ist – sonst lag er über der Kartenwahl
   und fing die Klicks ab (Tutorial-Prüfung, 10.12.) */
{
  const chk = (c, m) => {
    if (!c) process.exitCode = 1;
    console.log((c ? 'ok ' : 'FAIL ') + m);
  };
  const click = (a, v) => CLICK({ target: { closest: () => ({ dataset: { a, v } }) } });
  click('restart');
  click('fac', 'zw');
  click('autoD');
  AUF.an = true;
  AUF.T = aufTexte();
  render();
  chk(AUF.an && AUF.T, 'beim Rüsten bleibt der Auftakt stehen');
  S.phase = 'route';
  render();
  chk(!AUF.an && !AUF.T && !AUF.el, 'in der Kartenwahl ist der Auftakt weg');
}
