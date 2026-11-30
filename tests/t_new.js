const click=(a,v)=>CLICK({target:{closest:()=>({dataset:{a,v}})}});
const chk=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok',m)};
// Elemente
chk(RES.I.n==='Wasser'&&RES.B.n==='Luft'&&RES.D.n==='Dunkelheit','Elemente umbenannt/neu');
chk(['d1','d2','d3','fd','id','bd','rd'].every(k=>CREC[k]),'Dunkel-Wesen vorhanden');
// Alchemie für alle gleich: Element-Steine bauen keine Einheiten (Füttern gibt es seit 0.19 nicht mehr)
for (const F of ['or','he','ba','de']){click('restart');click('fac',F);click('autoD');
 chk(!fromStones({type:'st',k:'F'},{type:'st',k:'t'},F).t&&typeof feedA==='undefined'&&typeof FEED==='undefined',F+': Element-Steine nur über die Alchemie');}
// Werte stehen fest in den Einheiten (kein Volksstein-Zuschlag mehr, 0.19)
chk(typeof FST==='undefined'&&Object.values(U).every(T=>!('fs' in T)&&!('atkB' in T))&&U.oKR.atk===7&&U.bHU.hp===30&&U.bHU.atk===6,'Werte stehen fest in den Einheiten (kein Volksstein-Zuschlag): Keilerreiter Ang '+U.oKR.atk+', Kriegshunde LP '+U.bHU.hp+' Ang '+U.bHU.atk);
chk(U.eAT.n==='Rabenschützinnen'&&!Object.values(U).some(T=>/Mondjäger/.test(T.n)),'Mondjägerinnen heißen Rabenschützinnen');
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
// Spuren (38-gfx-tracks): Art je Einheit
{const byN=n=>Object.keys(U).find(t=>U[t].n===n);
 chk(trkKind(byN('Pegasusreiter'))===null&&trkKind('MGO')===null&&trkKind('WYR')==='snake','Spuren: Flieger/Windhose keine, Seeschlange kriecht');
 chk(trkKind(byN('Steppenreiter'))==='hoof'&&trkKind(byN('Streitwagen'))==='chariot'&&trkKind(byN('Bronzekanone'))==='wheel','Spuren: Hufe, Streitwagen, Räder');
 chk(trkKind(byN('Kriegshunde'))==='paw'&&trkKind(byN('Berggigant'))==='giant'&&trkKind(byN('Plünderer'))==='foot'&&trkKind(byN('Schildträger'))==='boot','Spuren: Tatzen, Riesen, Füße, Stiefel');
 chk(trkKind(byN('Plünderer'),true)===null&&Object.keys(U).every(t=>{const k=trkKind(t);return k===null||k==='chariot'||TRK_STEP[k]}),'Spuren: Geister keine, alle Arten bekannt');}
// Aufklärer dürfen ins Vorfeld (SCOUT_Y vor dem Streifen), alle anderen nicht
for (const lat of [0,4]) {click('restart');click('fac','zw');click('autoD');S.map.v=(S.map.v&3)|lat;S.units=S.units.filter(isK);
 const sc=mk(Object.keys(U).find(t=>U[t].fac==='zw'&&U[t].tier===1&&isScout(t)),''),nf=mk(Object.keys(U).find(t=>U[t].fac==='zw'&&U[t].tier===1&&!isScout(t)&&U[t].cls==='foot'),'');S.units.push(sc,nf);
 withFrame(S.map,()=>{const R=baked(S.map);let done=0;
  for(let x=10;x<GW-10&&!done;x+=4){const y=ZY-SCOUT_Y+uForm(sc).d/2+1;
   if(!spotRect(R,U[sc.t].cls,x,y,uForm(sc).w,uForm(sc).d)||!spotRect(R,U[nf.t].cls,x,ZY+uForm(nf).d/2,uForm(nf).w,uForm(nf).d))continue;
   sc.pos=null;placeAt(sc,x,y);const a=sc.pos&&sc.pos.y<ZY;sc.pos=null;placeAt(sc,x,ZY-SCOUT_Y-20);const b=sc.pos&&sc.pos.y>=ZY-SCOUT_Y;sc.pos=null;
   placeAt(nf,x,y);const c=nf.pos&&nf.pos.y>=ZY;
   chk(a&&b&&c,'Aufklärer im Vorfeld, Fußvolk bleibt im Streifen ('+(lat?'seitlich':'normal')+')');done=1;}
  if(!done)chk(true,'Aufklärer: kein freier Platz im Vorfeld auf dieser Karte ('+(lat?'seitlich':'normal')+')');});}
chk(FK.every(f=>Object.keys(U).some(t=>U[t].fac===f&&U[t].tier===1&&isScout(t)))&&!isScout('KNG'),'jedes Volk hat Aufklärer der Stufe 1');
