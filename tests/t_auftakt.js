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
/* Schlacht startet nach dem Auftakt auch dann, wenn der Zeitgeber knapp vor AUFQ.ms feuert: setTimeout rundet die
   Wartezeit ab (Florens, 11.12.: „Heere stehen am Anfang teilweise länger still … Wenn ich auf schneller tippe, geht es
   plötzlich los“). Hier mit nachgebauten Zeitgebern: die Rechnung dauert 300,63 ms, der Zeitgeber des Auftakts kommt
   genau nach seiner abgerundeten Wartezeit. */
{
  const chk = (c, m) => {
    if (!c) process.exitCode = 1;
    console.log((c ? 'ok ' : 'FAIL ') + m);
  };
  const click = (a, v) => CLICK({ target: { closest: () => ({ dataset: { a, v } }) } });
  const alt = { st: globalThis.setTimeout, si: globalThis.setInterval, raf: globalThis.requestAnimationFrame, pf: globalThis.performance };
  let uhr = 1000.37,
    starts = 0;
  const Q = [];
  globalThis.performance = { now: () => uhr };
  globalThis.requestAnimationFrame = f => (f(), 1);
  globalThis.setTimeout = (f, ms) => (Q.push({ f, ms: ms || 0, at: uhr }), 1);
  /* gezählt wird nur ein Start nach dem Auftakt (fight() selbst startet die Wiedergabe und hält sie gleich wieder an) */
  globalThis.setInterval = () => (AUF.bereit && starts++, 7);
  try {
    click('restart');
    click('fac', 'zw');
    click('autoD');
    click('go', 'deploy');
    click('autoP');
    Q.length = 0;
    click('fight');
    chk(AUF.an && S.phase === 'build', 'Auftakt steht, die Schlacht wird erst danach gerechnet');
    uhr += 300.63;
    /* Zeitgeber ohne Wartezeit der Reihe nach (darunter die Rechnung), bis die Schlacht steht */
    for (let n = 0; n < 50 && S.phase === 'build'; n++) {
      const i = Q.findIndex(q => q.ms <= 0);
      if (i < 0) break;
      Q.splice(i, 1)[0].f();
    }
    chk(S.phase === 'battle' && AUF.bereit, 'Schlacht gerechnet');
    const z = Q.find(q => q.ms > 1000);
    chk(z && starts === 0, 'Zeitgeber des Auftakts gestellt, Wiedergabe wartet');
    if (z) {
      uhr = z.at + Math.floor(z.ms);
      z.f();
    }
    chk(!AUF.an, 'Auftakt vorbei');
    chk(starts === 1 && S.fi === 0, 'Wiedergabe läuft an, ohne dass man tippt');
  } finally {
    Object.assign(globalThis, { setTimeout: alt.st, setInterval: alt.si, performance: alt.pf });
    if (alt.raf === undefined) delete globalThis.requestAnimationFrame;
    else globalThis.requestAnimationFrame = alt.raf;
  }
}
