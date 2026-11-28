/* Autobattler · Darstellung der Schlachtfeldzauber (Ereignis 'spell' aus 16-magic.js)
   Mit Grafik-Engine: Lichtsäule/Ring, Blitz, Funken und Schein in der Farbe des Zaubers; sonst SVG-Ringe.
   Immer: Name des Zaubers über dem Ziel und Schaden über den Getroffenen. */
hookOn('fx', f => {
  (f.ev || [])
    .filter(ev => ev.k === 'spell' && SPL[ev.s])
    .slice(0, 4)
    .forEach(ev => {
      const P = SPL[ev.s],
        col = P.col,
        [x, y] = ev.b,
        on = gfxFxOn();
      num(x, y - 6, P.n + '!', 'spl');
      if (on) {
        const c = gxCol(col);
        gfxRing(x, y, Math.max(3, ev.r || 3), col);
        gxFlash(x, y, 10, c);
        gxMotes(ev.a[0], ev.a[1], 8, c);
        if (ev.chain) gxShot(ev.a, ev.b, 'bolt', c, 0);
        (ev.hits || []).slice(0, 10).forEach(([hx, hy], i) => {
          gxSparks(hx, hy, 5, c);
          gxMotes(hx, hy, 4, c);
          if (ev.chain && i) gxShot(ev.hits[i - 1], [hx, hy], 'bolt', c, 0.05 * i);
        });
      } else {
        fxRing(ev.a[0], ev.a[1], 3, col);
        fxRing(x, y, Math.max(3, ev.r || 3), col);
        (ev.hits || []).slice(0, 10).forEach(([hx, hy]) => fxRing(hx, hy, 1.5, col));
      }
      (ev.hits || [])
        .filter(h => h[2] > 0)
        .slice(0, 6)
        .forEach(([hx, hy, v]) => num(hx, hy, '−' + v));
    });
});
