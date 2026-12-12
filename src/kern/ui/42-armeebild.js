/* Autobattler · Armeebilder je Volk (Florens, 12.12.: Midjourney-Bilder, selbst erzeugt; Doc claude/armeebilder.md).
   Je Volk ein Pixelbild 480 × 270 mit 48 eigenen Farben (tools/armeebild/pixeln.py) unter css/ui-armee/<volk>.png –
   der Server liefert es aus (server.js ASSET), das Ein-Datei-Paket bettet es nicht ein.
   Ein Volk meldet sein Bild als Teil „armeebild“ an (inhalt/voelker/alle/armeebilder.js):
     regVolkTeil('zw', { armeebild: { y: 70 } })   y = senkrechter Bildpunkt in %, den der schmale Streifen zeigt
   Zu sehen: Volkswahl (Streifen über jeder Karte, aufgeklappt das ganze Bild; 42-panels.js) und Heeresbuch, Seite Heer.
   Fehlt einem Volk der Teil, bleibt die Stelle leer. Stil: css/stil/16-armeebild.css. */

const armeeBildPfad = f => `css/ui-armee/${f}.png`;

/* art: 'streifen' (schmal, Ausschnitt um y) oder 'voll' (16:9) */
function armeeBildHTML(f, art) {
  const T = (VTEIL.armeebild || {})[f];
  if (!T) return '';
  const y = art === 'voll' ? 50 : T.y == null ? 50 : T.y;
  return `<span class="armb ${art === 'voll' ? 'voll' : 'streifen'}"><img src="${armeeBildPfad(f)}" alt="" width="480" height="270" loading="lazy" decoding="async" style="object-position:50% ${y}%"></span>`;
}
