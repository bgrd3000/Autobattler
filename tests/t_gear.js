const click=(a,v)=>CLICK({target:{closest:()=>({dataset:{a,v}})}});
const chk=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok',m)};
click('restart');click('fac','zw');click('autoD');
// Güte 4–6
{let n=0,hi=0;for(let i=0;i<4000;i++){const it=rollQ6({type:'st',k:'s',q:3},10);if(it.q>3)n++;if(it.q===6)hi++;}
 chk(n>100&&n<800,'Güte 4–6 selten ('+n+'/4000)');chk(hi>0,'Güte 6 kommt vor ('+hi+')');
 /* seit 1.12. kommt jeder Rohstoff manchmal edel – nur Element-Steine bleiben unberührt (der alte Test „Eisen bleibt bei 1–3“ schlug darum etwa jedes achte Mal fehl) */
 {let e6=0,el=0;for(let i=0;i<4000;i++){if(rollQ6({type:'st',k:'e',q:3},10).q>3)e6++;if(rollQ6({type:'st',k:'F',q:3},10).q!==3)el++;}
 chk(e6>100&&e6<800,'auch Eisen kommt manchmal edel ('+e6+'/4000)');chk(el===0,'Element-Steine bleiben bei ihrer Güte');}
 chk(stNameQ({type:'st',k:'s',q:6}).length>0&&stName({type:'st',k:'s',q:5,n:1}).length>0,'Namen für Güte 5/6');}
// Rezepte
{chk(gearAll().length>=50,'Ausrüstungs-Rezepte: '+gearAll().length);
 const sls=new Set(gearAll().map(k=>slotOf(gearDef(k))));chk(['b','r','w','t','a','c'].every(s=>sls.has(s)),'alle sechs Plätze haben Rezepte');
 S.stash=[];const o=gearMake([{type:'st',k:'s',q:6},{type:'st',k:'k',q:4},{type:'st',k:'F',q:1}],S.stash);
 chk(o&&o.q===6&&S.stash.length===1&&S.stash[0].type==='rel','gearMake: seltene Zutaten → Güte 6 ('+(o&&o.q)+')');
 const o2=gearMake([{type:'st',k:'s',q:6},{type:'st',k:'k',q:4},{type:'st',k:'F',q:1}],S.stash);chk(o2.R.r===o.R.r,'gleiches Rezept → gleicher Gegenstand');
 // Alchemie-Knopf mit Rohstoff
 S.phase='build';S.stash=[{type:'st',k:'u',q:5},{type:'st',k:'a',q:4}];S.alc=[];click('alcPick','0');click('alcPick','1');
 chk(S.alc.length===2,'Kräuter/Arkan lassen sich einsetzen');click('alcCombine');
 chk(S.alcOut&&S.alcOut.type==='rel'&&S.stash.some(x=>x.type==='rel'&&RELI[x.r].gear),'Kombinieren mit Rohstoff ergibt Ausrüstung');
 chk(/Ausrüsten|Armeelager/.test(alcOutHTML()),'Ergebnis-Anzeige für Ausrüstung');}
// Plätze
{const byS=s=>gearAll().map(gearDef).find(id=>slotOf(id)===s);
 const u=S.units.find(x=>!isK(x)&&!U[x.t].cre)||S.units.find(x=>!isK(x));
 S.stash=[{type:'rel',r:byS('t'),q:3}];chk(!equipSlot(u,0)&&S.stash.length===1,'Talisman passt nicht an ein Regiment');
 S.stash=[{type:'rel',r:byS('b'),q:4},{type:'rel',r:byS('w'),q:4},{type:'rel',r:byS('r'),q:4}];
 chk(equipSlot(u,0)&&equipSlot(u,0)&&equipSlot(u,0)&&eqList(u).length===3,'Banner, Waffe, Rüstung am Regiment');
 const ch={id:'tch',c:Object.keys(CHR).find(c=>CHR[c].rk>=2)||Object.keys(CHR)[0],lv:1};
 S.stash=[{type:'rel',r:byS('w'),q:3}];chk(!equipSlot(ch,0),'Waffe passt nicht an Charakter');
 S.stash=[{type:'rel',r:byS('t'),q:4},{type:'rel',r:byS('a'),q:4},{type:'rel',r:'gq33',q:3}];gearDef('33');
 chk(equipSlot(ch,0)&&equipSlot(ch,0)&&equipSlot(ch,0)&&eqList(ch).length===3,'Talisman, Artefakt, Trank am Charakter');
 chk(champOf(ch).hp>8,'Held hat eigene LP: '+champOf(ch).hp);
 unequip(u,'b');chk(!eqOf(u).b&&S.stash.some(x=>x.r===byS('b')),'Ablegen legt zurück ins Lager');}
