/* Autobattler · Kulisse der Moorbrut (Ebenen und Werkzeug: inhalt/voelker/alle/42-kulissen.js)
   Platz: Moor im Nebel – fern tote Bäume und Schilfinseln, vorn Schilfhütten auf Pfählen mit gebündeltem Dach,
   ein Steg aus Bohlen, Tümpel, Rohrkolben, ein Schlammwall mit Rattenlöchern. Licht in den Hütten, Glühwürmchen,
   Nebelbänke ziehen, Ratten huschen.
   Werk: Flechtwand aus Schilf, Lehmboden, unten Rattenlöcher. */
const MB_K = { schilf: ['#4a4424', '#6b6234', '#8a8044', '#a89850'], holz: ['#2e2a1a', '#3a3420', '#4a4228'], wasser: ['#1e3a3a', '#2a4a48', '#4a7a70'] };
regKulisse('mb', {
  platz: {
    /* vordere Schicht: dichtes Schilf mit Rohrkolben, Seerosenblätter */
    vorn(o) {
      const { P, W, H } = o;
      for (let x = 1; x < W; x += 5 + kulH(x, 1) * 14) {
        kulGras(o, x, 4 + kulH(x, 2) * 5, ['#141a10', '#26301c'], 6);
        if (kulH(x, 3) < 0.4) {
          const h = 6 + kulH(x, 4) * 3;
          P(x + 1, H - h, o.s, h, '#1a2214');
          P(x + 0.75, H - h - 2, 1, 2, '#2a1a0e');
        }
        if (kulH(x, 5) < 0.25) {
          P(x + 5, H - 1, 4, 1, '#1e3a24');
          o.d(x + 5.5, H - 1, 1, 0.5, '#3a6a3a');
        }
      }
    },
    /* Rohrkolben vorn wiegen sich leicht */
    vornLeben(o) {
      const { W, H, t } = o;
      if (!o.fein) return;
      for (let x = 1; x < W; x += 5 + kulH(x, 1) * 14)
        if (kulH(x, 3) < 0.4) {
          const h = 6 + kulH(x, 4) * 3,
            s = Math.round(Math.sin(t * 1.1 + x) * 0.6 / 0.5) * 0.5;
          if (s) {
            o.P(x + 0.75, H - h - 2, 1, 2, '#141a10');
            o.P(x + 0.75 + s, H - h - 2, 1, 2, '#2a1a0e');
          }
        }
    },
    plan(o) {
      return { huetten: kulReihe(o, 18, 30, 20, 61), waelle: kulReihe(o, 34, 60, 30, 62), tuempel: kulReihe(o, 4, 16, 10, 63) };
    },
    himmel(o) {
      o.sky(['#0f1a1a', '#152424', '#1c2e2c', '#263a34', '#33463a', '#465240']);
      /* Mond im Dunst: runde Scheibe, darüber ein Nebelschleier */
      const mx = o.W - 20;
      o.a(0.55);
      for (let r = -3; r <= 3; r += o.s) {
        const hw = Math.sqrt(9 - r * r);
        o.P(mx - hw, 6 + r, hw * 2, o.s, '#c8d4b8');
      }
      o.a(0.35);
      o.raster(mx - 5, 6, 10, 1, '#465240');
      o.a(1);
    },
    luft(o) {
      kulWolken(o, '#0c1414', 0.6);
    },
    ferne(o) {
      const { P, W, gy, Y } = o;
      /* Schilfinseln */
      for (let x = 0; x < W; x += o.s) {
        const h = 3 + 1.5 * Math.sin(x * 0.13) + (kulH(Math.floor(x * 2), 2) < 0.35 ? 1 : 0);
        P(x, Y(h), o.s, gy - Y(h), '#1a2620');
      }
      /* tote Bäume */
      for (let x = 9; x < W; x += 18 + kulH(x, 3) * 14) {
        const h = 12 + kulH(Math.floor(x), 4) * 8,
          dir = kulH(Math.floor(x), 5) < 0.5 ? 1 : -1;
        P(x, Y(h), 1, gy - Y(h), '#121a18');
        for (let k = 0; k < 5; k += o.s) P(x + dir * k, Y(h * 0.7) - k, o.s, o.s, '#121a18');
        for (let k = 0; k < 3; k += o.s) P(x - dir * k, Y(h * 0.5) - k, o.s, o.s, '#121a18');
      }
    },
    nah(o, L) {
      const { P, W, gy, Y, d } = o,
        [s0, s1, s2, s3] = MB_K.schilf,
        [h0, h1, h2] = MB_K.holz;
      /* Steg aus Bohlen auf Pfosten */
      P(0, gy - 4, W, 1, h1);
      for (let x = 0; x < W; x += 2) d(x, gy - 4, 0.5, 1, h0);
      d(0, gy - 4, W, 0.5, h2);
      for (let x = 3; x < W; x += 10) P(x, gy - 4, 1, 4, h0);
      /* Schilfhütten auf Pfählen */
      L.huetten.forEach(Hu => {
        const x = Hu.x,
          py = gy - 5,
          hh = gy - Y(9) - 2 + Math.round(Hu.r * 2),
          bw = 12 + Math.round(Hu.q * 4);
        P(x - 6, py, 1, 5, h0);
        P(x + bw - 7, py, 1, 5, h0);
        P(x - 7, py - 1, bw + 2, 1, h1);
        d(x - 7, py - 1, bw + 2, 0.5, h2);
        /* Wand aus Schilfbündeln */
        P(x - 6, py - 1 - hh, bw, hh, s1);
        for (let k = 0; k < bw; k += 2) {
          P(x - 6 + k, py - 1 - hh, 1, hh, s2);
          d(x - 6 + k + 1, py - 1 - hh, 0.5, hh, s0);
        }
        for (let y = py - hh; y < py - 1; y += 3) P(x - 6, y, bw, o.s, h1); /* Schnüre */
        /* gebündeltes Dach, Halme stehen heraus */
        for (let r = 0; r < 5; r += o.s) {
          P(x - 8 + r * 2, py - 2 - hh - r, bw + 4 - r * 4, o.s, Math.floor(r * 2) % 2 ? '#5a5228' : '#4a4424');
          d(x - 8 + r * 2, py - 2 - hh - r, 0.5, 0.5, s3);
        }
        for (let k = 0; k < 4; k++) d(x - 8.5 - k * 0.5, py - 1.5 - hh + k * 0.5, 0.5, 0.5, s0);
        P(x - 1, py - 6, 3, 5, '#14100c');
        for (let k = 0; k < 5; k++) P(x + bw - 5, py - 1 + k, 2, 1, k % 2 ? h1 : h0); /* Leiter */
      });
      /* Schlamm, Tümpel */
      o.boden('#2a2a1c', '#3a3a26');
      o.raster(0, gy + 1, W, 0.5, '#222216');
      L.tuempel.forEach(T => {
        P(T.x, gy + 1, 7 + T.r * 4, 2, MB_K.wasser[0]);
        d(T.x + 0.5, gy + 1, 6 + T.r * 4, 0.5, MB_K.wasser[1]);
      });
      /* Rohrkolben */
      for (let x = 2; x < W; x += 3) {
        if (kulH(x, 7) > 0.35) continue;
        const h = 5 + Math.floor(kulH(x, 8) * 4);
        P(x, gy - h + 2, o.s, h, '#4a5a2a');
        d(x + 0.5, gy - h + 3, 1, 0.5, '#5a6a32'); /* Blatt */
      }
      /* Schlammwall mit Rattenlöchern */
      L.waelle.forEach(Wa => {
        const x = Wa.x;
        P(x - 1, gy - 2, 14, 2, '#3a3424');
        P(x + 1, gy - 4, 10, 2, '#3a3424');
        P(x + 3, gy - 5, 6, 1, '#463e2a');
        d(x + 3, gy - 5, 6, 0.5, '#564c34');
        [2, 7].forEach(dx => {
          P(x + dx, gy - 3, 3, 3, '#0a0806');
          d(x + dx + 0.5, gy - 3.5, 2, 0.5, '#0a0806');
        });
      });
    },
    leben(o, L) {
      const { P, W, gy, Y, t } = o;
      /* Nebelbänke */
      for (let b = 0; b < 2; b++) {
        o.a(0.18);
        for (let x = 0; x < W; x += 2) P(x, Y(6 + b * 5) + Math.round(Math.sin(x * 0.09 + t * (0.3 + b * 0.2) + b * 3) * 1.5), 2, 2, '#a8b8a0');
      }
      o.a(1);
      L.huetten.forEach(Hu => {
        o.a(0.6 + 0.3 * Math.sin(t * 5 + Hu.i));
        P(Hu.x, gy - 9, 1, 2, '#e8a040');
        o.a(1);
      });
      L.tuempel.forEach(T => {
        if (Math.sin(t * 1.5 + T.i * 2) > 0) P(T.x + 2 + (T.i % 3), gy + 1, 1.5, o.s, MB_K.wasser[2]);
      });
      /* Rohrkolben wiegen sich */
      for (let x = 2; x < W; x += 3) {
        if (kulH(x, 7) > 0.35) continue;
        const s = Math.round(Math.sin(t * 1.2 + x) * 0.7 / o.s) * o.s,
          h = 5 + Math.floor(kulH(x, 8) * 4);
        P(x + s, gy - h, 1, 2, '#5a3a1e');
      }
      kulSterne(o, '#d8e060', 0.55, 0.95); /* Glühwürmchen */
      /* Augen in den Rattenlöchern, ab und zu huscht eine Ratte */
      L.waelle.forEach(Wa => {
        const x = Wa.x;
        [2, 7].forEach((dx, k) => {
          if (Math.sin(t * 0.9 + Wa.i * 3 + k * 2) > 0.2 && Math.floor(t * 3 + k) % 9) {
            P(x + dx + 0.5, gy - 2, o.s, o.s, '#e8d060');
            P(x + dx + 2, gy - 2, o.s, o.s, '#e8d060');
          }
        });
        const p = (t * 0.09 + Wa.i * 0.41) % 1;
        if (p < 0.25 && typeof bspr === 'function') {
          const q = p / 0.25,
            rx = x + 12 + (q < 0.5 ? q * 2 : 2 - q * 2) * 16;
          bspr(o.g, BSPR.mouse[Math.floor(t * 8) % 2], Math.round(o.sx(rx) * o.u), Math.round(gy * o.u) - 3, { x: '#4a4034', o: '#e8d060', l: '#2a241c', t: '#6a5a48' }, q >= 0.5);
        }
      });
    }
  },
  werk: {
    /* Farben und besonderes Stück der Werkstatt (kern/ui/42-werkstatt.js) */
    stil: { trank: ['#a8c83a', '#4a5a1a'], dampf: '#b8c8a0', besonder: 'glas' },
    wand(o) {
      const { P, W, gy, d } = o,
        [s0, s1, s2] = MB_K.schilf;
      P(0, 0, W, gy, s0);
      for (let y = 0; y < gy; y += 2)
        for (let x = (y % 4 ? 0 : 2) - 2; x < W; x += 4) {
          P(x, y, 3, 1, kulH(x, y) < 0.5 ? s1 : s2);
          d(x, y, 3, 0.5, kulH(x, y) < 0.5 ? s2 : MB_K.schilf[3]);
        }
      for (let x = 16; x < W; x += 32) {
        P(x, 0, 2, gy, MB_K.holz[0]);
        d(x, 0, 0.5, gy, MB_K.holz[2]);
      }
      o.boden('#2a2a1c', '#3a3a26');
      for (let x = Math.round(W * 0.27); x < W; x += Math.round(W * 0.31)) {
        P(x, gy - 4, 5, 4, '#0a0806');
        P(x + 1, gy - 5, 3, 1, '#0a0806');
      }
    },
    leben(o) {
      const { P, W, gy, t } = o;
      for (let i = 0, x = Math.round(W * 0.27); x < W; i++, x += Math.round(W * 0.31)) {
        if (Math.sin(t * 0.8 + i * 2.5) > 0 && Math.floor(t * 3) % 8) {
          P(x + 1, gy - 3, o.s, o.s, '#e8d060');
          P(x + 3, gy - 3, o.s, o.s, '#e8d060');
        }
      }
    }
  }
});
