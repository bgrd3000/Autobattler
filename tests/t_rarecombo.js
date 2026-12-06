/* Geheime Kombinationen seltener Einheiten (19-rare-combo.js) */
const click = (a, v) => CLICK({ target: { closest: () => ({ dataset: { a, v } }) } });
const chk = (c, m) => {
  if (!c) {
    console.log('FAIL', m);
    process.exitCode = 1;
  } else console.log('ok', m);
};
const VS = Object.keys(RCV);
chk(VS.length > 100, 'Abarten angelegt (' + VS.length + ')');
chk(VS.every(c => U[c].rsec && U[c].rare && U[c].n && U[c].hp > 0 && U[c].atk > 0 && U[c].fac === U[RCV[c].c].fac && U[c].tier === U[RCV[c].c].tier), 'Abarten: Werte, Volk und Stufe wie die Kombination');
chk(Object.keys(RARE).filter(r => U[r] && RCN[r]).length === Object.keys(RARE).filter(r => U[r]).length, 'jede seltene Einheit hat einen Beinamen');
chk(VS.filter(c => U[c].tier === 3).every(c => !Object.keys(COMBO).some(k => k.split('+').includes(c))), 'Stufe 3 kombiniert nicht weiter');
chk(VS.filter(c => RARE[RCV[c].r].k === 'fa').every(c => U[c].hp > U[RCV[c].c].hp && U[c].atk === U[RCV[c].c].atk + RUF.atk), 'Gabe Fähigkeit: mehr LP, +1 Angriff');
chk(U.bBZ_bSM && U.bBZ_bSM.dread && COMBO[ckey('bBZ', 'bSH')] === 'bBZ_bSM', 'Blutschwur-Berserker + Schildträger → geheime Schildmauer mit Grauen');
chk(VS.filter(c => RARE[RCV[c].r].k === 'ne').every(c => U[c].bd === bodyOf(RCV[c].r)), 'neue Truppengattung behält ihren Körper');
/* geheim: nicht im Baum, nicht im Hinweis eines gewöhnlichen Regiments */
chk(FK.every(f => treeCols(f).cols.flat().every(t => !U[t].rsec)), 'nicht im Einheitenbaum');
{
  click('restart');
  click('fac', 'ba');
  S.units = [];
  const sh = mk('bSH', ''),
    bz = mk('bBZ', '');
  S.units.push(sh);
  chk(!/Blutschwur/.test(cmbHint(sh)), 'Hinweis verrät die Abart nicht, solange die seltene Einheit fehlt');
  S.units.push(bz);
  chk(/Blutschwur/.test(cmbHint(sh)) && /Geheime Kombinationen/.test(cmbHint(bz)), 'mit der seltenen Einheit sichtbar');
  /* Kombinieren im Spiel */
  sh.bw = bz.bw = 1; /* bewährt (31-bewaehrt.js) */
  S.selU = [bz.uid, sh.uid];
  combineA();
  const a = S.units.find(u => u.uid === bz.uid);
  chk(a && a.t === 'bBZ_bSM' && S.units.length === 1 && /Geheim/.test(selCard(a)) && !/undefined|NaN/.test(selCard(a)), 'Kombinieren ergibt die geheime Abart');
  /* Verschmelzen mit der gewöhnlichen Kombination: bleibt Abart */
  const n = mk('bSM', '');
  S.units.push(n);
  chk(canMerge(n, a), 'Abart verschmilzt mit der gewöhnlichen Kombination');
  S.selU = [n.uid, a.uid];
  mergeA();
  const m = S.units.find(u => u.uid === n.uid);
  chk(m && m.t === 'bBZ_bSM' && m.s === 2, 'nach dem Verschmelzen Abart mit ★★');
  /* Stufe 3 */
  const p3 = Object.keys(COMBO).find(k => k.split('+').includes('bBZ_bSM'));
  chk(p3 && U[COMBO[p3]].tier === 3 && U[COMBO[p3]].rsec, 'Abart Stufe 2 → Abart Stufe 3 (' + (p3 && U[COMBO[p3]].n) + ')');
}
/* Kampf: Abarten kämpfen ohne Fehler */
{
  let bad = 0;
  for (let i = 0; i < VS.length; i += 24) {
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
  chk(!bad, 'Abarten kämpfen ohne Fehler');
}
