/* Stränge seltener Einheiten (19-rare-combo.js, inhalt/selten/selten-straenge.js; Florens 7.12.) */
const click = (a, v) => CLICK({ target: { closest: () => ({ dataset: { a, v } }) } });
const chk = (c, m) => {
  if (!c) {
    console.log('FAIL', m);
    process.exitCode = 1;
  } else console.log('ok', m);
};
const VS = Object.keys(RCV),
  RR = Object.keys(RARE).filter(r => U[r] && U[r].tier === 1);
chk(RR.every(r => STRANG[r] && U[strCode(r, 2)] && U[strCode(r, 3)]), 'jede seltene Einheit hat einen Strang bis Stufe 3 (' + VS.length + ' Einheiten)');
chk(VS.length === RR.length * 2, 'je Strang genau eine Einheit je Stufe');
chk(VS.every(c => U[c].rsec && U[c].rare && U[c].n && U[c].hp > 0 && U[c].atk > 0 && U[c].fac === U[RCV[c].r].fac && U[c].tier === RCV[c].s), 'Werte, Volk und Stufe');
chk(new Set(VS.map(c => U[c].n)).size === VS.length && VS.every(c => !Object.keys(U).some(t => t !== c && !U[t].rsec && U[t].n === U[c].n)), 'eigene Namen, keine Dopplung');
chk(RR.every(r => {
  const Z = STRANG[r];
  return COMBO[ckey(r, Z[1])] === strCode(r, 2) && COMBO[ckey(strCode(r, 2), Z[5])] === strCode(r, 3) && U[Z[1]].tier === 1 && U[Z[5]].tier === 2 && !U[Z[1]].rare && !U[Z[5]].rare;
}), 'Aufstieg: seltene + Stufe 1 → Stufe 2; Stufe 2 + Stufe 2 → Stufe 3');
chk(VS.filter(c => U[c].tier === 3).every(c => !Object.keys(COMBO).some(k => k.split('+').includes(c))), 'Stufe 3 kombiniert nicht weiter');
chk(VS.filter(c => U[c].tier === 3).every(c => U[c].needEl && RES[U[c].needEl]), 'Stufe 3 braucht einen Stein');
chk(VS.every(c => U[c].bd === bodyOf(RCV[c].r) && ROLE[c] === ROLE[RCV[c].r]), 'Gestalt und Rolle der seltenen Einheit');
chk(VS.every(c => Object.keys(STRANG[RCV[c].r][RCV[c].s === 2 ? 2 : 6]).every(k => U[c][k])), 'neue Fähigkeiten gesetzt');
chk(VS.every(c => abilList(U[c]).length > 2 && !/undefined|NaN/.test(abil(U[c]))), 'Einheitenkarte nennt die Fähigkeiten');
chk(RR.filter(r => RARE[r].x).every(r => Object.keys(RARE[r].x).every(k => U[strCode(r, 3)][k] !== undefined)), 'Gabe geht bis Stufe 3 mit');
/* stärker als gewöhnlich: LP mindestens wie der Schnitt gewöhnlicher Einheiten gleicher Stufe */
chk(VS.every(c => U[c].hp >= strHpMin(U[c].fac, U[c].tier) - 1), 'LP mindestens ' + STRQ.hp + ' × gewöhnlicher Schnitt');
chk(!Object.keys(U).some(t => /^[a-z][A-Z]{2}_[a-z][A-Z]{2}$/.test(t)), 'keine geheimen Abarten mehr');
/* geheim: nicht im Baum, nicht im Hinweis eines gewöhnlichen Regiments */
chk(FK.every(f => treeCols(f).cols.flat().every(t => !U[t].rsec)), 'nicht im Einheitenbaum, solange unbekannt');
{
  click('restart');
  click('fac', 'ba');
  S.units = [];
  const Z = STRANG.bBZ,
    pl = mk(Z[1], ''),
    bz = mk('bBZ', '');
  S.units.push(pl);
  chk(!new RegExp(Z[0]).test(cmbHint(pl)), 'Hinweis verrät den Strang nicht, solange die seltene Einheit fehlt');
  S.units.push(bz);
  chk(new RegExp(Z[0]).test(cmbHint(pl)) && /Eigener Strang/.test(cmbHint(bz)) && !/undefined/.test(cmbHint(bz)), 'mit der seltenen Einheit sichtbar');
  /* Kombinieren im Spiel */
  pl.s = bz.s = 2; /* ★ aus Erfahrung (31-erfahrung.js) */
  S.selU = [bz.uid, pl.uid];
  combineA();
  const a = S.units.find(u => u.uid === bz.uid);
  chk(a && a.t === 'bBZ_s2' && S.units.length === 1 && /Selten · Stufe 2/.test(selCard(a)) && !/undefined|NaN/.test(selCard(a)), 'Kombinieren ergibt Stufe 2 des Strangs (' + (a && U[a.t].n) + ')');
  chk(/Stufe 3|Kombinierbar/.test(cmbHint(a)) && new RegExp(Z[4]).test(cmbHint(a)) && !/Verschmelzen mit  /.test(cmbHint(a)), 'Hinweis nennt Stufe 3');
  chk(treeCols('ba').cols.flat().includes('bBZ_s2') && treeCols('ba').cols.flat().includes('bBZ_s3'), 'nach dem Fund im Einheitenbaum');
}
/* Kampf: Strang-Einheiten kämpfen ohne Fehler */
{
  let bad = 0;
  for (let i = 0; i < VS.length; i += 3) {
    const p = VS.slice(i, i + 3).map(t => mk(t, '')),
      q = ['bAX', 'eHO', 'zHB'].map(t => mk(t, ''));
    p.forEach((x, j) => (x.pos = { x: 10 + j * 15, y: 60 }));
    q.forEach((x, j) => (x.pos = { x: 10 + j * 15, y: 30 }));
    const K1 = Object.assign(mk('KNG'), { pos: { x: 40, y: 75 }, kr: 1, ins: [] }),
      K2 = Object.assign(mk('KNG'), { pos: { x: 40, y: 10 }, kr: 1, ins: [] });
    try {
      const z = simulate([...p, K1], [...q, K2], true);
      if (!z.out) bad++;
    } catch (e) {
      bad++;
      console.log(e.message);
    }
  }
  chk(!bad, 'alle ' + VS.length + ' Strang-Einheiten kämpfen ohne Fehler');
}
