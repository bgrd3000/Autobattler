// Figuren bei einer Wende (48-gfx-wende.js): dreht ein Block um 90°, bleiben die Figuren nahe an ihrer Lage,
// statt quer durch den Block zu laufen; ohne Drehung bleibt die alte Zuordnung (Figur i auf Platz i)
const chk = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1; } else console.log('ok', m); };
{
  const o = { k: 'T1', fm: '', x: 50, y: 50, w: 16, d: 4, f: 8, rk: 3 },
    n = 24,
    g = fmGrid(o, n);
  const offA = (a, oo) => j => {
    const [cx, cy] = fmSlot(oo.fm, j, n, g.f, g.rk),
      lx = cx * g.cw - oo.w / 2,
      ly = cy * g.chh - oo.d / 2;
    return [lx * Math.cos(a) - ly * Math.sin(a), lx * Math.sin(a) + ly * Math.cos(a)];
  };
  GW_ST.clear();
  GU.M.clear();
  /* erstes Bild: Figuren auf ihren Plätzen */
  const a0 = 0;
  chk(!guPerm(o, n, a0, offA(a0, o)).P, 'erstes Bild: alte Zuordnung');
  for (let i = 0; i < n; i++) {
    const [x, y] = offA(a0, o)(i);
    GU.M.set(o.k + '|' + i, { tx: o.x + x, ty: o.y + y });
  }
  chk(!guPerm(o, n, a0 + 0.1, offA(a0 + 0.1, o)).P, 'kleine Drehung: alte Zuordnung');
  /* Wende um 90° auf der Stelle (Wende-Kolonne: Breite und Tiefe getauscht) */
  const a1 = a0 + Math.PI / 2,
    o2 = { ...o, w: 4, d: 16 },
    g2 = fmGrid(o2, n),
    off2 = j => {
      const [cx, cy] = fmSlot(o2.fm, j, n, g2.f, g2.rk),
        lx = cx * g2.cw - o2.w / 2,
        ly = cy * g2.chh - o2.d / 2;
      return [lx * Math.cos(a1) - ly * Math.sin(a1), lx * Math.sin(a1) + ly * Math.cos(a1)];
    };
  const r = guPerm(o2, n, a1, off2);
  chk(r.turn && r.P && new Set(r.P).size === n, 'Wende: neue Zuordnung, jeder Platz genau einmal');
  let dNeu = 0,
    dAlt = 0;
  for (let i = 0; i < n; i++) {
    const m = GU.M.get(o.k + '|' + i),
      pN = off2(r.P[i]),
      pA = off2(i);
    dNeu += Math.hypot(o.x + pN[0] - m.tx, o.y + pN[1] - m.ty);
    dAlt += Math.hypot(o.x + pA[0] - m.tx, o.y + pA[1] - m.ty);
  }
  chk(dNeu < dAlt * 0.35, `Wende: Figuren gehen im Mittel ${(dNeu / n).toFixed(1)} statt ${(dAlt / n).toFixed(1)} Schritt`);
  GW_ST.clear();
  GU.M.clear();
  /* Umformen: Figuren laufen in ihrem Tempo (guWalkDu) */
  const t0 = Object.keys(U).find(k => U[k].cls === 'foot' && U[k].spd),
    sp = U[t0].spd * DT,
    ob = { k: 'T2', t: t0, fm: '', x: 50, y: 50, w: 16, d: 4, f: 8, rk: 3 };
  guPerm(ob, 24, 0, () => [0, 0]);
  const r2 = guPerm({ ...ob, w: 24, d: 2, f: 12, rk: 2 }, 24, 0, () => [0, 0]);
  chk(r2.walk, 'Glieder geändert: Laufen an');
  const m = { fx: 0, fy: 0, tx: sp * 4, ty: 0 };
  const du = guWalkDu(m, ob, 500, 500, true, 0);
  chk(du > 500 * 3.4 && du < 500 * 4, `Weg von 4 Bildern Marsch dauert ${(du / 500).toFixed(2)} Bilder`);
  chk(guWalkDu({ fx: 0, fy: 0, tx: sp * 0.8, ty: 0 }, ob, 500, 500, true, 0) === 500, 'kurzer Weg: Bilddauer bleibt');
  chk(guWalkDu(m, ob, 500, 500, false, 0) < du * 0.6, 'ohne Umformen nur weite Grenze');
  chk(guWalkDu(m, ob, 500, 500, true, sp * 4) === 500, 'Block läuft schneller (Sturm): Figuren folgen ohne Verzug');
  let r3;
  for (let i = 0; i < GWX.rfN + 1; i++) r3 = guPerm({ ...ob, w: 24, d: 2, f: 12, rk: 2 }, 24, 0, () => [0, 0]);
  chk(!r3.walk, 'nach rfN Bildern ohne Änderung: wieder normal');
  GW_ST.clear();
}

