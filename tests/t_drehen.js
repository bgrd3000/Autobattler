const chk=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok',m)};
// Drehen (21-combat.js, TURN): Schwenken mit Höchsttempo, Drehen auf der Stelle langsamer, Wende um 90°/180° schneller;
// bei 90° wird die Flanke zur Front (Wende-Kolonne), zurück in die Linie durch Umformen im Stand
{
  const m = mkMap(0); mapDims(m);
  const R = baked(m);
  /* trockene, freie Stelle in der Feldmitte suchen */
  let P = null;
  for (let r = 0; r < 40 && !P; r += 2)
    for (let k = 0; k < 16 && !P; k++) {
      const x = GW / 2 + Math.cos(k / 2.55) * r, y = GH / 2 + Math.sin(k / 2.55) * r;
      if ([[0, 0], [12, 0], [-12, 0], [0, 12], [0, -12]].every(([a, b]) => canStand('foot', x + a, y + b) && dR(R, x + a, y + b) < 0.05)) P = { x, y };
    }
  chk(!!P, 'freie Stelle gefunden auf ' + m.n);
  const reg = (t, foe) => {
    CTX = { R, t: 10, us: [], ev: [] };
    const u = bu(Object.assign(mk(t), { pos: { x: P.x, y: P.y } }), 0, {});
    u.x = P.x; u.y = P.y; setFa(u, -Math.PI / 2); updForm(u);
    CTX.us.push(u);
    if (foe) {
      const f = bu(Object.assign(mk('oBW'), { pos: { x: P.x, y: P.y - 14 } }), 1, {});
      f.x = P.x; f.y = P.y - 14; CTX.us.push(f);
    }
    return u;
  };
  /* dreht, bis der Blick erreicht ist; liefert die Zeit in s (höchstens 30 s) */
  const turn = (u, a, nw) => {
    const t0 = CTX.t;
    for (let k = 0; k < 30 / DT; k++) {
      CTX.t += DT;
      turnTo(u, a, nw);
      if (!u.rfT && angD(u.fa, a) < 0.03) break;
    }
    return CTX.t - t0;
  };
  const T = 'bAX';
  /* 180°: Kehrt in fester Zeit, Breite bleibt */
  for (const nw of [true, false]) {
    const u = reg(T), w0 = u.w, dt = drillT(u);
    const s = turn(u, Math.PI / 2, nw);
    /* seit 21-bewegung.js: Wende erst, wenn sie BEWX.drehHalt s lang gefragt ist (in der Zeit schwenkt der Block schon an) */
    chk(s <= dt + BEWX.drehHalt + DT * 4 + 1e-9 && u.w === w0 && !u.col, (nw ? 'auf der Stelle' : 'schwenkend') + ' 180°: Kehrt in ' + s.toFixed(1) + ' s (Wende ' + dt.toFixed(1) + ' s), Breite bleibt ' + w0.toFixed(1));
  }
  /* 90° auf der Stelle: Flanke wird Front (Wende-Kolonne, schmal und tief) */
  {
    const u = reg(T), w0 = u.w, d0 = u.d;
    const s = turn(u, 0, true);
    chk(u.qcol && u.col && u.w < w0 && u.d > d0, '90° auf der Stelle: Wende in ' + s.toFixed(1) + ' s, Kolonne ' + w0.toFixed(1) + '×' + d0.toFixed(1) + ' → ' + u.w.toFixed(1) + '×' + u.d.toFixed(1));
    /* noch eine 90°-Wende in dieselbe Richtung: wieder Linie */
    CTX.t += 10;
    turn(u, Math.PI / 2, true);
    chk(!u.qcol && !u.col && Math.abs(u.w - w0) < 0.01, 'zweite 90°-Wende: wieder Linie, Breite ' + u.w.toFixed(1));
    /* Wende-Kolonne zurück in die Linie: Umformen im Stand */
    CTX.t += 10;
    turn(u, Math.PI, true);
    const rt = refT(u), t0 = CTX.t;
    qcolBack(u);
    while (u.rfT && CTX.t - t0 < 30) { CTX.t += DT; actStatus(u, CTX.us, UB(u), CTX.t); }
    chk(!u.col && Math.abs(u.w - w0) < 0.01 && Math.abs(CTX.t - t0 - rt) < DT * 2, 'Umformen zurück in die Linie in ' + (CTX.t - t0).toFixed(1) + ' s (Soll ' + rt.toFixed(1) + ' s)');
  }
  /* im Marsch (Schwenken) keine 90°-Wende: keine Kolonne */
  {
    const u = reg(T);
    turn(u, 0, false);
    chk(!u.col && !u.qcol, '90° im Marsch: geschwenkt, keine Wende-Kolonne');
  }
  /* kleiner Winkel: Schwenken, äußere Ecke höchstens mit Höchsttempo; auf der Stelle langsamer */
  {
    const u = reg(T), sp = u.spd * spF(u);
    let maxV = 0;
    for (let k = 0; k < 40; k++) {
      const fa0 = u.fa;
      CTX.t += DT;
      turnTo(u, -Math.PI / 2 + 0.6, false);
      maxV = Math.max(maxV, (angD(u.fa, fa0) * u.w) / DT);
    }
    chk(maxV <= sp + 1e-6 && !u.rfT, 'Schwenken 34°: äußere Ecke ' + maxV.toFixed(2) + ' ≤ Höchsttempo ' + sp.toFixed(2) + ' Schritt/s, keine Wende');
    const a = reg(T), b = reg(T);
    CTX.us = [a];
    const sw = turn(a, -Math.PI / 2 + 0.6, false);
    CTX.us = [b];
    const st = turn(b, -Math.PI / 2 + 0.6, true);
    chk(st > sw, '34°: auf der Stelle ' + st.toFixed(1) + ' s langsamer als Schwenken ' + sw.toFixed(1) + ' s');
  }
  /* Disziplin: wirkt auf die Wende, nicht aufs Schwenken */
  {
    const a = reg(T), b = reg(T);
    a.dis = 2; b.dis = 9;
    const ka = wheelStep(a) / wheelStep(a, 1), kb = wheelStep(b) / wheelStep(b, 1);
    chk(drillT(a) > drillT(b) && ka < kb && kb <= 1, 'Disziplin 2/9: Wende ' + drillT(a).toFixed(1) + '/' + drillT(b).toFixed(1) + ' s, Schwenken mit ' + Math.round(ka * 100) + '/' + Math.round(kb * 100) + ' % des Höchsttempos');
  }
  /* nahe am Feind keine 90°-Wende (keine Kolonne), Kehrt bleibt erlaubt */
  {
    const u = reg(T, true);
    turn(u, 0, true);
    chk(!u.col, 'Feind 14 Schritt entfernt: keine Wende-Kolonne');
  }
  /* Nahkampf: Gegner seitlich – das Regiment wendet sich ihm zu, die Flanke wird zur Front */
  {
    const u = reg(T);
    const f = bu(Object.assign(mk('oBW'), { pos: { x: P.x, y: P.y } }), 1, {});
    f.x = u.x + u.w / 2 + f.d / 2 + 0.3; f.y = u.y; setFa(f, Math.PI); CTX.us.push(f);
    const us = CTX.us;
    CTX = Object.assign(simCtx(m, 'klar', {}), { t: 10, us });
    for (let k = 0; k < 12 && !u.qcol; k++) {
      CTX.t += DT; computeV(us); CTX.ev = [];
      if (u.rfT && CTX.t >= u.rfT) actStatus(u, us, UB(u), CTX.t); /* nur das Ende der Wende, nicht den Rest des Zugs */
      else act(u, us, CTX.ev);
    }
    chk(u.qcol && angD(u.fa, 0) < 0.3, 'Nahkampf, Gegner seitlich: Wende zur Flanke, Kolonne ' + u.w.toFixed(1) + '×' + u.d.toFixed(1) + ', Blick ' + Math.round(u.fa * 57.3) + '°');
  }
  /* Schalter aus: Verhalten bis 0.19 (keine Kolonne) */
  {
    TURN.on = 0;
    const u = reg(T);
    turn(u, 0, true);
    chk(!u.col, 'TURN.on = 0: keine Wende-Kolonne');
    TURN.on = 1;
  }
}
