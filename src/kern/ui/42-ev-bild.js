/* Autobattler · Bilder zu Ereignissen (Florens, 11.12., 22:22: „Ich brauche dazu Bilder, zu dem was passiert.“).
   Doc: claude/story-bilder.md
   Über dem Text eines Ereignisfensters (33-events.js evtModal/evtResModal) steht ein kleines, lebendes Pixelbild der
   Szene: fest 200 × 90 Bildpunkte, per CSS vergrößert (image-rendering: pixelated), gezeichnet im Takt der Burg
   (47-burg.js burgLayer, 14 Bilder/s, Standbild bei „Bewegung reduzieren“).
   Neues Bild = Eintrag in EVBILD (inhalt/ereignisse/bilder/): EVBILD[Karten-id] = { n: Bildtitel, draw(g, W, H, t) }.
   Gemeinsame Bausteine (Himmel, Stadt, Figuren, Münzen …) in evb-motive.js. Karten ohne Eintrag bleiben ohne Bild. */
const EVBILDQ = { w: 200, h: 90 };
const EVBILD = {};
/* Bild zur Karte des offenen Fensters (Ereignis oder Ergebnis) */
const evbId = () => (typeof S !== 'undefined' && S ? (S.evt && S.evt.id) || (S.evRes && S.evRes.id) : null),
  evbVon = id => (id && EVBILD[id]) || null,
  evbTag = id => (evbVon(id) ? `<canvas class="evbild" width="${EVBILDQ.w}" height="${EVBILDQ.h}" aria-hidden="true" title="${EVBILD[id].n || ''}"></canvas>` : '');
/* Leinwand gleich unter die Zeile „Ereignis · …“ setzen */
const evbRein = (html, id) => (evbVon(id) ? html.replace(/(<p class="rkick">[\s\S]*?<\/p>)/, `$1${evbTag(id)}`) : html);
{
  evtModal = huelle('evtModal', evtModal, function (weiter) {
    return evbRein(weiter.apply(this, arguments), S.evt && S.evt.id);
  });
  evtResModal = huelle('evtResModal', evtResModal, function (weiter) {
    return evbRein(weiter.apply(this, arguments), S.evRes && S.evRes.id);
  });
}
/* Zeichen-Ebene: nur solange ein Fenster mit Bild offen ist */
const evbCv = () => {
  if (typeof document === 'undefined' || !document.querySelector) return null;
  const c = document.querySelector('#evtM.on canvas.evbild');
  return c && evbVon(evbId()) && c.offsetParent ? c : null;
};
if (typeof burgLayer === 'function')
  burgLayer({
    cv: evbCv,
    /* feste Bildgröße: so viele Bildschirmpunkte je Pixel, wie die Leinwand breit ist */
    px: cw => cw / EVBILDQ.w,
    draw(g, W, H, t) {
      const B = evbVon(evbId());
      if (!B) return;
      g.clearRect(0, 0, W, H);
      try {
        B.draw(g, W, H, t);
      } catch (e) {
        /* Schmuck darf das Spiel nie aufhalten */
      }
    },
    ev: []
  });
hookOn('render', () => {
  if (evbVon(evbId()) && typeof burgKick === 'function') burgKick();
});
