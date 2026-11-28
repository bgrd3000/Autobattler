const click=(a,v)=>CLICK({target:{closest:()=>({dataset:{a,v}})}});
const chk=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok',m)};
click('restart');click('fac','zw');click('autoD');
// Boni-Werte
const b=bonus({e:9,k:6,t:3,a:9,s:6});
chk(b.arm===3&&b.sp.includes('e'),'Eisen III: +3 Rüstung und Gehärteter Stahl');
chk(b.vis===16,'Kristall II: +16 Sicht');
chk(b.towers===1&&b.eye===3&&b.silver===2,'Türme, Auge, Silber-Stufen');
// Türme und Augen
S.col={t:6,a:9};syncPieces(true);
chk(S.pieces.filter(p=>p.k==='twr').length===2&&S.pieces.filter(p=>p.k==='eye').length===2,'2 Türme, 2 Augen');
/* Feldstücke stehen bei seitlichen Karten im gedrehten Rahmen – dort prüfen */
chk(withFrame(S.map,()=>S.pieces.filter(p=>p.k==='twr').every(p=>p.y>=ZY)),'Türme in der Aufstellungszone');
const tw=S.pieces.find(p=>p.k==='twr');movePiece(tw,20,10);chk(withFrame(S.map,()=>tw.y>=ZY),'Turm nicht in Feindeshälfte verschiebbar');
// Silberschatz: ohne Silber kein Söldner, ab Stufe III Söldner und Bestechung
S.col={s:0};click('go','deploy');click('autoP');chk(!mySide().merc&&!mySide().bribe,'ohne Silber kein Söldner, keine Bestechung');
S.col={s:9};chk(mySide().merc&&mySide().bribe,'Silber III: Söldner und Bestechung');
S.col={s:9,t:3,a:3,e:9,k:6};
const n0=S.enemy.length,pw=u=>stats(u).hp*stats(u).atk,cand=S.enemy.filter(u=>!U[u.t].king&&!U[u.t].cre),wk=Math.min(...cand.map(pw));click('fight');
chk(cand.some(u=>U[u.t].n===S.bribed&&pw(u)===wk),'Bestechung trifft das schwächste Regiment');
chk(!!S.merc&&!!S.bribed,'Söldner '+S.merc+', bestochen: '+S.bribed);
chk(S.frames[0].us.some(o=>o.t==='TWR'&&o.side===0),'Turm kämpft mit');
chk(S.eyes[0].length===1&&S.eyes[0][0].r===15,'Auge Radius 15 (Arkan I)');
chk(S.res&&S.res.out,'Schlacht endet: '+S.res.out);
// Turm schießt
{const T=mk('TWR','');T.pos={x:40,y:100};const K=S.units.find(isK)||mk('KNG','');K.pos={x:40,y:125};
 const e=mk('zHB','');e.ord='halt';e.b.hp=999;e.pos={x:40,y:75};const K2=mk('KNG','');K2.pos={x:40,y:5};
 const m2=mk('zHB','');m2.ord='halt';m2.b.hp=999;m2.pos={x:70,y:120};const z=simulate([K,T,m2],[K2,e],false,null,null,{map:mkMap(0),w:'klar'});
 const shots=z.frames.flatMap(f=>f.ev||[]).filter(ev=>ev.k==='shot'&&ev.n==='TWR').length;chk(shots>0,'Turm schießt auf Feind in Reichweite ('+shots+' Schüsse)');}
