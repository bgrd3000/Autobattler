const click=(a,v)=>CLICK({target:{closest:()=>({dataset:{a,v}})}});
const chk=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok',m)};
click('restart');click('fac','zw');click('autoD');
/* Seit 10.12. gibt es nur noch geschmiedete Gegenstände (17-forge.js) und Artefakte; die alten Rezept-Gegenstände
   (gearMake, gq…/al…/ar…/tl…) sind entfernt. Gegenstände je Platz: Werkstoff + ein Element-Stein, Artefakt aus RELI. */
const st=(k,q)=>({type:'st',k,q:q||1});
const FORM={w:'k',r:'t',b:'s',t:'c',c:'u'}; // Talisman seit 12.12. aus Knochen
const byS=(s,e)=>s==='a'?Object.keys(RELI).find(id=>slotOf(id)==='a'):forgeDef(fgKey(FORM[s],2,[st(e||'F',2)],-1));
// Namen der Güte 4–6
chk(stNameQ({type:'st',k:'s',q:6}).length>0&&stName({type:'st',k:'s',q:5,n:1}).length>0,'Namen für Güte 5/6');
chk(stNameQ({type:'st',k:'s',q:3})==='Feinsilber'&&stNameQ({type:'st',k:'s',q:4})==='Mithril'&&stNameQ({type:'st',k:'s',q:6})==='Orichalkum','Silbernamen 3–6');
// Schmiede-Knopf mit Rohstoff
{chk(['w','r','b','t','c','a'].every(s=>byS(s)&&slotOf(byS(s))===s),'jeder Platz hat Gegenstände (Schmiede bzw. Artefakt)');
 S.phase='build';S.stash=[{type:'st',k:'u',q:5},{type:'st',k:'c',q:4}];S.alc=[];click('alcPick','0');click('alcPick','1');
 chk(S.alc.length===1,'4.12.: zu einem Werkstoff passt kein zweiter Werkstoff');S.alc=[0,1];click('alcCombine');
 chk(!S.alcOut&&S.stash.length===2&&!S.stash.some(x=>x.type==='rel')&&/Werkstoff.*Element-Stein/.test(S.msg),'4.12.: zwei Werkstoffe ohne Element-Stein ergeben nichts (Hinweis)');
 S.stash=[{type:'st',k:'k',q:2},{type:'st',k:'F',q:1}];S.alc=[];S.alcOut=null;click('alcPick','0');click('alcPick','1');click('alcCombine');
 chk(S.alcOut&&S.stash.length===1&&S.stash[0].r.startsWith('fx'),'Werkstoff + Element-Stein wird geschmiedet');
 chk(/Ausrüsten|Armeelager/.test(forgeFertigHTML()+alcOutHTML()),'Ergebnis-Anzeige für Ausrüstung (seit 10.12. in der Fassung)');}
// Plätze
{const u=S.units.find(x=>!isK(x)&&!U[x.t].cre)||S.units.find(x=>!isK(x));
 S.stash=[{type:'rel',r:byS('t'),q:3}];chk(!equipSlot(u,0)&&S.stash.length===1,'Talisman passt nicht an ein Regiment');
 S.stash=[{type:'rel',r:byS('b'),q:4},{type:'rel',r:byS('w'),q:4},{type:'rel',r:byS('r'),q:4}];
 chk(equipSlot(u,0)&&equipSlot(u,0)&&equipSlot(u,0)&&eqList(u).length===3,'Banner, Waffe, Rüstung am Regiment');
 const ch={id:'tch',c:Object.keys(CHR).find(c=>CHR[c].rk>=2)||Object.keys(CHR)[0],lv:1};
 S.stash=[{type:'rel',r:byS('w'),q:3}];chk(!equipSlot(ch,0),'Waffe passt nicht an Charakter');
 S.stash=[{type:'rel',r:byS('t'),q:4},{type:'rel',r:byS('a'),q:4},{type:'rel',r:byS('c'),q:3}];
 chk(equipSlot(ch,0)&&equipSlot(ch,0)&&equipSlot(ch,0)&&eqList(ch).length===3,'Talisman, Artefakt, Trank am Charakter');
 chk(champOf(ch).hp>8,'Held hat eigene LP: '+champOf(ch).hp);
 unequip(u,'b');chk(!eqOf(u).b&&S.stash.some(x=>x.r===byS('b')),'Ablegen legt zurück ins Lager');}
