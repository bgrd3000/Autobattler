// KI im Endlos-Feldzug: klüger bauen, Druck ab Schlacht 3 (seit 11.12., Rogue-like-Kurve; vorher 8) (33-ai-endlos.js, claude/ki-endlos.md)
const click=(a,v)=>CLICK({target:{closest:()=>({dataset:{a,v}})}});
const chk=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok',m)};
chk(AIX.smart===1&&aiPress(2)===null,'klug bauen an, kein Druck vor Schlacht 3');
const P3=aiPress(3),P6=aiPress(6),P12=aiPress(12);
chk(P3.hpP===8&&P3.atk===0&&!P3.ld&&P6.hpP===32&&P6.atk===1&&P6.ld===1&&P12.hpP===80&&P12.atk===3,'Druck wächst: 3 → +8 %, 6 → +32 % +1 Angriff +1 Mut, 12 → +80 % +3 Angriff');
chk(aiKeep({},10)===16&&aiKeep({smart:0},10)===13&&aiComboP({},0.2)===1&&aiComboP({smart:0},0.2)===0.2,'Reserve und Kombinieren: klug gegen alt');
click('restart');click('fac','zw');
// Bonus nur für KI-Regimenter, nur im Endlos-Feldzug, nach aktueller Schlacht
const ai=S.ai[0];click('autoD');
chk(ai.army.filter(u=>!isK(u)).every(u=>u.kip===1)&&S.units.every(u=>!u.kip),'KI-Heer markiert, eigenes Heer nicht');
const u=ai.army.find(u=>!isK(u)),b0=bu(u,1);S.round=6;const b1=bu(u,1);
chk(Math.abs(b1.max/b0.max-1.32)<0.03&&b1.atk===b0.atk+1,'Schlacht 6: KI-Regiment +32 % LP, +1 Angriff ('+b0.max+' → '+b1.max+')');
chk(/Feinde \+32 %/.test(roundTxt())&&/Die Feinde werden stärker/.test(rankHTML()),'Kopfzeile zeigt den Druck: '+roundTxt());
const mine=S.units[0],m0=bu(mine,0);chk(bu(mine,0).max===m0.max&&!mine.kip,'eigenes Regiment ohne Bonus');
S.cfg.nb=8;chk(aiPressNow()===null&&bu(u,1).max===b0.max,'feste Länge (alte Partie): kein Druck');S.cfg.nb=0;
// klug: viele Runden ohne Fehler, KI behält Reserve über Feld + 3
for(let r=0;r<10&&S.phase!=='over';r++){if(S.picks>0)click('autoD');click('go','deploy');click('autoP');click('fight');click('skip');if(S.tab[''])S.tab[''].l=0;click('next');if(S.phase==='route')click('route0');}
chk(S.round>=11&&S.ai.every(a=>a.units.length<=aiKeep(a,cap())),'11 Schlachten mit kluger KI ohne Fehler, Reserve höchstens Feld + '+AIX.keep);
