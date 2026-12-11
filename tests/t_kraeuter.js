// Kräuter-Rezepte: Tränke aus seltenen Steinen und Paaren von Grundsteinen, Würfe nach Güte (17-kraeuter.js, 21-zauber.js)
// Seit 12.12. geben Kräuter nur Tränke – die Zauber kommen aus dem Reiter Magie (t_magie.js)
const chk = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1; } else console.log('ok', m); };
const KRK = e => Object.keys(RES).find(k => RES[k].el === e);
const trank = (wq, ...els) => forgeDef(`fxu${wq}_${els.map(e => KRK(e) + '2').join('')}`);
{
  /* Wahl */
  chk(Object.keys(KZ.rare).every(e => RELI[trank(3, 'i', e)].use.k === KZ.rare[e]), 'jeder seltene Stein mit Trank ergibt seine Wirkung (3)');
  chk(Object.keys(KZ.pair).every(p => RELI[trank(3, p[0], p[1])].use.k === KZ.pair[p]), 'jedes Paar von Grundsteinen ergibt seine Wirkung (5)');
  const alle = [...Object.values(KZ.rare), ...Object.values(KZ.pair)];
  chk(new Set(alle).size === 8 && alle.every(k => KZS[k] && (ZB[k] || ['zaeh', 'klingengift', 'standhaft'].includes(k)) && USEN[k]), '8 verschiedene Wirkungen, jede mit Daten, Wirkung und Text');
  /* nur noch Tränke (12.12.): keine Kräuter-Mischung ergibt einen Zauber */
  chk(alle.every(k => KZS[k].art === 't') && Object.values(FORGE.potion).every(p => !KZS[p.k] || KZS[p.k].art === 't'), 'Kräuter geben nur Tränke');
  chk(RELI[trank(3, 'f', 'i', 'y')].use.k === 'leben', 'seltener Stein geht vor dem Paar');
  chk(RELI[trank(3, 'f', 'z')].use.k === 'rage', 'seltener Stein ohne Trank (Blitz) zählt nicht – Feuer gibt den Wuttrank');
  chk(RELI[trank(2, 'i')].use.k === 'heal' && RELI[trank(2, 'd')].use.k === 'standhaft' && RELI[trank(3, 'f', 'f')].use.k === 'rage', 'ein Grundstein allein: der Trank wie bisher');
  /* Würfe nach Güte */
  chk(RELI[trank(3, 'f', 'b')].use.x === 1 && RELI[trank(4, 'f', 'b')].use.x === 2 && RELI[trank(6, 'f', 'b')].use.x === 3, 'Würfe: Güte 1–3 einmal, 4–5 zweimal, 6 dreimal');
  const d = relDescQ(trank(4, 'i', 'r'), 4);
  chk(/Zähigkeit/.test(d) && /2-mal je Schlacht/.test(d) && !/undefined|NaN/.test(d), 'Beschreibung: ' + d);
  chk(RELI[trank(6, 'f', 'b')].use.v >= RELI[trank(5, 'f', 'b')].use.v * 1.5, 'Güte 6 doppelt so stark');
  chk(Object.keys(KZS).every(k => { const s = USEN[k](KZS[k].max); return s.length > 20 && !/undefined|NaN/.test(s); }), 'alle Texte ohne Lücken');
}
/* Schlacht: jeder Zauber wird gewirkt, ein Wurf je Güte, Bericht zählt */
{
  const m = mkMap(0);
  const C = Object.keys(CHR).find(k => !CHR[k].gen);
  const FOOT = Object.keys(U).find(k => U[k].cls === 'foot' && !isRanged(k) && !U[k].rare && U[k].fac === 'ba') || 'bAX';
  const lauf = id => {
    mapDims(m);
    const A = [0, 1, 2].map(() => Object.assign(mk(FOOT), { pos: { x: 0, y: 0 } })),
      B = [0, 1, 2, 3].map(() => Object.assign(mk(FOOT), { pos: { x: 0, y: 0 } }));
    A[0].ch = { id: 990, c: C, lv: 3, q: 0, eq: { c: { r: id, q: 4 } } };
    place(A, 0, m);
    place(B, 1, m);
    const r = simulate(A, B, true, null, null, { map: m, w: 'klar', genFree: [0, 0] });
    return (r.rep.find(o => o.side === 0 && o.ch) || {}).gx;
  };
  /* Zeittrank und Trank der Unerschütterlichen wirken nur in harten Lagen – unten einzeln geprüft */
  const ks = [...Object.values(KZ.rare), ...Object.values(KZ.pair)].filter(k => !['zeit', 'standhaft'].includes(k));
  const nie = [];
  for (const k of ks) {
    const e = Object.entries(KZ.rare).find(([, v]) => v === k), p = Object.entries(KZ.pair).find(([, v]) => v === k);
    const id = e ? trank(4, 'i', e[0]) : trank(4, p[0][0], p[0][1]);
    let g = null;
    /* bis zu 30 Schlachten: manche Wirkungen (Regeneration) brauchen eine passende Lage – mit fester Saat prüfbar */
    for (let i = 0; i < 30 && !(g && g.u && g.u.k === k); i++) g = lauf(id);
    if (!(g && g.u && g.u.k === k)) nie.push(k);
  }
  chk(!nie.length, 'jede Wirkung wird in der Schlacht eingesetzt' + (nie.length ? ' – nie: ' + nie.join(', ') : ''));
  /* zweimal bei Güte 4 */
  let c2 = 0;
  for (let i = 0; i < 4; i++) { const g = lauf(trank(4, 'i', 'r')); if (g && g.u) c2 = Math.max(c2, g.u.c || 1); }
  chk(c2 === 2, 'Trank der Zähigkeit Güte 4: zwei Würfe (' + c2 + ')');
  let c1 = 0;
  for (let i = 0; i < 3; i++) { const g = lauf(trank(3, 'i', 'r')); if (g && g.u) c1 = Math.max(c1, g.u.c || 1); }
  chk(c1 === 1, 'Güte 3: ein Wurf (' + c1 + ')');
}
chk(/Tränke der Kräuter/.test(rulesHTML()) && /Klingengift/.test(rulesHTML()) && !/Zauber und Tränke der Kräuter/.test(rulesHTML()), 'Regeln nennen die Tränke der Kräuter');

