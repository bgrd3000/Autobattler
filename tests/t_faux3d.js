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
}
