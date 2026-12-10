/* Autobattler · Seltene Begebenheiten im Grünland, Blütenland und Herbstwald (39-gfx-begebenheiten.js, regBeg).
   Einhorn, Feenreigen, Schäfer mit Herde, Händlerwagen, fahrender Ritter. Nur Bild. */

/* Einhorn: äst am Waldrand, flieht vor den Truppen – mit einer Spur aus Glitzern */
regBeg('einhorn', {
  n: 'Fliehendes Einhorn',
  b: ['gras', 'bluete'],
  p: { gras: 0.1, bluete: 0.14 },
  wx: ['klar', 'nebel', 'regen'],
  start: O => {
    const p = O.weit(O.rand.length ? O.rand : O.plain);
    return p && { x: p[0], y: p[1], a: begR(0, 6), bis: begR(4, 18), fk: [] };
  },
  schritt(e, Z) {
    const auf = begStehen(e, Z, { angst: 20, v: 13, weide: 0.35 }),
      lauf = e.flieht;
    /* Glitzerspur auf HI */
    if (lauf && zufallBild() < Z.dt * 40) e.fk.push({ x: e.x - Math.cos(e.a) * 1.2 + begR(-0.3, 0.3), y: e.y - Math.sin(e.a) * 1.2 + begR(-0.3, 0.3), a: 1, c: ['255,240,200', '230,200,255', '200,240,255', '255,210,230'][rndBild(4)] });
    e.fk = e.fk.filter(f => (f.a -= Z.dt * 0.9) > 0);
    e.fk.forEach(f => bgGlanz(Z.hi, f.x, f.y, 0.35, f.c, f.a * 0.9));
    const hop = lauf ? Math.abs(Math.sin(e.ph)) * 0.35 : 0,
      kopf = lauf || Math.sin(Z.t * 0.6 + e.x) > 0.2;
    bgSchatten(Z.lo, e.x, e.y, 0.95, 0.4, e.a);
    bgBei(Z.lo, e.x, e.y - hop, e.a, g => {
      /* Beine im Galopp */
      if (lauf) {
        const s = Math.sin(e.ph * 2) * 0.35;
        bgL(g, 0.45, -0.18, 0.45 + s, -0.38, 0.09, '#d8d4dc');
        bgL(g, 0.45, 0.18, 0.45 - s, 0.38, 0.09, '#d8d4dc');
        bgL(g, -0.45, -0.18, -0.45 - s, -0.38, 0.09, '#d8d4dc');
        bgL(g, -0.45, 0.18, -0.45 + s, 0.38, 0.09, '#d8d4dc');
      }
      /* Schweif: wallend, in Pastell */
      const w = Math.sin(Z.t * (lauf ? 14 : 3)) * 0.15;
      bgL(g, -0.7, 0, -1.15, w, 0.2, '#e8d8f4');
      bgL(g, -0.75, 0.05, -1.1, w + 0.15, 0.1, '#f4e0ea');
      bgE(g, 0, 0, 0.78, 0.32, 0, '#f6f4f8');
      bgE(g, -0.1, -0.1, 0.55, 0.14, 0, '#ffffff');
      /* Hals, Kopf, Mähne, Horn */
      const hx = kopf ? 0.95 : 0.8;
      bgE(g, hx, 0, 0.26, 0.17, 0, '#eeeaf2');
      bgL(g, 0.45, 0, hx - 0.05, 0, 0.12, '#c8b8e4');
      bgL(g, hx + 0.15, 0, hx + 0.6, 0, 0.07, '#e8c060');
      bgL(g, hx + 0.25, -0.03, hx + 0.45, 0.03, 0.03, '#b08830');
      bgC(g, hx + 0.05, -0.1, 0.035, '#3a3048');
      bgC(g, hx + 0.05, 0.1, 0.035, '#3a3048');
    });
    if (!lauf) bgGlanz(Z.hi, e.x + 1.8 * Math.cos(e.a), e.y + 1.8 * Math.sin(e.a), 0.8, '255,236,180', 0.25 + 0.2 * Math.sin(Z.t * 3));
    return auf || e.fk.length > 0;
  }
});

