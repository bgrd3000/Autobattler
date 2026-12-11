// Grafik immer voll scharf (47-grafik.js): keine Stufenwahl mehr, Bühne in Bildschirmdichte (höchstens doppelt)
const chk=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok',m)};
globalThis.devicePixelRatio=3;
const app0=GFX.app,adj0=GRAF.adj;let rs=0;
GFX.app={renderer:{resolution:1},resize(){rs++}};
GRAF.adj=undefined;grafApply();
chk(GFX.app.renderer.resolution===2&&rs===1,'volle Schärfe: doppelte Auflösung (höchstens 2 bei Bildpunkten ×3)');
grafApply();chk(rs===1,'kein unnötiges Neuanpassen');
globalThis.devicePixelRatio=1;grafApply();
chk(GFX.app.renderer.resolution===1,'einfacher Bildschirm: Auflösung 1');
globalThis.devicePixelRatio=3;GRAF.adj=adj0;grafApply();
// Leistungswächter senkt die Auflösung nicht
for(let i=0;i<PERF_STEP.length;i++)try{PERF_STEP[i]()}catch(e){}
chk(GFX.app.renderer.resolution===2,'Leistungswächter lässt die Auflösung, alle '+PERF_STEP.length+' Stufen');
// Stufenwahl ist weg: kein Knopf, keine Zeile, keine Aktion, kein Rest-Code
SETUP.c=cfgLoad();const h=setupPage();
chk(!/grafV/.test(h)&&!/>Grafik</.test(h),'Spieloptionen ohne Zeile Grafik');
chk(!ACT.grafik&&!ACT.grafV,'keine Aktionen grafik/grafV');
chk(typeof grafNow==='undefined'&&typeof grafSet==='undefined'&&typeof grafRow==='undefined','keine Stufen-Funktionen');
// Gelände immer in doppelter Größe (soweit die Karte in TERRHD.max passt)
chk(terrScale()===Math.max(1,Math.min(TERRHD.s,Math.floor(TERRHD.max/(Math.max(GW,GH)*TERRHD.base)))),'Gelände ohne Stufe: Vergrößerung nur durch TERRHD.max begrenzt');
GFX.app=app0;
