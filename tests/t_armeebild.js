// Armeebilder je Volk (42-armeebild.js, claude/armeebilder.md): jedes Volk hat ein Bild, die Datei liegt dort, wo der
// Server sie ausliefert (server.js ASSET), und Volkswahl/Heeresbuch zeigen es. Dateien selbst: tests/armeebild.js
{
const chk=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok',m)};
const AB=VTEIL.armeebild||{};
chk(FK.every(f=>AB[f]),'jedes Volk hat ein Armeebild: '+FK.filter(f=>!AB[f]).join(','));
chk(Object.keys(AB).every(f=>FK.includes(f)),'kein Armeebild ohne Volk');
chk(Object.values(AB).every(T=>T.y==null||(T.y>=0&&T.y<=100)),'Ausschnitt y zwischen 0 und 100');
chk(FK.every(f=>/^css\/ui-armee\/[a-z0-9-]+\.png$/.test(armeeBildPfad(f))),'Pfad unter css/ui-armee/ (server.js ASSET)');
chk(armeeBildHTML('he','streifen').includes('class="armb streifen"')&&armeeBildHTML('he','voll').includes('class="armb voll"'),'Streifen und volles Bild');
chk(armeeBildHTML('xx','voll')==='','ohne Bild bleibt die Stelle leer');
}
