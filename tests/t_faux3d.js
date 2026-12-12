// Faux-3D: Bäume, Dorfhäuser und kleine Gebäude stehen aufrecht auf der Bühne (claude/faux3d-karten.md) – nur Bild
{
  const chk = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1; } else console.log('ok', m); };
  const voll = key => {
    const B = STEH.B.get(key);
    if (!B) return 0;
    let n = 0;
    for (let i = 3; i < B.F.D.length; i += 4) if (B.F.D[i]) n++;
    return n;
  };
  const fussDrin = key => {
    const B = STEH.B.get(key);
    return B && B.fx >= 0 && B.fx <= B.F.b && B.fy >= 0 && B.fy <= B.F.h;
  };

  // Quellen angemeldet
  const Q = STEH.Q.map(q => q[0]);
  chk(['baeume', 'haeuser', 'bauten'].every(k => Q.includes(k)), 'Quellen angemeldet: ' + Q.join(', '));
  // ohne Grafik-Engine (Server, Tests) bleibt alles flach
  chk(!stehAn(), 'ohne Grafik-Engine flach');

  // jede Baumart jeder Landschaft hat einen Maler und ergibt ein Bild mit Fußpunkt im Bild
  const arten = new Set();
  for (const b in BIOME) (BIOME[b].baeume || []).forEach(t => arten.add(t.k));
  arten.add('busch');
  arten.add(TA_DEAD.k);
  const ohne = [...arten].filter(k => !B3_ART[k]);
  chk(!ohne.length, 'jede Baumart hat einen Maler' + (ohne.length ? ': ' + ohne.join(', ') : ''));
  const leer = [];
  for (const b in BIOME)
    for (const t of BIOME[b].baeume || [])
      for (const c of t.c)
        for (let v = 0; v < B3.abw; v++) {
          const k = b3Bild(t.k, c, v, b === 'winter');
          if (voll(k) < 60 || !fussDrin(k)) leer.push(b + '/' + t.k + '/' + c);
        }
  chk(!leer.length, 'alle Baumbilder gefüllt, Fuß im Bild' + (leer.length ? ': ' + leer.slice(0, 5).join(', ') : ''));

  // Dorfhäuser: jede Landschaft hat eine Bauart, jede Bauart ergibt ein Bild
  const bios = Object.keys(BIOME);
  chk(bios.every(b => H3_STIL[b || 'gras']), 'jede Landschaft hat eine Bauart');
  chk(Object.values(H3_STIL).every(s => s.wand.every(w => H3_WAND[w]) && s.dach.every(d => H3_DACH[d])), 'Bauarten nennen nur bekannte Wände und Dächer');
  const hl = [];
  for (const b in H3_STIL)
    for (let i = 0; i < 12; i++) {
      const m = h3Mass(5 + i * 3.3, 7 + i * 2.1, b),
        k = h3Bild(m);
      if (voll(k) < 200 || !fussDrin(k)) hl.push(b + ' ' + i);
    }
  chk(!hl.length, 'Häuser gefüllt, Fuß im Bild' + (hl.length ? ': ' + hl.join(', ') : ''));
  chk(h3Mass(12.3, 45.6, 'gras').w === h3Mass(12.3, 45.6, 'gras').w, 'Hausmaße fest je Lage');

  // kleine Gebäude: jeder Eintrag in BAU3 gehört zu einem Fundstück, und umgekehrt hat jedes Fundstück, das seinen
  // Bau hinter `C.steh` versteckt, einen Eintrag (sonst fehlte das Gebäude auf der Bühne)
  const fk = new Set(FINDS.map(f => f.k));
  chk(Object.keys(BAU3).every(k => fk.has(k)), 'BAU3 nennt nur bekannte Fundstücke');
  const versteckt = FINDS.filter(f => /C\.steh/.test(String(f.d))).map(f => f.k);
  chk(versteckt.length >= 12 && versteckt.every(k => BAU3[k]), 'jedes Gebäude mit C.steh hat ein stehendes Bild: ' + versteckt.length);
  const bl = [];
  for (const k in BAU3)
    for (const bio of ['gras', 'winter', 'wueste', 'asche', 'totes'])
      try {
        const T = BAU3[k]({ f: { k }, x: 30, y: 40, r: 0.37, C: { bio, snow: bio === 'winter', sand: bio === 'wueste' } });
        if (!T.length || T.some(t => voll(t.bild) < 30 || !fussDrin(t.bild))) bl.push(k + '/' + bio);
      } catch (e) {
        bl.push(k + '/' + bio + ': ' + e.message);
      }
  chk(!bl.length, 'alle Gebäudebilder gefüllt' + (bl.length ? ': ' + bl.slice(0, 5).join('; ') : ''));

  // Quellen auf echten Karten: Lage fest, ids eindeutig, alle Bilder vorhanden
  let n = 0;
  const fehl = [];
  for (const i of [0, 6, 54, 61, 87, 110, 170, 187]) {
    if (!MAPS[i]) continue;
    const R = baked(mkMap(i));
    const O = STEH.Q.flatMap(([, fn]) => fn(R)),
      O2 = STEH.Q.flatMap(([, fn]) => fn(R));
    n += O.length;
    if (new Set(O.map(o => o.id)).size !== O.length) fehl.push(i + ' ids doppelt');
    if (O.some(o => !STEH.B.has(o.bild) || !isFinite(o.x) || !isFinite(o.y))) fehl.push(i + ' Bild/Lage fehlt');
    if (JSON.stringify(O.map(o => [o.id, o.bild])) !== JSON.stringify(O2.map(o => [o.id, o.bild]))) fehl.push(i + ' nicht fest');
  }
  chk(!fehl.length && n > 500, 'Quellen auf 8 Karten: ' + n + ' Objekte' + (fehl.length ? ' – ' + fehl.join('; ') : ''));
  // Bäume stehen dort, wo der flache Wald sie malt
  const R6 = baked(mkMap(187));
  chk(taSammeln(R6, true).length === STEH.Q.find(q => q[0] === 'baeume')[1](R6).length, 'gleich viele Bäume wie im flachen Bild');

  // Dorf (details-dorf-3d.js): Markt, Ware und Gärten stehen; was die Armee niedertrampeln kann, hat ein flacheres Plattbild
  chk(Q.includes('dorf'), 'Dorf-Quelle angemeldet');
  const Rd = baked(mkMap(6)),
    town = townPlan(Rd),
    Od = STEH.Q.find(q => q[0] === 'dorf')[1](Rd),
    platt = Od.concat(STEH.Q.find(q => q[0] === 'baeume')[1](R6)).filter(o => o.platt);
  chk(Od.some(o => o.id.startsWith('dstand')) && Od.some(o => o.id.startsWith('dzaun')), 'Dorf 6: Stände und Gartenzäune (' + Od.length + ' Dinge)');
  chk(
    platt.length > 20 && platt.every(o => STEH.B.has(o.platt) && STEH.B.get(o.platt).F.h < STEH.B.get(o.bild).F.h && o.tritt > 0),
    'Plattbilder vorhanden und niedriger (' + platt.length + ')'
  );
  const Gd = dorf3Gaerten(Rd, town),
    imDorf = (x, y) => Rd.ter[ci(x, y)] === TC.village,
    stoss = Gd.filter(b =>
      town.houses.some(([x, y]) => {
        const m = h3Mass(x, y, Rd.bio || 'gras');
        return Math.abs(x - b.x) < m.w / 2 + b.w / 2 && Math.abs(y - b.y) < m.d / 2 + b.d / 2;
      })
    );
  chk(Gd.length > 0 && !stoss.length && Gd.every(b => imDorf(b.x - b.w / 2, b.y - b.d / 2) && imDorf(b.x + b.w / 2, b.y + b.d / 2)), 'Gärten im Dorf, nicht auf Häusern (' + Gd.length + ')');
  // Trampeln: eine Figur auf dem Fuß zählt, eine weit weg nicht
  const W = 20,
    Hh = 20,
    Gr = new Float32Array(W * Hh).fill(-1),
    e = { o: { x: 10, y: 10, tritt: 0.6 } };
  chk(!stehGetreten(e, Gr, W, Hh), 'ohne Figur nicht getreten');
  Gr[10 * W + 10] = 10.2;
  chk(stehGetreten(e, Gr, W, Hh), 'Figur auf dem Fuß tritt es platt');
  Gr[10 * W + 10] = -1;
  Gr[2 * W + 10] = 2.5;
  chk(!stehGetreten(e, Gr, W, Hh), 'Figur weit dahinter tritt nichts');

  // Lager (details-lager-3d.js): jedes Volk bekommt stehende Teile, jede Hilfe hat einen Maler, die Hilfen sind danach wieder die alten
  const voelker = [...new Set(Object.keys(CAMPO).concat(Object.keys(VOLK).filter(f => VOLK[f].camp)))],
    ohneTeile = voelker.filter(f => !lager3Erfassen(f, 0).teile.length);
  chk(!ohneTeile.length, 'Lager aller ' + voelker.length + ' Völker haben stehende Teile' + (ohneTeile.length ? ': ' + ohneTeile.join(', ') : ''));
  chk(LAGER3_HILFEN.every(k => LAGER3_MALER[k]), 'jede erfasste Lager-Hilfe hat einen Maler');
  chk(typeof CAMPK.zelt(20, 20, 4, 3, '#fff', '#ccc') === 'string' && CAMPK.zelt(20, 20, 4, 3, '#fff', '#ccc').length > 20, 'Draufsicht-Hilfen nach dem Erfassen wieder hergestellt');
  const lt = voelker.flatMap(f => lager3Erfassen(f, 0).teile.flatMap(([k, a]) => LAGER3_MALER[k](a, 11.5 / 40)));
  chk(lt.every(t => STEH.B.has(t.bild) && isFinite(t.u) && isFinite(t.v)), 'Lagerteile haben Bild und Lage (' + lt.length + ')');
  // Kleinigkeiten (details-klein-3d.js): nur echte Fundstücke, jedes mit Boden und Bild
  const fkArten = new Set(FINDS.map(f => f.k)),
    falsch = Object.keys(KLEIN3).filter(k => !fkArten.has(k));
  chk(!falsch.length, 'Kleinigkeiten gehören zu Fundstücken' + (falsch.length ? ': ' + falsch.join(', ') : ''));
  const kt = Object.entries(KLEIN3).flatMap(([k, e]) => e.teile({ r: 0.7, x: 10, y: 10, C: { bio: 'gras', snow: false, sand: false } }));
  chk(Object.values(KLEIN3).every(e => typeof e.boden === 'function') && kt.every(t => STEH.B.has(t.bild)), 'Kleinigkeiten mit Boden und Bild (' + kt.length + ')');
}
