// Test „Karten 4×“ (20-karten-gross.js, claude/karten-4x.md): Schalter an → jede Schlacht auf großer Karte mit
// vierfacher Fläche (240 × 300), Aufstellung und Lager so tief wie auf normalen Karten, Schlacht läuft durch;
// Schalter aus → alles wie vorher.
{
const click=(a,v)=>CLICK({target:{closest:()=>({dataset:{a,v}})}});
const chk=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok',m)};
globalThis.clearTimeout=()=>0;const LS={};globalThis.localStorage={getItem:k=>(k in LS?LS[k]:null),setItem:(k,v)=>{LS[k]=String(v)},removeItem:k=>delete LS[k]};
const big=MAPS.findIndex(M=>M.big&&M.rivers&&M.rivers.length),roh=JSON.stringify(MAPS[big]);
chk(!KGR.an,'Schalter ist ohne Einstellung aus');
kgrSet(true);
chk(LS[KGR.mem]==='1','Schalter wird gemerkt');
chk(mapPool(1,6).length>0&&mapPool(1,6).every(i=>MAPS[i].big),'erste Schlacht schon auf großer Karte');
const m=mkMap(big);m.v=0;mapDims(m);
chk(GWD===240&&GHD===300,'große Karte 240 × 300 (ist '+GWD+' × '+GHD+')');
chk(Math.abs(GH-ZY-48)<1e-9&&Math.abs(GH-ZC-21)<1e-9,'Aufstellung 48, Lager 21 Schritt tief wie auf normalen Karten');
withFrame({...m,v:4},()=>chk(Math.abs(GH-ZY-48)<1e-9&&GW===300,'seitlich: Zone ebenso tief, Rahmen 300 breit'));
mapDims(m);
const R=MAPS[big].rivers[0],R0=JSON.parse(MAPS[big]._roh).rivers[0];
chk(Math.abs(R.p[0][0]-R0.p[0][0]*WS*2)<1e-9&&Math.abs(R.w-R0.w*WS*Math.SQRT2)<1e-9,'Gelände liegt doppelt so weit auseinander, Fluss so breit wie bisher');
const Rb=baked(m);
chk(Rb.dep.length===240*300,'Gelände gebacken in voller Größe');
cfgStore({n:2,nb:4,facs:FK.slice(),seat:[],army:'T'});newRun();click('fac','ba');
chk(MAPS[S.map.i].big,'neuer Feldzug beginnt auf großer Karte');
for(let r=0;r<2&&S.phase!=='over';r++){
  if(S.picks>0)click('autoD');click('go','deploy');click('autoP');click('council');click('fight');
  chk(S.frames&&S.frames.length>2&&S.res,'Schlacht '+(r+1)+' auf '+S.map.n+' gerechnet ('+S.frames.length+' Bilder, '+S.res.dur+' s)');
  const f0=S.frames[0],eig=f0.us.filter(u=>u.side===0&&!(U[u.t]&&U[u.t].king));
  click('skip');if(S.tab&&S.tab[''])S.tab[''].l=0;if(S.res)click('next');if(S.phase==='route')click('route0');
}
kgrSet(false);
chk(LS[KGR.mem]==='0','Ausschalten wird gemerkt');
chk(JSON.stringify(MAPS[big])===roh,'ausgeschaltet: große Karte wieder genau wie vorher');
mapDims(m);
chk(GWD===170&&GHD===212&&Math.abs(ZY/GH-102/150)<1e-9,'ausgeschaltet: 170 × 212, Zone wieder anteilig');
chk(mapPool(1,6).every(i=>!MAPS[i].big),'ausgeschaltet: erste Schlacht wieder auf normaler Karte');
}
