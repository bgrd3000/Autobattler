// Güte im Draft (Florens, 10.12.: Güte 4–6 vor Draft 10 nur durch Veredeln, ab Draft 5 nur Güte 2–3, ab Draft 10 nur 4+)
{
const chk=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok',m)};
const rOf=d=>4*d-3;
const zaehl=(f,d,n=4000)=>{const c=[0,0,0,0,0,0,0];for(let i=0;i<n;i++)c[f(rOf(d))]++;return c;};
let max=0;
for(let d=1;d<=9;d++){const a=zaehl(rollRawQ,d),b=zaehl(r=>rollElQ('F',r).q,d);max=Math.max(max,...[a,b].map(c=>c.findLastIndex(x=>x>0)));}
chk(max<=3,'Draft 1–9 bringt höchstens Güte 3 (höchste: '+max+')');
{const a=zaehl(rollRawQ,1);chk(a[1]>a[2]&&a[3]<=a[2]/10,'Draft 1: meist Güte 1, Güte 3 sehr selten ('+a.slice(1,4)+')');}
for(const d of [5,7,9]){const a=zaehl(rollRawQ,d),b=zaehl(r=>rollElQ('F',r).q,d);
 chk(a[1]===0&&b[1]===0&&a[2]>a[3]*4&&a[3]>0&&b[3]>0,'Draft '+d+': keine Güte 1 mehr, meist 2, ab und zu 3 (Rohstoffe '+a.slice(1,4)+', Element '+b.slice(1,4)+')');}
{const a=zaehl(rollRawQ,4);chk(a[1]>0,'Draft 4: Güte 1 gibt es noch');}
// Packs im Spiel
cfgStore({n:4,nb:0,lives:5,rek:0,facs:FK.slice(),seat:[],army:'T'});newRun();
let pm=0;for(const rd of [1,3,9,15,17]){S.round=rd;for(let i=0;i<40;i++)mkPack(6).forEach(it=>{if(it.type==='st')pm=Math.max(pm,it.q||1)});}
chk(pm<=3,'Packs bis Draft 9: kein Stein über Güte 3 ('+pm+')');
// ab Draft 10 nur noch Güte 4+ (Element-Steine: 3)
for(const d of [10,12,20]){const a=zaehl(rollRawQ,d),b=zaehl(r=>rollElQ('F',r).q,d);
 chk(a[1]+a[2]+a[3]===0&&a[4]>a[5]&&a[5]>a[6]&&a[6]>0&&b[3]===4000,'Draft '+d+': Rohstoffe nur Güte 4–6 ('+a.slice(4,7)+'), Element-Steine Güte 3');}
{let m=9;S.round=37;for(let i=0;i<40;i++)mkPack(6).forEach(it=>{if(it.type==='st'&&!isElSt(it))m=Math.min(m,it.q||1)});chk(m>=4,'Packs ab Draft 10: Rohstoffe mindestens Güte 4 ('+m+')');}
// Veredeln führt weiter: 3× Güte 3 → Güte 4
{const st={type:'st',k:RK[0],q:3};chk(stQMax(st.k)>=4&&refineOut(st).q===4,'aus drei Steinen der Güte 3 wird Güte 4');}
chk(/höchstens Güte 3/.test(rulesHTML())&&/Draft<\/b> kommen nur noch hohe Steine/.test(rulesHTML()),'Regeln nennen beide Grenzen');
}
// KI veredelt übrige Rohstoffe (Florens, 10.12.: „Ja, KI veredelt auch“)
{
const chk=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok',m)};
const k=RK[0],ai={stash:[{type:'st',k,q:3},{type:'st',k,q:3},{type:'st',k,q:3},{type:'st',k,q:2},{type:'st',k,q:2},{type:'st',k:RK[1],q:1},{type:'st',k:RK[1],q:1}]};
aiVeredeln(ai);
const q=ai.stash.filter(o=>o.k===k).map(o=>o.q).sort().join(',');
chk(q==='2,2,4','KI veredelt drei Rohstoffe der Güte 3 zu Güte 4, Paare bleiben ('+q+')');
chk(ai.stash.filter(o=>o.k===RK[1]).length===2,'andere Sorte unverändert');
const b={stash:[...Array(9)].map(()=>({type:'st',k,q:2}))};aiVeredeln(b);
chk(b.stash.length===1&&b.stash[0].q===4,'neun gleiche Güte 2 → drei Güte 3 → eine Güte 4');
chk(/aiVeredeln\(ai\)/.test((HUELLEN.aiBuild ? HUELLEN.aiBuild.kern : aiBuild).toString()),'aiBuild ruft das Veredeln auf');
}
// Draft-Kacheln in der Farbe ihres Steins (Florens, 10.12., claude/draft-steinfarben.md)
{
const chk=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok',m)};
const k=RK[0];
chk(pkFarbe({type:'st',k,q:2})===` stf" style="--stc:${RES[k].c}`,'Stein-Kachel trägt Klasse stf und ihre Steinfarbe');
chk(pkFarbe({type:'rel',r:0})===''&&pkFarbe({type:'hero',h:0})==='','Helden und Gegenstände bleiben ungefärbt');
chk(Object.keys(RES).every(x=>/^#[0-9a-f]{6}$/i.test(RES[x].c)),'jeder Stein hat eine Farbe (#rrggbb)');
}