/* Feenreigen: kleine Lichter tanzen im Kreis über der Wiese; kommen Truppen, stieben sie auseinander und verlöschen */
regBeg('feen', {
  n: 'Tanzende Feen',
  b: ['gras', 'bluete', 'heide', 'herbst'],
  p: { gras: 0.12, bluete: 0.16, heide: 0.08, herbst: 0.06 },
  wx: ['klar', 'nebel', 'frost'],
  dauer: 150,
  start: O => {
    const p = O.weit(O.rand.length ? O.rand : O.plain);
    if (!p) return null;
    const n = 5 + rndBild(3),
      F = ['255,230,150', '200,255,220', '230,200,255', '190,225,255'];
    return { x: p[0], y: p[1], n, f: [...Array(n)].map((_, k) => ({ w: (k / n) * 6.283, c: F[k % 4], x: 0, y: 0, vx: 0, vy: 0, a: 1 })), aus: begR(60, 120) };
  },
  schritt(e, Z) {
    const [d] = lfxNear(Z.T, e.x, e.y);
    if (!e.weg && (d < 10 || e.t > e.aus)) {
      e.weg = true;
      e.f.forEach(f => {
        const w = f.w + begR(-0.4, 0.4);
        f.vx = Math.cos(w) * begR(4, 8);
        f.vy = Math.sin(w) * begR(4, 8);
      });
    }
    const ein = Math.min(1, e.t / 2);
    /* Feenring am Boden, schwach leuchtend */
    if (!e.weg) {
      Z.lo.strokeStyle = `rgba(220,255,200,${(0.18 * ein * (0.7 + 0.3 * Math.sin(Z.t * 2))).toFixed(3)})`;
      Z.lo.lineWidth = 0.18;
      Z.lo.beginPath();
      Z.lo.ellipse(e.x, e.y, 2.6, 2.1, 0, 0, 7);
      Z.lo.stroke();
    }
    let da = 0;
    e.f.forEach((f, k) => {
      if (e.weg) {
        f.x += f.vx * Z.dt;
        f.y += f.vy * Z.dt;
        f.a -= Z.dt * 0.6;
      } else {
        const w = f.w + Z.t * 1.1;
        f.x = Math.cos(w) * 2.4 + Math.sin(Z.t * 3 + k) * 0.2;
        f.y = Math.sin(w) * 1.9 - 0.4 - Math.abs(Math.sin(Z.t * 4 + k * 1.7)) * 0.5;
      }
      if (f.a <= 0) return;
      da++;
      const x = e.x + f.x,
        y = e.y + f.y,
        a = f.a * ein,
        fl = 0.16 + Math.abs(Math.sin(Z.t * 30 + k)) * 0.2;
      bgC(Z.lo, x + 0.3, y + 0.9, 0.12, `rgba(20,14,8,${(0.15 * a).toFixed(3)})`);
      bgGlanz(Z.hi, x, y, 0.7, f.c, 0.6 * a);
      bgE(Z.hi, x - 0.13, y - 0.05, fl, 0.07, -0.5, `rgba(255,255,255,${(0.75 * a).toFixed(3)})`);
      bgE(Z.hi, x + 0.13, y - 0.05, fl, 0.07, 0.5, `rgba(255,255,255,${(0.75 * a).toFixed(3)})`);
      bgC(Z.hi, x, y, 0.07, `rgba(255,255,240,${a.toFixed(3)})`);
    });
    return da > 0;
  }
});

