const click=(a,v)=>CLICK({target:{closest:()=>({dataset:{a,v}})}});
const chk=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok',m)};
// Elemente
chk(RES.I.n==='Wasser'&&RES.B.n==='Luft'&&RES.D.n==='Dunkelheit','Elemente umbenannt/neu');
chk(['d1','d2','d3','fd','id','bd','rd'].every(k=>CREC[k]),'Dunkel-Wesen vorhanden');
// Alchemie für alle gleich: Element-Steine bauen keine Einheiten und werden nicht gegessen
for (const F of ['or','he','ba','de']){click('restart');click('fac',F);click('autoD');
 chk(!fromStones({type:'st',k:'F'},{type:'st',k:'t'},F).t&&!canEat({type:'st',k:'F'}),F+': Element-Steine nur über die Alchemie');}
// Volksstein
chk(Object.values(U).every(T=>!T.fs)&&U.oKR.atkB===1&&!U.oHA.atkB,'Volksstein fest in den Einheiten (kein Steinbonus mehr)');
const a1=mk('oKR'),a2=mk('eHI');chk(stats(a1).atk>stats(a2).atk,'Keilerreiter stärker als Schattenreiter');
// Kombi-Bonus
const c=mk('bWU');chk(Math.abs(stats(c).hp-Math.round(U.bWU.hp*(1+CMBB[U.bWU.tier])))<=1,'Kombi-Zuschlag LP '+stats(c).hp);
// Kampf: Banner & Dunkel
const A=[mk('oHA'),mk('oPK')],E=[mk('eMY'),mk('eHO')];A[0].ban='i';A[1].ban='d';E[0].ench='d';
[...A,...E].forEach((x,i)=>x.pos={x:20+i*10,y:i<2?60:30});
const k1=mk('KNG');k1.pos={x:40,y:75};k1.kr=1;k1.ins=[];const k2=mk('KNG');k2.pos={x:40,y:10};k2.kr=1;k2.ins=[];
const res=simulate([...A,k1],[...E,k2],true,null,null,{ords:[['joust'],['volley']]});chk(res&&res.out,'Kampf mit Banner/Dunkel/Befehlen: '+res.out);
// alle neuen Einheiten in Kämpfen
let bad=0;for(const F of ['or','he']){const L=Object.keys(U).filter(t=>U[t].fac===F&&!U[t].cre);
 for(let i=0;i<L.length;i+=4){const p=L.slice(i,i+4).map(t=>mk(t)),q=['bAX','eHO','zHB','bPL'].map(t=>mk(t));
  p.forEach((x,j)=>x.pos={x:10+j*15,y:60});q.forEach((x,j)=>x.pos={x:10+j*15,y:30});
  const K1=mk('KNG');K1.pos={x:40,y:75};K1.kr=1;K1.ins=[];const K2=mk('KNG');K2.pos={x:40,y:10};K2.kr=1;K2.ins=[];
  try{const z=simulate([...p,K1],[...q,K2],true);if(!z.out)bad++}catch(e){bad++;console.log(e.message,L.slice(i,i+4))}}}
chk(!bad,'alle neuen Einheiten kämpfen ohne Fehler');
// Texte
for(const F of FK){click('restart');click('fac',F);click('autoD');chk(!/undefined|NaN/.test($('rules').innerHTML),'Texte '+F)}
