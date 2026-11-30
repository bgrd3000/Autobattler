// Spieloptionen: Heeresname, 2–8 Heere, Volk je KI-Platz (auch mehrfach), KI-Namen
const click=(a,v)=>CLICK({target:{closest:()=>({dataset:{a,v}})}});
const chk=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok',m)};
globalThis.clearTimeout=()=>0;const LS={};globalThis.localStorage={getItem:k=>(k in LS?LS[k]:null),setItem:(k,v)=>{LS[k]=String(v)},removeItem:k=>delete LS[k]};
chk(AIN.length>=25&&new Set(AIN).size===AIN.length,'KI-Namen: '+AIN.length+', keiner doppelt');
// 8 Heere, feste Plätze mit Doppelungen (auch das eigene Volk), Rest Zufall
cfgStore({n:8,nb:4,facs:['ba','or','zw'],seat:['or','or','zw','',''],army:'Die <b>Eisernen</b>'});
newRun();
chk(S.ai.length===7&&new Set(S.ai.map(a=>a.n)).size===7,'7 KI-Heere mit verschiedenen Namen');
chk(S.army==='Die bEisernen/b','Heeresname ohne spitze Klammern: '+S.army);
setFac('zw');
const fs=S.ai.map(a=>a.fac);
chk(fs[0]==='or'&&fs[1]==='or'&&fs[2]==='zw','feste Plätze bleiben: '+fs.join(','));
chk(fs.every(f=>['ba','or','zw'].includes(f)),'Zufall nur aus Völkern im Spiel');
chk(fs.slice(3).includes('ba'),'Zufall nimmt zuerst das noch fehlende Volk');
{const c={};[S.fac,...fs].forEach(f=>c[f]=(c[f]||0)+1);chk(Math.max(...Object.values(c))-Math.min(...Object.values(c))<=2,'Zufall verteilt gleichmäßig: '+JSON.stringify(c));}
// ein einziges Volk: Spiegelkampf
cfgStore({n:3,nb:4,facs:['he'],seat:[],army:'Test'});newRun();setFac('he');
chk(S.ai.every(a=>a.fac==='he'),'nur ein Volk im Spiel: alle Hochelfen');
// Feldzug mit 8 Heeren läuft durch (Draft mit 8 Plätzen, KI-Duelle)
cfgStore({n:8,nb:4,facs:FK.slice(),seat:[],army:'Achterheer'});newRun();click('fac','ba');
chk(S.dr.packs.length===8&&S.picks===DRP*DRS,'Draft mit 8 Plätzen');
click('autoD');click('go','deploy');click('autoP');click('fight');click('skip');
chk(S.res&&S.res.out,'Schlacht mit 8 Heeren: '+S.res.out);
click('next');
chk(S.duels&&S.duels.length===3,'drei KI-Duelle neben deiner Schlacht: '+(S.duels&&S.duels.length));
chk(rankOrder().length===8&&/Achterheer/.test(rankHTML?rankHTML():'Achterheer'),'Rangliste mit 8 Heeren und deinem Namen');
// Übersicht in der Volkswahl und Spieloptionen-Seite ohne Fehler
newRun();render();
chk(/Achterheer/.test($('facP').innerHTML)&&/suOpen/.test($('facP').innerHTML),'Volkswahl zeigt Heeresname und ⚙ Spieloptionen');
SETUP.c=cfgLoad();const h=setupPage();
chk(!/undefined|NaN/.test(h)&&(h.match(/<select/g)||[]).length===7&&/armyN/.test(h),'Spieloptionen: 7 Gegnerplätze, Namensfeld');
SETUPA.suF('ba');chk(!SETUP.c.facs.includes('ba'),'Volk abwählen');
SETUP.c.facs=['zw'];SETUPA.suF('zw');chk(SETUP.c.facs.length===1,'letztes Volk bleibt');
// Server-Rechnung des Mehrspielers: cfg ohne Plätze
{const sv=S.cfg;S.cfg={n:4,nb:8,facs:FK};newRun();S.cfg={n:4,nb:8,facs:FK};setFac('or');chk(S.ai.every(a=>FAC[a.fac]),'Mehrspieler-cfg ohne seat');}