// Alchemie: gleiches Rezept für alle Völker, Ergebnis Wesen/Charakter/Gegenstand/Talisman
{const kU=Object.keys(ALC).find(k=>ALC[k].u),kI=Object.keys(ALC).find(k=>ALC[k].it&&k.length===3),stOf=k=>[...k].map(e=>({type:'st',k:e.toUpperCase(),q:1}));
for (const F of ['zw','he','or','ba','de']) {
  click('restart');click('fac',F);click('autoD');
  const n0=S.units.length;S.stash=stOf(kU);S.alc=[];S.stash.forEach((_,i)=>click('alcPick',''+i));click('alcCombine');
  chk(S.units.length===n0+1&&S.units[S.units.length-1].t===CREC[ALC[kU].u]&&!S.stash.some(st=>RES[st.k].el),F+': '+kU+' = '+U[CREC[ALC[kU].u]].n);
  S.stash=stOf(kI);S.alc=[];S.stash.forEach((_,i)=>click('alcPick',''+i));click('alcCombine');
  const it=S.stash.find(st=>st.type==='rel');chk(it&&it.r==='al'+kI,F+': '+kI+' = '+(it&&RELI[it.r].n));
  const u=S.units.find(x=>!isK(x));S.selS=[S.stash.indexOf(it)];S.selU=[u.uid];click('equipA');const sl0=slotOf('al'+kI);chk(SLU.includes(sl0)?eqOf(u)[sl0]&&eqOf(u)[sl0].r==='al'+kI:!eqOf(u)[sl0],'Gegenstand angelegt bzw. abgelehnt ('+sl0+')');
  S.btab='ench';render();chk(!/undefined|NaN/.test($('offP').innerHTML),F+': Reiter Alchemie ohne Fehler');
  click('go','deploy');click('autoP');click('fight');chk(S.res&&S.res.out,F+': Schlacht mit Alchemie läuft');
}}
for (const F of ['ba','de']){click('restart');click('fac',F);click('autoD');S.stash.push({type:'st',k:'D',q:1});S.btab='ench';render();chk(!/undefined|NaN/.test($('offP').innerHTML)&&$('offP').innerHTML.length>200&&$('btabs').innerHTML.includes('Alchemie'),F+': Reiter '+$('btabs').innerHTML);}

