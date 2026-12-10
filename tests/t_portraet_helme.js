// Porträts feiner (64er-Raster) und Helme je Volk (40-chrpix-fein.js, 40-chrpix-helme.js; claude/portraet-helme.md)
{
const chk=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok',m)};
const alle=Object.values(CPX_HELME).flat();
chk(alle.length>=16&&alle.every(k=>CPX_ART[k]),'Helme je Volk gezeichnet ('+alle.length+')');
chk(alle.every(k=>CPX_ART[k].L.every(r=>r.length===16)),'jede Zeile eine halbe Breite (16 Zeichen)');
chk(alle.every(k=>(CPX_ART[k].fein||[]).every(([x,y,c])=>x>=0&&x<32&&y>=0&&y<64&&cpxCol(c,{...CPX_FAC['*'],orb:'#ffffff',gem:'#ff0000',lip:'#000000'}))),'Feinteile im linken halben 64er-Raster, mit bekannter Farbe');
// jeder Helm kommt in der Zufallsmischung seines Volkes vor
const H=CPX_VIEL.hat,liste=f=>[...(H.helm[f]||[]),...(H.general[f]||[])];
chk(Object.entries(CPX_HELME).every(([f,L])=>L.every(k=>liste(f).includes(k))),'jeder neue Helm steht in der Liste seines Volkes');
// und erscheint wirklich auf Charakteren dieses Volkes (Völker mit eigenen Köpfen: sr, mb behalten ihn)
const gesehen=new Set();
for(const c in CHR){const f=CHR[c].fac;if(!CPX_HELME[f]||HERO[c]||CPX_OWN[c])continue;for(let id=0;id<60;id++){const B=cpxSpec(c,id);if(B)gesehen.add(B.p.hat);}}
const fehlt=alle.filter(k=>k!=='helmZwKrone'&&!gesehen.has(k));
chk(!fehlt.length,'neue Helme tauchen bei Charakteren auf'+(fehlt.length?': fehlt '+fehlt:''));
// Augenschatten: offene Helme mit Krempe
chk(['helmHeKamm','helmZwHorn','helmOrHauer'].every(cpxSchatten)&&!cpxSchatten('helmZwEisen'),'offene Helme werfen Schatten, Masken nicht');
// fein: doppeltes Raster, dünner Umriss; abschaltbar
const c0=Object.keys(CHR).find(c=>CHR[c].fac==='zw'&&!HERO[c]);
const f64=cpxPaint(c0,3);
chk(cpxN()===64&&f64.length===64*64,'Bild im 64er-Raster');
let dick=0;for(let y=0;y<64;y++)for(let x=0;x+2<64;x++){const i=y*64+x;if(f64[i]==='#120c0c'&&f64[i+1]==='#120c0c'&&f64[i+2]==='#120c0c')dick++;}
CPX_FEIN.an=false;const f32=cpxPaint(c0,3);CPX_FEIN.an=true;
chk(f32.length===32*32&&cpxN()===64,'abschaltbar: dann wieder 32 × 32');
chk(f64.filter(Boolean).length>f32.filter(Boolean).length*3.5,'Figur füllt das feine Raster wie vorher das grobe');
chk(dick<f64.filter(c=>c==='#120c0c').length*0.25,'Umrisslinien meist nur einen feinen Punkt breit ('+dick+')');
// Feinteile landen im Bild
const p={...cpxSpec(c0,3).p,hat:'helmZwRune'},K=cpxSpec(c0,3).K,ohne=cpxFinish(cpxMale(p,K,true)),mit=cpxFinish(cpxMale(p,K,true),p,K);
chk(JSON.stringify(ohne)!==JSON.stringify(mit),'Feinteile (Runen) werden gesetzt');
// neu gezeichnete Köpfe (tools/portraet/koepfe.py): fein, mit Augen und Mund, innerhalb des groben Umrisses
const KF=['headMan','headWoman','headElf','headElfW','headDwarf','headOrc','headGoblin','headOld','headYoung','headGaunt','headBroad'];
chk(KF.every(k=>CPX_ART[k].f64&&CPX_ART[k].f64.L.every(r=>r.length===32)&&CPX_ART[k].f64.L.join('').includes('e')&&CPX_ART[k].f64.L.join('').includes('r')),'feine Köpfe mit Augen und Mund ('+KF.length+')');
{const cm=Object.keys(CHR).find(c=>{const B=cpxSpec(c,1);return B&&B.p.head==='headMan';});
 const B=cpxSpec(cm,1),m=cpxModell(cpxDuenn(cpxMale({...B.p,hat:null,shade:false},B.K,true)),B.K);chk(m.includes(cpxHex('#e8e0d0',0.82)),'Augenweiß im Gesicht ('+cm+')');}
// Baukasten malt dasselbe feine Bild
chk(bauRaster(bauAusHeld(Object.keys(HERO)[0])).length===64*64,'Baukasten im feinen Raster');
}
