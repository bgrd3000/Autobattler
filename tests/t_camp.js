const click=(a,v)=>CLICK({target:{closest:()=>({dataset:{a,v}})}});
const chk=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok',m)};
click('restart');click('fac','zw');
chk(S.ai.length===4&&new Set(S.ai.map(a=>a.fac)).size===4&&!S.ai.some(a=>a.fac==='zw'),'4 KI-Heere, je ein anderes Volk');
chk(S.picks===14&&S.booster.length===7,'14 Picks, Pack mit 7');
chk(giveTo()===seatN(1)&&getFrom()===seatN(4),'Pack 1: gibst an '+giveTo()+', bekommst von '+getFrom());
const st0=S.stash.length, ai0=S.ai.map(a=>a.stash.length);
const firstPack=S.booster; click('boost',0); click('boost',0);
chk(S.booster.o===3,'nach 2 Picks liegt das Pack von Platz 3 bei dir (von rechts nach links weitergegeben)');
for(let i=0;i<5;i++)click('boost',0);
chk(S.dr.p===1&&getFrom()===seatN(1),'Pack 2 kommt von '+getFrom());
while(S.picks>0)click('boost',0);
chk(S.stash.length-st0===14,'du hast 14 Steine bekommen');
chk(S.ai.every(a=>a.rp.length===14),'jedes KI-Heer 14 Steine: '+S.ai.map(a=>a.rp.length));
// Schlachten-Schleife
const seen=[], maps=[], drafts=[];
for(let r=0;r<8&&S.phase!=='over';r++){
  drafts.push(S.picks>0);
  if(S.round>1)chk(S.step===(S.picks>0?'draft':'build')&&(S.picks>0||!!S.enemy),'Runde '+S.round+(S.picks>0?': Draft':': kein Draft, Gegner steht'));
  if(S.picks>0)click('autoD');
  seen.push(S.opp.fac);maps.push(S.map.i);
  click('go','deploy');click('autoP');click('council');click('fight');click('skip');click('next');
  if(S.phase==='route'){chk(S.ropts.length===3&&!S.ropts.includes(S.map.i),'Gelände-Wahl ohne aktuelles');
    chk(/Rangliste/.test($('status').innerHTML),'Rangliste angezeigt');click('route'+S.ropts[0]);}
}
chk(new Set(seen.slice(0,4)).size===4&&seen[4]===seen[0],'Gegner reihum: '+seen.join(','));
chk(drafts.slice(1).join()===[false,true,false,true,false,true,false].slice(0,drafts.length-1).join(),'Draft vor Schlacht 3,5,7 (1 schon oben): '+drafts.join());
chk(S.phase==='over'&&S.round===8,'Feldzug endet nach 8 Schlachten (Runde '+S.round+', '+S.phase+')');
chk(typeof S.won==='boolean','Feldzugsieg nach Rangliste bestimmt: '+S.won);
chk(maps.every((m,i)=>!i||m!==maps[i-1]),'jede Schlacht anderes Gelände: '+maps.join(','));
const tot=Object.values(S.tab).reduce((a,t)=>a+t.w+t.d+t.l,0);
chk(tot===S.round*4,'Rangliste: je Schlacht 2 Kämpfe ('+tot+')');
console.log(JSON.stringify(S.tab));
// Charaktere: automatisch gewählte Steine
click('restart');click('fac','zw');click('autoD');
const cc=Object.keys(CHR).find(c=>CHR[c].fac==='zw');S.stash=CHR[cc].need.map(k=>({type:'st',k,q:2})).concat([{type:'st',k:'h',q:1}]);
chk(chAuto(cc,1)&&chAuto(cc,2)&&!chAuto(cc,3),'Stufe 1 und 2 möglich, 3 nicht');
click('recruit',cc+'|2');chk(S.chr.some(ch=>ch.c===cc&&ch.lv===2)&&S.stash.length===0,'Anwerben per Tipp: Stufe 2, Steine verbraucht');
