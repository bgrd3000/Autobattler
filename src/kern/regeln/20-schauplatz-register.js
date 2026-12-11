/* Autobattler · Schauplätze der Geschichten und eigene Wahrzeichen (Hauptstory, Florens 11.12.: „Die Auswahl der
   Schlachtfelder muss zur Geschichte passen.“ / „Eventuell neue Schlachtfelder bauen, die passen“).
     regSchauplatz(M)        Schlachtfeld einer Geschichte (Felder wie regKarte, dazu schau: Schlüssel). Es kommt nie in die
                             gewöhnliche Auswahl (site: 'saga'); die Geschichte ruft es über seinen Schlüssel auf
                             (schauIndex). 20-karten.js hängt die Schauplätze samt großer Fassung hinter alle anderen Karten,
                             damit die Plätze der bisherigen Karten gleich bleiben.
     regWahrzeichen(k, W)    neues Wahrzeichen für marks: [k, x, y, z, Drehung°, zy]
                               ter(u, v, rr, z, zy)  Geländeart an dieser Stelle (TC.*) oder undefined; u/v in der Drehung,
                                                     zy = zweite Halbachse rechteckiger Bausteine (fehlt meist)
                               draw(z, H, zy)        Bild in Draufsicht, H = Zeichenhilfen aus paintMarks (41-board-gelaende.js)
                               aura: false           ohne leuchtenden Schein (39-gfx-life.js) – für gewöhnliche Bauten
                               eigen: true           bringt seine Häuser selbst mit: auf seinem Dorf-Gelände keine
                                                     Dorfhäuser, Wimpel und Leute (wahrzEigen, townPlan in 41-board-details.js)
   Inhalt: src/inhalt/schauplaetze/. */
const SCHAUPLATZ = [],
  WAHRZ = {};
function regSchauplatz(M) {
  SCHAUPLATZ.push({ site: 'saga', ...M });
}
function regWahrzeichen(k, W) {
  WAHRZ[k] = W;
}
/* Zellen unter Wahrzeichen mit eigen: true (1 = belegt), je gebackenem Gelände einmal berechnet */
function wahrzEigen(R) {
  if (R._eigen && R._eigen.length === GW * GH) return R._eigen;
  const E = new Uint8Array(GW * GH);
  for (const [k, x, y, z, rot, mf, zy] of R.marks || []) {
    const W = WAHRZ[k];
    if (!W || !W.eigen || !W.ter) continue;
    const r = Math.hypot(z, zy || z) + 1,
      co = Math.cos(((rot || 0) * Math.PI) / 180),
      si = Math.sin(((rot || 0) * Math.PI) / 180);
    for (let cy = Math.max(0, Math.floor(y - r)); cy < Math.min(GH, Math.ceil(y + r)); cy++)
      for (let cx = Math.max(0, Math.floor(x - r)); cx < Math.min(GW, Math.ceil(x + r)); cx++) {
        const dx = cx + 0.5 - x,
          dy = cy + 0.5 - y,
          u = dx * co + dy * si,
          v = -dx * si + dy * co;
        if (W.ter(mf ? -u : u, v, Math.hypot(dx, dy), z, zy) !== undefined) E[cy * GW + cx] = 1;
      }
  }
  /* nicht aufzählbar: gedrehte Kopien des Geländes (rotR) übernehmen die Maske nicht */
  Object.defineProperty(R, '_eigen', { value: E, writable: true, configurable: true, enumerable: false });
  return E;
}
/* MAPS-Platz eines Schauplatzes; big = große Fassung fürs letzte Drittel des Feldzugs */
const schauIndex = (k, big) => MAPS.findIndex(M => M.schau === k && !!M.big === !!big);
