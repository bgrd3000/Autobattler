const click=(a,v)=>CLICK({target:{closest:()=>({dataset:{a,v}})}});
const chk=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok',m)};
click('restart');click('fac','zw');
chk(S.ai.length===4&&new Set(S.ai.map(a=>a.fac)).size===4&&!S.ai.some(a=>a.fac==='zw'),'4 KI-Heere, je ein anderes Volk');
chk(S.picks===14&&S.booster.length===7,'14 Picks, Pack mit 7');
chk(giveTo()===seatN(1)&&getFrom()===seatN(4),'Pack 1: gibst an '+giveTo()+', bekommst von '+getFrom());
const st0=S.stash.length, ai0=S.ai.map(a=>a.stash.length);
const firstPack=S.booster; click('boost',0); click('boost',0);
chk(S.booster.o===3,'nach 2 Picks liegt das Pack von Platz 3 bei dir (von rechts nach links weitergegeben)');
for(let i=0;i<5;i++)click('boost',0);
chk(S.dr.p===1&&getFrom()===seatN(1),'Pack 2 kommt von '+getFrom());
while(S.picks>0)click('boost',0);
chk(S.stash.length-st0===14,'du hast 14 Steine bekommen');
chk(S.ai.every(a=>a.rp.length===14),'jedes KI-Heer 14 Steine: '+S.ai.map(a=>a.rp.length));
// Schlachten-Schleife
const seen=[], maps=[], drafts=[];let myL=0;
for(let r=0;r<8&&S.phase!=='over';r++){
  drafts.push(S.picks>0);
  if(S.round>1)chk(S.step===(S.picks>0?'draft':'build')&&(S.picks>0||!!S.enemy),'Runde '+S.round+(S.picks>0?': Draft':': kein Draft, Gegner steht'));
  if(S.picks>0)click('autoD');
  seen.push(S.opp.fac);maps.push(S.map.i);
  click('go','deploy');click('autoP');click('council');click('fight');click('skip');if(S.tab['']){myL+=S.tab[''].l;S.tab[''].l=0;}/* endlos: hier nicht ausscheiden */click('next');
  if(S.phase==='route'){chk(S.ropts.length===3&&!S.ropts.includes(S.map.i),'Gelände-Wahl ohne aktuelles');
    chk(/Rangliste/.test($('status').innerHTML),'Rangliste angezeigt');click('route'+S.ropts[0]);}
}
chk(new Set(seen.slice(0,4)).size===4&&seen[4]===seen[0],'Gegner reihum: '+seen.join(','));
chk(drafts.slice(1).join()===[false,true,false,true,false,true,false].slice(0,drafts.length-1).join(),'Draft vor Schlacht 3,5,7 (1 schon oben): '+drafts.join());
chk(S.phase!=='over'&&S.round===9&&endless(),'endlos: nach 8 Schlachten geht es weiter (Runde '+S.round+', '+S.phase+')');
chk(maps.every((m,i)=>!i||m!==maps[i-1]),'jede Schlacht anderes Gelände: '+maps.join(','));
const tot=Object.values(S.tab).reduce((a,t)=>a+t.w+t.d+t.l,0)+myL;
chk(tot===(S.round-1)*4,'Rangliste: je Schlacht 2 Kämpfe ('+tot+')');
console.log(JSON.stringify(S.tab));
// Charaktere: automatisch gewählte Steine
click('restart');click('fac','zw');click('autoD');
const cc=Object.keys(CHR).find(c=>CHR[c].fac==='zw');S.stash=CHR[cc].need.map(k=>({type:'st',k,q:2})).concat([{type:'st',k:'h',q:1}]);
chk(chAuto(cc)&&chAuto(cc).length===2,'Anwerben wählt genau die zwei Rezept-Steine');
click('recruit',cc+'|auto');chk(S.chr.some(ch=>ch.c===cc&&chLv(ch)===CHLV&&ch.q===2)&&S.stash.length===1,'Anwerben per Tipp: volle Stufe, Güte 2 aus zwei Steinen der Güte 2, nur die Rezept-Steine verbraucht');

