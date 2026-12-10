/* Autobattler · Seltene Begebenheiten: Tiere der Wildnis (39-gfx-begebenheiten.js, regBeg).
   Wildschweinrotte, Weißer Hirsch, Wolfsrudel, Wildpferde, Rentiere, Tiger, Papageien, Greif, Drache. Nur Bild. */

/* Trupp aus gleichen Tieren: Mitglieder in lockerer Reihe (u längs, v quer) */
const begTrupp = (n, lang, breit) => [...Array(n)].map((_, k) => ({ u: -k * lang + begR(-0.4, 0.4), v: begR(-breit, breit), ph: begR(0, 6), s: begR(0.85, 1.1) }));
/* Trupp zeichnen: je Mitglied Schatten und Zeichner fn(h, m, lauf) im eigenen Bezug */
function begTruppMalen(e, Z, fn, sh) {
  const ca = Math.cos(e.a),
    sa = Math.sin(e.a);
  e.m.forEach(m => {
    const x = e.x + (m.u * ca - m.v * sa) * BEG.k,
      y = e.y + (m.u * sa + m.v * ca) * BEG.k,
      hop = Math.abs(Math.sin(e.ph + m.ph)) * (e.eile > 0 ? 0.25 : 0.08);
    bgSchatten(Z.lo, x, y, (sh || 0.7) * m.s, 0.3 * m.s, e.a);
    bgBei(Z.lo, x, y - hop, e.a, h => {
      h.scale(m.s, m.s);
      fn(h, m);
    });
  });
}
/* Beine eines Vierbeiners im Lauf (Blick nach +x) */
function begBeine(h, ph, l, b, col, w) {
  const s = Math.sin(ph * 2) * l * 0.45;
  bgL(h, l * 0.55, -b, l * 0.55 + s, -b * 1.9, w, col);
  bgL(h, l * 0.55, b, l * 0.55 - s, b * 1.9, w, col);
  bgL(h, -l * 0.55, -b, -l * 0.55 - s, -b * 1.9, w, col);
  bgL(h, -l * 0.55, b, -l * 0.55 + s, b * 1.9, w, col);
}

/* Wildschweinrotte: Bache mit gestreiften Frischlingen jagt quer übers Feld */
regBeg('wildschwein', {
  n: 'Wildschweinrotte',
  b: ['herbst', 'gras', 'dschungel'],
  p: { herbst: 0.12, gras: 0.05, dschungel: 0.06 },
  start: O => Object.assign(O.quer(6), { m: [{ u: 0, v: 0, ph: 0, s: 1.2, alt: 1 }, ...begTrupp(4, 0.9, 0.9).map(m => ((m.u -= 1.2), (m.s *= 0.55), m))] }),
  schritt(e, Z) {
    const auf = begZiehen(e, Z, { v: 4.5, flucht: 8, angst: 12, rand: 6, schritt: 3 });
    begTruppMalen(e, Z, (h, m) => {
      begBeine(h, e.ph + m.ph, 0.6, 0.18, '#2a2018', 0.09);
      bgE(h, 0, 0, 0.6, 0.3, 0, m.alt ? '#4a3a2c' : '#8a6a44');
      if (m.alt) bgL(h, -0.4, 0, 0.35, 0, 0.12, '#33281e');
      else [-0.12, 0.12].forEach(v => bgL(h, -0.45, v, 0.4, v, 0.06, '#d4b888'));
      bgE(h, 0.62, 0, 0.2, 0.15, 0, m.alt ? '#3a2e22' : '#7a5a38');
      bgC(h, 0.82, 0, 0.07, '#c89a8a');
      if (m.alt) {
        bgL(h, 0.72, -0.1, 0.84, -0.18, 0.04, '#f0ead8');
        bgL(h, 0.72, 0.1, 0.84, 0.18, 0.04, '#f0ead8');
      }
    });
    return auf;
  }
});

