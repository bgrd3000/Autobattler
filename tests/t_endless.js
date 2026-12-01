// Endlosmodus: nb = 0, Ende nach LIVES Niederlagen, eigene Bestenliste
const click=(a,v)=>CLICK({target:{closest:()=>({dataset:{a,v}})}});
const chk=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok',m)};
globalThis.clearTimeout=()=>0;const LS={};globalThis.localStorage={getItem:k=>(k in LS?LS[k]:null),setItem:(k,v)=>{LS[k]=String(v)},removeItem:k=>delete LS[k]};
cfgStore({n:2,nb:0,facs:['zw','or'],seat:[],army:'Ewige Wacht'});newRun();
chk(endless()&&NB()===0&&S.cfg.nb===0,'Einstellung Endlos bleibt beim Laden erhalten');
chk(LIVES===3&&livesLeft()===3&&/Leben 3\/3/.test(roundTxt()),'drei Leben, Anzeige '+roundTxt());
click('fac','zw');
// Schlachten spielen, Ergebnis abwechselnd erzwingen: erst Siege, dann Niederlagen
let r=0;const outs=['win','win','win','win','win','win','win','win','win','loss','win','loss','loss'];
while(S.phase!=='over'&&r<outs.length){
  click('autoD');click('go','deploy');click('autoP');click('fight');click('skip');
  // Ergebnis für den Test festlegen (Rangliste nachziehen)
  const t=S.tab['']||(S.tab['']={w:0,d:0,l:0});if(S.res.out!==outs[r]){if(S.res.out==='win'){t.w--;t.l++;}else{t.l--;t.w++;}S.res.out=outs[r];}
  click('next');if(S.phase==='route')click('route0');r++;
}
chk(S.phase==='over'&&r===13,'Feldzug endet mit der 3. Niederlage nach '+r+' Schlachten');
chk(!S.won&&/3 Niederlagen/.test(S.msg)&&/13 Schlachten/.test(S.msg),'Endmeldung: '+S.msg.replace(/<[^>]+>/g,''));
chk(runRes().l===3&&runRes().w===10&&!runRes().won&&Object.keys(S.scB).length===13,'Wertung: 10 Siege, 3 Niederlagen, 13 Schlachten gewertet');
chk(mapPool(9,mapNb()).every(i=>MAPS[i].big)&&mapPool(8,mapNb()).every(i=>!MAPS[i].big)&&mapPool(30,mapNb()).length>0,'große Felder ab Schlacht 9, auch später');
chk(lbNb()===0&&/∞/.test(lbTabs())&&/endlos/.test(lbOver()),'Bestenliste: Reiter ∞ gewählt');
// fester Feldzug unverändert
cfgStore({n:2,nb:4,facs:['zw'],seat:[],army:'X'});newRun();chk(!endless()&&NB()===4&&roundTxt()==='1/4','fester Feldzug: Schlacht 1/4');
SETUP.c=cfgLoad();SETUPA.suB('0');chk(SETUP.c.nb===0&&/Endlos \(3 Leben\)/.test(setupPage()),'Spieloptionen: ∞ Endlos wählbar');
