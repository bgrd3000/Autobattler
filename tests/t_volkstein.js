/* Stufe 3 der neuen Völker braucht einen Element-Stein (needEl, 19-volk.js): Paar-Liste nennt ihn und sperrt ohne Stein,
   Kombinieren verbraucht ihn. Hain: Dunkelheit statt Tod (Florens, 2.12.) */
{
  const chk = (c, m) => console.log((c ? 'ok ' : 'FAIL ') + m);
  const click = (a, v) => CLICK({ target: { closest: () => ({ dataset: { a, v } }) } });
  globalThis.clearTimeout = () => 0;
  const LS = {};
  globalThis.localStorage = { getItem: k => (k in LS ? LS[k] : null), setItem: (k, v) => { LS[k] = String(v); }, removeItem: k => delete LS[k] };
  chk(U.gWJ.needEl === 'D' && U.gUR.needEl === 'D', 'Wilder Jäger und Uralter brauchen einen Dunkelheit-Stein');
  chk(U.gWK.needEl === 'I' && U.gEJ.needEl === 'I' && U.rKT.needEl === 'R' && U.rMH.needEl === 'R', 'Wiederkehr und Ewige Jagd: Wasser; Krötenthron und Moorhydra: Erde');
  chk(Object.keys(U).every(k => !U[k].needEl || ESK.includes(U[k].needEl)), 'nur Grundsteine verlangt (kommen im Draft häufig)');
  chk(Object.keys(U).every(k => !U[k].needEl || RES[U[k].needEl]), 'jeder verlangte Stein existiert');
  cfgStore({ n: 2, nb: 4, facs: FK.slice(), seat: [], army: 'T' });
  newRun();
  click('fac', 'gr');
  autoDraft();
  S.phase = 'build';
  S.units = S.units.filter(isK);
  S.stash = [];
  const a = mk('gRR', ''),
    b = mk('gFJ', '');
  a.s = b.s = 2; /* ★ aus Erfahrung (31-erfahrung.js) */
  S.units.push(a, b);
  const line = () => buildOpts({}, armyPairs()).find(x => /Wilde Jäger/.test(x)) || '';
  chk(/ disabled/.test(line()) && /Dunkelheit-Stein/.test(line()) && /fehlt/.test(line()), 'Paar-Liste ohne Stein: gesperrt, nennt den Stein');
  click('pku', 'c' + a.uid + ',' + b.uid);
  chk(S.units.some(u => u.t === 'gRR'), 'ohne Stein wird nicht kombiniert');
  take({ type: 'st', k: 'D', q: 1 });
  chk(!/ disabled/.test(line()) && !/fehlt/.test(line()), 'Paar-Liste mit Stein: frei');
  click('pku', 'c' + a.uid + ',' + b.uid);
  chk(S.units.some(u => u.t === 'gWJ') && !S.stash.some(s => s.type === 'st' && s.k === 'D'), 'mit Stein: Wilder Jäger, Stein verbraucht');
  { const h = rulesHTML(); chk(/Dunkelheit-Stein/.test(h) && /Wasser-Stein/.test(h) && /Erde-Stein/.test(h) && !/Tiefe-Stein|Leben-Stein\. <i>/.test(h), 'Regeltext nennt Dunkelheit, Wasser, Erde'); }
}
