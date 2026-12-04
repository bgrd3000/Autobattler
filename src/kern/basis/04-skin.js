/* Autobattler · Oberfläche. Seit 2.12. (Florens) gibt es nur noch EIN Schema: „Schiefer & Gold“ –
   css/skin-mix.css über theme.css, aktiv per body-Klasse skin-mix (Test-Build und Release gleich).
   Die früheren Schemata „Stein · craftpix“ (theme.css allein) und „Blaustein“ (skin-cc.css) samt Umschalter sind entfallen;
   eine alte Auswahl im Browser-Speicher (kampagne.skin) wird nicht mehr gelesen.
   Die Grafiken stammen von Canvas Coven (CC BY 4.0) – Namensnennung auf dem Startbildschirm und in den Regeln. */
const SKIN = 'mix';
function skinApply() {
  if (typeof document === 'undefined' || !document.body || !document.body.classList) return;
  document.body.classList.add('skin-' + SKIN);
}
/* Startbildschirm: Namensnennung */
const skinFoot = () => '<small class="credit">Oberfläche: „Blue Stone UI“ und „Stone UI“ von Canvas Coven, CC BY 4.0</small>';
skinApply();
