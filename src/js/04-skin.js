/* Autobattler · Oberfläche wählen. Jede Oberfläche ist eine CSS-Datei über theme.css, aktiv per body-Klasse skin-<k>:
     craft = theme.css allein (craftpix) · cc = skin-cc.css (Canvas Coven, Blau) · mix = skin-mix.css (Schiefer & Gold)
   cc und mix nutzen Grafiken von Canvas Coven (CC BY 4.0) – Namensnennung auf dem Startbildschirm.
   Umschalten gibt es nur im Test-Build (dort ist „mix“ voreingestellt); das Release bleibt bei craftpix, bis entschieden ist.
   Neue Oberfläche: Eintrag in SKINS, css/skin-<k>.css (tools/uikit-cc/mkskin.py) und <link> in index.html. */
const SKINS = {
    craft: { n: 'Stein · craftpix' },
    cc: { n: 'Blaustein · Canvas Coven', credit: 1 },
    mix: { n: 'Schiefer & Gold', credit: 1 }
  },
  SKIN_K = 'kampagne.skin';
const skinGet = () => {
  try {
    const v = localStorage.getItem(SKIN_K);
    if (TESTB && SKINS[v]) return v;
  } catch (e) {
    /* kein Speicher: Voreinstellung */
  }
  return TESTB ? 'mix' : 'craft';
};
function skinApply(v = skinGet()) {
  if (typeof document === 'undefined' || !document.body || !document.body.classList) return;
  for (const k in SKINS) document.body.classList.toggle('skin-' + k, k === v);
}
function skinNext() {
  const K = Object.keys(SKINS),
    v = K[(K.indexOf(skinGet()) + 1) % K.length];
  try {
    localStorage.setItem(SKIN_K, v);
  } catch (e) {
    /* nur für diese Sitzung */
  }
  skinApply(v);
}
/* Startbildschirm: Umschalter (Test-Build) und Namensnennung, solange Canvas-Coven-Grafik zu sehen ist */
const skinFoot = () =>
  (TESTB ? `<button class="btn sm" data-a="stSkin">Oberfläche: ${SKINS[skinGet()].n}</button>` : '') +
  (SKINS[skinGet()].credit
    ? '<small class="credit">Oberfläche: „Blue Stone UI“ und „Stone UI“ von Canvas Coven, CC BY 4.0</small>'
    : '');
skinApply();