// Zurückgehaltene Module (hold in src/module.json): ihre Zeilen stehen nur in der Änderungsliste, wenn das Modul geladen ist
{
  const n0 = CHANGES[0].t.length, on = CHANGES_HELD.filter(h => h.on()).length;
  chk(changeList()[0].t.length === n0 + on && changeList().length === CHANGES.length && CHANGES[0].t.length === n0, 'Änderungsliste: ' + on + ' Zeile(n) zurückgehaltener Module sichtbar, CHANGES selbst bleibt unverändert');
  chk(CHANGES_HELD.every(h => !CHANGES[0].t.includes(h.t)) && typeof ISPR !== 'undefined' && CHANGES.find(c => c.v === '0.18.0').t.some(t => /Jeder Gegenstand hat jetzt ein eigenes Bild/.test(t)), 'Änderungsliste: Gegenstands-Bilder sind seit 0.18 freigegeben und stehen fest in der Liste');
}

// 0.17 Leistungswächter: flüssig bleibt Stufe 0, drei Sekunden zu langsam senkt um genau eine Stufe
{
  if (!console.info) console.info = () => {};
  const hadP = typeof performance !== 'undefined'; if (!hadP) globalThis.performance = { now: () => 0 };
  const P0 = performance.now, ph = S.phase, gm = GX.max, app = GFX.app; let T = 1000; performance.now = () => T;
  GFX.app = { renderer: { resolution: 2 }, resize() {} }; S.phase = 'battle'; Object.assign(PERF, { lv: 0, ema: 16, slow: 0, wait: 0, last: T });
  for (let i = 0; i < 400; i++) { T += 17; perfTick(); }
  const calm = PERF.lv;
  for (let i = 0; i < 70; i++) { T += 80; perfTick(); }
  const one = PERF.lv, off = TRK.off, half = GX.max;
  for (let i = 0; i < 120; i++) { T += 80; perfTick(); }
  chk(calm === 0 && one === 1 && off === true && half === Math.round(gm / 2) && PERF.lv === 1 && GFX.app.renderer.resolution === 2, 'Leistungswächter: 60 Bilder/s bleibt Stufe 0, anhaltend 80 ms senkt auf 1 (Spuren aus, Funken halb), die Auflösung bleibt (immer volle Schärfe, 47-grafik.js)');
  performance.now = P0; S.phase = ph; GX.max = gm; TRK.off = false; GFX.app = app; PERF.lv = 0;
}

