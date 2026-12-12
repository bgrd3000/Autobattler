// Kluger Feldherr (23-feldherr.js, claude/general-ki.md; Florens 12.12.: „Generäle schlauer, Heere reagieren besser“)
const chk = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1; } else console.log('ok', m); };
{
  const m = mkMap(0); mapDims(m);
  const neu = () => (CTX = Object.assign(simCtx(m, 'klar', { form: ['linie', 'linie'] }), { t: 10 }));
  const G = Object.keys(CHR).find(c => CHR[c].fac === 'ba' && CHR[c].rk === 3 && CHR[c].gen && !CHR[c].free);
  const fuss = Object.keys(U).find(k => U[k].fac === 'ba' && !U[k].king && laneUnit({ t: k }) && !isRanged(k));
  const schuetze = Object.keys(U).find(k => U[k].fac === 'ba' && !U[k].king && roleOf({ t: k }) === 'shoot');
  const reiter = Object.keys(U).find(k => !U[k].king && roleOf({ t: k }) === 'cav' && !isHunter({ t: k }) && !isRanged(k));
  chk(G && fuss && schuetze && reiter, 'Einheiten gefunden: ' + [G, fuss, schuetze, reiter].join(', '));
  let nid = 1;
  const mkB = (t, side, x, y, c) => {
    const u = Object.assign(mk(t), { pos: { x, y } });
    if (c) u.ch = { id: 'c' + nid++, c, lv: CHLV, q: 1 };
    const o = bu(u, side, {});
    o.x = x; o.y = y; o.lx = x;
    return o;
  };
  const stark = o => Object.assign(o, { atk: o.atk * 2, arm: (o.arm || 0) + 2, hp: o.hp * 1.5, max: o.max * 1.5 });
  const schwach = o => Object.assign(o, { atk: Math.max(1, Math.round(o.atk / 2)), hp: o.hp * 0.6, max: o.max * 0.6 });

  // 1. Kräfteverhältnis
  {
    neu();
    const a = stark(mkB(fuss, 0, 50, 100)), b = schwach(mkB(fuss, 1, 50, 40)), c = mkB(fuss, 0, 60, 100);
    chk(gkiDuell([a], b) > 1.5, `starker Block schlägt schwachen (${gkiDuell([a], b).toFixed(2)})`);
    chk(gkiDuell([b], a) < 0.7, `schwacher verliert gegen starken (${gkiDuell([b], a).toFixed(2)})`);
    chk(gkiDuell([a, c], b) > gkiDuell([a], b), 'zwei auf einen sind stärker als einer');
  }

  // 2. Plan: Reserve hinten in der Mitte, Rest in der Linie
  {
    neu();
    const gen = mkB(fuss, 0, 120, 118, G);
    const L = [20, 40, 60, 80, 100].map(x => mkB(fuss, 0, x, 120)), hinten = mkB(fuss, 0, 62, 140);
    const foe = mkB(fuss, 1, 60, 30);
    const us = (CTX.us = [gen, ...L, hinten, foe]);
    cmdInit(us);
    CTX.V[0].add(foe.id);
    commandTick(us, []);
    CTX.t = CTX.cmd[0].due + 0.01;
    commandTick(us, []);
    chk(hinten.task && hinten.task.k === 'res', 'hinterstes Regiment in der Mitte wird Reserve: ' + (hinten.task && hinten.task.k));
    chk(L.every(o => o.task && o.task.k !== 'res'), 'die Linie bleibt Linie');
    chk(TASKN.res && TASKG.res, 'Reserve hat Namen und Zeichen');
    /* Reserve bleibt hinter der Front und läuft nicht mit der Linie */
    CTX.t = hinten.task.at + 0.1;
    const g = taskGoal(hinten, us.filter(o => o.side === 1));
    chk(g && (g.stay || g.y > frontY(0, us)), 'Reserve-Ziel liegt hinter der eigenen Front');
    chk(lineGo(hinten, [foe]) === null, 'Reserve marschiert nicht mit der Linie mit');

    // 3. Krise: ein Regiment unterliegt im Nahkampf → die Reserve hilft
    const b = L[1], f2 = stark(mkB(fuss, 1, b.x, b.y - 30));
    while (gapAB(b, f2) > 1) f2.y += 0.5;
    us.push(f2);
    CTX.V[0].add(f2.id);
    b.pin = true; b.hp = b.max * 0.3;
    f2.pin = true;
    chk(gkiKrisen(us.filter(o => o.side === 0 && !U[o.t].king), [foe, f2]).some(k => k.a === b), 'Krise erkannt');
    plan(us, 0, []);
    chk(hinten.task.k === 'hilf' && hinten.task.tid === f2.id, 'Reserve eilt zu Hilfe: ' + hinten.task.k);
  }

  // 4. Drohung: Reiter frei auf die Schützen → Speer/Linie fängt ab, aber nur wer gewachsen ist
  {
    neu();
    const gen = mkB(fuss, 0, 60, 150, G), sch = mkB(schuetze, 0, 60, 130), fl = stark(mkB(fuss, 0, 95, 128)),
      ln = mkB(fuss, 0, 30, 100), rt = mkB(reiter, 1, 70, 105), foe = mkB(fuss, 1, 30, 40);
    const us = (CTX.us = [gen, sch, fl, ln, rt, foe]);
    cmdInit(us);
    CTX.V[0].add(rt.id); CTX.V[0].add(foe.id);
    const d = gkiDrohungen(us.filter(o => o.side === 0 && !U[o.t].king), [rt, foe]);
    chk(d.length === 1 && d[0].f === rt && d[0].z === sch, 'Reiter auf dem Weg zu den Schützen erkannt');
    commandTick(us, []);
    CTX.t = CTX.cmd[0].due + 0.01;
    commandTick(us, []);
    chk(fl.task && fl.task.k === 'abw' && fl.task.tid === rt.id, 'freies starkes Regiment fängt ab: ' + (fl.task && fl.task.k));
    CTX.t = fl.task.at + 0.1;
    const g = taskGoal(fl, [rt, foe]);
    chk(g && g.id == null && dist(g, sch) < dist(rt, sch), 'Abfänger stellt sich zwischen Reiter und Schützen');
  }

  // 5. Paarung: der starke Block zieht vor den schwachen Gegner statt in die Elite, niemand kreuzt
  {
    neu();
    const gen = mkB(fuss, 0, 60, 150, G), a = mkB(fuss, 0, 30, 120), b = stark(mkB(fuss, 0, 80, 120));
    const e0 = mkB(fuss, 1, 30, 40), e1 = schwach(mkB(fuss, 1, 60, 40)), e2 = stark(stark(mkB(fuss, 1, 85, 40)));
    const us = (CTX.us = [gen, a, b, e0, e1, e2]);
    cmdInit(us);
    [a, b].forEach(o => (o.inCmd = true, o.task = { k: 'line', tid: e1.id, at: 0, t0: 0 }));
    const lx0 = [a.lx, b.lx];
    gkiPaarung([a, b], [e0, e1, e2]);
    chk(Math.abs(b.lx - e1.x) < 4 && Math.abs(a.lx - e0.x) < 4, `starker Block zieht vor den schwachen Gegner (Spur ${lx0[1]} → ${b.lx.toFixed(0)}), der andere bleibt (${a.lx.toFixed(0)})`);
    chk(a.lx < b.lx && Math.abs(b.lx - lx0[1]) <= GKI.paarMax, 'Reihenfolge bleibt, höchstens GKI.paarMax seitwärts');
    GKI.paar = 0;
    a.lx = lx0[0]; b.lx = lx0[1];
    gkiPaarung([a, b], [e0, e1, e2]);
    chk(a.lx === lx0[0] && b.lx === lx0[1], 'GKI.paar = 0: Spuren bleiben');
    GKI.paar = 1;
  }

  // 6. Schalter aus: plan wie vorher
  {
    neu();
    GKI.on = 0;
    const gen = mkB(fuss, 0, 60, 150, G), L = [20, 40, 60, 80, 100, 62].map((x, i) => mkB(fuss, 0, x, i === 5 ? 140 : 120)), foe = mkB(fuss, 1, 60, 30);
    const us = (CTX.us = [gen, ...L, foe]);
    cmdInit(us);
    CTX.V[0].add(foe.id);
    plan(us, 0, []);
    chk(L.every(o => !o.task || o.task.k !== 'res'), 'GKI aus: keine Reserve');
    GKI.on = 1;
  }
}