/* Schäfer mit Herde und Hund zieht über die Wiese; eilt, wenn Truppen kommen */
regBeg('schaefer', {
  n: 'Schäfer mit Herde',
  b: ['gras', 'heide', 'bluete', 'herbst'],
  p: 0.1,
  spaet: 20,
  start: O => {
    const e = O.quer(8),
      m = [...Array(7 + rndBild(4))].map(() => ({ u: begR(-4.5, 0), v: begR(-1.6, 1.6), ph: begR(0, 6), s: begR(0.85, 1.1) }));
    return Object.assign(e, { m });
  },
  schritt(e, Z) {
    const auf = begZiehen(e, Z, { v: 1.1, flucht: 3.2, angst: 14, rand: 12 }),
      g = Z.lo,
      ca = Math.cos(e.a),
      sa = Math.sin(e.a),
      at = (u, v) => [e.x + (u * ca - v * sa) * BEG.k, e.y + (u * sa + v * ca) * BEG.k];
    e.m.forEach(m => {
      const [x, y] = at(m.u + Math.sin(Z.t * 0.7 + m.ph) * 0.2, m.v),
        hop = e.eile > 0 ? Math.abs(Math.sin(e.ph + m.ph)) * 0.12 : 0;
      bgSchatten(g, x, y, 0.42 * m.s, 0.3 * m.s, e.a);
      bgBei(g, x, y - hop, e.a, h => {
        bgE(h, 0, 0, 0.4 * m.s, 0.28 * m.s, 0, '#e4e0d4');
        bgC(h, -0.12, -0.08, 0.16 * m.s, '#f2efe6');
        bgC(h, 0.1, 0.08, 0.14 * m.s, '#f4f1e8');
        bgE(h, 0.42 * m.s, 0, 0.13, 0.1, 0, '#3a3430');
      });
    });
    /* Hund kreist um die Herde */
    const hw = Z.t * 1.6,
      [hx, hy] = at(-2.2 + Math.cos(hw) * 3, Math.sin(hw) * 2.4);
    bgBei(g, hx, hy, e.a + Math.PI / 2 + hw, h => {
      bgE(h, 0, 0, 0.3, 0.12, 0, '#6a4a2a');
      bgC(h, 0.3, 0, 0.1, '#4a3420');
      bgL(h, -0.28, 0, -0.45, Math.sin(Z.t * 12) * 0.1, 0.05, '#6a4a2a');
    });
    /* Schäfer mit Stab hinten */
    const [sx, sy] = at(-5.6, 0.4);
    bgSchatten(g, sx, sy, 0.32, 0.22, 0);
    bgBei(g, sx, sy, e.a, h => {
      bgE(h, 0, 0, 0.2, 0.3, 0, '#6a5034');
      bgC(h, 0.02, 0, 0.13, '#d8b088');
      bgE(h, 0.02, 0, 0.16, 0.18, 0, '#7a6a3a');
      bgL(h, 0.1, 0.3, 0.65, 0.42, 0.05, '#5a4028');
    });
    return auf;
  }
});

/* Händlerwagen: Ochse zieht einen Planwagen über die Karte, ein Knecht geht nebenher */
regBeg('wagen', {
  n: 'Händlerwagen',
  b: ['gras', 'herbst', 'bluete', 'steppe'],
  p: { gras: 0.1, herbst: 0.1, bluete: 0.08, steppe: 0.06 },
  spaet: 25,
  start: O => O.quer(8),
  schritt(e, Z) {
    const auf = begZiehen(e, Z, { v: 1, flucht: 2.4, angst: 12, rand: 10 }),
      g = Z.lo,
      w = Math.sin(e.ph) * 0.04;
    bgSchatten(g, e.x - Math.cos(e.a) * 1.2 * BEG.k, e.y - Math.sin(e.a) * 1.2 * BEG.k, 2.2, 0.8, e.a);
    bgBei(g, e.x, e.y, e.a, h => {
      /* Ochse vorn */
      bgE(h, 0.9, 0, 0.55, 0.3, 0, '#7a5a3a');
      bgC(h, 1.45, 0, 0.18, '#6a4a2e');
      bgL(h, 1.45, -0.2, 1.6, -0.35, 0.06, '#e0d6c0');
      bgL(h, 1.45, 0.2, 1.6, 0.35, 0.06, '#e0d6c0');
      bgL(h, 0.35, 0, -0.35, 0, 0.06, '#4a3420');
      /* Räder */
      [[-0.6, -0.55], [-0.6, 0.55], [-2, -0.55], [-2, 0.55]].forEach(([u, v]) => {
        h.fillStyle = '#3a2a1a';
        h.fillRect(u - 0.25, v - 0.06 + w, 0.5, 0.12);
      });
      /* Wagen mit Plane und Spriegeln */
      h.fillStyle = '#6a4a2a';
      h.fillRect(-2.4, -0.5, 2.1, 1);
      bgE(h, -1.35, 0, 1.05, 0.55, 0, '#e8dcc0');
      bgE(h, -1.45, -0.15, 0.85, 0.25, 0, '#f6eed8');
      [-2, -1.35, -0.7].forEach(u => bgL(h, u, -0.5, u, 0.5, 0.04, '#b8a888'));
      /* Kutscher */
      bgC(h, -0.25, 0.15, 0.15, '#2c4a7a');
      bgC(h, -0.22, 0.15, 0.09, '#d8b088');
    });
    /* Knecht nebenher */
    const ux = Math.cos(e.a),
      uy = Math.sin(e.a),
      kx = e.x + (-0.5 * ux + uy) * BEG.k,
      ky = e.y + (-0.5 * uy - ux) * BEG.k;
    bgC(g, kx, ky, 0.18 * BEG.k, '#5a6a2a');
    bgC(g, kx, ky, 0.1 * BEG.k, '#d8b088');
    return auf;
  }
});

