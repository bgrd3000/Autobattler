// Geteilt (Fehlerrunde 10.12.): t_boni lief 9–14 min – Gelände und Karten in t_boni4.js, Taktik bis Befehle in t_boni2.js, Alchemie bis Aufstellung in t_boni3.js
const click=(a,v)=>CLICK({target:{closest:()=>({dataset:{a,v}})}});
const chk=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok',m)};
click('restart');click('fac','zw');click('autoD');
// Sammelboni sind entfernt: keine Stufen, Türme, Augen, Söldner, Bestechung
chk(typeof bonus==='undefined'&&typeof SETS==='undefined'&&typeof syncPieces==='undefined'&&!U.TWR,'Sammelboni, Feldstücke und Wachturm entfernt');
S.col={s:9,t:9,a:9,e:9,k:9};click('go','deploy');click('autoP');
{const m=mySide();chk(m.us.length===fielded().length&&!m.merc&&!m.bribe&&!m.eyes&&Object.keys(m.b).join()==='kHp','Seite: nur aufgestellte Regimenter, Bonus nur fürs Lager');
}
click('fight');chk(S.res&&S.res.out,'Schlacht endet: '+S.res.out);
chk(!/Sammelbon|Silberschatz|Wachturm|Elementarbund/.test($('rules').innerHTML),'Regeln ohne Sammelboni');
// Alchemie: Element-Steine allein ergeben nichts mehr (Schmiede, 1.12.); Wesen seit 12.12. als Bannstein der Magie, für alle Völker gleich
{const kU=Object.keys(WESENREZ).find(k=>k.length>=2),stOf=(k,q)=>[...k].map(e=>({type:'st',k:e.toUpperCase(),q:q||1}));
for (const F of ['zw','he','or','ba','de']) {
  click('restart');click('fac',F);click('autoD');
  const n0=S.units.length;S.stash=stOf(kU);S.alc=[];S.stash.forEach((_,i)=>click('alcPick',''+i));click('alcCombine');
  chk(S.units.length===n0&&S.stash.length===kU.length&&/Werkstoff/.test(S.msg),F+': Element-Steine allein ergeben nichts');
  /* Wesen seit 12.12. aus dem Reiter Magie: Arkan + Steine des Rezepts → Bannstein (18-magie.js) */S.stash=[{type:'st',k:'a',q:5},...stOf(kU,5)];S.mg=[];click('mgModus','r');S.stash.forEach((_,i)=>click('mgPick',''+i));click('mgGo');
  {const R=S.stash.length===1&&S.stash[0].type==='rel'&&RELI[S.stash[0].r];chk(S.units.length===n0&&R&&R.mag&&R.mag.t===wesenVon(kU),F+': Bannstein ruft das Wesen ('+kU+')');}
  S.stash=[{type:'st',k:'k',q:2},{type:'st',k:'F',q:1},{type:'st',k:'I',q:1}];S.alc=[];S.stash.forEach((_,i)=>click('alcPick',''+i));click('alcCombine');
  const it=S.stash.find(st=>st.type==='rel');chk(it&&/^fx/.test(it.r),F+': geschmiedet '+(it&&RELI[it.r].n));
  const u=S.units.find(x=>!isK(x));S.selS=[S.stash.indexOf(it)];S.selU=[u.uid];click('equipA');chk(eqOf(u).w&&eqOf(u).w.r===it.r,'Waffe angelegt');
  S.btab='ench';render();chk(!/undefined|NaN/.test($('offP').innerHTML),F+': Reiter Alchemie ohne Fehler');
  S.btab='magie';render();chk(/<h3>Magie<\/h3>/.test($('offP').innerHTML)&&!/undefined|NaN|konnte nicht gezeigt/.test($('offP').innerHTML),F+': Reiter Magie ohne Fehler');S.btab='ench';
  click('go','deploy');click('autoP');click('fight');chk(S.res&&S.res.out,F+': Schlacht mit Alchemie läuft');
}}
for (const F of ['ba','de']){click('restart');click('fac',F);click('autoD');S.stash.push({type:'st',k:'D',q:1});S.btab='ench';render();chk(!/undefined|NaN/.test($('offP').innerHTML)&&$('offP').innerHTML.length>200&&$('btabs').innerHTML.includes('Alchemie'),F+': Reiter '+$('btabs').innerHTML);}

