// Trophäen im Feldzug (33-trophaeen.js): Zählen, Stufen, Meldung, Chronik, Saal, Bestenliste
{
const click=(a,v)=>CLICK({target:{closest:()=>({dataset:{a,v}})}});
const chk=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok',m)};
globalThis.clearTimeout=()=>0;const LS={};globalThis.localStorage={getItem:k=>(k in LS?LS[k]:null),setItem:(k,v)=>{LS[k]=String(v)},removeItem:k=>delete LS[k]};
const run=()=>{cfgStore({n:4,nb:0,lives:5,rek:0,facs:FK.slice(),seat:[],army:'T'});newRun();click('fac','zw');};
const rep=(win,o={})=>({out:win?'win':'loss',kd:o.kd||0,casU:[],mods:[],all:[],frames:[{t:o.t||140}],
 rep:[{side:0,id:1,t:Object.keys(U)[0],n0:20,n:o.lost?0:15,alive:!o.lost},{side:0,id:2,t:Object.keys(U)[0],n0:20,n:20,alive:true},
      {side:1,id:3,t:Object.keys(U)[0],n0:o.foe||40,n:o.crush?2:20,alive:true}]});
const fake=(win,o)=>{S.round++;applyRes(rep(win,o));};
// Register: jede Trophäe vollständig, Kürzel passen zum Format des Servers
chk(Object.entries(TROPH).every(([k,T])=>/^[a-z]{2,10}$/.test(k)&&T.n&&T.ic&&T.d&&TRG[T.g]&&T.st.length===3&&T.st[0]<=T.st[1]&&T.st[1]<=T.st[2]&&typeof T.v==='function'),'jede Trophäe hat Gruppe, Name, Zeichen, Text, drei Schwellen');
chk(Object.keys(TROPH).length>=40&&FK.every(f=>TROPH['std'+f])&&BOSSM.every((B,m)=>TROPH['fuerst'+String.fromCharCode(97+m)]),'viele Trophäen ('+Object.keys(TROPH).length+'): Standarte je Volk, Schädel je Fürst');
run();
chk(S.troph&&!Object.keys(S.troph).length&&trCode()==='','neuer Feldzug ohne Trophäen');
// Siegesserie: Bronze nach 4, Silber nach 7 – eine Niederlage setzt die Serie zurück, die Trophäe bleibt
for(let i=0;i<4;i++)fake(true);
chk(S.troph.serie&&S.troph.serie.s===1,'Siegesserie Bronze nach 4 Siegen in Folge');
fake(false);for(let i=0;i<3;i++)fake(true);
chk(S.troph.serie.s===1&&trZ().lauf===3,'Niederlage setzt die Serie zurück, Bronze bleibt');
for(let i=0;i<4;i++)fake(true);
chk(S.troph.serie.s===2&&S.troph.serie.r===S.round,'Silber nach 7 in Folge, mit Schlacht');
// vernichtend, Übermacht, ohne Verlust, Blitz, Lager
run();
fake(true,{crush:1,foe:90,t:20,kd:1});
chk(S.troph.vern&&S.troph.vern.s===1,'vernichtender Sieg → Blutiges Banner');
chk(S.troph.ueber&&S.troph.ueber.s===3&&trZ().ueber===2.2,'Sieg gegen 2,25-fache Stärke → Übermacht Gold ('+trZ().ueber+')');
chk(S.troph.ohne&&S.troph.blitz,'ohne Verlust und Blitzsieg');
fake(true,{lost:1,t:140,kd:1});
chk(trZ().ohne===1&&trZ().blitz===1&&trZ().lager===2,'Verlust oder langsam zählt nicht, Lager zählt');
{const r=rep(true,{crush:1});r.rep[0].n=2;r.rep[1].n=2;S.round++;applyRes(r);chk(trZ().vern===1,'vernichtend, aber schwere eigene Verluste: kein Blutiges Banner');}
fake(false,{crush:1,foe:200,t:5,kd:1});
chk(trZ().vern===1&&trZ().ueber===2.2&&trZ().lager===2,'Niederlagen zählen für keine Siegtrophäe');
// Meldung in der nächsten Runde und Chronik
S.troMsg='';fake(true,{kd:1});
chk(S.troph.lager&&/Brennende Lager \(Bronze\)/.test(S.troMsg),'neue Trophäe wird gemeldet');
startRound();chk(/Trophäe errungen:.*Brennende Lager/.test(S.msg0)&&!S.troMsg,'Meldung zur nächsten Runde');
chk((S.chron||[]).some(e=>e.k==='troph'&&/Brennende Lager/.test(e.t)),'Eintrag in der Chronik');
applyRes(rep(true,{kd:1}));chk(trZ().n===5,'Ergebnis zweimal: nur einmal gezählt');
// Beute besonderer Schlachten: Standarte je Volk, Fürst, Kriegsherr, Wildnis
const opp0=S.opp;S.opp={n:'X',fac:FK[1]};fake(true);chk(S.troph['std'+FK[1]]&&S.troph['std'+FK[1]].s===2,'erster Sieg gegen ein Volk → seine Standarte');
S.opp={n:'B',neu:1,fac:'nm',boss:{k:'monster',m:1,n:'Ymir'}};fake(true);chk(S.troph.fuerstb&&S.troph.fuerstb.s===3&&!S.troph['stdnm'],'Fürst besiegt → sein Schädel (Gold)');
S.opp={n:'H',neu:1,fac:FK[2],boss:{k:'herr',f:FK[2],n:'Kriegsherr'}};fake(true);chk(S.troph.herr&&!S.troph['std'+FK[2]],'Kriegsherr besiegt → Krone, keine Standarte');
S.opp={n:'W',neu:1,fac:'nm'};const nw=trZ().neu;fake(true);chk(trZ().neu===nw+1&&S.troph.neu,'Heer der Wildnis → Wildnisjäger');
S.opp={n:'Y',fac:FK[3]};fake(false);chk(!S.troph['std'+FK[3]],'Niederlage bringt keine Standarte');S.opp=opp0;
// knapp, zerschlagen, letzte Stehende, Schlächter
{const r=rep(true);r.tb=1;r.brk=1;r.rep[0].n=1;r.rep[1].n=2;r.rep[0].kl=6;S.round++;applyRes(r);
 chk(S.troph.knapp&&trZ().brk>=1&&S.troph.letzte&&S.troph.kl&&S.troph.kl.s===2,'knapper Sieg, Heer gebrochen, letzte Stehende, Schlächter-Regiment (6)');}
// Erzfeind: Stufe beim Fall
S.nem={ai:'X',n:'Grimm',lv:2};S.troNem=2;S.nem=null;fake(true);
chk(S.troph.erz&&S.troph.erz.s===2,'Erzfeind Stufe 2 gefallen → Kopf des Erzfeinds Silber');
// Helden, Beute, Bezwinger
S.zier=['stein','horn'];S.hfound=['a','b','c','d'];S.ausSieg=5;trPruef();
chk(S.troph.beute.s===1&&S.troph.helden.s===2&&S.troph.bezw.s===3,'Beutestücke, Heldenrunde, Bezwinger aller Heere');
S.units.slice(0,3).forEach(u=>{u.s=4;u.q=6;});trPruef();chk(S.troph.alt&&S.troph.alt.s===2&&S.troph.guete&&S.troph.guete.s===2,'Altgediente und Meisterhandwerk aus dem Heer');
// Code für die Bestenliste: Gold zuerst, Format wie server.js
const c=trCode();
chk(/(^|,)bezw3(,|$)/.test(c)&&/^[a-z]+3/.test(c)&&/^[a-z]{2,10}[1-3](,[a-z]{2,10}[1-3]){0,79}$/.test(c)&&runRes().tr===c,'runRes schickt die Trophäen mit ('+c+')');
const H=trLies('bezw3,quatsch2,serie9,Erz1');chk(!H.quatsch&&!H.serie&&!H.erz&&H.bezw.s===3,'unbekannte oder kaputte Kürzel werden übergangen');
const l=trLeiste(c);
chk((l.match(/class="tphk s3"/g)||[]).length>=1&&/title="Bezwinger aller Heere \(Gold\)"/.test(l),'Leiste in Stufenfarben mit Namen');
const viel=Object.keys(TROPH).map(k=>k+'1').join(',');chk((trLeiste(viel).match(/<i /g)||[]).length===TROQ.leiste+1&&/\+\d+/.test(trLeiste(viel)),'viele Trophäen: Leiste gekürzt mit „+n“');
chk(trLeiste('')===''&&trLeiste(undefined)==='','alter Eintrag ohne Trophäen: keine Leiste');
lbTake({list:[{id:'a',name:'A',fac:'zw',nb:0,lv:1,n:5,w:4,l:0,sc:900,tr:c,t:Date.now()},{id:'b',name:'B',fac:'zw',nb:0,lv:1,n:5,w:4,l:0,sc:800,t:Date.now()}],stats:null});
const h=lbTable();chk((h.match(/class="tphl"/g)||[]).length===1,'Bestenliste zeigt die Leiste nur bei Einträgen mit Trophäen');
// Trophäenberg (44-trophaeen-berg.js): jedes Sprite rechteckig, nur bekannte Farben, jede Trophäe hat ein Sprite
chk(Object.entries(BERGSPR).every(([n,R])=>R.every(r=>r.length===R[0].length)&&R.join('').split('').every(ch=>ch==='.'||BERGPAL[ch]||'dmlcCgG'.includes(ch))),'Sprites des Trophäenbergs sauber');
chk(Object.keys(TROPH).every(k=>bergWas(k).every(e=>BERGSPR[e[0]])),'jede Trophäe hat ein Bild aus bekannten Sprites');
chk(new Set(Object.keys(BERGWAS).map(k=>JSON.stringify(BERGWAS[k]))).size===Object.keys(BERGWAS).length,'keine zwei Trophäen mit demselben Bild');
chk(bergMass(0).hoch<bergMass(30).hoch&&bergMass(30).hoch<=bergMass(200).hoch&&bergMass(200).halb<=BERG.w/2,'Berg wächst mit den Trophäen und bleibt im Bild');
{const B={cx:84,halb:60,boden:40,ober:x=>Math.abs(x-84)>60?41:20};const P=bergPlaetze(30,B);chk(P.length>=10&&P.every(p=>p.x>=0&&p.x<=BERG.w&&p.by<=41),'Plätze auf dem Berg ('+P.length+')');}
chk(trBerg(c,'a')===trLeiste(c)&&trBerg('','a')==='','ohne Leinwand (Testlauf): Zeichen-Leiste statt Bild');
// Saal
const sa=trSaalHTML();
chk(/Trophäensaal/.test(sa)&&(sa.match(/class="tphc /g)||[]).length===Object.keys(S.troph).length&&/class="tphg">Beute aus besonderen Schlachten/.test(sa)&&/2,2-fach/.test(sa)&&!/undefined|NaN/.test(sa),'Trophäensaal am Ende');
S.phase='over';chk(lbOver().indexOf('Trophäensaal')<lbOver().indexOf('>Bestenliste<'),'Saal steht vor der Bestenliste');
run();chk(/keine Trophäe/.test(trSaalHTML()),'Saal ohne Trophäen');
chk(/Trophäen:/.test(rulesHTML?rulesHTML():''),'Regeltext');
// echter Feldzug: läuft ohne Fehler, zählt jede Schlacht
run();const fight=()=>{click('autoD');click('go','deploy');click('autoP');click('fight');};
let n=0;for(let i=0;i<6&&S.phase!=='over';i++){fight();n++;click('skip');if(S.phase==='over')break;click('next');const j=(S.ropts||[])[0];if(j!=null)click('route'+j);}
chk(trZ().n===n&&!/undefined|NaN/.test(trSaalHTML()),'echte Schlachten: '+n+' gezählt, Trophäen '+(trCode()||'keine'));
}