// Schlacht mit Held und Trank (Kräuter + Feuer = Wuttrank)
{const rg=byS('c','F');chk(RELI[rg].use&&RELI[rg].use.k==='rage','Kräuter + Feuer ergibt einen Wuttrank');
 const ch={id:'tc2',c:Object.keys(CHR).find(c=>CHR[c].rk>=2)||Object.keys(CHR)[0],lv:2,eq:{c:{r:rg,q:3}}};
 const a=mk('zHB','');a.ch=ch;a.pos={x:40,y:110};const K=mk('KNG','');K.pos={x:40,y:125};
 const e=mk('zHB','');e.pos={x:40,y:80};const e2=mk('zHB','');e2.pos={x:44,y:84};const K2=mk('KNG','');K2.pos={x:40,y:5};
 const z=simulate([K,a],[K2,e,e2],false,null,null,{map:mkMap(0),w:'klar'});
 const ev=z.frames.flatMap(f=>f.ev||[]);
 chk(z.frames.some(f=>f.us.some(o=>o.chp>0)),'Held sichtbar im Regiment (chp)');
 chk(ev.filter(x=>x.k==='use').length===(RELI[rg].use.x||1),'Wuttrank wirkt so oft, wie die Güte sagt ('+ev.filter(x=>x.k==='use').length+')');
 }
// volle Kampagne mit KI-Ausrüstung läuft
{click('restart');click('fac','zw');for(let r=0;r<6&&S.phase!=='over';r++){click('autoD');click('go','deploy');click('autoP');click('fight');if(S.res)click('next');}
 chk(true,'6 Runden Kampagne ohne Absturz');}
// Rüstung im Kampfbild: geschmiedete Rüstung zeigt Stein (MAT, 17-gear.js)
{const a=mk('zHB','');a.eq={r:{r:byS('r'),q:4}};a.pos={x:40,y:110};const K=mk('KNG','');K.pos={x:40,y:125};
 const e=mk('zHB','');e.pos={x:40,y:80};const K2=mk('KNG','');K2.pos={x:40,y:5};
 const z=simulate([K,a],[K2,e],false,null,null,{map:mkMap(0),w:'klar'});
 chk(z.frames[0].us.some(o=>o.erm==='stein'),'Kampfbild trägt Werkstoff (erm)');}
// Fähigkeiten wachsen mit der Güte; Waffen und Rüstungen heißen in der Mehrzahl
{chk(trQ({haste:0.25},6).haste>0.25&&trQ({pierceM:1},6).pierceM===1,'Fähigkeitszahlen wachsen mit der Güte, Schalter nicht');
 const wr=[];for(const s of ['w','r'])for(let q=1;q<=6;q++)for(const e of [...ESK,...ESR]){const id=forgeDef(fgKey(FORM[s],q,[st(e)],-1));if(id)wr.push(id);}
 chk(wr.length>20&&wr.every(i=>!/^(Kettenhemd|Diamantklinge|Magmahammer|Dampfhelm|Steinhautharnisch)( |$)/.test(RELI[i].n)),'keine Einzahl-Namen bei Waffen/Rüstungen ('+wr.length+')');
 chk(Object.values(RELI).every(r=>!r.n||!r.n.includes('%')),'kein Platzhalter-Name übrig');}

/* Güte 3+ zu Beginn selten (Florens, 2.12.): ≈ 1 % im 1. Draft, bis Draft 9 auf ≈ 11 %; ab Draft 10 nur noch hohe Steine
   (Florens, 10.12.: „ab draft 10 nur noch steine stufe 4+“, t_draftguete); Rohstoffe und Element-Steine */
{const hi=(r,el)=>{let n=0,h=0;for(let i=0;i<30000;i++){const it=roll(r);if(!!RES[it.k].el!==el)continue;n++;if(it.q>=3)h++;}return h/n;};
 const a=hi(1,false),b=hi(33,false),c=hi(37,false),d=hi(61,false),e1=hi(1,true),e9=hi(33,true);
 chk(a<0.02,'Draft 1: Rohstoffe Güte 3+ selten ('+(a*100).toFixed(1)+' %)');
 chk(b>0.08&&b<0.14&&c===1&&d===1,'Draft 9 ≈ 11 %, ab Draft 10 nur hohe Steine ('+(b*100).toFixed(1)+' / '+(c*100).toFixed(1)+' / '+(d*100).toFixed(1)+' %)');
 chk(e1<0.025&&e9>0.07,'Element-Steine Güte 3 ebenso ('+(e1*100).toFixed(1)+' → '+(e9*100).toFixed(1)+' %)');}