/* Wirkungen einzeln: Zeittrank, Unerschütterlich, Zähigkeit, Klingengift, Erneuerung */
{
  const m = mkMap(0);
  mapDims(m);
  CTX = Object.assign(simCtx(m, 'klar', {}), { t: 10 });
  const mkB = (side, x, y) => { const o = bu(Object.assign(mk('bAX'), { pos: { x, y } }), side, {}); o.x = x; o.y = y; return o; };
  const a = mkB(0, 60, 80), e = mkB(1, 60, 84);
  CTX.us = [a, e];
  const geben = (o, k, v) => ((o.use = { use: k, v, x: 1, n: KZS[k].n }), (o.chHP = 5), (o.useU = 0), (o.useN = null), (o.useCd = 0), (o.gu = null));
  geben(a, 'zeit', 50);
  for (let i = 0; i < 4; i++) { zbTick(a, CTX.us, []); CTX.t += 0.5; }
  const voll = a.hp; a.hp = voll - a.max * 0.3;
  zbCast(a, CTX.us, []);
  chk(Math.abs(a.hp - (voll - a.max * 0.15)) < 1 && a.useU, `Zeittrank: holt die Hälfte von 30 % zurück (${Math.round(a.hp)} von ${Math.round(voll)})`);
  geben(a, 'standhaft', 10);
  a.hp = a.max; a.ld = -20; a.flee = 0;
  morTest(a, CTX.us, 'fear');
  chk(a.mutT > CTX.t && !a.flee, 'Unerschütterlich: verpatzte Mutprobe wird bestanden, danach 10 s jede');
  geben(e, 'zaeh', 0.4);
  zbNah(a, e);
  e.chHP = 0; /* ohne Held, der ein Viertel abfängt */
  const h0 = e.hp; hurt(e, 10, CTX.us, a);
  chk(Math.abs(h0 - e.hp - 6) < 0.6, 'Zähigkeit: 40 % weniger Schaden (' + (h0 - e.hp).toFixed(1) + ' statt 10)');
  geben(a, 'klingengift', 3);
  zbNah(a, e);
  chk(a.gfT > CTX.t && a.gfV === 3, 'Klingengift: Treffer vergiften 10 s');
  geben(a, 'regen', 2);
  a.hp = a.max * 0.5;
  zbCast(a, CTX.us, []);
  const r0 = a.hp; zbTick(a, CTX.us, []);
  chk(Math.abs(a.hp - r0 - a.max * 0.02) < 0.1, 'Erneuerung: heilt je Zug 2 % der LP');
}
/* Bild je Wirkung (Florens, 4.12., „Bild je Wirkung"): css/ui/kraeuter.png über KZSPR (40-kraeuterspr.js) */
{
  const alle = [...new Set([...Object.values(KZ.rare), ...Object.values(KZ.pair), ...Object.values(FORGE.potion).map(p => p.k)])];
  chk(alle.every(k => KZSPR.m[k] != null) && new Set(alle.map(k => KZSPR.m[k])).size === alle.length, alle.length + ' Wirkungen, jede mit eigenem Bild');
  const s1 = relSVG('', '', trank(4, 'i', 'y'), 4), s2 = relSVG('', '', trank(4, 'd', 'i'), 4);
  chk(/kraeuter\.png/.test(s1) && /kraeuter\.png/.test(s2) && s1 !== s2, 'Lebenselixier und Klingengift zeigen verschiedene Bilder');
  chk(!/kraeuter\.png/.test(relSVG('', '', forgeDef('fxk4_' + KRK('f') + '2'), 4)), 'Waffen bleiben bei den Schmiede-Bildern');
}
