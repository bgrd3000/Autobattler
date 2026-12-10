// Pixel-Sprites (48-gfx-pixel.js, claude/pixel-sprites.md): Atlas der Hochelfen angemeldet, Richtung aus der Drehung,
// ohne geladenen Atlas (hier ohne PixiJS) bleiben die gemalten Figuren
const chk=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok',m)};
const he=Object.keys(U).filter(t=>U[t].fac==='he'&&!U[t].king);
const E=PXS.V.he&&PXS.V.he.einheiten;
chk(!!E,'Hochelfen-Atlas angemeldet');
chk(he.every(t=>pxEintrag(t)),'jede Hochelfen-Einheit hat Sprites (seltene höherer Stufe die ihrer Grundform): '+he.filter(t=>!pxEintrag(t)).join(','));
chk(Object.keys(E).every(t=>U[t]),'kein Sprite ohne Einheit');
chk(Object.values(E).every(e=>e.f.length===2&&e.f.every(s=>s.length===8&&s.every(r=>r.length===9&&r.every(b=>b&&b.length===7)))),'je Seite 8 Richtungen × 9 Bilder');
chk(PXS.V.he.seiten.every(s=>/^css\/ui-sprites\/[a-z0-9-]+\.png$/.test(s)),'Bildseiten unter css/ui-sprites/ (server.js ASSET)');
chk(pxRichtung(0)===0&&pxRichtung(Math.PI/2)===2&&pxRichtung(Math.PI)===4&&pxRichtung(-Math.PI/2)===6&&pxRichtung(-0.2)===0&&pxRichtung(7*Math.PI/4+0.1)===7,'Richtung aus der Drehung (0 oben, im Uhrzeigersinn)');
chk(pxFrames('hPI',0)===null,'ohne geladenen Atlas: keine Pixel-Bilder (gemalte Figur bleibt)');
chk(pxFrames('bAX',0)===null,'Volk ohne Atlas: keine Pixel-Bilder');
// Kampffolgen der Pixel-Sprites und ruhiger Flügelschlag
const m={px:true,ac:'m',front:true,ranged:false,cr:1,cp:0,ph:0};
const seen=new Set();for(let t=0;t<1000;t+=20)seen.add(guFrame(m,false,t));
chk([8,3,4,7].every(f=>seen.has(f)),'Nahkampf: Deckung, Ausholen, Schlag, Nachschwung');
const s2={px:true,ac:'s',front:true,ranged:true,cr:1,cp:0,ph:0},seen2=new Set();for(let t=0;t<2000;t+=20)seen2.add(guFrame(s2,false,t));
chk([5,7,8].every(f=>seen2.has(f)),'Schützen: Schuss, Nachladen, Anlegen');
const f={fly:true,ac:'h',cp:0,ph:0};let w=0,l=guFrame(f,true,0);for(let t=0;t<4000;t+=10){const g=guFrame(f,true,t);if(g!==l&&g===1)w++;l=g}
chk(w>=2&&w<=4,'Flieger schlagen in 4 s 2–4-mal mit den Flügeln: '+w);
