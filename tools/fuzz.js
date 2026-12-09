/* Zufallsprüfung ohne Browser: spielt Feldzüge mit zufälligen Klicks (alle Knöpfe, die die Oberfläche gerade anbietet)
   und prüft nach jedem Schritt: keine Ausnahme, kein „undefined“/„NaN“ im HTML, Kampfbilder mit endlichen Zahlen im Feld.
   Misst nebenbei die Rechenzeit je Schlacht.
   Aufruf: node tools/fuzz.js [saaten] [runden] [klicks je bauphase]   (Standard 4, 8, 25)
   Umgebung: RT=1 (Spielstand-Probe: an vier Stellen je Runde speichern, neu laden, weiterspielen), RD (Quellordner), SEED0 (erste Saat), FACS=ba,de,…, CFG='{"n":5,"facs":[…],"nb":0}' (Spieloptionen, nb 0 = endlos), VERB=1 */
const fs = require('fs'), path = require('path'), vm = require('vm');
const RD = process.env.RD || path.join(__dirname, '..', 'src');
const game = require('./lade').quelle(RD); /* Auslieferungsstand: ohne die Module unter hold */
const N = +process.argv[2] || 4, ROUNDS = +process.argv[3] || 8, MONKEY = process.argv[4] == null ? 25 : +process.argv[4];
const stub = `let __s=12345;Math.random=()=>((__s=(Math.imul(__s,1103515245)+12345)>>>0)/4294967296);
const mkEl=()=>({get parentElement(){return mkEl()},addEventListener(){},getBoundingClientRect(){return{left:0,top:0,width:80,height:100}},innerHTML:'',textContent:'',hidden:false,style:{setProperty(){}},dataset:{},classList:{add(){},remove(){},toggle(){},contains(){return false}},appendChild(){},append(){},remove(){},setAttribute(){},querySelector(){return mkEl()},querySelectorAll(){return[]},animate(){},offsetWidth:0});
const els={};var CLICK;globalThis.document={currentScript:{src:'test'},getElementById:id=>els[id]||(els[id]=mkEl()),createElement:mkEl,createElementNS:mkEl,addEventListener:(t,f)=>{if(t==='click')CLICK=f}};
globalThis.setInterval=()=>0;globalThis.clearInterval=()=>0;globalThis.setTimeout=()=>0;globalThis.clearTimeout=()=>0;const __ls={};if(__env.CFG)__ls['kampagne.cfg']=__env.CFG;globalThis.localStorage={getItem:k=>(k in __ls?__ls[k]:null),setItem:(k,v)=>{__ls[k]=String(v)},removeItem:k=>{delete __ls[k]}};document.body=mkEl();document.documentElement=mkEl();document.querySelectorAll=()=>[];document.querySelector=()=>null;globalThis.performance={now:()=>__now()};`;
const test = `
const SKIP=new Set((__env.SKIPA||'restart,lbSend,lbNb,report,stSP,stMP,stTut,stLb,stRules,suGo,menu,fac,tut,tutGo,tutNext,tutEnd,mpHost,mpJoin,mpGo,mpLeave,load,save,skinSel,wipe').split(','));
const click=(a,v)=>CLICK({target:{closest:()=>({dataset:v===undefined?{a}:{a,v}})}});
const acts=()=>{const o=[];for(const k of Object.keys(els)){const h=els[k].innerHTML;if(typeof h!=='string'||!h)continue;const re=/<[a-z0-9]+\\b([^>]*\\bdata-a="([^"]+)"[^>]*)>/g;let m;while((m=re.exec(h))){if(/\\bdisabled\\b/.test(m[1])||SKIP.has(m[2]))continue;const v=/\\bdata-v="([^"]*)"/.exec(m[1]);o.push([m[2],v?v[1]:undefined,k]);}}return o};
const bad=()=>{for(const k of Object.keys(els)){const h=els[k].innerHTML;if(typeof h!=='string')continue;const m=/(.{0,60})(\\bundefined\\b|\\bNaN\\b|\\[object Object\\]|\\bInfinity\\b)(.{0,40})/.exec(h.replace(/<style[\\s\\S]*?<\\/style>/g,''));if(m)return k+': …'+m[0].replace(/\\s+/g,' ')+'…';}return ''};
const st=()=>[S.phase,S.step||'',S.round,S.btab||''].join('|');
/* RT=1: Spielstand-Probe – speichern, aus dem Text neu laden, weiterspielen (wie „Feldzug fortsetzen“ nach dem Schließen) */
const rt=(tag)=>{if(!__env.RT||S.mp||S.phase==='over')return;try{SAVE.last=0;saveRun();const raw=localStorage.getItem(SAVE_K);if(!raw){__err(tag+' Spielstand: nichts geschrieben bei '+st());return}
  __lastErr='';const vor=st();if(!loadRun())__err(tag+' Spielstand: Laden schlug fehl bei '+vor+' – '+__lastErr);else{__cnt('~geladen');const b=bad();if(b)__err(tag+' Spielstand: HTML nach dem Laden bei '+vor+': '+b)}}catch(e){__err(tag+' Spielstand: '+e.message+' @'+String(e.stack).split('\\n').slice(1,4).map(s=>s.trim()).join(' | '))}};
var __lastErr='';console.error=(...a)=>{__lastErr=a.map(x=>x&&x.stack?String(x.stack).split('\\n').slice(0,4).join(' | '):String(x)).join(' ')};
const seen={};
const tryClick=(a,v,tag)=>{try{click(a,v)}catch(e){__err(tag+' KLICK '+a+(v!==undefined?'='+v:'')+' bei '+st()+': '+e.message+' @'+String(e.stack).split('\\n').slice(1,4).map(s=>s.trim().replace(/evalmachine.<anonymous>/,'')).join(' < '));return false}
  const b=bad();if(b){const key=a+'|'+b.slice(0,60);if(!seen[key]){seen[key]=1;__err(tag+' HTML nach '+a+(v!==undefined?'='+v:'')+' bei '+st()+': '+b)}}return true};
/* STEH=1: Regimenter, die lange stillstehen, obwohl kein Feind in Reichweite ist und sie nicht fliehen (Florens, 9.12.) */
var SNAPDBG=!!__env.STEH;
const steh=(tag)=>{if(!__env.STEH)return;const fr=S.frames;if(!fr||fr.length<10)return;const last={},run={},best={};
  for(const f of fr){const en={0:[],1:[]};for(const u of f.us)en[u.side].push(u);
    for(const u of f.us){if(U[u.t]&&(U[u.t].king||U[u.t].art))continue;const rg=(U[u.t]&&U[u.t].rg||0)+4;
      const near=en[1-u.side].some(e=>Math.hypot(e.x-u.x,e.y-u.y)<rg+(e.d||2)+(u.d||2));
      const L=last[u.id];const still=L&&Math.hypot(u.x-L.x,u.y-L.y)<0.05&&Math.abs(u.fa-L.fa)<0.02&&!u.fl&&!near&&en[1-u.side].length;
      if(still){if(!run[u.id])run[u.id]={t0:L.t,st:u.dbg||'-'};run[u.id].t1=f.t}else if(run[u.id]){const r=run[u.id];const d=r.t1-r.t0;if(!best[u.id]||d>best[u.id].d)best[u.id]={d,st:r.st,t:u.t,side:u.side,at:r.t0,x:u.x,y:u.y};run[u.id]=null}
      last[u.id]={x:u.x,y:u.y,fa:u.fa,t:f.t}}}
  for(const id in run)if(run[id]){const r=run[id];const d=r.t1-r.t0;const u=last[id];if(!best[id]||d>best[id].d)best[id]={d,st:r.st,t:'?',side:-1,at:r.t0}}
  for(const id in best){const b=best[id];if(b.d>=8)__steh({tag,map:S.map&&S.map.n,...b,dauer:Math.round(fr[fr.length-1].t)})}};
const chkBattle=(tag)=>{const fr=S.frames;if(!fr||!fr.length){__err(tag+' keine Kampfbilder');return}
  let nan=0,out=0,big=0;const W=GW,Hh=GH;
  for(const f of fr)for(const u of f.us){for(const k of ['x','y','hp','max','w','d','fa','n'])if(typeof u[k]!=='number'||!isFinite(u[k])){nan++;if(nan===1)__err(tag+' Zahl kaputt: '+k+'='+u[k]+' bei '+u.t+' t='+f.t)}
    if(u.x<-8||u.x>W+8||u.y<-8||u.y>Hh+8){out++;if(out===1)__err(tag+' außerhalb des Feldes: '+u.t+' '+u.x+','+u.y+' Feld '+W+'x'+Hh+' t='+f.t+' Karte '+(S.map&&S.map.n))}
    if(u.hp>u.max*1.001+1){big++;if(big===1)__err(tag+' LP über Maximum: '+u.t+' '+u.hp+'/'+u.max)}}
  if(S.res&&S.res.rep)for(const r of S.res.rep)for(const k of ['dd','dt','kl','n','n0'])if(!isFinite(r[k])){__err(tag+' Bericht kaputt: '+k+'='+r[k]+' '+r.t);break}
};
const facs=(__env.FACS||'ba,de,zw,or,he').split(',');
for(let sd=0;sd<__N;sd++)for(const F of facs){
  const seed=(+(__env.SEED0||1000))+sd*31+F.charCodeAt(0);__s=seed;const tag=F+'#'+seed;
  try{click('restart');
    click('fac',F);}catch(e){__err(tag+' Start: '+e.message);continue}
  let lastR=-1,same=0;
  for(let r=0;r<__R&&S.phase!=='over';r++){
    const T=tag+' r'+r;
    rt(T+' (Rundenbeginn)');
    /* Draft: teils von Hand (zufällige Knöpfe), dann automatisch zu Ende */
    for(let i=0;i<__M&&S.phase==='build';i++){const a=acts();if(!a.length)break;const c=a[Math.floor(Math.random()*a.length)];__cnt(c[0]);tryClick(c[0],c[1],T);if(S.phase!=='build')break}
    if(S.phase==='build'){ if(S.step==='draft'||S.picks>0)tryClick('autoD',undefined,T);
      for(const t of ['units','off','ench','gear']){tryClick('btab',t,T);for(let i=0;i<Math.ceil(__M/4)&&S.phase==='build';i++){const a=acts().filter(x=>x[0]!=='go'&&x[0]!=='fight');if(!a.length)break;const c=a[Math.floor(Math.random()*a.length)];__cnt(c[0]);tryClick(c[0],c[1],T)}}
      rt(T+' (nach dem Rüsten)');
      if(S.phase==='build')tryClick('go','deploy',T);}
    if(S.phase==='deploy'||S.step==='deploy'){tryClick('autoP',undefined,T);
      for(let i=0;i<Math.ceil(__M/3);i++){const a=acts().filter(x=>x[0]!=='fight'&&x[0]!=='go'&&x[0]!=='back');if(!a.length)break;const c=a[Math.floor(Math.random()*a.length)];__cnt(c[0]);tryClick(c[0],c[1],T)}
      if(!S.units.some(u=>u.pos))tryClick('autoP',undefined,T);}
    rt(T+' (aufgestellt)');
    const t0=__now();
    if(!tryClick('fight',undefined,T))break;
    const ms=__now()-t0;
    if(S.frames&&S.frames.length>1){__time(ms,S.frames.length,S.frames[0].us.length,S.map&&S.map.n,S.res&&S.res.timeout?1:0);chkBattle(T);steh(T);
      for(const fi of [0,Math.floor(S.frames.length/3),Math.floor(S.frames.length*2/3),S.frames.length-1]){S.fi=fi;try{render()}catch(e){__err(T+' render im Kampfbild '+fi+': '+e.message+' @'+String(e.stack).split('\\n').slice(1,3).join(' < '))}const b=bad();if(b&&!seen['bv'+b.slice(0,50)]){seen['bv'+b.slice(0,50)]=1;__err(T+' HTML im Kampfbild: '+b)}}
      /* Knöpfe während der Schlacht */
      for(let i=0;i<4;i++){const a=acts().filter(x=>x[0]!=='skip'&&x[0]!=='next');if(!a.length)break;const c=a[Math.floor(Math.random()*a.length)];__cnt(c[0]);tryClick(c[0],c[1],T+' (Schlacht)')}
    }
    if(S.phase!=='battle'&&S.phase!=='result'){for(const [x,y] of [['rareOk'],['heroOk'],['autoD'],['oall'],['go','deploy'],['autoP'],['fight']])tryClick(x,y,T+' (zweiter Anlauf)')}
    if(S.phase!=='battle'&&S.phase!=='result'){__note(st()+' Feld '+S.units.filter(u=>u.pos).length+'/'+S.units.length+' picks '+S.picks+' '+T+' keine Schlacht ('+String(S.msg||'').slice(0,50)+')');break}
    tryClick('skip',undefined,T);
    rt(T+' (Ergebnis)');
    for(let i=0;i<3;i++){const a=acts().filter(x=>x[0]!=='next'&&x[0]!=='skip');if(!a.length)break;const c=a[Math.floor(Math.random()*a.length)];__cnt(c[0]);tryClick(c[0],c[1],T+' (Ergebnis)')}
    if(S.res)tryClick('next',undefined,T);
    let g=0;while(S.phase==='route'&&g++<4){const a=acts().filter(x=>/^route/.test(x[0]));if(a.length){const c=a[Math.floor(Math.random()*a.length)];tryClick(c[0],c[1],T)}else tryClick('route0',undefined,T)}
    if(S.phase==='route')__err(T+' Kartenwahl hängt: '+acts().map(x=>x[0]+(x[1]!==undefined?'='+x[1]:'')).slice(0,12).join(','));
    if(S.round===lastR&&S.phase!=='over'){if(++same>1){__err(T+' Runde zählt nicht weiter: '+st()+' msg='+String(S.msg||'').slice(0,100));break}}else same=0;lastR=S.round;
  }
  __done(tag,S.phase,S.round,S.wins);
}`;
const notes = [], errs = [], times = [], cnt = {}, done = [];
const ctx = vm.createContext({ console: { log() {}, warn() {}, error() {} }, process: { exitCode: 0, env: process.env }, URL, __env: process.env,
  __N: N, __R: ROUNDS, __M: MONKEY, __now: () => Number(process.hrtime.bigint() / 1000n) / 1000,
  __err: s => { errs.push(s); if (process.env.VERB) console.log(s); }, __time: (...a) => times.push(a), __cnt: a => (cnt[a] = (cnt[a] || 0) + 1),
  __done: (...a) => done.push(a), __note: s => notes.push(s), __steh: o => stehL.push(o) });
