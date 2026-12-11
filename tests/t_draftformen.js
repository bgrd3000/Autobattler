// Draft-Formen (Test, Florens 11.12.): Rochester und Stapel (Winston) – nur Einzelspiel; Doc claude/draft-formen.md
{
const click=(a,v)=>CLICK({target:{closest:()=>({dataset:{a,v}})}});
const chk=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok',m)};
const runde=()=>{click('go','deploy');click('autoP');click('council');click('fight');click('skip');if(S.tab[''])S.tab[''].l=0;click('next');if(S.phase==='route')click('route'+S.ropts[0]);};
chk(DRF.art==='','ohne Adresse und Speicher ist der Schalter aus');
// ── aus: normaler Draft ──
click('restart');click('fac','zw');
chk(!S.dr.f&&S.booster.length===7&&S.picks===14,'aus: normaler Draft (Pack mit 7, 14 Picks)');

// ── Rochester ──
drfSet('roch',false);
click('restart');click('fac','zw');
const n=SEATS();
chk(S.dr.f==='roch'&&S.picks===14,'Rochester: 14 Picks wie sonst');
chk(S.booster.length===2*n&&S.dr.ord.join('')===[0,1,2,3,4,4,3,2,1,0].join(''),'Pack 1: '+2*n+' Steine offen, Reihenfolge hin und zurück ('+S.dr.ord.join('')+')');
const st0=S.stash.length;
renderDraft(true);chk(/class="drfT roch"/.test($('booster').innerHTML)&&/wählt/.test($('booster').innerHTML)&&/Rochester/.test($('picks').textContent),'Anzeige: Tischreihe über dem offenen Pack');
click('boost',0);
renderDraft(true);chk((($('booster').innerHTML.match(/class="dfz[^"]*fertig/g)||[]).length===9),'Anzeige: neun Picks in der Tischreihe eingetragen');
chk(S.booster.length===1&&S.dr.ord[S.dr.pk]===0,'nach deinem Pick wählen alle KI-Heere sichtbar hin und zurück, dann du (1 Stein übrig, '+S.booster.length+')');
chk(S.dr.log.length===9&&S.dr.log[0].s===0&&S.dr.log.slice(1).map(l=>l.s).join('')==='12344321','Tischprotokoll zeigt jeden Pick ('+S.dr.log.map(l=>l.s).join('')+')');
click('boost',0);
chk(S.dr.p===1&&S.dr.packs[0].o===1&&S.dr.ord[0]===1,'Pack 2 öffnet Platz 1, er wählt zuerst');
chk(S.dr.ord[S.dr.pk]===0&&S.dr.pk===4&&S.booster.length===2*n-4,'Platz 1 bis 4 haben gewählt, dann bist du dran');
while(S.picks>0)click('boost',0);
chk(S.step==='build'&&S.stash.length-st0===14,'Rochester: du hast 14 Steine ('+(S.stash.length-st0)+')');
chk(S.ai.every(a=>a.rp.length===14),'jedes KI-Heer 14 Steine: '+S.ai.map(a=>a.rp.length));
// Rest automatisch und weitere Drafts
runde();runde();
chk(S.dr.f==='roch'&&S.picks===14&&S.round===3,'Draft vor Schlacht 3 wieder Rochester');
click('autoD');
chk(S.picks===0&&S.step==='build'&&S.ai.every(a=>a.rp.length===14),'Rest automatisch: Draft fertig, KI je 14');

// ── Stapel ──
drfSet('pile',false);
click('restart');click('fac','he');
chk(S.dr.f==='pile'&&S.dr.st.length===3&&S.dr.st.every(x=>x.length===1)&&S.dr.zug===0,'Stapel: drei Stapel mit je einem Stein, du beginnst');
const tot=S.dr.deck.length+3;
chk(tot===SEATS()*DRP*DRS,'Vorrat so groß wie ein normaler Draft ('+tot+')');
const s1=S.stash.length,d0=S.dr.deck.length;
renderDraft(true);chk(/Stapel 3/.test($('booster').innerHTML)&&/data-a="drfSt"/.test($('booster').innerHTML)&&/data-a="drfBl"/.test($('booster').innerHTML)&&!/Nach deinem Pick gibst/.test($('booster').innerHTML),'Anzeige: drei Stapel mit Nehmen und Liegenlassen');
// Stapel 3 nehmen: Stapel 1 und 2 wachsen
const v3=S.dr.st[2].slice();
pileNimm(2);
chk(S.stash.length-s1===v3.length,'du nimmst den ganzen Stapel 3');
chk(S.dr.log[0].s===0&&S.dr.log[0].wie==='st3','im Protokoll: du, Stapel 3');
chk(S.dr.log.slice(1,n).map(l=>l.s).join('')==='1234','danach ziehen die KI-Heere reihum ('+S.dr.log.slice(1,n).map(l=>l.s).join('')+')');
chk(S.dr.zug===0&&S.dr.deck.length<d0,'dann bist du wieder dran');
renderDraft(true);chk(/Zuletzt am Tisch/.test($('booster').innerHTML),'Anzeige: was die anderen genommen haben');
// liegen lassen: alle wachsen, ein verdeckter Stein
{const L=S.dr.st.map(x=>x.length),s2=S.stash.length,d1=S.dr.deck.length;
 // nur die Wirkung deines Zugs prüfen: die KI zieht danach
 const vor=S.dr.log.length;pileNimm(-1);const mein=S.dr.log[vor];
 chk(mein.s===0&&mein.wie==='blind'&&mein.it.length===1&&S.stash.length-s2===1,'alle liegen lassen: ein verdeckter Stein');}
// Ende
click('autoD');
chk(S.picks===0&&S.step==='build'&&pileLeer(),'Rest automatisch: Vorrat und Stapel leer, Draft fertig');
const ges=S.stash.length-s1+v3.length*0, kis=S.ai.map(a=>a.rp.length);
chk(kis.every(x=>x>0)&&kis.reduce((a,b)=>a+b,0)+(S.stash.length-s1)>=tot-1,'alle Steine verteilt (KI: '+kis+', du: '+(S.stash.length-s1)+')');
runde();
chk(S.picks===0&&S.round===2,'Runde ohne Draft bleibt ohne Draft');
runde();
chk(S.dr.f==='pile'&&S.picks===1,'Draft vor Schlacht 3 wieder mit Stapeln');
// KI-Wahl: nimmt einen wertvollen Stapel, lässt einen schwachen liegen
{const keep=S.dr.st;S.dr.st=[[{type:'st',k:RK[0],q:1}],[...Array(4)].map((_,i)=>({type:'st',k:RK[i],q:3}))];
 chk(pileWahl(it=>it.q)===1,'KI lässt einen schwachen Stapel liegen und nimmt den großen');
 S.dr.st=keep;}
// ── Mehrspieler: immer der normale Draft ──
S.mp={};chk(drfArt()==='','im Mehrspieler keine Draft-Form');delete S.mp;
// ── Spieloptionen ──
setupOpen();
const h=setupPage();
chk(/Draft \(Test\)/.test(h)&&/data-a="suDrf"/.test(h),'Spieloptionen: Schalter „Draft (Test)“');
click('suDrf','roch');chk(DRF.art==='roch','Schalter stellt Rochester');
click('suDrf','');chk(DRF.art==='','Schalter wieder aus');
drfSet('',false);
}
