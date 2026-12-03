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
/* Verweilen (Florens, 2.12., 19:50: „Wetter + länger bleiben“): Das Heer zieht erst nach zwei, drei Schlachten in eine
   andere Landschaft. BIOSTAY[n] = Zahl der Felder derselben Landschaft in der Kartenwahl, wenn das Heer schon n Schlachten
   in ihr geschlagen hat (S.bioStay, gezählt in der Runde). Danach eins – die übrigen sind Nachbarn. */
const BIOSTAY = [3, 3, 2, 1];
const bioStayN = () => {
  const n = (typeof S !== 'undefined' && S && S.bioStay) || 0;
  return BIOSTAY[Math.min(n, BIOSTAY.length - 1)];
};
function mapRoute(cur, r, nb) {
  const pool = mapPool(r, nb).filter(i => i !== cur),
    shuf = L => L.sort(() => Math.random() - 0.5),
    by = d => shuf(pool.filter(i => bioDist(bioOf(cur), bioOf(i)) === d)),
    same = by(0),
    near = by(1),
    out = [];
  /* erst Felder derselben Landschaft (so viele, wie das Verweilen will), dann Nachbarn; Landschaften nicht doppelt,
     solange es geht */
  for (let k = bioStayN(); k > 0 && same.length; k--) out.push(same.shift());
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
/* Wetter nach Landschaft: Gewichte je Wetter (WX in 20-world). Kein Frost in Wüste und Aschenland, kein Regen in der
   Wüste; im Winter oft Frost, im Moor oft Nebel, in Steppe und Wüste oft Sturm. */
const BIOWX = {
  '': { klar: 40, regen: 20, nebel: 15, sturm: 15, frost: 5 },
  bluete: { klar: 55, regen: 20, nebel: 10, sturm: 10, frost: 0 },
  herbst: { klar: 30, regen: 25, nebel: 25, sturm: 15, frost: 8 },
  heide: { klar: 25, regen: 20, nebel: 35, sturm: 15, frost: 8 },
  winter: { klar: 30, regen: 0, nebel: 20, sturm: 20, frost: 45 },
  steppe: { klar: 50, regen: 10, nebel: 5, sturm: 30, frost: 3 },
  wueste: { klar: 60, regen: 0, nebel: 0, sturm: 40, frost: 0 },
  asche: { klar: 40, regen: 0, nebel: 30, sturm: 30, frost: 0 }
};
{
  const rw0 = rollWx;
  rollWx = function () {
    const m = typeof S !== 'undefined' && S && S.map,
      W = m && MAPS[m.i] ? BIOWX[bioOf(m.i)] || BIOWX[''] : null;
    if (!W) return rw0();
    const k = Object.keys(W).filter(x => WX[x] && W[x] > 0),
      t = k.reduce((a, x) => a + W[x], 0);
    let r = Math.random() * t;
    for (const x of k) if ((r -= W[x]) < 0) return x;
    return 'klar';
  };
}
/* Schlachten in derselben Landschaft zählen (für das Verweilen) */
hookOn('round', () => {
  if (!S || !S.map || !MAPS[S.map.i]) return;
  const b = bioOf(S.map.i);
  S.bioStay = S.bioCur === b ? (S.bioStay || 0) + 1 : 1;
  S.bioCur = b;
});
hookOn('newRun', () => {
  S.bioStay = 0;
  S.bioCur = null;
});
const ROUTETAGS = [],
  /* ROUTEOVR: (i) → HTML oder null; das erste Ergebnis ersetzt alle Schilder des Felds (z. B. Nebel, 33-welt-nebel.js) */
  ROUTEOVR = [],
  routeTag = i => {
    for (const f of ROUTEOVR) {
      const h = f(i);
      if (h != null) return h;
    }
    return ROUTETAGS.map(f => f(i) || '').join('');
  };
/* Landschaft in jeder Karte der Kartenwahl */
ROUTETAGS.push(i => `<span class="sbio">${bioName(bioOf(i))}</span>`);
/* Regeltext (43-rules) */
const bioRules = ul =>
  ul([
    `<b>Der Weg des Feldzugs:</b> Jedes Schlachtfeld liegt in einer Landschaft (${Object.values(BIOM)
      .map(b => b.n)
      .join(', ')}). Nach jeder Schlacht zieht das Heer in dieselbe oder eine benachbarte Landschaft weiter – nie vom Eis direkt in die Wüste. In einer neuen Landschaft bleibt es meist zwei, drei Schlachten: Erst bietet die Kartenwahl nur Felder derselben Landschaft, dann auch Nachbarn. Die Kartenwahl zeigt bei jedem Feld die Landschaft.`,
    `<b>Wetter nach Landschaft:</b> Im Winter friert es oft, im Moor und im Herbst liegt oft Nebel, in Steppe und Wüste weht oft Sturm. In Wüste und Aschenland gibt es keinen Frost, in der Wüste keinen Regen.`,
    `Nachbarn: ${Object.entries(BIOM)
      .map(([k, b]) => `${b.n} – ${b.nb.map(bioName).join(', ')}`)
      .join('; ')}.`
  ]);
