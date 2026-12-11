// Pixel-Sprites (48-gfx-pixel.js, claude/pixel-sprites.md): Atlas der Hochelfen angemeldet, Richtung aus der Drehung,
// ohne geladenen Atlas (hier ohne PixiJS) bleiben die gemalten Figuren
const chk=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok',m)};
const he=Object.keys(U).filter(t=>U[t].fac==='he'&&!U[t].king);
const E=PXS.V.he&&PXS.V.he.einheiten;
chk(!!E,'Hochelfen-Atlas angemeldet');
chk(he.every(t=>pxEintrag(t)),'jede Hochelfen-Einheit hat Sprites (seltene höherer Stufe die ihrer Grundform): '+he.filter(t=>!pxEintrag(t)).join(','));
// alle Völker, Neutrale (ne) und Elementarwesen (we): jede Einheit hat Pixel-Bilder (Florens 10.12.: „pixel sprites für alle“)
const alle=Object.keys(U).filter(t=>!U[t].king),ohne=alle.filter(t=>!pxEintrag(t));
chk(!ohne.length,'jede Einheit aller Völker, Neutralen und Wesen hat Sprites: '+ohne.join(','));
chk(['ba','de','zw','or','he','gr','mb','sr','ne','we'].every(v=>PXS.V[v]),'Atlas je Volk, Neutrale und Wesen angemeldet');
const AE=Object.values(PXS.V).filter(v=>!v.held).flatMap(v=>Object.entries(v.einheiten));
chk(AE.every(([t])=>U[t]),'kein Sprite ohne Einheit: '+AE.filter(([t])=>!U[t]).map(([t])=>t).join(','));
chk(AE.every(([,e])=>e.f.length===2&&e.f.every(s=>s.length===8&&s.every(r=>r.length===9&&r.every(b=>b&&b.length===7)))),'je Seite 8 Richtungen × 9 Bilder');
chk(Object.values(PXS.V).every(v=>v.seiten.every(s=>/^css\/ui-sprites\/[a-z0-9-]+\.png$/.test(s))),'Bildseiten unter css/ui-sprites/ (server.js ASSET)');
const dop=Object.keys(U).filter(t=>Object.values(PXS.V).filter(v=>!v.held&&v.einheiten[t]).length>1);
chk(!dop.length,'keine Einheit in zwei Atlanten: '+dop.join(','));
chk(pxRichtung(0)===0&&pxRichtung(Math.PI/2)===2&&pxRichtung(Math.PI)===4&&pxRichtung(-Math.PI/2)===6&&pxRichtung(-0.2)===0&&pxRichtung(7*Math.PI/4+0.1)===7,'Richtung aus der Drehung (0 oben, im Uhrzeigersinn)');
chk(pxFrames('hPI',0)===null,'ohne geladenen Atlas: keine Pixel-Bilder (gemalte Figur bleibt)');
// Kampffolgen der Pixel-Sprites und ruhiger Flügelschlag
const m={px:true,ac:'m',front:true,ranged:false,cr:1,cp:0,ph:0};
const seen=new Set();for(let t=0;t<1000;t+=20)seen.add(guFrame(m,false,t));
chk([8,3,4,7].every(f=>seen.has(f)),'Nahkampf: Deckung, Ausholen, Schlag, Nachschwung');
const s2={px:true,ac:'s',front:true,ranged:true,cr:1,cp:0,ph:0},seen2=new Set();for(let t=0;t<2000;t+=20)seen2.add(guFrame(s2,false,t));
chk([5,7,8].every(f=>seen2.has(f)),'Schützen: Schuss, Nachladen, Anlegen');
const f={fly:true,ac:'h',cp:0,ph:0};let w=0,l=guFrame(f,true,0);for(let t=0;t<4000;t+=10){const g=guFrame(f,true,t);if(g!==l&&g===1)w++;l=g}
chk(w>=2&&w<=4,'Flieger schlagen in 4 s 2–4-mal mit den Flügeln: '+w);
// Einzelmodelle (Riesen, Bosse, Elementare): fester Maßstab des Fußvolks statt der Markengröße
chk(Math.abs(pxSoloSz({px:true,bez:17.5})/17.5-0.89/6.5)<1e-9&&pxSoloSz(null)===0,'Einzelmodell: Pixel-Maßstab wie beim Fußvolk');
// Armeefarbe: JS-Rampe wie farben.rampe() in Python (Stofftöne des eigenen Heeres) – sonst fände der Tausch nichts
chk(JSON.stringify(pxRampe('#6c2230'))===JSON.stringify(PX_STOFF0),'Rampe der Seitenfarbe wie im Generator: '+JSON.stringify(pxRampe('#6c2230')));
chk(JSON.stringify(pxRampe('#2f5fa8'))===JSON.stringify([[22,45,86],[35,69,124],[47,95,168],[85,148,201]]),'Rampe Königsblau wie im Generator');
chk(typeof pxFarbe==='function'&&(typeof armK!=='function'||armK()!=='perg'||pxFarbe()===''),'Pergament: keine Umfärbung');
// Seuchenglocke als großes Einzelmodell (Florens 11.12.), LP wie zuvor (4 × LP je Mann × 1,3)
chk(isSingle('rSG')&&U.rSG.hp===Math.round(U.rFM.tr*Math.round(U.rFM.lpm*1.3*100)/100),'Seuchenglocke: Einzelmodell mit gleichen LP');
