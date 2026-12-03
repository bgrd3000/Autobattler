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
