/* Autobattler · Porträts aus fertigen Bildern (Florens, 12.12.: „von Grund auf neu gebaut“).
   porPic zeigt das Feld eines Charakters aus css/ui/portraets.png (PBILD, erzeugt von tools/portraet/bilder.py) als
   SVG-Teil; '' ohne Bild – dann zeichnet der Generator (40-chrpix*.js) wie bisher. Aufgerufen von chPix. */
function porPic(c, x, y, w) {
  if (typeof PBILD === 'undefined' || PBILD.m[c] == null) return '';
  const i = PBILD.m[c],
    p = PBILD.px,
    /* kleiner als das Bild: weich verkleinern (pixelated ließe einzelne Pixelreihen fallen), sonst scharf vergrößern */
    ir = w < p ? 'auto' : 'pixelated';
  return `<svg x="${x}" y="${y}" width="${w}" height="${w}" style="width:${w}px;height:${w}px;overflow:hidden;filter:none" viewBox="${(i % PBILD.cols) * p} ${((i / PBILD.cols) | 0) * p} ${p} ${p}"><image href="css/ui/portraets.png" width="${PBILD.cols * p}" height="${PBILD.rows * p}" style="image-rendering:${ir}"/></svg>`;
}
