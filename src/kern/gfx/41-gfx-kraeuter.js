/* Autobattler · Effekte der Kräuter-Zauber auf dem Schlachtfeld (Florens 5.12., Ideenliste Prio 9 – MC: „Jeder Zauber
   eigener Effekt“, Zaubername kurz über dem Ziel). Die Helden wirken die Zauber ihrer Tränke (21-zauber.js, Ereignis
   „zaub“ mit z = Zauber, b = Ziel, area = Getroffene); bisher zeigte das Feld davon nichts.
   KZFX[z] = { c: Farbe, r: Wirkradius, fx(ziel, quelle, getroffene, c, r) } – fx nur mit PixiJS-Effekten;
   ohne PixiJS: Ringe in der Farbe. Bausteine aus 38-gfx-fx.js (gx…) und 41-gfx-magic.js (mg…, mxZap).
   Neuer Zauber: Eintrag in KZFX (Schlüssel wie in KZS, 17-kraeuter.js). */
const KZFX = {
  /* Blendendes Licht: greller Blitz, Strahlen nach außen */
  licht: {
    c: 0xfff6d0, r: 6,
    fx([x, y], q, H, c, r) {
      gxFlash(x, y, r * 3, 0xffffff);
      mgArea(x, y, r, c, 0.9);
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * 6.283;
        mgShape(mgZig([x, y], [x + Math.cos(a) * r * 1.4, y + Math.sin(a) * r * 1.1], 0.25, 0, 1), 0xffffff, 0.5, 0.8, true);
      }
      H.forEach(([hx, hy]) => gxSparks(hx, hy, 5, 0xffffff));
    }
  },
  /* Kettenblitz: vom Helden zum ersten Ziel, dann von Getroffenem zu Getroffenem */
  blitz: {
    c: 0x9fd8ff, r: 3,
    fx(p, q, H, c) {
      const L = [q || p, ...H.map(h => [h[0], h[1]])];
      for (let i = 1; i < L.length; i++) {
        mxZap(L[i - 1], L[i], c, { n: 7, jit: 1.4 });
        gxFlash(L[i][0], L[i][1], 4, c);
        gxSparks(L[i][0], L[i][1], 6, 0xffffff);
      }
    }
  },
  /* Todesfluch: schwarzvioletter Dunst sinkt auf das Ziel, ein Ring zieht sich zusammen */
  tod: {
    c: 0x8a3aa8, r: 3,
    fx([x, y], q, H, c, r) {
      gxSmoke(x, y, 6, 2.6, 0x2a1030);
      gxSpawn({ tex: 'ring', x, y, life: 0.9, s0: r * 4, s1: r * 0.6, a0: 0.9, a1: 0.2, tint: c, rot: 0 });
      for (let i = 0; i < 12; i++)
        gxSpawn({ tex: 'spark', add: true, x: x + mgR(-3, 3), y: y + mgR(-2, 2), z: mgR(8, 14), vz: -mgR(6, 10), life: mgR(0.8, 1.2), s0: 1.2, s1: 0.4, a0: 0.9, a1: 0, tint: c });
    }
  },
  /* Geisterheulen: blasse Wellen laufen nach außen, Geisterlichter steigen auf */
  geist: {
    c: 0xbfeef0, r: 10,
    fx([x, y], q, H, c, r) {
      for (let i = 0; i < 3; i++) gxSpawn({ tex: 'ring', x, y, life: 0.8 + i * 0.3, s0: r * 0.3, s1: r * 2.3, a0: 0.8 - i * 0.2, a1: 0, tint: c, rot: 0 });
      mgUp(x, y, 14, c, r * 0.6, 10);
      H.forEach(([hx, hy]) => gxMotes(hx, hy, 3, c));
    }
  },
  /* Flutwelle: blaue Woge, Gischt nach allen Seiten */
  tiefe: {
    c: 0x3a8ae0, r: 7,
    fx([x, y], q, H, c, r) {
      gxSpawn({ tex: 'puff', x, y, life: 1.2, s0: r * 1.2, s1: r * 3, a0: 0.7, a1: 0, tint: c, rot: 0 });
      gxSpawn({ tex: 'ring', x, y, life: 0.8, s0: r * 0.5, s1: r * 2.4, a0: 1, a1: 0, tint: 0xd8f0ff, rot: 0 });
      for (let i = 0; i < 24; i++) {
        const a = Math.random() * 6.283, v = mgR(6, 12);
        gxSpawn({ tex: 'spark', x, y, z: 1, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.7, vz: mgR(6, 12), g: 30, life: mgR(0.5, 0.8), s0: 1, s1: 0.4, a0: 1, a1: 0, tint: 0xd8f0ff, drag: 2 });
      }
    }
  },
  /* Bannfluch: violetter Ring stürzt nach innen, Zauberlichter werden abgezogen */
  leere: {
    c: 0x7a5ad8, r: 10,
    fx([x, y], q, H, c, r) {
      gxSpawn({ tex: 'ring', x, y, life: 0.8, s0: r * 2.4, s1: 0.5, a0: 0.9, a1: 0.3, tint: c, rot: 0 });
      gxSpawn({ tex: 'puff', x, y, life: 1, s0: r * 2, s1: r * 0.4, a0: 0.5, a1: 0, tint: 0x1a1030, rot: 0 });
      H.forEach(([hx, hy]) => {
        gxMotes(hx, hy, 4, c);
        mxZap([hx, hy], [x, y], c, { n: 4, jit: 0.6, th: 0.5 });
      });
    }
  },
  /* Feuersturm: Flammen im ganzen Kreis, Rauch */
  sturmfeuer: {
    c: 0xff7a20, r: 8,
    fx([x, y], q, H, c, r) {
      mgArea(x, y, r, c, 1.2);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * 6.283;
        gxFire(x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.5, 5, 2.4);
      }
      gxFire(x, y, 8, 3);
    }
  },
  /* Lavastrom: glühende Fläche, Brandspuren bleiben liegen */
  lava: {
    c: 0xff4a10, r: 5,
    fx([x, y], q, H, c, r) {
      gxSpawn({ tex: 'puff', add: true, x, y, life: 1.6, s0: r * 2.4, s1: r * 2.8, a0: 0.75, a1: 0, tint: c, rot: 0 });
      gxFire(x, y, 10, 2.6);
      for (let i = 0; i < 4; i++) gxMark(x + mgR(-r, r) * 0.6, y + mgR(-r, r) * 0.5, 2.4, 0x2a1008);
      H.forEach(([hx, hy]) => gxFire(hx, hy, 3, 1.8));
    }
  },
  /* Höllenfeuer: großer Feuerball fliegt vom Helden, Explosion */
  hoellenfeuer: {
    c: 0xff5a10, r: 6,
    fx([x, y], q, H, c, r) {
      if (q) gxShot(q, [x, y], 'magic', c, 0);
      setTimeout(() => {
        if (!gfxFxOn()) return;
        gxFlash(x, y, r * 3, 0xffd080);
        mgArea(x, y, r, c, 1);
        gxFire(x, y, 16, 3.4);
        gxDust(x, y, 6, 3, 0x5a3a20, 0.6);
        gxMark(x, y, 4, 0x1a0c06);
      }, q ? 450 : 0);
    }
  },
  /* Eissturm: Eiskörner fallen, Frost legt sich auf die Fläche */
  eissturm: {
    c: 0xbfe8ff, r: 7,
    fx([x, y], q, H, c, r) {
      gxSpawn({ tex: 'puff', x, y, life: 1.6, s0: r * 2.2, s1: r * 2.6, a0: 0.55, a1: 0, tint: 0xe8f6ff, rot: 0 });
      for (let i = 0; i < 36; i++)
        gxSpawn({ tex: 'spark', add: true, x: x + mgR(-r, r), y: y + mgR(-r, r) * 0.8, z: mgR(12, 24), vz: -mgR(26, 36), life: mgR(0.4, 0.7), s0: 0.9, s1: 0.6, a0: 1, a1: 0.4, tint: c });
      H.forEach(([hx, hy]) => gxSparks(hx, hy, 4, 0xffffff));
    }
  },
  /* Steinhagel: Brocken fallen schräg von oben auf die Getroffenen */
  steinhagel: {
    c: 0xa89070, r: 3,
    fx(p, q, H) {
      (H.length ? H : [p]).forEach(([hx, hy], i) => gxShot([hx - 6, hy - 14], [hx, hy], 'rock', 0x8a7458, i * 0.12));
    }
  }
};
const kzHex = c => '#' + c.toString(16).padStart(6, '0');
hookOn('fx', f => {
  (f.ev || [])
    .filter(ev => ev.k === 'zaub' && KZFX[ev.z])
    .slice(0, 3)
    .forEach(ev => {
      const Z = KZFX[ev.z],
        p = ev.b,
        src = (f.us || []).find(o => o.id === ev.id),
        q = src ? [src.x, src.y] : null,
        H = (ev.area || []).slice(0, 10);
      num(p[0], p[1] - 6, (ev.nm || 'Zauber') + '!', 'spl');
      if (gfxFxOn()) {
        if (q) gxFlash(q[0], q[1], 6, Z.c);
        Z.fx(p, q, H, Z.c, Z.r);
      } else {
        const col = kzHex(Z.c);
        fxRing(p[0], p[1], Z.r, col);
        fxRing(p[0], p[1], Z.r * 0.6, col);
        H.forEach(([hx, hy]) => fxRing(hx, hy, 1.5, col));
      }
      H.filter(h => h[2] > 0)
        .slice(0, 6)
        .forEach(([hx, hy, v]) => num(hx, hy, '−' + Math.round(v)));
    });
});
