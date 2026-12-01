/* Gegenstände in ganzen Schlachten: spielt Einzelspiel-Feldzüge und lässt je Runde die KI-Heere paarweise gegeneinander
   antreten – jede Paarung mehrfach mit demselben Zufall, einmal unverändert („basis“) und je einmal mit einer Variante:
   die k stärksten Regimenter eines Heeres bekommen Gegenstände (eq, Güte q) oder einen Stern mehr (star).
   Ändert keine Spielwerte, misst nur. Auswertung: python3 tools/gear-army-report.py <Ordner mit .jsonl>

   Aufruf: VARS='[["basis",{}],["g3",{"k":10,"eq":{"w":"gq12","r":"gq25","b":"gq24"},"q":3}],["stern",{"k":10,"star":1}]]' \
           node tools/gear-army.js <volk> <paarungen> <saat> <ausgabe.jsonl>
   Umgebung: RD (anderer Spielstand), GP (überschreibt GEARP, JSON), MODE=list (alle Gegenstände ausgeben) */
const fs = require('fs'), path = require('path'), vm = require('vm');
const RD = process.env.RD || path.join(__dirname, '..', 'src');
const [FAC0, NB, SEED, OUT] = [process.argv[2] || 'ba', +(process.argv[3] || 8), +(process.argv[4] || 1), process.argv[5] || '/tmp/sim.jsonl'];
const order = JSON.parse(fs.readFileSync(path.join(RD, 'order.json'), 'utf8'));
const game = order.map(f => fs.readFileSync(path.join(RD, 'js', f), 'utf8')).join('\n');
const stub = `let __s=${SEED};Math.random=()=>((__s=(Math.imul(__s,1103515245)+12345)>>>0)/4294967296);
const mkEl=()=>({get parentElement(){return mkEl()},addEventListener(){},getBoundingClientRect(){return{left:0,top:0,width:80,height:100}},innerHTML:'',textContent:'',value:'',hidden:false,style:{setProperty(){}},dataset:{},classList:{add(){},remove(){},toggle(){},contains(){return false}},appendChild(){},append(){},remove(){},setAttribute(){},querySelector(){return mkEl()},querySelectorAll(){return[]},animate(){},offsetWidth:0,scrollIntoView(){},focus(){}});
const els={};var CLICK;globalThis.document={currentScript:{src:'test'},body:mkEl(),getElementById:id=>els[id]||(els[id]=mkEl()),createElement:mkEl,createElementNS:mkEl,addEventListener:(t,f)=>{if(t==='click')CLICK=f},querySelector:()=>mkEl(),querySelectorAll:()=>[]};
globalThis.setInterval=()=>0;globalThis.clearInterval=()=>0;globalThis.setTimeout=()=>0;globalThis.clearTimeout=()=>0;globalThis.performance={now:()=>0};`;
const bot = `
const click=(a,v)=>CLICK({target:{closest:()=>({dataset:{a,v}})}});
if(GPJ&&typeof GEARP!=='undefined')Object.assign(GEARP,JSON.parse(GPJ));
if(MODE==='list'){ for(const id in RELI){ __log(JSON.stringify([id,RELI[id].n,slotOf(id),RS[id]||{},RELI[id].tr||{},RELI[id].pw||0])) } }
else{
const asHuman=ai=>{const d=aiSide(ai); d.abs=0; d.us=d.us.map(u=>u.pos?{...u,pos:flipP(u.pos)}:u); return d;};
const VARS=JSON.parse(VARJ);
let n=0;
for(let camp=0;camp<80&&n<NB_TOTAL;camp++){
  click('restart'); click('fac',FAC0);
  for(let r=0;r<8&&S.phase!=='over'&&n<NB_TOTAL;r++){
    click('autoD');
    const A=S.ai.filter(a=>a.army&&a.army.length>1);
    for(let i0=0;i0<A.length;i0++)for(let j0=i0+1;j0<A.length;j0++){ if(n>=NB_TOTAL)continue; const sw=Math.random()<0.5, i=sw?j0:i0, j=sw?i0:j0;
      const a=A[i],b=A[j]; const seed0=__s;
      for(const [vn,vv] of VARS){ __s=seed0; const R={v:vn,r:S.round,fa:a.fac,fb:b.fac};
        const sav=a.army.map(u=>[u.eq?JSON.stringify(u.eq):null,u.s]);
        /* Variante: k stärkste Regimenter (nach Wert) bekommen Gegenstände {w,r,b} bzw. einen Stern mehr */
        const reg=a.army.filter(u=>!U[u.t].king&&!isSingle(u.t)).sort((x,y)=>(U[y.t].val||1)*y.s-(U[x.t].val||1)*x.s).slice(0,vv.k||0);
        for(const u of reg){ if(vv.eq){u.eq=Object.assign({},u.eq||{}); for(const sl in vv.eq)u.eq[sl]={r:vv.eq[sl],q:vv.q||3};} if(vv.star)u.s=Math.min(3,u.s+vv.star); }
        try{ const m=JSON.parse(JSON.stringify(S.map)), res=battle(asHuman(a),aiSide(b),m,S.wx), F=res.frames; R.out=res.out; R.n=reg.length;
          const last=new Map(); for(const f of F)for(const o of f.us)last.set(o.id,o);
          let hp=[0,0],dd=[0,0]; for(const o of last.values()){ if(U[o.t].king)continue; hp[o.side]+=Math.max(0,o.hp)/(o.max||1); dd[o.side]+=o.dd||0; } R.hp=hp.map(x=>+x.toFixed(2)); R.dd=dd.map(Math.round);
          R.gx=(res.rep||res.us||[]).length; }catch(e){R.err=e.message+' @'+String(e.stack).split('\\n')[1];}
        a.army.forEach((u,q)=>{ if(sav[q][0])u.eq=JSON.parse(sav[q][0]); else delete u.eq; u.s=sav[q][1]; });
        __log(JSON.stringify(R)); } __s=seed0+7; n++;
    }
    click('go','deploy');click('autoP');click('fight');click('skip'); if(S.res)click('next'); if(S.phase==='route')click('route0');
  }
}}
`;
const out = [];
const ctx = vm.createContext({ console: { log() {}, warn() {}, error() {}, info() {} }, process: { exitCode: 0, env: process.env }, URL, NB_TOTAL: NB, FAC0, MODE: process.env.MODE||'', GPJ: process.env.GP||'', VARJ: process.env.VARS || '[["aus",{"soft":null,"hard":null,"shot":false}]]', PAY: process.env.AIPAY === '1',
  __log: s => { out.push(s); fs.appendFileSync(OUT, s + '\n'); } });
try { vm.runInContext(`${stub}\n${game}\n;{\n${bot}\n}`, ctx, { filename: 'sim1000' }); }
catch (e) { fs.appendFileSync(OUT, JSON.stringify({ fac: FAC0, crash: e.message, at: String(e.stack).split('\n').slice(1, 5).join(' | ') }) + '\n'); }
console.log(FAC0, out.length, 'Schlachten');
