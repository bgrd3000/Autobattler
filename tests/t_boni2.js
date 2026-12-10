// Teil 2 von t_boni.js (Fehlerrunde 10.12.): Taktik, Draft-Regeln, Formationen, Befehle, Strategie
const click=(a,v)=>CLICK({target:{closest:()=>({dataset:{a,v}})}});
const chk=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok',m)};
click('restart');click('fac','zw');click('autoD');
// Taktik: beschossene Leibwache bleibt nicht stehen
// 12 Schlachten auf der nicht gedrehten Karte (seitliche Aufstellung bewegt sich quer – die Prüfung misst y); mit
// 6 Schlachten und gemischter Ausrichtung hing das Ergebnis an der Zufallsfolge (6.12.: 3/6 nach der Zusammenführung)
{let moved=0,n=0;for(let rep=0;rep<12;rep++){newRun();setFac('zw');S.map=mkMap(2);S.map.v&=~4;
 const sh=['zKA','zKA','zRA'].map(t=>mk(t,''));sh.forEach(u=>u.ord='halt');const K=S.units.find(isK);place([K,...sh],0,S.map);
 const g=mk(Object.keys(U).find(t=>U[t].fac==='or'&&U[t].tier===1&&!isRanged(t)&&!U[t].cre&&!U[t].king&&U[t].cls!=='cav'),''),a=mk(Object.keys(U).find(t=>U[t].fac==='or'&&isRanged(t)&&U[t].tier===1),'');g.ord='guard';a.ord='auto';
 const EK=S.ai[0].king;place([EK,g,a],1,S.map);const y0=g.pos.y;
 const r=simulate([K,...sh],[EK,g,a],false,null,null,{map:S.map,w:'klar'});n++;
 const ys=r.frames.map(f=>f.us.find(o=>o.side===1&&o.t===g.t)).filter(Boolean).map(o=>o.y);if(ys.length&&Math.max(...ys)>y0+15)moved++;}
 chk(moved>=8,'beschossene Leibwache rückt vor ('+moved+'/'+n+')');}
// kein Gold, keine Rekruten, kein Kriegsrat
{click('restart');click('fac','zw');click('autoD');
 const tx=()=>['stats','offP','opts','resP'].map(i=>$(i).innerHTML||'').join(' ');render();
 chk(!/\d+ Gold|Rekruten|Kriegsrat/.test(tx()),'keine Gold-, Rekruten- oder Kriegsratanzeige');
 const gen=Object.keys(CHR).find(c=>CHR[c].fac==='zw'&&CHR[c].gen);S.stash.push(...CHR[gen].need.map(k=>({type:'st',k,q:1})));recruit(gen+'|auto');
 chk(allCh().some(ch=>ch.c===gen),'General nur aus Rohstoffen angeworben');}
// Dunkelelfen: Beschwörungen nur im eigenen Reiter; Reiter-Zähler
{click('restart');click('fac','de');click('autoD');const ek=Object.keys(RES).find(k=>RES[k].el);S.stash.push({type:'st',k:ek,q:1},{type:'st',k:ek,q:1},{type:'st',k:ek,q:1},{type:'st',k:'t',q:1},{type:'st',k:'t',q:1});S.step='build';S.btab='units';render();
 chk(!/Beschwören:/.test($('opts').innerHTML),'Wesen nicht im Reiter Truppen');
 S.btab='ench';render();chk(/alcPick/.test($('offP').innerHTML)&&/class="tbn"/.test($('btabs').innerHTML),'Element-Steine im Reiter Alchemie, Zähler sichtbar');}
// Routenwahl untereinander mit Geländeangabe
{click('restart');click('fac','zw');click('autoD');click('go','deploy');click('autoP');click('council');click('fight');S.phase='route';S.ropts=[0,6,7];render();chk((routeModal().match(/class="sv"/g)||[]).length===3,'Kartenwahl-Fenster: drei Schlachtfelder mit Geländeangabe');S.phase='build';}
// Schützen als Lagerwache rücken bis in Schussweite vor
/* gemessen rund 9 von 10 (52–55 von 60, vor und nach den neuen Völkern); 4 von 5 schlug darum gelegentlich fehl */
{let ok=0;for(let rep=0;rep<20;rep++){newRun();setFac('zw');S.map=mkMap(2);const me=['zHB','zHB'].filter(t=>U[t]).map(t=>mk(t,''));const K=S.units.find(isK);me.forEach(u=>u.ord='halt');place([K,...me],0,S.map);
 const c=mk('zKA',''),g=mk(Object.keys(U).find(t=>U[t].fac==='he'&&U[t].tier===1&&!isRanged(t)&&!U[t].cre&&!U[t].king),'');c.ord='guard';g.ord='auto';const EK=S.ai[0].king;place([EK,c,g],1,S.map);
 const r=simulate([K,...me],[EK,c,g],false,null,null,{map:S.map,w:'klar'});const tr=r.frames.map(F=>F.us.find(o=>o.side===1&&o.t==='zKA')).filter(Boolean);
 if(tr.length&&Math.hypot(tr[tr.length-1].x-tr[0].x,tr[tr.length-1].y-tr[0].y)>5)ok++;}
 chk(ok>=14,'Geschütz als Lagerwache rückt vor ('+ok+'/20)');}