var stehL = [];
try { vm.runInContext(`${stub}\n${game}\n;{\n${test}\n}`, ctx, { filename: 'fuzz' }); }
catch (e) { errs.push('ABSTURZ ' + e.message + ' ' + String(e.stack).split('\n').slice(1, 5).join(' | ')); }
const ms = times.map(t => t[0]).sort((a, b) => a - b), q = p => (ms.length ? Math.round(ms[Math.min(ms.length - 1, Math.floor(ms.length * p))]) : 0);
console.log(`Feldzüge ${done.length}, Schlachten ${times.length}, Zeitablauf ${times.filter(t => t[4]).length}, Klickarten ${Object.keys(cnt).length}`);
console.log(`Rechenzeit je Schlacht ms: Median ${q(0.5)}, 90 % ${q(0.9)}, Max ${q(1)}; Bilder Median ${times.map(t => t[1]).sort((a, b) => a - b)[Math.floor(times.length / 2)] || 0}`);
if (process.env.VERB) console.log(Object.entries(cnt).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ':' + v).join(' '));
if (process.env.VERB) console.log(done.map(d => d.join(' ')).join('; '));
const uniq = {}; for (const e of errs) { const k = e.replace(/^\S+ r\d+/, '').replace(/\d+/g, '#').slice(0, 140); (uniq[k] = uniq[k] || []).push(e); }
if (process.env.STEH) {
  const g = {};
  for (const o of stehL) { const k = String(o.st || '?').replace(/\[object Object\],?/, ''); (g[k] = g[k] || []).push(o); }
  console.log(`Stillstand ≥ 8 s ohne Feind in Reichweite: ${stehL.length} Fälle in ${times.length} Schlachten`);
  for (const [k, L] of Object.entries(g).sort((a, b) => b[1].length - a[1].length)) console.log(`  Zustand ${k}: ${L.length}× · z. B. ${L.slice(0, 4).map(o => `${o.t}${o.side ? '(KI)' : ''} ${Math.round(o.d)} s ab ${Math.round(o.at)} s von ${o.dauer} s`).join('; ')}`);
}
console.log(`Hinweise ${notes.length}: ${notes.slice(0, 3).join('; ')}`);
console.log(`Fehler ${errs.length}, verschiedene ${Object.keys(uniq).length}`);
for (const k of Object.keys(uniq)) console.log(`  [${uniq[k].length}×] ${uniq[k][0].slice(0, 700)}`);
process.exit(errs.length ? 1 : 0);
