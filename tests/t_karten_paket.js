/* Karten als Pakete (regKarte in 20-world.js, src/inhalt/biome/karten-*.js): feste, lückenlose Nummern; jede Karte
   bei einer angemeldeten Landschaft */
{
  const chk = (c, m) => console.log((c ? 'ok ' : 'FAIL ') + m);
  const fehlt = (L, was) => chk(!L.length, was + (L.length ? ' – betrifft: ' + L.join(', ') : ''));
  const NR = Object.keys(KARTEN).map(Number);
  chk(NR.length >= 114, 'Karten angemeldet (' + NR.length + '); nächste freie Nummer für eine neue Karte oder einen neuen Ort: ' + MAPS.length);
  fehlt(MAPS.map((m, i) => (m ? null : i)).filter(i => i !== null), 'MAPS ist lückenlos');
  fehlt(NR.filter(i => MAPS[i] !== KARTEN[i]), 'jede Karte steht an ihrem Platz');
  fehlt(NR.filter(i => !KARTEN[i].n || !KARTEN[i].d).map(i => i + ' ' + (KARTEN[i].n || '?')), 'jede Karte hat Name und Kurzbeschreibung');
  fehlt(NR.filter(i => !BIOME[KARTEN[i].bio || '']).map(i => i + ' ' + KARTEN[i].n), 'jede Karte liegt in einer angemeldeten Landschaft');
  fehlt(NR.filter(i => KARTEN[i].site).map(i => i + ' ' + KARTEN[i].n), 'besondere Karten stehen in ihrem Ort-Paket, nicht bei der Landschaft');
  fehlt(Object.keys(BIOME).filter(b => !NR.some(i => (KARTEN[i].bio || '') === b)), 'jede Landschaft hat mindestens eine Karte');
  const namen = {};
  MAPS.forEach(m => m && !m.site && (namen[m.n + (m.big ? ' (groß)' : '')] = (namen[m.n + (m.big ? ' (groß)' : '')] || 0) + 1));
  fehlt(Object.keys(namen).filter(n => namen[n] > 1), 'kein Kartenname doppelt');
  /* Spielstände nennen Karten nach Nummer: Stichproben, die sich nie ändern dürfen */
  chk(MAPS[0].n === 'Furt am Weißen Fluss' && MAPS[114].site === 'sword' && MAPS[119].site === 'sword' && MAPS[124].site === 'quelle' && MAPS[163].site === 'obsidian', 'bekannte Nummern unverändert (0, 114, 119, 124, 163)');
}
