/* Feldlager-Boni und General zählen nur auf dem Feld, nicht in der Reserve */
{
  const ok = (c, m) => console.log((c ? 'ok ' : 'FAIL ') + m);
  newRun();
  setFac('zw');
  const t = Object.keys(U).find(k => (U[k].meta || []).includes('morale') && !U[k].king);
  const u = mk(t, '');
  S.units.push(u);
  ok(!fieldMeta().morale, 'Zuversicht aus der Reserve zählt nicht');
  u.pos = { x: GW / 2, y: GH - 30 };
  ok(!!fieldMeta().morale, 'Zuversicht auf dem Feld zählt');
  const g = Object.keys(CHR).find(c => CHR[c].gen && CHR[c].fac === 'zw');
  const v = mk(S.units.find(x => !isK(x) && x !== u).t, '');
  v.ch = { id: 999, c: g, lv: 2, q: 0 };
  S.units.push(v);
  ok(genOnField() === 0 && genRes(), 'General in der Reserve zählt nicht');
  v.pos = { x: GW / 2 - 10, y: GH - 30 };
  ok(genOnField() === 2 && !genRes(), 'General auf dem Feld zählt mit Stufe 2');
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
}
