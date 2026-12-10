/* Autobattler · Kulisse der Zwerge (Ebenen und Werkzeug: inhalt/voelker/alle/42-kulissen.js)
   Platz: blockige Steinhalle, hohe Säulen in drei Tiefen bis weit in die Ferne. Hinten Glut am Ende der Halle und
   kleine dunkle Säulen (gleiten leicht), vorn breite Säulen aus Quadern mit Kapitell, Sockel, Runenband und Banner,
   Deckenbalken, Bodenplatten. Feuerschalen brennen, die Runen glimmen.
   Werk: große Quader, Wandpfeiler, ein Band aus Runen, Werkzeug an Haken. */
const ZW_K = { st: ['#1a1b22', '#24262e', '#2a2c35', '#383b46', '#444752', '#5c606c'], rune: '#5fb4e8', gold: '#c9a24a', blau: '#3a5f8a' };
regKulisse('zw', {
  platz: {
    /* vordere Schicht: Geröll, Erzbrocken mit Glanz, ein Lorengleis */
    vorn(o) {
      const { P, d, W, H } = o;
      P(0, H - 1, W, 0.5, '#2a2420');
      for (let x = 0; x < W; x += 3) d(x, H - 0.5, 1.5, 0.5, '#1a1612'); /* Schwellen */
      for (let x = 4; x < W; x += 10 + kulH(x, 1) * 24) {
        const v = kulH(x, 2);
        kulStein(o, x, 5 + v * 7, 2 + v * 4, '#16171c', '#33353e');
        if (v < 0.4) {
          d(x - 1, H - 2, 0.5, 0.5, '#5fb4e8'); /* Erz */
          d(x + 1, H - 3, 0.5, 0.5, '#c9a24a');
        }
      }
    },
    plan(o) {
      return { saeulen: kulReihe(o, 9, 27, 0, 31), schalen: kulReihe(o, 22, 54, 0, 32) };
    },
    /* Hintergrund der Halle: dunkle Rückwand, Glut am fernen Ende */
    himmel(o) {
      const { P, W, gy, Y } = o;
      P(0, 0, W, gy, '#101116');
      o.raster(0, Y(14), W, 4, '#181a22');
      /* Treppe im Fernen */
      for (let k = 0; k < 6; k++) P(W / 2 - 14 + k * 2, Y(6) + k, 28 - k * 4, 1, k % 2 ? '#1d1f26' : '#24262e');
    },
    luft(o) {
      o.schein(o.W / 2, o.Y(6), Math.min(90, o.W * 0.3), 0.45 + 0.1 * Math.sin(o.t * 1.3));
    },
    /* ferne Säulen in zwei Reihen, Boden steigt an */
    ferne(o) {
      const { P, W, gy, Y } = o;
      P(0, Y(8), W, gy - Y(8), '#17181e');
      P(0, Y(5), W, gy - Y(5), '#1d1f26');
      o.raster(0, Y(5) - 0.5, W, 1, '#1d1f26');
      P(0, 0, W, Y(21) < 2 ? 2 : Y(21), '#1a1b22');
      [
        [8, 2, '#1c1d25', '#24262f', 8, 20, 1],
        [15, 3, '#2a2c35', '#383b46', 5, 23, 4]
      ].forEach(([sp, cw, c, hi, fuss, kopf, x0], dd) => {
        for (let x = x0; x < W + cw; x += sp) {
          const y0 = Y(kopf),
            y1 = Y(fuss);
          P(x, y0, cw, y1 - y0, c);
          P(x, y0, o.s, y1 - y0, hi);
          if (dd) {
            P(x - 1, y0, cw + 2, 2, hi);
            P(x - 1, y1 - 2, cw + 2, 2, c);
            o.d(x - 1, y1 - 2, cw + 2, 0.5, hi);
            for (let y = y0 + 3; y < y1 - 2; y += 3) o.d(x, y, cw, 0.5, '#24262e'); /* Fugen */
          }
        }
      });
    },
    nah(o, L) {
      const { P, W, gy, Y, d } = o,
        S = ZW_K.st;
      /* vordere Säulen aus Quadern */
      L.saeulen.forEach(p => {
        const x = p.x,
          cw = 6,
          y0 = Y(28),
          y1 = gy;
        for (let y = y0; y < y1; y += 3) {
          const v = kulH(p.i, Math.floor(y));
          P(x, y, cw, 3, v < 0.5 ? S[4] : S[3]);
          d(x, y, cw, 0.5, S[5]);
          d(x + cw - 0.5, y, 0.5, 3, S[2]);
          if (v > 0.85) d(x + 1 + v * 3, y + 1.5, 1, 0.5, S[2]); /* Riss */
        }
        P(x, y0, o.s, y1 - y0, S[5]);
        /* Kapitell und Sockel, gestuft */
        P(x - 1, y0, cw + 2, 1.5, S[5]);
        P(x - 1.5, y0 + 1.5, cw + 3, 1, S[4]);
        d(x - 1.5, y0 + 2.5, cw + 3, 0.5, S[1]);
        P(x - 1.5, y1 - 2, cw + 3, 2, S[3]);
        d(x - 1.5, y1 - 2, cw + 3, 0.5, S[5]);
        P(x - 1, y1 - 3, cw + 2, 1, S[4]);
        /* Runenband (die Zeichen glimmen in leben) */
        P(x, Y(14) - 0.5, cw, 3, S[2]);
        if (o.hoch) {
          /* Banner mit Rune */
          P(x, Y(24), cw, 1, ZW_K.gold);
          for (let j = 0; j < 8; j++) P(x + 1, Y(24) + 1 + j, cw - 2, 1, j === 3 || j === 4 ? ZW_K.gold : ZW_K.blau);
          d(x + 1, Y(24) + 1, 0.5, 8, '#4a75a8');
          P(x + 1, Y(24) + 9, 1, 1, ZW_K.blau);
          P(x + cw - 2, Y(24) + 9, 1, 1, ZW_K.blau);
        }
      });
      /* Deckenbalken vorn mit Nieten */
      P(0, 0, W, 2, '#30333c');
      P(0, 2, W, 1, S[4]);
      for (let x = 2; x < W; x += 6) d(x, 0.5, 0.5, 0.5, S[5]);
      /* Bodenplatten */
      o.boden('#2e3038', S[4]);
      for (let x = 0; x < W; x += 8) {
        P(x, gy + 1, o.s, o.H - gy, S[1]);
        d(x + 0.5, gy + 1, 7, 0.5, '#3a3c44');
      }
      /* Feuerschalen auf Dreifuß */
      L.schalen.forEach(p => {
        const x = p.x;
        P(x - 1, gy - 3, 5, 1, S[5]);
        P(x, gy - 2, 3, 1, '#30333c');
        P(x - 0.5, gy - 1, 0.5, 1, '#30333c');
        P(x + 3, gy - 1, 0.5, 1, '#30333c');
        P(x + 1.25, gy - 1, 0.5, 1, '#30333c');
      });
    },
    leben(o, L) {
      const { P, gy, Y, t } = o;
      L.saeulen.forEach(p => {
        o.a(0.55 + 0.35 * Math.sin(t * 1.1 + p.x));
        for (let k = 1; k < 6; k += 1.5) P(p.x + k, Y(14), o.s, 2, ZW_K.rune);
        o.a(1);
      });
      L.schalen.forEach(p => {
        o.schein(p.x + 1, gy - 5, 12, 0.6 + 0.2 * Math.sin(t * 8 + p.i));
        o.flamme(p.x + 1, gy - 3, p.i);
      });
    }
  },
  werk: {
    /* Farben und besonderes Stück der Werkstatt (kern/ui/42-werkstatt.js) */
    stil: { trank: ['#ff9a3c', '#a84a1a'], dampf: '#c8c0b8', besonder: 'zahnrad' },
    plan(o) {
      return { pfeiler: kulReihe(o, 18, 36, 0, 34) };
    },
    wand(o, L) {
      const { P, W, gy, d } = o,
        S = ZW_K.st;
      o.quader(0, 0, W, gy, 16, 8, S[0], S[1], S[2], S[3], 3);
      L.pfeiler.forEach(p => {
        const x = p.x;
        P(x, 0, 5, gy, S[3]);
        P(x, 0, 1, gy, S[5]);
        d(x + 4.5, 0, 0.5, gy, S[1]);
        P(x - 1, 0, 7, 2, S[4]);
        P(x - 1, gy - 2, 7, 2, S[4]);
        d(x - 1, gy - 2, 7, 0.5, S[5]);
        /* Werkzeug an Haken: Hammer oder Zange */
        if (p.r < 0.5) {
          P(x + 8, 6, 1, 8, '#6b5433');
          P(x + 6.5, 5, 4, 2, '#8f949e');
          d(x + 6.5, 5, 4, 0.5, '#c9ccd6');
        } else {
          for (let k = 0; k < 8; k++) {
            P(x + 7 + k * 0.25, 5 + k, 0.5, 1, '#8f949e');
            P(x + 10 - k * 0.25, 5 + k, 0.5, 1, '#6b6e78');
          }
        }
      });
      P(0, 3.5, W, 2, S[2]); /* Runenband */
      d(0, 3.5, W, 0.5, S[4]);
      o.boden('#24262e', S[4]);
    },
    leben(o) {
      const { P, W, t } = o;
      o.a(0.5 + 0.3 * Math.sin(t * 1.2));
      for (let x = 2; x < W; x += 4) P(x, 4, kulH(x, 4) < 0.5 ? 2 : 1, 1, ZW_K.rune);
      o.a(1);
    }
  }
});
