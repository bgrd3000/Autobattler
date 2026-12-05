// Kampfbericht: Schlüsselmomente, Ursachen, Laufband, Abschnitt im Schlachtbericht (42-kampfbericht.js, Florens 5.12.)
const chk = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1; } else console.log('ok', m); };
{
  const pick = f => Object.keys(U).filter(t => U[t].fac === f && !U[t].king && !U[t].cre && !U[t].rare).slice(0, 6).map(t => mk(t, ''));
  let nM = 0, nE = 0, nS = 0, okS = true, okT = true, okSort = true, okKing = true, ticker2 = true, html = true;
  for (const [a, b] of [['zw', 'or'], ['he', 'ba'], ['mb', 'de'], ['gr', 'zw']]) {
    const A = pick(a), B = pick(b), m = mkMap(1);
    place(A, 0, m); place(B, 1, m);
    const R = simulate(A, B, false, null, null, { map: m, w: 'klar' }), F = R.frames;
    const M = kbMomente(F, R), U2 = kbUrsachen(R, F);
    nM += M.length; nE += F.reduce((s, f) => s + (f.ev || []).length, 0); nS += U2.length;
    if (!(U2.length >= 1 && U2.length <= 3 && U2.every(s => /\.$/.test(s) && !/undefined|NaN/.test(s)))) okS = false;
    if (!M.every(x => (x.side === 0 || x.side === 1) && x.txt && !/undefined|NaN/.test(x.txt))) okT = false;
    if (M.some((x, i) => i && x.t < M[i - 1].t)) okSort = false;
    if (M.some(x => x.k === 'kill' && Object.values(U).some(u => u.king && x.txt.includes('Vernichtet: ' + u.n + ' ')))) okKing = false;
    const T = kbTicker(F, F.length - 1);
    if ((T.match(/class="kbz/g) || []).length > KB.ticker) ticker2 = false;
    const H = kbHTML(R, F);
    if (!/<h3>Verlauf<\/h3>/.test(H) || (H.match(/<li>/g) || []).length > KB.max) html = false;
  }
  chk(nM > 8, 'Schlüsselmomente gefunden (' + nM + ')');
  chk(nM < nE / 3, 'deutlich weniger Momente als Ereignisse – keine Einzeltreffer (' + nM + ' von ' + nE + ')');
  chk(okS, 'Ursachen: 1–3 vollständige Sätze je Schlacht (' + nS + ' Sätze)');
  chk(okT, 'Momente mit Seite und Text');
  chk(okSort, 'Momente in zeitlicher Folge');
  chk(okKing, 'das Lager erscheint nicht als „vernichtetes Regiment“');
  chk(ticker2, 'Laufband zeigt höchstens ' + KB.ticker + ' Zeilen');
  chk(html, 'Schlachtbericht: Abschnitt „Verlauf“ mit höchstens ' + KB.max + ' Momenten');
  chk(/Anmarsch/.test(kbTicker([{ t: 0, ev: [], us: [] }], 0)), 'Laufband vor dem ersten Moment: „Anmarsch …“');
  chk(kbHTML({}, []) === '' && kbUrsachen(null, []).length === 0, 'ohne Bilder: kein Abschnitt, keine Ursachen');
}
