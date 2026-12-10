// Bilder der neutralen Heere (19-neutral-bild.js, 42-neutral-bild.js, 48-gfx-neutral.js)
{
const click=(a,v)=>CLICK({target:{closest:()=>({dataset:{a,v}})}});
const chk=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok',m)};
globalThis.clearTimeout=()=>0;const LS={};globalThis.localStorage={getItem:k=>(k in LS?LS[k]:null),setItem:(k,v)=>{LS[k]=String(v)},removeItem:k=>delete LS[k]};
const NF=['nb','nr','nk','nm'],NU=Object.keys(U).filter(t=>NF.includes(U[t].fac)&&!U[t].boss);
// Daten je Heer
chk(NU.every(t=>UICO[t]&&baseOf(t)==='ux-'+t),'jede neutrale Einheit hat ein eigenes Wappenbild ('+NU.length+')');
chk(NU.every(t=>!Object.keys(UICO).some(o=>o!==t&&UICO[o]===UICO[t])),'kein Wappenbild doppelt (auch nicht mit anderen Völkern)');
chk(['bandit','club','brokensword','greathelm','coin','pennant','troll','saber','giant','claws'].every(k=>UP[k]),'neue Motive in der Bildsprache');
chk(NF.every(f=>FLAG[f]&&VOLK[f].campSym&&VOLK[f].camp&&CPX_FAC[f]&&NBILD.wap[f]),'Fahne, Lagerzeichen, Lager, Porträtfarben, Wappen');
chk(NF.every(f=>/<svg/.test(campObjSVG(f,1))&&/<path/.test(neuWap(f))),'Lager auf dem Feld und Wappen als SVG');
chk(NU.every(t=>/<svg/.test(tokSVG(t,1,2))&&/<svg/.test(bannerSVG(t,1,2))),'Plakette und Feldzeichen');
// Anführer
chk(NF.every(f=>(VOLK[f].nem||[]).every((n,i)=>NLEAD['nl:'+f+':'+i]&&NLEAD['nl:'+f+':'+i].n===n)),'Anführer je Heer ('+Object.keys(NLEAD).length+')');
chk(Object.keys(NLEAD).every(k=>{const p=cpxPaint(k);return p&&p.length===cpxN()*cpxN()&&p.some(Boolean)&&!CHR[k];}),'Porträt jedes Anführers malbar, ohne Spur in CHR');
cfgStore({n:4,nb:0,lives:5,facs:FK.slice(),seat:[],army:'T'});newRun();click('fac','zw');click('autoD');click('go','deploy');
const A=neuArmy('nk',neuRef());
chk(A.units.filter(u=>u.lead).length===1&&A.lead===neuLeadN(A.lk)&&NLEAD[A.lk].f==='nk','genau ein Regiment trägt den Anführer: '+A.lead);
chk(A.units.find(u=>u.lead).s===Math.max(...A.units.map(u=>u.s)),'der Anführer führt das stärkste Regiment');
// Ereignisse und Kartenwahl
chk(['neuUeberfall','neuZoll','neuBestie','neuRenegat'].every(e=>/neuhead/.test(EVT[e].t({}))),'Begegnungen zeigen Wappen und Anführer');
const p0=NEUQ.p;NEUQ.p=1;S.round=3;click('autoP');click('fight');click('skip');click('next');
chk(S.rneu&&/neuhead/.test(routeModal()),'Schild der Kartenwahl mit Wappen und Anführer');
{const f=S.rneu.f,nm=(routeModal().match(/class="neutx"><b>([^<]+)</)||[])[1];click('route'+S.rneu.i);
chk(S.opp&&S.opp.neu&&S.opp.lead===nm,'derselbe Anführer in Kartenwahl und Schlacht: '+nm+' / '+(S.opp&&S.opp.lead));}
NEUQ.p=p0;
// Kampf: Anführer bis in die Schlachtbilder
const B=neuArmy('nb',neuRef());B.units.forEach((u,i)=>u.pos={x:10+i*14,y:20});
const P=['bAX','eHO','zHB'].map((t,i)=>Object.assign(mk(t,''),{pos:{x:10+i*15,y:60}})),K1=Object.assign(mk('KNG'),{pos:{x:40,y:75},kr:1,ins:[]});
const z=simulate([...P,K1],B.army,false);
chk(z.frames&&z.frames[0].us.some(o=>o.nld===1),'Schlachtbilder kennen den Anführer (nld)');
}
