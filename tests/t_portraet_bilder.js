// Porträts aus fertigen Bildern (inhalt/portraets/, tools/portraet/bilder.py) – Florens, 12.12.: „von Grund auf neu“
{
const chk=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok',m)};
const M=PBILD.m,ks=Object.keys(M),felder=Object.values(M);
chk(PBILD.cols>0&&PBILD.rows>0&&PBILD.px>=32,'Sammelbild hat Maße');
chk(ks.every(k=>CHR[k]),'jedes Bild gehört zu einem Charakter ('+ks.length+')');
chk(new Set(felder).size===felder.length&&felder.every(i=>i>=0&&i<PBILD.cols*PBILD.rows),'Felder eindeutig und im Sammelbild');
// ohne Bild: Generator wie bisher; mit Bild: Ausschnitt aus css/ui/portraets.png
// (seit alle 104 Bilder da sind, nimmt der Test einem Charakter sein Feld vorübergehend weg)
const c=Object.keys(CHR)[0],alt=M[c];delete M[c];
chk(porPic(c,3,3,34)==='','ohne Bild kein Ausschnitt');
chk(/portraets\.png/.test(chSVG(c))===false,'ohne Bild zeigt chSVG den Generator');
M[c]=PBILD.cols+1;const s=chPix(c,3,3,34);
chk(/css\/ui\/portraets\.png/.test(s)&&s.includes(`viewBox="${PBILD.px} ${PBILD.px} ${PBILD.px} ${PBILD.px}"`),'mit Bild zeigt chPix das Feld');
if(alt==null)delete M[c];else M[c]=alt;
}
