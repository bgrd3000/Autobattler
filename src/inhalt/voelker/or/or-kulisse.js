/* Autobattler · Kulisse der Orks (Ebenen und Werkzeug: inhalt/voelker/alle/42-kulissen.js)
   Platz: grobe Burg vor rauchigem Abendhimmel – fern ein Vulkan und gezackte Berge, davor die Ringmauer aus
   ungleichen Blöcken, ungleiche Türme mit Wehrgängen aus Holz, Tore mit Fallgitter und Hauern, Schädelpfähle,
   Schlamm mit Pfützen und Knochen. Feuer auf den Türmen, rote Banner, glimmende Schießscharten.
   Werk: rohe Burgmauer der Schmiede – Blöcke, Stützbalken, Ketten, Trophäen-Schilde, Fackeln, ein Banner. */
const OR_K = {
  st: ['#2c2925', '#35312c', '#3d3933', '#47423a'], /* Fuge, Stein dunkel, Stein hell, Glanz */
  holz: ['#2a1c12', '#3a2a1c', '#4e3824'],
  rot: ['#7a1f1c', '#9c2f2c', '#b8423a'],
  knochen: '#e8e2d0'
};
/* grober Block-Verband: Reihen ungleicher Blöcke, oben heller Rand, unten Schatten (fein) */
function orBloecke(o, x, y, w, h, k, rh) {
  const { P } = o,
    [fu, a, b, gl] = OR_K.st;
  rh = rh || 3;
  P(x, y, w, h, fu);
  for (let r = 0; r * rh < h; r++) {
    let xx = x - (r % 2) * 2 - kulH(r, k) * 2;
    for (let c = 0; xx < x + w; c++) {
      const bw = 3 + Math.floor(kulH(r + k * 3, c) * 4),
        x0 = Math.max(x, xx),
        x1 = Math.min(x + w, xx + bw - o.s),
        y0 = y + r * rh,
        bh = Math.min(rh - o.s, y + h - y0);
      if (x1 > x0 && bh > 0) {
        const v = kulH(c + k, r * 7);
        P(x0, y0, x1 - x0, bh, v < 0.45 ? a : v < 0.96 ? b : '#33382a'); /* selten bemoost */
        o.d(x0, y0, x1 - x0, 0.5, gl);
        if (v > 0.7) o.d(x0 + 1, y0 + 1, 0.5, 0.5, fu); /* Narbe im Stein */
      }
      xx += bw;
    }
  }
}
/* Schädel auf einem Pfahl */
function orSchaedel(o, x, y) {
  const { P, d } = o;
  P(x - 1, y, 3, 2.5, OR_K.knochen);
  d(x - 1, y + 2, 3, 0.5, '#b8b0a0');
  P(x - 0.5, y + 1, 1, 1, '#1a1210');
  d(x + 1, y + 1, 0.5, 0.5, '#1a1210');
  P(x, y + 2.5, o.s, 6, OR_K.holz[1]);
}
regKulisse('or', {
  platz: {
    /* vordere Schicht: schiefe Pfähle, Felsbrocken, Knochen, totes Gras */
    vorn(o) {
      const { P, d, W, H } = o;
      for (let x = 3; x < W; x += 9 + kulH(x, 1) * 22) {
        const v = kulH(x, 2);
        if (v < 0.3) kulStein(o, x, 6 + v * 8, 3 + v * 4, '#1c1612', '#3a3028');
        else if (v < 0.5)
          for (let y = 0; y < 7; y += o.s) P(x + y * 0.3, H - o.s - y, 1, o.s, y > 5.5 ? '#8f949e' : '#1e140c'); /* Pfahl */
        else if (v < 0.6) {
          d(x, H - 1.5, 3, 0.5, '#8a8270'); /* Knochen */
          d(x - 0.5, H - 2, 0.5, 1, '#8a8270');
          d(x + 3, H - 2, 0.5, 1, '#8a8270');
        }
        kulGras(o, x + 4, 3 + kulH(x, 3) * 3, ['#1a1410', '#2e2418'], 4);
      }
    },
    plan(o) {
      /* Türme in ungleichen Abständen; jeder dritte Zwischenraum bekommt ein Tor */
      const tuerme = kulReihe(o, 6 + kulH(1, 2) * 10, 44, 34, 71).map(p => ({
        ...p,
        w: 11 + Math.round(p.r * 6),
        h: 18 + Math.round(p.q * 8),
        dach: p.r > 0.62
      }));
      return { tuerme, tore: tuerme.filter((p, i) => i % 3 === 1) };
    },
    himmel(o) {
      const { P } = o;
      o.sky(['#1a1214', '#261a1a', '#382220', '#4c2a22', '#663424', '#804222']);
      /* trübe Sonne tief im Rauch */
      const sx = Math.round(o.W * 0.7),
        sy = o.Y(24);
      for (let r = -5; r <= 5; r += o.s) {
        const hw = Math.sqrt(25 - r * r);
        P(sx - hw, sy + r, hw * 2, o.s, '#b8562a');
      }
      o.raster(sx - 6, sy - 6, 12, 12, '#c8663a');
    },
    luft(o) {
      kulWolken(o, '#1a1210', 0.55, '#3a2a24'); /* Rauch */
      kulVoegel(o, '#0e0a08');
    },
    ferne(o) {
      const { P, W, gy, Y } = o;
      /* zwei Bergketten: hinten heller (Dunst), vorn dunkler, gezackt */
      for (let x = 0; x < W; x += o.s) {
        const h1 = 13 + 5 * Math.sin(x * 0.045) + 3 * Math.sin(x * 0.17 + 2) + (kulH(Math.floor(x), 3) < 0.2 ? 1 : 0);
        P(x, Y(h1), o.s, gy - Y(h1), '#4a2a26');
      }
      /* Vulkan mit glühender Spur */
      const vx = Math.round(W * 0.28);
      for (let r = 0; r < 18; r += o.s) {
        const hw = 4 + r * 1.6;
        P(vx - hw, Y(22) + r, hw * 2, o.s, '#3a2220');
      }
      P(vx - 4, Y(22), 8, 1, '#5a2a1c');
      for (let k = 0; k < 10; k++) o.P(vx - 1 + Math.round(Math.sin(k * 0.9) * 1.5), Y(22) + 1 + k * 1.5, 1, 1.5, k < 4 ? '#e8742c' : '#a0401c');
      for (let x = 0; x < W; x += o.s) {
        const h2 = 7 + 3 * Math.sin(x * 0.07 + 1) + 2 * Math.sin(x * 0.23) + (kulH(Math.floor(x * 2), 4) < 0.15 ? 1 : 0);
        P(x, Y(h2), o.s, gy - Y(h2), '#2a1a16');
        o.d(x, Y(h2), 0.5, 0.5, '#4a2a22');
      }
      /* ferne Wachtürme */
      for (let x = 30; x < W; x += 70 + Math.floor(kulH(x, 5) * 50)) {
        const h = Y(9 + kulH(x, 6) * 3);
        P(x, h, 3, gy - h, '#22141a');
        P(x - 1, h - 1, 5, 1, '#22141a');
        o.d(x - 1, h - 1.5, 0.5, 0.5, '#22141a');
        o.d(x + 3.5, h - 1.5, 0.5, 0.5, '#22141a');
      }
    },
    nah(o, L) {
      const { P, W, gy, Y, d } = o;
      /* Ringmauer mit schiefen Zinnen, Wehrgang-Brüstung aus Holz, Schießscharten */
      const my = Y(12);
      orBloecke(o, 0, my, W, gy - my, 1);
      for (let x = 0; x < W; x += 4) {
        const sch = kulH(x, 6) < 0.3 ? 1 : 0;
        P(x, my - 2 - sch, 2.5, 2 + sch, OR_K.st[2]);
        d(x, my - 2 - sch, 2.5, 0.5, OR_K.st[3]);
        d(x + 2, my - 2 - sch, 0.5, 2 + sch, OR_K.st[0]);
      }
      P(0, my, W, 1, OR_K.st[0]);
      for (let x = 9; x < W; x += 15 + Math.floor(kulH(x, 2) * 9)) {
        P(x, my + 3, 1, 3, '#100c0a');
        d(x - 0.5, my + 2.5, 2, 0.5, OR_K.st[3]);
      }
      /* Stützbalken schräg an der Mauer */
      for (let x = 20; x < W; x += 57 + Math.floor(kulH(x, 8) * 30))
        for (let k = 0; k < gy - my - 2; k++) P(x + k * 0.5, my + 2 + k, 1.5, 1, k % 3 ? OR_K.holz[1] : OR_K.holz[2]);
      /* Türme */
      L.tuerme.forEach(T => {
        const { x, w, h } = T,
          ty = Y(h);
        orBloecke(o, x, ty, w, gy - ty, T.i + 3);
        d(x, ty, 0.5, gy - ty, OR_K.st[3]);
        P(x + w - 1, ty, 1, gy - ty, '#00000033');
        /* Wehrgang aus Holz, auskragend */
        P(x - 1.5, ty + 2, w + 3, 2, OR_K.holz[1]);
        for (let k = 0; k < w + 3; k += 1.5) d(x - 1.5 + k, ty + 2, 0.5, 2, OR_K.holz[0]);
        d(x - 1.5, ty + 2, w + 3, 0.5, OR_K.holz[2]);
        for (let k = 0; k < 3; k++) P(x - 1 + k * (w / 2 + 0.5), ty + 4, 0.5, 2.5 - k * 0.5, OR_K.holz[0]); /* Streben */
        if (T.dach) {
          /* spitzes Holzdach mit Brettern */
          for (let r = 0; r < 7; r++) P(x - 1 + r * 0.8, ty - 1 - r, w + 2 - r * 1.6, 1, r % 2 ? OR_K.holz[1] : OR_K.holz[2]);
          P(x + w / 2 - 0.5, ty - 10, 1, 3, OR_K.holz[0]);
        } else
          for (let k = 0; k < w; k += 3.5) {
            const z = kulH(T.i, k) < 0.4 ? 1 : 0;
            P(x + k, ty - 2 - z, 2.5, 2 + z, OR_K.st[2]);
            d(x + k, ty - 2 - z, 2.5, 0.5, OR_K.st[3]);
          }
        /* zwei Fensterschlitze mit hellem Sturz und ein Spieß mit Schädel */
        [ty + 8, ty + Math.round((gy - ty) * 0.6)].forEach(yy => {
          P(x + w / 2 - 0.5, yy, 1, 2.5, '#100c0a');
          d(x + w / 2 - 1, yy - 0.5, 2, 0.5, OR_K.st[3]);
        });
        orSchaedel(o, x + w + 1, ty - 6);
        /* Spieße an der Mauerkrone */
        for (let k = 0; k < 3; k++) P(x - 2 + k * 0.5, ty + 4 + k * 0.5, 1, 0.5, '#8f949e');
      });
      /* Tore mit Fallgitter und zwei Hauern */
      L.tore.forEach(T => {
        const gx = T.x + T.w + 8,
          gw = 10;
        P(gx - 1, gy - 12, gw + 2, 12, OR_K.st[0]);
        P(gx, gy - 11, gw, 11, '#120c0a');
        P(gx + 1, gy - 12.5, gw - 2, 1.5, '#120c0a');
        for (let k = 1; k < gw; k += 2) P(gx + k, gy - 11, o.s, 10, '#4a4640');
        for (let yy = gy - 9; yy < gy - 1; yy += 2.5) P(gx, yy, gw, o.s, '#4a4640');
        for (let k = 0; k < 5; k++) {
          P(gx - 2 + k * 0.3, gy - 13 + k, 1, 1, OR_K.knochen); /* Hauer */
          P(gx + gw + 1 - k * 0.3, gy - 13 + k, 1, 1, OR_K.knochen);
        }
      });
      /* Schlamm mit Pfützen, Steinen und Knochen */
      o.boden('#3a2e22', '#4a3b28');
      o.raster(0, gy + 1, W, 0.5, '#2e241a');
      for (let x = 2; x < W; x += 5 + Math.floor(kulH(x, 9) * 9)) {
        const v = kulH(x, 10);
        if (v < 0.25) {
          P(x, gy + 1.5, 6, 1, '#2a2a2e');
          d(x + 1, gy + 1.5, 3, 0.5, '#5a4a4a');
        } else if (v < 0.45) {
          P(x, gy + 2, 2, 1, '#55504a');
          d(x, gy + 2, 1, 0.5, '#6a645c');
        } else if (v < 0.5) {
          d(x, gy + 1.5, 2, 0.5, '#a8a090'); /* Knochen */
          d(x - 0.5, gy + 1.5, 0.5, 0.5, '#a8a090');
        }
      }
      /* Pfähle mit Schädeln zwischen den Türmen */
      for (let x = 14; x < W; x += 41 + Math.floor(kulH(x, 12) * 40)) orSchaedel(o, x, gy - 10);
    },
    leben(o, L) {
      const { P, gy, Y, t } = o;
      L.tuerme.forEach(T => {
        const ty = Y(T.h),
          cx = T.x + T.w / 2;
        /* Feuerkorb oder Banner, je Turm anders */
        if (!T.dach) {
          o.schein(cx, ty - 4, 11, 0.55 + 0.2 * Math.sin(t * 9 + T.i));
          P(cx - 1.5, ty - 2.5, 3, 1, '#3a3632');
          o.flamme(cx, ty - 2.5, T.i);
        }
        /* Banner unter dem Wehrgang, links oder rechts vom Fenster */
        kulBanner(o, T.x + (T.r < 0.5 ? 3 : T.w - 3), ty + 4, 3, 9, [OR_K.rot[1], '#1a1210', OR_K.rot[2]], T.i);
        /* Schießscharten glimmen */
        [ty + 8, ty + Math.round((gy - ty) * 0.6)].forEach((yy, k) => {
          if (Math.sin(t * 0.7 + T.i * 2 + k) > 0.3) {
            o.a(0.7);
            P(T.x + T.w / 2 - 0.5, yy + 0.5, 1, 1.5, '#e8742c');
            o.a(1);
          }
        });
      });
      /* Fackeln an den Toren */
      L.tore.forEach((T, i) => {
        const gx = T.x + T.w + 8;
        [gx - 3, gx + 12].forEach((x, k) => {
          o.schein(x, gy - 9, 7, 0.5 + 0.2 * Math.sin(t * 8 + i + k));
          P(x - 0.5, gy - 8, 1, 3, OR_K.holz[2]);
          o.flamme(x, gy - 8, i + k);
        });
      });
    }
  },
  werk: {
    /* Farben und besonderes Stück der Werkstatt (kern/ui/42-werkstatt.js) */
    stil: { trank: ['#9ad83a', '#4a6a1a'], kessel: ['#3a2a20', '#5a4a3a'], besonder: 'schaedel' },
    plan(o) {
      return { balken: kulReihe(o, 14, 46, 24, 33) };
    },
    wand(o, L) {
      const { P, W, gy, d } = o;
      orBloecke(o, 0, 0, W, gy, 7, 4);
      /* Stützbalken mit Querholz und Nägeln */
      L.balken.forEach(B => {
        P(B.x, 0, 3, gy, OR_K.holz[1]);
        d(B.x, 0, 0.5, gy, OR_K.holz[2]);
        d(B.x + 2.5, 0, 0.5, gy, OR_K.holz[0]);
        P(B.x - 3, 3, 9, 2, OR_K.holz[1]);
        d(B.x - 3, 3, 9, 0.5, OR_K.holz[2]);
        for (let y = 6; y < gy; y += 5) d(B.x + 1, y, 1, 0.5, '#8f949e');
        /* daran: Kette, Schild oder gekreuzte Äxte */
        const v = B.r;
        if (v < 0.35) for (let y = 5; y < 14; y += 1) P(B.x + 4 + (y % 2 ? 0.5 : 0), y, 1, 0.5, y % 2 ? '#6b6e78' : '#8f949e');
        else if (v < 0.7) {
          const sx = B.x + 6;
          P(sx, 7, 7, 8, OR_K.rot[0]);
          P(sx + 1, 15, 5, 1, OR_K.rot[0]);
          P(sx + 2, 16, 3, 1, OR_K.rot[0]);
          d(sx, 7, 7, 0.5, OR_K.rot[2]);
          P(sx + 2.5, 9, 2, 3, OR_K.knochen); /* Schädelzeichen */
          d(sx + 2.5, 10, 0.5, 0.5, '#1a1210');
          d(sx + 4, 10, 0.5, 0.5, '#1a1210');
        } else
          for (let k = 0; k < 9; k++) {
            P(B.x + 5 + k, 7 + k, 1, 1, OR_K.holz[2]);
            P(B.x + 13 - k, 7 + k, 1, 1, OR_K.holz[2]);
            if (k < 3) {
              P(B.x + 4 + k, 6, 1, 2.5, '#8f949e');
              P(B.x + 12 + k, 6, 1, 2.5, '#8f949e');
            }
          }
      });
      o.boden('#2a2018', '#4a3b28');
      o.raster(0, gy + 1, W, 0.5, '#1e1810');
    },
    leben(o, L) {
      const { P, t } = o;
      /* Fackeln an jedem zweiten Balken */
      L.balken.forEach((B, i) => {
        if (i % 2) return;
        const x = B.x - 2;
        o.schein(x, 12, 9, 0.5 + 0.2 * Math.sin(t * 8 + i));
        P(x - 0.5, 12, 1, 4, OR_K.holz[2]);
        P(x - 1, 14, 2, 1, '#55504a');
        o.flamme(x, 12, i);
      });
      /* ein langes Banner in der Mitte */
      const bx = Math.round(o.W * 0.47);
      for (let j = 0; j < 12; j++) P(bx + Math.round(Math.sin(t * 1.5 + j * 0.4) * (j / 11) * 2) / 2, 1 + j, 7, 1, j === 4 || j === 5 ? '#1a1210' : OR_K.rot[1]);
    }
  }
});
