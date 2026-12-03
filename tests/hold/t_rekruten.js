// Rekruten als Spieloption (33-rekruten.js): aus / großzügig / spürbar
const click=(a,v)=>CLICK({target:{closest:()=>({dataset:{a,v}})}});
const chk=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok',m)};
globalThis.clearTimeout=()=>0;const LS={};globalThis.localStorage={getItem:k=>(k in LS?LS[k]:null),setItem:(k,v)=>{LS[k]=String(v)},removeItem:k=>delete LS[k]};
const pay=us=>us.filter(rekPay).reduce((a,u)=>a+troopsOf(u),0);
const run=(rek,F)=>{cfgStore({n:4,nb:0,lives:5,rek,facs:FK.slice(),seat:[],army:'T'});newRun();click('fac',F||'zw');};
// Einstellung
chk(cfgFix({...CFG0,rek:7}).rek===0&&cfgFix({...CFG0,rek:2}).rek===2&&CFG0.rek===0,'Option: Standard aus, ungültig → aus');
SETUP.c=cfgLoad();SETUP.c.rek=0;let h=setupPage();
chk((h.match(/data-a="suR"/g)||[]).length===3&&/Großzügig/.test(h)&&/Spürbar/.test(h),'Spieloptionen: Rekruten Aus/Großzügig/Spürbar');
SETUPA.suR('2');chk(SETUP.c.rek===2&&/Rekruten: Spürbar/.test(setupPage()),'Spürbar wählbar und im Knopf genannt');
SETUP.c=null;
// aus: nichts ändert sich
run(0);
chk(!rekOn()&&S.rek==null&&rekHead()==='','aus: kein Vorrat, keine Anzeige');
click('autoD');click('go','deploy');click('autoP');click('fight');click('skip');
chk(S.units.every(u=>!u.lost),'aus: nach der Schlacht keine Lücken');
// großzügig: Start 1000, Anfangsheer bezahlt
run(1);rekHead();
const p0=pay(S.units);
chk(rekOn()&&S.rek===1000-p0&&p0>0,'großzügig: Start 1000 minus Anfangsheer ('+p0+' Mann) = '+S.rek);
chk(S.ai.every(a=>a.rek!=null&&a.rek<=1000),'KI-Heere haben einen Vorrat');
// neues Regiment kostet seine Mann; zu wenig Vorrat → unterbesetzt
const t1=Object.keys(U).find(t=>U[t].fac==='zw'&&U[t].tier===1&&!U[t].cre&&!U[t].king&&!isSingle(t));
let r0=S.rek;S.units.push(mk(t1,''));rekHead();
const nu=S.units[S.units.length-1];
chk(S.rek===r0-troopsOf(nu)&&!nu.lost,'neues Regiment kostet '+troopsOf(nu)+' Rekruten');
S.rek=3;S.units.push(mk(t1,''));rekHead();const nu2=S.units[S.units.length-1];
chk(S.rek===0&&nu2.lost===troopsOf(nu2)-3&&menTxt(nu2)===`3/${troopsOf(nu2)}`,'zu wenig Vorrat: unterbesetzt ('+menTxt(nu2)+')');
// Kampf: weniger Mann, weniger LP; leer bleibt im Lager
nu.pos={x:20,y:60};nu2.pos={x:40,y:60};const b1=bu(nu,0,null),b2=bu(nu2,0,null);nu.pos=nu2.pos=null;
chk(b2.hp<b1.hp*0.6&&b2.n===3,'unterbesetzt kämpft mit 3 Mann ('+b2.hp+' statt '+b1.hp+' LP)');
nu2.lost=troopsOf(nu2);rekHead();chk(rekEmpty(nu2)&&!rekEmpty(nu),'ohne Mann: leer');
S.units=S.units.filter(u=>u!==nu2);rekHead();
chk(S.rek===0,'entlassenes leeres Regiment gibt nichts zurück');
S.units=S.units.filter(u=>u!==nu);rekHead();
chk(S.rek===troopsOf(nu),'entlassenes volles Regiment gibt seine Mann zurück');
// Schlacht: Hälfte der Gefallenen fehlt, Zulauf je Ergebnis
S.rek=500;
click('autoD');click('go','deploy');click('autoP');click('fight');
const r=S.res,dd={};(r.casU||[]).forEach(([s,id,d])=>{if(s===0)dd[id]=(dd[id]||0)+d});
const exp=S.units.filter(u=>rekPay(u)&&dd[u.uid]).reduce((a,u)=>a+Math.round(dd[u.uid]/2),0);
const got=S.units.filter(rekPay).reduce((a,u)=>a+(u.lost||0),0);
chk(Object.keys(dd).length>0&&got===exp,'Hälfte der Gefallenen fehlt danach ('+got+' Mann)');
const en=(r.casU||[]).filter(c=>c[0]===1).reduce((a,c)=>a+c[2],0);
chk(S.rek===500+(r.out==='win'?Math.round(en*0.15):r.out==='loss'?60:0),'Zulauf nach '+r.out+': '+(S.rek-500));
const opp=S.opp;chk(opp.units.some(u=>u.lost>0)||!(r.casU||[]).some(c=>c[0]===1&&c[2]>1),'Verluste der KI eingetragen');
applyRes(r);chk(S.units.filter(rekPay).reduce((a,u)=>a+(u.lost||0),0)===got,'Ergebnis zweimal: zählt einmal');
// neue Runde: +80, Lücken füllen
const before=S.rek;click('skip');click('next');if(S.phase==='route')click('route0');
const left=S.units.filter(rekPay).reduce((a,u)=>a+(u.lost||0),0);
chk(left===Math.max(0,got-(before+80))&&S.rek===Math.max(0,before+80-got),'neue Runde: +80 Rekruten füllen die Lücken (Vorrat '+S.rek+')');
chk(/Rekruten/.test(S.msg0),'Meldung zur Runde nennt die Rekruten');
chk(/Rekruten <b>/.test(rekHead()),'Kopfzeile zeigt den Vorrat');
// KI-Duelle tragen Verluste ein
const a=S.ai[0],b=S.ai[1];a.rkM=a.rkM||{};const ua=a.units.find(rekPay);
if(ua){const n0=ua.lost||0,r1=a.rek;hookEmit('duel',a,b,{out:'loss',cas:[[0,ua.uid,4]]});chk(ua.lost===n0+2&&a.rek===r1+60,'KI-Duell: Verluste und Trost eingetragen');}
// spürbar startet mit 600; Mehrspieler ohne
run(2,'ba');rekHead();chk(S.rek===600-pay(S.units),'spürbar: Start 600');
S.mp={};chk(!rekOn(),'Mehrspieler: keine Rekruten');S.mp=null;
// ganzer Feldzug läuft durch
run(1,'or');let k=0;
while(S.phase!=='over'&&k<12){click('autoD');click('go','deploy');click('autoP');click('fight');click('skip');click('next');if(S.evt&&typeof evPick==='function')try{evPick(0)}catch(e){};if(S.phase==='route')click('route0');k++;}
chk(k>=5&&S.rek>=0&&S.ai.every(a=>a.rek>=0)&&S.units.every(u=>!(u.lost<0)),'Feldzug mit Rekruten: '+k+' Schlachten ohne Fehler (Vorrat '+S.rek+')');
// KI: leeres Regiment wird durch ein volles aus dem Lager ersetzt, das den Platz übernimmt
{run(1,'zw');click('autoD');const ai=S.ai[0];ai.rek=5000;const t=Object.keys(U).find(t=>U[t].fac===ai.fac&&U[t].tier===1&&!U[t].cre&&!U[t].king&&!isSingle(t));
 for(let j=0;j<8;j++)ai.units.push(mk(t,''));aiBuild(ai,rEq(S.round));
 ai.units.filter(rekPay).forEach((u,j)=>{if(j<2){u.lost=troopsOf(u);}});rekSync(ai);ai.rek=0;
 aiBuild(ai,rEq(S.round));const on=ai.army.filter(u=>!isK(u));
 chk(on.length&&on.every(u=>u.pos)&&on.every(u=>!rekEmpty(u)),'KI stellt volle statt leerer Regimenter auf, jedes mit Platz');}