/* Weißer Hirsch: steht still am Waldrand, leuchtet schwach, verschwindet mit großen Sätzen */
regBeg('hirsch', {
  n: 'Weißer Hirsch',
  b: ['heide', 'herbst', 'winter', 'gras'],
  p: { heide: 0.08, herbst: 0.08, winter: 0.07, gras: 0.03 },
  start: O => {
    const p = O.weit(O.rand.length ? O.rand : O.plain);
    return p && { x: p[0], y: p[1], a: begR(0, 6), bis: begR(6, 20) };
  },
  schritt(e, Z) {
    const auf = begStehen(e, Z, { angst: 22, v: 11, weide: 0.25 }),
      lauf = e.flieht,
      hop = lauf ? Math.abs(Math.sin(e.ph)) * 0.6 : 0;
    bgGlanz(Z.lo, e.x, e.y, 2.2, '235,245,255', 0.18 + 0.06 * Math.sin(Z.t * 2));
    bgSchatten(Z.lo, e.x, e.y, 1, 0.4, e.a);
    bgBei(Z.lo, e.x, e.y - hop, e.a, h => {
      if (lauf) begBeine(h, e.ph, 0.9, 0.18, '#d8dce0', 0.09);
      bgE(h, 0, 0, 0.82, 0.32, 0, '#eef0f2');
      bgE(h, -0.1, -0.1, 0.6, 0.13, 0, '#ffffff');
      bgC(h, -0.8, 0, 0.12, '#ffffff');
      bgE(h, 0.95, 0, 0.24, 0.16, 0, '#e4e6ea');
      /* Geweih: Stangen mit Enden */
      [-1, 1].forEach(s => {
        bgL(h, 0.9, 0.1 * s, 0.7, 0.62 * s, 0.06, '#d8c8a0');
        bgL(h, 0.78, 0.35 * s, 1.05, 0.5 * s, 0.045, '#d8c8a0');
        bgL(h, 0.72, 0.52 * s, 0.95, 0.75 * s, 0.045, '#d8c8a0');
        bgL(h, 0.7, 0.62 * s, 0.5, 0.8 * s, 0.045, '#d8c8a0');
      });
    });
    return auf;
  }
});

/* Wolfsrudel: graue Wölfe traben in einer Reihe über die Karte */
regBeg('wolf', {
  n: 'Wolfsrudel',
  b: ['winter', 'heide', 'totes'],
  p: { winter: 0.14, heide: 0.07, totes: 0.1 },
  start: O => Object.assign(O.quer(8), { m: begTrupp(4 + rndBild(3), 1.4, 0.6) }),
  schritt(e, Z) {
    const auf = begZiehen(e, Z, { v: 3, flucht: 7, angst: 10, rand: 10, schritt: 3 }),
      dunkel = Z.R && Z.R.bio === 'totes';
    begTruppMalen(e, Z, (h, m) => {
      begBeine(h, e.ph + m.ph, 0.55, 0.14, '#4a4c50', 0.07);
      bgL(h, -0.5, 0, -0.95, Math.sin(Z.t * 5 + m.ph) * 0.1, 0.14, dunkel ? '#3a3a40' : '#7a7c80');
      bgE(h, 0, 0, 0.55, 0.22, 0, dunkel ? '#44444c' : '#8a8c90');
      bgE(h, -0.05, -0.06, 0.4, 0.1, 0, dunkel ? '#56565e' : '#a4a6aa');
      bgE(h, 0.62, 0, 0.2, 0.14, 0, dunkel ? '#3e3e46' : '#7c7e82');
      bgL(h, 0.7, 0, 0.92, 0, 0.1, dunkel ? '#3e3e46' : '#7c7e82');
      bgC(h, 0.58, -0.12, 0.05, '#2a2a2e');
      bgC(h, 0.58, 0.12, 0.05, '#2a2a2e');
      if (dunkel) {
        bgC(h, 0.74, -0.06, 0.03, '#e8d050');
        bgC(h, 0.74, 0.06, 0.03, '#e8d050');
      }
    }, 0.6);
    return auf;
  }
});

/* Wildpferde: eine Herde galoppiert über die Steppe */
regBeg('wildpferde', {
  n: 'Wildpferde',
  b: ['steppe', 'gras', 'heide'],
  p: { steppe: 0.16, gras: 0.04, heide: 0.04 },
  start: O => Object.assign(O.quer(10), { m: begTrupp(6 + rndBild(4), 0.9, 2).map(m => ((m.c = ['#8a5a32', '#6a4428', '#b08a5a', '#3a2a20', '#d8c8a8'][rndBild(5)]), m)) }),
  schritt(e, Z) {
    const auf = begZiehen(e, Z, { v: 7, flucht: 11, angst: 14, rand: 12, schritt: 2 });
    begTruppMalen(e, Z, (h, m) => {
      begBeine(h, e.ph + m.ph, 0.85, 0.16, '#2a2018', 0.08);
      bgL(h, -0.7, 0, -1.05, Math.sin(Z.t * 12 + m.ph) * 0.12, 0.12, '#2a2018');
      bgE(h, 0, 0, 0.75, 0.28, 0, m.c);
      bgL(h, 0.45, 0, 0.9, 0, 0.18, m.c);
      bgE(h, 1, 0, 0.22, 0.13, 0, m.c);
      bgL(h, 0.35, 0, 0.85, 0, 0.06, '#2a2018');
    }, 0.85);
    return auf;
  }
});

