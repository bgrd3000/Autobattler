// Neue Landschaften Sumpf, Totes Land, Dschungel; Steppe und Blütenland aufgestockt (Florens 5.12., Ideenliste Prio 11)
const chk = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1; } else console.log('ok', m); };
const NEU = ['sumpf', 'totes', 'dschungel'];
chk(NEU.every(k => BIOME[k] && BIO[k] && BION[k] && BIOWX[k] && BIOME[k].baeume && BIOME[k].tier), 'drei neue Landschaften mit Farben, Wetter, Bäumen, Kleintier');
chk(NEU.every(k => Object.values(BIOWX[k]).reduce((a, b) => a + b, 0) > 0), 'Wetter-Gewichte gesetzt');
const nb = k => new Set([...(BIOM[k].nb || []), ...Object.keys(BIOM).filter(j => (BIOM[j].nb || []).includes(k))]);
chk(nb('sumpf').has('heide') && nb('sumpf').has('') && nb('totes').has('asche') && nb('totes').has('winter') && nb('dschungel').has('steppe') && nb('dschungel').has('wueste') && nb('dschungel').has('bluete'), 'Nachbarn wie gewählt (beidseitig)');
const N = {};
MAPS.forEach((M, i) => { if (M.site) return; const b = bioOf(i) || ''; N[b] = (N[b] || 0) + 1; });
chk(['sumpf', 'totes', 'dschungel', 'steppe', 'bluete'].every(k => N[k] >= 15), 'je mindestens 15 Karten: ' + ['sumpf', 'totes', 'dschungel', 'steppe', 'bluete'].map(k => k + ' ' + N[k]).join(', '));
const C = {};
MAPS.forEach(M => { if (!M.big || !MAPS.some(o => o !== M && o.n === M.n)) C[M.n] = (C[M.n] || 0) + 1; });
chk(Object.values(C).every(v => v === 1), 'Kartennamen eindeutig');
const tiere = new Set(Object.values(BIOME).map(P => P.tier).filter(Boolean));
chk([...tiere].every(k => ['hase', 'schaf', 'fuchs', 'echse'].includes(k) || (KLEINT[k] && typeof KLEINT[k].draw === 'function')), 'jedes Kleintier hat Gang und Zeichnung: ' + [...tiere].join(', '));
chk(['frosch', 'kraehe', 'affe'].every(k => KLEINT[k]), 'Frösche, Krähen, Affen');
// Lager trocken und frei, auf allen neuen Karten
const neuI = MAPS.map((M, i) => i).filter(i => !MAPS[i].site && NEU.includes(bioOf(i)));
let bad = [];
for (const i of neuI) {
  const m = mkMap(i), R = baked(m, false);
  for (const [cx, cy] of [[GW / 2, GH * 0.05], [GW / 2, GH * 0.95]]) {
    const k = Math.floor(cy) * GW + Math.floor(cx);
    if (R.dep[k] > 0.05 || [TC.swamp, TC.lava].includes(R.ter[k])) bad.push(MAPS[i].n);
  }
}
chk(neuI.length === 45 && !bad.length, 'Lager auf allen 45 neuen Karten trocken und fest' + (bad.length ? ': ' + bad.join(', ') : ''));
// eine Schlacht je neuer Landschaft
let err = '';
for (const b of NEU) {
  const i = neuI.find(j => bioOf(j) === b);
  try {
    const A = Object.keys(U).filter(t => U[t].fac === 'zw' && !U[t].king && !U[t].cre && !U[t].rare).slice(0, 4).map(t => mk(t, ''));
    const B = Object.keys(U).filter(t => U[t].fac === 'or' && !U[t].king && !U[t].cre && !U[t].rare).slice(0, 4).map(t => mk(t, ''));
    const m = mkMap(i); place(A, 0, m); place(B, 1, m);
    const r = simulate(A, B, true, null, null, { map: m, w: 'klar' });
    if (!r.out) err += b + ' ohne Ergebnis; ';
  } catch (e) { err += b + ': ' + e.message + '; '; }
}
chk(!err, 'Schlachten auf Sumpf, Totem Land, Dschungel laufen' + (err ? ' – ' + err : ''));
