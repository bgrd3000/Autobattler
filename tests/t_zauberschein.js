// Zauberschein der Pixel-Figuren (48-gfx-zauberschein.js, claude/zauberschein-pixel.md): jede Bildseite hat eine
// Maskenseite gleicher Größe; aus der Maske werden Waffe, Metall und Saum pixelgenau gelesen
{ /* eigener Block: Namen wie S oder ZB gibt es im Spiel schon */
const chk=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok',m)};
const AV=Object.entries(PXS.V);
chk(AV.length>=19,'Atlanten angemeldet (Völker, Neutrale, Wesen, Helden): '+AV.length);
const ohne=AV.filter(([,d])=>!d.masken||d.masken.length!==d.seiten.length).map(([k])=>k);
chk(!ohne.length,'jede Bildseite hat eine Maskenseite: '+ohne.join(','));
chk(AV.every(([,d])=>(d.masken||[]).every(s=>/^css\/ui-sprites\/[a-z0-9-]+\.png$/.test(s))),'Maskenseiten unter css/ui-sprites/ (server.js ASSET)');
if(typeof require==='function'){
  const fs=require('fs'),path=require('path'),gr=f=>{const b=fs.readFileSync(path.join(process.cwd(),'src',f));return b.readUInt32BE(16)+'x'+b.readUInt32BE(20)};
  const falsch=AV.flatMap(([k,d])=>(d.masken||[]).map((m,i)=>fs.existsSync(path.join(process.cwd(),'src',m))&&gr(m)===gr(d.seiten[i])?'':k+':'+m)).filter(Boolean);
  chk(!falsch.length,'Maskenseite da und so groß wie ihre Bildseite: '+falsch.join(','));
}else chk(true,'Dateiprüfung übersprungen (kein require)');
// Werte aus einer kleinen Maske: 3×3-Figur, Mitte Waffe (3), oben Metall (2), Rest Körper (1)
const MS=[{b:3,a:Uint8Array.from([2,2,2,1,3,1,1,1,1])}],ZR=ZS_RAND,ZB=3+2*ZR,at=(v,x,y)=>v[(y+ZR)*ZB+x+ZR];
const w=zsWerte(MS,[0,0,0,3,3],'w'),r=zsWerte(MS,[0,0,0,3,3],'r'),h=zsWerte(MS,[0,0,0,3,3],'h');
chk(w&&at(w,1,1)===ZS_K.waffe.kern&&Math.abs(at(w,0,1)-ZS_K.waffe.ring[0])<1e-6&&Math.abs(at(w,-1,1)-ZS_K.waffe.ring[1])<1e-6,'Waffe: Kern hell, zwei Ringe Schein');
chk(r&&at(r,0,0)===1&&at(r,2,0)===1&&at(r,1,1)===0&&at(r,0,1)===0,'Metall: nur die Metall-Pixel');
chk(h&&at(h,1,1)===0&&at(h,-1,1)===0&&Math.abs(at(h,-2,1)-ZS_K.saum.ring[0])<1e-6&&Math.abs(at(h,-3,1)-ZS_K.saum.ring[1])<1e-6,'Saum: Kontur frei, zwei Ringe außen');
chk(zsWerte([{b:3,a:new Uint8Array(9).fill(1)}],[0,0,0,3,3],'w')===null,'Figur ohne Waffe: kein Waffenschein');
// Klinge voll, Schaft schwach: Waffe 1×3 senkrecht, oben grau (Metall), darunter braun (Holz)
{const M2=[{b:1,a:Uint8Array.from([3,3,3])}],fb=Uint8ClampedArray.from([180,184,190,255, 106,74,44,255, 106,74,44,255]),B2=1+2*ZR,v=zsWerte(M2,[0,0,0,1,3],'w',fb),q=(x,y)=>v[(y+ZR)*B2+x+ZR];
chk(q(0,0)===ZS_K.waffe.kern&&Math.abs(q(0,2)-ZS_K.waffe.schaft)<1e-6&&q(0,1)>=ZS_K.waffe.schaft,'Waffe: Klinge leuchtet voll, Schaft schwach');}
// ohne Maskenseiten (z. B. Ein-Datei-Test-Build) kein Schein statt eines Fehlers
chk(zsMaske('gibtsnicht')===false,'Volk ohne Masken: kein Schein');
// Helden: Element eines Gegenstands am Charakter gelangt in die Schlachtbilder nur, wenn gesetzt (Prüfstand bleibt gleich)
chk(chEl(null)===''&&chEl({c:Object.keys(CHR)[0],eq:{}})==='','Held ohne Gegenstand: kein Element');
chk(eqEl({t:Object.keys(U)[0],eq:{r:{r:'fxt5_I5',q:5}}},'r')==='i','geschmiedete Rüstung: Element des stärksten Steins');

}
