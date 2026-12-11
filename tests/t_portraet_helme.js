// Porträts feiner (64er-Raster) und Helme je Volk (40-chrpix-fein.js, 40-chrpix-helme.js; claude/portraet-helme.md)
{
const chk=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok',m)};
const alle=Object.values(CPX_HELME).flat();
chk(alle.length>=16&&alle.every(k=>CPX_ART[k]),'Helme je Volk gezeichnet ('+alle.length+')');
chk(alle.every(k=>CPX_ART[k].L.every(r=>r.length===16))&&['schulterGold','kragenDe'].every(k=>CPX_ART[k]&&CPX_VIEL.x[k==='kragenDe'?'de':'he'].includes(k)),'jede Zeile eine halbe Breite (16 Zeichen)');
chk(alle.every(k=>(CPX_ART[k].fein||[]).every(([x,y,c])=>x>=0&&x<32&&y>=0&&y<64&&cpxCol(c,{...CPX_FAC['*'],orb:'#ffffff',gem:'#ff0000',lip:'#000000'}))),'Feinteile im linken halben 64er-Raster, mit bekannter Farbe');
// jeder Helm kommt in der Zufallsmischung seines Volkes vor
const H=CPX_VIEL.hat,liste=f=>[...(H.helm[f]||[]),...(H.general[f]||[]),...Object.values(H.volk[f]||{}).flat()];
chk(Object.entries(CPX_HELME).every(([f,L])=>L.every(k=>liste(f).includes(k))),'jeder neue Helm steht in der Liste seines Volkes');
// und erscheint wirklich auf Charakteren dieses Volkes (Völker mit eigenen Köpfen: sr, mb behalten ihn)
const gesehen=new Set();
for(const c in CHR){const f=CHR[c].fac;if(!CPX_HELME[f]||HERO[c]||CPX_OWN[c])continue;for(let id=0;id<60;id++){const B=cpxSpec(c,id);if(B)gesehen.add(B.p.hat);}}
const fehlt=alle.filter(k=>k!=='helmZwKrone'&&!gesehen.has(k));
chk(!fehlt.length,'neue Helme tauchen bei Charakteren auf'+(fehlt.length?': fehlt '+fehlt:''));
// Elfenohren zeigen nach oben (Florens, 10.12., 22:40): Ohrspitze über Augenhöhe, außerhalb des Schädels
const elfOhr=k=>{const F=CPX_ART[k].f48;return F.L.some((r,j)=>F.y+j<14&&/[Ss]/.test(r.slice(0,14)));};
chk(['headElf','headElfW'].every(elfOhr)&&CPX_ART.hairElfW&&!CPX_VIEL.hair.he.w.includes('hairLongW'),'Elfenohren hoch, Elfenhaar gerade statt nach unten breiter');
// Frisuren im 48er-Raster neu (Florens, 10.12., 23:03), je Kopfgruppe; ohne Helm ersetzt die neue Frisur das grobe Haar
const frisuren=Object.keys(CPX_ART).filter(k=>/^hair[A-Z]/.test(k)&&k!=='hairFeathers');
chk(frisuren.every(k=>['mensch','elf','zw','or'].every(g=>CPX_ART[k].f48&&CPX_ART[k].f48[g]&&CPX_ART[k].f48[g].L.every(r=>r.length===24||r.length===48))),'jede Frisur im 48er-Raster für jede Kopfgruppe ('+frisuren.length+')');
{const B=cpxSpec(Object.keys(CHR).find(c=>CHR[c].fac==='ba'),3);const p={...B.p,hat:null,top:null,shade:false,hair:'hairLong'};
 const a=cpxKlein(cpxMale(p,B.K,true),48);cpxHaarFein(a,p,B.K);const F=CPX_ART.hairLong.f48[CPX_HAAR_GRUPPE[p.head]||'mensch'];
 let gleich=0,alle=0;F.L.forEach((r,j)=>{for(let i=0;i<24;i++)if(r[i]!=='.'){alle++;if(a.teil[(F.y+j)*48+i]===p.hair)gleich++;}});
 const vorn=(x,y)=>{const r=F.L[y-F.y];return r&&r[x<24?x:47-x]!=='.'&&r[x<24?x:47-x]!==undefined;};
 const hinten=F.hinten&&a.teil.some((t,i)=>t===p.hair&&!vorn(i%48,(i/48)|0));
 chk(alle&&gleich/alle>0.9&&hinten,'neue Frisur liegt im Bild ('+gleich+'/'+alle+'), langes Haar auch hinter Kopf und Schultern');}
// Vorlagen 10.12.: Seegarde (Hochelfen-Krieger) und Magierrobe aus schwarzem Samt
const roben=new Set(),see=new Set();
for(const c in CHR){if(HERO[c]||CPX_OWN[c])continue;for(let id=0;id<40;id++){const B=cpxSpec(c,id);if(!B)continue;if(B.p.body==='bodyMagier'||B.p.hat==='hoodSamt')roben.add(B.p.body+'/'+B.p.hat);if(CHR[c].fac==='he')see.add(B.p.body);}}
chk(['bodySee','bodyMagier','hoodSamt'].every(k=>CPX_ART[k]&&CPX_ART[k].L.every(r=>r.length===16))&&cpxCol('V',CPX_FAC['*'])&&roben.size&&see.has('bodySee'),'Seegarde und Magierrobe gezeichnet und vergeben ('+roben.size+' Robenmischungen)');
// Augenschatten: offene Helme mit Krempe
chk(['helmHeKamm','helmZwHorn','helmOrHauer'].every(cpxSchatten)&&!cpxSchatten('helmZwEisen'),'offene Helme werfen Schatten, Masken nicht');
// fein: doppeltes Raster, dünner Umriss; abschaltbar
const c0=Object.keys(CHR).find(c=>CHR[c].fac==='zw'&&!HERO[c]);
const f64=cpxPaint(c0,3);
chk(cpxN()===CPX_FEIN.n&&f64.length===cpxN()*cpxN(),'Bild im feinen Raster ('+cpxN()+')');
const NN=cpxN();let dick=0;for(let y=0;y<NN;y++)for(let x=0;x+2<NN;x++){const i=y*NN+x;if(f64[i]==='#120c0c'&&f64[i+1]==='#120c0c'&&f64[i+2]==='#120c0c')dick++;}
CPX_FEIN.an=false;const f32=cpxPaint(c0,3);CPX_FEIN.an=true;
chk(f32.length===32*32&&cpxN()===CPX_FEIN.n,'abschaltbar: dann wieder 32 × 32');
chk(f64.filter(Boolean).length>f32.filter(Boolean).length*(NN*NN/1024)*0.85,'Figur füllt das feine Raster wie vorher das grobe');
chk(dick<f64.filter(c=>c==='#120c0c').length*0.4,'Umrisslinien nicht klobig ('+dick+')');
// Feinteile landen im Bild
const p={...cpxSpec(c0,3).p,hat:'helmZwRune'},K=cpxSpec(c0,3).K,ohne=cpxFinish(cpxMale(p,K,true)),mit=cpxFinish(cpxMale(p,K,true),p,K);
chk(JSON.stringify(ohne)!==JSON.stringify(mit),'Feinteile (Runen) werden gesetzt');
// neu gezeichnete Köpfe im 48er-Raster (tools/portraet/koepfe.py), mit Augen und Mund
const KF=['headMan','headWoman','headElf','headElfW','headDwarf','headOrc','headGoblin','headOld','headYoung','headGaunt','headBroad'];
chk(KF.every(k=>CPX_ART[k].f48&&CPX_ART[k].f48.L.every(r=>r.length===24)&&CPX_ART[k].f48.L.join('').includes('e')&&CPX_ART[k].f48.L.join('').includes('r')),'feine Köpfe mit Augen und Mund ('+KF.length+')');
{const cm=Object.keys(CHR).find(c=>{const B=cpxSpec(c,1);return B&&B.p.head==='headMan';});
 const B=cpxSpec(cm,1),P={...B.p,hat:null,shade:false},sm=cpxKlein(cpxMale(P,B.K,true),CPX_FEIN.n);cpxKopfFein(sm,P,B.K);const m=cpxModell(sm,B.K);chk(m.includes(cpxHex('#e8e0d0',0.82)),'Augenweiß im Gesicht ('+cm+')');}
// Rümpfe und Waffen im 48er-Raster (tools/portraet/ruempfe.py, waffen.py): ersetzen das grobe Teil im Bild
{const RU=Object.keys(CPX_ART).filter(k=>/^body/.test(k)&&CPX_ART[k].f48);
 chk(RU.length>=18&&RU.every(k=>CPX_ART[k].f48.L.length===20&&CPX_ART[k].f48.L.every(r=>r.length===24)),'feine Rümpfe ('+RU.length+')');
 chk(RU.every(k=>['schmal','breit','musk'].every(st=>CPX_ART[k].f48.statur[st].length===20))&&CPX_STATUR.headElf==='schmal'&&CPX_STATUR.headDwarf==='breit'&&CPX_STATUR.headOrc==='musk','Rümpfe je Statur (Elfen schmal, Zwerge breit, Orks muskulös)');
 let cb=null,id0=0;for(const c in CHR){if(HERO[c]||cb)continue;for(let id=0;id<30&&!cb;id++){const B=cpxSpec(c,id);if(B&&B.p.body==='bodyChain'&&!B.p.shield)(cb=c),(id0=id);}}
 if(cb){const B=cpxSpec(cb,id0),sm=cpxKlein(cpxMale(B.p,B.K,true),CPX_FEIN.n);cpxRumpfFein(sm,B.p,B.K);cpxWaffeFein(sm,B.p,B.K);
  const F=CPX_ART.bodyChain.f48,i=(F.y+8)*48+2;chk(sm.rumpfNeu&&sm.teil[i]===B.p.body&&sm.rolle[i]===F.L[8][2],'feiner Rumpf eingesetzt ('+cb+')');}
 else chk(false,'Charakter mit Kettenhemd gefunden');}
// Tierköpfe (tools/portraet/tierkoepfe.py): Ratte mit rosa Nase und Ohren durch die Kapuze, Echse mit Kamm
chk(CPX_ART.headRat.f48&&CPX_ART.headRat.f48.durch&&CPX_ART.headRat.f48.L.join('').includes('p')&&CPX_ART.headLizard.f48&&CPX_ART.headLizard.f48.L.join('').includes('F')&&cpxCol('p',CPX_FAC['*'])&&cpxCol('F',CPX_FAC['*']),'Ratten- und Echsenkopf im 48er-Raster');
// Helme und Hüte (tools/portraet/huete.py): volle Zeilen, im Bild eingesetzt
{const HU=Object.keys(CPX_ART).filter(k=>CPX_ART[k].f48&&/^(helm|hood|crown|cap|hat|circlet|furHood)/.test(k));
 chk(HU.length>=25&&HU.every(k=>CPX_ART[k].f48.L.every(r=>r.length===48)),'feine Helme und Hüte ('+HU.length+')');
 const B=cpxSpec(Object.keys(CHR).find(c=>!HERO[c]),1),P={...B.p,hat:'helmNasal',top:null,x:[],gear:null},sm=cpxKlein(cpxMale(P,B.K,true),CPX_FEIN.n);cpxHutFein(sm,P,B.K);
 const F=CPX_ART.helmNasal.f48,j=F.L.findIndex(r=>r[23]==='M'),i=(F.y+j)*48+23;
 chk(sm.hutNeu&&sm.teil[i]==='helmNasal'&&sm.rolle[i]==='M','feiner Helm eingesetzt');}
// Baukasten malt dasselbe feine Bild
chk(bauRaster(bauAusHeld(Object.keys(HERO)[0])).length===cpxN()*cpxN(),'Baukasten im feinen Raster');
}