/* Fahrender Ritter auf Questfahrt: Wappenrock, Lanze mit Wimpel, trabt über das Feld */
regBeg('ritter', {
  n: 'Fahrender Ritter',
  b: ['gras', 'bluete', 'herbst'],
  p: 0.07,
  spaet: 30,
  start: O => Object.assign(O.quer(6), { c: [['#2c4a9a', '#e8d070'], ['#9a2c34', '#f0ece0'], ['#2c6a3a', '#e8d070']][rndBild(3)] }),
  schritt(e, Z) {
    const auf = begZiehen(e, Z, { v: 3.2, flucht: 7, angst: 10, rand: 6, schritt: 3 }),
      [c1, c2] = e.c,
      hop = Math.abs(Math.sin(e.ph)) * 0.08;
    bgSchatten(Z.lo, e.x, e.y, 1, 0.42, e.a);
    bgBei(Z.lo, e.x, e.y - hop, e.a, h => {
      const s = Math.sin(e.ph * 2) * 0.25;
      [[0.45, -0.2, s], [0.45, 0.2, -s], [-0.45, -0.2, -s], [-0.45, 0.2, s]].forEach(([u, v, q]) => bgL(h, u, v, u + q, v * 1.8, 0.08, '#4a3424'));
      bgL(h, -0.7, 0, -1, Math.sin(Z.t * 9) * 0.12, 0.12, '#3a2a1a');
      bgE(h, 0, 0, 0.8, 0.34, 0, '#8a6a4a');
      /* Schabracke in den Wappenfarben */
      bgE(h, -0.1, 0, 0.6, 0.4, 0, c1);
      h.fillStyle = c2;
      h.fillRect(-0.45, -0.06, 0.7, 0.12);
      bgE(h, 0.85, 0, 0.25, 0.14, 0, '#7a5a3a');
      /* Reiter mit Helm und Federbusch */
      bgE(h, -0.05, 0, 0.22, 0.3, 0, '#9aa0a8');
      bgC(h, 0.02, 0, 0.15, '#c4c8d0');
      bgL(h, 0, 0, -0.35, Math.sin(Z.t * 6) * 0.05, 0.08, c2);
      /* Lanze mit Wimpel */
      bgL(h, -0.4, 0.3, 1.9, 0.18, 0.06, '#7a5a34');
      h.fillStyle = c1;
      h.beginPath();
      h.moveTo(1.5, 0.2);
      h.lineTo(1.05, 0.2 + 0.08 + Math.sin(Z.t * 10) * 0.06);
      h.lineTo(1.5, 0.36);
      h.fill();
    });
    return auf;
  }
});
