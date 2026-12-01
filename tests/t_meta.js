/* Tross-Vorteile und General zählen nur auf dem Feld, nicht in der Reserve.
   Der Tross ist vorerst abgeschaltet (TROSS.on = false): erst das prüfen, dann für die übrigen Tests einschalten. */
{
  const ok = (c, m) => console.log((c ? 'ok ' : 'FAIL ') + m);
  newRun();
  setFac('zw');
  {
    ok(TROSS.on === false, 'Tross ist abgeschaltet');
    S.units.filter(u => !isK(u)).forEach((u, i) => (u.pos = { x: 20 + i * 12, y: GH - 30 }));
    const M = fieldMeta();
    ok(Object.keys(M).length > 0 && Object.keys(META).every(k => trossLv(M, k) === 0), 'abgeschaltet: alle Stufen 0');
    ok(!hasRecon() && !fullView() && mySide().know === 0 && mySide().b.kHp === 0 && trossHTML(M) === '', 'abgeschaltet: keine Aufklärung, kein Lagerbonus, keine Liste');
    ok(!/Tross/.test(rulesHTML()) && !/Tross/.test(abilH(U[S.units.find(u => !isK(u)).t])), 'abgeschaltet: nichts in Regeln und Einheitenkarte');
    S.units.forEach(u => !isK(u) && (u.pos = null));
    TROSS.on = true;
    ok(/Tross/.test(rulesHTML()), 'eingeschaltet: Regelabschnitt da');
  }
  const t = Object.keys(U).find(k => (U[k].meta || []).includes('morale') && !U[k].king);
  const u = mk(t, '');
  S.units.push(u);
  ok(!fieldMeta().morale, 'Zuversicht aus der Reserve zählt nicht');
  u.pos = { x: GW / 2, y: GH - 30 };
  ok(!!fieldMeta().morale, 'Zuversicht auf dem Feld zählt');
  /* angeworbener General löst den Feldhauptmann im Stab ab (wie recruit) */
  const g = Object.keys(CHR).find(c => realGen(c) && CHR[c].fac === 'zw');
  S.chr = (S.chr || []).filter(ch => !CHR[ch.c].gen);
  const v = mk(S.units.find(x => !isK(x) && x !== u).t, '');
  v.ch = { id: 999, c: g, lv: 2, q: 0 };
  S.units.push(v);
  ok(genOnField() === 0 && genRes(), 'General in der Reserve zählt nicht');
  v.pos = { x: GW / 2 - 10, y: GH - 30 };
  ok(genOnField() === CHLV && !genRes(), 'General auf dem Feld zählt mit voller Stufe');
  const fp = Object.keys(U).find(k => (U[k].meta || []).includes('fort1') && U[k].fac === 'zw');
  if (fp) {
    const w = mk(fp, '');
    w.pos = { x: GW / 2 + 10, y: GH - 30 };
    S.units.push(w);
    S.picks = 0;
    const nx = () => S.map.mods.filter(m => m.k === 'X').length,
      x0 = nx();
    autoFort();
    ok(nx() === x0 + 1, 'Pioniere auf dem Feld: 1 Gratis-Schanze');
    autoFort();
    ok(nx() === x0 + 1, 'Gratis-Schanze nur einmal je Schlacht');
  }
  /* Tross: Stufen bei 1 / 3 / 5 Regimentern */
  {
    const M = n => ({ drill: Array(n).fill('x') });
    ok([0, 1, 2, 3, 4, 5, 9].map(n => trossLv(M(n), 'drill')).join('') === '0112233', 'Tross-Stufen bei 1/3/5');
    ok(trossLv({}, 'drill') === 0 && trossLv(null, 'drill') === 0 && trossLv({ drill: 1 }, 'drill') === 0, 'Tross: leere/fremde Angaben = Stufe 0');
    ok(Object.keys(U).every(t => U[t].king || ((U[t].meta || []).length && U[t].meta.every(m => META[m]))), 'jede Einheit hat bekannte Tross-Vorteile');
    ok(Object.values(META).every(m => m.t.length === 3 && m.d && m.n), 'jeder Vorteil hat drei Stufen');
    newRun();
    setFac('he');
    const add = (k, n) => { const t = Object.keys(U).find(x => U[x].fac === 'he' && U[x].tier === 1 && (U[x].meta || []).join() === k); for (let i = 0; i < n; i++) { const u = mk(t, ''); u.pos = { x: 10 + S.units.length * 6, y: GH - 30 }; S.units.push(u); } };
    S.units = S.units.filter(isK);
    add('recon', 1);
    ok(hasRecon() && !fullView() && !mySide().know, 'Aufklärung I: nur vorderste Linie');
    add('recon', 2);
    ok(fullView() && !mySide().know, 'Aufklärung II: ganzes Heer');
    add('recon', 2);
    ok(mySide().know === 1, 'Aufklärung III: Stellungen bekannt');
    add('camp', 3);
    ok(mySide().b.kHp === 16, 'Lagerwache II: Lager +16 LP');
    const h = trossHTML(fieldMeta());
    ok(/Aufklärung III/.test(h) && /Lagerwache II/.test(h) && /3\/5/.test(h) && !/undefined|NaN/.test(h), 'Tross-Liste zeigt Stufen und Fortschritt');
    add('weather', 1);
    S.wxUsed = 0; S.step = 'deploy';
    ok(trossLv(fieldMeta(), 'weather') === 1, 'Wetterkunde I');
  }
}
