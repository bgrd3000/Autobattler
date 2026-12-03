// Beute je Schlachtfeld (33-belohnung.js)
{
const click=(a,v)=>CLICK({target:{closest:()=>({dataset:{a,v}})}});
const chk=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok',m)};
globalThis.clearTimeout=()=>0;const LS={};globalThis.localStorage={getItem:k=>(k in LS?LS[k]:null),setItem:(k,v)=>{LS[k]=String(v)},removeItem:k=>delete LS[k]};
const run=rek=>{cfgStore({n:4,nb:0,lives:5,rek,facs:FK.slice(),seat:[],army:'T'});newRun();click('fac','zw');};
const fight=()=>{click('autoD');click('go','deploy');click('autoP');click('fight');};
// Würfeln: alle Arten kommen vor, Texte stimmen
run(0);
const seen={},ks=new Set();let bad=0;
for(let n=0;n<400;n++){const i=MAPS.findIndex((M,j)=>!M.site&&j===n%MAPS.length);if(i<0)continue;const b=bxRoll(i);seen[b.k]=(seen[b.k]||0)+1;
 const t=bxTxt(b);if(!t||/undefined|NaN/.test(t))bad++;if(b.k==='rek')ks.add('rek');if(b.k==='sel'&&!MAPS[i].big)bad++;if(b.st&&!RES[b.st])bad++;}
chk(!bad&&seen.roh&&seen.el&&seen.rel&&!seen.rek,'Beute würfeln: Rohstoffe, Grundstein, Gegenstand; ohne Rekruten-Option keine Rekruten '+JSON.stringify(seen));
const big=MAPS.findIndex(M=>M.big&&!M.site);
if(big>=0){let s=0;for(let n=0;n<300;n++)if(bxRoll(big).k==='sel')s++;chk(s>0,'große Felder geben manchmal einen seltenen Stein ('+s+'/300)');}
const vil=MAPS.findIndex(M=>!M.site&&M.village&&M.village.length);
S.cfg.rek=1;let r=0;for(let n=0;n<200;n++)if(bxRoll(vil).k==='rek')r++;S.cfg.rek=0;
if(typeof REKO!=='undefined')chk(r>60,'Dorf mit Rekruten-Option: oft Rekruten ('+r+'/200)');
else chk(r===0,'Rekruten zurückgehalten: keine Rekruten-Beute');
// Kartenwahl zeigt die Beute
fight();click('skip');click('next');
chk(S.phase==='route'&&S.ropts.every(i=>S.rwd[i]||(S.rspec&&S.rspec.i===i)||S.hort===i),'Kartenwahl: jedes Feld hat Beute');
const h=routeModal();
chk((h.match(/class="rwd"/g)||[]).length===Object.keys(S.rwd).length&&/Beute bei Sieg/.test(h),'Kartenwahl zeigt „Beute bei Sieg“');
chk(new Set(Object.values(S.rwd).map(b=>b.k)).size>=Math.min(2,Object.keys(S.rwd).length),'die Felder bieten verschiedene Arten');
// Feld wählen, gewinnen → Beute im Lager
const i=S.ropts.find(j=>S.rwd[j]);const b=S.rwd[i];click('route'+i);
chk(S.rwdCur===b,'gewähltes Feld merkt sich seine Beute');
const n0=S.stash.length;applyRes({out:'win',casU:[],frames:[],mods:[],all:[]});
const add=b.k==='rek'?0:b.k==='rel'?1:b.n;
chk(S.stash.length===n0+add&&S.bxMsg,'Sieg: Beute im Lager ('+bxTxt(b)+')');
applyRes({out:'win',casU:[],frames:[],mods:[],all:[]});chk(S.stash.length===n0+add,'Ergebnis zweimal: Beute nur einmal');
startRound();chk(/Beute vom Schlachtfeld/.test(S.msg0),'Meldung zur nächsten Runde');
// Niederlage: nichts
S.rwdCur={k:'roh',st:'e',n:2,q:2};S.bxR=0;S.round++;const n1=S.stash.length;applyRes({out:'loss',casU:[],frames:[],mods:[],all:[]});
chk(S.stash.length===n1&&!S.rwdCur,'Niederlage: keine Beute');
// Rekruten-Beute
if(typeof REKO!=='undefined'){run(1);rekHead();const r0=S.rek;bxGive({k:'rek',n:80});chk(S.rek===r0+80,'Rekruten-Beute erhöht den Vorrat');}
chk(typeof REKO!=='undefined'||!/Rekruten/.test(bxRules(a=>a.join(''))),'Regeltext nennt Rekruten nur mit dem Modul');
// Mehrspieler: keine Beute
S.mp={};chk(!routeTag(S.map.i).includes('rwd')&&!bxOn(),'Mehrspieler: keine Beute');S.mp=null;
// KI-Heere bekommen Beute nach ihren Siegen
{run(0);const a=S.ai[0],b=S.ai[1];const sa=(a.stash||[]).length+(a.rels||[]).length;
 hookEmit('duel',a,b,{out:'win',cas:[]});chk((a.stash||[]).length+(a.rels||[]).length>sa&&a.bxN===1,'KI-Duell gewonnen: Beute ins Lager der KI');
 const sb=(b.stash||[]).length+(b.rels||[]).length;hookEmit('duel',a,b,{out:'draw',cas:[]});chk((b.stash||[]).length+(b.rels||[]).length===sb,'Unentschieden: keine Beute');
 const o=S.opp,so=(o.stash||[]).length+(o.rels||[]).length;S.bxR2=0;applyRes({out:'loss',casU:[],frames:[],mods:[],all:[]});
 chk((o.stash||[]).length+(o.rels||[]).length>so,'KI schlägt den Spieler: Beute für die KI');}
// ganzer Feldzug läuft
run(1);let k=0;try{while(S.phase!=="over"&&k<8){fight();click('skip');click('next');if(S.evt&&typeof evPick==='function')try{evPick(0)}catch(e){};if(S.phase==='route')click('route'+S.ropts[0]);k++;}}catch(e){console.log("FAIL loop",k,S.phase,S.step,e.stack.split("\n").slice(0,8).join("|"))}
chk(k>=4,'Feldzug mit Beute: '+k+' Schlachten ohne Fehler');
}
