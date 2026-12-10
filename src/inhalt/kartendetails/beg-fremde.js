/* Autobattler · Seltene Begebenheiten in Wüste, Steppe, Sumpf, Totem Land und Aschland (39-gfx-begebenheiten.js).
   Karawane, Sandhose, Geier, Irrlichter, Hexe auf dem Besen, Geisterzug, Fledermäuse, Phönix. Nur Bild. */

/* Karawane: Kamele mit Lasten und Treibern ziehen langsam über die Karte */
regBeg('karawane', {
  n: 'Karawane',
  b: ['wueste', 'steppe'],
  p: { wueste: 0.16, steppe: 0.06 },
  spaet: 20,
  start: O => Object.assign(O.quer(10), { m: [...Array(4 + rndBild(3))].map((_, k) => ({ u: -k * 1.7, v: Math.sin(k) * 0.2, ph: k * 1.3, s: 1, c: ['#9a2c34', '#2c4a7a', '#d9a63c', '#5a7a3a'][k % 4], t: k === 0 || k === 3 })) }),
  schritt(e, Z) {
    const auf = begZiehen(e, Z, { v: 1, flucht: 2.6, angst: 12, rand: 12, schritt: 1.6 });
    begTruppMalen(e, Z, (h, m) => {
      begBeine(h, e.ph + m.ph, 0.55, 0.15, '#8a6a44', 0.07);
      bgE(h, 0, 0, 0.6, 0.25, 0, '#c49a64');
      bgL(h, 0.45, 0, 0.95, 0, 0.12, '#c49a64');
      bgE(h, 1.02, 0, 0.17, 0.1, 0, '#b08a58');
      /* Packen mit Decke */
      h.fillStyle = m.c;
      h.fillRect(-0.35, -0.32, 0.5, 0.64);
      bgC(h, -0.1, 0, 0.17, '#e4d4b0');
      bgL(h, -0.6, 0, 0.6, 0, 0.03, '#5a4028');
      /* Treiber nebenher */
      if (m.t) {
        bgC(h, 0.6, 0.55, 0.17, '#e8e0cc');
        bgC(h, 0.6, 0.55, 0.09, '#7a5434');
      }
    }, 0.7);
    return auf;
  }
});

/* Sandhose: ein Staubwirbel wandert über das Feld */
regBeg('sandhose', {
  n: 'Sandhose',
  b: ['wueste', 'steppe', 'asche'],
  p: { wueste: 0.14, steppe: 0.08, asche: 0.06 },
  wx: ['klar', 'sturm'],
  start: O => Object.assign(O.quer(6), { k: [...Array(40)].map(() => ({ w: begR(0, 6.3), r: begR(0.2, 1.6), h: begR(0, 4), v: begR(4, 8) })) }),
  schritt(e, Z) {
    const auf = begFliegen(e, Z, 2.4, 0.6),
      bio = Z.R && Z.R.bio,
      rgb = bio === 'asche' ? '90,84,80' : bio === 'steppe' ? '170,150,110' : '214,180,120';
    bgGlanz(Z.lo, e.x, e.y, 2.2, rgb, 0.35);
    e.k.forEach(p => {
      p.w += p.v * Z.dt;
      p.h = (p.h + Z.dt * 1.2) % 4;
      const r = p.r * (0.5 + p.h * 0.35),
        x = e.x + Math.cos(p.w) * r,
        y = e.y + Math.sin(p.w) * r * 0.45 - p.h * 1.1;
      bgC(Z.hi, x, y, 0.12 + p.h * 0.05, `rgba(${rgb},${(0.55 - p.h * 0.11).toFixed(3)})`);
    });
    return auf || begDrin(e.x, e.y, 3);
  }
});

