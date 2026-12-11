// Die Kompanie (33-kompanie.js, 33-kompanie-talente.js, 33-kompanie-meilensteine.js, 44-kompanie.js) und die Kurve (AIX)
if (typeof KOMPQ === 'undefined') console.log('ok Kompanie zurückgehalten (module.json hold, Florens 11.12.: Rogue-like-Teile raus)');
else {
const click=(a,v)=>CLICK({target:{closest:()=>({dataset:{a,v}})}});
const chk=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok',m)};
// ohne Speicher (Testlauf, Server): alles ruht
cfgStore({n:4,nb:0,lives:3,rek:0,facs:FK.slice(),seat:[],army:'T'});newRun();
chk(!kompOn()&&facZu('mb')===''&&heroOffen('wPL')&&kompHQHTML()==='','ohne Speicher: keine Kompanie, nichts gesperrt');
click('fac','mb');chk(S.fac==='mb'&&!S.kompE,'ohne Speicher: jedes Volk wählbar, keine Kriegserfahrung');
// mit Speicher (im Testlauf ruht die Kompanie sonst: tests/lauf.js)
KOMPQ.aus=0;
globalThis.clearTimeout=()=>0;const LS={};globalThis.localStorage={getItem:k=>(k in LS?LS[k]:null),setItem:(k,v)=>{LS[k]=String(v)},removeItem:k=>delete LS[k]};
const run=f=>{cfgStore({n:4,nb:0,lives:3,rek:0,facs:FK.slice(),seat:[],army:'T'});newRun();click('fac',f||'zw');};
const rep=win=>({out:win?'win':'loss',kd:0,casU:[],mods:[],all:[],frames:[{t:140}],rep:[{side:0,id:1,t:Object.keys(U)[0],n0:20,n:15,alive:true},{side:1,id:3,t:Object.keys(U)[0],n0:20,n:10,alive:true}]});
const fake=win=>{S.round++;applyRes(rep(win));};
const ende=()=>{S.tab['']=S.tab['']||{w:0,l:0};S.tab[''].l=lives();next();};
newRun();
chk(kompOn()&&kompLoad().xp===0&&kompStufe()===1,'neue Kompanie: Stufe 1, keine Kriegserfahrung');
chk(['or','gr','mb','sr'].every(f=>facZu(f))&&['ba','de','zw','he'].every(f=>!facZu(f)),'gesperrt: Orks, Hain, Moorbrut, Sonnenreich – offen: Barbaren, Dunkelelfen, Zwerge, Hochelfen');
chk(facReihe().slice(-4).every(f=>facZu(f))&&facReihe().slice(0,4).every(f=>!facZu(f))&&facReihe().length===FK.length,'Volkswahl: gesperrte Völker alle zusammen unten ('+facReihe().join(',')+')');
click('fac','mb');chk(!S.fac&&S.step==='fac'&&/nicht freigeschaltet/.test(S.msg),'gesperrtes Volk lässt sich nicht wählen');
chk(Object.keys(HELDW).every(c=>!heroOffen(c))&&!heroFree('zw').some(c=>HELDW[c])&&heroOffen(Object.keys(HERO).find(c=>!HELDW[c])),'Wanderer der Ferne gesperrt, andere Helden frei');
// alle Völker der Spieloptionen gesperrt → alles offen
S.cfg.facs=['mb','gr'];chk(!facZu('mb'),'nur gesperrte Völker in den Spieloptionen: offen');
run('zw');chk(S.fac==='zw','offenes Volk wählbar');
// Kriegserfahrung im Feldzug
fake(true);chk(kompSumme()===KOMPQ.schlacht+KOMPQ.sieg,'Sieg: Schlacht + Sieg ('+kompSumme()+')');
applyRes(rep(true));chk(kompSumme()===5,'Ergebnis zweimal in derselben Runde: einmal gezählt');
fake(false);chk(kompSumme()===7,'Niederlage: nur die Schlacht');
for(let i=0;i<3;i++)fake(true);
S.troph={a:{s:3,r:2},b:{s:1,r:3}};
ende();
const K1=kompLoad();
chk(S.phase==='over'&&S.kompBank&&K1.runs===1&&K1.best===S.round&&K1.siege===S.tab[''].w&&K1.gold===1,'Ende: Feldzug, Rekord, Siege, Gold-Trophäe in der Kompanie');
{const ts=Object.values(S.troph).reduce((a,x)=>a+x.s,0);chk(K1.xp===22+ts+S.round*KOMPQ.rekord&&K1.xp===K1.ges,'Kriegserfahrung: Schlachten, Siege, Trophäen, Rekord ('+K1.xp+')');}
chk(K1.ms.gold&&!facZu('gr')&&S.kompNeu.includes('gold'),'Gold-Trophäe schaltet den Welkenden Hain frei');
const n1=K1.xp;kompBank();chk(kompLoad().xp===n1&&kompLoad().runs===1,'Abrechnung nur einmal');
const ov=lbOver();chk(/Die Kompanie/.test(ov)&&/Trophäen/.test(ov)&&/Neuer Rekord/.test(ov)&&/Welkender Hain/.test(ov),'Abrechnung am Ende: Gründe, Freischaltung');
chk(runRes().ko===kompStufe()&&kompStufe()>1,'Bestenliste: Stufe der Kompanie ('+kompStufe()+')');
// Talente kaufen
LS[KOMPQ.key]=JSON.stringify({...kompLoad(),xp:5});
chk(/fehlen 5/.test(kompKauf('rekruten'))&&!kompLoad().tal.rekruten,'zu wenig Kriegserfahrung: kein Ausbau');
LS[KOMPQ.key]=JSON.stringify({...kompLoad(),xp:1000});
click('kompKauf','rekruten');chk(kompLoad().tal.rekruten===1&&kompLoad().xp===990,'Ausbau Rang 1 kostet 10');
['rekruten','rekruten','veteran','vorrat','haendler','offiziere','banner','ruf','kontakte','kontakte','kontakte'].forEach(k=>kompKauf(k));
chk(kompLoad().tal.rekruten===3&&/voll/.test(kompKauf('rekruten'))&&kompLoad().tal.kontakte===3,'drei Ränge, dann voll');
// Wirkung im nächsten Feldzug
const hq0={...HEROQ};
run('zw');
chk(S.units.filter(u=>!isK(u)).every(u=>u.xp===8&&u.s===3),'Gedrillte Rekruten Rang 3: Startheer ★★');
chk(S.stash.filter(s=>s.type==='st'&&s.q===2&&!ESK.includes(s.k)&&!ESR.includes(s.k)).length>=1&&S.stash.filter(s=>ESK.includes(s.k)).length>=2&&S.stash.some(s=>ESR.includes(s.k)),'Vorräte und Kontakte: Rohstoff, zwei Element-Steine, ein seltener Stein');
chk(HEROQ.pack===hq0.pack*1.5&&HEROQ.win===hq0.win*1.5,'Bekannter Name: Heldenchancen ×1,5');
{
 // Händler: das erste Pack hat einen Stein mehr Güte als ohne Talent (gleicher Zufall)
 const saat=()=>{let a=7;Math.random=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
 const M=Math.random;saat();openPacks();const mit=S.dr.packs[0].reduce((a,x)=>a+x.q,0);
 const K=kompLoad();K.tal.haendler=0;LS[KOMPQ.key]=JSON.stringify(K);saat();openPacks();const ohne=S.dr.packs[0].reduce((a,x)=>a+x.q,0);Math.random=M;
 chk(mit===ohne+1,'Gute Händler Rang 1: erstes Pack eine Güte mehr ('+ohne+' → '+mit+')');K.tal.haendler=1;LS[KOMPQ.key]=JSON.stringify(K);}
// Offiziere und Banner im Kampfbild, nur eigene Regimenter
{const u=S.units.find(x=>!isK(x));u.pos=u.pos||{x:5,y:5};const mit=bu(u,0);const K=kompLoad();const t=K.tal;K.tal={};LS[KOMPQ.key]=JSON.stringify(K);const ohne=bu(u,0);K.tal=t;LS[KOMPQ.key]=JSON.stringify(K);
 chk(mit.max===Math.max(1,Math.round(ohne.max*1.04))&&mit.ld===ohne.ld+1,'Offiziere +4 % LP, Banner +1 Mut ('+ohne.max+' → '+mit.max+')');
 const a=S.ai[0].units.find(x=>!isK(x));if(a)a.pos=a.pos||{x:5,y:5};chk(!a||bu(a,1).max===bu(a,1).max&&(()=>{const b1=bu(a,1);K.tal={};LS[KOMPQ.key]=JSON.stringify(K);const b0=bu(a,1);K.tal=t;LS[KOMPQ.key]=JSON.stringify(K);return b1.max===b0.max})(),'Feinde bekommen keinen Bonus');}
// Veteranenschule: Überlebende +1
{const u=S.units.find(x=>!isK(x));const x0=u.xp;S.round++;applyRes({...rep(true),casU:[[0,u.uid,0]]});chk(u.xp===x0+BEW.teil+BEW.ueber+1,'Veteranenschule: Überlebende +1 Erfahrung ('+x0+' → '+u.xp+')');}
// neuer Feldzug: Heldenchancen zurück
newRun();chk(HEROQ.pack===hq0.pack&&HEROQ.win===hq0.win,'neuer Feldzug: Heldenchancen wieder normal');
// Hauptquartier
chk(!/ktal/.test(kompHQHTML())&&/Kriegserfahrung/.test(kompHQHTML()),'Hauptquartier zu: nur die Kopfzeile');
click('kompHQ');const hq=kompHQHTML();
chk(Object.values(KTAL).every(T=>hq.includes(T.n))&&Object.values(KMEIL).every(M=>hq.includes(M.n))&&!/undefined|NaN/.test(hq),'Hauptquartier offen: alle Talente und Meilensteine, ohne undefined');
// Meilensteine
{const K=kompLoad();K.best=10;K.runs=3;K.siege=10;LS[KOMPQ.key]=JSON.stringify(K);run('ba');fake(false);S.tab['']={w:0,l:3};next();
 chk(['narben','zehnsiege','dreifeld','ferne'].every(k=>kompLoad().ms[k])&&FK.every(f=>!facZu(f))&&Object.keys(HELDW).every(heroOffen),'alle Meilensteine: alle Völker und Wanderer frei');}
// auflösen
click('kompReset');chk(S.kompResetQ===1&&kompLoad().runs>0,'Auflösen fragt erst nach');
click('kompReset','1');chk(kompLoad().runs===0&&kompLoad().xp===0&&facZu('mb'),'Kompanie aufgelöst: von vorn');
// Mehrspieler: keine Kompanie
S.mp={};chk(!kompOn()&&!facZu('mb'),'Mehrspieler: keine Kompanie');S.mp=null;
// Kurve: Druck ab Schlacht 3
chk(!aiPress(2)&&aiPress(3).hpP===8&&!aiPress(3).atk&&aiPress(5).atk===1&&!aiPress(5).ld&&aiPress(6).ld===1&&aiPress(7).hpP===40,'Kurve: ab Schlacht 3 +8 % je Schlacht, Angriff ab 5, Mut ab 6');
// Regeltext
chk(REAKX.some(f=>/Die Kompanie/.test(f())),'Regeltext');
}
