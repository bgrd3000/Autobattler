/* Autobattler · Kulisse der Barbaren (Ebenen und Werkzeug: inhalt/voelker/alle/42-kulissen.js)
   Platz: Fellzelte vor verschneiten Bergen in der Abenddämmerung – fern Gipfel mit Schneekappen, davor Tannenwald,
   vorn große Zelte aus Häuten mit Nähten und Fellsaum, Schädelpfähle, Holzstapel, Schneereste.
   Rauch steigt aus den Zelten, über den Bergen Sterne und Vögel.
   Werk: im Fellzelt – Häute in Bahnen mit Nähten, Stangen, Felle am Boden, ein Geweih an der Stange. */
const BA_K = { fell: ['#5a4430', '#6b5238', '#7a5e40', '#8a6a44'], saum: '#c9b28a', holz: ['#2a2018', '#3a2a1c', '#4e3a24'], schnee: ['#9a96b0', '#c9c4d6', '#e8e4f0'] };
/* Fellzelt: Kegel aus Hautbahnen mit Nähten, Stangen ragen oben heraus; (x, gy) = Mitte am Boden */
function baZelt(o, x, gy, w, zh, k) {
  const { P, d } = o,
    [f0, f1, f2, f3] = BA_K.fell;
  for (let r = 0; r < zh; r += o.s) {
    const hw = Math.max(0.5, Math.round((((zh - r) / zh) * w) / o.s) * o.s);
    P(x - hw, gy - o.s - r, hw * 2, o.s, f1);
    /* Bahnen: senkrechte Nähte, links Licht, rechts Schatten */
    for (let b = -2; b <= 2; b++) d(x + b * hw * 0.4, gy - o.s - r, 0.5, 0.5, b === 0 ? f0 : f2);
    d(x - hw, gy - o.s - r, 0.5, 0.5, f3);
    P(x + hw - 1, gy - o.s - r, 1, o.s, f0);
  }
  /* Flicken aus anderem Fell */
  for (let i = 0; i < 3; i++) {
    const py = gy - 3 - kulH(k, i) * zh * 0.6,
      px = x + (kulH(i, k) - 0.5) * w * 0.8 * ((gy - py) / zh < 0.5 ? 1 : 0.5);
    P(px - 1, py, 2.5, 2, i % 2 ? f2 : f0);
    d(px - 1, py, 2.5, 0.5, f3);
  }
  P(x - w, gy - 2, w * 2, 2, BA_K.saum); /* Fellsaum */
  for (let i = -w; i < w; i += 1) d(i % 2 ? x + i : x + i + 0.5, gy - 0.5, 0.5, 0.5, '#a08a68');
  /* Stangen oben */
  const ty = gy - zh;
  for (let k2 = 0; k2 < 4; k2++) {
    P(x - 1.5 + k2 * 0.5, ty - 3 + k2 * 0.5, 0.5, 1, BA_K.holz[2]);
    P(x + 1 - k2 * 0.5, ty - 3 + k2 * 0.5, 0.5, 1, BA_K.holz[2]);
  }
  /* Eingang, halb zurückgeschlagen */
  P(x - 2, gy - 7, 4, 7, '#1a1210');
  for (let r = 0; r < 6; r++) P(x + 0.5 + r * 0.3, gy - 7 + r, 2 - r * 0.3, 1, f2);
}
regKulisse('ba', {
  platz: {
    /* vordere Schicht: Gras mit Schnee, Felsen mit Schneekappe, ein Tannenzweig am Rand */
    vorn(o) {
      const { W } = o;
      for (let x = 2; x < W; x += 7 + kulH(x, 1) * 18) {
        const v = kulH(x, 2);
        if (v < 0.3) {
          kulStein(o, x, 7 + v * 8, 3 + v * 5, '#1e1c24', '#3a3848');
          o.P(x - 2.5, o.H - 3 - v * 5, 5, 1, BA_K.schnee[1]);
        }
        kulGras(o, x + 3, 3 + kulH(x, 4) * 4, ['#161a14', '#2a3024'], 5);
        if (kulH(x, 5) < 0.3) o.P(x + 2, o.H - 1, 3, 1, BA_K.schnee[0]);
      }
    },
    plan(o) {
      return {
        zelte: kulReihe(o, 18, 46, 26, 91).map(p => ({ ...p, w: 7 + Math.round(p.r * 3), zh: 13 + Math.round(p.q * 4) })),
        pfahl: kulReihe(o, 40, 60, 50, 92)
      };
    },
    himmel(o) {
      o.sky(['#1c2038', '#252845', '#33304f', '#4a3a52', '#6b4a4c', '#8a5a44']);
    },
    luft(o) {
      kulSterne(o, '#e8e2f0', 0, 0.3);
      kulWolken(o, '#4a4460', 0.5, '#6a6080');
      kulVoegel(o, '#14101c');
    },
    ferne(o) {
      const { P, W, gy, Y } = o;
      /* Gipfel mit Schneekappen, Licht von links */
      for (let x = 0; x < W; x += o.s) {
        const h = 14 + 6 * Math.sin(x * 0.07) + 4 * Math.sin(x * 0.19 + 1) + 2 * Math.sin(x * 0.5),
          hl = 14 + 6 * Math.sin((x - 1) * 0.07) + 4 * Math.sin((x - 1) * 0.19 + 1) + 2 * Math.sin((x - 1) * 0.5),
          y = Y(h);
        P(x, y, o.s, gy - y, h > hl ? '#423c5a' : '#353048');
        if (h > 16) {
          const sn = Math.min(4, (h - 16) * 1.2 + 1);
          P(x, y, o.s, sn, h > hl ? BA_K.schnee[2] : BA_K.schnee[1]);
          if (kulH(Math.floor(x * 2), 4) < 0.4) o.d(x, y + sn, 0.5, 0.5, BA_K.schnee[0]);
        }
      }
      /* Tannenwald */
      for (let x = -2; x < W; x += 2.5 + kulH(Math.floor(x), 7) * 2) {
        const h = 6 + kulH(Math.floor(x * 3), 8) * 5,
          y0 = Y(h);
        for (let r = 0; r < gy - y0; r += o.s) {
          const hw = Math.min(2.5, 0.5 + r * 0.35 - (Math.floor(r) % 2) * 0.3);
          P(x - hw, y0 + r, hw * 2, o.s, '#1e2228');
        }
        o.d(x - 0.5, y0, 0.5, 1, '#2e3440');
      }
    },
    nah(o, L) {
      const { P, W, gy, Y, d } = o;
      /* Holzstapel und Schädelpfähle */
      L.pfahl.forEach(p => {
        const tx = p.x,
          h = Y(11 + p.r * 4);
        P(tx, h, 1, gy - h, '#4a3520');
        d(tx, h, 0.5, gy - h, '#5e4428');
        P(tx - 1, h - 3, 3, 3, '#e8e2d0');
        d(tx - 1, h - 1, 3, 0.5, '#b8b0a0');
        P(tx - 0.5, h - 2, 0.5, 1, '#1a1210');
        P(tx + 1, h - 2, 0.5, 1, '#1a1210');
        P(tx - 2, h - 5, 1, 2, '#e8e2d0'); /* Hörner */
        P(tx + 2, h - 5, 1, 2, '#e8e2d0');
        d(tx - 2.5, h - 5.5, 0.5, 1, '#e8e2d0');
        d(tx + 3, h - 5.5, 0.5, 1, '#e8e2d0');
        if (p.q < 0.5)
          for (let k = 0; k < 3; k++) {
            P(tx + 4, gy - 1.5 - k * 1.5, 7 - k, 1.5, k % 2 ? BA_K.holz[1] : BA_K.holz[2]);
            d(tx + 4, gy - 1.5 - k * 1.5, 0.5, 1.5, '#8a6a44');
          }
      });
      L.zelte.forEach(Z => baZelt(o, Z.x, gy, Z.w, gy - Y(Z.zh), Z.i));
      o.boden('#4a3b28', '#5c4a30');
      o.raster(0, gy + 1, W, 0.5, '#3e3020');
      for (let x = 3; x < W; x += 4 + Math.floor(kulH(x, 2) * 8)) {
        const v = kulH(x, 3);
        if (v < 0.45) {
          P(x, gy + 0.5, 3 + v * 4, 1, BA_K.schnee[1]); /* Schneereste */
          d(x + 0.5, gy + 0.5, 2, 0.5, BA_K.schnee[2]);
        } else if (v < 0.6) d(x, gy + 2, 1.5, 0.5, '#2a2018');
      }
    },
    leben(o, L) {
      const { P, t, gy, Y } = o;
      /* Rauch steigt aus jeder Zeltspitze */
      L.zelte.forEach(Z => {
        const ty = Y(Z.zh) - 3;
        for (let k = 0; k < 4; k++) {
          const p = (t * 0.3 + k / 4 + Z.i * 0.2) % 1;
          o.a(0.4 * (1 - p));
          P(Z.x + Math.sin(p * 5 + k) * 2, ty - p * 10, 2, 2, '#9a94a0');
          o.d(Z.x + Math.sin(p * 5 + k) * 2, ty - p * 10, 1, 0.5, '#c0bac8');
        }
        o.a(1);
        /* Glut im Eingang */
        o.a(0.5 + 0.3 * Math.sin(t * 6 + Z.i));
        P(Z.x - 1, gy - 2, 2, 1.5, '#e8742c');
        o.a(1);
      });
    }
  },
  werk: {
    /* Farben und besonderes Stück der Werkstatt (kern/ui/42-werkstatt.js) */
    stil: { trank: ['#8ad84a', '#4a7a2a'], besonder: 'geweih' },
    plan(o) {
      return { stangen: kulReihe(o, 22, 40, 14, 93) };
    },
    wand(o, L) {
      const { P, W, gy, d } = o;
      /* im Fellzelt: Häute in Bahnen, Nähte aus Leder */
      P(0, 0, W, gy, BA_K.fell[0]);
      for (let x = 0; x < W; x += 9) {
        const c = kulH(x, 1) < 0.5 ? BA_K.fell[1] : BA_K.fell[2];
        P(x + 1, 0, 8, gy, c);
        d(x + 1, 0, 0.5, gy, BA_K.fell[3]);
        /* Fellstruktur: kurze Striche */
        for (let y = 1; y < gy; y += 1.5) if (kulH(x + y * 3, 5) < 0.35) d(x + 2 + kulH(y, x) * 6, y, 1, 0.5, BA_K.fell[0]);
        for (let y = 2; y < gy; y += 3) {
          P(x, y, 1, 1, BA_K.saum);
          d(x + 0.5, y + 1, 0.5, 0.5, BA_K.fell[0]);
        }
      }
      L.stangen.forEach(p => {
        P(p.x, 0, 2, gy, BA_K.holz[1]);
        d(p.x, 0, 0.5, gy, BA_K.holz[2]);
        if (p.r < 0.4) {
          /* Geweih */
          P(p.x - 4, 5, 10, 1, '#d8cfb8');
          for (let k = 0; k < 3; k++) {
            P(p.x - 4 + k * 1.5, 3 - k, 1, 2, '#d8cfb8');
            P(p.x + 5 - k * 1.5, 3 - k, 1, 2, '#d8cfb8');
          }
        } else if (p.r < 0.7) {
          /* Rundschild */
          P(p.x - 3, 6, 8, 6, '#7a2e2c');
          P(p.x - 2, 5, 6, 8, '#7a2e2c');
          P(p.x, 8, 2, 2, '#8f949e');
          d(p.x - 2, 5, 6, 0.5, '#9c3f3a');
        }
      });
      o.boden('#3a2a1c', '#8a6a44');
      for (let x = 30; x < W; x += 37) {
        P(x, gy, 12, 1, BA_K.saum); /* Felle am Boden */
        d(x + 1, gy, 10, 0.5, '#e0d0b0');
      }
    }
  }
});
