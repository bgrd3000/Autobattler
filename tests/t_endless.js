// Nur noch Endlos (0.20): nb = 0 immer, Leben 1/3/5, Ende mit der letzten Niederlage, eine Bestenliste (Score ÷ Leben)
const click=(a,v)=>CLICK({target:{closest:()=>({dataset:{a,v}})}});
const chk=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok',m)};
globalThis.clearTimeout=()=>0;const LS={};globalThis.localStorage={getItem:k=>(k in LS?LS[k]:null),setItem:(k,v)=>{LS[k]=String(v)},removeItem:k=>delete LS[k]};
// eine alte Einstellung mit fester Länge wird zu Endlos
cfgStore({n:2,nb:8,facs:['zw','or'],seat:[],army:'Ewige Wacht'});newRun();
chk(endless()&&NB()===0&&S.cfg.nb===0&&lives()===3,'alte Einstellung (8 Schlachten) wird endlos mit 3 Leben');
chk(livesLeft()===3&&/Leben 3\/3/.test(roundTxt()),'Anzeige '+roundTxt());
const playE=(L,outs)=>{
  cfgStore({n:2,nb:0,lives:L,facs:['zw','or'],seat:[],army:'Ewige Wacht'});newRun();click('fac','zw');
  let r=0;
  while(S.phase!=='over'&&r<outs.length){
    click('autoD');click('go','deploy');click('autoP');click('fight');click('skip');
    const t=S.tab['']||(S.tab['']={w:0,d:0,l:0});if(S.res.out!==outs[r]){if(S.res.out==='win'){t.w--;t.l++;}else{t.l--;t.w++;}S.res.out=outs[r];}
    click('next');if(S.phase==='route')click('route0');r++;
  }
  return r;
};
let r=playE(3,['win','win','win','win','win','win','win','win','win','loss','win','loss','loss']);
chk(S.phase==='over'&&r===13&&!S.won&&/3 Niederlagen/.test(S.msg),'3 Leben: Ende mit der 3. Niederlage nach 13 Schlachten');
S.scB={1:300,2:300,3:300};
chk(runRes().lv===3&&runRes().tot===runScore()&&runRes().sc===Math.round(runScore()/3),'Wertung: Score ÷ 3 Leben ('+runRes().sc+')');
chk(/÷ 3 Leben/.test(lbOver())&&lbNb()===0&&typeof lbTabs==='undefined','Bestenliste: eine Liste, ohne Regler');
r=playE(1,['win','win','loss']);
chk(S.phase==='over'&&r===3&&/erste Niederlage/.test(S.msg)&&runRes().lv===1,'1 Leben: Ende mit der ersten Niederlage');
r=playE(5,['loss','loss','loss','loss','win','loss']);
chk(S.phase==='over'&&r===6&&runRes().lv===5,'5 Leben: Ende mit der 5. Niederlage');
chk(mapPool(9,mapNb()).every(i=>MAPS[i].big)&&mapPool(8,mapNb()).every(i=>!MAPS[i].big)&&mapPool(30,mapNb()).length>0,'große Felder ab Schlacht 9, auch später');
// Spieloptionen: Leben statt Schlachten
SETUP.c=cfgLoad();const h0=setupPage();
chk(!/data-a="suB"/.test(h0)&&(h0.match(/data-a="suL"/g)||[]).length===3,'Spieloptionen: Leben 1/3/5, keine Schlachtenwahl');
SETUPA.suL('1');chk(SETUP.c.lives===1&&/1 Leben/.test(setupPage()),'Leben wählbar');
SETUPA.suGo();chk(lives()===1&&S.cfg.nb===0,'gewählte Leben gelten im Feldzug');
// ältere Mehrspieler-Partie mit fester Länge bleibt fest
S.cfg={n:4,nb:4,facs:FK};chk(!endless()&&NB()===4&&mapNb()===4,'alte Mehrspieler-Partie: 4 Schlachten');