// Schlacht mit Held und Trank
{const rg=gearAll().map(gearDef).find(id=>RELI[id].use&&RELI[id].use.k==='rage');
 const ch={id:'tc2',c:Object.keys(CHR).find(c=>CHR[c].rk>=2)||Object.keys(CHR)[0],lv:2,eq:{c:{r:rg,q:3}}};
 const a=mk('zHB','');a.ch=ch;a.pos={x:40,y:110};const K=mk('KNG','');K.pos={x:40,y:125};
 const e=mk('zHB','');e.pos={x:40,y:80};const e2=mk('zHB','');e2.pos={x:44,y:84};const K2=mk('KNG','');K2.pos={x:40,y:5};
 const z=simulate([K,a],[K2,e,e2],false,null,null,{map:mkMap(0),w:'klar'});
 const ev=z.frames.flatMap(f=>f.ev||[]);
 chk(z.frames.some(f=>f.us.some(o=>o.chp>0)),'Held sichtbar im Regiment (chp)');
 chk(ev.filter(x=>x.k==='use').length===1,'Wuttrank wirkt genau einmal im Nahkampf');
 }
// volle Kampagne mit KI-Ausrüstung läuft
{click('restart');click('fac','zw');for(let r=0;r<6&&S.phase!=='over';r++){click('autoD');click('go','deploy');click('autoP');click('fight');if(S.res)click('next');}
 chk(true,'6 Runden Kampagne ohne Absturz');}
// Rüstung sichtbar: Werkstoff im Kampfbild
{const mi=gearAll().map(gearDef).find(id=>RELI[id].mat==='mithril');
 chk(mi&&/Mithril/.test(RELI[mi].n),'Mithril-Rüstung als Rezept: '+(mi&&RELI[mi].n));
 const a=mk('zHB','');a.eq={r:{r:mi,q:4}};a.pos={x:40,y:110};const K=mk('KNG','');K.pos={x:40,y:125};
 const e=mk('zHB','');e.pos={x:40,y:80};const K2=mk('KNG','');K2.pos={x:40,y:5};
 const z=simulate([K,a],[K2,e],false,null,null,{map:mkMap(0),w:'klar'});
 chk(z.frames[0].us.some(o=>o.erm==='mithril'),'Kampfbild trägt Werkstoff (erm)');
 chk(relDescQ(mi,4).includes('Mithril'),'Beschreibung nennt das Aussehen');}
// Seltenheit: einfache Zutaten → einfache Rezepte, mehr und seltener → höhere Güte
{const top=k=>[...k].some(e=>GHI.includes(e)||(ELS.includes(e)&&!'fibrd'.includes(e)));
 const g=Object.entries(GALC),a=Object.entries(ALC);
 chk(g.length===GEARR.length,'alle Ausrüstungs-Rezepte erreichbar ('+g.length+'/'+GEARR.length+')');
 chk(a.length===ALCR.length+Object.keys(ALCS).length,'alle Element-Rezepte erreichbar ('+a.length+'/'+(ALCR.length+Object.keys(ALCS).length)+')');
 chk(g.every(([k,R])=>(R.pw||1)===1?!top(k):top(k)),'Ausrüstung: einfache Rezepte nur aus einfachen Zutaten, starke nur mit seltenen/edlen');
 chk(g.filter(([,R])=>R.pw===3).every(([k])=>[...k].some(e=>GHI.includes(e))),'edle Rezepte nur mit Rohstoff der Güte 4–6');
 const ALCi=ALCR.map(R=>[Object.keys(ALC).find(k=>ALC[k].u===R.u&&ALC[k].ch===R.ch&&ALC[k].it===R.it),R]);
 chk(ALCi.every(([k,R])=>!k||(R.pw===2||[...R.th].some(e=>!'fibrd'.includes(e))?top(k):!top(k))),'Element: einfache Mischungen nur einfache Rezepte');
 const st=(k,q)=>({type:'st',k,q:q||1});
 chk(alcQ([st('F')])===2&&alcQ([st('F'),st('I')])===3&&alcQ([st('F'),st('I'),st('B')])===4,'mehr Steine → höhere Güte (2/3/4)');
 chk(alcQ([st('F'),st('I'),st('L')])===5,'seltener Stein → Güte 5');
 chk(alcQ([st('s',6),st('s',6)])===6&&alcQ([st('s',2),st('t',2)])===3,'edle Rohstoffe → Güte 6');
 chk(trQ({haste:0.25},6).haste>0.25&&trQ({pierceM:1},6).pierceM===1,'Fähigkeitszahlen wachsen mit der Güte, Schalter nicht');
 S.stash=[];const o=gearMake([st('s',5)],S.stash),o2=gearMake([st('s',2)],S.stash);chk(o.R.r!==o2.R.r,'edles Silber ergibt anderes als einfaches');}