// Furten: am Rand mitteltief, breite Regimenter kommen durch
{const R=bakeBase(0);let w=0;for(let x=0;x<GW;x++){let ok=true;for(let y=0;y<GH;y++){const d=R.dep[y*GW+x];if(d>0.6){ok=false;break;}}if(ok)w++;}
chk(w>=20,'Furt-Spalten für schweres Fußvolk passierbar: '+w);}
// Schlacht-Seitenleisten: Stärke, Moral, Zustand
{click('restart');click('fac','zw');click('autoD');click('go','deploy');click('autoP');click('council');click('fight');
 let bad=0,acs=new Set(),rows=0,mann=0,mor=0;
 for(let i=0;i<S.frames.length;i+=3){S.fi=i;S.selB=S.frames[i].us[0]&&S.frames[i].us[0].id;bsPanels();const h=$('bs0').innerHTML+$('bs1').innerHTML;if(/undefined|NaN/.test(h))bad++;if(/Mann/.test(h))mann++;if(/Moral/.test($('bs0').innerHTML))mor++;rows=Math.max(rows,(h.match(/class="bsr/g)||[]).length);S.frames[i].us.forEach(o=>acs.add(o.ac));}
 chk(!bad,'Seitenleisten ohne undefined/NaN');
 chk(rows>=2&&mann>0&&mor>0,'Seitenleisten zeigen Regimenter, Mann, Moral ('+rows+' Zeilen)');
 chk(acs.size>=3&&acs.has('w'),'Zustände erkannt: '+[...acs].join(''));}
// Paket 1: Feldlimit, unbegrenzte Armee, Karten, Pool
chk(capN(1)===3&&capN(4)===6&&capN(8)===10&&capN(12)===10,'Feldlimit 3…10');
chk(BMAX===Infinity,'Armee unbegrenzt');
{ABS=false;const d=abilH(U[Object.keys(U).find(t=>U[t].rng&&U[t].volley)]);ABS=true;const k=abilH(U[Object.keys(U).find(t=>U[t].rng&&U[t].volley)]);ABS=false;
 chk(/<b>Fernkampf<\/b> – /.test(d)&&/<b>Salve<\/b>/.test(k)&&!/ – /.test(k),'Fähigkeiten fett, Detail mit Erklärung, Kurz ohne');}
{click('restart');click('fac','he');click('autoD');for(let i=0;i<6;i++)S.units.push(mk(Object.keys(U).find(t=>U[t].fac==='he'&&U[t].tier===1&&!U[t].cre&&!U[t].king),''));click('go','deploy');click('autoP');
 const h=fieldBar();chk(onboard().length===cap()&&/Reserve/.test(h)&&/Auf dem Feld/.test(h)&&(h.match(/data-drag="/g)||[]).length===S.units.filter(u=>!isK(u)).length,'Pool: Reserve + Feld, alle ziehbar');}
chk(rFall(5,30)>rFall(29,30)&&Math.abs(rFall(30,30)-RBASE*RFMIN)<1e-9,'Fernkampf-Abfall mit Entfernung');
// Paket 2: Plaketten je Volk, eigenes Lager
{const hs=Object.keys(FAC).map(f=>tokSVG(Object.keys(U).find(t=>U[t].fac===f&&!U[t].cre&&!U[t].king),0,1,''));
 chk(new Set(hs.map(h=>(h.match(/<path d="([^"]{0,40})/)||[])[1])).size===5,'5 verschiedene Plaketten-Formen');
 S.fac='zw';S.opp={fac:'he',col:{}};chk(tokSVG('KNG',0,1,'').includes('camp-zw')&&tokSVG('KNG',1,1,'').includes('camp-he'),'Lager je Volk (eigenes und gegnerisches)');
 chk(Object.keys(U).every(t=>!!baseOf(t)),'jede Einheit hat ein Symbol');
}
// Paket 3: Gelände und Karten
chk(MAPS.length>=12,'Kartenpool: '+MAPS.length+' Karten');
{const have=new Set();for(let i=0;i<MAPS.length;i++){const R=baked(mkMap(i),false);for(let j=0;j<R.ter.length;j++)have.add(R.ter[j]);}
 chk([5,6,7,8,9].every(k=>have.has(k)),'alle neuen Geländearten auf Karten: '+[...have].sort().join(','));}
{const mi=MAPS.findIndex(m=>m.n==='Dorf am Kreuzweg'),R=baked(mkMap(mi),false);const vx=MAPS[mi].village[0];
 const sv=CTX;CTX={R,mods:[]};const o={x:vx[0],y:vx[1],cls:'cav',r:3};const f1=spF(o);o.cls='foot';const f2=spF(o);const op={x:60,y:20,cls:'cav',r:3};const f0=spF(op);
 chk(inVillage(o)&&f1<f2&&f0===1&&f1<=0.5,'Dorf bremst Reiterei stärker ('+f1+' / '+f2+')');
 const hz=MAPS[mi].hedges[0];chk(nearHedge({x:(hz[0]+hz[2])/2,y:hz[1]+1,r:2.5})&&!nearHedge({x:60,y:20,r:2.5}),'Hecke wird erkannt');CTX=sv;}
for(let i=6;i<MAPS.length;i++){click('restart');click('fac',FK[i%5]);click('autoD');S.map=mkMap(i);click('go','deploy');click('autoP');click('council');click('fight');chk(S.res&&S.res.out,MAPS[i].n+': Schlacht läuft ('+S.res.out+')');}
// Taktik: beschossene Leibwache bleibt nicht stehen
{let moved=0,n=0;for(let rep=0;rep<6;rep++){newRun();setFac('zw');S.map=mkMap(2);
 const sh=['zKA','zKA','zRA'].map(t=>mk(t,''));sh.forEach(u=>u.ord='halt');const K=S.units.find(isK);place([K,...sh],0,S.map);
 const g=mk(Object.keys(U).find(t=>U[t].fac==='or'&&U[t].tier===1&&!isRanged(t)&&!U[t].cre&&!U[t].king&&U[t].cls!=='cav'),''),a=mk(Object.keys(U).find(t=>U[t].fac==='or'&&isRanged(t)&&U[t].tier===1),'');g.ord='guard';a.ord='auto';
 const EK=S.ai[0].king;place([EK,g,a],1,S.map);const y0=g.pos.y;
 const r=simulate([K,...sh],[EK,g,a],false,null,null,{map:S.map,w:'klar'});n++;
 const ys=r.frames.map(f=>f.us.find(o=>o.side===1&&o.t===g.t)).filter(Boolean).map(o=>o.y);if(ys.length&&Math.max(...ys)>y0+15)moved++;}
 chk(moved>=4,'beschossene Leibwache rückt vor ('+moved+'/'+n+')');}
// kein Gold, keine Rekruten, kein Kriegsrat
{click('restart');click('fac','zw');click('autoD');
 const tx=()=>['stats','offP','opts','resP'].map(i=>$(i).innerHTML||'').join(' ');render();
 chk(!/\d+ Gold|Rekruten|Kriegsrat/.test(tx()),'keine Gold-, Rekruten- oder Kriegsratanzeige');
 const gen=Object.keys(CHR).find(c=>CHR[c].fac==='zw'&&CHR[c].gen);S.stash.push({type:'st',k:'s',q:1},{type:'st',k:'e',q:1});recruit(gen+'|1');
 chk(allCh().some(ch=>ch.c===gen),'General nur aus Rohstoffen angeworben');}
// Dunkelelfen: Beschwörungen nur im eigenen Reiter; Reiter-Zähler
{click('restart');click('fac','de');click('autoD');const ek=Object.keys(RES).find(k=>RES[k].el);S.stash.push({type:'st',k:ek,q:1},{type:'st',k:ek,q:1},{type:'st',k:ek,q:1},{type:'st',k:'t',q:1},{type:'st',k:'t',q:1});S.step='build';S.btab='units';render();
 chk(!/Beschwören:/.test($('opts').innerHTML),'Wesen nicht im Reiter Truppen');
 S.btab='ench';render();chk(/alcPick/.test($('offP').innerHTML)&&/class="tbn"/.test($('btabs').innerHTML),'Element-Steine im Reiter Alchemie, Zähler sichtbar');}
// Routenwahl untereinander mit Geländeangabe
{click('restart');click('fac','zw');click('autoD');click('go','deploy');click('autoP');click('council');click('fight');S.phase='route';S.ropts=[0,6,7];render();chk(($('navb').innerHTML.match(/class="rsub"/g)||[]).length===3,'Routenknöpfe mit Geländeangabe');S.phase='build';}
// Schützen als Lagerwache rücken bis in Schussweite vor
{let ok=0;for(let rep=0;rep<5;rep++){newRun();setFac('zw');S.map=mkMap(2);const me=['zHB','zHB'].filter(t=>U[t]).map(t=>mk(t,''));const K=S.units.find(isK);me.forEach(u=>u.ord='halt');place([K,...me],0,S.map);
 const c=mk('hFA',''),g=mk(Object.keys(U).find(t=>U[t].fac==='he'&&U[t].tier===1&&!isRanged(t)&&!U[t].cre&&!U[t].king),'');c.ord='guard';g.ord='auto';const EK=S.ai[0].king;place([EK,c,g],1,S.map);
 const r=simulate([K,...me],[EK,c,g],false,null,null,{map:S.map,w:'klar'});const tr=r.frames.map(F=>F.us.find(o=>o.side===1&&o.t==='hFA')).filter(Boolean);
 if(tr.length&&Math.hypot(tr[tr.length-1].x-tr[0].x,tr[tr.length-1].y-tr[0].y)>5)ok++;}
 chk(ok>=4,'Geschütz als Lagerwache rückt vor ('+ok+'/5)');}
// LP hängen an der Mannzahl
{const L=Object.keys(U).filter(t=>U[t].lpm);chk(L.length>100&&L.every(t=>U[t].hp===Math.max(1,Math.round(U[t].tr*U[t].lpm))),'LP = Mann × LP je Mann ('+L.length+' Einheiten)');
 chk(Object.keys(TRX).every(t=>U[t].tr===(HORDE[t]||TRX[t])),'gestärkte Kombis haben mehr Mann');
 chk(Object.keys(HORDE).every(t=>U[t].tr===HORDE[t]&&U[t].tr>=80&&U[t].lpm<1),'Horden: viele schwache Mann');}
// Formationen: fest im Profil, Plätze im Rahmen und ohne Doppelbelegung
{chk(fmOf('oHR')==='wedge'&&fmOf('hLA')==='wedge'&&fmOf('eSW')!=='wedge','schwere Reiterei im Keil, Streitwagen nicht');
 chk(fmOf('hGK')==='square'&&fmOf('hKA')==='square','Karree');
 chk(fmOf('hPL')==='skirm'&&fmOf('bRB')==='skirm','Plänkler');
 chk(fmOf('oSB')==='horde'&&fmOf('bPL')==='horde','Horde');
 chk(fmOf('bSM')==='tight'&&fmOf('hBG')==='line','Schildwall, Linie');
 let bad=0;for(const t in U){const B=U[t];if(B.king||B.cre||B.twr||isSingle(t))continue;for(const n of [1,3,7,10,23,45,100]){const F=formOf(t,n),seen=new Set();for(let i=0;i<n;i++){const [x,y]=fmSlot(F.fm,i,n,F.f,F.rk),k=x.toFixed(2)+','+y.toFixed(2);if(x<0||y<0||x>F.f||y>F.rk||seen.has(k))bad++;seen.add(k)}}}
 chk(bad===0,'Formationsplätze gültig ('+bad+' Fehler)');
 chk(formOf('hGK',38,4).fm==='line','in der Marschkolonne (Furt) keine Sonderform');}
// Befehlsführung: Rollen, Befehlsradius, Speere von vorn
{chk(roleOf({t:'zHB'})==='pike'&&roleOf({t:Object.keys(U).find(t=>U[t].cls==='cav'&&!isRanged(t))})==='cav','Rollen erkannt');
 let tasks=0,self=0,spread=0,n=0;for(let rep=0;rep<6;rep++){click('restart');click('fac','zw');click('autoD');const gen=Object.keys(CHR).find(c=>CHR[c].fac==='zw'&&CHR[c].gen);S.chr.push({id:S.uid++,c:gen,lv:3,q:1});
  for(let i=0;i<4;i++)S.units.push(mk(['zHB','zRA','zDA','zKA'][i],''));S.round=8;click('go','deploy');click('autoP');click('council');click('fight');n++;
  const fr=S.frames.slice(-1)[0];const L=S.frames.flatMap(F=>F.us.filter(o=>o.side===0&&o.tk));tasks+=L.filter(o=>o.tk!=='Eigenständig').length;}
 chk(tasks>0,'General verteilt Aufgaben ('+tasks+')');}
// Strategie des Generals statt Einzelbefehlen
{click('restart');click('fac','zw');click('autoD');const gen=Object.keys(CHR).find(c=>CHR[c].fac==='zw'&&CHR[c].gen);S.chr.push({id:S.uid++,c:gen,lv:3,q:1});
 for(let i=0;i<4;i++)S.units.push(mk(['zHB','zRA','zDA','zKA'][i],''));S.round=8;click('go','deploy');
 let ok=0;for(const k of Object.keys(STRAT)){click('form',k);if(S.form===k)ok++;}chk(ok===Object.keys(STRAT).length,'alle Strategien wählbar ('+ok+')');
 chk(!/data-a="uo"/.test($('acts').innerHTML+$('selinfo').innerHTML),'keine Einzelbefehle mehr');
 click('form','stellung');click('autoP');click('form','stellung');click('council');click('fight');
 const tk=new Set(S.frames.flatMap(F=>F.us.filter(o=>o.side===0).map(o=>o.tk)));chk(tk.has('Hält Stellung')||tk.has('Feuerstellung'),'Feste Stellung: Regimenter halten ('+[...tk].join(',')+')');}
// Munition, Gegenstände aus, Strategie sichtbar
{chk(ammoOf('zRA')===28&&ammoOf(Object.keys(U).find(t=>U[t].cls==='siege'&&U[t].line))===18,'Munition je Gattung');
 newRun();setFac('zw');S.map=mkMap(MAPS.findIndex(m=>m.n==='Steppe'));const K=S.units.find(isK);const a=mk('zRA','');a.ord='auto';place([K,a],0,S.map);const EK=S.ai[0].king;const e=mk(Object.keys(U).find(t=>U[t].fac==='or'&&U[t].tier===1&&U[t].cls==='foot'&&!isRanged(t)&&!U[t].cre&&!U[t].king),'');place([EK,e],1,S.map);
 let am=[28];for(let k=0;k<20&&Math.min(...am)>=28;k++){place([K,a],0,S.map);place([EK,e],1,S.map);const r=simulate([K,a],[EK,e],false,null,null,{map:S.map,w:'klar'});am=r.frames.map(F=>F.us.find(o=>o.t==='zRA')).filter(Boolean).map(o=>o.am);}
 chk(am[0]===28&&Math.min(...am)<28&&Math.min(...am)>=0,'Munition wird verbraucht ('+am[0]+'→'+Math.min(...am)+')');
 click('restart');click('fac','zw');click('autoD');click('go','deploy');click('autoP');click('council');click('fight');chk(Array.isArray(S.bf)&&/Strategie|Ohne General/.test($('bs0').innerHTML),'Strategie in der Seitenleiste');}
// eigene Regimenter überlappen kaum
{let deep=0,ticks=0;const orig=separate;separate=function(us){orig(us);const a=us.filter(o=>o.hp>0&&!U[o.t].king);for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++){const p=a[i],q=a[j];if(p.side!==q.side||dist(p,q)>p.r+q.r)continue;if(sat(p,q).gap<-2)deep++;}ticks++;};
 for(let i=0;i<6;i++){click('restart');click('fac',FK[i%5]);click('autoD');for(let k=0;k<5;k++)S.units.push(mk(Object.keys(U).filter(t=>U[t].fac===S.fac&&U[t].tier===1&&!U[t].cre&&!U[t].king)[k%3],''));S.round=6;click('go','deploy');click('autoP');click('council');click('fight');}
 separate=orig;chk(deep/ticks<0.15,'tiefe Überlappungen je Tick: '+(deep/ticks).toFixed(2));}

// Alchemie: Rezepte, Talismane, Charaktere, Kampf
{const all=alcAll(),rec=Object.keys(ALC);
 chk(rec.length>=40&&rec.length<=90&&rec.every(k=>essKey(k)===k),'Rezepte: '+rec.length);
 chk(all.every(k=>{const R=alcResult(k);return R&&(R.type==='u'?U[R.t]:R.type==='ch'?CHR[R.c]:RELI[R.r]&&RS[R.r])}),'jede Mischung hat ein Ergebnis ('+all.length+')');
 chk(rec.filter(k=>ALC[k].it).every(k=>Object.keys(ALC[k].it.tr||{}).length<=1),'Gegenstände: höchstens eine Fähigkeit');
 {const k=Object.keys(ALC).find(k=>k.length===2&&k[0]!==k[1]);chk(JSON.stringify(alcResult(k[1]+k[0]))===JSON.stringify(alcResult(k)),'Reihenfolge egal');}
 chk(Object.keys(ALC).every(k=>[...k].filter(e=>!'fibrd'.includes(e)).length<=1),'höchstens ein seltener Stein je Rezept');
 chk(!['ff','ii','bb','rr','dd'].every(k=>ALC[k]&&ALC[k].u)&&!['ll','zz','yy'].every(k=>ALC[k]&&ALC[k].ch),'kein Muster (gleiche Steine ≠ immer Wesen)');
 {const k=alcAll().find(k=>k.length===3&&!ALC[k]),e=sumStones(k);chk(JSON.stringify(RS['tl'+k])===JSON.stringify(e)&&Object.keys(e).length>0,'Talisman addiert die Stein-Boni '+k+' '+JSON.stringify(e));}
 {const kc=Object.keys(ALC).find(k=>ALC[k].ch);click('restart');click('fac','ba');click('autoD');const c0=S.chr.length;S.stash=[...kc].map(e=>({type:'st',k:e.toUpperCase(),q:1}));S.alc=[];S.stash.forEach((_,i)=>click('alcPick',''+i));click('alcCombine');
 chk(S.chr.length===c0+1&&S.chr[S.chr.length-1].c===ALC[kc].ch,kc+' = Charakter '+S.msg);}
 const a1=mk('zHB','');a1.rel='al'+Object.keys(ALC).find(k=>ALC[k].it&&ALC[k].it.tr&&ALC[k].it.tr.chain);a1.relq=3;a1.pos={x:50,y:120};const o=bu(a1,0,null);chk(o.B&&o.B.chain&&!U.zHB.chain,'Gegenstand gibt Fähigkeit nur dem Regiment');
 let ok=0,err='';for(let r=0;r<10;r++){try{const its=Object.keys(RELI).filter(k=>RELI[k].alc);const A=['zHB','hAK','oHA','bAX','eMY'].map((t,i)=>{const x=mk(t,'');x.rel=its[(r*37+i*91)%its.length];x.relq=3;x.pos={x:20+i*20,y:120};return x}),Bv=['zHB','hAK','oHA','bAX','eMY'].map((t,i)=>{const x=mk(t,'');x.rel=its[(r*53+i*17)%its.length];x.relq=3;x.pos={x:20+i*20,y:120};return x});const z=simulate(A,Bv,true,null,null,{map:mkMap(r%3),w:'klar'});if(z&&z.out)ok++}catch(e){err=e.message}}
 chk(ok===10,'Schlachten mit Alchemie-Gegenständen laufen ('+ok+'/10) '+err);
 {const MS=['holy','storm','revive','plague','soul','crush','drain','rewind','bloodP'],ks=MS.map(m=>Object.keys(ALC).find(k=>ALC[k].it&&ALC[k].it.tr&&ALC[k].it.tr[m]));
  chk(ks.every(k=>k&&[...k].some(e=>!'fibrd'.includes(e))),'Meisterstücke nur mit seltenem Stein: '+ks.join(' '));
  let n=0,e2='',kinds=new Set();for(let rep=0;rep<4&&!(kinds.has('soul')||kinds.has('revive')||kinds.has('rewind'));rep++)for(const k of ks){try{const A=['zHB','hAK','oHA','bAX','eMY'].map((t,i)=>{const x=mk(t,'');x.ch={id:900+i,c:'bRK',lv:1,eq:{a:{r:'al'+k,q:3}}};x.pos={x:20+i*20,y:120};return x}),Bv=['zHB','hAK','oHA','bAX','eMY'].map((t,i)=>{const x=mk(t,'');x.pos={x:20+i*20,y:120};return x});const z=simulate(A,Bv,false,null,null,{map:mkMap(1),w:'klar'});if(z&&z.out)n++;(z.frames||[]).forEach(f=>(f.ev||[]).forEach(e=>kinds.add(e.k)))}catch(x){e2=x.message}}
  chk(n>=9&&n%9===0,'Schlachten mit allen Meisterstücken ('+n+') '+e2);
  chk(kinds.has('soul')||kinds.has('revive')||kinds.has('rewind'),'Meisterstücke wirken sichtbar: '+[...kinds].filter(k=>['soul','revive','rewind'].includes(k)).join(','));}
}
// Draft: Gegner-Einschätzung nach dem ersten Pack, Lesezeichen
{click('restart');click('fac','zw');let g=0;while(S.picks>0&&S.dr.p<1&&g++<40)click('boost','0');
 const h=foesHTML();chk(/Könnte bauen/.test(h)&&!/undefined|NaN/.test(h),'Einschätzung der Gegner nach Pack 1');
 S.marks=['zHB'];const mn=markNeeds();chk(mn.length===1&&typeof mn[0].miss==='object','Lesezeichen: fehlende Steine '+JSON.stringify(mn[0].miss));
 render();chk(/zHB|Hellebard/.test($('marks').innerHTML)||$('marks').innerHTML.length>0,'Lesezeichen im Draft angezeigt');}
// Reiter Ausrüsten: antippen anlegen, ablegen
{click('restart');click('fac','he');click('autoD');S.step='build';S.btab='gear';const r=Object.keys(RELI).find(k=>RELI[k].alc&&k.startsWith('al')&&SLU.includes(slotOf(k)));S.stash.push({type:'rel',r,q:2});render();
 chk(/Ausrüsten/.test($('offP').innerHTML)&&/data-gt="stash"/.test($('offP').innerHTML),'Ausrüsten-Reiter zeigt Träger und Lager');
 const u=S.units.find(u=>!isK(u)),i=S.stash.length-1;click('fitem',''+i);click('gOn','u'+u.uid+':'+slotOf(r));chk(eqOf(u)[slotOf(r)]&&eqOf(u)[slotOf(r)].r===r&&!S.stash.some(s=>s.type==='rel'&&s.r===r),'Gegenstand angelegt');
 click('gOff','u'+u.uid+':'+slotOf(r));chk(!eqOf(u)[slotOf(r)]&&S.stash.some(s=>s.type==='rel'&&s.r===r),'Gegenstand abgelegt');}
// Seitliche Aufstellung: gleiches Gelände, Zonen links/rechts
{const m={...mkMap(3),v:4,mods:[]};chk(isLat(m)&&!isLat({...m,v:3}),'Kartenbit seitlich');
 const Rd=baked(m),Rf=withFrame(m,()=>baked(m));let ok=0,n=0;for(let i=0;i<400;i++){const x=1+Math.random()*118,y=1+Math.random()*148,[a,b]=toFrame(x,y);n++;if(Rd.ter[Math.floor(y)*120+Math.floor(x)]===Rf.ter[Math.floor(b)*150+Math.floor(a)])ok++}
 chk(ok>=n*0.97&&GW===120&&GH===150,'Gelände im gedrehten Rahmen gleich ('+ok+'/'+n+'), Maße zurückgesetzt');
 const A=['zHB','hAK','oHA'].map(t=>mk(t,'')),B=['zHB','hAK','oHA'].map(t=>mk(t,''));place(A,0,m);place(B,1,m);
 chk(A.every(u=>u.pos.y>81&&u.pos.x<=150)&&B.every(u=>u.pos.y<39),'Aufstellen im Rahmen: eigene Zone unten');
 const z=simulate(A,B,false,null,null,{map:m,w:'klar'}),f0=z.frames[0].us.filter(u=>!U[u.t].king),ax=s=>f0.filter(u=>u.side===s).reduce((a,u)=>a+u.x,0)/f0.filter(u=>u.side===s).length;
 chk(z.out&&ax(0)<45&&ax(1)>75&&GW===120,'Schlacht seitlich: eigene links ('+ax(0).toFixed(0)+'), Gegner rechts ('+ax(1).toFixed(0)+')');
 const fa=z.frames[0].us.find(u=>u.side===0&&!U[u.t].king).fa;chk(Math.abs(Math.cos(fa))>0.7&&Math.cos(fa)>0,'Blickrichtung nach rechts ('+fa.toFixed(2)+')');
 click('restart');click('fac','or');click('autoD');S.map.v=4;S.units.forEach(u=>u.pos=null);place(S.units.filter(isK),0,S.map);click('go','deploy');click('autoP');click('fight');chk(S.phase==='battle'&&S.frames.length>5&&GW===120,'Feldzug-Schlacht seitlich läuft');}
// Türme bei normalen und seitlichen Karten (seitlich: im gedrehten Rahmen)
let bad=0;for(let i=0;i<30;i++){click('restart');click('fac','zw');for(const lat of [0,4]){S.map.v=(S.map.v&3)|lat;S.col={t:6,a:9};syncPieces(true);
const ok1=withFrame(S.map,()=>S.pieces.filter(p=>p.k==='twr').every(p=>p.y>=ZY));const tw=S.pieces.find(p=>p.k==='twr');movePiece(tw,20,10);const ok2=withFrame(S.map,()=>tw.y>=ZY);if(!ok1||!ok2)bad++;}}
chk(bad===0,'Türme auf beiden Kartenarten '+bad);