/* Verluste (Florens, 3.12., 18:44): es fallen die Figuren aus dem letzten Glied, die übrigen bleiben stehen */
{
  GW_ST.clear();
  GU.M.clear();
  const o = { k: 'T3', fm: '', x: 50, y: 50, w: 16, d: 6, f: 8, rk: 3 };
  const pos = (oo, n, a, P) => i => {
    const g = fmGrid(oo, n),
      [cx, cy] = guSlot(oo.fm, P ? P[i] : i, n, g.f, g.rk),
      lx = cx * g.cw - oo.w / 2,
      ly = cy * g.chh - oo.d / 2;
    return [oo.x + lx * Math.cos(a) - ly * Math.sin(a), oo.y + lx * Math.sin(a) + ly * Math.cos(a), cy];
  };
  const off = (oo, n, a) => j => {
    const p = pos(oo, n, a, null)(j);
    return [p[0] - oo.x, p[1] - oo.y];
  };
  /* Figuren an die Stelle setzen, die gfxModels ihnen gäbe */
  const place = (oo, n, a, r) => {
    for (let i = 0; i < n; i++) {
      const [x, y] = pos(oo, n, a, r.P)(i);
      GU.M.set(guKey(oo, r.ids, i), { tx: x, ty: y });
    }
  };
  let r = guPerm(o, 24, 0, off(o, 24, 0));
  place(o, 24, 0, r);
  const vor = new Map([...GU.M].map(([k, m]) => [k, { ...m }]));
  r = guPerm(o, 21, 0, off(o, 21, 0));
  const keys = Array.from({ length: 21 }, (_, i) => guKey(o, r.ids, i)),
    weg = [...vor.keys()].filter(k => !keys.includes(k));
  chk(weg.length === 3 && weg.every(k => vor.get(k).ty === Math.max(...[...vor.values()].map(m => m.ty))), 'drei Verluste: alle aus dem letzten Glied');
  /* wer bleibt, steht noch da, wo er stand (vorderste Glieder unverändert, Tiefe des Blocks gleich) */
  let still = 0;
  keys.forEach((k, i) => {
    const [x, y] = pos(o, 21, 0, r.P)(i),
      m = vor.get(k);
    if (Math.hypot(x - m.tx, y - m.ty) < 0.01) still++;
  });
  chk(still === 21, `nach den Verlusten stehen ${still}/21 Figuren auf ihrem alten Platz`);
  place(o, 21, 0, r);
  /* ein weiterer fällt: im unvollständigen letzten Glied der äußerste, niemand rückt zur Seite */
  const vor2 = new Map([...GU.M].map(([k, m]) => [k, { ...m }]));
  r = guPerm(o, 20, 0, off(o, 20, 0));
  let still2 = 0;
  for (let i = 0; i < 20; i++) {
    const [x, y] = pos(o, 20, 0, r.P)(i),
      m = vor2.get(guKey(o, r.ids, i));
    if (m && Math.hypot(x - m.tx, y - m.ty) < 0.01) still2++;
  }
  chk(still2 === 20, `letztes Glied lückenhaft: ${still2}/20 bleiben stehen`);
  /* nach einer Wende fallen die, die jetzt hinten stehen */
  place(o, 20, 0, r);
  const a1 = Math.PI,
    o2 = { ...o };
  r = guPerm(o2, 20, a1, off(o2, 20, a1));
  chk(r.turn, 'Kehrt erkannt');
  place(o2, 20, a1, r);
  const nachW = new Map([...GU.M].map(([k, m]) => [k, { ...m }]));
  const rW = r,
    ki = Array.from({ length: 20 }, (_, i) => guKey(o2, rW.ids, i)),
    tief = k => pos(o2, 20, a1, rW.P)(ki.indexOf(k))[2];
  r = guPerm(o2, 16, a1, off(o2, 16, a1));
  const k16 = Array.from({ length: 16 }, (_, i) => guKey(o2, r.ids, i)),
    weg2 = ki.filter(k => !k16.includes(k));
  chk(weg2.length === 4 && weg2.every(k => tief(k) === Math.max(...ki.map(tief))), 'nach der Kehrtwende: Verluste aus dem (neuen) letzten Glied');
  chk(nachW.size >= 20, 'Figuren gezählt');
  /* Zugang (Heilung, Verstärkung): neue Figuren mit neuen Schlüsseln, alte behalten ihre */
  const r5 = guPerm(o2, 18, a1, off(o2, 18, a1)),
    k18 = Array.from({ length: 18 }, (_, i) => guKey(o2, r5.ids, i));
  chk(k16.every(k => k18.includes(k)) && new Set(k18).size === 18, 'Zugang: alte Figuren bleiben, zwei neue');
  GW_ST.clear();
  GU.M.clear();
}
