// Erfahrung und Merkmale der Charaktere (33-merkmale.js), das wachsende Lager (42-lager-waechst.js)
{
const click=(a,v)=>CLICK({target:{closest:()=>({dataset:{a,v}})}});
const chk=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok',m)};
globalThis.clearTimeout=()=>0;const LS={};globalThis.localStorage={getItem:k=>(k in LS?LS[k]:null),setItem:(k,v)=>{LS[k]=String(v)},removeItem:k=>delete LS[k]};
const run=(rek,f)=>{cfgStore({n:4,nb:0,lives:5,rek,facs:FK.slice(),seat:[],army:'T'});newRun();click('fac',f||'zw');};
const res=out=>({out,casU:[],frames:[],mods:[],all:[]});
run(0);
const u=S.units.find(x=>!isK(x));const ch={id:S.uid++,c:'zKP',q:0};u.ch=ch;u.pos={x:20,y:80};
const atk0=stats(u).atk;
// Erfahrung: Sieg 2, Niederlage 1
applyRes(res('win'));chk(ch.xp===2&&!ch.mkOff,'Sieg: 2 Erfahrung');
S.round++;applyRes(res('loss'));chk(ch.xp===3&&ch.mkOff&&ch.mkOff.length===3,'3 Erfahrung: Aufstieg, drei Merkmale zur Wahl');
chk(new Set(ch.mkOff).size===3&&ch.mkOff.every(k=>MERK[k]&&(MERK[k].rk||0)<=CHR.zKP.rk),'Angebot: drei verschiedene, passende Merkmale');
applyRes(res('win'));chk(ch.xp===3,'Ergebnis zweimal: Erfahrung nur einmal');
startRound();chk(/Aufstieg/.test(S.msg0),'Meldung: Aufstieg, im Armeelager wählen');
const h=campPanel();chk(/data-a="mkPick"/.test(h)&&(h.match(/data-a="mkPick"/g)||[]).length===3&&/steigt auf/.test(h),'Armeelager zeigt die Wahl');
// wählen: Klingenmeister erzwingen
ch.mkOff=['klinge','schild','narben'];click('mkPick',ch.id+':klinge');
chk(ch.mk.includes('klinge')&&!ch.mkOff&&stats(u).atk===atk0+1,'Klingenmeister: Regiment +1 Angriff ('+atk0+' → '+stats(u).atk+')');
chk(/Rang I/.test(alChHead(ch))&&/Klingenmeister/.test(alChHead(ch)),'Charakter zeigt Rang und Merkmal');
click('mkPick',ch.id+':schild');chk(!ch.mk.includes('schild'),'ohne Angebot keine Wahl');
// Mut über chFx
ch.mk.push('wille');const b=bu(u,0,null);ch.mk.pop();const b0=bu(u,0,null);chk(b.ld===b0.ld+1,'Eiserner Wille: +1 Mut im Kampf');
// Umkreis-Merkmale nur ab Held
const nco={id:S.uid++,c:'zZF',q:0,xp:0,mk:[]};let bad=0;for(let i=0;i<50;i++)if(mkRoll(nco).some(k=>(MERK[k].rk||0)>1))bad++;
chk(!bad,'Unteroffizier: keine Umkreis-Merkmale');
chk(!mkRoll(nco).includes('werber'),'Werber nur mit Rekruten-Option');
// Feldhauptmann steigt nicht auf
const fh=S.chr.find(c=>CHR[c.c].free);if(fh){const x0=fh.xp||0;S.round++;applyRes(res('win'));chk((fh.xp||0)===x0,'Feldhauptmann sammelt keine Erfahrung');}
// KI wählt sofort
const ai=S.ai[0];const au=ai.units.find(x=>!isK(x));if(au){const ach={id:9999,c:Object.keys(CHR).find(c=>CHR[c].fac===ai.fac&&CHR[c].rk===2),q:0};au.ch=ach;ai.army=ai.army||[];if(!ai.army.includes(au))ai.army.push(au);
 hookEmit('duel',ai,S.ai[1],{out:'win',cas:[]});hookEmit('duel',ai,S.ai[1],{out:'loss',cas:[]});chk(ach.xp===3&&ach.mk.length===1&&!ach.mkOff,'KI-Charakter: Aufstieg, wählt selbst');}
// Werber und Plünderer
run(1);if(typeof rekHead==='function')rekHead();const w={id:S.uid++,c:'zKP',q:0,xp:3,mk:['werber','pluenderer']};S.chr.push(w);
if(typeof REKO!=='undefined'){const inc0=REKO.inc;REKO.inc=0;S.units.forEach(x=>x.lost=0);rekSync(S);const r0=S.rek;S.round=2;hookEmit('round');REKO.inc=inc0;chk(S.rek===r0+MKQ.rekW,'Werber: +'+MKQ.rekW+' Rekruten je Runde');}
const n0=S.stash.length;S.mkR=0;applyRes(res('win'));chk(S.stash.length===n0+1&&/Plünderer/.test(S.mkMsg),'Plünderer: 1 Rohstoff nach dem Sieg');
// Merkmale der Völker
{run(1,'zw');if(typeof rekHead==='function')rekHead();const zc={id:S.uid++,c:'zKP',q:0,xp:3,mk:[]};let own=0,foe=0,first=0;
 for(let i=0;i<200;i++){const o=mkRoll(zc);if(o.some(k=>MERK[k].fac&&MERK[k].fac!=='zw'))foe++;if(o.some(k=>MERK[k].fac==='zw'))own++;if(MERK[o[0]].fac==='zw')first++;}
 chk(!foe&&own>80&&first>70,'Zwerg: nur Zwergen-Merkmale des eigenen Volkes, oft vorn ('+first+'/200)');
 const u=S.units.find(x=>!isK(x));u.ch=zc;zc.mk=['zw_groll'];const F=chFx(zc);
 chk(F.tr&&F.tr.steady&&F.ld===1,'Ahnengroll: standfest und +1 Mut');
 zc.mk=['zw_groll','klinge'];const ch2={id:S.uid++,c:'rPP',q:0,mk:['mb_fieber']};const F2=chFx(ch2);
 chk(F2.tr&&F2.tr.plague===1,'Fieberfürst: Seuche (Fähigkeiten werden zusammengeführt)');
 zc.mk=['zw_rune'];const n0=S.stash.length;S.mkR=0;S.round++;applyRes({out:'win',casU:[],frames:[],mods:[],all:[]});
 chk(S.stash.length===n0+1&&['e','t'].includes(S.stash[S.stash.length-1].k)&&S.stash[S.stash.length-1].q===3&&/Runenschmied/.test(S.mkMsg),'Runenschmied: Eisen oder Stein (Güte 3) nach dem Sieg');
 if(typeof REKO!=='undefined'){zc.mk=['gr_tot'];const r0=S.rek;S.mkR=0;S.round++;applyRes({out:'loss',casU:[[0,u.uid,40],[1,1,10]],frames:[],mods:[],all:[]});
 chk(S.rek-r0>=4+60-1,'Totenhüter: 10 % der eigenen Gefallenen als Rekruten');
 zc.mk=['mb_brut'];const inc0=REKO.inc;REKO.inc=0;S.units.forEach(x=>x.lost=0);rekSync(S);const r1=S.rek;S.round=3;hookEmit('round');REKO.inc=inc0;
 chk(S.rek===r1+15,'Brutmutter: +15 Rekruten je Runde');}
 run(0,'zw');chk(!mkRoll({id:1,c:'zKP',q:0,mk:[]}).some(k=>MERK[k].eco&&/Rek/.test(MERK[k].eco)),'ohne Rekruten-Option keine Rekruten-Merkmale');
 chk(/Merkmale der Völker/.test(rulesHTML()),'Regeln nennen die Merkmale der Völker');}
// Feldzug-Merkmale ohne Rekruten: jedes Volk hat eines
{const vk=f=>Object.keys(MERK).filter(k=>MERK[k].fac===f&&MERK[k].eco&&!/rek/i.test(MERK[k].eco));
 chk(FK.every(f=>!Object.values(MERK).some(m=>m.fac===f)||vk(f).length>=1),'jedes Volk mit Merkmalen hat ein Feldzug-Merkmal ohne Rekruten');
 run(0,'gr');const g=Object.keys(CHR).find(c=>CHR[c].fac==='gr'&&CHR[c].rk===2);const gc={id:S.uid++,c:g,q:0,xp:3,mk:['gr_moder']};S.chr.push(gc);
 const n0=S.stash.length;S.mkR=0;S.round++;applyRes({out:'win',casU:[],frames:[],mods:[],all:[]});
 const st=S.stash[S.stash.length-1];chk(S.stash.length===n0+1&&st.k==='R'&&st.q===2&&/Moderschoß/.test(S.mkMsg),'Moderschoß: Erde-Grundstein nach dem Sieg');
 run(0,'he');const h=Object.keys(CHR).find(c=>CHR[c].fac==='he'&&CHR[c].rk===2);const hc={id:S.uid++,c:h,q:0,xp:3,mk:['he_stern']};S.chr.push(hc);
 S.stash.push({type:'st',k:'k',q:2});const kq=S.stash[S.stash.length-1];S.mkR=0;S.round++;applyRes({out:'win',casU:[],frames:[],mods:[],all:[]});
 chk(kq.q===3&&/Sternenkundig/.test(S.mkMsg),'Sternenkundig: Kristall eine Güte besser');}
// Lager wächst
run(0);
chk(lgStage(S)===0,'neues Heer: Feuerstelle');
const t1=Object.keys(U).find(t=>U[t].fac==='zw'&&U[t].tier===1&&!U[t].cre&&!U[t].king&&!isSingle(t));
for(let i=0;i<9;i++)S.units.push(mk(t1,''));chk(lgStage(S)===2,'10 Regimenter: Palisadenlager ('+lgPts(S)+' Punkte)');
S.units.filter(x=>!isK(x)).slice(0,3).forEach(x=>x.vw=GLQ.fame);chk(lgStage(S)===3,'drei ruhmreiche Regimenter: Feldlager ('+lgPts(S)+')');
const svg=campObjSVG('zw',0),svg1=campObjSVG('zw',1);chk(/class="lgw"/.test(svg)&&!/lgw/.test(svg1)&&/dasharray/.test(svg.split('lgw')[1]||''),'Schlachtfeld-Lager: Palisade nur auf der eigenen Seite');
S.lgSt=0;startRound();chk(/Das Lager wächst/.test(S.msg0)&&S.lgSt===3,'Meldung: Das Lager wächst');
// Bildstreifen zeichnen (Zeichenfläche als Attrappe)
const g={globalAlpha:1,fillStyle:'',fillRect(){},beginPath(){},arc(){},fill(){},createRadialGradient(){return{addColorStop(){}}}};let ok=1;
try{for(const st of [0,2,4]){S.units=S.units.filter(isK);for(let i=0;i<[0,10,30][[0,2,4].indexOf(st)];i++){const x=mk(t1,'');x.vw=GLQ.fame;x.sc=1;S.units.push(x);}S.nemDone=['a','b'];TS_CAMP2.draw(g,170,32,1.5);}}catch(e){ok=0;console.log('FAIL Zeichnen: '+e.message)}
chk(ok&&TABSC.gear===TS_CAMP2,'Heerlager-Streifen zeichnet alle Stufen');
}
