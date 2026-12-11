/* Anlauf-Messung: Wie lange stehen die Heere am Schlachtanfang still? (Florens, 11.12.: „Heere stehen am Anfang
   teilweise länger still“). Spielt je Volk Feldzüge mit automatischem Draft und Aufstellen (wie tools/golden.js) und misst
   je Schlacht und Seite die Zeit, bis die Hälfte der Regimenter (ohne Lager) sich mehr als 0,5 Schritt bewegt hat.
   Dazu KI gegen KI wie in tools/balance.js (größere Heere) und die Totzeit (niemand geht sichtbar, schießt oder kämpft).
   Aufruf: node tools/anlauf.js [runden=6] [saaten=2]   Umgebung: RD, FACS=ba,de,…, VERB=1 (jede Schlacht), DBG=1 (Befehl und
   Grund der Späten), KI=0 (ohne KI-Duelle), MV (Schwelle für sichtbares Gehen, Standard 0,15) */
const path = require('path'), vm = require('vm');
const RD = process.env.RD || path.join(__dirname, '..', 'src');
const game = require('./lade').quelle(RD);
const R = +process.argv[2] || 6, NS = +process.argv[3] || 2;
const stub = `let __s=12345;Math.random=()=>((__s=(Math.imul(__s,1103515245)+12345)>>>0)/4294967296);
const mkEl=()=>({get parentElement(){return mkEl()},addEventListener(){},getBoundingClientRect(){return{left:0,top:0,width:80,height:100}},innerHTML:'',textContent:'',hidden:false,style:{setProperty(){}},dataset:{},classList:{add(){},remove(){},toggle(){},contains(){return false}},appendChild(){},append(){},remove(){},setAttribute(){},querySelector(){return mkEl()},querySelectorAll(){return[]},animate(){},offsetWidth:0});
const els={};var CLICK;globalThis.document={currentScript:{src:'test'},getElementById:id=>els[id]||(els[id]=mkEl()),createElement:mkEl,createElementNS:mkEl,addEventListener:(t,f)=>{if(t==='click')CLICK=f}};
globalThis.setInterval=()=>0;globalThis.clearInterval=()=>0;globalThis.setTimeout=()=>0;globalThis.clearTimeout=()=>0;globalThis.performance={now:()=>0};`;
const test = `
var SNAPDBG=!!__env.DBG;
const click=(a,v)=>CLICK({target:{closest:()=>({dataset:{a,v}})}});
const facs=(__env.FACS||FK.join(',')).split(',');
for(const F of facs)for(let sd=0;sd<__NS;sd++){
  __s=1000+sd*97+F.charCodeAt(0)*13+F.charCodeAt(1);
  click('restart');click('fac',F);
  for(let r=0;r<__R&&S.phase!=='over';r++){
    if(S.picks>0)click('autoD');click('go','deploy');click('autoP');click('council');click('fight');
    /* dazu KI gegen KI (wie tools/balance.js): größere Heere als der Spieler-Ersatz */
    const L=[['sp',S.frames]];
    if(__env.KI!=='0'&&S.ai)for(let i=0;i+1<S.ai.length;i+=2){const a=S.ai[i],b=S.ai[i+1];if(!a.army||!b.army||!a.army.length||!b.army.length)continue;
      const A0=aiSide(a),A1={...A0,abs:0,us:a.army.map(u=>({...u,pos:u.pos?flipP(u.pos):u.pos}))},m={...S.map,mods:(S.map.mods||[]).slice()};delete m._c;delete m._cl;
      if(typeof GLQ!=='undefined')GLQ.duell=(GLQ.duell||0)+1;try{const rr=battle(A1,aiSide(b),m,S.wx);L.push([a.fac+'-'+b.fac,rr.frames])}finally{if(typeof GLQ!=='undefined')GLQ.duell--}}
    for(const [wer,fr] of L)
    if(fr&&fr.length>2){
      const f0=fr[0],p0={};for(const u of f0.us)p0[u.id]=u;
      const reg=s=>f0.us.filter(u=>u.side===s&&U[u.t]&&!U[u.t].king).map(u=>u.id);
      const res=[0,1].map(s=>{const ids=reg(s);if(!ids.length)return null;const mv=new Set();let t50=null,t1=null;const lang=[];
        for(const f of fr){for(const u of f.us){const a=p0[u.id];if(!a||a.side!==s||mv.has(u.id))continue;if(Math.hypot(u.x-a.x,u.y-a.y)>0.5){mv.add(u.id);if(f.t>=8)lang.push(u.t+'@'+f.t+(u.dbg?' ['+u.dbg+']':''))}}
          if(t1==null&&mv.size)t1=f.t;if(t50==null&&mv.size*2>=ids.length){t50=f.t}if(mv.size===ids.length)break;}
        return {t1,t50,n:ids.length,nie:ids.length-mv.size,lang}});
      /* Totzeit: längste Strecke, in der kein Regiment sichtbar geht (mehr als MV Schritt je Takt, Standard 0,15), schießt oder kämpft – das sieht man als Stillstand */
      let tot=0,run=0,tot0=null,at=0,prev={};for(const f of fr){const idle=f.us.every(u=>{const a=prev[u.id];return (U[u.t]&&U[u.t].king)||(u.ac!=='m'&&u.ac!=='s'&&u.ac!=='f'&&(!a||Math.hypot(u.x-a.x,u.y-a.y)<__MV))});for(const u of f.us)prev[u.id]=u;if(idle){if(!run)at=f.t;run+=0.5;if(run>tot){tot=run;tot0=at}}else run=0}
      __out({F:F+' '+wer,sd,r,map:S.map&&S.map.n,len:fr[fr.length-1].t,res,tot,tot0});
    }
    click('skip');if(S.tab&&S.tab[''])S.tab[''].l=0;if(S.res)click('next');if(S.phase==='route')click('route0')
  }
}`;
const rows = [];
const ctx = vm.createContext({ console: { log() {}, warn() {}, error() {} }, process: { exitCode: 0, env: process.env }, URL,
  __env: process.env, __MV: +(process.env.MV || 0.15), __R: R, __NS: NS, __out: o => rows.push(o) });
