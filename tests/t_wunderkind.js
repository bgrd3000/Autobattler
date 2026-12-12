// Octave, das Wunderkind (33-held-wunderkind.js, Florens 12.12.): Wanderer, schaut Zauber ab, lernt doppelt so schnell
{
  const chk = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1; } else console.log('ok', m); };
  const H = HERO.wOT;
  chk(H && H.hf === '*' && CHR.wOT && CHR.wOT.hero, 'Octave ist ein Wanderer und als Charakter angemeldet');
  chk(heroName('wOT') === 'Octave, das Wunderkind', 'Name: ' + heroName('wOT'));
  chk(RELI[H.art[0]] && RELI.xOT.n === 'Lehrlingsstab', 'eigenes Artefakt: Lehrlingsstab');
  chk(NAMEN_FEST.includes('Octave'), 'Octave ist ein fester Name');
  chk(KLASSE.wOT && KLASSE.wOT.n === 'Wunderkind' && Object.keys(MERK).filter(k => MERK[k].kl === 'wOT').length === 5, 'eigene Klasse mit fünf Merkmalen');
  chk(GESH.wOT && GESH.wOT.gl < 0, 'Haltung: Wissen');
  chk(CPX_OWN.wOT, 'eigene Porträt-Merkmale (Ersatz ohne Bild)');

  // Text der Fähigkeit
  {
    const ch = { id: 901, c: 'wOT', lv: 3, q: 1, eq: {} };
    const F = chFx(ch);
    chk(F.tr && F.tr.mimic && F.bolt >= 1, 'Wirkung: Abschauen und Zauberblitz ' + JSON.stringify(F));
    chk(!/undefined|NaN/.test(chTxt(ch)) && /Zauber nach/.test(chTxt(ch)), 'Text: ' + chTxt(ch));
  }

  // Lernt doppelt so schnell
  {
    const o = { id: 902, c: 'wOT', lv: 3, q: 1, eq: {}, xp: 0, mk: [] },
      g = { id: 903, c: 'wGU', lv: 3, q: 1, eq: {}, xp: 0, mk: [] };
    mkGain(o, 1, true);
    mkGain(g, 1, true);
    chk(o.xp === 2 && g.xp === 1, `Erfahrung je Schlacht: Octave ${o.xp}, Gurkolf ${g.xp}`);
    mkGain(o, 3, true);
    mkGain(g, 3, true);
    chk(mkRank(o) === 2 && mkRank(g) === 1, `nach 4 Punkten: Octave Rang ${mkRank(o)}, Gurkolf Rang ${mkRank(g)}`);
    chk(o.mk.length === 2 && o.mk.every(k => MERK[k].kl === 'wOT'), 'Merkmale aus seiner Klasse: ' + o.mk.map(k => MERK[k].n).join(', '));
  }

  // In der Schlacht: Gurkolf (Feind) zaubert, Octave wirkt die Zauber nach
  {
    let ab = 0, gurk = 0, fremd = 0;
    for (let i = 0; i < 10; i++) {
      const A = Object.keys(U).filter(t => U[t].fac === 'he' && !U[t].king && !U[t].cre && !U[t].rare).slice(0, 4).map(t => mk(t, ''));
      const B = Object.keys(U).filter(t => U[t].fac === 'or' && !U[t].king && !U[t].cre && !U[t].rare).slice(0, 4).map(t => mk(t, ''));
      A[0].ch = { id: 991, c: 'wOT', lv: 3, q: 2 };
      B[0].ch = { id: 992, c: 'wGU', lv: 3, q: 2 };
      const m = mkMap(1); place(A, 0, m); place(B, 1, m);
      const r = simulate(A, B, false, null, null, { map: m, w: 'klar' });
      for (const f of r.frames) for (const e of f.ev || []) {
        if (e.k !== 'zaub') continue;
        if (e.octave) { ab++; if (/abgeschaut/.test(e.nm) && e.v >= OCT.min && e.side === 0) fremd++; }
        else if (/Gurkolf/.test(e.nm || '')) gurk++;
      }
    }
    chk(gurk > 0 && ab > 0 && ab === fremd, `Octave schaut ab: ${gurk} Zauber von Gurkolf, ${ab} nachgewirkt`);
    chk(ab <= gurk, 'nie öfter nachgewirkt als gesehen');
  }

  // Ohne Wunderkind bleibt alles beim Alten (kein Merken)
  {
    const A = Object.keys(U).filter(t => U[t].fac === 'he' && !U[t].king && !U[t].cre && !U[t].rare).slice(0, 3).map(t => mk(t, ''));
    const B = Object.keys(U).filter(t => U[t].fac === 'or' && !U[t].king && !U[t].cre && !U[t].rare).slice(0, 3).map(t => mk(t, ''));
    const m = mkMap(1); place(A, 0, m); place(B, 1, m);
    const r = simulate(A, B, false, null, null, { map: m, w: 'klar' });
    chk(!r.frames.some(f => (f.ev || []).some(e => e.octave)), 'ohne Octave kein Abschauen');
  }
}
