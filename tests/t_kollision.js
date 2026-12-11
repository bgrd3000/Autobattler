// Kollision der Regimenter (21-kollision.js, claude/kollision.md): Einbruch, Gedränge, Piken (im Spiel aus, hier eingeschaltet geprüft), Kugelbahn
{
  /* Grundstellung: Pikenabstand aus (Florens 11.12.) */
  const chk0 = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1; } else console.log('ok', m); };
  chk0(KOLL.reiter && KOLL.misch && KOLL.kugel && !KOLL.piken && nahR({ t: 'hPI', fa: 0, x: 0, y: 0 }, { x: 1, y: 0 }) === NAHR, 'im Spiel: Einbruch, Gedränge, Kugelbahn an, Pikenabstand aus');
}
const chk = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1; } else console.log('ok', m); };
{
  const m = mkMap(0); mapDims(m);
  const neu = () => (CTX = Object.assign(simCtx(m, 'klar', {}), { t: 10 }));
  const mkB = (t, side, x, y) => { const o = bu(Object.assign(mk(t), { pos: { x, y } }), side, {}); o.x = x; o.y = y; setFa(o, side ? Math.PI / 2 : -Math.PI / 2); return o; };
  const an = () => Object.assign(KOLL, { reiter: 1, misch: 1, piken: 1, kugel: 1 });

  // 1. Einbruch: Reiterei mit vollem Anlauf in Fußvolk, nicht in Speere von vorn, nicht ins Karree
  {
    an(); neu();
    const u = mkB('oHR', 0, 60, 80), t = mkB('bAX', 1, 60, 70);
    t.y = u.y - u.d / 2 - t.d / 2 - 0.5;
    CTX.us = [u, t];
    u.run = 40;
    const ev = {};
    hitMods(u, t, CTX.us, UB(u), UB(t), false, ev, 100);
    chk(u.kb && u.kb.z === t.id && ev.einb === 1, 'Reiter brechen nach vollem Anlauf ein (Tiefe ' + (u.kb ? u.kb.d.toFixed(2) : '-') + ')');
    for (let k = 0; k < 4; k++) separate(CTX.us);
    chk(satGap(u, t) < -1, 'nach dem Vorstoß stecken sie im Block (Abstand ' + satGap(u, t).toFixed(2) + ')');
    CTX.t += KOLL.kbT + KOLL.kbLos + 0.5;
    for (let k = 0; k < 4; k++) separate(CTX.us);
    chk(satGap(u, t) >= -0.2, 'nach Ablauf lösen sie sich wieder (Abstand ' + satGap(u, t).toFixed(2) + ')');
    neu();
    const u2 = mkB('oHR', 0, 60, 80), s = mkB('bSP', 1, 60, 70);
    CTX.us = [u2, s];
    u2.run = 40;
    hitMods(u2, s, CTX.us, UB(u2), UB(s), false, {}, 100);
    chk(!u2.kb, 'nicht in Speere von vorn (Lanzenwall)');
    neu();
    const u3 = mkB('oHR', 0, 60, 80), q = mkB('bAX', 1, 60, 70);
    q.fm = 'square';
    CTX.us = [u3, q];
    u3.run = 40;
    hitMods(u3, q, CTX.us, UB(u3), UB(q), false, {}, 100);
    chk(!u3.kb, 'nicht ins Karree');
    neu();
    const u4 = mkB('oHR', 0, 60, 80), t4 = mkB('bAX', 1, 60, 70);
    CTX.us = [u4, t4];
    u4.run = 18;
    hitMods(u4, t4, CTX.us, UB(u4), UB(t4), false, {}, 100);
    chk(!u4.kb, 'kurzer Anlauf: kein Einbruch');
  }

  // 2. Gedränge: Fußvolk im Nahkampf rückt mit der Zeit ineinander, höchstens KOLL.mischMax
  {
    an(); neu();
    const a = mkB('oHA', 0, 60, 80), b = mkB('eMY', 1, 60, 70);
    b.y = a.y - a.d / 2 - b.d / 2 - 0.5;
    CTX.us = [a, b];
    for (let k = 0; k < 40; k++) {
      CTX.t += DT;
      separate(CTX.us);
    }
    const g = satGap(a, b);
    chk(g < -0.6 && g >= -KOLL.mischMax - 0.1, 'nach 20 s Nahkampf ineinander (Abstand ' + g.toFixed(2) + ', höchstens ' + -KOLL.mischMax + ')');
  }

  // 3. Piken: Reichweite nach vorn, Feinde ohne Piken auf Abstand, nach der Haltezeit kommen sie heran
  {
    an(); neu();
    const p = mkB('hPI', 0, 60, 80), f = mkB('bAX', 1, 60, 70);
    f.y = p.y - p.d / 2 - f.d / 2 - 0.3;
    CTX.us = [p, f];
    chk(nahR(p, f) === KOLL.pikR && nahR(f, p) === NAHR, 'Piken stechen nach vorn auf ' + KOLL.pikR + ' Schritt, Axtkrieger auf ' + NAHR);
    /* der Feind drückt jeden Takt wieder heran (wie im Marsch auf sein Ziel); separate schiebt zurück */
    const drueck = () => { f.y = p.y - p.d / 2 - f.d / 2 - 0.3; CTX.t += DT; for (let k = 0; k < 4; k++) separate(CTX.us); };
    drueck();
    chk(Math.abs(satGap(p, f) - KOLL.pikD) < 0.1, 'Feind wird auf ' + KOLL.pikD + ' Schritt gehalten (' + satGap(p, f).toFixed(2) + ')');
    while (CTX.t < 10 + KOLL.pikHalt + 0.5) drueck();
    chk(satGap(p, f) < 0.5, 'nach ' + KOLL.pikHalt + ' s Druck kommt er heran (' + satGap(p, f).toFixed(2) + ')');
    setFa(p, Math.PI / 2); /* Rücken zum Feind */
    chk(nahR(p, f) === NAHR, 'von hinten keine längere Reichweite');
    const z = mkB('zHB', 1, 60, 60);
    chk(!pikHaelt(p, z), 'Piken halten keine Piken auf Abstand');
  }

  // 4. Kugelbahn: Ziel und Block dahinter getroffen, Schaden nach der Strecke, der Block davor bleibt unberührt
  {
    an(); neu();
    const k = mkB('zKA', 0, 60, 130), vor = mkB('bAX', 1, 60, 100), z = mkB('bSP', 1, 60, 80), hin = mkB('bAX', 1, 60, 65), seit = mkB('bAX', 1, 20, 65);
    CTX.us = [k, vor, z, hin, seit];
    const hp = o => o.hp, h0 = [vor, z, hin, seit].map(hp);
    const shoot = (tt, pierce, mult) => { const e = { k: 'shot', a: [k.x, k.y], b: [tt.x, tt.y] }; e.v = hit(k, tt, CTX.us, pierce, e, 1, mult); return e; };
    const e = kugelSchuss(k, CTX.us, z, [vor, z, hin, seit], 60, 1, shoot);
    chk(z.hp < h0[1] && hin.hp < h0[2], 'Ziel und Block dahinter getroffen');
    chk(vor.hp === h0[0] && seit.hp === h0[3], 'Block davor (überflogen) und daneben unberührt');
    chk(e.lid.length === 2 && e.lid[0][0] === z.id && e.ln.length === 4, 'Bahn für die Darstellung (ln, lid)');
    chk(kugStrecke(z, 60, 130, 0, -1)[1] - kugStrecke(z, 60, 130, 0, -1)[0] > 0 && !kugStrecke(seit, 60, 130, 0, -1), 'Strecke durch den Block nur auf der Bahn');
  }

  // 5. Alles aus: wie vorher
  {
    Object.assign(KOLL, { reiter: 0, misch: 0, piken: 0, kugel: 0 });
    neu();
    const p = mkB('hPI', 0, 60, 80), f = mkB('bAX', 1, 60, 70);
    CTX.us = [p, f];
    chk(nahR(p, f) === NAHR, 'aus: Piken mit gewöhnlicher Reichweite');
    const u = mkB('oHR', 0, 60, 80), t = mkB('bAX', 1, 60, 70);
    CTX.us = [u, t];
    u.run = 40;
    hitMods(u, t, CTX.us, UB(u), UB(t), false, {}, 100);
    chk(!u.kb, 'aus: kein Einbruch');
    Object.assign(KOLL, { reiter: 1, misch: 1, piken: 0, kugel: 1 });
  }
}