/* Rentiere ziehen durch den Schnee */
regBeg('rentiere', {
  n: 'Rentierherde',
  b: ['winter'],
  p: 0.14,
  start: O => Object.assign(O.quer(8), { m: begTrupp(5 + rndBild(3), 1.1, 1.5) }),
  schritt(e, Z) {
    const auf = begZiehen(e, Z, { v: 1.8, flucht: 6, angst: 14, rand: 10 });
    begTruppMalen(e, Z, h => {
      begBeine(h, e.ph, 0.6, 0.15, '#3a2e24', 0.07);
      bgE(h, 0, 0, 0.62, 0.26, 0, '#7a6450');
      bgE(h, 0.3, 0, 0.25, 0.24, 0, '#e8e2d6');
      bgE(h, 0.75, 0, 0.2, 0.13, 0, '#6a5442');
      [-1, 1].forEach(s => {
        bgL(h, 0.7, 0.08 * s, 0.5, 0.45 * s, 0.045, '#c8b898');
        bgL(h, 0.58, 0.3 * s, 0.8, 0.4 * s, 0.035, '#c8b898');
      });
    }, 0.65);
    return auf;
  }
});

/* Tiger: lauert am Dschungelrand, springt dann in großen Sätzen davon */
regBeg('tiger', {
  n: 'Tiger',
  b: ['dschungel'],
  p: 0.1,
  start: O => {
    const p = O.weit(O.rand.length ? O.rand : O.plain);
    return p && { x: p[0], y: p[1], a: begR(0, 6), bis: begR(4, 16) };
  },
  schritt(e, Z) {
    const auf = begStehen(e, Z, { angst: 16, v: 10, weide: 0.3 }),
      lauf = e.flieht,
      hop = lauf ? Math.abs(Math.sin(e.ph)) * 0.4 : 0;
    bgSchatten(Z.lo, e.x, e.y, 0.95, 0.35, e.a);
    bgBei(Z.lo, e.x, e.y - hop, e.a, h => {
      if (lauf) begBeine(h, e.ph, 0.75, 0.16, '#c06a20', 0.09);
      bgL(h, -0.7, 0, -1.2, Math.sin(Z.t * 3) * 0.25, 0.09, '#c06a20');
      bgE(h, 0, 0, 0.75, 0.27, 0, '#d8802a');
      [-0.45, -0.2, 0.05, 0.3].forEach(u => bgL(h, u, -0.24, u + 0.08, 0.24, 0.06, '#2a1a10'));
      bgE(h, 0.82, 0, 0.24, 0.2, 0, '#d8802a');
      bgC(h, 0.96, 0, 0.09, '#f0e6d4');
      bgC(h, 0.72, -0.17, 0.06, '#d8802a');
      bgC(h, 0.72, 0.17, 0.06, '#d8802a');
    });
    return auf;
  }
});

/* Papageien: ein bunter Schwarm flattert hoch über die Karte */
regBeg('papageien', {
  n: 'Papageienschwarm',
  b: ['dschungel'],
  p: 0.16,
  start: O => Object.assign(O.flug(10), { m: [...Array(6 + rndBild(5))].map(() => ({ u: begR(-4, 0), v: begR(-2, 2), ph: begR(0, 6), c: [['#d83a2a', '#2a7ad8'], ['#2aa84a', '#e8d040'], ['#2a6ad8', '#e8c040'], ['#e8c040', '#2aa84a']][rndBild(4)] })) }),
  schritt(e, Z) {
    const auf = begFliegen(e, Z, 9, 0.25),
      ca = Math.cos(e.a),
      sa = Math.sin(e.a);
    e.m.forEach(m => {
      const x = e.x + m.u * ca - m.v * sa + Math.sin(Z.t * 2 + m.ph) * 0.4,
        y = e.y + m.u * sa + m.v * ca + Math.cos(Z.t * 2.3 + m.ph) * 0.4,
        w = Math.sin(Z.t * 20 + m.ph) * 0.25;
      bgE(Z.lo, x + 2, y + 3, 0.3, 0.12, e.a, 'rgba(20,14,8,.14)');
      bgBei(Z.hi, x, y, e.a, h => {
        h.fillStyle = m.c[1];
        h.beginPath();
        h.moveTo(0.1, 0);
        h.lineTo(-0.1, -0.5 - w);
        h.lineTo(-0.25, 0);
        h.lineTo(-0.1, 0.5 + w);
        h.fill();
        bgE(h, 0, 0, 0.3, 0.1, 0, m.c[0]);
        bgL(h, -0.25, 0, -0.6, 0, 0.08, m.c[0]);
        bgC(h, 0.3, 0, 0.07, '#e8e0c8');
      });
    });
    return auf || begDrin(e.x, e.y, 8);
  }
});

