/* Autobattler · Test „Karten 4×“ (Florens, 11.12.: „Ich würde gerne größere Karten testen.“ – „4x so groß,
   Startzone bleibt ähnlich“). Doc: claude/karten-4x.md.
   Ein Schalter in den Spieloptionen (47-setup.js) oder ?karte4=1 / ?karte4=0 in der Adresse. Ist er an:
   - wird jede Schlacht auf einer großen Karte geschlagen (lateBattle, 20-world.js),
   - haben große Karten vierfache Fläche, 240 × 300 statt 170 × 212 (mapWH/mapK). Das Gelände liegt weiter auseinander,
     jedes Stück bleibt so groß wie bisher (mapSpread, mapScale in 20-karten.js) – mehr freies Feld dazwischen,
   - bleiben Aufstellung und Lager so tief wie auf normalen Karten (frameDims, 20-world.js),
   - darf die Schlacht länger dauern (KGR.sim, 21-simulation.js) und die Kamera weiter zoomen (KGR.cam).
   Ist er aus, ist alles bitgleich wie vorher. Gemerkt in localStorage (KGR.mem). Mehrspieler: nur, wenn beide ihn
   gleich gestellt haben – darum dort nicht anbieten. */
const KGR = {
  an: false,
  /* Seitenfaktor gegenüber normalen Karten (2 → vierfache Fläche) */
  k: 2,
  /* Tiefe der Aufstellungszone und Abstand der Lagerlinie vom eigenen Rand (normal: 150 − 102 und 150 − 129) */
  zone: 48,
  lager: 21,
  /* Schlacht: höchstens so viele Takte (je 0,5 s), Abbruch bei Stillstand frühestens nach t0 Sekunden */
  sim: { takte: 1200, t0: 150 },
  /* größter Zoom in Schlacht und Aufstellung (normal 3,5 bzw. 3) */
  cam: 6,
  mem: 'kampagne.karte4'
};
/* Schalter umlegen (zur Laufzeit; nutzt MAPS, BASE, mapScale aus späteren Modulen): große Karten neu spreizen,
   Zwischenspeicher leeren, merken (Mehrspieler schaltet nur für die Sitzung ab: merken = false) */
function kgrSet(an, merken = true) {
  an = !!an;
  if (KGR.an === an) return;
  KGR.an = an;
  for (const M of MAPS) {
    if (!M.big || !M._roh) continue;
    const R = JSON.parse(M._roh);
    for (const k of ['forest', 'swamp', 'rubble', 'ruins', 'village', 'lava', 'ash', 'fields', 'hedges', 'hills', 'marks', 'lakes', 'rivers'])
      if (k in R) M[k] = R[k];
    mapScale(M);
  }
  for (const k in BASE) delete BASE[k];
  if (typeof paintKey !== 'undefined') paintKey = '';
  /* Maße neu setzen (mapDims vergleicht nur mit den alten Maßen) */
  GWD = GHD = 0;
  mapDims(typeof S !== 'undefined' && S && S.map ? S.map : { i: -1 });
  if (GWD === 0) (GWD = 120), (GHD = 150), frameDims(LATF.on);
  if (merken)
    try {
      localStorage.setItem(KGR.mem, an ? '1' : '0');
    } catch (e) {}
}
/* beim Laden: Adresse vor gemerktem Wert */
(function kgrLaden() {
  let v = null;
  try {
    const q = typeof location !== 'undefined' && location.search ? new URLSearchParams(location.search).get('karte4') : null;
    v = q != null ? q !== '0' : localStorage.getItem(KGR.mem) === '1';
    if (q != null) localStorage.setItem(KGR.mem, v ? '1' : '0');
  } catch (e) {}
  /* nur merken: lädt vor 20-world.js/20-karten.js, die großen Karten werden danach gleich richtig gespreizt */
  KGR.an = TESTORT && !!v;
})();