// Edelmetall: Mithril (4), Adamant (5), Orichalkum (6)
{const k=Object.keys(GALC).find(k=>GALC[k].n==='%-Kettenhemden');
 chk(RELI['gq'+k].n==='Mithril-Kettenhemden'&&RELI[gearMetal('gq'+k,5)].n==='Adamant-Kettenhemden'&&RELI[gearMetal('gq'+k,6)].mat==='orichalkum','Kettenhemd nach Silbergüte: Mithril/Adamant/Orichalkum');
 chk(stNameQ({type:'st',k:'s',q:3})==='Feinsilber'&&stNameQ({type:'st',k:'s',q:4})==='Mithril'&&stNameQ({type:'st',k:'s',q:6})==='Orichalkum','Silbernamen 3–6');
 chk(Object.values(RELI).every(r=>!r.n||!r.n.includes('%')),'kein Platzhalter-Name übrig');}
// 0.16: seltene Steine ergeben immer Besonderes, Waffen/Rüstungen in der Mehrzahl, edle Rohstoffe kommen vor
{const ks=alcAll().filter(k=>[...k].some(e=>RAREF[e]));
 chk(ks.every(k=>{const r=alcResult(k);return r.type!=='rel'||!r.r.startsWith('tl');}),'jede Mischung mit seltenem Stein ergibt etwas Besonderes ('+ks.length+')');
 const ar=Object.keys(RELI).filter(i=>i.startsWith('ar'));chk(ar.length>100&&ar.every(i=>Object.keys(RELI[i].tr).length===1),'Reliquien mit Kraft: '+ar.length);
 const gk=gearAll().filter(k=>!GALC[k]&&[...k].some(e=>RAREF[e])&&!RELI[gearDef(k)].use);
 chk(gk.every(k=>Object.keys(RELI[gearDef(k)].tr).length>0),'Ausrüstung mit seltenem Stein hat auch ohne Rezept eine Kraft');
 chk(RELI[gearAll().map(gearDef).find(id=>RELI[id].n==='Diamantklinge')]===undefined&&gearAll().map(gearDef).some(id=>RELI[id].n==='Diamantklingen'),'Waffen in der Mehrzahl');
 chk(Object.keys(RELI).filter(i=>['w','r'].includes(slotOf(i))).every(i=>!/^(Kettenhemd|Diamantklinge|Magmahammer|Dampfhelm|Steinhautharnisch)( |$)/.test(RELI[i].n)),'keine Einzahl-Namen bei Waffen/Rüstungen');
 let n=0;for(let i=0;i<4000;i++){const it=rollQ6({type:'st',k:'s',q:1+(i%3)},4);if(it.q>=4)n++;}chk(n>250&&n<700,'edle Rohstoffe aus jeder Grundgüte ('+n+'/4000)');}
