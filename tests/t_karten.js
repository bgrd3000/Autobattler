// Große Karten: Aufstellungszone, KI-Aufstellung und Strategie-Aufstellung am eigenen Rand, nicht in der Mitte
const click=(a,v)=>CLICK({target:{closest:()=>({dataset:{a,v}})}});
const chk=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok',m)};
globalThis.clearTimeout=()=>0;const LS={};globalThis.localStorage={getItem:k=>(k in LS?LS[k]:null),setItem:(k,v)=>{LS[k]=String(v)},removeItem:k=>delete LS[k]};
cfgStore({n:2,nb:3,facs:FK.slice(),seat:[],army:'T'});newRun();click('fac','ba');click('autoD');
const big=MAPS.findIndex(M=>M.big),small=MAPS.findIndex(M=>!M.big);
for(const [i,v] of [[small,0],[small,4],[big,0],[big,4]]){
  S.map={i,n:MAPS[i].n,mods:[],v};
  const nm=MAPS[i].n+(v?' seitlich':'');
  withFrame(S.map,()=>{
    chk(Math.abs(ZY/GH-102/150)<1e-9&&Math.abs(ZC/GH-129/150)<1e-9,nm+': Zone ab '+ZY.toFixed(1)+' von '+GH);
  });
  const ai=S.ai[0];aiBuild(ai,3);
  const ay=ai.army.filter(u=>!isK(u)).map(u=>u.pos.y);
  let lim=0;withFrame(S.map,()=>{lim=GH-ZY});
  chk(Math.max(...ay)<=lim+0.5,nm+': KI in ihrer Zone (y bis '+Math.max(...ay).toFixed(0)+', Grenze '+lim.toFixed(0)+')');
  const my=ai.army.map(u=>({...u,pos:{x:0,y:0}}));
  for(const k of ['linie','keil','hammer']){
    formPos(my,0,S.map,k);
    let z=0;withFrame(S.map,()=>{z=ZY});
    const ys=my.filter(u=>!isK(u)).map(u=>u.pos.y);
    chk(Math.min(...ys)>=z-0.5,nm+': Strategie '+k+' in der eigenen Zone (y ab '+Math.min(...ys).toFixed(0)+', Zone ab '+z.toFixed(0)+')');
  }
}
