/* Stadtviertel der Schauplätze (inhalt/schauplaetze/wahrzeichen-viertel.js): rechteckige Bausteine mit zweiter Halbachse zy,
   Pflaster als freies Gelände, Häuserblöcke als Dorf ohne gewöhnliche Dorfhäuser, keine Aura an Bauten */
{
  const chk = (c, m) => console.log((c ? 'ok ' : 'FAIL ') + m);
  ['pflaster_buerger', 'pflaster_arm', 'pflaster_platz', 'block_buerger', 'block_arm', 'block_reich', 'markt', 'stadtbaum', 'karren'].forEach(k =>
    chk(WAHRZ[k] && typeof WAHRZ[k].draw === 'function' && WAHRZ[k].aura === false, k + ' angemeldet, ohne Aura')
  );
  chk(['block_buerger', 'block_arm', 'block_reich', 'haeuser', 'halle_kontor'].every(k => WAHRZ[k].eigen), 'Häuserblöcke und Gildenhäuser bringen ihre Häuser selbst mit (eigen)');
  chk(WAHRZ.prismaturm.aura !== false, 'der Prismatische Turm leuchtet weiter');
  /* mirM behält die zweite Halbachse */
  const m2 = mirM(['block_arm', 10, 20, 5, 0, 3]);
  chk(m2.length === 2 && m2[0][5] === 3 && m2[1][5] === 3 && m2[1][4] === 180, 'mirM spiegelt Blöcke samt zy');
  /* Kartenaufbau: zy wird mit der Karte skaliert und bis ins gebackene Gelände getragen */
  const i = schauIndex('wrack-unterstadt'),
    M = MAPS[i],
    blk = M.marks.find(m => m[0] === 'block_arm');
  chk(blk && blk.length === 6 && Math.abs(blk[5] / blk[3] - 5.5 / 7) < 1e-9, 'Unterstadt: Block hat zy, im gleichen Maß skaliert wie z');
  const gb = MAPS[schauIndex('wrack-unterstadt', true)].marks.find(m => m[0] === 'block_arm');
  chk(gb && Math.abs(gb[5] - blk[5] * MAPK) < 1e-9, 'große Fassung: zy mit gespreizt');
  const m = mkMap(i);
  m.v = 0;
  mapDims(m);
  const R = baked(m),
    rb = R.marks.find(q => q[0] === 'block_arm');
  chk(rb && rb[6] === blk[5], 'gebackenes Gelände trägt zy an siebter Stelle');
  const [, bx, by, bz, , , bzy] = rb;
  chk(R.ter[ci(bx, by)] === TC.village && R.ter[ci(bx + bz - 1, by + bzy - 1)] === TC.village, 'Block ist Dorf (auch in der Ecke, also rechteckig)');
  chk(R.ter[ci(bx + bz + 1.5, by)] === TC.plain || R.ter[ci(bx + bz + 1.5, by)] === TC.village, 'neben dem Block Gasse oder Nachbarblock');
  chk(R.ter[ci(GW / 2, 1)] === TC.plain && R.ter[ci(GW / 2, GH / 2)] !== TC.forest, 'Hauptstraße frei gepflastert');
  const E = wahrzEigen(R);
  chk(E[ci(bx, by)] === 1 && E[ci(GW / 2, GH / 2)] === 0, 'wahrzEigen: Block belegt, Platz frei');
  const Ru = { ter: R.ter, dep: R.dep, marks: R.marks };
  chk(townPlan(Ru).houses.length === 0, 'keine gewöhnlichen Dorfhäuser auf den Blöcken der Unterstadt');
  /* kein Wald, Feld oder Hecke mehr in der Unterstadt */
  let natur = 0;
  for (let k = 0; k < GW * GH; k++) if ([TC.forest, TC.field, TC.hedge].includes(R.ter[k])) natur++;
  chk(natur === 0, 'Unterstadt ohne Wald, Felder und Hecken');
  /* Anteil bebauter Fläche: genug Stadt, aber Platz für Regimenter */
  let dorf = 0;
  for (let k = 0; k < GW * GH; k++) if (R.ter[k] === TC.village) dorf++;
  const q = dorf / (GW * GH);
  chk(q > 0.25 && q < 0.4, 'Unterstadt zu ' + Math.round(q * 100) + ' % bebaut (25–40 %, Florens 11.12.: „Etwas lockerer“)');
}