vm.runInContext(`${stub}\n${game}\n;{\n${test}\n}`, ctx, { filename: 'anlauf' });
const q = (a, p) => { const b = a.slice().sort((x, y) => x - y); return b.length ? b[Math.min(b.length - 1, Math.floor(p * b.length))] : NaN; };
const t50 = rows.flatMap(o => o.res.filter(Boolean).map(x => x.t50 == null ? 999 : x.t50)),
  t1 = rows.flatMap(o => o.res.filter(Boolean).map(x => x.t1 == null ? 999 : x.t1));
if (process.env.VERB) for (const o of rows) console.log(o.F, o.sd, o.r, (o.map || '').padEnd(22), 'tot=' + o.tot + '@' + o.tot0, o.res.map(x => x ? `t1=${x.t1} t50=${x.t50} nie=${x.nie}/${x.n}${x.lang.length ? ' spät:' + x.lang.join('; ') : ''}` : '-').join(' | '));
console.log(`Schlachten ${rows.length}, Seiten ${t50.length}`);
const tot = rows.map(o => o.tot);
console.log(`Totzeit (niemand geht/schießt/kämpft, s): Median ${q(tot, 0.5)}  90 % ${q(tot, 0.9)}  max ${q(tot, 1)}  ≥3 s: ${tot.filter(x => x >= 3).length}  ≥6 s: ${tot.filter(x => x >= 6).length}`);
console.log(`erste Bewegung  (s): Median ${q(t1, 0.5)}  90 % ${q(t1, 0.9)}  max ${q(t1, 1)}`);
console.log(`halbes Heer los (s): Median ${q(t50, 0.5)}  90 % ${q(t50, 0.9)}  max ${q(t50, 1)}  ≥5 s: ${t50.filter(x => x >= 5).length}  ≥10 s: ${t50.filter(x => x >= 10).length}`);
