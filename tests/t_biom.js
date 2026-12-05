/* Landschaften als Pakete (20-biom-register.js, src/inhalt/biome/biom-*.js): jede Landschaft vollständig und stimmig */
{
  const chk = (c, m) => console.log((c ? 'ok ' : 'FAIL ') + m);
  const BKEYS = Object.keys(BIOME);
  chk(BKEYS.length >= 8 && BKEYS.includes(''), 'Landschaften angemeldet (' + BKEYS.length + '), Grünland dabei');
  chk([...new Set(MAPS.map(m => m.bio || ''))].every(b => BIOME[b]), 'jede Landschaft der Karten ist angemeldet');
  chk(BKEYS.every(k => BIOME[k].n && BIOME[k].kurz), 'jede hat Namen und kurzen Namen');
  chk(BKEYS.every(k => (BIOME[k].nb || []).every(n => BIOME[n] && BIOME[n].nb.includes(k))), 'Nachbarn gibt es, und die Nachbarschaft gilt beidseitig');
  chk(BKEYS.every(k => BIOME[k].nb.length), 'keine Landschaft ohne Nachbarn (sonst käme der Feldzug nie hin)');
  chk(BKEYS.every(k => BIOME[k].wetter && Object.keys(BIOME[k].wetter).every(w => WX[w]) && Object.values(BIOME[k].wetter).some(v => v > 0)), 'Wetter: bekannte Wetterlagen, mindestens eine möglich');
  chk(BKEYS.every(k => { const f = BIOME[k].farben; return f && ['g', 'h', 'f', 'tr', 'tu', 'fl', 'w'].every(x => f[x]); }), 'Farbwelt vollständig (g, h, f, tr, tu, fl, w)');
  chk(BKEYS.every(k => { const b = BIOME[k].beute; return b && b.raw.every(r => RES[r]) && RES[b.el] && RES[b.sel]; }), 'Beute: Rohstoffe und Steine gibt es');
  chk(BKEYS.every(k => BIOME[k].neutrale && BIOME[k].baeume && BIOME[k].baeume.length), 'neutrale Heere und Baumarten eingetragen');
  chk(Object.keys(BIO).length === BKEYS.length && BIO.gras && Object.keys(BIOM).length === BKEYS.length && Object.keys(BIOWX).length === BKEYS.length, 'Tabellen des Kerns aus den Paketen gefüllt (BIO, BIOM, BIOWX)');
  chk(Object.keys(TREES).length === BKEYS.length && Object.keys(NEUBIO).length === BKEYS.length && Object.keys(BEUTE.bio).length === BKEYS.length, 'Module lesen ihre Teile aus den Paketen (Bäume, neutrale Heere, Beute)');
}
