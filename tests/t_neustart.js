/* Neustart im selben Fenster: ein Feldzug verläuft mit derselben Saat genauso, auch wenn vorher schon einer lief.
   Früher zog das Zeichnen (Versatz der Figuren, Fahnentakt, Effekte, Zurufe) aus Math.random – beim zweiten Mal waren
   die Figuren schon angelegt, es wurde weniger gezogen, und der Spielzufall verschob sich (Schlachten, Draft, KI).
   Jetzt hat das Aussehen einen eigenen Strom (zufallBild, 01-util.js). */
const chk = (c, m) => {
  if (!c) {
    console.log('FAIL', m);
    process.exitCode = 1;
  } else console.log('ok', m);
};
const R0 = Math.random,
  saat = s => {
    let a = s >>> 0;
    Math.random = () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  },
  klick = (a, v) => CLICK({ target: { closest: () => ({ dataset: { a, v } }) } });
/* ein kurzer Feldzug wie in tools/balance.js; Ergebnis: Verlauf als Text */
const feldzug = (s, fac, runden) => {
  saat(s);
  klick('restart');
  klick('fac', fac);
  const L = [];
  for (let r = 0; r < runden && S.phase !== 'over'; r++) {
    if (S.picks > 0) klick('autoD');
    klick('go', 'deploy');
    klick('autoP');
    klick('council');
    klick('fight');
    klick('skip');
    L.push([S.round, S.res && S.res.out, S.stash.length, S.ai.map(a => (a.army || []).map(u => u.t).join('.')).join('|')].join(' '));
    if (S.tab && S.tab['']) S.tab[''].l = 0;
    klick('next');
    if (S.phase === 'route') klick('route' + S.ropts[0]);
  }
  L.push('Zufall danach ' + Math.random().toFixed(9));
  return L.join('\n');
};
const erst = feldzug(4711, 'he', 3);
feldzug(99, 'or', 2); /* ein anderer Feldzug dazwischen: Figuren, Fahnen, Karten schon gezeichnet */
const wieder = feldzug(4711, 'he', 3);
chk(erst.split('\n').length >= 3, 'Feldzug läuft drei Runden');
chk(erst === wieder, 'gleiche Saat nach Neustart im selben Fenster → gleicher Verlauf');
if (erst !== wieder) console.log(erst + '\n--- nach Neustart ---\n' + wieder);
/* das Aussehen zieht nicht aus dem Spielzufall */
saat(7);
const vor = Math.random();
saat(7);
for (let i = 0; i < 50; i++) zufallBild();
chk(Math.random() === vor, 'zufallBild verschiebt Math.random nicht');
Math.random = R0;
