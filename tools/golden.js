/* Prüfstand: lädt die Module aus RD (Standard: src/), setzt den Zufall fest und hasht
   Kampagnen-Zustände, Schlachtverläufe und die HTML-Ausgabe. Aufruf: node tools/golden.js > vorher.txt, umbauen, erneut aufrufen und vergleichen (diff). RD = Quellordner */
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');
const RD = process.env.RD || path.join(__dirname, '..', 'src');
/* wie tools/build.py: ohne die Module unter "hold" (tools/lade.js) */
const game = require('./lade').quelle(RD);
const stub = `let __s=12345;Math.random=()=>((__s=(Math.imul(__s,1103515245)+12345)>>>0)/4294967296);
const mkEl=()=>({addEventListener(){},getBoundingClientRect(){return{left:0,top:0,width:80,height:100}},innerHTML:'',textContent:'',hidden:false,style:{setProperty(){}},dataset:{},classList:{add(){},remove(){},toggle(){},contains(){return false}},appendChild(){},append(){},remove(){},setAttribute(){},querySelector(){return mkEl()},querySelectorAll(){return[]},animate(){},offsetWidth:0});
const els={};var CLICK;globalThis.document={currentScript:{src:'test'},getElementById:id=>els[id]||(els[id]=mkEl()),createElement:mkEl,createElementNS:mkEl,addEventListener:(t,f)=>{if(t==='click')CLICK=f}};
globalThis.setInterval=()=>0;globalThis.clearInterval=()=>0;globalThis.setTimeout=()=>0;globalThis.performance={now:()=>0};`;
const test = `
const H=x=>__h(JSON.stringify(x,(k,v)=>typeof v==='number'?Math.round(v*1000)/1000:v));
const html=()=>H(Object.keys(els).sort().map(k=>[k,els[k].innerHTML]));
const click=(a,v)=>CLICK({target:{closest:()=>({dataset:{a,v}})}});
/* Tabellen: Einheitenwerte, Rollen, Gegenstände, Steine, Strategien, Karten, Charaktere, Helden – je Eintrag ein Hash,
   damit ein Umbau der Inhalte (claude/umbau-geruest-module.md) zeigt, welcher Eintrag sich geändert hat */
/* Felder je Eintrag sortiert: die Reihenfolge der Felder einer Zeile ist für das Spiel ohne Bedeutung */
const kanon=v=>Array.isArray(v)?v.map(kanon):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().map(k=>[k,kanon(v[k])])):v;
const tab=(n,T)=>{try{const o=T();for(const k of Object.keys(o).sort())__log('tab '+n+' '+k+' '+H(kanon(o[k])));__log('tab '+n+' # '+Object.keys(o).length)}catch(e){__log('tab '+n+' FEHLT '+e.message)}};
const fnless=o=>JSON.parse(JSON.stringify(o,(k,v)=>typeof v==='function'?'ƒ'+v.toString().length:v));
tab('U',()=>fnless(U));tab('ROLE',()=>ROLE);tab('RELI',()=>fnless(RELI));tab('RES',()=>fnless(RES));tab('EL',()=>fnless(EL));
tab('STRAT',()=>fnless(STRAT));tab('CHR',()=>fnless(CHR));tab('FAC',()=>fnless(FAC));tab('RARE',()=>fnless(RARE));
tab('MAPS',()=>Object.fromEntries(MAPS.map((m,i)=>[String(i).padStart(3,'0')+' '+m.n,fnless(m)])));
tab('STEINLISTEN',()=>({RK,ESK,ESR}));tab('GRN',()=>GRN);tab('FAMN',()=>FAMN);tab('ELQN',()=>ELQN);tab('STONE',()=>STONE);tab('RAREF',()=>fnless(RAREF));tab('ARKSL',()=>ARKSL);tab('ELADJ',()=>ELADJ);tab('ELGEN',()=>ELGEN);tab('GLW_K',()=>GLW_K);tab('RKW',()=>RKW);tab('FORGEFN',()=>Object.fromEntries(Object.entries(FORGE.rare).map(([k,v])=>[k,[1,2,3,4,5].map(n=>v.lv(n))])));
tab('GRUPPEN',()=>({SLU,SLC,SLN,SLI,TRSL,GRK,GRKH,RARENM,RAREG,RARESL,FGIC,FGRSL,slot:BARK.slot,form:fnless(FORGE.form)}));
tab('SITE2',()=>fnless(SITE2));tab('MOOD2',()=>MOOD2);
tab('BIOM',()=>fnless(BIOM));tab('BIOWX',()=>BIOWX);tab('BIO',()=>BIO);tab('BION',()=>BION);tab('TREES',()=>TREES);tab('CAMPG',()=>CAMPG);tab('FOEBIO',()=>FOEBIO);tab('NEUBIO',()=>NEUBIO);tab('BEUTEBIO',()=>BEUTE.bio);
tab('HERO',()=>fnless(HERO));tab('FORGE',()=>fnless(FORGE));tab('VOLK',()=>fnless(VOLK));
try{__log('text rules '+H(rulesHTML()))}catch(e){__log('text rules FEHLT '+e.message)}
try{__log('text version '+H([VERSION,CHANGES]))}catch(e){__log('text version FEHLT '+e.message)}
for(const F of FK){
  __s=777+F.charCodeAt(0);
  click('restart');click('fac',F);
  for(let r=0;r<5&&S.phase!=='over';r++){
    click('autoD'); __log(F+' r'+r+' build '+H(S.units)+' '+html());
    for(const t of ['off','ench','gear','units']){click('btab',t);__log(F+' r'+r+' tab '+t+' '+html());}
    click('go','deploy');click('autoP'); __log(F+' r'+r+' deploy '+H(S.units.map(u=>[u.uid,u.pos]))+' '+html());
    click('fight');
    __log(F+' r'+r+' battle '+H(S.frames)+' '+H(S.res||null));
    S.fi=Math.floor(S.frames.length/2);render();__log(F+' r'+r+' battleview '+html());
    click('skip');__log(F+' r'+r+' result '+html());
    if(S.res)click('next');
    if(S.phase==='route'){const k=Object.keys(globalThis).length;click('route0');}
    __log(F+' r'+r+' after '+H([S.phase,S.round,S.ai&&S.ai.map(a=>[a.units&&a.units.length,a.pts])]));
  }
}
/* seitliche Aufstellung und Ausrüstung mit Held */
for(const lat of [0,4]){
  __s=4242+lat; click('restart');click('fac','zw');click('autoD');
  S.map.v=(S.map.v&3)|lat;
  const byS=s=>gearAll().map(gearDef).filter(id=>slotOf(id)===s);
  const u=S.units.find(x=>!isK(x));
  if(u){u.eq={b:{r:byS('b')[2],q:5},r:{r:byS('r')[3],q:4},w:{r:byS('w')[1],q:6}};u.ch={id:'g1',c:Object.keys(CHR).find(c=>CHR[c].fac==='zw')||Object.keys(CHR)[0],lv:2,eq:{t:{r:byS('t')[1],q:4},c:{r:byS('c')[2],q:5},a:{r:byS('a')[0],q:3}}};}
  click('go','deploy');click('autoP');
  __log('lat'+lat+' deploy '+H(S.units.map(u=>[u.uid,u.pos]))+' '+html());
  if(typeof placeAt==='function'&&u){try{placeAt(u,20,90);}catch(e){__log('placeAt '+e.message)} __log('lat'+lat+' place '+H(S.units.map(u=>[u.uid,u.pos])));}
  if(typeof tapBoard==='function'){try{tapBoard(30,95);}catch(e){} __log('lat'+lat+' tap '+H(S.units.map(u=>[u.uid,u.pos])));}
  click('fight'); __log('lat'+lat+' battle '+H(S.frames)+' '+H(S.res||null));
}`;
const out = [];
const ctx = vm.createContext({ console: { log() {}, warn() {}, error() {} }, process: { exitCode: 0, env: process.env }, URL,
  __h: s => crypto.createHash('sha1').update(s).digest('hex').slice(0, 12), __log: s => out.push(s) });
try { vm.runInContext(`${stub}\n${game}\n;{\n${test}\n}`, ctx, { filename: 'golden' }); }
catch (e) { out.push('ABSTURZ ' + e.message + ' ' + String(e.stack).split('\n').slice(1, 4).join(' | ')); }
console.log(out.join('\n'));
