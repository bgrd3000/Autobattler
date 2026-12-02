/* Autobattler · Landschaften auf dem Feldzug (Florens, 2.12.): Die Kartenwahl folgt den Landschaften (MAPS[i].bio).
   Das Heer zieht von einer Landschaft in dieselbe oder eine benachbarte – nie von Eis direkt in die Wüste.
   BIOM: Name und Nachbarn je Landschaft ('' = gemäßigtes Land, Karten ohne bio). Die Nachbarschaft ist beidseitig.
   mapRoute(cur, r, nb) liefert die drei Felder der Kartenwahl: möglichst eines in derselben Landschaft, die übrigen
   in Nachbarlandschaften; reicht das nicht (z. B. wenige große Felder im letzten Drittel), zuerst passende Felder der
   anderen Größe, dann zwei Schritte weit, erst danach beliebig. routeTag(i) sammelt die Schilder der Kartenwahl (ROUTETAGS, z. B. Helden, Schatzkarte). */
const BIOM = {
  '': { n: 'Grünland', nb: ['herbst', 'heide', 'steppe', 'bluete'] },
  bluete: { n: 'Blütenland', nb: ['', 'steppe'] },
  herbst: { n: 'Herbstland', nb: ['', 'heide', 'winter'] },
  heide: { n: 'Heide und Moor', nb: ['', 'herbst', 'winter'] },
  winter: { n: 'Winterland', nb: ['herbst', 'heide'] },
  steppe: { n: 'Steppe', nb: ['', 'bluete', 'wueste'] },
  wueste: { n: 'Wüste', nb: ['steppe', 'asche'] },
  asche: { n: 'Aschenland', nb: ['wueste'] }
};
const bioOf = i => (MAPS[i] && MAPS[i].bio) || '',
  bioName = b => (BIOM[b] ? BIOM[b].n : BIOM[''].n),
  /* Abstand zweier Landschaften in Schritten (0 = gleich, 1 = Nachbar, …) */
  bioDist = (a, b) => {
    a = BIOM[a] ? a : '';
    b = BIOM[b] ? b : '';
    if (a === b) return 0;
    let seen = new Set([a]),
      ring = [a];
    for (let d = 1; d < 8; d++) {
      const nx = [];
      for (const x of ring)
        for (const y of BIOM[x].nb)
          if (!seen.has(y)) {
            if (y === b) return d;
            seen.add(y);
            nx.push(y);
          }
      ring = nx;
    }
    return 9;
  },
  /* darf das Heer von Karte a direkt auf Karte b ziehen? */
  bioOk = (a, b) => bioDist(bioOf(a), bioOf(b)) <= 1;
function mapRoute(cur, r, nb) {
  const pool = mapPool(r, nb).filter(i => i !== cur),
    shuf = L => L.sort(() => Math.random() - 0.5),
    by = d => shuf(pool.filter(i => bioDist(bioOf(cur), bioOf(i)) === d)),
    same = by(0),
    near = by(1),
    out = [];
  /* möglichst ein Feld in derselben Landschaft, dann Nachbarn; Landschaften nicht doppelt, solange es geht */
  if (same.length) out.push(same.shift());
  const seenB = new Set(out.map(bioOf));
  for (const i of near) if (out.length < 3 && !seenB.has(bioOf(i))) out.push(i), seenB.add(bioOf(i));
  for (const i of [...near, ...same]) if (out.length < 3 && !out.includes(i)) out.push(i);
  /* zu wenige passende Felder in der richtigen Größe (große Felder gibt es nicht in jeder Landschaft): lieber ein
     passendes Feld der anderen Größe als ein Sprung über mehrere Landschaften */
  const other = shuf(MAPS.map((_, i) => i).filter(i => !MAPS[i].site && i !== cur && !pool.includes(i) && bioDist(bioOf(cur), bioOf(i)) <= 1));
  for (const i of other) if (out.length < 3 && !out.includes(i)) out.push(i);
  for (const d of [2, 3, 4, 9]) for (const i of by(d)) if (out.length < 3 && !out.includes(i)) out.push(i);
  return out;
}
const ROUTETAGS = [],
  routeTag = i => ROUTETAGS.map(f => f(i) || '').join('');
/* Landschaft in jeder Karte der Kartenwahl */
ROUTETAGS.push(i => `<span class="sbio">${bioName(bioOf(i))}</span>`);
/* Regeltext (43-rules) */
const bioRules = ul =>
  ul([
    `<b>Der Weg des Feldzugs:</b> Jedes Schlachtfeld liegt in einer Landschaft (${Object.values(BIOM)
      .map(b => b.n)
      .join(', ')}). Nach jeder Schlacht zieht das Heer in dieselbe oder eine benachbarte Landschaft weiter – nie vom Eis direkt in die Wüste. Die Kartenwahl zeigt bei jedem Feld die Landschaft.`,
    `Nachbarn: ${Object.entries(BIOM)
      .map(([k, b]) => `${b.n} – ${b.nb.map(bioName).join(', ')}`)
      .join('; ')}.`
  ]);
