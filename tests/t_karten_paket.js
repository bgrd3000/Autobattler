/* Karten als Pakete (regKarte in 20-world.js, src/inhalt/biome/karten-*.js): jede Karte bei einer angemeldeten Landschaft */
{
  const chk = (c, m) => console.log((c ? 'ok ' : 'FAIL ') + m);
  const fehlt = (L, was) => chk(!L.length, was + (L.length ? ' – betrifft: ' + L.join(', ') : ''));
  chk(KARTEN.length >= 114, 'Karten angemeldet (' + KARTEN.length + ')');
  chk(KARTEN.every((M, i) => MAPS[i] === M) && MAPS.length === KARTEN.length + 2 * Object.keys(ORTE).length + 2 * SCHAUPLATZ.length, 'MAPS = angemeldete Karten, danach je Ort zwei, dann je Schauplatz einer Geschichte zwei');
  fehlt(SCHAUPLATZ.filter(M => !M.n || !M.d || !M.schau || !BIOME[M.bio || '']).map(M => M.n || '?'), 'jeder Schauplatz hat Name, Beschreibung, Schlüssel und Landschaft');
  fehlt(KARTEN.filter(M => !M.n || !M.d).map(M => M.n || '?'), 'jede Karte hat Name und Kurzbeschreibung');
  fehlt(KARTEN.filter(M => !BIOME[M.bio || '']).map(M => M.n), 'jede Karte liegt in einer angemeldeten Landschaft');
  fehlt(KARTEN.filter(M => M.site).map(M => M.n), 'besondere Karten stehen in ihrem Ort-Paket, nicht bei der Landschaft');
  fehlt(Object.keys(BIOME).filter(b => !KARTEN.some(M => (M.bio || '') === b)), 'jede Landschaft hat mindestens eine Karte');
  const namen = {};
  KARTEN.forEach(M => (namen[M.n + (M.big ? ' (groß)' : '')] = (namen[M.n + (M.big ? ' (groß)' : '')] || 0) + 1));
  fehlt(Object.keys(namen).filter(n => namen[n] > 1), 'kein Kartenname doppelt');
  /* viele Tests bauen auf die ersten Karten (mkMap(0) … mkMap(3)): offenes Grasland */
  chk(MAPS[0].n === 'Die Furt an der Albrin' && [0, 1, 2, 3].every(i => !MAPS[i].bio && !MAPS[i].site && !MAPS[i].big), 'die ersten vier Karten sind die bekannten Grasland-Karten');
}