/* Geier kreisen über einer Stelle und ziehen später weiter */
regBeg('geier', {
  n: 'Kreisende Geier',
  b: ['wueste', 'totes', 'steppe', 'asche'],
  p: { wueste: 0.12, totes: 0.12, steppe: 0.08, asche: 0.08 },
  start: O => {
    const p = O.weit(O.plain);
    return p && { x: p[0], y: p[1], m: [...Array(3 + rndBild(2))].map((_, k) => ({ w: k * 2.1, r: begR(2.5, 4.5), v: begR(0.4, 0.6) })), weg: begR(40, 80) };
  },
  dauer: 160,
  schritt(e, Z) {
    if (e.t > e.weg) e.y -= Z.dt * 6;
    const ein = Math.min(1, e.t / 3);
    e.m.forEach(m => {
      m.w += m.v * Z.dt;
      const x = e.x + Math.cos(m.w) * m.r,
        y = e.y + Math.sin(m.w) * m.r * 0.8,
        a = m.w + Math.PI / 2;
      bgBei(Z.lo, x + 3, y + 4.2, a, h => {
        h.fillStyle = `rgba(20,14,8,${(0.18 * ein).toFixed(3)})`;
        h.fillRect(-0.15, -0.8, 0.3, 1.6);
      });
      bgBei(Z.hi, x, y, a, h => {
        h.globalAlpha = ein;
        h.fillStyle = '#2a2420';
        h.beginPath();
        h.moveTo(0.25, 0);
        h.lineTo(0, -0.85);
        h.lineTo(-0.2, -0.75);
        h.lineTo(-0.3, 0);
        h.lineTo(-0.2, 0.75);
        h.lineTo(0, 0.85);
        h.fill();
        bgC(h, 0.18, 0, 0.11, '#d8ccb8');
        bgC(h, 0.32, 0, 0.07, '#c88878');
        h.globalAlpha = 1;
      });
    });
    return begDrin(e.x, e.y, 8);
  }
});

/* Irrlichter: blasse Lichter schweben, blinken und locken – im Nebel öfter */
regBeg('irrlichter', {
  n: 'Irrlichter',
  b: ['sumpf', 'heide', 'totes'],
  p: { sumpf: 0.16, heide: 0.06, totes: 0.1 },
  dauer: 120,
  start: O => {
    const p = O.weit(O.lake.length ? O.lake : O.plain);
    return p && { x: p[0], y: p[1], hx: p[0], hy: p[1], m: [...Array(4 + rndBild(3))].map(() => ({ x: begR(-2, 2), y: begR(-2, 2), ph: begR(0, 6), v: begR(0.6, 1.4) })), aus: begR(60, 110) };
  },
  schritt(e, Z) {
    const ein = Math.min(1, e.t / 3) * Math.max(0, Math.min(1, (e.aus - e.t) / 4)),
      [d, dx, dy] = lfxNear(Z.T, e.x, e.y);
    /* weichen Truppen sacht aus, treiben sonst um ihren Platz */
    if (d < 8) {
      const q = Math.hypot(dx, dy) || 1;
      e.x += (dx / q) * 2 * Z.dt;
      e.y += (dy / q) * 2 * Z.dt;
    } else {
      e.x += Math.sin(Z.t * 0.3) * 0.4 * Z.dt;
      e.y += Math.cos(Z.t * 0.23) * 0.4 * Z.dt;
    }
    e.m.forEach(m => {
      const bl = Math.max(0, Math.sin(Z.t * m.v + m.ph)),
        x = e.x + m.x + Math.sin(Z.t * 0.7 + m.ph) * 0.8,
        y = e.y + m.y + Math.cos(Z.t * 0.5 + m.ph) * 0.6 - 0.6,
        a = bl * ein;
      if (a < 0.02) return;
      bgGlanz(Z.hi, x, y, 1.2, '150,230,210', 0.4 * a);
      bgC(Z.hi, x, y, 0.1, `rgba(230,255,245,${a.toFixed(3)})`);
      bgGlanz(Z.lo, x + 0.2, y + 1, 0.8, '150,230,210', 0.12 * a);
    });
    return e.t < e.aus;
  }
});

