// Gewinn der Schlacht (33-gewinn.js): nach der Auswertung steht in S.gain, was dazugekommen ist; Schlachtbericht und Statuszeile zeigen es
{
const click=(a,v)=>CLICK({target:{closest:()=>({dataset:{a,v}})}});
const chk=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok',m)};
globalThis.clearTimeout=()=>0;const LS={};globalThis.localStorage={getItem:k=>(k in LS?LS[k]:null),setItem:(k,v)=>{LS[k]=String(v)},removeItem:k=>delete LS[k]};
const run=f=>{cfgStore({n:4,nb:0,lives:5,facs:FK.slice(),seat:[],army:'T'});newRun();click('fac',f||'zw');};
run('zw');
const fake=(out)=>({out,rep:[],frames:[],mods:[],all:[],casU:[],mor:[50,50],bf:[0,0]});
const ap=(out,pre)=>{S.map=S.map||{i:0,n:'x',mods:[]};S.bxR=S.trR=S.qR=S.mkR=S.glR=S.tatR=S.rufR=S.hwinR=-1;pre&&pre();applyRes(fake(out));return S.gain;};
// Beute des Schlachtfelds bei Sieg
let G=ap('win',()=>{S.rwdCur={k:'roh',st:'h',n:2,q:2};S.hortOn=false;});
chk(G&&G.items.length>=1&&G.items.some(x=>x.it.type==='st'&&x.it.k==='h'&&x.it.q===2&&x.n===2),'Sieg: Beute steht im Gewinn, gleiche Steine zusammengefasst ('+(G&&gwList(G).join(', '))+')');
chk(/Gewonnen/.test(gwBox())&&/class="gwi"/.test(gwBox())&&/<b>2×<\/b>/.test(gwBox()),'Kasten „Gewonnen“ mit Kachel und Anzahl');
chk(/Gewonnen:<\/b> .*2× /.test(gwLine()),'Statuszeile nennt den Gewinn');
chk(REPTOP.includes(gwBox),'Kasten hängt im Schlachtbericht (REPTOP)');
// Gegenstand
G=ap('win',()=>{const r=Object.keys(RELI)[0];S.rwdCur={k:'rel',r,q:4};});
chk(G&&G.items.some(x=>x.it.type==='rel'&&x.it.q===4)&&/Gegenstand/.test(gwBox()),'Gegenstand als Beute erscheint mit Güte');
// Niederlage: nichts gewonnen, entgangene Beute genannt
const n0=S.stash.length;G=ap('loss',()=>{S.rwdCur={k:'roh',st:'h',n:2,q:2};});
chk(G&&!G.items.length&&G.miss&&S.stash.length===n0&&/entgangen/.test(gwBox())&&!/<h3>Gewonnen/.test(gwBox())&&/entgangen/.test(gwLine()),'Niederlage: keine Beute, „entgangen“ wird genannt');
// nichts zu melden
G=ap('loss',()=>{S.rwdCur=null;});
chk((G===null||!gwList(G).length)&&(G!==null||gwBox()===''),'ohne Gewinn kein Kasten');
// andere Module: was nach der Schlacht ins Lager kommt, erscheint von selbst; Nachrichten aus GEWINN.news
{const a=gwSnap();S.stash.push({type:'st',k:'k',q:3});S.rek=(S.rek||0)+80;S.tmap=(S.tmap||0)+1;S.qMsg='<b>Auftrag erfüllt (Test):</b> Lohn.';
 const D=gwDiff(a,{out:'win'});S.qMsg='';
 chk(D.items.length===1&&D.rek===80&&D.tmap===1&&D.news.length===1&&/Auftrag erfüllt/.test(D.news[0]),'Lager, Rekruten, Schatzkarte und Nachrichten anderer Module werden erfasst');
 S.gain=D;chk(/80 Rekruten/.test(gwBox())&&/Schatzkarte/.test(gwBox())&&/gwnews/.test(gwBox()),'Kasten zeigt Rekruten, Schatzkarte und Nachrichten');}
// neue Runde räumt auf
S.gain={items:[],chr:[],rek:1,tmap:0,news:[],miss:''};hookEmit('round');chk(S.gain===null,'neue Runde: Gewinn der letzten Schlacht ist weg');
}
