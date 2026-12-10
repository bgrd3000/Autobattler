/* Autobattler · Kulisse des Sonnenreichs (Ebenen und Werkzeug: inhalt/voelker/alle/42-kulissen.js)
   Platz: Stufentempel aus Sandstein im grellen Mittagslicht – am Himmel die Sonne mit Strahlenkranz, fern Dünen
   und eine Pyramide, vorn Tempel mit fünf Stufen, Treppe, Schrein mit Golddach, Obelisken und Palmen.
   Geier kreisen, Wolken ziehen, die Palmwedel wiegen sich, Hitze flimmert über dem Sand.
   Werk: Sandsteinquader, ein Band aus Zeichen, Sonnenscheibe als Relief. */
const SR_K = { sand: ['#b08a48', '#c9a25a', '#d8b46a', '#e0be78', '#f0d890'], gold: '#e8b030' };
regKulisse('sr', {
  platz: {
    /* vordere Schicht: Wüstengras, Agaven, Steine im Sand */
    vorn(o) {
      const { P, W, H } = o;
      for (let x = 4; x < W; x += 10 + kulH(x, 1) * 22) {
        const v = kulH(x, 2);
        if (v < 0.35) {
          /* Agave: spitze Blätter fächern auf */
          for (let k = -3; k <= 3; k++) for (let y = 0; y < 4 - Math.abs(k) * 0.6; y += o.s) P(x + k * (0.4 + y * 0.25), H - o.s - y, o.s, o.s, '#4a6a3a');
        } else if (v < 0.6) kulStein(o, x, 5 + v * 6, 2 + v * 3, '#8a6a3a', '#c9a25a');
        kulGras(o, x + 5, 2 + kulH(x, 3) * 3, ['#7a6a3a', '#a89050'], 4);
      }
    },
    plan(o) {
      return { tempel: kulReihe(o, 26, 50, 16, 81) };
    },
    himmel(o) {
      const { P, W, Y } = o;
      o.sky(['#58b0e4', '#7cc4ec', '#a8d8f0', '#d4e8e4', '#f4ecc0', '#fbe08a']);
      /* Sonne */
      const sx = Math.round(W * 0.5),
        sr = 4,
        sy = Math.max(sr + 3, Y(24));
      for (let r = -sr; r <= sr; r += o.s) {
        const hw = Math.sqrt(sr * sr - r * r);
        P(sx - hw, sy + r, hw * 2 + 1, o.s, '#fffbe0');
      }
      o.raster(sx - sr - 1, sy - sr - 1, sr * 2 + 3, sr * 2 + 3, '#fff6c0');
    },
    luft(o) {
      const { P, W, Y, t } = o,
        sx = Math.round(W * 0.5),
        sr = 4,
        sy = Math.max(sr + 3, Y(24));
      /* pulsierender Strahlenkranz */
      o.a(0.25 + 0.1 * Math.sin(t * 1.5));
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2 + t * 0.1;
        for (let dd = sr + 2; dd < sr + 7; dd += o.s) P(sx + Math.cos(a) * dd, sy + Math.sin(a) * dd, o.s, o.s, '#fff6c0');
      }
      o.a(1);
      kulWolken(o, '#ffffff', 0.5, '#ffffff');
      kulVoegel(o, '#5a3a1e'); /* Geier */
    },
    ferne(o) {
      const { P, W, gy, Y } = o;
      /* Pyramide fern im Dunst */
      const px = Math.round(W * 0.22);
      for (let r = 0; r < gy - Y(14); r += o.s) {
        P(px - r, Y(14) + r, r, o.s, '#e8d0a0');
        P(px, Y(14) + r, r, o.s, '#d8bc88');
      }
      for (let x = 0; x < W; x += o.s) {
        const h = 4 + 2 * Math.sin(x * 0.05) + Math.sin(x * 0.13),
          hl = 4 + 2 * Math.sin((x - 1) * 0.05) + Math.sin((x - 1) * 0.13);
        P(x, Y(h), o.s, gy - Y(h), h > hl ? '#ecd49a' : '#e0c488'); /* Dünen mit Licht und Schatten */
      }
    },
    nah(o, L) {
      const { P, W, gy, Y, d } = o,
        [s0, s1, s2, s3, s4] = SR_K.sand;
      L.tempel.forEach(Te => {
        const x = Te.x,
          n = Te.r < 0.4 ? 4 : 5,
          sh = Math.max(2, Math.round((gy - Y(n === 4 ? 14 : 17)) / n)),
          b = n === 4 ? 17 : 21;
        for (let s = 0; s < n; s++) {
          const hw = b - s * 4,
            y = gy - (s + 1) * sh;
          P(x - hw, y, hw * 2, sh, s2);
          P(x - hw, y, hw * 2, 1, s4);
          P(x + hw - 2, y + 1, 2, sh - 1, s0);
          d(x - hw, y + sh - 0.5, hw * 2, 0.5, s1);
          for (let k = -hw + 2; k < hw - 3; k += 4) if (Math.abs(k) > 2) P(x + k, y + 1 + (sh > 2 ? 1 : 0), 1, 1, s0);
          for (let k = -hw + 1; k < hw - 2; k += 2.5) if (kulH(k * 2, s + Te.i) < 0.3) d(x + k, y + 1.5, 0.5, 0.5, s3); /* Kerben */
        }
        const ty = gy - n * sh;
        P(x - 1, ty, 3, gy - ty, s4);
        for (let y = ty + 1; y < gy; y += 2) P(x - 1, y, 3, o.s, s1);
        P(x - 3, ty - 4, 7, 4, s2);
        d(x - 3, ty - 4, 0.5, 4, s4);
        P(x - 1, ty - 3, 3, 3, '#3a2a14');
        P(x - 4, ty - 5, 9, 1, SR_K.gold);
        P(x - 2, ty - 6, 5, 1, SR_K.gold);
        d(x - 4, ty - 5, 9, 0.5, '#ffd860');
        /* Obelisk mit Goldspitze und Zeichen */
        const ox = x + 27;
        P(ox, Y(13), 2, gy - Y(13), s2);
        P(ox + 1, Y(13), 1, gy - Y(13), s0);
        P(ox, Y(13) - 2, 2, 2, SR_K.gold);
        for (let y = Y(13) + 2; y < gy - 2; y += 2) d(ox + 0.5, y, 0.5, 1, '#8a6a3a');
        /* Palme */
        const ppx = ox - 7,
          ph = gy - Y(9);
        for (let k = 0; k < ph; k++) {
          P(ppx + (k > ph / 2 ? 1 : 0), gy - 1 - k, 1, 1, '#8a6a3a');
          if (k % 2) d(ppx + (k > ph / 2 ? 1 : 0), gy - 1 - k, 1, 0.5, '#6a4a2a');
        }
      });
      o.boden('#e0c080', s4);
      for (let x = 5; x < W; x += 3 + Math.floor(kulH(x, 1) * 7)) {
        P(x, gy + 1 + (x % 2), 3, o.s, s1);
        d(x + 0.5, gy + 0.5 + (x % 2), 2, 0.5, '#f8e8b0');
      }
    },
    leben(o, L) {
      const { P, gy, Y, t } = o;
      /* Palmwedel wiegen sich */
      L.tempel.forEach(Te => {
        const ppx = Te.x + 20,
          ph = gy - Y(9),
          sw = Math.round((Math.sin(t * 0.9 + Te.i) * 0.6) / o.s) * o.s;
        [-3, -2, 2, 3].forEach(dd => P(ppx + 1 + dd + sw, gy - ph - (Math.abs(dd) === 3 ? 0 : 1), 1, 1, '#4a8a3a'));
        P(ppx + sw, gy - ph - 2, 3, 1, '#5aa04a');
        P(ppx - 3 + sw, gy - ph + 1, 1, 1, '#4a8a3a');
        P(ppx + 5 + sw, gy - ph + 1, 1, 1, '#4a8a3a');
        o.d(ppx - 4 + sw, gy - ph + 2, 0.5, 0.5, '#4a8a3a');
        o.d(ppx + 6 + sw, gy - ph + 2, 0.5, 0.5, '#4a8a3a');
      });
      /* Hitze flimmert über dem Sand */
      if (o.fein) {
        o.a(0.12);
        for (let x = 0; x < o.W; x += 3) P(x + Math.sin(t * 3 + x * 0.3), gy - 1 + Math.sin(t * 2 + x) * 0.5, 2, 0.5, '#ffffff');
        o.a(1);
      }
    }
  },
  werk: {
    /* Farben und besonderes Stück der Werkstatt (kern/ui/42-werkstatt.js) */
    stil: { trank: ['#e8b83a', '#a86a1a'], dampf: '#f0e0c0', besonder: 'sonne' },
    wand(o) {
      const { P, W, gy, d } = o,
        [s0, s1, s2, s3, s4] = SR_K.sand;
      o.quader(0, 0, W, gy, 13, 7, s1, s2, s3, s4, 5);
      P(0, 3, W, 5, s0);
      d(0, 3, W, 0.5, s3);
      for (let x = 2; x < W; x += 4) P(x, 4 + Math.floor(kulH(x, 3) * 2), 1 + Math.floor(kulH(x, 6) * 2), 2, '#3a2a14');
      o.boden(s0, s4);
    },
    leben(o) {
      const { P, W, t } = o,
        x = Math.round(W * 0.48);
      o.a(0.7 + 0.3 * Math.sin(t * 1.2));
      for (let r = -3; r <= 3; r += o.s) {
        const hw = Math.sqrt(9 - r * r);
        P(x - hw, 14 + r, hw * 2 + 1, o.s, SR_K.gold);
      }
      o.a(1);
    }
  }
});
