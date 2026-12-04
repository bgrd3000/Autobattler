// Boss-Schlachten (33-boss.js)
{
const click=(a,v)=>CLICK({target:{closest:()=>({dataset:{a,v}})}});
const chk=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok',m)};
globalThis.clearTimeout=()=>0;const LS={};globalThis.localStorage={getItem:k=>(k in LS?LS[k]:null),setItem:(k,v)=>{LS[k]=String(v)},removeItem:k=>delete LS[k]};
const run=f=>{cfgStore({n:4,nb:0,lives:5,facs:FK.slice(),seat:[],army:'T'});newRun();click('fac',f||'zw');};
BOSSQ.on=1;
// Einheiten und Artefakte
chk(Object.keys(BOSSU).every(t=>U[t]&&U[t].fac==='nm'&&U[t].hp>0&&U[t].lpm>0&&ROLE[t]&&U[t].boss),'Monsterfürsten als Einheiten ('+Object.keys(BOSSU).length+')');
chk(!FK.some(f=>Object.values(RECF[f]||{}).some(t=>U[t]&&U[t].boss)),'Boss-Einheiten nicht baubar');
chk(Object.keys(BOSSA).every(id=>RELI[id]&&RELI[id].sl==='a'&&RELI[id].leg&&Object.keys(RELI[id].tr).length&&RS[id]),'Boss-Artefakte mit Werten und Fähigkeit');
chk(BOSSM.every(B=>U[B.u]&&RELI[B.a]&&U[B.ally]&&Object.keys(B.w).every(t=>U[t])),'jeder Monsterfürst vollständig');
chk(FK.every(f=>BOSSH[f]&&RELI[BOSSH[f].a]),'Kriegsherr für jedes Volk');
// ohne Siegesserie kein Boss
run();S.round=5;click('autoD');click('go','deploy');click('autoP');click('fight');click('skip');S.bossW=0;click('next');
chk(S.phase==='route'&&!S.rboss,'ohne Siegesserie kein Boss');
run();S.round=5;click('autoD');click('go','deploy');click('autoP');click('fight');click('skip');S.bossW=BOSSQ.streak;click('next');
chk(S.phase==='route'&&S.rboss&&S.ropts.includes(S.rboss.i)&&S.rboss.k==='monster','Kartenwahl: erster Boss ist ein Monsterfürst ('+(S.rboss&&S.rboss.n)+')');
chk(/Boss:/.test(routeModal())&&/Niederlage/.test(routeModal()),'Schild in der Kartenwahl mit Risiko und Lohn');
const bi=S.rboss.i,bn=S.rboss.n,ref=neuRef(),vRef=neuVal(ref.army||ref.units);
click('route'+bi);
chk(S.opp&&S.opp.boss&&S.opp.neu&&S.neuOpp===S.opp&&S.ename.includes(bn),'Gegner dieser Runde: '+S.ename);
chk(S.opp.army.some(u=>U[u.t].boss&&u.lead)&&S.opp.army.every(u=>u.pos),'Fürst führt sein Gefolge, alle aufgestellt');
chk(neuVal(S.opp.army)>vRef*1.3,'Boss stärker als das KI-Heer (Wert '+Math.round(neuVal(S.opp.army))+' gegen '+Math.round(vRef)+')');
// Schlacht: Sieg oder Niederlage hat Folgen
if(S.picks>0)click('autoD');click('go','deploy');click('autoP');
const n0=S.units.length,a0=(S.bossArt||[]).length,tab0=JSON.stringify(Object.keys(S.tab));
click('fight');
const out=S.res&&S.res.out;
chk(out,'Schlacht gegen '+bn+': '+out);
chk(JSON.stringify(Object.keys(S.tab))===tab0,'Boss nicht in der Rangliste');
if(out==='win')chk(S.units.length===n0+1&&S.bossArt.length===a0+1&&S.stash.some(o=>o.type==='rel'&&BOSSA[o.r]),'Sieg: Verbündeter und Artefakt');
if(out==='loss')chk(S.units.length===n0-1,'Niederlage: ein Regiment verloren');
chk(S.bossW===0&&S.bossN===1&&/☠/.test(S.bossMsg||''),'Serie beginnt neu, nächster Boss ist ein Kriegsherr');
// Sieg und Niederlage direkt
{const P={k:'monster',m:1,n:'X'};S.opp={units:[]};const u0=S.units.length;const t=bossWin(P);chk(S.units.length===u0+1&&U[S.units[S.units.length-1].t].fac==='nm'&&/Krone des Hügelkönigs/.test(t),'Sieg über Ymir: Riese schließt sich an, Krone im Lager');
 const t2=bossWin(P);chk(!/Krone des Hügelkönigs/.test(t2)&&/Artefakt/.test(t2),'schon erbeutet: ein anderes Boss-Artefakt');
 const L=S.units.filter(u=>!isK(u)),v=L[0];v.eq={w:{r:Object.keys(RELI).find(id=>RELI[id].sl==='w')||'',q:3}};const st0=S.stash.length,c=S.units.length;
 const t3=bossLoss({casU:[[0,v.uid,999]]});chk(S.units.length===c-1&&!S.units.includes(v)&&S.stash.length===st0+1,'Niederlage: Regiment mit den schwersten Verlusten fällt, Ausrüstung ins Lager');
 chk(/verloren/.test(t3),'Meldung zum verlorenen Regiment');}
// Kriegsherr
run('he');S.round=8;click('autoD');click('go','deploy');click('autoP');click('fight');click('skip');S.bossW=BOSSQ.streak;S.bossN=1;click('next');
chk(S.rboss&&S.rboss.k==='herr'&&S.rboss.f!=='he'&&FK.includes(S.rboss.f),'Kriegsherr eines fremden Volkes: '+(S.rboss&&S.rboss.n)+' ('+(S.rboss&&S.rboss.f)+')');
click('route'+S.rboss.i);
chk(S.opp&&S.opp.boss&&S.opp.fac===S.rboss.f&&S.opp.units.every(u=>u.q>=BOSSQ.hq)&&neuVal(S.opp.army)>=neuVal(S.ai.find(a=>a.n===S.rboss.ai).army)*1.4&&S.opp.army.every(u=>u.pos),'Elite: jedes Regiment mit mehr Güte, verstärkt');
// Speichern und Laden
saveRun();const nm=S.opp.n;S=null;loadRun();
chk(S&&S.opp&&S.opp.boss&&S.opp.n===nm,'Spielstand: Boss bleibt Gegner nach dem Laden');
// Ausweichen: Angebot bleibt
run('ba');S.round=6;click('autoD');click('go','deploy');click('autoP');click('fight');click('skip');S.bossW=BOSSQ.streak;click('next');
const other=S.ropts.find(i=>i!==S.rboss.i);click('route'+other);
chk(!S.opp.boss,'ausgewichen: normaler Gegner');
// ganzer Feldzug mit Bossen
run('or');let k=0,nb=0,err='';
try{while(S.phase!=='over'&&k<14){if(S.picks>0)click('autoD');click('go','deploy');click('autoP');click('fight');if(S.opp&&S.opp.boss)nb++;click('skip');S.bossW=Math.max(S.bossW||0,BOSSQ.streak);click('next');if(S.evt&&typeof evPick==='function')try{evPick(0)}catch(e){};if(S.phase==='route')click('route'+(S.rboss?S.rboss.i:S.ropts[0]));k++;}}catch(e){err=e.message+' '+String(e.stack).split('\n')[1]}
chk(!err&&nb>=2,'Feldzug: '+k+' Schlachten, davon '+nb+' Boss-Schlachten'+(err?' – '+err:''));
chk(/Boss-Schlachten/.test(rulesHTML()),'Regeln: Abschnitt Boss-Schlachten');
BOSSQ.on=0;
}