// LP hängen an der Mannzahl
{const L=Object.keys(U).filter(t=>U[t].lpm);chk(L.length>100&&L.every(t=>U[t].hp===Math.max(1,Math.round(U[t].tr*U[t].lpm))),'LP = Mann × LP je Mann ('+L.length+' Einheiten)');
 chk(Object.keys(HORDE).every(t=>U[t].tr===HORDE[t]&&U[t].tr>=80&&U[t].lpm<1),'Horden: viele schwache Mann');}
// Formationen: fest im Profil, Plätze im Rahmen und ohne Doppelbelegung
{chk(fmOf('oHR')==='wedge'&&fmOf('hLA')==='wedge'&&fmOf('bBE')!=='wedge','schwere Reiterei im Keil, Bärenreiter nicht');
 chk(fmOf('hGK')==='square'&&fmOf('hKA')==='square','Karree');
 chk(fmOf('ePE')==='skirm','Plänkler');
 chk(Object.keys(U).filter(t=>ROLE[t]==='leicht'&&!U[t].king&&!isSingle(t)).every(t=>fmOf(t)==='horde'),'leichte Reiterei bewegt sich wie eine Horde');
 chk(fmOf('rMR')==='horde','Horde');
 chk(fmOf('bKH')==='tight'&&fmOf('hAK')==='line','Schildwall, Linie');
 let bad=0;for(const t in U){const B=U[t];if(B.king||B.cre||isSingle(t))continue;for(const n of [1,3,7,10,23,45,100]){const F=formOf(t,n),seen=new Set();for(let i=0;i<n;i++){const [x,y]=fmSlot(F.fm,i,n,F.f,F.rk),k=x.toFixed(2)+','+y.toFixed(2);if(x<0||y<0||x>F.f||y>F.rk||seen.has(k))bad++;seen.add(k)}}}
 chk(bad===0,'Formationsplätze gültig ('+bad+' Fehler)');
 chk(formOf('hGK',38,4).fm==='line','in der Marschkolonne (Furt) keine Sonderform');}
// Befehlsführung: Rollen, Befehlsradius, Speere von vorn
{chk(roleOf({t:'zHB'})==='pike'&&roleOf({t:Object.keys(U).find(t=>U[t].cls==='cav'&&!isRanged(t))})==='cav','Rollen erkannt');
 let tasks=0,self=0,spread=0,n=0;for(let rep=0;rep<6;rep++){click('restart');click('fac','zw');click('autoD');const gen=Object.keys(CHR).find(c=>CHR[c].fac==='zw'&&CHR[c].gen);S.chr.push({id:S.uid++,c:gen,lv:3,q:1});
  for(let i=0;i<4;i++)S.units.push(mk(['zHB','zRA','zTK','zKA'][i],''));S.round=8;click('go','deploy');click('autoP');click('council');click('fight');n++;
  const fr=S.frames.slice(-1)[0];const L=S.frames.flatMap(F=>F.us.filter(o=>o.side===0&&o.tk));tasks+=L.filter(o=>o.tk!=='Eigenständig').length;}
 chk(tasks>0,'General verteilt Aufgaben ('+tasks+')');}
