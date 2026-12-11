const click=(a,v)=>CLICK({target:{closest:()=>({dataset:{a,v}})}});
const chk=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok',m)};
for(const F of FK){
 click('restart');chk(S.step==='fac','fac step '+F);chk(/Volk wählen/.test($('facP').innerHTML),'facP');
 click('fac',F);chk(S.fac===F&&S.step==='draft','gewählt '+F);chk(S.ai.every(a=>a.fac&&a.fac!==F),'KI andere Völker');
 click('autoD');
 S.stash=[{type:'st',k:'e',q:2},{type:'st',k:'l',q:1},{type:'st',k:'F',q:1},{type:'st',k:'e',q:1},{type:'st',k:'t',q:1},{type:'st',k:'s',q:2},{type:'st',k:'e',q:1}];S.gold=40;S.rek=1000;
 S.selS=[0,1];click('build');const u0=S.units[S.units.length-1];chk(U[u0.t].fac===F&&U[u0.t].tier===1,'Eisen+Leder → '+U[u0.t].n);
 // element
 const fi=S.stash.findIndex(s=>s.k==='F');
 // other factions can't use element
 // levy + upgrade

 // officers
 /* der Reiter „Charaktere“ ist seit 2.12. entfallen (Anwerben in der Bau-Liste); die Auswahl dreier Steine wird hier direkt gesetzt */
 const gc=Object.keys(CHR).find(c=>CHR[c].fac===F&&CHR[c].gen);S.stash=[...CHR[gc].need.map(k=>({type:'st',k,q:1})),{type:'st',k:'e',q:1}];S.selS=[0,1,2];
 click('recruit',gc);chk(!S.chr.some(c=>c.c===gc),'mit drei Steinen kein Anwerben (Rezept = genau zwei)');S.selS=[0,1];click('recruit',gc);const g=S.chr.find(c=>c.c===gc);chk(g&&chLv(g)===CHLV,'General angeworben '+CHR[gc].n+' mit voller Stufe');chk(genLv(S.units,S.chr)===CHLV,'Generalsstufe '+genLv(S.units,S.chr));
 click('chsel',''+g.id);click('unit',''+u0.uid);chk(u0.ch===g&&!S.chr.length,'angeschlossen: '+S.msg);chk(stats(u0).atk>=0,'stats ok');
 {const bt=S.btab;S.step='build';S.btab='gear';render();chk(/Armeelager/.test($('offP').innerHTML)&&$('offP').innerHTML.includes(CHR[gc].n)&&!/undefined|NaN/.test($('offP').innerHTML),'Armeelager zeigt den Charakter am Regiment');S.btab=bt;render();}
 const oc=Object.keys(CHR).find(c=>CHR[c].fac===F&&CHR[c].rk===1);S.stash=CHR[oc].need.map(k=>({type:'st',k,q:1}));S.selS=[0,1];click('recruit',oc);const o1=S.chr.find(c=>c.c===oc);const v2=S.units.find(u=>u!==u0&&canLead(u));click('chsel',''+o1.id);click('unit',''+v2.uid);chk(v2.ch===o1,'Unteroffizier an '+U[v2.t].n);click('btab','units');
 // combo
 const [a,b,c]=HYB.find(h=>U[h[0]].fac===F);const x=mk(a,'',0),y=mk(b,'',0);x.s=y.s=2;S.units.push(x,y);S.selU=[x.uid,y.uid];click('combineA');chk(x.t!==c||!U[c].neben,'ohne Nebenstein keine Kombi '+U[c].n);if(U[c].neben)S.stash.push({type:'st',k:U[c].neben,q:1});click('combineA');chk(x.t===c,'Kombi '+U[c].n);
 click('go','deploy');click('autoP');
 chk(!/undefined|NaN/.test($('book').innerHTML+$('opts').innerHTML+$('acts').innerHTML+$('bench').innerHTML),'kein undefined');
 S.forts=0;click('fight');chk(S.phase==='battle','Schlacht '+S.ename);click('skip');click('next');chk(S.phase==='build'||S.phase==='route','weiter');
}
