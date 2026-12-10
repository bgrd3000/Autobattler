// Teil 3 von t_boni.js (Fehlerrunde 10.12.): Alchemie, Draft, Ausrüsten, seitliche Aufstellung
const click=(a,v)=>CLICK({target:{closest:()=>({dataset:{a,v}})}});
const chk=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok',m)};
click('restart');click('fac','zw');click('autoD');
// Alchemie: Rezepte, Talismane, Charaktere, Kampf
{const all=alcAll(),rec=Object.keys(ALC);
 chk(rec.length>=100&&rec.length<=130&&rec.every(k=>essKey(k)===k),'Rezepte: '+rec.length);
 chk(all.every(k=>{const R=alcResult(k);return R&&(R.type==='u'?U[R.t]:R.type==='ch'?CHR[R.c]:RELI[R.r]&&RS[R.r])}),'jede Mischung hat ein Ergebnis ('+all.length+')');
 chk(rec.filter(k=>ALC[k].it).every(k=>Object.keys(ALC[k].it.tr||{}).length<=1),'Gegenstände: höchstens eine Fähigkeit');
 {const k=Object.keys(ALC).find(k=>k.length===2&&k[0]!==k[1]);chk(JSON.stringify(alcResult(k[1]+k[0]))===JSON.stringify(alcResult(k)),'Reihenfolge egal');}
 chk(Object.keys(ALC).every(k=>[...k].filter(e=>!'fibrd'.includes(e)).length<=1),'höchstens ein seltener Stein je Rezept');
 chk(!['ff','ii','bb','rr','dd'].every(k=>ALC[k]&&ALC[k].u)&&!['ll','zz','yy'].every(k=>ALC[k]&&ALC[k].ch),'kein Muster (gleiche Steine ≠ immer Wesen)');
 {const kc=Object.keys(ALC).find(k=>ALC[k].ch&&k.length>=2);click('restart');click('fac','ba');click('autoD');const c0=S.chr.length;const r0=Math.random;Math.random=()=>0;S.stash=[{type:'st',k:'a',q:5},...[...kc].map(e=>({type:'st',k:e.toUpperCase(),q:5}))];S.alc=[];S.stash.forEach((_,i)=>click('alcPick',''+i));click('alcCombine');Math.random=r0;
 /* seit 9.12. (schmiede-rezepte): Charaktere entstehen nicht mehr in der Schmiede */chk(S.chr.length===c0,kc+': kein Charakter aus der Schmiede');}
 const a1=mk('zHB','');a1.rel='al'+Object.keys(ALC).find(k=>ALC[k].it&&ALC[k].it.tr&&ALC[k].it.tr.chain);a1.relq=3;a1.pos={x:50,y:120};const o=bu(a1,0,null);chk(o.B&&o.B.chain&&!U.zHB.chain,'Gegenstand gibt Fähigkeit nur dem Regiment');
 let ok=0,err='';for(let r=0;r<10;r++){try{const its=Object.keys(RELI).filter(k=>RELI[k].alc);const A=['zHB','hAK','oBG','bAX','eMY'].map((t,i)=>{const x=mk(t,'');x.rel=its[(r*37+i*91)%its.length];x.relq=3;x.pos={x:20+i*20,y:120};return x}),Bv=['zHB','hAK','oBG','bAX','eMY'].map((t,i)=>{const x=mk(t,'');x.rel=its[(r*53+i*17)%its.length];x.relq=3;x.pos={x:20+i*20,y:120};return x});const z=simulate(A,Bv,true,null,null,{map:mkMap(r%3),w:'klar'});if(z&&z.out)ok++}catch(e){err=e.message}}
 chk(ok===10,'Schlachten mit Alchemie-Gegenständen laufen ('+ok+'/10) '+err);
 {const MS=['holy','storm','revive','plague','soul','crush','drain','rewind','bloodP'],ks=MS.map(m=>Object.keys(ALC).find(k=>ALC[k].it&&ALC[k].it.tr&&ALC[k].it.tr[m]));
  chk(ks.every(k=>k&&[...k].some(e=>!'fibrd'.includes(e))),'Meisterstücke nur mit seltenem Stein: '+ks.join(' '));
  let n=0,e2='',kinds=new Set();for(let rep=0;rep<4&&!(kinds.has('soul')||kinds.has('revive')||kinds.has('rewind'));rep++)for(const k of ks){try{const A=['zHB','hAK','oBG','bAX','eMY'].map((t,i)=>{const x=mk(t,'');x.ch={id:900+i,c:'bRK',lv:1,eq:{a:{r:'al'+k,q:3}}};x.pos={x:20+i*20,y:120};return x}),Bv=['zHB','hAK','oBG','bAX','eMY'].map((t,i)=>{const x=mk(t,'');x.pos={x:20+i*20,y:120};return x});const z=simulate(A,Bv,false,null,null,{map:mkMap(1),w:'klar'});if(z&&z.out)n++;(z.frames||[]).forEach(f=>(f.ev||[]).forEach(e=>kinds.add(e.k)))}catch(x){e2=x.message}}
  chk(n>=9&&n%9===0,'Schlachten mit allen Meisterstücken ('+n+') '+e2);
  chk(kinds.has('soul')||kinds.has('revive')||kinds.has('rewind'),'Meisterstücke wirken sichtbar: '+[...kinds].filter(k=>['soul','revive','rewind'].includes(k)).join(','));}
}
// Draft: Gegner-Einschätzung nach dem ersten Pack, Lesezeichen
{click('restart');click('fac','zw');let g=0;while(S.picks>0&&S.dr.p<1&&g++<40)click('boost','0');
 const h=foesHTML();chk(/Könnte bauen/.test(h)&&!/undefined|NaN/.test(h),'Einschätzung der Gegner nach Pack 1');
 S.marks=['zTK'];const mn=markNeeds();chk(mn.length===1&&typeof mn[0].miss==='object','Lesezeichen: fehlende Steine '+JSON.stringify(mn[0].miss));
 render();chk(/zTK|Steinkrieg/.test($('marks').innerHTML)||$('marks').innerHTML.length>0,'Lesezeichen im Draft angezeigt');
 // Zähler: mehrere Regimenter einer Sorte vormerken, Steine werden je Regiment gebraucht
 const one=Object.values(markNeeds()[0].miss).reduce((a,b)=>a+b,0);S.stash=S.stash.filter(x=>x.type!=='st');const need=treeNeed('zTK').length;
 markSet('zTK',3);const p3=treeMarks('zw').plans[0],m3=Object.values(markNeeds()[0].miss).reduce((a,b)=>a+b,0);
 chk(markN('zTK')===3&&p3.n===3&&p3.steps.length===3&&m3===3*need,'Lesezeichen-Zähler: 3 vorgemerkt, '+m3+' Steine fehlen (je '+need+')');
 render();chk(/3× /.test($('marks').innerHTML)&&!/🔖/.test($('marks').innerHTML),'Zähler im Überblick, Band ohne Emoji');
 markSet('zHB',99);chk(markN('zHB')===MARKMAX,'Zähler hat eine Obergrenze');
 markSet('zHB',0);chk(!S.marks.includes('zHB')&&!S.markN.zHB&&markN('zHB')===0,'Zähler 0 entfernt das Lesezeichen');}