// Strategie des Generals statt Einzelbefehlen
{click('restart');click('fac','zw');click('autoD');const gen=Object.keys(CHR).find(c=>CHR[c].fac==='zw'&&CHR[c].gen);S.chr.push({id:S.uid++,c:gen,lv:3,q:1});
 for(let i=0;i<4;i++)S.units.push(mk(['zHB','zRA','zTK','zKA'][i],''));S.round=8;click('go','deploy');
 /* Strategien des eigenen Volkes: die allgemeinen und die eigene Volksstrategie (22-strat-volk.js) */const SK=()=>Object.keys(STRAT).filter(k=>!STRAT[k].fac||STRAT[k].fac===S.fac);let ok=0,fit=0;for(const k of SK()){const f=stratFit(k,onboard()).ok;fit+=f;click('form',k);if(S.form===k)ok++;}const fz=Object.keys(STRAT).find(k=>STRAT[k].fac&&STRAT[k].fac!==S.fac);click('form',fz);chk(ok===SK().length&&fit>=1&&fit<ok&&S.form!==fz,'Strategien: mit General alle des eigenen Volkes wählbar ('+ok+'), auch die '+(ok-fit)+' weniger passenden; fremde Volksstrategie nicht');
 {const pos=()=>JSON.stringify(S.units.map(u=>u.pos));click('autoP');const p0=pos();let same=1;for(const k of Object.keys(STRAT)){click('form',k);if(pos()!==p0)same=0;}chk(same,'Strategie wählen stellt die Regimenter nicht um (Florens, 4.12.)');
  const h=stratModal(),nb=(h.match(/class="sbild"/g)||[]).length;chk(nb===SK().length&&Object.keys(STRAT).every(k=>SBILD[k]),'jede Strategie hat ein Schaubild ('+nb+')');}
 {const N=Object.keys(STRAT).filter(k=>!STRAT[k].fac||STRAT[k].fac===S.fac).length,h=stratModal();chk((h.match(/class="scard[ "]/g)||[]).length===N&&!/disabled/.test(h),'Strategie-Fenster: keine Karte gesperrt');}
 chk(!/data-a="uo"/.test($('acts').innerHTML+$('selinfo').innerHTML),'keine Einzelbefehle mehr');
 click('form','stellung');click('autoP');click('form','stellung');click('council');click('fight');
 const tk=new Set(S.frames.flatMap(F=>F.us.filter(o=>o.side===0).map(o=>o.tk)));chk(tk.has('Hält Stellung')||tk.has('Feuerstellung'),'Feste Stellung: Regimenter halten ('+[...tk].join(',')+')');}
// Munition, Gegenstände aus, Strategie sichtbar
{chk(ammoOf('zRA')===28&&ammoOf(Object.keys(U).find(t=>U[t].cls==='siege'&&U[t].line))===18,'Munition je Gattung');
 newRun();setFac('zw');S.map=mkMap(MAPS.findIndex(m=>m.n==='Die Grasweite von Ostrel'));const K=S.units.find(isK);const a=mk('zRA','');a.ord='auto';place([K,a],0,S.map);const EK=S.ai[0].king;const e=mk(Object.keys(U).find(t=>U[t].fac==='or'&&U[t].tier===1&&['foot','heavy'].includes(U[t].cls)&&!isRanged(t)&&!U[t].cre&&!U[t].king),'');place([EK,e],1,S.map);
 let am=[28];for(let k=0;k<20&&Math.min(...am)>=28;k++){place([K,a],0,S.map);place([EK,e],1,S.map);const r=simulate([K,a],[EK,e],false,null,null,{map:S.map,w:'klar'});am=r.frames.map(F=>F.us.find(o=>o.t==='zRA')).filter(Boolean).map(o=>o.am);}
 chk(am[0]===28&&Math.min(...am)<28&&Math.min(...am)>=0,'Munition wird verbraucht ('+am[0]+'→'+Math.min(...am)+')');
 click('restart');click('fac','zw');click('autoD');click('go','deploy');click('autoP');click('council');click('fight');chk(Array.isArray(S.bf)&&/Strategie|Ohne General/.test($('bs0').innerHTML),'Strategie in der Seitenleiste');}
// eigene Regimenter überlappen kaum
{let deep=0,ticks=0;const orig=separate;separate=function(us){orig(us);const a=us.filter(o=>o.hp>0&&!U[o.t].king);for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++){const p=a[i],q=a[j];if(p.side!==q.side||dist(p,q)>p.r+q.r)continue;if(sat(p,q).gap<-2)deep++;}ticks++;};
 for(let i=0;i<6;i++){click('restart');click('fac',FK[i%5]);click('autoD');for(let k=0;k<5;k++)S.units.push(mk(Object.keys(U).filter(t=>U[t].fac===S.fac&&U[t].tier===1&&!U[t].cre&&!U[t].king)[k%3],''));S.round=6;click('go','deploy');click('autoP');click('council');click('fight');}
 separate=orig;chk(deep/ticks<0.15,'tiefe Überlappungen je Tick: '+(deep/ticks).toFixed(2));}

