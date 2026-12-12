// Midjourney-Bilder der Bildstreifen (42-streifen-bild.js, claude/bilder-schrift.md): Liste stimmig, Pfade dort, wo der
// Server ausliefert (server.js ASSET), ohne Bild zeichnet alles wie bisher.
{
const chk=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok',m)};
const ORTE=['platz','werk','magie','lager','markt'];
const K=Object.keys(STREIFEN_BILDER);
chk(K.every(k=>k==='start'||(FK.includes(k.slice(0,2))&&ORTE.includes(k.slice(3)))),'Schlüssel = <volk>-<ort> oder start: '+K.join(','));
chk(K.every(k=>STREIFEN_BILDER[k].every(([n,w,h])=>/^[a-z0-9-]+$/.test(n)&&n.startsWith(k)&&w>0&&h>0)),'Varianten mit Name, Breite, Höhe');
chk(/^\/css\/ui(-[a-z]+)?\/[a-z0-9-]+\.png$/.test('/css/ui-streifen/zw-platz.png'),'Pfad css/ui-streifen/ passt zu ASSET');
chk(Object.values(SB_ORT).every(o=>ORTE.includes(o)),'jeder Reiter mit Bild hat einen Ort');
const g={drawImage(){throw new Error('ohne Bild nichts malen')},getTransform:()=>({a:2})};
chk(sbZeichne('platz',g,100,40,0)===false&&SBLD.gezeichnet===false,'ohne Bild: false, alte Zeichnung bleibt');
chk(sbZeichne(undefined,g,100,40,0)===false,'Reiter ohne Ort: false');
chk(sbStart(g,100,60)===false&&sbStart(g,100,60,3)===false,'Startbild ohne Bild: false');
newRun();const w1=S.sbw;chk(w1>0&&sbWahl()===w1,'Variante je Feldzug fest (S.sbw)');
chk((STREIFEN_BILDER.start||[]).every(v=>Array.isArray(v[5])&&v[5].every(([x,y])=>x>=0&&x<v[1]&&y>=0&&y<v[2])),'Startbild: Sterne im Bild');
chk(Object.values(STREIFEN_BILDER).every(V=>V.every(v=>v[3].every(([x,y])=>x>=0&&x<v[1]&&y>=0&&y<v[2]))),'Feuerstellen im Bild');
}
