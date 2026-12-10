// Neutrale Heere (19-neutral.js, 33-neutral.js)
{
const click=(a,v)=>CLICK({target:{closest:()=>({dataset:{a,v}})}});
const chk=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok',m)};
globalThis.clearTimeout=()=>0;const LS={};globalThis.localStorage={getItem:k=>(k in LS?LS[k]:null),setItem:(k,v)=>{LS[k]=String(v)},removeItem:k=>delete LS[k]};
const run=f=>{cfgStore({n:4,nb:0,lives:5,facs:FK.slice(),seat:[],army:'T'});newRun();click('fac',f||'zw');};
// Völker und Einheiten
chk(['nb','nr','nk','nm'].every(f=>NEUF[f]&&FAC[f]&&!FK.includes(f)),'vier neutrale Heere, nicht spielbar');
const NU=Object.keys(U).filter(t=>NEUF[U[t].fac]&&!U[t].boss); // ohne Monsterfürsten (33-boss.js, t_boss.js)
chk(['nb','nr','nk','nm'].every(f=>{const n=NU.filter(t=>U[t].fac===f).length;return n>=4&&n<=5;}),'je 4–5 Einheiten ('+NU.length+')');
chk(NU.every(t=>U[t].hp>0&&U[t].tr>0&&U[t].lpm>0&&ROLE[t]&&U[t].val>0),'Werte und Rollen vollständig');
chk(NU.every(t=>Object.keys(NEUF[U[t].fac].w).includes(t)),'jede Einheit kommt im Heer vor');
chk(!FK.some(f=>Object.values(RECF[f]||{}).some(t=>NEUF[(U[t]||{}).fac])),'kein Volk kann neutrale Einheiten bauen');
// Heer so stark wie das geplante KI-Heer
run();click('autoD');click('go','deploy');
const ref=neuRef(),A=neuArmy('nr',ref),nR=ref.army.filter(u=>!isK(u)).length;
chk(A.army.filter(u=>!isK(u)).length===Math.max(3,nR)&&neuVal(A.army)>=neuVal(ref.army)*0.95,'neutrales Heer: '+A.units.length+' Regimenter, Wert '+neuVal(A.army)+' (KI '+neuVal(ref.army)+')');
chk(A.army.every(u=>u.pos)&&A.units.every(u=>u.kip===1)&&A.army.some(isK),'aufgestellt, mit Lager, KI-Druck gilt');
// Kartenwahl
const p0=NEUQ.p;NEUQ.p=1;S.round=3;click('autoP');
click('fight');click('skip');click('next');
chk(S.phase==='route'&&S.rneu&&S.ropts.includes(S.rneu.i)&&NEUF[S.rneu.f],'Kartenwahl: ein Feld hält ein neutrales Heer');
chk(new RegExp(NEUF[S.rneu.f].n).test(routeModal())&&/Doppelte Beute/.test(routeModal()),'Schild in der Kartenwahl');
const ni=S.rneu.i,nf=S.rneu.f;chk(S.rwd[ni]&&S.rwd[ni].plus,'doppelte Beute auf dem Feld');
click('route'+ni);
chk(S.opp&&S.opp.neu&&S.opp.fac===nf&&S.neuOpp===S.opp&&S.ename.includes(NEUF[nf].n),'Gegner dieser Runde: '+S.ename);
chk(S.rwdCur&&S.rwdCur.plus,'gewähltes Feld: Beute doppelt');
NEUQ.p=p0;
// Schlacht gegen das neutrale Heer
if(S.picks>0)click('autoD');click('go','deploy');click('autoP');
const tab0=JSON.stringify(Object.keys(S.tab)),n0=S.stash.length;
click('fight');
chk(S.res&&S.res.out,'Schlacht gegen '+NEUF[nf].n+': '+(S.res&&S.res.out));
chk(JSON.stringify(Object.keys(S.tab))===tab0,'neutrales Heer nicht in der Rangliste');
chk(!(S.nem&&S.nem.ai===S.opp.n),'neutrales Heer wird kein Erzfeind');
if(S.res.out==='win')chk(S.stash.length>n0+1||/\+/.test(S.bxMsg||''),'Sieg: doppelte Beute ('+S.bxMsg+')');
// Speichern und Laden mitten in der Runde
run();S.round=3;const ev=EVT.neuUeberfall;chk(ev.ok({regs:evRegs()}),'Ereignis möglich ab Schlacht '+NEUQ.from);
const msg=ev.o[0].go({});chk(S.opp.neu&&S.opp.fac==='nb'&&S.rwdCur&&S.rwdCur.plus&&/Gegner/.test(msg),'Ereignis „Kämpfen“: Banditen als Gegner, mit zusätzlicher Beute');
chk(!ev.ok({regs:evRegs()}),'kein zweites neutrales Heer in derselben Runde');
saveRun();const nm=S.opp.n;S=null;loadRun();
chk(S&&S.opp&&S.opp.neu&&S.opp.n===nm,'Spielstand: neutraler Gegner bleibt nach dem Laden');
chk(EVT.neuZoll.o[1].go({})&&S.opp.fac==='nk','Wegzoll verweigern: Raubritter');
// ganzer Feldzug mit vielen neutralen Feldern
run('or');NEUQ.p=0.6;let k=0,nn=0,err='';
try{while(S.phase!=='over'&&k<10){if(S.picks>0)click('autoD');click('go','deploy');click('autoP');click('fight');if(S.opp&&S.opp.neu)nn++;click('skip');if(S.tab&&S.tab[''])S.tab[''].l=0;/* nicht am Pech scheitern: geprüft werden die neutralen Felder */click('next');if(S.evt&&typeof evPick==='function')try{evPick(0)}catch(e){};if(S.phase==='route')click('route'+(S.rneu?S.rneu.i:S.ropts[0]));k++;}}catch(e){err=e.message}
NEUQ.p=p0;
chk(!err&&k>=4&&nn>=1,'Feldzug: '+k+' Schlachten, davon '+nn+' gegen neutrale Heere'+(err?' – '+err:''));
chk(/Neutrale Heere/.test(rulesHTML()),'Regeln: Abschnitt Neutrale Heere');
}
