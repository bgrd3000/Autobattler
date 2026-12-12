// Eigene Namen der Sprüche: jeder Spruch aus Kern, Beistein und Größe hat einen eigenen Namen (18-magie-namen.js, Florens 12.12.)
const chk = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1; } else console.log('ok', m); };
{
  /* alle Steinfolgen mit 1–5 Steinen aus den 14 Elementen (Reihenfolge egal) */
  const alle = [];
  const geh = (ab, k) => {
    if (k.length) alle.push(k);
    if (k.length === 5) return;
    for (let i = ab; i < ELS.length; i++) geh(i, k + ELS[i]);
  };
  geh(0, '');
  const genutzt = new Set(),
    ohne = [],
    zusammen = [];
  const NAME = {}; /* Name → erster Schlüssel */
  const doppelt = [];
  for (const raw of alle) {
    const key = essKey(raw),
      W = mgWas('s', key);
    if (!W.ok || W.art !== 'spruch') continue;
    const n = mgName(W);
    if (W.bei) {
      genutzt.add(W.kern + W.bei + W.gr);
      if (!mgSpruchN(W.kern, W.bei, W.gr)) ohne.push(key);
    }
    if (/^\S+(e|er|es|en) \S+ (der|des) /.test(n) || ELS.some(e => EL[e].beiwort && n.startsWith(EL[e].beiwort))) zusammen.push(n);
    const sig = W.kern + '|' + W.bei + '|' + W.gr;
    if (NAME[n] && NAME[n] !== sig) doppelt.push(n);
    NAME[n] = NAME[n] || sig;
  }
  chk(alle.length === 11627, 'alle ' + alle.length + ' Steinfolgen geprüft');
  chk(!ohne.length, 'jeder Spruch mit Beistein hat einen eigenen Namen' + (ohne.length ? ' – fehlt: ' + ohne.slice(0, 12).join(', ') : ''));
  chk(!zusammen.length, 'kein zusammengesetzter Name aus Beiwort des Steins' + (zusammen.length ? ': ' + zusammen.slice(0, 8).join(', ') : ''));
  chk(!doppelt.length, 'kein Name für zwei verschiedene Sprüche (' + Object.keys(NAME).length + ' Namen)' + (doppelt.length ? ' – doppelt: ' + [...new Set(doppelt)].join(', ') : ''));

  /* Tabelle passt genau: keine toten Einträge, keine Gegensätze, alle Elemente */
  const tot = [];
  for (const k in MSPRUCH)
    for (const b in MSPRUCH[k])
      MSPRUCH[k][b].forEach((n, i) => {
        if (n && !genutzt.has(k + b + (i + 2))) tot.push(k + b + (i + 2) + ' ' + n);
      });
  chk(!tot.length, 'kein Name, den kein Spruch trägt' + (tot.length ? ': ' + tot.join(', ') : ''));
  chk(Object.keys(MSPRUCH).length === ELS.length && Object.entries(MSPRUCH).every(([k, B]) => !B[k] && !Object.keys(B).some(b => mgGegen(k + b))), 'ein Block je Element, ohne sich selbst und ohne Gegensätze');

  /* andere Namen: Meistersprüche, Kern-Namen, Wesen */
  const meister = new Set(Object.keys(MEISTER).map(mgMeisterN)),
    stoss = Object.keys(NAME).filter(n => meister.has(n) && !MEISTER[NAME[n]]);
  chk(!stoss.length, 'kein Spruchname gleich einem Meisterspruch' + (stoss.length ? ': ' + stoss.join(', ') : ''));
  const wesen = new Set(Object.values(U).filter(T => T && T.cre).map(T => T.n)),
    wstoss = Object.keys(NAME).filter(n => wesen.has(n));
  chk(!wstoss.length, 'kein Spruchname gleich einem Wesen' + (wstoss.length ? ': ' + wstoss.join(', ') : ''));

  /* auch nicht gleich Tränken, Artefakten, Einheiten, Charakteren, Strategien (MKERN-Namen mitgezählt) */
  const fremd = {};
  for (const k in KZS) fremd[KZS[k].n] = 'Trank ' + k;
  for (const A of SECRET) if (A.n) fremd[A.n] = 'Artefakt';
  for (const k in U) if (U[k] && U[k].n) fremd[U[k].n] = 'Einheit ' + k;
  for (const k in CHR) if (CHR[k] && CHR[k].n) fremd[CHR[k].n] = 'Charakter ' + k;
  for (const k in STRAT) if (STRAT[k].n) fremd[STRAT[k].n] = 'Strategie ' + k;
  const eigen = new Set(Object.keys(NAME));
  for (const k in MKERN) for (const [n] of MKERN[k].namen) eigen.add(n);
  const fstoss = [...eigen].filter(n => fremd[n]).map(n => n + ' = ' + fremd[n]);
  chk(!fstoss.length, 'kein Spruchname gleich einem anderen Namen im Spiel' + (fstoss.length ? ': ' + fstoss.join(', ') : ''));

  /* Beispiel aus Florens' Rückmeldung: Licht + Wasser, zwei Steine */
  chk(mgName(mgWas('s', essKey('li'))) === 'Schneeblende', 'Licht + Wasser heißt nicht mehr „Perlender Blendstoß“: ' + mgName(mgWas('s', essKey('li'))));
}
