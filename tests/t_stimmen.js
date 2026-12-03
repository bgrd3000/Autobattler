// Reden der Generäle (33-foe-stimmen.js), Stimmen im Lager (42-stimmen.js), Gütebalken und Werkstatt je Volk (42-forge-volk.js)
{
const click=(a,v)=>CLICK({target:{closest:()=>({dataset:{a,v}})}});
const chk=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok',m)};
globalThis.clearTimeout=()=>0;const LS={};globalThis.localStorage={getItem:k=>(k in LS?LS[k]:null),setItem:(k,v)=>{LS[k]=String(v)},removeItem:k=>delete LS[k]};
const run=f=>{cfgStore({n:4,nb:0,lives:5,facs:FK.slice(),seat:[],army:'T'});newRun();click('fac',f||'zw');};
const txt=R=>R.P.join(' ').replace(/<[^>]+>/g,'');
// Reden
const VS=[...FK,...Object.keys(NEUF)];
chk(VS.every(f=>FOEV[f]&&FOEV[f].hi.length>=(NEUF[f]?2:4)&&FOEV[f].bye&&FOEV[f].bye.length&&typeof FOEV[f].won==='string'&&typeof FOEV[f].lost==='string'),'alle Völker und neutralen Heere: viele Anreden, Rückblicke, Schlusswort');
run('zw');click('autoD');
let bad=0;const first=new Set(),all=new Set();
for(const f of VS){S.opp.fac=f;S.opp.gn=null;for(let i=0;i<12;i++){const R=foeSpeech(S.opp),t=txt(R);if(/undefined|NaN|\$\{/.test(t))bad++;first.add(f+R.P[0]);all.add(t);}}
S.opp.fac=S.ai[(S.round-1)%S.ai.length].fac;
chk(!bad,'keine Lücken im Text');
chk(first.size>=VS.length*3,'Anreden wechseln ('+first.size+' verschiedene)');
chk(all.size>=VS.length*10,'Reden fast nie gleich ('+all.size+' von '+VS.length*12+')');
// neutrales Heer spricht mit eigenem Anführer
S.round=4;neuSwap('nm');hookEmit('round');
chk(S.foeTalk&&S.foeTalk.ai===S.opp.n&&VOLK.nm.nem.includes(S.foeTalk.gn),'Monster: Anführer mit eigenem Namen ('+(S.foeTalk&&S.foeTalk.gn)+')');
chk(S.foeTalk&&!/Regimenter? warte/.test(txt(S.foeTalk))&&/\*/.test(txt(S.foeTalk)),'Monster sprechen nicht wie Generäle');
// Stimmen im Lager (mit kleinem DOM-Ersatz)
run('or');click('autoD');click('go','deploy');
const B=document.body;const Q={innerHTML:'',classList:{add(){},remove(){}},setAttribute(){},offsetWidth:0};
document.body={appendChild(){}};const gid=document.getElementById;document.getElementById=id=>id==='barkQ'?Q:gid(id);
const u=S.units.find(x=>!isK(x)&&!x.pos);BK.t=0;const p0=BARKQ.place;BARKQ.place=1;
chk(dpPut(u,40,90)&&/<b>/.test(Q.innerHTML)&&Q.innerHTML.includes(U[u.t].n),'Aufstellen: das Regiment sagt etwas ('+Q.innerHTML.replace(/<[^>]+>/g,' ').trim()+')');
BARKQ.place=p0;
const r=Object.keys(RELI).find(k=>slotOf(k)==='b');S.stash.push({type:'rel',r,q:3});BK.t=0;
chk(equipSlot(u,S.stash.length-1)&&Q.innerHTML.includes(RELI[r].n),'Ausrüsten: Träger kommentiert den Gegenstand');
const C=Object.keys(CHR).find(c=>CHR[c].fac==='or'&&CHR[c].gen&&!CHR[c].free);const ch={id:S.uid++,c:C,q:0};S.chr.push(ch);BK.t=0;
attach(ch,u);chk(u.ch===ch&&Q.innerHTML.includes(CHR[C].n)&&/<small>/.test(Q.innerHTML),'Charakter zuweisen: Anführer spricht, Regiment antwortet');
BK.t=Date.now();Q.innerHTML='';chk(!bark('X','Y')&&Q.innerHTML==='','höchstens eine Blase in kurzer Zeit');
document.body=B;document.getElementById=gid;
// Gütebalken
run('he');S.stash.push({type:'st',k:'k',q:5},{type:'st',k:'F',q:3},{type:'st',k:'I',q:3},{type:'st',k:'R',q:3});
const n=S.stash.length;S.alc=[n-4,n-3,n-2];const sel=S.alc.map(i=>S.stash[i]);
const G=fgG(sel.filter(isElSt).map(st=>[RES[st.k].el,stQ(st)]));const h=forgeHint(sel);
chk(/class="fgbar"/.test(h)&&h.includes('Güte '+G+' · '+rarOf(fgRarQ(G)).n),'Gütebalken mit Güte '+G);
chk(/mit den besten Steinen im Lager bis \d+/.test(h),'Balken zeigt, was mit den Steinen im Lager geht');
S.stash.push({type:'st',k:'Z',q:4});S.alc=[n-4,n-3,n-2,n-1,S.stash.length-1];const h2=forgeHint(S.alc.map(i=>S.stash[i]));
chk(/Artefakt \d+ %/.test(h2),'ab Güte '+FORGE.art.g0+': Artefakt-Chance');
chk(forgeHint([])===''&&!/fgbar/.test(forgeHint([{type:'st',k:'F',q:2}])),'ohne Werkstoff kein Balken');
// Werkstatt je Volk
let ok=1;for(const f of FK){S.fac=f;const m=forgeMountHTML(S.alc,S.alc.map(i=>S.stash[i]));if(!m.includes('fv-'+f)||!m.includes('fmvolk'))ok=0;}
chk(ok,'Fassung: Farbe und zwei Stücke je Volk');
const g={globalAlpha:1,fillStyle:'',fillRect(){},beginPath(){},arc(){},fill(){},createRadialGradient(){return{addColorStop(){}}}};let err='';
try{for(const f of FK){S.fac=f;TABSC.ench.draw(g,180,32,1.3);}}catch(e){err=e.message}
chk(!err,'Bildstreifen Schmiede zeichnet alle Völker'+(err?': '+err:''));
}
