// Teil 4 von t_boni.js (Fehlerrunde 10.12.): Gelände und Karten – jede Karte einmal gebacken und geschlagen
const click=(a,v)=>CLICK({target:{closest:()=>({dataset:{a,v}})}});
const chk=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok',m)};
click('restart');click('fac','zw');click('autoD');
// Paket 3: Gelände und Karten
chk(MAPS.length>=12,'Kartenpool: '+MAPS.length+' Karten');
{const have=new Set();for(let i=0;i<MAPS.length;i++){const R=baked(mkMap(i),false);for(let j=0;j<R.ter.length;j++)have.add(R.ter[j]);}
 chk([5,6,7,8,9].every(k=>have.has(k)),'alle neuen Geländearten auf Karten: '+[...have].sort().join(','));}
{const mi=MAPS.findIndex(m=>m.n==='Aldwick am Kreuzweg'),Mk=mkMap(mi),R=baked(Mk,false);const vx=(Mk.village||MAPS[mi].village)[0];
 const sv=CTX;CTX={R,mods:[]};const o={x:vx[0],y:vx[1],cls:'cav',r:3};const f1=spF(o);o.cls='foot';const f2=spF(o);const op={x:60,y:20,cls:'cav',r:3};const f0=spF(op);
 chk(inVillage(o)&&f1<f2&&f0===1&&f1<=0.5,'Dorf bremst Reiterei stärker ('+f1+' / '+f2+')');
 /* Hecke aus der gebauten Karte (die natürliche Form verschiebt sie zufällig gegenüber MAPS) */const hz=(Mk.hedges||MAPS[mi].hedges)[0];const hOn=[0,0.25,0.5,0.75,1].some(f=>[-1,0,1,2].some(d=>nearHedge({x:hz[0]+(hz[2]-hz[0])*f,y:hz[1]+d,r:2.5})));/* entlang der ganzen Hecke (die natürliche Form verschiebt einzelne Zellen) */chk(hOn&&!nearHedge({x:60,y:20,r:2.5}),'Hecke wird erkannt');CTX=sv;}
for(let i=6;i<MAPS.length;i++){click('restart');click('fac',FK[i%5]);click('autoD');S.map=mkMap(i);click('go','deploy');click('autoP');click('council');click('fight');chk(S.res&&S.res.out,MAPS[i].n+': Schlacht läuft ('+S.res.out+')');}