/* Hexe auf dem Besen: saust über die Karte, grüne Funken hinter sich */
regBeg('hexe', {
  n: 'Hexe auf dem Besen',
  b: ['heide', 'sumpf', 'totes'],
  p: { heide: 0.06, sumpf: 0.08, totes: 0.08 },
  start: O => Object.assign(O.flug(8), { fk: [] }),
  schritt(e, Z) {
    const auf = begFliegen(e, Z, 11, 0.3),
      bob = Math.sin(Z.t * 4) * 0.15;
    if (zufallBild() < Z.dt * 30) e.fk.push({ x: e.x - Math.cos(e.a) * 1.2, y: e.y - Math.sin(e.a) * 1.2 + bob, a: 1 });
    e.fk = e.fk.filter(f => (f.a -= Z.dt * 1.2) > 0);
    e.fk.forEach(f => bgGlanz(Z.hi, f.x, (f.y += Z.dt * 0.4), 0.3, '140,255,120', f.a * 0.8));
    bgE(Z.lo, e.x + 2.5, e.y + 3.5, 0.9, 0.3, e.a, 'rgba(20,14,8,.18)');
    bgBei(Z.hi, e.x, e.y + bob, e.a, h => {
      bgL(h, -1, 0, 0.9, 0, 0.08, '#7a5a34');
      h.fillStyle = '#c8a860';
      h.beginPath();
      h.moveTo(-0.9, 0);
      h.lineTo(-1.5, -0.3);
      h.lineTo(-1.45, 0.3);
      h.fill();
      bgE(h, -0.1, 0, 0.35, 0.3, 0, '#2a1e34');
      bgL(h, -0.3, 0.2, -0.7, 0.35 + Math.sin(Z.t * 12) * 0.1, 0.18, '#2a1e34');
      bgC(h, 0.15, 0, 0.32, '#1e1626');
      bgC(h, 0.15, 0, 0.13, '#3a2a48');
      bgC(h, 0.32, 0.05, 0.05, '#8ab868');
    });
    return auf || e.fk.length > 0;
  }
});

/* Geisterzug: blasse Gestalten mit Laterne wandern langsam durch alles hindurch */
regBeg('geisterzug', {
  n: 'Geisterzug',
  b: ['totes', 'sumpf'],
  p: { totes: 0.1, sumpf: 0.05 },
  wx: ['nebel', 'klar', 'regen', 'frost'],
  start: O => Object.assign(O.quer(10), { m: [...Array(5 + rndBild(3))].map((_, k) => ({ u: -k * 1.3, v: Math.sin(k * 1.7) * 0.4, ph: k })) }),
  schritt(e, Z) {
    const auf = begFliegen(e, Z, 0.9, 0.05),
      ca = Math.cos(e.a),
      sa = Math.sin(e.a),
      ein = Math.min(1, e.t / 4);
    e.m.forEach((m, k) => {
      const x = e.x + m.u * ca - m.v * sa,
        y = e.y + m.u * sa + m.v * ca + Math.sin(Z.t * 1.5 + m.ph) * 0.12,
        a = ein * (0.45 + 0.15 * Math.sin(Z.t * 2 + m.ph));
      Z.hi.globalAlpha = a;
      bgE(Z.hi, x, y, 0.32, 0.42, 0, '#d8e4ec');
      bgL(Z.hi, x, y + 0.3, x - ca * 0.5, y + 0.55 - sa * 0.5, 0.3, '#c0ccd8');
      bgC(Z.hi, x + ca * 0.08, y - 0.12, 0.2, '#e8f0f4');
      bgC(Z.hi, x + ca * 0.12, y - 0.12, 0.11, '#5a6a7a');
      Z.hi.globalAlpha = 1;
      if (k === 0) bgGlanz(Z.hi, x + ca * 0.45, y + sa * 0.45, 1.3, '200,255,200', 0.4 * ein);
    });
    return auf || begDrin(e.x, e.y, 10);
  }
});