// Reiter Ausrüsten: antippen anlegen, ablegen
{click('restart');click('fac','he');click('autoD');S.step='build';S.btab='gear';const r=Object.keys(RELI).find(k=>RELI[k].alc&&k.startsWith('al')&&SLU.includes(slotOf(k)));S.stash.push({type:'rel',r,q:2});render();
 /* seit 2.12. heißt der Reiter „Armeelager“ (42-armeelager.js) und zeigt das ganze Heer */
 chk(/Armeelager/.test($('offP').innerHTML)&&/data-gt="u\d+:/.test($('offP').innerHTML)&&!/undefined|NaN/.test($('offP').innerHTML),'Armeelager zeigt die Regimenter mit ihren Plätzen');
 const u=S.units.find(u=>!isK(u)),i=S.stash.length-1;click('fitem',''+i);click('gOn','u'+u.uid+':'+slotOf(r));chk(eqOf(u)[slotOf(r)]&&eqOf(u)[slotOf(r)].r===r&&!S.stash.some(s=>s.type==='rel'&&s.r===r),'Gegenstand angelegt');
 click('gOff','u'+u.uid+':'+slotOf(r));chk(!eqOf(u)[slotOf(r)]&&S.stash.some(s=>s.type==='rel'&&s.r===r),'Gegenstand abgelegt');}
// Seitliche Aufstellung: gleiches Gelände, Zonen links/rechts
{const m={...mkMap(3),v:4,mods:[]};chk(isLat(m)&&!isLat({...m,v:3}),'Kartenbit seitlich');
 const Rd=baked(m),Rf=withFrame(m,()=>baked(m));let ok=0,n=0;for(let i=0;i<400;i++){const x=1+Math.random()*118,y=1+Math.random()*148,[a,b]=toFrame(x,y);n++;if(Rd.ter[Math.floor(y)*120+Math.floor(x)]===Rf.ter[Math.floor(b)*150+Math.floor(a)])ok++}
 chk(ok>=n*0.97&&GW===120&&GH===150,'Gelände im gedrehten Rahmen gleich ('+ok+'/'+n+'), Maße zurückgesetzt');
 const A=['zHB','hAK','oBG'].map(t=>mk(t,'')),B=['zHB','hAK','oBG'].map(t=>mk(t,''));place(A,0,m);place(B,1,m);
 chk(A.every(u=>u.pos.y>81&&u.pos.x<=150)&&B.every(u=>u.pos.y<39),'Aufstellen im Rahmen: eigene Zone unten');
 const z=simulate(A,B,false,null,null,{map:m,w:'klar'}),f0=z.frames[0].us.filter(u=>!U[u.t].king),ax=s=>f0.filter(u=>u.side===s).reduce((a,u)=>a+u.x,0)/f0.filter(u=>u.side===s).length;
 chk(z.out&&ax(0)<45&&ax(1)>75&&GW===120,'Schlacht seitlich: eigene links ('+ax(0).toFixed(0)+'), Gegner rechts ('+ax(1).toFixed(0)+')');
 const fa=z.frames[0].us.find(u=>u.side===0&&!U[u.t].king).fa;chk(Math.abs(Math.cos(fa))>0.7&&Math.cos(fa)>0,'Blickrichtung nach rechts ('+fa.toFixed(2)+')');
 click('restart');click('fac','or');click('autoD');S.map.v=4;S.units.forEach(u=>u.pos=null);place(S.units.filter(isK),0,S.map);click('go','deploy');click('autoP');click('fight');chk(S.phase==='battle'&&S.frames.length>5&&GW===120,'Feldzug-Schlacht seitlich läuft');}
