/* Feldzugskarte in der Kartenwahl (42-feldzugkarte.js; claude/feldzugkarte.md) */
const click = (a, v) => CLICK({ target: { closest: () => ({ dataset: { a, v } }) } });
const chk = (c, m) => {
  if (!c) {
    console.log('FAIL', m);
    process.exitCode = 1;
  } else console.log('ok', m);
};
const clean = h => !/undefined|NaN|\[object/.test(h);

/* Landkarte: jede Landschaft hat Land, Nachbarn liegen beieinander */
{
  const n = {};
  for (let y = 0.5; y < WELT.h; y += 1) for (let x = 0.5; x < WELT.w; x += 1) n[fzBio(x, y)] = (n[fzBio(x, y)] || 0) + 1;
  chk(Object.keys(BIOM).every(k => n[k] > 150) && n['~'] > 100, 'alle acht Landschaften und Meer auf der Karte');
  /* grenzen zwei Gebiete aneinander? */
  const touch = new Set();
  for (let y = 0.5; y < WELT.h - 1; y += 1)
    for (let x = 0.5; x < WELT.w - 1; x += 1) {
      const a = fzBio(x, y);
      [fzBio(x + 1, y), fzBio(x, y + 1)].forEach(b => a !== b && touch.add([a, b].sort().join('|')));
    }
  const miss = [];
  for (const k in BIOM) for (const b of BIOM[k].nb) if (!touch.has([k, b].sort().join('|'))) miss.push(`${k || 'gruen'}-${b}`);
  chk(!miss.length, 'jede Nachbarschaft aus 20-biome.js grenzt auch auf der Karte ' + miss.join(', '));
  chk(!touch.has('asche|winter') && !touch.has('winter|wueste'), 'Eis grenzt nicht an Wüste oder Asche');
  chk(fzLand() === fzLand() && fzLand().length > 1000, 'Land einmal gemalt und zwischengespeichert');
}
/* jedes Schlachtfeld liegt fest in seiner Landschaft */
{
  const bad = MAPS.map((_, i) => i).filter(i => {
    const [x, y] = fzPos(i);
    return fzBio(x, y) !== (BIOM[bioOf(i)] ? bioOf(i) : '') || x < 3 || x > WELT.w - 3 || y < 3 || y > WELT.h - 3;
  });
  chk(bad.length <= MAPS.length * 0.03, `Schlachtfelder in ihrer Landschaft (${MAPS.length - bad.length}/${MAPS.length})`);
  chk(fzPos(3)[0] === fzPos(3)[0] && JSON.stringify(fzPos(5)) === JSON.stringify(fzPos(5)), 'Ort bleibt gleich');
  const sp = fzSpots([0, 1, 2], 0),
    all = [fzPos(0), ...sp];
  let near = false;
  for (let a = 0; a < all.length; a++) for (let b = a + 1; b < all.length; b++) if (Math.hypot(all[a][0] - all[b][0], all[a][1] - all[b][1]) < FZQ.gap - 0.01) near = true;
  chk(!near, 'Kreuze der Wahl liegen nicht übereinander und nicht auf dem Standort');
}
/* Kartenwahl im Feldzug: Weg, Kreuze, Karten */
{
  click('restart');
  click('fac', 'zw');
  click('autoD');
  let err = '';
  try {
    for (let r = 0; r < 4 && S.phase !== 'over'; r++) {
      if (S.picks > 0) click('autoD');
      if (S.evt) click('evtPick', '0');
      if (S.evRes) click('evtOk');
      click('go', 'deploy');
      click('autoP');
      click('fight');
      click('skip');
      if (S.tab['']) S.tab[''].l = 0;
      click('next');
      if (r < 3 && S.phase === 'route') {
        const h = routeModal();
        if (!clean(h)) err += ' unsauber';
        if (r === 2) {
          chk(S.fzk.length === 3 && S.fzk.every(w => w.out && MAPS[w.i]), 'Weg: drei geschlagene Schlachten');
          chk((h.match(/class="fzx/g) || []).length === S.ropts.length && (h.match(/class="scard fzc/g) || []).length === S.ropts.length, 'je Schlachtfeld ein Kreuz und eine Karte');
          chk(
            S.ropts.every(i => {
              const m = [...h.matchAll(new RegExp(`data-a="route${i}" data-fz="(\\d)"`, 'g'))].map(x => x[1]);
              return m.length === 2 && m[0] === m[1];
            }),
            'Kreuz und Karte wählen dasselbe Feld (gleiche Nummer)'
          );
          chk(/class="fzweg"/.test(h) && (h.match(/class="fz[wl]"/g) || []).length === 3 && /fzhier/.test(h), 'Weg mit Siegen/Niederlagen und Standort');
          chk((h.match(/class="sv"/g) || []).length === S.ropts.length && h.includes('class="sbio"'), 'Karten mit Gelände und Landschaft (Schilder aus ROUTETAGS)');
        }
        click('route' + S.ropts[0]);
      }
    }
  } catch (e) {
    err += e.stack;
  }
  chk(!err, 'vier Schlachten mit Kartenwahl ohne Fehler ' + err);
  click('restart');
  chk(!S.fzk || !S.fzk.length, 'neuer Feldzug: Weg leer');
}
