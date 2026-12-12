/* Autobattler · Lager im Gelände
   Das Lager steht auf einem festen Platz je Karte und Seite (campSpot, 21-combat.js) und wird hier ins Geländebild
   gemalt, damit es zur Landschaft gehört: zertrampelter Boden, ein Weg zum Schlachtfeld und einer nach hinten zum Tross,
   Pfähle als Schutzzaun nach vorn, Feuerstelle, Holzstapel, Fässer, Kisten und Heu.
   Aufruf aus paint (41-board.js) vor den Wahrzeichen; Bildschirm-Koordinaten, PX Bildpunkte je Schritt. */
const CAMPG = bioTeil('lager', true);
const campMap = () => (typeof S === 'undefined' || !S ? null : S.phase === 'build' ? S.map : S.bmap || S.map);
function paintCamps(g, R, PX) {
  const m = campMap();
  if (!m || typeof campSpot !== 'function') return;
  const C = CAMPG[R.bio] || CAMPG.gras,
    F = uForm({ t: 'KNG', s: 1 }),
    lat = isLat(m),
    rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`,
    wet = (x, y) => R.dep[ci(x, y)] > 0.1,
    bushy = (x, y) => [TC.forest, TC.village, TC.ruins, TC.hedge].includes(R.ter[ci(x, y)]),
    /* Faux-3D (details-lager-3d.js): Pfähle und Kleinzeug stehen auf der Bühne – hier nur ihr Schatten, Lage nach LAGER3.klein */
    steh = typeof stehAn === 'function' && stehAn() && typeof LAGER3 !== 'undefined';
  for (const side of [0, 1]) {
    const klein = steh && !(typeof PAINT !== 'undefined' && PAINT.box) ? (LAGER3.klein[side] = []) : null,
      stell = (art, qx, qy) => klein && klein.push({ art, x: qx / PX, y: qy / PX });
    const p = campSpot(m, side);
    /* Rahmen → Bildschirm; „vorn“ zeigt zum Gegner */
    let [x, y] = lat ? toDisp(p.x, p.y) : [p.x, p.y],
      fw = side ? [0, 1] : [0, -1];
    if (lat) fw = [-fw[1], fw[0]];
    const sd = [-fw[1], fw[0]],
      rw = (lat ? F.d : F.w) / 2,
      rd = (lat ? F.w : F.d) / 2;
    /* feste Zufallsfolge je Karte und Seite */
    let sd0 = ((m.i || 0) * 7919 + side * 104729 + (m.v || 0) * 31) >>> 0;
    const rnd = () => ((sd0 = (sd0 * 1664525 + 1013904223) >>> 0) / 4294967296);
    const P = (a, b) => [(x + fw[0] * a + sd[0] * b) * PX, (y + fw[1] * a + sd[1] * b) * PX];
    /* Teil-Neuzeichnen (41-board, PAINT.box): liegt das Lager weit weg vom Ausschnitt, gibt es dort nichts zu malen */
    const b = typeof PAINT !== 'undefined' && PAINT.box,
      e = Math.max(rw, rd) + 16;
    if (b && (x + e < b[0] || x - e > b[2] || y + e < b[1] || y - e > b[3])) continue;
    g.save();
    /* 1 · zertrampelter Boden: viele weiche Flecken, außen lichter */
    for (let i = 0; i < 34; i++) {
      const a = rnd() * 6.283,
        r = Math.sqrt(rnd()),
        ex = x + Math.cos(a) * (rw + 3) * r,
        ey = y + Math.sin(a) * (rd + 3) * r,
        s = (1.6 + rnd() * 2.4) * PX;
      g.fillStyle = rgba(r < 0.6 ? C.e : C.d, 0.16 + (1 - r) * 0.2);
      g.beginPath();
      g.ellipse(ex * PX, ey * PX, s, s * (0.6 + rnd() * 0.4), rnd() * 3, 0, 7);
      g.fill();
    }
    /* Grasreste und Steinchen im Boden */
    for (let i = 0; i < 60; i++) {
      const ex = x + (rnd() - 0.5) * (rw + 3) * 2,
        ey = y + (rnd() - 0.5) * (rd + 3) * 2;
      g.fillStyle = i % 3 ? rgba(C.e, 0.45) : 'rgba(210,200,170,.35)';
      g.fillRect(ex * PX, ey * PX, PX * 0.35, PX * 0.35);
    }
    /* 2 · Wege: nach vorn zum Schlachtfeld (Fahrspuren, verblassend) und nach hinten zum Tross */
    const track = (len, dir, wob, a0) => {
      const n = 22;
      let px0 = null;
      for (let i = 0; i <= n; i++) {
        const t = i / n,
          a = dir * (rd + 0.5 + t * len),
          b = Math.sin(t * 3.1 + wob) * 2.2 * t,
          q = P(a, b);
        /* Wege enden an Wald, Wasser, Dorf und Hecken */
        if (bushy(q[0] / PX, q[1] / PX) || wet(q[0] / PX, q[1] / PX)) break;
        if (px0) {
          const al = a0 * (1 - t * 0.85);
          g.strokeStyle = rgba(C.d, al);
          g.lineWidth = PX * 1.7;
          g.lineCap = 'round';
          g.beginPath();
          g.moveTo(px0[0], px0[1]);
          g.lineTo(q[0], q[1]);
          g.stroke();
          /* zwei Fahrspuren */
          g.strokeStyle = rgba(C.e, al * 0.9);
          g.lineWidth = PX * 0.25;
          for (const o of [-0.45, 0.45]) {
            g.beginPath();
            g.moveTo(px0[0] + sd[0] * o * PX, px0[1] + sd[1] * o * PX);
            g.lineTo(q[0] + sd[0] * o * PX, q[1] + sd[1] * o * PX);
            g.stroke();
          }
        }
        px0 = q;
      }
    };
    track(26, 1, rnd() * 6, 0.55);
    track(16, -1, rnd() * 6, 0.45);
    /* 3 · Pfähle als Schutzzaun im Bogen vor dem Lager */
    const fr = rd + 2.4;
    for (let i = -7; i <= 7; i++) {
      if (Math.abs(i) < 2) continue; /* Durchlass für den Weg */
      const a = (i / 7) * 1.05,
        aa = Math.cos(a) * fr,
        bb = Math.sin(a) * (rw + 2.6),
        wx = x + fw[0] * aa + sd[0] * bb,
        wy = y + fw[1] * aa + sd[1] * bb;
      if (wet(wx, wy) || bushy(wx, wy)) continue;
      const [qx, qy] = [wx * PX, wy * PX];
      g.fillStyle = 'rgba(20,14,8,.35)';
      g.beginPath();
      g.arc(qx + PX * 0.35, qy + PX * 0.35, PX * 0.42, 0, 7);
      g.fill();
      if (steh) {
        stell('pfahl', qx, qy);
        continue;
      }
      g.fillStyle = '#6a4a2a';
      g.beginPath();
      g.arc(qx, qy, PX * 0.4, 0, 7);
      g.fill();
      g.fillStyle = '#a07a4a';
      g.beginPath();
      g.arc(qx - PX * 0.1, qy - PX * 0.1, PX * 0.18, 0, 7);
      g.fill();
    }
    /* 4 · Kleinzeug neben dem Lager: Feuerstelle, Holzstapel, Fässer, Kisten, Heu */
    const spots = [];
    const spot = () => {
      for (let k = 0; k < 20; k++) {
        const a = rnd() * 6.283,
          r = 1.2 + rnd() * 1.6,
          ex = x + Math.cos(a) * (rw + r),
          ey = y + Math.sin(a) * (rd + r);
        /* nicht auf den Wegen nach vorn und hinten */
        const along = (ex - x) * sd[0] + (ey - y) * sd[1];
        if (Math.abs(along) < 1.6) continue;
        if (wet(ex, ey) || bushy(ex, ey) || spots.some(([sx, sy]) => Math.hypot(sx - ex, sy - ey) < 2.2)) continue;
        spots.push([ex, ey]);
        return [ex * PX, ey * PX];
      }
      return null;
    };
    const shadow = (fn, dx = 0.4) => {
      g.save();
      g.translate(PX * dx, PX * dx);
      g.fillStyle = 'rgba(20,14,8,.3)';
      fn(true);
      g.restore();
      if (!steh) fn(false);
    };
    let q = spot();
    if (q) {
      /* Feuerstelle: Steinkreis, Asche, Glut */
      const [qx, qy] = q;
      g.fillStyle = 'rgba(40,34,30,.75)';
      g.beginPath();
      g.arc(qx, qy, PX * 0.8, 0, 7);
      g.fill();
      g.fillStyle = '#e07a2a';
      g.beginPath();
      g.arc(qx, qy, PX * 0.28, 0, 7);
      g.fill();
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * 6.283;
        g.fillStyle = i % 2 ? '#8a8680' : '#a8a49c';
        g.beginPath();
        g.arc(qx + Math.cos(a) * PX * 1.05, qy + Math.sin(a) * PX * 1.05, PX * 0.3, 0, 7);
        g.fill();
      }
    }
    if ((q = spot())) {
      /* Holzstapel */
      const [qx, qy] = q;
      stell('holz', qx, qy + PX * 0.9);
      shadow(sh => {
        for (let i = 0; i < 4; i++) {
          if (!sh) g.fillStyle = i % 2 ? '#7a5430' : '#8e6438';
          g.fillRect(qx - PX * 1.1, qy - PX * 0.8 + i * PX * 0.42, PX * 2.2, PX * 0.36);
        }
      });
    }
    for (let n = 0; n < 2; n++)
      if ((q = spot())) {
        /* Fass */
        const [qx, qy] = q;
        stell('fass', qx, qy + PX * 0.5);
        shadow(sh => {
          if (!sh) g.fillStyle = '#6e4a28';
          g.beginPath();
          g.arc(qx, qy, PX * 0.55, 0, 7);
          g.fill();
          if (!sh) {
            g.strokeStyle = '#3a2a18';
            g.lineWidth = PX * 0.12;
            g.beginPath();
            g.arc(qx, qy, PX * 0.38, 0, 7);
            g.stroke();
          }
        });
      }
    for (let n = 0; n < 2; n++)
      if ((q = spot())) {
        /* Kiste */
        const [qx, qy] = q;
        stell('kiste', qx, qy + PX * 0.6);
        shadow(sh => {
          if (!sh) g.fillStyle = '#9a7444';
          g.fillRect(qx - PX * 0.6, qy - PX * 0.6, PX * 1.2, PX * 1.2);
          if (!sh) {
            g.strokeStyle = '#5a3e20';
            g.lineWidth = PX * 0.14;
            g.strokeRect(qx - PX * 0.6, qy - PX * 0.6, PX * 1.2, PX * 1.2);
            g.beginPath();
            g.moveTo(qx - PX * 0.6, qy - PX * 0.6);
            g.lineTo(qx + PX * 0.6, qy + PX * 0.6);
            g.stroke();
          }
        });
      }
    if ((q = spot()) && R.bio !== 'winter' && R.bio !== 'asche') {
      /* Heuballen */
      const [qx, qy] = q;
      stell('heu', qx, qy + PX * 0.6);
      shadow(sh => {
        if (!sh) g.fillStyle = '#d2b45a';
        g.beginPath();
        g.ellipse(qx, qy, PX * 0.95, PX * 0.6, 0.4, 0, 7);
        g.fill();
      });
    }
    g.restore();
  }
}