/* Fledermäuse: ein flatternder Schwarm quer über die Karte */
regBeg('fledermaeuse', {
  n: 'Fledermausschwarm',
  b: ['totes', 'sumpf', 'dschungel'],
  p: { totes: 0.1, sumpf: 0.08, dschungel: 0.06 },
  start: O => Object.assign(O.flug(10), { m: [...Array(12 + rndBild(8))].map(() => ({ u: begR(-5, 1), v: begR(-2.5, 2.5), ph: begR(0, 6), f: begR(14, 22) })) }),
  schritt(e, Z) {
    const auf = begFliegen(e, Z, 7, 0.4),
      ca = Math.cos(e.a),
      sa = Math.sin(e.a);
    e.m.forEach(m => {
      const x = e.x + m.u * ca - m.v * sa + Math.sin(Z.t * 5 + m.ph) * 0.5,
        y = e.y + m.u * sa + m.v * ca + Math.cos(Z.t * 6 + m.ph) * 0.5,
        w = Math.sin(Z.t * m.f + m.ph);
      bgBei(Z.hi, x, y, e.a, h => {
        h.fillStyle = '#1a1418';
        h.beginPath();
        h.moveTo(0.1, 0);
        h.lineTo(-0.05, -0.45 * w);
        h.lineTo(-0.15, -0.2 * w);
        h.lineTo(-0.15, 0.2 * w);
        h.lineTo(-0.05, 0.45 * w);
        h.fill();
        bgE(h, 0, 0, 0.14, 0.07, 0, '#2a2028');
      });
    });
    return auf || begDrin(e.x, e.y, 8);
  }
});

/* Phönix: Feuervogel zieht hoch über die Karte, Funken regnen hinter ihm */
regBeg('phoenix', {
  n: 'Phönix',
  b: ['asche', 'wueste'],
  p: { asche: 0.08, wueste: 0.04 },
  start: O => Object.assign(O.flug(10), { fk: [] }),
  schritt(e, Z) {
    const auf = begFliegen(e, Z, 9, 0.15),
      k = 0.7 + Math.sin(Z.t * 4) * 0.3;
    if (zufallBild() < Z.dt * 50) e.fk.push({ x: e.x - Math.cos(e.a) * 1 + begR(-0.6, 0.6), y: e.y - Math.sin(e.a) * 1 + begR(-0.6, 0.6), a: 1, c: ['255,200,80', '255,140,40', '255,90,30'][rndBild(3)] });
    e.fk = e.fk.filter(f => (f.a -= Z.dt * 0.8) > 0);
    e.fk.forEach(f => bgGlanz(Z.hi, f.x, (f.y += Z.dt * 0.8), 0.45, f.c, f.a * 0.8));
    bgGlanz(Z.hi, e.x, e.y, 3.2, '255,170,60', 0.35);
    bgE(Z.lo, e.x + 3, e.y + 4.2, 1.6, 0.4, e.a, 'rgba(20,14,8,.16)');
    bgBei(Z.hi, e.x, e.y, e.a, h => {
      [-1, 1].forEach(s => begSchwinge(h, s, 1.9, k, '#e8602a', '#ffd060'));
      [-0.3, 0, 0.3].forEach(v => bgL(h, -0.5, 0, -1.8, v + Math.sin(Z.t * 6 + v) * 0.15, 0.1, '#ffb040'));
      bgE(h, 0, 0, 0.55, 0.22, 0, '#f08a30');
      bgC(h, 0.55, 0, 0.18, '#ffd060');
      bgL(h, 0.65, 0, 0.85, 0, 0.08, '#e8b830');
    });
    return auf || begDrin(e.x, e.y, 10) || e.fk.length > 0;
  }
});