// Ohne Rezept bleibt es schlicht: kein Aufsummieren gleicher Rohstoffe, eine Güte niedriger
{const S3=k=>({type:'st',k,q:1}),mkG=ks=>{const st=[];const r=gearMake(ks.map(S3),st);return {r,id:st[0].r,q:st[0].q}};
 const kB=Object.keys(GALC).find(k=>GALC[k].n==='Blutstein'),stK=c=>({type:'st',k:grRes(c),q:GRD.indexOf(c)>=5?4:1}),
  mkK=k=>{const st=[];const r=gearMake([...k].map(stK),st);return {r,id:st[0].r,q:st[0].q}};
 const a=mkG(['a','a','a']),b=mkK(kB);
 chk(RELI[a.id].n==='Arkanauge'&&RS[a.id].atk===1&&a.q===3,'Arkan ×3: Arkanauge +1 Angriff, Güte 3 (nicht +3, nicht Güte 4)');
 chk(RELI[b.id].n==='Blutstein'&&b.q>=5&&RS[b.id].atk*rqF(b.q)>RS[a.id].atk*rqF(a.q),'Blutstein (Rezept mit edlem Rohstoff, Güte '+b.q+') ist stärker als das Arkanamulett');
 const t=mkG(['t','t','t']),kr=mkG(['u','u','u']);
 chk(RS[t.id].arm===2&&RELI[kr.id].use.v===20,'Stein ×3: +2 Rüstung; Kraut ×3: Trank heilt 20 %');
 chk(JSON.stringify(sumStones(plainStones('iii')))===JSON.stringify(STONE.i)&&plainStones('iil').length===2&&plainQ(4)===3&&plainQ(2)===2,'ohne Rezept: gleiche einfache Steine zählen einmal, eine Güte niedriger');
 const rr=[];alcMake('fbr',[],[],rr,4);chk(rr[0].q===4,'Rezept behält seine Güte');}
// 0.17: jede einfache Mischung hat ein eigenes Ergebnis; bestehende Rezepte unverändert; Rezeptbuch
{const simple=alcAll().filter(k=>[...k].every(e=>'fibrd'.includes(e)));
 chk(simple.length===55&&simple.every(k=>ALC[k]),'alle 55 einfachen Mischungen haben ein Ergebnis');
 chk(ALC.fff.u&&ALC.ffi.it.n==='Wellenbrecher'&&ALC.fb.it.n==='Sandschleier'&&ALC.bbd.it.n==='Moorlaterne'&&ALC.irr.u,'bestehende einfache Rezepte unverändert');
 const nm={};for(const id in RELI)if(/^(al|gq)/.test(id))nm[RELI[id].n]=(nm[RELI[id].n]||0)+1;
 chk(Object.keys(ALCS).every(k=>nm[RELI['al'+k].n]===1),'neue Rezepte: keine doppelten Namen');
 const sl=new Set(Object.keys(ALCS).map(k=>slotOf('al'+k)));chk(['w','r','b','t','a','c'].every(s=>sl.has(s)),'neue Rezepte in allen sechs Plätzen');
 chk(Object.keys(ALCS).every(k=>!/undefined|NaN/.test(relDescQ('al'+k,3))&&relDescQ('al'+k,3).length>3),'neue Rezepte: Wirkungstexte vollständig');
 const st=[];alcMake('f',[],[],st,2);chk(RELI[st[0].r].use&&slotOf(st[0].r)==='c','ein einzelner Feuer-Stein ergibt einen Trank');
 const S3=k=>({type:'st',k,q:1});
 chk(alcbKey([S3('F'),S3('F'),S3('B')])==='effb'&&alcbKey([S3('a'),S3('F'),S3('k')])==='g'+gearKey('f21'),'Rezeptbuch: Schlüssel für Element- und Ausrüstungs-Mischung');
 const e1=alcbEntry('effb'),e2=alcbEntry('g222'),e3=alcbEntry('efff'),T=alcbTotals();
 chk(e1.n==='Flammenpeitschen'&&e1.rec&&e1.sec==='Waffe'&&alcbIng('effb')==='Feuer + Feuer + Luft','Rezeptbuch: Eintrag mit Zutaten');
 chk(e2.n==='Arkanauge'&&!e2.rec&&e2.sec==='Ohne Rezept'&&e3.sec==='Wesen','Rezeptbuch: ohne Rezept und Wesen eingeordnet');
 chk(Object.values(T).reduce((a,b)=>a+b,0)===Object.keys(ALC).filter(k=>ALC[k].u||ALC[k].ch).length+Object.keys(GALC).length,'Rezeptbuch: Zähler = Wesen, Charaktere und Ausrüstungs-Rezepte');}

/* Güte 3+ zu Beginn selten (Florens, 2.12.): ≈ 1 % im 1. Draft, bis Draft 10 auf ≈ 12 %, danach gleich; Rohstoffe und Element-Steine */
{const hi=(r,el)=>{let n=0,h=0;for(let i=0;i<30000;i++){const it=roll(r);if(!!RES[it.k].el!==el)continue;n++;if(it.q>=3)h++;}return h/n;};
 const a=hi(1,false),b=hi(37,false),c=hi(61,false),e1=hi(1,true),e10=hi(37,true);
 chk(a<0.02,'Draft 1: Rohstoffe Güte 3+ selten ('+(a*100).toFixed(1)+' %)');
 chk(b>0.09&&b<0.15&&Math.abs(c-b)<0.03,'Draft 10 ≈ 12 %, danach gleich ('+(b*100).toFixed(1)+' / '+(c*100).toFixed(1)+' %)');
 chk(e1<0.025&&e10>0.08,'Element-Steine Güte 3 ebenso ('+(e1*100).toFixed(1)+' → '+(e10*100).toFixed(1)+' %)');}
