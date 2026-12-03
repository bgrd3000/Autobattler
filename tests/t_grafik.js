// Grafik-Schalter „Scharf · Flüssig“ (47-grafik.js): Auflösung der Bühne, gemerkt im Browser, Zeile in den Spieloptionen
const chk=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok',m)};
const LS={};globalThis.localStorage={getItem:k=>(k in LS?LS[k]:null),setItem:(k,v)=>{LS[k]=String(v)},removeItem:k=>delete LS[k]};
globalThis.devicePixelRatio=3;
const app0=GFX.app;let rs=0;
GFX.app={renderer:{resolution:1},resize(){rs++}};
GRAF.cur=undefined;
chk(grafMode()==='scharf','ohne Wahl: Scharf');
grafApply();
chk(GFX.app.renderer.resolution===2&&rs===1,'Scharf: doppelte Auflösung (höchstens 2 bei Bildpunkten ×3)');
CLICK({target:{closest:()=>({dataset:{a:'grafik'}})}});
chk(grafNow()==='fluessig'&&LS['kampagne.grafik']==='fluessig'&&GFX.app.renderer.resolution===1,'Menü-Knopf schaltet auf Flüssig, gemerkt, Auflösung 1');
GRAF.cur=undefined;
chk(grafMode()==='fluessig','Wahl bleibt nach dem Neuladen');
grafApply();const r0=rs;grafApply();
chk(rs===r0,'kein unnötiges Neuanpassen');
// Leistungswächter senkt die Auflösung nicht mehr
grafSet('scharf');
for(let i=0;i<PERF_STEP.length;i++)try{PERF_STEP[i]()}catch(e){}
chk(GFX.app.renderer.resolution===2,'Leistungswächter lässt die Auflösung, alle '+PERF_STEP.length+' Stufen');
// Spieloptionen
SETUP.c=cfgLoad();const h=setupPage();
chk(/data-a="grafV" data-v="scharf"/.test(h)&&/data-a="grafV" data-v="fluessig"/.test(h)&&/fch on" data-a="grafV" data-v="scharf"/.test(h),'Spieloptionen: Zeile Grafik, Scharf gewählt');
chk(h.indexOf('grafV')<h.indexOf('suseats'),'Zeile vor den Gegnerplätzen');
CLICK({target:{closest:()=>({dataset:{a:'grafV',v:'fluessig'}})}});
chk(grafNow()==='fluessig'&&/fch on" data-a="grafV" data-v="fluessig"/.test(setupPage()),'Spieloptionen: Flüssig wählen');
grafSet('kaputt');chk(grafNow()==='fluessig','unbekannte Stufe wird nicht übernommen');
LS['kampagne.grafik']='quatsch';GRAF.cur=undefined;chk(grafMode()==='scharf','kaputter Speicherwert: Scharf');
GFX.app=app0;delete GRAF.cur;delete LS['kampagne.grafik'];