// Furten: am Rand mitteltief, breite Regimenter kommen durch
{const R=bakeBase(0);let w=0;for(let x=0;x<GW;x++){let ok=true;for(let y=0;y<GH;y++){const d=R.dep[y*GW+x];if(d>0.6){ok=false;break;}}if(ok)w++;}
chk(w>=20,'Furt-Spalten für schweres Fußvolk passierbar: '+w);}
// Schlacht-Seitenleisten: Stärke, Moral, Zustand
{let bad=0,acs=new Set(),rows=0,mann=0,mor=0;
 /* bis zu drei Schlachten: in einer einzelnen kommen selten zu wenige Zustände vor (Zufall) */
 for(let tr=0;tr<3&&!(acs.size>=3&&acs.has('w'));tr++){click('restart');click('fac','zw');click('autoD');click('go','deploy');click('autoP');click('council');click('fight');
 for(let i=0;i<S.frames.length;i+=3){S.fi=i;S.selB=S.frames[i].us[0]&&S.frames[i].us[0].id;bsPanels();const h=$('bs0').innerHTML+$('bs1').innerHTML;if(/undefined|NaN/.test(h))bad++;if(/Mann/.test(h))mann++;if(/Moral/.test($('bs0').innerHTML))mor++;rows=Math.max(rows,(h.match(/class="bsr/g)||[]).length);S.frames[i].us.forEach(o=>acs.add(o.ac));}}
 chk(!bad,'Seitenleisten ohne undefined/NaN');
 chk(rows>=2&&mann>0&&mor>0,'Seitenleisten zeigen Regimenter, Mann, Moral ('+rows+' Zeilen)');
 chk(acs.size>=3&&acs.has('w'),'Zustände erkannt: '+[...acs].join(''));}
// Paket 1: Feldlimit, unbegrenzte Armee, Karten, Pool
chk(capN(1)===12&&capN(4)===12&&capN(12)===12,'Feldlimit fest 12');
chk(BMAX===Infinity,'Armee unbegrenzt');
{ABS=false;const d=abilH(U[Object.keys(U).find(t=>U[t].rng&&U[t].volley)]);ABS=true;const k=abilH(U[Object.keys(U).find(t=>U[t].rng&&U[t].volley)]);ABS=false;
 chk(/<b>Fernkampf<\/b> – /.test(d)&&/<b>Salve<\/b>/.test(k)&&!/ – /.test(k),'Fähigkeiten fett, Detail mit Erklärung, Kurz ohne');}
{click('restart');click('fac','he');click('autoD');for(let i=0;i<cap()+2;i++)S.units.push(mk(Object.keys(U).find(t=>U[t].fac==='he'&&U[t].tier===1&&!U[t].cre&&!U[t].king),''));click('go','deploy');click('autoP');
 const h=fieldBar();chk(onboard().length===cap()&&/Reserve/.test(h)&&/Auf dem Feld/.test(h)&&(h.match(/data-drag="/g)||[]).length===S.units.filter(u=>!isK(u)).length,'Pool: Reserve + Feld, alle ziehbar');}
chk(rFall(5,30)>rFall(29,30)&&Math.abs(rFall(30,30)-RBASE*RFMIN)<1e-9,'Fernkampf-Abfall mit Entfernung');
// Paket 2: Plaketten je Volk, eigenes Lager
{const hs=Object.keys(FAC).map(f=>tokSVG(Object.keys(U).find(t=>U[t].fac===f&&!U[t].cre&&!U[t].king),0,1,''));
 chk(new Set(hs.map(h=>(h.match(/<path d="([^"]{0,40})/)||[])[1])).size===FK.length,FK.length+' verschiedene Plaketten-Formen');
 S.fac='zw';S.opp={fac:'he',col:{}};chk(tokSVG('KNG',0,1,'').includes('camp-zw')&&tokSVG('KNG',1,1,'').includes('camp-he'),'Lager je Volk (eigenes und gegnerisches)');
 chk(Object.keys(U).every(t=>!!baseOf(t)),'jede Einheit hat ein Symbol');
}