// Alchemie, „Jetzt möglich“: jeder Vorschlag lässt sich auch herstellen (Florens, 4.12.: „Rezepte vorgeschlagen, die nicht funktionieren“)
{click('restart');click('fac','zw');click('autoD');S.phase='build';
 S.stash=[];for(const k of Object.keys(GRK))for(const q of [2,4])for(let j=0;j<3;j++)S.stash.push({type:'st',k,q});
 for(const k of Object.keys(RES))if(RES[k].el)for(let j=0;j<2;j++)S.stash.push({type:'st',k,q:2});
 const P=alcPossible(),R=P.filter(p=>p.k==='r'),st=p=>p.idx.map(i=>S.stash[i]);
 chk(R.length>=10&&R.every(p=>alcCanMix(st(p))),'Rezept-Vorschläge: alle '+R.length+' lassen sich herstellen');
 chk(R.every(p=>!st(p).some(isElSt)),'kein Rezept-Vorschlag mischt Element-Steine mit mehreren Werkstoffen');
 let bad=0;for(const p of R){const save=S.stash.slice(),want=RELI[gearDef(st(p).map(s=>grSym(s)).join(''))].n;S.alc=p.idx.slice();S.alcOut=null;alcCombine();
  if(!S.alcOut||!RELI[S.alcOut.r]||RELI[S.alcOut.r].n!==want)bad++;S.stash=save;S.alc=[];}
 chk(bad===0,'jeder Rezept-Vorschlag ergibt beim Herstellen den Gegenstand seines Rezepts');
 chk(P.filter(p=>p.k==='v').every(p=>canRefine3(st(p))),'Veredeln-Vorschläge: drei gleiche, veredelbar');
 chk(P.filter(p=>p.k==='f').every(p=>S.stash.some(s=>isElSt(s)&&alcAllow(st(p),s))),'Schmieden-Vorschläge: ein Element-Stein passt dazu');
 const K=S.stash.find(s=>s.k==='k'&&s.q===2),A=S.stash.find(s=>s.k==='a'&&s.q===2),F=S.stash.find(s=>RES[s.k].el==='f');
 chk(alcCanMix([K,F])&&alcCanMix([K,A])&&!alcCanMix([K,A,F])&&!alcCanMix([F])&&!alcCanMix([K,K,K])&&!alcCanMix([]),'eine Regel: Werkstoff + Element ja, zwei Werkstoffe ja, zwei Werkstoffe + Element nein, Element allein nein, drei gleiche nein');}
// Neu gewürfelt (4.12.): jedes Ausrüstungs-Rezept besteht nur aus Rohstoffen und lässt sich in der Fassung herstellen
{const ks=Object.keys(GALC),stK=c=>({type:'st',k:grRes(c),q:GRD.indexOf(c)>=5?4:1}),
  alt='34,90,120,125,127,134,139,144,147,158,235,238,246,249,280,290,345,358,368,377,455,467,468,478,590'.split(',');
 chk(ks.length===GEARR.length&&ks.every(gearPure),'alle '+ks.length+' Ausrüstungs-Rezepte nur aus Rohstoffen');
 chk(alt.every(k=>GALC[k]),'die 25 Rezepte, die schon gingen, behalten ihre Mischung');
 chk(ks.every(k=>{const st=[...k].map(stK);return alcCanMix(st)&&!forgeOk(st);}),'jedes Rezept lässt sich in der Fassung mischen');
 chk(ks.every(k=>{const st=[];gearMake([...k].map(stK),st);return st.length===1&&RELI[st[0].r].n.replace(/Adamant|Orichalkum/,'Mithril')===RELI[gearDef(k)].n;}),'jede Rezept-Mischung ergibt ihren Rezept-Gegenstand');
 chk(ks.every(k=>[...GALC[k].th].filter(e=>GRD.includes(e)).every(e=>k.includes(e))),'Rohstoffe des Themas stecken in der Mischung');}
