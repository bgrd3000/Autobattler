// Heeresbuch (33-heeresbuch.js, 44-heeresbuch-ansicht.js): Buchführung nach der Schlacht, Charaktere, Ehrenhalle, Ansicht
{
const click=(a,v)=>CLICK({target:{closest:()=>({dataset:{a,v}})}});
const chk=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok',m)};
globalThis.clearTimeout=()=>0;const LS={};globalThis.localStorage={getItem:k=>(k in LS?LS[k]:null),setItem:(k,v)=>{LS[k]=String(v)},removeItem:k=>delete LS[k]};
const run=()=>{cfgStore({n:4,nb:0,lives:5,rek:0,facs:FK.slice(),seat:[],army:'T'});newRun();click('fac','zw');};
run();
// echte Schlacht: der Bericht trägt Vernichtete je Typ, erschlagene Krieger, Helden
autoDraft();click('go','deploy');autoPlace();
const r0=battle(mySide(),aiSide(S.opp),S.map,S.wx);
chk(r0.rep.every(o=>'kt' in o&&'km' in o&&'chk' in o&&'chf' in o),'Bericht hat kt, km, chk, chf je Regiment');
chk(r0.rep.every(o=>Object.values(o.kt||{}).reduce((s,n)=>s+n,0)===o.kl),'Vernichtete je Typ ergeben zusammen kl');
chk(r0.rep.some(o=>o.km>0),'erschlagene Krieger werden gezählt');
chk(r0.rep.every(o=>Object.keys(o.kt||{}).every(t=>U[t])),'nur bekannte Einheitentypen');
// Buchführung mit festem Bericht
run();
const u1=S.units.find(u=>!U[u.t].king),u2=S.units.filter(u=>!U[u.t].king)[1]||u1;
const held=Object.keys(HERO).find(c=>CHR[c]&&GESH[c]&&GESM_ok(c));
function GESM_ok(c){return !CHR[c].gen;}
u1.ch={id:990001,c:held,lv:3,q:2};
const T=Object.keys(U).filter(t=>!U[t].king&&U[t].fac==='or').slice(0,2);
const rep=(win,o={})=>({out:win?'win':'loss',kd:0,casU:[],mods:[],all:[],frames:[{t:100}],dur:100,
 rep:[{side:0,id:u1.uid,t:u1.t,n0:20,n:15,alive:true,kl:3,km:41,dd:300,dt:120,fl:0,chk:1,chf:0,kt:{[T[0]]:2,[T[1]]:1}},
      {side:0,id:u2.uid,t:u2.t,n0:20,n:o.lost?0:20,alive:!o.lost,kl:1,km:9,dd:80,dt:200,fl:1,chk:0,chf:0,kt:{[T[0]]:1}},
      {side:1,id:null,t:T[0],n0:20,n:0,alive:false,kl:0,km:0,dd:10,dt:300,kt:null}]});
S.opp=S.opp||{};S.opp.fac='or';
S.round++;applyRes(rep(true));
chk(S.hb.s===1&&S.hb.w===1&&S.hb.kl===4&&S.hb.km===50&&S.hb.kt[T[0]]===3&&S.hb.kt[T[1]]===1,'Heer: Schlacht, Sieg, Summen und Typen');
chk(S.hb.vs.or&&S.hb.vs.or.s===1&&S.hb.vs.or.kl===4,'Bilanz gegen die Orks');
const C=S.hbC[u1.ch.id];
chk(C&&C.c===held&&C.s===1&&C.w===1&&C.kl===3&&C.km===41&&C.chk===1&&C.kt[T[0]]===2,'Charakter zählt die Schlacht seines Regiments');
chk(C.reg[u1.t]===1&&C.log.length===1&&C.log[0].kl===3,'Charakter: Regiment und Verlauf');
chk(S.hbU[u1.uid].kl===3&&S.hbU[u2.uid].fl===1,'Regimenter: eigene Einträge');
applyRes(rep(true));chk(S.hb.s===1,'Ergebnis zweimal: nur einmal gezählt');
S.round++;applyRes(rep(false,{lost:1}));
chk(S.hb.s===2&&S.hb.w===1&&S.hb.vt===1&&S.hb.vk===30&&C.s===2&&C.w===1,'Niederlage, eigener Verlust');
chk(S.hb.rek.kl.v===4&&S.hb.rek.ukm.v===41&&S.hb.rek.ckl.wer===CHR[held].n,'Rekorde');
// Generäle im Stab zählen Schlacht und Sieg
const g=S.chr.find(ch=>CHR[ch.c].gen);
if(g){chk(S.hbC[g.id]&&S.hbC[g.id].s===2&&S.hbC[g.id].log[0].stab===1,'General im Stab zählt mit');}
// Ehrenhalle: Charakter verlässt das Heer
const id=u1.ch.id;delete u1.ch;S.round++;applyRes(rep(true));
chk(S.hbC[id].weg===S.round&&S.hbC[id].s===2,'wer geht, bleibt mit seinen Taten (Ehrenhalle)');
// Ansicht
HBV.tab='ch';let h=hbHTML();
chk(/Ehrenhalle/.test(h)&&h.includes(HERO[held].n)&&h.includes(uname(T[0])),'Seite Charaktere: Ehrenhalle mit Held und Vernichteten');
u1.ch={id,c:held,lv:3,q:2};h=hbHTML();
chk(!/Ehrenhalle/.test(h)||!h.includes('nicht mehr im Heer seit Schlacht '+S.round),'wer zurückkommt, ist nicht mehr in der Ehrenhalle');
chk(/Gesinnung/.test(h)&&/Ganz und gar|Eher/.test(h),'Haltung des Helden zur Gesinnung');
chk(/Erfolge/.test(h)&&/Verlauf/.test(h)&&/Werte/.test(h),'Abschnitte Erfolge, Werte, Verlauf');
HBV.tab='reg';h=hbHTML();chk(h.includes(uname(u1.t))&&/vernichtet/.test(h),'Seite Regimenter');
HBV.tab='heer';h=hbHTML();
chk(/Gesinnung des Heeres/.test(h)&&/Bilanz gegen die Völker/.test(h)&&/Rekorde/.test(h)&&h.includes(FAC.or.n),'Seite Heer: Gesinnung, Bilanz, Rekorde');
chk(!/undefined|NaN/.test(hbHTML())&&!/undefined|NaN/.test((HBV.tab='ch',hbHTML()))&&!/undefined|NaN/.test((HBV.tab='reg',hbHTML())),'keine Lücken (undefined/NaN) im Text');
// neuer Feldzug: leer, Ansicht ohne Fehler
run();chk(!S.hb&&!S.hbC,'neuer Feldzug ohne Heeresbuch');
HBV.tab='heer';chk(/Schlachten/.test(hbHTML()),'leere Seite Heer');
HBV.tab='ch';chk(typeof hbHTML()==='string','leere Seite Charaktere');
// Aktionen
click('hbTab','reg');chk(HBV.tab==='reg','Reiter wechseln');
click('hbOpen','heer');chk(HBV.on&&HBV.tab==='heer','Fenster öffnen');
click('hbZu');chk(!HBV.on,'Fenster schließen');
chk(/data-a="hbOpen"/.test(campPanel()),'Knopf im Armeelager');
}
