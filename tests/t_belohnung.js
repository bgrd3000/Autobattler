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
// nur Rohstoffe, seltene Steine und Fundstücke landen im Lager; andere Arten (Kundschafter, Leben, Weg …) wirken anders
const add=b.plus?null:b.k==='rel'?1:(b.k==='roh'||b.k==='el'||b.k==='sel')?b.n:null;const nW=S.stash.length;
chk(S.bxMsg&&nW>=n0&&(add===null||nW===n0+add),'Sieg: Beute vergeben ('+bxTxt(b)+')');
applyRes({out:'win',casU:[],frames:[],mods:[],all:[]});chk(S.stash.length===nW,'Ergebnis zweimal: Beute nur einmal');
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
// Weitere Arten (33-beute-arten.js) und Wagnis-Felder (33-beute-wagnis.js)
{
const click=(a,v)=>CLICK({target:{closest:()=>({dataset:{a,v}})}});
const chk=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok',m)};
const run=()=>{cfgStore({n:4,nb:0,lives:5,rek:0,facs:FK.slice(),seat:[],army:'T'});newRun();click('fac','zw');};
const fight=()=>{click('autoD');click('go','deploy');click('autoP');click('fight');};
run();fight();click('skip');click('next');
S.tab[''].l=1;S.round=6;
const neu=['leben','ved','strang','kund','merc','pass','zier'],seen={};let bad='';
const big=MAPS.findIndex(M=>M.big&&!M.site),vil=MAPS.findIndex(M=>!M.site&&M.ruins&&M.ruins.length);
for(let n=0;n<1500;n++){const i=[big,vil,n%MAPS.length].find(j=>j>=0&&!MAPS[j].site&&n%3===[big,vil,n%MAPS.length].indexOf(j))??vil;const b=bxRoll(i);seen[b.k]=(seen[b.k]||0)+1;const t=bxTxt(b);if(!t||/undefined|NaN|\[object/.test(t))bad+=' '+b.k+':'+t;}
chk(!bad&&neu.every(k=>seen[k]),'neue Arten kommen vor, Texte sauber '+JSON.stringify(seen)+bad);
{let a=0;for(let n=0;n<300;n++)if(!BEUTE.k[bxRoll(n%MAPS.length,[],true).k].lager)a++;chk(a===0,'KI-Heere: nur Beute fürs Lager');}
// Leben
S.tab[''].l=2;chk(bxGive({k:'leben'})&&S.tab[''].l===1,'Leben: ein verlorenes Leben zurück');
S.tab[''].l=0;chk(!BEUTE.k.leben.ok()&&bxGive({k:'leben'})===''&&S.tab[''].l===0,'Leben: nur, wenn eines fehlt');
// Drillmeister
{const q0=S.units.map(u=>u.q||0).reduce((a,b)=>a+b,0);const t=bxGive({k:'ved',n:2});const q1=S.units.map(u=>u.q||0).reduce((a,b)=>a+b,0);chk(q1===q0+2&&/\+1 Güte/.test(t),'Drillmeister: zwei Regimenter +1 Güte ('+t+')');}
// seltene Einheit
{const L=bxStrL();if(L.length){const n0=S.units.length,t=bxGive(bxRoll.call(null,0)&&{k:'strang',t:L[0]});const u=S.units[S.units.length-1];chk(S.units.length===n0+1&&U[u.t].rare&&U[u.t].fac===S.fac&&!bxStrL().includes(u.t)&&/Strang/.test(t),'Neuer Strang: seltene Einheit des eigenen Volks ('+U[u.t].n+')');}else chk(false,'Zwerge haben seltene Einheiten');}
// Söldner
{const t=ewMercT(),r=S.round;bxGive({k:'merc',t});const u=S.units[S.units.length-1];chk(u.t===t&&u.tmp===r+1&&U[t].fac!==S.fac,'Söldner: kämpft die nächste Schlacht ('+U[t].n+')');
 S.round=r+1;hookEmit('round');chk(S.units.includes(u),'Söldner bleibt für die nächste Schlacht');S.round=r+2;hookEmit('round');chk(!S.units.includes(u),'Söldner geht danach');S.round=r;}
// Trophäe
{S.zier=[];const t=bxGive({k:'zier',z:'stein'});chk(S.zier[0]==='stein'&&/Runenstein/.test(t)&&!chronTitle().startsWith(ZIER.stein.ic)&&TROPH.beute.v()===1,'Trophäe: im Lager, zählt für „Beutestücke“, nicht mehr im Titel ('+chronTitle()+')');
 chk(/(^|,)beute[1-3]?/.test(trCode())||TROPH.beute.v()>=1,'Trophäe zählt für die Bestenliste (Beutestücke)');
 S.zier=Object.keys(ZIER);chk(!BEUTE.k.zier.ok(),'keine Trophäe doppelt');S.zier=[];}
// Wagnis und Weg und Kundschafter in einem Feldzug
run();WAGQ.p=1;WAGQ.ab=1;
fight();click('skip');
S.kund=0;S.bxPass=null;
const far=bxPassL(S.map.i)[0];S.bxPass=far;
click('next');
chk(S.phase==='route'&&S.ropts.some(i=>bioOf(i)===far)&&S.bxWeg!=null,'Weg: die Kartenwahl bietet ein Feld '+prBio('in',far,'d'));
const h=routeModal();
chk(/Weg vom letzten Sieg/.test(h),'Kartenwahl nennt den Weg');
const w=S.ropts.find(i=>S.rwd[i]&&S.rwd[i].wag);
chk(w!=null&&S.rwd[w].plus&&S.rwd[w].plus.k!==S.rwd[w].k&&/Wagnis/.test(h),'Wagnis-Feld: zwei verschiedene Beuten und Schild');
chk(Object.values(S.rwd).filter(b=>b.wag).length===1,'höchstens ein Wagnis je Wahl');
// Gegner stärker auf dem Wagnis-Feld
{S.rwdCur=null;const e=S.ai[0].army.find(u=>!isK(u))||S.ai[0].army[0];const a=bu(e,1,{}),pl=S.units.find(u=>!isK(u));const c=bu(pl,0,{});
 S.rwdCur={k:'roh',wag:1};const b=bu(e,1,{}),d=bu(pl,0,{});S.rwdCur=null;
 chk(b.max>a.max&&b.atk===a.atk+WAGQ.atk&&d.max===c.max,'Wagnis: nur der Gegner +LP und +Angriff ('+a.max+'→'+b.max+')');}
// Kundschafter: Bericht nach dem Draft der nächsten Runde
S.kund=0;bxGive({k:'kund'});click('route'+S.ropts[0]);
click('autoD');
chk(/Kundschafter melden/.test(S.kundTxt)&&/Regimenter/.test(S.kundTxt)&&!/undefined|NaN/.test(S.kundTxt),'Kundschafter: Bericht über den Gegner nach dem Draft');
WAGQ.p=0.35;WAGQ.ab=3;
// Regeltext
chk(/Drillmeister/.test(bxRules(a=>a.join('')))&&/Wagnis/.test(bxRules(a=>a.join(''))),'Regeln nennen die neuen Arten und das Wagnis');
// langer Feldzug mit allem
run();WAGQ.p=1;let k=0,err='';try{while(S.phase!=='over'&&k<12){fight();click('skip');click('next');if(S.evt&&typeof evPick==='function')try{evPick(0)}catch(e){};if(S.phase==='route'){const L=S.ropts;const j=L.find(i=>S.rwd[i]&&S.rwd[i].wag);click('route'+(j!=null?j:L[0]));}k++;}}catch(e){err=e.stack.split('\n').slice(0,6).join('|')}
WAGQ.p=0.35;
chk(!err&&(k>=6||S.phase==='over'),'Feldzug mit Wagnis-Feldern: '+k+' Schlachten ohne Fehler '+err);
}
