// Porträts aus fertigen Bildern (inhalt/portraets/, tools/portraet/bilder.py) – Florens, 12.12.: „von Grund auf neu“
{
const chk=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok',m)};
const M=PBILD.m,ks=Object.keys(M),felder=Object.values(M);
chk(PBILD.cols>0&&PBILD.rows>0&&PBILD.px>=32,'Sammelbild hat Maße');
const nlK=k=>`nl:${k.slice(0,2)}:${k.slice(2)}`;
chk(ks.every(k=>CHR[k]||NLEAD[nlK(k)]),'jedes Bild gehört zu einem Charakter oder Anführer eines neutralen Heeres ('+ks.length+')');
chk(new Set(felder).size===felder.length&&felder.every(i=>i>=0&&i<PBILD.cols*PBILD.rows),'Felder eindeutig und im Sammelbild');
// ohne Bild: Generator wie bisher; mit Bild: Ausschnitt aus css/ui/portraets.png
// (seit alle 104 Bilder da sind, nimmt der Test einem Charakter sein Feld vorübergehend weg)
const c=Object.keys(CHR)[0],alt=M[c];delete M[c];
chk(porPic(c,3,3,34)==='','ohne Bild kein Ausschnitt');
chk(/portraets\.png/.test(chSVG(c))===false,'ohne Bild zeigt chSVG den Generator');
M[c]=PBILD.cols+1;const s=chPix(c,3,3,34);
chk(/css\/ui\/portraets\.png/.test(s)&&s.includes(`viewBox="${PBILD.px} ${PBILD.px} ${PBILD.px} ${PBILD.px}"`),'mit Bild zeigt chPix das Feld');
if(alt==null)delete M[c];else M[c]=alt;
// Anführer neutraler Heere ('nl:nb:0' → Bild nb0): ohne Bild Generator, mit Bild das Feld
{
const k=Object.keys(NLEAD)[0],b=neuBildK(k),alt=M[b];delete M[b];
chk(!/portraets\.png/.test(neuPor(k)),'Anführer ohne Bild: kein Feld aus dem Sammelbild');
M[b]=PBILD.cols+1;const t=neuPor(k);
chk(/^<svg class="neupor"/.test(t)&&t.includes(`viewBox="${PBILD.px} ${PBILD.px} ${PBILD.px} ${PBILD.px}"`),'Anführer mit Bild zeigt sein Feld');
if(alt==null)delete M[b];else M[b]=alt;
}
}
