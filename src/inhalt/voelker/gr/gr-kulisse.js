/* Autobattler · Kulisse des Welkenden Hains (Ebenen und Werkzeug: inhalt/voelker/alle/42-kulissen.js)
   Platz: sterbender Wald – fern dunkle Stämme und ein Kamm aus Baumkronen, vorn knorrige kahle Bäume mit
   Rinde, Astgabeln, Wurzelhöhlen und leuchtenden Pilzen, Laub am Boden. Nebel zieht, Irrlichter treiben,
   ein letztes Blatt fällt, Krähen.
   Werk: im hohlen Stamm – Rinde in Fasern, Wurzeln, Astlöcher, leuchtende Pilze. */
const GR_K = { rinde: ['#1e1810', '#2e2418', '#3a2c1a', '#44341f'], glimm: '#8fe0a0', laub: ['#c96f2a', '#d9a441', '#8a4a20'] };
/* Ast: schräge Stufen nach links oder rechts oben, im Feinraster dünner werdend */
function grAst(o, x, y, d, n, c) {
  for (let k = 0; k < n; k += o.s) o.P(x + d * k, y - Math.round(k * 0.8 / o.s) * o.s, k < n * 0.5 ? 1 : o.s, o.s, c);
}
regKulisse('gr', {
  platz: {
    /* vordere Schicht: Farne, Wurzeln, leuchtende Pilze */
    vorn(o) {
      const { P, d, W, H } = o;
      for (let x = 3; x < W; x += 8 + kulH(x, 1) * 18) {
        const v = kulH(x, 2);
        if (v < 0.5) {
          /* Farn: geschwungener Wedel mit Fiedern */
          const h = 4 + v * 6,
            dir = kulH(x, 3) < 0.5 ? 1 : -1;
          for (let y = 0; y < h; y += o.s) {
            const xx = x + dir * (y * y) / (h * 2);
            P(xx, H - o.s - y, o.s, o.s, '#141a10');
            if (Math.floor(y * 2) % 2) {
              P(xx - 1, H - y, 1, o.s, '#1a2214');
              P(xx + 0.5, H - y, 1, o.s, '#1a2214');
            }
          }
        } else if (v < 0.7)
          for (let k = 0; k < 8; k++) P(x + k, H - 1 - Math.round(Math.sin(k * 0.6) * 1.5), 1.5, 1, '#1a140c'); /* Wurzel */
        else {
          P(x, H - 2, o.s, 2, '#5a5440');
          P(x - 1, H - 2.5, 2.5, 0.5, '#4a8a5a');
          d(x - 0.5, H - 3, 1.5, 0.5, GR_K.glimm);
        }
        kulGras(o, x + 5, 2 + kulH(x, 4) * 2, ['#141a10', '#22281a'], 3);
      }
    },
    plan(o) {
      return { baeume: kulReihe(o, 12, 26, 14, 51).map(p => ({ ...p, h: 19 + p.r * 6 })) };
    },
    himmel(o) {
      o.sky(['#1a2018', '#222a1e', '#2e3424', '#3c3c28', '#4c4228', '#5e4a2a']);
    },
    luft(o) {
      kulSterne(o, '#c8d4b0', 0, 0.3);
      kulVoegel(o, '#0c0e0a'); /* Krähen */
    },
    ferne(o) {
      const { P, W, gy, Y } = o;
      /* Kamm aus Baumkronen, dann ferne Stämme */
      for (let x = 0; x < W; x += o.s) {
        const h = 12 + 2 * Math.sin(x * 0.3) + 1.5 * Math.sin(x * 0.11 + 1) + (kulH(Math.floor(x * 2), 1) < 0.3 ? 1 : 0);
        P(x, Y(h), o.s, gy - Y(h), '#1c2216');
      }
      for (let x = 2; x < W; x += 5 + kulH(x, 1) * 5) {
        const h = 14 + kulH(Math.floor(x), 1) * 12;
        P(x, Y(h), 1 + (kulH(Math.floor(x), 2) < 0.4 ? 1 : 0), gy - Y(h), '#161a12');
        o.d(x + 1, Y(h * 0.7), 2, 0.5, '#161a12');
        o.d(x - 1, Y(h * 0.8), 1.5, 0.5, '#161a12');
      }
    },
    nah(o, L) {
      const { P, W, gy, Y, d } = o,
        [r0, r1, r2, r3] = GR_K.rinde;
      L.baeume.forEach(B => {
        const x = B.x,
          h = B.h,
          y0 = Y(h);
        /* Stamm mit Rindenfurchen, unten breiter */
        P(x, y0, 4, gy - y0, r1);
        P(x - 0.5, Y(h * 0.25), 5, gy - Y(h * 0.25), r1);
        P(x, y0, 1, gy - y0, r3);
        for (let y = y0; y < gy; y += 1) if (kulH(B.i, Math.floor(y)) < 0.4) d(x + 1 + kulH(Math.floor(y), B.i) * 2, y, 0.5, 1.5, r0);
        d(x + 3.5, y0, 0.5, gy - y0, r0);
        /* Astloch */
        P(x + 1.5, Y(h * 0.55), 1, 1.5, r0);
        grAst(o, x, y0 + 2, -1, 9, r1);
        grAst(o, x + 3, y0 + 1, 1, 10, r1);
        grAst(o, x - 4, y0 - 1, -1, 4, r1);
        grAst(o, x + 3, Y(h * 0.6), 1, 7, r1);
        grAst(o, x, Y(h * 0.5), -1, 6, r1);
        grAst(o, x + 7, y0 - 3, 1, 3, r1);
        P(x + 1, y0 - 3, 1, 3, r1);
        /* letzte Blätter */
        d(x - 7, y0 - 3, 0.5, 0.5, GR_K.laub[0]);
        d(x + 11, y0 - 5, 0.5, 0.5, GR_K.laub[1]);
        d(x + 8, Y(h * 0.6) - 5, 0.5, 0.5, GR_K.laub[0]);
        P(x - 7, y0 - 3.5, o.s, o.s, GR_K.laub[0]);
        /* Wurzeln und Höhle */
        P(x - 4, gy - 2, 12, 2, r1);
        P(x - 6, gy - 1, 16, 1, r1);
        d(x - 4, gy - 2, 12, 0.5, r2);
        for (let k = 0; k < 3; k++) d(x - 6 - k, gy - 0.5, 0.5, 0.5, r1);
        P(x, gy - 5, 4, 5, '#0e0c08');
        d(x + 0.5, gy - 5.5, 3, 0.5, '#0e0c08');
        /* Pilze */
        P(x + 9, gy - 2, o.s, 2, '#d8cfb8');
        P(x + 8, gy - 3, 2.5, 1, '#8fe0a0');
        d(x + 8.5, gy - 3, 1, 0.5, '#c8ffd8');
      });
      o.boden('#2a2a1a', '#3a3a22');
      o.raster(0, gy + 1, W, 0.5, '#22221a');
      for (let x = 2; x < W; x += 2 + Math.floor(kulH(x, 5) * 5)) {
        const v = kulH(x, 6);
        if (v < 0.4) d(x, gy + 1 + v * 2, 1, 0.5, GR_K.laub[Math.floor(v * 7) % 3]);
      }
    },
    leben(o, L) {
      const { P, W, gy, Y, t } = o;
      /* Nebel zieht */
      o.a(0.2);
      for (let x = 0; x < W; x += 2) P(x, Y(8) + Math.round(Math.sin(x * 0.11 + t * 0.4) * 1.5), 2, 3, '#9aa48a');
      o.a(1);
      L.baeume.forEach(B => {
        const y0 = Y(B.h);
        /* ein Blatt fällt */
        const p = (t * 0.12 + B.i * 0.37) % 1;
        P(B.x + 9 + Math.sin(p * 9) * 3, y0 + p * (gy - y0), o.s, o.s, GR_K.laub[0]);
        /* Glimmen in der Wurzelhöhle */
        o.a(0.4 + 0.3 * Math.sin(t * 1.3 + B.i * 2));
        P(B.x + 1, gy - 3, 2, 2, GR_K.glimm);
        o.a(1);
      });
      /* Irrlichter treiben */
      for (let k = 0; k < Math.max(3, Math.round(W / 34)); k++) {
        const wx = ((k * 37 + 20 + Math.sin(t * 0.3 + k * 2) * 14 + W) % W) | 0,
          wy = Y(9 + 5 * Math.sin(t * 0.5 + k * 1.7));
        o.a(0.25 + 0.1 * Math.sin(t * 3 + k));
        o.raster(wx - 1, wy - 1, 2.5, 2.5, '#aef0c8');
        o.a(0.7 + 0.3 * Math.sin(t * 3 + k));
        P(wx, wy, o.s, o.s, '#e8fff0');
        o.a(1);
      }
    }
  },
  werk: {
    /* Farben und besonderes Stück der Werkstatt (kern/ui/42-werkstatt.js) */
    stil: { trank: ['#6ae8a8', '#2a6a4a'], dampf: '#c8e8d8', besonder: 'pilze' },
    wand(o) {
      const { P, W, gy, d } = o,
        [r0, r1, r2] = GR_K.rinde;
      P(0, 0, W, gy, '#221a10');
      for (let x = 0; x < W; x += 2) {
        P(x, 0, 1, gy, kulH(x, 1) < 0.5 ? r1 : '#261e12');
        for (let y = 0; y < gy; y += 3) if (kulH(x, y) < 0.2) d(x + 0.5, y, 0.5, 2, r0);
      }
      for (let x = 14; x < W; x += 31) {
        for (let k = 0; k < 9; k++) {
          P(x + k, gy - 9 + k, 2, 9 - k, r2); /* Wurzel */
          d(x + k, gy - 9 + k, 1, 0.5, '#4a3a22');
        }
        P(x + 20, 8, 3, 4, r0); /* Astloch */
        d(x + 20, 8, 3, 0.5, r2);
      }
      o.boden('#1e180e', '#3a3a22');
    },
    leben(o) {
      const { P, W, t } = o;
      for (let x = 14; x < W; x += 31) {
        o.a(0.6 + 0.4 * Math.sin(t * 1.6 + x));
        P(x + 12, 9, 3, 1, GR_K.glimm);
        P(x + 13, 10, 1, 2, '#d8cfb8');
        P(x - 4, 16, 2, 1, GR_K.glimm);
        o.a(1);
      }
    }
  }
});
