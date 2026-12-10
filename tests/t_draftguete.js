// Güte im Draft (Florens, 10.12.: Güte 4–6 nur durch Veredeln, ab Draft 5 nur Güte 2–3)
{
const chk=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok',m)};
const rOf=d=>4*d-3;
const zaehl=(f,d,n=4000)=>{const c=[0,0,0,0,0,0,0];for(let i=0;i<n;i++)c[f(rOf(d))]++;return c;};
let max=0;
for(let d=1;d<=14;d++){const a=zaehl(rollRawQ,d),b=zaehl(r=>rollElQ('F',r).q,d);max=Math.max(max,...[a,b].map(c=>c.findLastIndex(x=>x>0)));}
chk(max<=3,'Draft bringt höchstens Güte 3 (höchste: '+max+')');
{const a=zaehl(rollRawQ,1);chk(a[1]>a[2]&&a[3]<=a[2]/10,'Draft 1: meist Güte 1, Güte 3 sehr selten ('+a.slice(1,4)+')');}
for(const d of [5,8,12]){const a=zaehl(rollRawQ,d),b=zaehl(r=>rollElQ('F',r).q,d);
 chk(a[1]===0&&b[1]===0&&a[2]>a[3]*4&&a[3]>0&&b[3]>0,'Draft '+d+': keine Güte 1 mehr, meist 2, ab und zu 3 (Rohstoffe '+a.slice(1,4)+', Element '+b.slice(1,4)+')');}
{const a=zaehl(rollRawQ,4);chk(a[1]>0,'Draft 4: Güte 1 gibt es noch');}
// Packs im Spiel
cfgStore({n:4,nb:0,lives:5,rek:0,facs:FK.slice(),seat:[],army:'T'});newRun();
let pm=0;for(const rd of [1,3,9,15,25]){S.round=rd;for(let i=0;i<40;i++)mkPack(6).forEach(it=>{if(it.type==='st')pm=Math.max(pm,it.q||1)});}
chk(pm<=3,'Packs: kein Stein über Güte 3 ('+pm+')');
// Veredeln führt weiter: 3× Güte 3 → Güte 4
{const st={type:'st',k:RK[0],q:3};chk(stQMax(st.k)>=4&&refineOut(st).q===4,'aus drei Steinen der Güte 3 wird Güte 4');}
chk(/höchstens Güte 3/.test(rulesHTML()),'Regeln nennen die Grenze');
}
