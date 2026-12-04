/* Schmiede (17-forge.js): Werkstoff + Element-Steine, Werte je Basis, Fähigkeiten nach Stufe, Güte 6, Artefakte, KI */
{
  const chk = (c, m) => {
    if (!c) process.exitCode = 1;
    console.log((c ? 'ok ' : 'FAIL ') + m);
  };
  const click = (a, v) => CLICK({ target: { closest: () => ({ dataset: { a, v } }) } });
  const st = (k, q) => ({ type: 'st', k, q: q || 1 });
  const near = (a, b) => Math.abs(a - b) < 1e-6;
  click('restart');
  click('fac', 'zw');

  /* Auswahl */
  chk(forgeOk([st('k', 1), st('F')]) && !forgeOk([st('k', 1), st('F'), st('I')]), 'Kristall Güte 1: genau ein Platz');
  chk(forgeOk([st('k', 3), st('F'), st('I'), st('L')]) && !forgeOk([st('k', 3), st('F'), st('I'), st('L'), st('R')]), 'Güte 3: drei Plätze');
  chk(forgeSlots(st('s', 6)) === 5 && !forgeOk([st('k', 2), st('t', 2), st('F')]) && !forgeOk([st('k', 2)]), 'höchstens 5 Plätze, ein Werkstoff, mindestens ein Element-Stein');
  chk(alcCap([st('k', 4)]) === 5 && alcCap([st('F')]) === ALCMAX, 'Fassungen: Werkstoff + Plätze, sonst wie bisher');

  /* Werte: 1 Basis Feuer = +22 % Angriff; Werkstoff 1 Basis auf den Hauptwert; Aufschlag 1 + G/50 */
  const L = [];
  let o = forgeMake([st('k', 1), st('F', 1)], L);
  const R = RELI[o.R.r];
  chk(R && R.sl === 'w' && near(R.fx.atkP, (FORGE.base.f.v.atk * FORGE.qb[0] + FGU.atk) * fgM(1)), 'Waffe aus Quarz + Feuer: Feuer Güte 1 (qb) + Werkstoff 1 Basis (' + Math.round(R.fx.atkP * 100) + ')');
  o = forgeMake([st('t', 2), st('I', 3), st('R', 1)], L);
  const R2 = RELI[o.R.r];
  chk(near(R2.fx.hpP, (FORGE.base.i.v.hp * FORGE.qb[2] + FGU.hp) * fgM(4)) && near(R2.fx.arm, FORGE.base.r.v.arm * FORGE.qb[0] * fgM(4)), 'Rüstung: Wasser Güte 3, Erde Güte 1 nach qb, Werkstoff LP');
  chk(o.q === 2 && rarOf(fgRarQ(12)).n === 'Selten' && rarOf(fgRarQ(20)).n === 'Legendär', 'Seltenheit nach Gesamtgüte');

  /* 3.12. (Florens: „seltene Steine müssen besser sein als wilde Verknüpfungen"): einfache Steine schwach, gute stark;
     seltene Steine geben Basis auf den Hauptwert und sind in jeder Form besser als Grundsteine gleicher Güte */
  {
    const f = (w, wq, ks) => RELI[forgeDef(fgKey(w, wq, ks, -1))];
    chk(FORGE.qb.every((v, i) => !i || v > FORGE.qb[i - 1]) && FORGE.qb[0] <= 0.5 && FORGE.qb[4] >= 3, 'Güte zählt stark: Güte 1 höchstens 0,5 Basis, Güte 5 mindestens 3');
    chk(FORGE.qr.every((v, i) => v > FORGE.qb[i]), 'seltener Stein je Güte mehr Basis als ein Grundstein');
    for (const [w, k] of [['k', 'atkP'], ['t', 'hpP'], ['s', 'ld']])
      for (const r of ['X', 'L', 'Y'])
        for (const b of ['F', 'I', 'R', 'D'])
          if (!(f(w, 2, [st(r), st(r)]).fx[k] > f(w, 2, [st(b), st(b)]).fx[k])) chk(false, `${RES[r].n} ×2 schwächer als ${RES[b].n} ×2 in ${RES[w].n}`);
    chk(true, 'zwei seltene Steine schlagen zwei Grundsteine auf dem Hauptwert (Waffe, Rüstung, Banner)');
    const tt = f('a', 2, [st('X'), st('X')]), tf = f('a', 2, [st('F'), st('F')]);
    chk(tt.fx.aura.atk > tf.fx.aura.atk && tt.tr.hunt && /Regiment des Trägers: Hetzjagd/.test(forgeDesc(forgeDef(fgKey('a', 2, [st('X'), st('X')], -1)))), 'Talisman aus Arkan + Tod + Tod: mehr Aura als Feuer + Feuer, Hetzjagd im Text (' + Math.round(tt.fx.aura.atk) + ' gegen ' + Math.round(tf.fx.aura.atk) + ')');
    const ch = { c: Object.keys(CHR)[0], q: 1, eq: { t: { r: forgeDef(fgKey('a', 2, [st('X'), st('X')], -1)), q: 2 } } };
    chk(chFx(ch).tr && chFx(ch).tr.hunt === 5, 'Talisman: Fähigkeit des seltenen Steins wirkt auf das Regiment des Trägers');
    const q1 = f('k', 3, [st('F', 1), st('F', 1), st('F', 1)]).fx.atkP, q4 = f('k', 3, [st('F', 4), st('F', 4), st('F', 4)]).fx.atkP;
    chk(q4 > 4 * q1, 'Güte 4 gegen Güte 1: mehr als viermal so stark (' + Math.round(q1 * 100) + ' gegen ' + Math.round(q4 * 100) + ' %)');
  }

  /* Fähigkeiten: Stufe = Güte des seltenen Steins, gleiche addieren sich bis 5 */
  o = forgeMake([st('k', 2), st('Y', 3), st('F', 1)], L);
  chk(RELI[o.R.r].tr.rg === 4, 'Leben Güte 3: Regeneration 4');
  o = forgeMake([st('k', 2), st('Y', 2), st('Y', 2)], L);
  chk(RELI[o.R.r].tr.rg === 5 && fgG([['y', 2], ['y', 2]]) === 8, 'zwei Leben Güte 2: Stufe 4 (Regeneration 5); seltene zählen doppelt zur Güte');
  o = forgeMake([st('k', 1), st('A', 3)], L);
  chk(RELI[o.R.r].tr.ls && RELI[o.R.r].tr.lsF === FORGE.rare.a.lv(3).lsF && new RegExp(Math.round(FORGE.rare.a.lv(3).lsF * 100) + ' % des Schadens').test(relDescQ(o.R.r, 3)), 'Blut Güte 3: Lebensraub nach Stufe 3, im Text');
  chk(RELI[forgeMake([st('k', 1), st('L', 3)], L).R.r].tr.guard === FORGE.rare.l.lv(3).guard, 'Licht: Lichtschild');

  /* Güte 6: Sonderfähigkeit, zählt aber nur 5 */
  o = forgeMake([st('k', 1), st('F', 6)], L);
  chk(RELI[o.R.r].tr.burn === 1 && fgG([['f', 6]]) === 5, 'Feuer Güte 6: Brand, zählt 5');
  o = forgeMake([st('k', 6), st('F', 1)], L);
  chk(RELI[o.R.r].tr.crit === 0.2, 'Kristall Güte 6: Krit');

  /* Formen */
  o = forgeMake([st('u', 2), st('I', 2), st('I', 1)], L);
  chk(RELI[o.R.r].use && RELI[o.R.r].use.k === 'heal' && RELI[o.R.r].use.v > 0, 'Kräuter + Wasser: Heiltrank');
  o = forgeMake([st('a', 1), st('F', 1)], L);
  chk(slotOf(o.R.r) === 't' && /Aura/.test(relDescQ(o.R.r, 3)), 'Arkan: Talisman mit Aura');
  o = forgeMake([st('s', 1), st('D', 2)], L);
  chk(slotOf(o.R.r) === 'b' && RELI[o.R.r].fx.ld > 2, 'Silber: Banner mit Standhaftigkeit');

  /* Namen */
  chk(/^Glühende Kurzschwerter/.test(RELI[forgeMake([st('k', 1), st('F', 1)], L).R.r].n), 'Name: Beiwort + Grundname nach Güte des Werkstoffs');
  /* 4.12. (Florens: „Keine Feldsteinharnische"): kein Name enthält den Werkstoff, jede Güte einen eigenen Grundnamen */
  {
    const nm = (w, q) => RELI[forgeDef(fgKey(w, q, [st('F', 1)], -1))].n;
    const all = FORMK.flatMap(w => [1, 2, 3, 4, 5, 6].map(q => nm(w, q)));
    chk(!all.some(n => FORMK.some(w => (GRN[w] || []).some(g => n.includes(g)))), 'kein Name nach dem Werkstoff (z. B. ' + nm('t', 1) + ', ' + nm('s', 4) + ')');
    chk(FORMK.every(w => new Set([1, 2, 3, 4, 5, 6].map(q => nm(w, q))).size === 6), 'jede Güte des Werkstoffs ein eigener Name');
    chk(nm('s', 1) === 'Glühender Wimpel' && nm('s', 4) === 'Glühende Standarte' && nm('a', 2) === 'Glühendes Amulett', 'Beiwort folgt dem Geschlecht');
  }

  /* Kennungen entstehen bei Bedarf (Spielstand, Mehrspieler) */
  chk('fxk2_F3Z2' in RELI && RELI.fxk2_F3Z2 && RELI.fxk2_F3Z2.sl === 'w' && RS.fxk2_F3Z2, 'fx-Kennung wird beim Zugriff angelegt');
  chk(RELI.fxq1_F1 === undefined && !('fxk1_F1I1' in RELI) && typeof RELI.hasOwnProperty === 'function', 'ungültige Kennungen bleiben leer');

  /* Wirkung im Regiment: Anteile exakt, ohne Gütefaktor */
  const u = S.units.find(x => !isK(x));
  if (u) {
    u.eq = { w: { r: 'fxk1_F1', q: 2 } };
    chk(near(eqPct(u).atk, RELI.fxk1_F1.fx.atkP), 'Waffe wirkt mit genauem Anteil');
    u.eq = { r: { r: 'fxt1_R1', q: 2 } };
    chk(Math.abs(eqStats(u).armF - RELI.fxt1_R1.fx.arm) < 1e-9, 'Rüstung: genaue Rüstungspunkte');
    u.eq = { w: { r: 'fxk1_A3', q: 2 } };
    chk(eqTr(u).lsF === FORGE.rare.a.lv(3).lsF, 'Fähigkeit ohne Gütefaktor');
    delete u.eq;
  }

  /* Artefakt: ab Güte 8 mit Zufall */
  {
    const r0 = Math.random;
    Math.random = () => 0;
    o = forgeMake([st('k', 4), st('F', 2), st('F', 2), st('I', 2), st('R', 2)], L);
    Math.random = r0;
    chk(o.art && FORGE.artN.includes(RELI[o.R.r].n) && RELI[o.R.r].fx.art, 'Artefakt bei Güte 8 und Glück: eigener Name');
    Math.random = () => 0.99;
    o = forgeMake([st('k', 4), st('F', 2), st('F', 2), st('I', 2), st('R', 2)], L);
    Math.random = r0;
    chk(!o.art, 'ohne Glück kein Artefakt');
  }

  /* Oberfläche: Schmieden-Knopf und Hinweis */
  S.stash = [st('k', 2), st('F', 1), st('I', 1)];
  S.alc = [0, 1];
  S.step = 'build';
  const h = enchPanel();
  chk(/Schmieden/.test(h) && /2 Plätze/.test(h), 'Alchemie zeigt Schmieden und Plätze');
  S.phase = 'build';
  click('alcCombine');
  chk(S.stash.some(x => x.type === 'rel' && /^fx/.test(x.r)) && S.alcOut && S.alcOut.r.startsWith('fx'), 'Schmieden über die Alchemie');

  /* KI: schmiedet für freie Plätze und legt an */
  {
    const us = [{ uid: 1, t: Object.keys(U).find(t => U[t].fac === 'zw' && U[t].tier === 1), s: 1, b: {}, f: 0 }];
    const ai = { fac: 'zw', stash: [st('k', 2), st('F', 2), st('I', 1), st('t', 1), st('R', 1)], chr: [] };
    aiForge(ai, us);
    chk(us[0].eq && us[0].eq.w && /^fx/.test(us[0].eq.w.r) && us[0].eq.r && /^fx/.test(us[0].eq.r.r), 'KI schmiedet Waffe und Rüstung');
  }

  /* Draft-Wert: Element-Stein mit Werkstoff im Lager so viel wert wie ein Einheiten-Stein mit Partner */
  chk(itemVal(st('F'), {}, [st('k', 1)], 'zw') >= 4.5 && itemVal(st('L'), {}, [st('k', 1)], 'zw') > itemVal(st('F'), {}, [st('k', 1)], 'zw'), 'KI: Element-Stein mit Werkstoff ≥ 4,5, seltener mehr');

  /* 1.12.: Luft gibt Tempo, Werkstoff Güte 6 bei Arkan und Kräuter verdoppelt */
  {
    const a = RELI[forgeDef(fgKey('k', 1, [st('B', 1)], -1))];
    chk(near(a.fx.spdP, FORGE.base.b.v.spd * FORGE.qb[0] * fgM(1)) && FORGE.base.b.v.spd > 0.19, 'Luft: +20 % Tempo je Basis (' + a.fx.spdP + ')');
    const t5 = RELI[forgeDef(fgKey('a', 5, [st('F', 2)], -1))].fx.aura, t6 = RELI[forgeDef(fgKey('a', 6, [st('F', 2)], -1))].fx.aura;
    const k = Object.keys(t6)[0];
    chk(k && t6[k] > t5[k] * 1.9, 'Arkan Güte 6: Aura doppelt (' + t5[k] + ' → ' + t6[k] + ')');
    const p5 = RELI[forgeDef(fgKey('u', 5, [st('I', 2)], -1))].use, p6 = RELI[forgeDef(fgKey('u', 6, [st('I', 2)], -1))].use;
    chk(p6.v >= p5.v * 2 - 1, 'Kräuter Güte 6: Trank doppelt (' + p5.v + ' → ' + p6.v + ')');
  }
  /* Wesen nur als Artefakt: Glück 0 → Wesen, Glück 1 → Gegenstand */
  {
    const kU = Object.keys(ALC).find(k => ALC[k].u && k.length === 2);
    const mk = () => [st('s', 5), ...[...kU].map(e => st(e.toUpperCase(), 5)), st('F', 5)];
    const r0 = Math.random;
    Math.random = () => 0;
    const us = [], o = forgeMake(mk(), [], us, []);
    Math.random = () => 0.999;
    const o2 = forgeMake(mk(), [], [], []);
    Math.random = r0;
    chk(o && o.art && us.length === 1 && us[0].t === CREC[ALC[kU].u], 'Artefakt wird zum Wesen (' + (o && o.n) + ')');
    chk(o2 && !o2.art && o2.R.type === 'rel', 'ohne Glück: Gegenstand');
    chk(forgeBeing([st('F', 1)], { k: 'k' }) === null, 'ein Stein allein: kein Wesen');
  }

  /* KI 1.12.: Talisman an den Charakter, früh warten bis alle Plätze voll, Werkstoff Güte 4+ nicht in alte Ausrüstung */
  {
    const t1 = Object.keys(U).find(t => U[t].fac === 'zw' && U[t].tier === 1), gc = Object.keys(CHR).find(c => !CHR[c].free);
    const us = [{ uid: 1, t: t1, s: 1, b: {}, f: 0 }], ch = { id: 9, c: gc, lv: CHLV, q: 2 };
    const ai = { fac: 'zw', stash: [st('a', 2), st('F', 1), st('I', 1)], chr: [ch] };
    aiForge(ai, us, 6);
    chk(ch.eq && ch.eq.t && /^fxa/.test(ch.eq.t.r), 'KI schmiedet Talisman für den Charakter');
    const ai2 = { fac: 'zw', stash: [st('k', 3), st('F', 1)], chr: [] }, us2 = [{ uid: 2, t: t1, s: 1, b: {}, f: 0 }];
    aiForge(ai2, us2, 1);
    chk(!eqOf(us2[0]).w && ai2.stash.length === 2, 'KI wartet früh mit 1 Stein für 3 Plätze');
    aiForge(ai2, us2, 6);
    chk(eqOf(us2[0]).w && /^fxk/.test(eqOf(us2[0]).w.r), 'ab Runde ' + AIFG.wait + ' schmiedet sie trotzdem');
  }

  /* Bilder geschmiedeter Gegenstände (40-forgeicons.js): Fundus-Bild nach Form, stärkstem Stein und Werkstoff-Güte, Steine als Edelsteine */
  {
    const a = forgeDef('fxk2_F1I1'), b = forgeDef('fxk6_F1I1'), h = itemSVG({ type: 'rel', r: a, q: 2 });
    chk(/forge\.png/.test(h) && (h.match(/<rect x="[\d.]+" y="32"/g) || []).length === 2, 'Bild: Fundus-Bild und zwei Stein-Edelsteine');
    chk(fgFund(fgParse(a), RELI[a]) !== fgFund(fgParse(b), RELI[b]), 'Werkstoff Güte 6 hat ein prächtigeres Bild als Güte 2');
    chk(['k', 't', 's', 'a', 'u'].every(w => Object.keys(EL).filter(e => e.length === 1).every(e => FGSPR.m[w][e] && FGSPR.m[w][e].length === 6)), 'jede Form hat für jeden Stein sechs Bilder');
    /* 4.12. (Florens: „jede Gütestufe pro Grundstein ein eigenes Icon"): je Werkstoff und Stein sechs verschiedene Bilder, eins je Güte */
    chk(['k', 't', 's', 'a', 'u'].every(w => ['f', 'i', 'z'].every(e => new Set([1, 2, 3, 4, 5, 6].map(q => fgFund(fgParse(forgeDef('fx' + w + q + '_' + e.toUpperCase() + '1')), RELI[forgeDef('fx' + w + q + '_' + e.toUpperCase() + '1')]))).size === 6)), 'jede Güte des Werkstoffs hat ein eigenes Bild');
  }

  /* 4.12. (Florens: „Einige Gegenstände … haben kein Symbol"): jeder Gegenstand ohne Bild im Sammelbild bekommt eines aus dem Fundus */
  {
    const ohne = Object.keys(RELI).filter(id => !id.startsWith('fx') && RELI[id] && ISPR.m[id] == null);
    chk(ohne.length && ohne.every(id => /forge\.png/.test(relSVG(RELI[id].ic, RELI[id].c, id, 3))), ohne.length + ' Funde ohne eigenes Bild zeigen ein Fundus-Bild');
    chk(relSVG(RELI.xOB.ic, RELI.xOB.c, 'xOB', 3) === relSVG(RELI.xOB.ic, RELI.xOB.c, 'xOB', 5).replace(rarOf(5).c, rarOf(3).c), 'Bild bleibt je Gegenstand gleich (nur der Rand folgt der Güte)');
    chk(Object.values(FGSPR.m.t).some(L => L.includes(relFundKey('xKV', RELI.xKV))) && Object.values(FGSPR.m.s).some(L => L.includes(relFundKey('xMC', RELI.xMC))), 'Wolfsfellmantel zeigt eine Rüstung, Rabenbanner ein Banner');
  }

  /* 4.12. (Florens: „Einige der Artefakte haben noch alte Werte"): Funde im Feldzug sind geschmiedete Gegenstände */
  {
    const L = [...Array(60).keys()].map(i => evRel(['w', 'r', 'b', ''][i % 4], 1 + (i % 6)));
    chk(L.every(r => r && r.startsWith('fx') && RELI[r] && ['w', 'r', 'b'].includes(slotOf(r))), 'Funde: nur geschmiedete Waffen, Rüstungen, Banner');
    chk(['w', 'r', 'b'].every(sl => slotOf(evRel(sl, 3)) === sl), 'Funde: Platz wie verlangt');
    const avg = q => { let a = 0; for (let i = 0; i < 40; i++) a += RELI[evRel('w', q)].fx.atkP; return a / 40; };
    chk(avg(5) > 2 * avg(2), 'Funde: höhere Güte, stärkerer Gegenstand (' + Math.round(avg(2) * 100) + ' gegen ' + Math.round(avg(5) * 100) + ' %)');
  }
}