// 0.17 Stillstand: Heere aller Art und Pläne gegeneinander – immer fällt mindestens ein Schlag (fester Zufall)
{
const FKs = Object.keys(FAC);
const mkA = (fac, gen, mix) => { const T = Object.keys(U).filter(t => U[t].fac === fac && U[t].tier === 1 && !U[t].king && !U[t].cre), pk = r => T.filter(t => roleOf({ t }) === r);
  const sets = [[3,2,2],[3,0,0],[1,3,0],[0,0,3],[2,2,0],[0,3,0]][mix];
  const L = [...pk('line').slice(0, sets[0]), ...pk('shoot').slice(0, sets[1]), ...pk('cav').slice(0, sets[2])].map(t => mk(t, '')); const K = mk('KNG', ''); K.kr = 1; K.ins = [];
  if (gen && L[0]) L[0].ch = { id: 901, c: Object.keys(CHR).find(k => CHR[k].gen && CHR[k].fac === fac), lv: 2, q: 0 }; return [K, ...L]; };
const R1 = Math.random; let sd = 99; Math.random = () => ((sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296);
let tot = 0, bad = 0; const by = {};
const STS = ['', ...Object.keys(STRAT)];
for (const mi of [1, 2, 5, 7]) for (const sa of STS) for (const sb of ['', 'stellung', 'linie']) for (let mix = 0; mix < 6; mix++) {
  const fa = FKs[(mi + mix) % FKs.length], fb = FKs[(mi + mix + 2) % FKs.length];
  const A = mkA(fa, !!sa, mix), B = mkA(fb, !!sb, (mix + mi) % 6);
  if (A.length < 2 || B.length < 2) continue;
  if (sa && !stratFit(sa, A.filter(u => !U[u.t].king)).ok) continue;
  if (sb && !stratFit(sb, B.filter(u => !U[u.t].king)).ok) continue;
  const m = mkMap(mi + 1);
  let r;
  try {
    A.forEach(u => (u.pos = u.pos || { x: 0, y: 0 })); B.forEach(u => (u.pos = u.pos || { x: 0, y: 0 }));
    if (sa) formPos(A, 0, m, STRAT[sa].place); else place(A, 0, m);
    if (sb) formPos(B, 1, m, STRAT[sb].place); else place(B, 1, m);
    r = simulate(A, B, false, null, null, { map: m, w: 'klar', form: [sa, sb], genFree: [0, 0] });
  } catch (e) { bad++; by.err = e.message; continue; }
  tot++; const F = r.frames, L = F[F.length - 1];
  /* Schaden aller Regimenter, auch der später gefallenen (die letzte Aufnahme kennt nur die Überlebenden) */
  const dmg = F.reduce((m, f) => Math.max(m, f.us.reduce((a, o) => a + (o.dd || 0), 0)), 0);
  if (dmg === 0) { bad++; const k = (sa || '-') + ' vs ' + (sb || '-'); by[k] = (by[k] || 0) + 1; }
}
Math.random = R1;
  chk(tot > 200 && bad === 0, 'Keine Schlacht endet kampflos: ' + bad + ' von ' + tot + ' ohne einen einzigen Treffer (' + JSON.stringify(by) + ')');
}

// 0.17 Schlachtplan: Passung, Vorschau, kein Stillstand, Auswertung (fester Zufall)
{
  const mkA = (fac, gen) => { const T = Object.keys(U).filter(t => U[t].fac === fac && U[t].tier === 1 && !U[t].king && !U[t].cre), pk = r => T.filter(t => roleOf({ t }) === r);
    const L = [...pk('line').slice(0, 3), ...pk('shoot').slice(0, 2), ...pk('cav').slice(0, 2)].map(t => mk(t, '')); const K = mk('KNG', ''); K.kr = 1; K.ins = [];
    if (gen) L[0].ch = { id: 901, c: Object.keys(CHR).find(k => CHR[k].gen && CHR[k].fac === fac), lv: 2, q: 0 }; return [K, ...L]; };
  const foot = Object.keys(U).filter(t => U[t].fac === 'zw' && U[t].tier === 1 && roleOf({ t }) === 'line').slice(0, 3).map(t => ({ t }));
  chk(!stratFit('umfassung', foot).ok && /Reiter/.test(stratFit('umfassung', foot).why) && !stratFit('stellung', foot).ok && stratFit('linie', foot).ok && stratFit('sturm', foot).ok, 'Plan: nur Fußvolk – Umfassung und Feste Stellung passen nicht, mit Grund');
  const A0 = mkA('he', true);
  chk(stratBest(A0).length === 3 && stratBest(A0).every(k => stratFit(k, A0).ok) && Object.keys(STRAT).every(k => typeof stratFit(k, A0).why === 'string'), 'Plan: drei Empfehlungen, jede mit Begründung');
  const R0 = Math.random; let sd = 4711; Math.random = () => ((sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296);
  let stuck = 0, tot = 0, match = 0, led = 0, n = 0, rep = 0, persist = 0;
  for (const st of ['stellung', 'amboss', 'zermuerben', 'umfassung', 'schief']) for (let i = 0; i < 2; i++) {
    const m = mkMap(i + 2); m.v &= 3; const A = mkA(FK[i], true), B = mkA(FK[i + 2], false);
    A.forEach(u => (u.pos = u.pos || { x: 0, y: 0 })); formPos(A, 0, m, STRAT[st].place); place(B, 1, m);
    const pre = new Map(planPreview(st, A).map(p => [p.u.uid, p.k]));
    const r = simulate(A, B, false, null, null, { map: m, w: 'klar', form: [st, ''], genFree: [0, 0] }), F = r.frames, T = F[F.length - 1].t;
    const first = new Map(); for (const f of F) for (const o of f.us) if (!o.side && o.tkk && o.tkk !== 'self' && !first.has(o.id)) first.set(o.id, [o.src, o.tkk]);
    for (const o of F[0].us) { if (o.side || U[o.t].king) continue; tot++; let mx = 0, dd = 0;
      for (const f of F) { const p = f.us.find(x => x.id === o.id); if (!p) break; mx = Math.max(mx, Math.hypot(p.x - o.x, p.y - o.y)); dd = p.dd || 0; }
      if (mx < 3 && dd === 0 && T > 25) stuck++; }
    const ks = [...first.values()].map(x => x[1]); n += ks.length;
    const cnt = k => ks.filter(x => x === k).length, pc = k => [...pre.values()].filter(x => x === k).length;
    match += Object.keys(TASKG).reduce((a, k) => a + Math.min(cnt(k), pc(k)), 0);
    if (r.plan && r.plan[0] && r.plan[0].form === st && r.plan[0].led > 0 && r.plan[1] === null) rep++; led += r.plan && r.plan[0] ? r.plan[0].led : 0;
  }
  Math.random = R0;
  chk(stuck === 0, 'Plan: kein Regiment steht eine ganze Schlacht untätig (' + stuck + '/' + tot + ')');
  chk(match >= n * 0.8 && n >= tot * 0.8, 'Plan-Vorschau stimmt mit den Befehlen in der Schlacht überein (' + match + '/' + n + ', ' + tot + ' Regimenter)');
  chk(rep === 10 && led >= tot * 0.8, 'Plan: Auswertung im Ergebnis, der General erreicht das ganze Heer (' + led + '/' + tot + ')');
  const P = { form: 'amboss', n: 6, led: 6, done: 5, flank: 14, gen: null };
  chk(/Hammer und Amboss/.test(planLine({ plan: [P, null] })) && /5 von 6/.test(planLine({ plan: [P, null] })) && /14 s/.test(planLine({ plan: [P, null] })) && planLine({ plan: [null, null] }) === '', 'Plan: Zeile im Ergebnis-Fenster');
  chk(Object.keys(TASKN).filter(k => k !== 'lurk').every(k => TASKG[k]), 'Plan: jede Aufgabe hat ein Zeichen');
}

/* 0.17 – flüssige Schlacht: Teil-Neuzeichnen der Karte und schlanker Schlachtschritt */
{
  const N = GW * GH, mkR = () => ({ ter: new Uint8Array(N), dep: new Float32Array(N), hgt: new Float32Array(N), ice: new Uint8Array(N), dead: new Uint8Array(N) });
  const A = mkR(), B = mkR();
  PAINT.im = {}; PAINT.old = Object.fromEntries(PAINT.F.map(k => [k, A[k].slice()]));
  chk(Array.isArray(paintDirty(B)) && paintDirty(B).length === 0, 'Karte: ohne Geländeänderung wird nichts neu gemalt');
  B.ter[30 * GW + 40] = 4; B.hgt[33 * GW + 42] = 0.6;
  const d = paintDirty(B);
  chk(d && d[0] === 40 - PAINT.pad && d[1] === 30 - PAINT.pad && d[2] === 43 + PAINT.pad && d[3] === 34 + PAINT.pad, 'Karte: nur der geänderte Ausschnitt mit Rand wird neu gemalt (' + d + ')');
  chk((d[2] - d[0]) * (d[3] - d[1]) < N * 0.05, 'Karte: der Ausschnitt ist ein Bruchteil der Karte');
  const C = mkR(); C.ter.fill(3);
  chk(paintDirty(C) === null, 'Karte: bei großflächiger Änderung wird ganz gemalt');
  PAINT.old = null;
  chk(paintDirty(B) === null, 'Karte: ohne Vorzustand wird ganz gemalt');
  PAINT.im = null;
  PAINT.box = [10, 10, 20, 20];
  chk(!paintOut(12, 12) && !paintOut(23, 8) && paintOut(30, 12) && paintOut(12, 2), 'Karte: Bewuchs weit außerhalb des Ausschnitts wird übersprungen');
  PAINT.box = null;
  chk(!paintOut(70, 90), 'Karte: beim vollen Malen wird nichts übersprungen');
  chk(typeof renderTick === 'function' && LIFE.fps.battle < LIFE.fps.idle && typeof lifeFlush === 'function', 'Schlachtschritt und Umgebungs-Animation: schlanke Wege vorhanden');
  LIFE.fps.battle = 20; const f0 = LIFE.fps.battle; const tk = TRK.off, gm = GX.max;
  try { PERF_STEP[0](); } catch (e) {}
  chk(LIFE.fps.battle < f0, 'Leistungswächter Stufe 1 beruhigt auch die Umgebungs-Animation');
  LIFE.fps.battle = f0; TRK.off = tk; GX.max = gm;
}
