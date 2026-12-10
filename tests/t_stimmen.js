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
// Blase bei der Einheit: auf der Karte ihr Regiment, im Armeelager ihre Kachel, Charakter bei seinem Regiment
{const el=n=>({n,classList:{contains:()=>false},getBoundingClientRect:()=>({width:40,height:20,left:100,top:300,bottom:320})});
 const qs=document.querySelector,tk0=TK.get('p'+u.uid);let asked=[];
 document.querySelector=q=>(asked.push(q),/alr\[data-u/.test(q)?el('kachel'):/alSel/.test(q)?el('stab'):null);
 TK.set('p'+u.uid,el('feld'));S.step='deploy';
 chk(bkAnchor(u).n==='feld','Aufstellen: Blase über dem Regiment auf der Karte');
 chk(bkAnchor(ch).n==='feld','Charakter spricht bei seinem Regiment');
 S.step='build';chk(bkAnchor(u).n==='kachel'&&asked.some(q=>q.includes('data-u="'+u.uid+'"')),'Rüsten: Blase an der Kachel im Armeelager');
 const fr={id:S.uid++,c:C,q:0};chk(bkAnchor(fr).n==='stab','freier Charakter: Blase an seinem Platz im Stab');
 document.querySelector=()=>null;TK.delete('p'+u.uid);chk(bkAnchor(u)===null,'Einheit nicht zu sehen: kein Anker (Blase unten in der Mitte)');
 if(tk0)TK.set('p'+u.uid,tk0);document.querySelector=qs;S.step='deploy';
 const Qd={style:{setProperty(k,v){this[k]=v}},offsetWidth:200,offsetHeight:50,_c:new Set(),classList:{toggle(c,on){on?Qd._c.add(c):Qd._c.delete(c)},remove(c){Qd._c.delete(c)}}};
 const de=document.documentElement,w0=globalThis.window;document.documentElement={clientWidth:360};globalThis.window={scrollX:0,scrollY:500,innerWidth:360};
 bkAt(Qd,el('x'));chk(Qd.style.top==='740px'&&Qd.style.left==='20px'&&Qd.style['--ax']==='100px'&&!Qd._c.has('below')&&!Qd._c.has('free'),'Blase sitzt über der Einheit, Spitze auf ihrer Mitte');
 bkAt(Qd,{getBoundingClientRect:()=>({width:40,height:20,left:330,top:30,bottom:50})});chk(Qd._c.has('below')&&Qd.style.top==='560px'&&Qd.style.left==='154px','kein Platz darüber: Blase darunter, bleibt im Bild');
 bkAt(Qd,null);chk(Qd._c.has('free')&&Qd.style.left==='','ohne Anker: unten in der Mitte');
 document.documentElement=de;globalThis.window=w0;}
document.body=B;document.getElementById=gid;
// Gütebalken
run('he');S.stash.push({type:'st',k:'k',q:5},{type:'st',k:'F',q:3},{type:'st',k:'I',q:3},{type:'st',k:'R',q:3});
const n=S.stash.length;S.alc=[n-4,n-3,n-2];const sel=S.alc.map(i=>S.stash[i]);
const G=fgG(sel.filter(isElSt).map(st=>[RES[st.k].el,stQ(st)]));const h=forgeMountHTML(S.alc,sel);
chk(/class="fgbar"/.test(h)&&h.includes('Güte '+G+' · '+rarOf(fgRarQ(G)).n),'Gütebalken mit Güte '+G);
chk(/mit Steinen im Lager bis \d+/.test(h),'Balken zeigt, was mit den Steinen im Lager geht');
chk(h.indexOf('class="fgq"')>0&&h.indexOf('class="fgq"')<h.indexOf('class="fmbank"'),'10.12.: Gütebalken steht in der Fassung über der Werkbank');
S.stash.push({type:'st',k:'Z',q:4});S.alc=[n-4,n-3,n-2,n-1,S.stash.length-1];const h2=forgeHint(S.alc.map(i=>S.stash[i]));
chk(!/Artefakt \d+ %/.test(h2)&&h2.includes('Entsteht'),'9.12.: keine Artefakt-Chance mehr, dafür Vorschau');
chk(forgeHint([])===''&&!/fgbar/.test(forgeMountHTML([0],[{type:'st',k:'F',q:2}])),'ohne Werkstoff kein Balken');
// Werkstatt je Volk
let ok=1;for(const f of FK){S.fac=f;const m=forgeMountHTML(S.alc,S.alc.map(i=>S.stash[i]));if(!m.includes('fv-'+f)||!m.includes('fmvolk'))ok=0;}
chk(ok,'Fassung: Farbe und zwei Stücke je Volk');
const g={globalAlpha:1,fillStyle:'',fillRect(){},beginPath(){},arc(){},fill(){},createRadialGradient(){return{addColorStop(){}}}};let err='';
try{for(const f of FK){S.fac=f;TABSC.ench.draw(g,180,32,1.3);}}catch(e){err=e.message}
chk(!err,'Bildstreifen Schmiede zeichnet alle Völker'+(err?': '+err:''));
}
