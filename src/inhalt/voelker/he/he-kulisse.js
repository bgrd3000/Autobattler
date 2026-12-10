/* Autobattler · Kulisse der Hochelfen (Ebenen und Werkzeug: inhalt/voelker/alle/42-kulissen.js)
   Platz: helle, filigrane Stadt voller Licht – fern Türme im Dunst und Berge mit Schnee, vorn schlanke weiße Türme
   mit goldenen und blauen Kuppeln, Balkonringen und Bogenfenstern, Bogengänge dazwischen, Bäume im Hof.
   Lichtbahnen fallen schräg, Sterne funkeln auf den Nadeln, Wolken ziehen, Möwen fliegen.
   Werk: weißer Marmor mit Goldleiste und Bogenfenstern ins Licht. */
const HE_K = { weiss: ['#f4f1e6', '#e8e4d6', '#d6d2c4', '#bcb8aa'], gold: ['#d9a441', '#f0c860'], blau: ['#3f6fb0', '#6fa8dc'] };
regKulisse('he', {
  platz: {
    /* vordere Schicht: blühende Büsche, Gräser, eine Steinbank-Kante */
    vorn(o) {
      const { W } = o;
      for (let x = 4; x < W; x += 10 + kulH(x, 1) * 24) {
        const v = kulH(x, 2);
        if (v < 0.55) kulBusch(o, x, 7 + v * 6, 3 + v * 4, '#2e5a34', '#4a8a4a', v < 0.3 ? '#ffffff' : '#9cc8f0');
        else kulGras(o, x, 3 + v * 3, ['#3a6a3a', '#6aa05a'], 5);
      }
    },
    plan(o) {
      return {
        tuerme: kulReihe(o, 6, 22, 10, 41).map(p => ({ ...p, w: p.i % 2 ? 7 : 5, h: 15 + p.q * 10, kup: p.r < 0.5 ? HE_K.blau[0] : HE_K.gold[0] })),
        baeume: kulReihe(o, 14, 19, 8, 42)
      };
    },
    himmel(o) {
      o.sky(['#6fa8dc', '#8fbfe6', '#b4d6ef', '#d6e8f4', '#f0f0e4', '#fbe9c0']);
    },
    luft(o) {
      kulWolken(o, '#ffffff', 0.8, '#ffffff');
      kulVoegel(o, '#f8f8f8');
    },
    ferne(o) {
      const { P, W, gy, Y } = o;
      /* Berge mit Schnee im Dunst */
      for (let x = 0; x < W; x += o.s) {
        const h = 10 + 5 * Math.sin(x * 0.05 + 2) + 3 * Math.sin(x * 0.16);
        P(x, Y(h), o.s, gy - Y(h), '#b8cce0');
        if (h > 14) P(x, Y(h), o.s, 1, '#eef4fa');
      }
      /* ferne Türme */
      for (let x = 3; x < W; x += 5 + kulH(x, 1) * 5) {
        const h = 10 + kulH(Math.floor(x), 2) * 12;
        P(x, Y(h), 2, gy - Y(h), '#c9d9e8');
        P(x + 0.5, Y(h) - 2, 1, 2, '#c9d9e8');
        o.d(x + 0.5, Y(h) - 3.5, 0.5, 1.5, '#d9e4ee');
        o.d(x + 1.5, Y(h), 0.5, gy - Y(h), '#b8cce0');
      }
    },
    nah(o, L) {
      const { P, W, gy, Y, d } = o,
        [w0, w1, w2, w3] = HE_K.weiss;
      const xs = L.tuerme;
      /* Bogengang von Turm zu Turm */
      const ay = Y(8);
      for (let i = 0; i + 1 < xs.length; i++) {
        const a = xs[i].x + xs[i].w,
          b = xs[i + 1].x;
        P(a, ay, b - a, 1, w0);
        P(a, ay + 1, b - a, 0.5, w2);
        d(a, ay, b - a, 0.5, '#ffffff');
        for (let x = a + 2; x < b - 1; x += 4) {
          P(x, ay + 2, 1, gy - ay - 2, w1);
          d(x + 0.5, ay + 2, 0.5, gy - ay - 2, w3);
          P(x - 1, ay + 1.5, 3, 0.5, w1);
          /* Bogen zwischen den Säulen */
          d(x + 1, ay + 2, 0.5, 0.5, w1);
          d(x + 3, ay + 2, 0.5, 0.5, w1);
        }
      }
      xs.forEach(T => {
        const { x, w, h, kup } = T,
          y0 = Y(h);
        P(x, y0, w, gy - y0, w0);
        P(x + w - 1, y0, 1, gy - y0, w2);
        d(x + w - 1.5, y0, 0.5, gy - y0, w1);
        d(x, y0, 0.5, gy - y0, '#ffffff');
        /* Balkonringe mit Schatten darunter */
        [y0 + 4, y0 + Math.round((gy - y0) * 0.55)].forEach(yy => {
          P(x - 1, yy, w + 2, 1, HE_K.gold[0]);
          d(x - 1, yy, w + 2, 0.5, HE_K.gold[1]);
          d(x, yy + 1, w, 0.5, w2);
        });
        /* Bogenfenster */
        for (let y = y0 + 6; y < gy - 4; y += 6)
          for (let k = 1; k < w - 1; k += 2) {
            P(x + k, y, 1, 3, HE_K.blau[1]);
            d(x + k, y, 0.5, 0.5, w0);
            d(x + k + 0.5, y, 0.5, 0.5, w0);
            d(x + k, y + 1, 1, 0.5, '#9ccaf0');
          }
        /* Kuppel und Nadel */
        for (let r = 0; r < 3; r += o.s) P(x + r, y0 - o.s - r, w - r * 2, o.s, kup);
        d(x + 0.5, y0 - 1, 1, 0.5, '#ffffff');
        P(x + (w >> 1), y0 - 8, 1, 5, HE_K.gold[0]);
        d(x + (w >> 1), y0 - 8, 0.5, 5, HE_K.gold[1]);
      });
      /* Bäume im Hof */
      L.baeume.forEach(p => {
        const x = p.x;
        P(x, gy - 4, 1, 4, '#8a6a44');
        P(x - 2, gy - 8, 5, 4, '#6fae5a');
        P(x - 1, gy - 9, 3, 1, '#8fc878');
        d(x - 2, gy - 8, 2, 0.5, '#8fc878');
        d(x + 2, gy - 6, 1, 2, '#4a8a3e');
        d(x - 0.5, gy - 5, 0.5, 0.5, '#e8f0a0'); /* Blüte */
      });
      o.boden('#e8e2d0', '#ffffff');
      for (let x = 0; x < W; x += 6) {
        P(x, gy + 1, o.s, o.H - gy, w2);
        d(x + 3, gy + 2, 0.5, 0.5, w2);
      }
    },
    leben(o, L) {
      const { P, gy, Y, t } = o;
      /* Lichtbahnen fallen schräg durch die Stadt */
      for (let i = 0; i * 26 < o.W + 40; i++) {
        o.a(0.08 + 0.05 * Math.sin(t * 0.6 + i * 2));
        for (let y = 0; y < gy; y += 1) P(i * 26 - 20 + y * 0.7, y, 6, 1, '#ffffff');
      }
      o.a(1);
      /* ein Stern funkelt auf den Nadeln */
      L.tuerme.forEach(T => {
        if (Math.sin(t * 2.2 + T.i * 1.9) > 0.3) {
          const x = T.x + (T.w >> 1),
            y0 = Y(T.h);
          P(x - 1, y0 - 9, 3, o.s, '#ffffff');
          P(x, y0 - 10, o.s, 3, '#ffffff');
        }
      });
    }
  },
  werk: {
    /* Farben und besonderes Stück der Werkstatt (kern/ui/42-werkstatt.js) */
    stil: { trank: ['#8ad8ff', '#3a7ab8'], dampf: '#e8f4ff', kessel: ['#6a6e7a', '#b8bcc8'], besonder: 'kristall' },
    wand(o) {
      const { P, W, gy, d } = o,
        [w0, w1, w2] = HE_K.weiss;
      P(0, 0, W, gy, w1);
      for (let x = 0; x < W; x += 14) {
        P(x, 0, 1, gy, w2);
        d(x + 1, 0, 0.5, gy, w0);
        /* Marmoradern */
        for (let k = 0; k < 6; k++) d(x + 4 + Math.sin(k + x) * 3, 3 + k * 4, 1, 0.5, '#dcd8ca');
      }
      P(0, 2, W, 1, HE_K.gold[0]);
      d(0, 2, W, 0.5, HE_K.gold[1]);
      for (let i = 0, x = 8; x < W; i++, x += 28) {
        P(x, 8, 7, gy - 12, '#b4d6ef');
        P(x + 1, 6, 5, 2, '#b4d6ef');
        P(x + 2, 5, 3, 1, '#b4d6ef');
        P(x + 3, 6, 1, gy - 10, w0);
        d(x - 0.5, 8, 0.5, gy - 12, HE_K.gold[0]);
        d(x + 7, 8, 0.5, gy - 12, HE_K.gold[0]);
        o.raster(x, gy - 8, 7, 4, '#d6e8f4');
      }
      o.boden(w2, '#ffffff');
    },
    leben(o) {
      const { W, gy, t } = o;
      for (let i = 0, x = 8; x < W; i++, x += 28) {
        o.a(0.25 + 0.1 * Math.sin(t * 0.8 + i));
        for (let y = 0; y < 10; y++) o.P(x + 7 + y * 0.6, gy - 10 + y, 4, 1, '#ffffff'); /* Licht fällt herein */
        o.a(1);
      }
    }
  }
});