/* großer Flieger (Greif, Drache): Schatten weit versetzt auf LO, Körper auf HI */
function begGrossflug(e, Z, v, schatten, fn, k = 1.4) {
  const auf = begFliegen(e, Z, v, 0.08);
  bgBei(Z.lo, e.x + schatten, e.y + schatten * 1.4, e.a, h => {
    h.globalAlpha = 0.5;
    fn(h, true);
    h.globalAlpha = 1;
  }, k);
  bgBei(Z.hi, e.x, e.y, e.a, h => fn(h, false), k);
  return auf || begDrin(e.x, e.y, 10);
}
/* Schwinge eines Großfliegers: von der Schulter (0, 0) nach außen (Seite s), Spannweite w, Schlag k */
function begSchwinge(h, s, w, k, col, rand) {
  h.fillStyle = col;
  h.beginPath();
  h.moveTo(0.3, 0);
  h.lineTo(-0.1, s * w * 0.55 * k);
  h.lineTo(-0.5, s * w * k);
  h.lineTo(-0.9, s * w * 0.75 * k);
  h.lineTo(-0.8, s * w * 0.35 * k);
  h.lineTo(-0.5, 0);
  h.fill();
  if (rand) bgL(h, -0.1, s * w * 0.55 * k, -0.5, s * w * k, 0.08, rand);
}

/* Greif: hoch über dem Feld, Adlerkopf und Löwenleib */
regBeg('greif', {
  n: 'Greif',
  b: ['heide', 'winter', 'steppe', 'gras'],
  p: { heide: 0.07, winter: 0.06, steppe: 0.07, gras: 0.02 },
  start: O => O.flug(14),
  schritt(e, Z) {
    const k = 0.75 + Math.sin(Z.t * 5) * 0.25;
    return begGrossflug(e, Z, 8, 3.5, (h, sch) => {
      const S2 = sch ? 'rgba(20,14,8,.5)' : null;
      [-1, 1].forEach(s => begSchwinge(h, s, 2.4, k, S2 || '#8a6a3a', S2 ? null : '#e8dcc0'));
      bgL(h, -0.8, 0, -1.6, Math.sin(Z.t * 3) * 0.2, 0.12, S2 || '#b8904a');
      bgC(h, -1.65, Math.sin(Z.t * 3) * 0.2, 0.14, S2 || '#5a3a1a');
      bgE(h, -0.2, 0, 0.8, 0.32, 0, S2 || '#c8a060');
      bgC(h, 0.65, 0, 0.26, S2 || '#f0ece4');
      if (!S2) {
        bgL(h, 0.85, 0, 1.05, 0, 0.12, '#e8b830');
        bgC(h, 0.72, -0.1, 0.04, '#1a1410');
        bgC(h, 0.72, 0.1, 0.04, '#1a1410');
      }
    });
  }
});

/* Drache: riesiger Schatten zieht über die Schlacht, oben der Leib mit Hautschwingen */
regBeg('drache', {
  n: 'Drache',
  b: ['asche', 'totes', 'winter'],
  p: { asche: 0.12, totes: 0.05, winter: 0.03 },
  spaet: 60,
  start: O => Object.assign(O.flug(20), { c: O.bio === 'winter' ? ['#8aa0b8', '#c8d8e8'] : O.bio === 'totes' ? ['#3a4a3a', '#7a8a6a'] : ['#7a2a1e', '#c8602a'] }),
  schritt(e, Z) {
    const k = 0.7 + Math.sin(Z.t * 2.6) * 0.3,
      [c1, c2] = e.c;
    return begGrossflug(e, Z, 10, 6, (h, sch) => {
      const S2 = sch ? 'rgba(20,14,8,.55)' : null;
      [-1, 1].forEach(s => {
        h.save();
        h.scale(1.6, 1.6);
        begSchwinge(h, s, 2.6, k, S2 || c1, S2 ? null : c2);
        h.restore();
      });
      /* Schwanz mit Spitze, Leib, Hals, Kopf */
      h.strokeStyle = S2 || c1;
      h.lineWidth = 0.35;
      h.lineCap = 'round';
      h.beginPath();
      h.moveTo(-1, 0);
      h.quadraticCurveTo(-2.4, Math.sin(Z.t * 2) * 0.8, -3.6, Math.sin(Z.t * 2 + 1) * 0.5);
      h.stroke();
      bgE(h, -0.3, 0, 1.2, 0.5, 0, S2 || c1);
      bgL(h, 0.6, 0, 1.6, 0, 0.32, S2 || c1);
      bgE(h, 1.85, 0, 0.42, 0.26, 0, S2 || c1);
      if (!S2) {
        bgL(h, -1.2, 0, 1.4, 0, 0.08, c2);
        bgL(h, 1.7, -0.2, 1.4, -0.45, 0.07, '#d8d0b8');
        bgL(h, 1.7, 0.2, 1.4, 0.45, 0.07, '#d8d0b8');
        bgC(h, 1.95, -0.12, 0.05, '#f0d040');
        bgC(h, 1.95, 0.12, 0.05, '#f0d040');
      }
    });
  }
});
