/* Kampftext (num in 41-board.js): Zahlen werden ganz angezeigt, auch wenn Schaden oder Heilung Bruchzahlen sind */
{
  const chk = (c, m) => console.log((c ? 'ok ' : 'FAIL ') + m);
  chk(numTxt('−28.348') === '−28' && numTxt('+0.75') === '+1' && numTxt('−0.2!') === '−1!', 'Bruchzahlen gerundet, kleine Werte mindestens 1');
  chk(numTxt('−12') === '−12' && numTxt('Befehle an Schwarze Garde') === 'Befehle an Schwarze Garde' && numTxt(7) === '7', 'ganze Zahlen und Texte bleiben');
  /* Bilder einer echten Schlacht: kein angezeigter Wert mit Nachkommastellen */
  const click = (a, v) => CLICK({ target: { closest: () => ({ dataset: { a, v } }) } });
  globalThis.clearTimeout = () => 0;
  const LS = {};
  globalThis.localStorage = { getItem: k => (k in LS ? LS[k] : null), setItem: (k, v) => { LS[k] = String(v); }, removeItem: k => delete LS[k] };
  /* Kompanie (33-kompanie.js): alle Völker freigeschaltet, sonst sind Hain und Dunkelelfen gesperrt */
  if (typeof kompAllesFrei === 'function') kompAllesFrei();
  let n = 0,
    bad = [];
  for (const fac of ['gr', 'de']) {
    cfgStore({ n: 2, nb: 4, facs: FK.slice(), seat: [], army: 'T' });
    newRun();
    click('fac', fac);
    autoDraft();
    autoPlace();
    const r = battle(mySide(), aiSide(S.ai[S.ai.length - 1]), S.map, 'klar');
    for (const f of r.frames)
      for (const e of f.ev || [])
        if (typeof e.v === 'number') {
          n++;
          const t = numTxt('−' + e.v);
          if (/\d\.\d/.test(t)) bad.push(t);
        }
  }
  chk(n > 0 && !bad.length, 'Werte aus zwei Schlachten ganz angezeigt (' + n + ' Werte)' + (bad.length ? ': ' + bad.slice(0, 3).join(', ') : ''));
}
