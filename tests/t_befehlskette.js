// Befehlskette über Offiziere (22-befehlskette.js, claude/befehlskette.md; Florens 12.12.: „Ja, Befehlskette bauen“)
const chk = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1; } else console.log('ok', m); };
{
  const m = mkMap(0); mapDims(m);
  const neu = () => (CTX = Object.assign(simCtx(m, 'klar', { form: ['linie', 'linie'] }), { t: 10 }));
  /* Charaktere aus den Barbaren: General, Held (Rang 2), Unteroffizier (Rang 1) */
  const chOf = (rk, gen) => Object.keys(CHR).find(c => CHR[c].fac === 'ba' && CHR[c].rk === rk && !!CHR[c].gen === gen && !CHR[c].free);
  const G = chOf(3, true), H2 = chOf(2, false), H1 = chOf(1, false);
  chk(G && H2 && H1, 'Charaktere gefunden: ' + [G, H2, H1].join(', '));
  let nid = 1;
  const mkB = (t, side, x, y, c) => {
    const u = Object.assign(mk(t), { pos: { x, y } });
    if (c) u.ch = { id: 'c' + nid++, c, lv: CHLV, q: 1 };
    const o = bu(u, side, {});
    o.x = x; o.y = y;
    return o;
  };
  const alt = (f, u) => 0.3 + dist(f, u) / (60 * (f.lv || 1));

  // 1. Laufzeiten: Offizier gibt im Umkreis schnell weiter, Melder ist langsam
  {
    neu();
    const gen = mkB('bAX', 0, 60, 140, G), off = mkB('bAX', 0, 60, 40, H2),
      nah = mkB('bAX', 0, 66, 34), fern = mkB('bAX', 0, 8, 60), bei = mkB('bAX', 0, 70, 132);
    const us = (CTX.us = [gen, off, nah, fern, bei]);
    const cms = commanders(us, 0), f = befFuehrer(us, 0, cms);
    chk(f && f.id === gen.id && !f.nf, 'der General führt');
    const wN = befWeg(f, cms, nah, us), wF = befWeg(f, cms, fern, us), wO = befWeg(f, cms, off, us), wB = befWeg(f, cms, bei, us);
    chk(wN.via === off.id, 'Regiment beim Offizier bekommt den Befehl über ihn');
    chk(wN.dt < alt(f, nah) * 0.7, `über den Offizier schneller als früher (${wN.dt.toFixed(2)} s statt ${alt(f, nah).toFixed(2)} s)`);
    chk(wO.via === off.id && wO.dt < wN.dt, `der Offizier selbst hat ihn zuerst (${wO.dt.toFixed(2)} s)`);
    chk(wF.via === null && wF.dt > wN.dt * 1.5, `ohne Offizier: Melder, deutlich langsamer (${wF.dt.toFixed(2)} s)`);
    chk(wB.via === null && wB.dt < 0.5, `im Radius des Generals: Zuruf (${wB.dt.toFixed(2)} s)`);
    BEFK.on = 0;
    const wAlt = befWeg(f, cms, nah, us);
    BEFK.on = 1;
    chk(Math.abs(wAlt.dt - alt(f, nah)) < 1e-9 && wAlt.via === null, 'BEFK aus: Laufzeit wie früher');
  }

  // 2. Nachfolge: fällt der General, übernimmt der ranghöchste Offizier
  {
    neu();
    const gen = mkB('bAX', 0, 60, 140, G), held = mkB('bAX', 0, 30, 60, H2), uo = mkB('bAX', 0, 90, 60, H1),
      foe = mkB('bAX', 1, 60, 20), camp = mkB(Object.keys(U).find(k => U[k].king && U[k].fac === 'ba') || 'bAX', 0, 60, 148);
    const us = (CTX.us = [gen, held, uo, foe, camp]);
    cmdInit(us);
    chk(CTX.cmd[0].gen && CTX.cmd[0].genA, 'Seite 0 hat einen General');
    CTX.V[0].add(foe.id);
    const ev = [];
    commandTick(us, ev);
    CTX.t = CTX.cmd[0].due + 0.01;
    commandTick(us, ev);
    chk(CTX.cmd[0].had && held.task, 'erster Plan steht');
    /* der Held des Generals fällt, sein Regiment lebt weiter */
    gen.chHP = 0;
    chk(!commanders(us, 0).some(c => c.id === gen.id), 'gefallener Held führt nicht mehr');
    CTX.t += 0.5;
    commandTick(us, ev);
    const e = ev.find(x => x.k === 'plan' && x.w === 'gen');
    chk(CTX.cmd[0].gen && CTX.cmd[0].lead === held.id, 'der Held (Rang 2) übernimmt, nicht der Unteroffizier');
    chk(e && e.c === H2 && e.id === held.id, 'Kampflog: General gefallen, Nachfolger genannt');
    chk(/übernimmt den Befehl/.test(evTxt(e)), 'Text: ' + evTxt(e));
    chk(Math.abs(CTX.cmd[0].due - (CTX.t + BEFK.uebergabe)) < 1e-9, `neuer Plan nach ${BEFK.uebergabe} s Übergabe`);
    chk(chainRoot(us, 0) && chainRoot(us, 0).o === held && chainRoot(us, 0).aura === 0, 'Nachfolger hält die Kette, ohne Aura');
    held.task = null;
    CTX.t = CTX.cmd[0].due + 0.01;
    commandTick(us, ev);
    chk(held.task && uo.task, 'der Nachfolger gibt neue Befehle');
    /* auch der Nachfolger fällt: der nächste übernimmt */
    held.hp = 0;
    CTX.t += 0.5;
    commandTick(us, ev);
    const e2 = ev.find(x => x.k === 'plan' && x.w === 'nf');
    chk(CTX.cmd[0].lead === uo.id && e2 && e2.c === H1, 'fällt auch er, übernimmt der Unteroffizier');
    chk(/übernimmt den Befehl/.test(evTxt(e2)) && !/General/.test(evTxt(e2)), 'Text: ' + evTxt(e2));
    /* niemand mehr: die letzten Befehle gelten weiter */
    uo.hp = 0;
    CTX.t += 0.5;
    commandTick(us, ev);
    chk(!CTX.cmd[0].gen, 'ohne Offiziere: kein Plan mehr');
  }

  // 3. Ohne je einen General gibt es auch keinen Nachfolger; BEFK aus: keine Nachfolge
  {
    neu();
    const held = mkB('bAX', 0, 30, 60, H2), foe = mkB('bAX', 1, 60, 20);
    const us = (CTX.us = [held, foe]);
    cmdInit(us);
    chk(!befFuehrer(us, 0), 'Heer ohne General: Offizier wird nicht General');
    neu();
    const gen = mkB('bAX', 0, 60, 140, G), h2 = mkB('bAX', 0, 30, 60, H2);
    const us2 = (CTX.us = [gen, h2, foe]);
    cmdInit(us2);
    gen.hp = 0;
    BEFK.on = 0;
    chk(!befFuehrer(us2, 0) && !befNachfolger(us2, 0), 'BEFK aus: keine Nachfolge');
    BEFK.on = 1;
    chk(befFuehrer(us2, 0) && befFuehrer(us2, 0).nf, 'BEFK an: Nachfolger');
  }

  // 4. Regeln nennen die Befehlskette
  chk(/Befehlskette<\/b>: Offiziere/.test(rulesHTML()) && /ranghöchste Offizier/.test(rulesHTML()), 'Regeln erklären Befehlskette und Nachfolge');
}
