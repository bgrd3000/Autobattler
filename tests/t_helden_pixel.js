// Helden als eigene Pixel-Figur neben dem Regiment (48-gfx-held.js, claude/helden-pixel.md; Florens 11.12.)
const chk=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok',m)};
const G=Object.entries(PXS.V).filter(([,v])=>v.held);
chk(G.length===9,'neun Helden-Gruppen (acht Völker und Wanderer): '+G.map(([k])=>k).join(','));
const ohne=Object.keys(CHR).filter(c=>!CHR[c].nld&&CHR[c].fac!=='nb'&&!pxEintrag(c,true));
chk(!ohne.length,'jeder Charakter hat eine eigene Figur: '+ohne.join(','));
const fremd=G.flatMap(([,v])=>Object.keys(v.einheiten)).filter(c=>!CHR[c]);
chk(!fremd.length,'keine Helden-Figur ohne Charakter: '+fremd.join(','));
chk(G.every(([,v])=>Object.values(v.einheiten).every(e=>e.f.length===2&&e.f.every(s=>s.length===8&&s.every(r=>r.length===9)))),'je Seite 8 Richtungen × 9 Bilder');
// eHR ist Einheit und Charakter: Einheit zeigt die Einheitenfigur, der Charakter seine eigene
chk(pxEintrag('eHR')!==pxEintrag('eHR',true)&&pxEintrag('eHR')&&pxEintrag('eHR',true),'gleiches Kürzel: Einheit und Charakter getrennt');
chk(pxEintrag('hLM',true).fk===1&&!pxEintrag('hMS',true).fk,'Magierin mit Schussbildern, Prinz ohne');
// ohne PixiJS: kein Bild, und wer nicht lädt, wartet nicht (gemalte Figur bleibt)
chk(pxFrames('hMS',0,true)===null,'ohne geladenen Atlas: kein Bild');
chk(typeof heldFigur==='function'&&typeof heldSweep==='function','Helden-Figur angebunden');
// Warten auf die Bildseite: nur bis PX_WARTE, danach gemalte Figur
if(typeof performance==='undefined')globalThis.performance={now:()=>Date.now()};
PXS.laed.add('he');PXS.seit.he=performance.now();
chk(pxWartet('hPI')===true,'Bildseite lädt: Figur wartet');
PXS.seit.he=performance.now()-PX_WARTE-10;
chk(pxWartet('hPI')===false,'nach PX_WARTE: nicht mehr warten');
PXS.seit.he=performance.now();PXS.fehl.add('he');
chk(pxWartet('hPI')===false,'Bildseite fehlt: nicht warten');
PXS.fehl.delete('he');PXS.laed.delete('he');
