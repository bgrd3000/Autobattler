/* Autobattler · Kulisse der Dunkelelfen (Ebenen und Werkzeug: inhalt/voelker/alle/42-kulissen.js)
   Platz: filigrane, dunkle Stadt bei Nacht – fern ein Wald aus Nadeltürmen, vorn schlanke Türme mit Dornen,
   Spitzbogenfenstern und Zinnen wie Klingen, schmale Brücken mit Laternen, ein Geländer am Rand des Platzes.
   Fenster und Laternen glimmen violett und türkis, über allem der Sichelmond.
   Werk: glatte dunkle Wand mit Spitzbogen-Nischen, darin kaltes Licht, feine Ranken als Ritzung. */
const DE_K = { st: ['#120e1e', '#1a1428', '#2c2244', '#3e3060'], licht: ['#c64bd8', '#4bd8c6'] };
regKulisse('de', {
  platz: {
    /* vordere Schicht: schwarze Dornenranken mit violettem Glanz, Spitzen eines Eisenzauns */
    vorn(o) {
      const { P, d, W, H } = o;
      for (let x = 2; x < W; x += 8 + kulH(x, 1) * 20) {
        const h = 3 + kulH(x, 2) * 5;
        for (let y = 0; y < h; y += o.s) {
          const xx = x + Math.sin(y * 1.3 + x) * 1.5;
          P(xx, H - o.s - y, 1, o.s, '#0a0810');
          if (kulH(Math.floor(y * 2), x) < 0.25) P(xx + (y % 2 ? 1 : -0.5), H - o.s - y, 0.5, 0.5, '#0a0810'); /* Dorn */
        }
        d(x, H - h, 0.5, 0.5, '#7a3a9a');
        if (kulH(x, 3) < 0.35)
          for (let k = 0; k < 4; k++) {
            P(x + 6 + k * 2, H - 5, 0.5, 5, '#120e1a');
            P(x + 5.5 + k * 2, H - 6, 1.5, 1, '#120e1a');
            d(x + 6 + k * 2, H - 6.5, 0.5, 0.5, '#2c2244');
          }
      }
    },
    plan(o) {
      const tuerme = kulReihe(o, 7, 18, 12, 21).map(p => ({ ...p, w: 4 + Math.round(p.r * 3), h: 15 + p.q * 11 }));
      return { tuerme };
    },
    himmel(o) {
      const { P } = o;
      o.sky(['#07060f', '#0d0a1a', '#150f26', '#1f1433', '#2b1a40', '#3a2050']);
      /* Sichelmond mit Hof */
      const mx = Math.round(o.W * 0.18);
      o.a(0.15);
      for (let r = -7; r <= 7; r += o.s) P(mx - Math.sqrt(49 - r * r), 7 + r, 2 * Math.sqrt(49 - r * r), o.s, '#8a70b0');
      o.a(1);
      for (let r = -4; r <= 4; r += o.s) {
        const hw = Math.sqrt(16 - r * r);
        P(mx - hw, 7 + r, hw * 2, o.s, '#d8cfe8');
      }
      for (let r = -4; r <= 4; r += o.s) {
        const hw = Math.sqrt(16 - r * r);
        P(mx - hw + 2, 6 + r, hw * 2, o.s, '#0d0a1a');
      }
    },
    luft(o) {
      kulSterne(o, '#d8cfe8', 0, 0.45);
      kulVoegel(o, '#05040a'); /* Fledermäuse */
    },
    ferne(o) {
      const { P, W, gy, Y } = o;
      for (let x = 1; x < W; x += 3 + kulH(x, 2) * 4) {
        const h = 9 + kulH(Math.floor(x), 3) * 14,
          y = Y(h);
        P(x, y, 2, gy - y, '#120e1e');
        P(x + 0.5, y - 3, 1, 3, '#120e1e');
        o.d(x + 0.5, y - 5, 0.5, 2, '#120e1e');
        if (kulH(Math.floor(x), 4) < 0.5) o.d(x + 0.5, y + 3, 0.5, 0.5, '#5a3a7a');
      }
    },
    nah(o, L) {
      const { P, W, gy, Y, d } = o,
        [s0, s1, s2, s3] = DE_K.st;
      const xs = L.tuerme;
      /* Brücken zuerst (hinter den Türmen): feiner Bogen, Geländer */
      for (let i = 0; i + 1 < xs.length; i++) {
        const A = xs[i],
          B = xs[i + 1],
          by = Y(Math.min(A.h, B.h) * (0.45 + kulH(i, 8) * 0.3)),
          x0 = A.x + A.w,
          n = B.x - x0;
        for (let k = 0; k < n; k += o.s) {
          const yy = by - Math.round(Math.sin((k / n) * Math.PI) * 2 / o.s) * o.s;
          P(x0 + k, yy, o.s, 1, s2);
          d(x0 + k, yy - 1, 0.5, 0.5, s2); /* Geländer */
          if (Math.floor(k * 2) % 4 === 0) d(x0 + k, yy - 1, 0.5, 1, s2);
        }
        A.bruecke = { x: x0 + Math.round(n / 2), y: by };
      }
      xs.forEach(T => {
        const { x, w, h } = T,
          y0 = Y(h);
        P(x, y0, w, gy - y0, s1);
        d(x, y0, 0.5, gy - y0, s3);
        d(x + w - 0.5, y0, 0.5, gy - y0, s0);
        /* Zinnen wie Klingen, dann Dach mit Nadel */
        for (let k = 0; k < w; k += 1.5) P(x + k, y0 - 1.5, 0.5, 1.5, s1);
        for (let r = 0; r < 4; r += o.s) P(x + r * w * 0.12, y0 - 2 - r, w - r * w * 0.24, o.s, s1);
        P(x + w / 2 - 0.5, y0 - 10, 1, 5, s1);
        d(x + w / 2 - 0.5, y0 - 12, 0.5, 2, s2);
        /* Gesimse und Dornen */
        for (let y = y0 + 5; y < gy - 3; y += 7) {
          P(x - 0.5, y, w + 1, 0.5, s2);
          P(x - 1, y + 1, 1, 0.5, s1);
          P(x + w, y + 2, 1, 0.5, s1);
          d(x - 1.5, y + 1.5, 0.5, 0.5, s1);
          d(x + w + 1, y + 2.5, 0.5, 0.5, s1);
        }
        /* Spitzbogenfenster */
        for (let k = 0, y = y0 + 2; y < gy - 5; k++, y += 5) {
          P(x + w / 2 - 0.5, y, 1, 2.5, s0);
          d(x + w / 2 - 0.5, y - 0.5, 0.5, 0.5, s0);
        }
      });
      o.boden('#14101c', s2);
      /* Platten mit feinen Fugen, Geländer am Rand des Platzes */
      for (let x = 0; x < W; x += 5) d(x, gy + 1, 0.5, o.H - gy, '#1a1428');
      P(0, gy - 3, W, 0.5, s2);
      for (let x = 1; x < W; x += 3) {
        P(x, gy - 3, 0.5, 3, s1);
        d(x + 0.5, gy - 2.5, 1, 0.5, s1);
        d(x + 1, gy - 2, 0.5, 0.5, s1);
      }
    },
    leben(o, L) {
      const { P, gy, Y, t } = o;
      L.tuerme.forEach(T => {
        const y0 = Y(T.h);
        for (let k = 0, y = y0 + 2; y < gy - 5; k++, y += 5) {
          const v = 0.55 + 0.45 * Math.sin(t * (0.7 + kulH(T.i, k) * 1.3) + T.i * 3 + k);
          o.a(v);
          P(T.x + T.w / 2 - 0.5, y + 0.5, 1, 2, kulH(T.i, k + 9) < 0.5 ? DE_K.licht[0] : DE_K.licht[1]);
          o.a(1);
        }
        if (T.bruecke) {
          const { x, y } = T.bruecke;
          P(x, y + 1, 0.5, 1.5, DE_K.st[2]);
          o.a(0.7 + 0.3 * Math.sin(t * 2 + T.i));
          P(x - 0.5, y + 2.5, 1.5, 1, DE_K.licht[1]);
          o.a(0.15);
          P(x - 2, y + 1.5, 4, 3, DE_K.licht[1]);
          o.a(1);
        }
      });
    }
  },
  werk: {
    /* Farben und besonderes Stück der Werkstatt (kern/ui/42-werkstatt.js) */
    stil: { trank: ['#b07cff', '#5a2a8a'], dampf: '#c8b8e8', besonder: 'spinne' },
    wand(o) {
      const { P, W, gy, d } = o,
        [s0, s1, s2] = DE_K.st;
      P(0, 0, W, gy, s0);
      for (let x = 0; x < W; x += 12) {
        P(x, 0, 1, gy, s1);
        d(x + 1, 0, 0.5, gy, '#0a0812');
      }
      /* Spitzbogen-Nischen */
      for (let i = 0, x = 6; x < W; i++, x += 24) {
        P(x, 6, 5, gy - 10, '#0a0812');
        P(x + 1, 4, 3, 2, '#0a0812');
        P(x + 2, 2, 1, 2, '#0a0812');
        d(x - 0.5, 6, 0.5, gy - 10, s2);
        d(x + 0.5, 4, 0.5, 2, s2);
        d(x + 1.5, 2, 0.5, 2, s2);
        /* Ranken als Ritzung zwischen den Nischen */
        for (let k = 0; k < 10; k++) d(x + 12 + Math.sin(k * 0.8) * 2, 4 + k * 1.5, 0.5, 0.5, s2);
      }
      P(0, 0, W, 1, s2);
      o.boden('#0d0a16', s2);
    },
    leben(o) {
      const { P, W, gy, t } = o;
      for (let i = 0, x = 6; x < W; i++, x += 24) {
        o.a(0.5 + 0.3 * Math.sin(t * 1.4 + i));
        P(x + 2, 8, 1, 4, i % 2 ? DE_K.licht[0] : DE_K.licht[1]);
        o.a(0.12);
        P(x, 6, 5, gy - 10, i % 2 ? DE_K.licht[0] : DE_K.licht[1]);
        o.a(1);
      }
    }
  }
});
