// KI im Endlos-Feldzug: klüger bauen, Druck ab Schlacht 8 (33-ai-endlos.js, claude/ki-endlos.md)
const click=(a,v)=>CLICK({target:{closest:()=>({dataset:{a,v}})}});
const chk=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok',m)};
chk(AIX.smart===1&&aiPress(7)===null,'klug bauen an, kein Druck vor Schlacht 8');
const P8=aiPress(8),P12=aiPress(12),P20=aiPress(20);
chk(P8.hpP===4&&P8.atk===0&&P12.hpP===20&&P12.atk===1&&P12.ld===1&&P20.hpP===52&&P20.atk===3,'Druck wächst: 8 → +4 %, 12 → +20 % +1 Angriff +1 Mut, 20 → +52 % +3 Angriff');
chk(aiKeep({},10)===16&&aiKeep({smart:0},10)===13&&aiComboP({},0.2)===1&&aiComboP({smart:0},0.2)===0.2,'Reserve und Kombinieren: klug gegen alt');
click('restart');click('fac','zw');
// Bonus nur für KI-Regimenter, nur im Endlos-Feldzug, nach aktueller Schlacht
const ai=S.ai[0];click('autoD');
chk(ai.army.filter(u=>!isK(u)).every(u=>u.kip===1)&&S.units.every(u=>!u.kip),'KI-Heer markiert, eigenes Heer nicht');
const u=ai.army.find(u=>!isK(u)),b0=bu(u,1);S.round=12;const b1=bu(u,1);
chk(Math.abs(b1.max/b0.max-1.2)<0.03&&b1.atk===b0.atk+1,'Schlacht 12: KI-Regiment +20 % LP, +1 Angriff ('+b0.max+' → '+b1.max+')');
chk(/Feinde \+20 %/.test(roundTxt())&&/Die Feinde werden stärker/.test(rankHTML()),'Kopfzeile zeigt den Druck: '+roundTxt());
const mine=S.units[0],m0=bu(mine,0);chk(bu(mine,0).max===m0.max&&!mine.kip,'eigenes Regiment ohne Bonus');
S.cfg.nb=8;chk(aiPressNow()===null&&bu(u,1).max===b0.max,'feste Länge (alte Partie): kein Druck');S.cfg.nb=0;
// klug: viele Runden ohne Fehler, KI behält Reserve über Feld + 3
for(let r=0;r<10&&S.phase!=='over';r++){if(S.picks>0)click('autoD');click('go','deploy');click('autoP');click('fight');click('skip');if(S.tab[''])S.tab[''].l=0;click('next');if(S.phase==='route')click('route0');}
chk(S.round>=11&&S.ai.every(a=>a.units.length<=aiKeep(a,cap())),'11 Schlachten mit kluger KI ohne Fehler, Reserve höchstens Feld + '+AIX.keep);
