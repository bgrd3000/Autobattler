/* Autobattler · Teil von 41-board.js (Umbau Stufe 6, claude/umbau-stufe-6.md) */
/* Geländedetails, feine Ebene: Grasbüschel und Blumen in der Ebene, Schilf im Sumpf, Schaum am Ufer und Wellen im
   tiefen Wasser, Ackerfurchen und Garben, Gärten und Zäune im Dorf, Säulenstümpfe in Ruinen, verkohlte Stümpfe
   und Glut in der Asche, Unterholz im Wald. Alles aus festen Zufallswerten je Ort – jede Karte sieht immer gleich aus. */
function paintDetail(g, R, PX) {
  /* Faux-3D: Häuser stehen auf der Bühne (41-haeuser-3d.js) – keine flachen Dachreste, Gärten legt paintDeco an die Häuser */
  const steh = typeof stehAn === 'function' && stehAn(),
    J = (a, b) => hsh((a * 17) | 0, (b * 29) | 0),
    T = (x, y) => (R.dep[ci(x, y)] > 0.15 ? -1 : R.ter[ci(x, y)]),
    dot = (x, y, r, c) => {
      g.fillStyle = c;
      g.beginPath();
      g.arc(x * PX, y * PX, r * PX, 0, 7);
      g.fill();
    },
    H = (x, y) => {
      x = Math.max(0, Math.min(GW - 1.001, x - 0.5));
      y = Math.max(0, Math.min(GH - 1.001, y - 0.5));
      const xi = x | 0,
        yi = y | 0,
        fx = x - xi,
        fy = y - yi,
        k = yi * GW + xi,
        A = R.hgt;
      const h0 = (A[k] * (1 - fx) + A[k + 1] * fx) * (1 - fy) + (A[k + GW] * (1 - fx) + A[k + GW + 1] * fx) * fy;
      return h0 + (fbm(x * 0.55 + 5, y * 0.55 + 2) - 0.5) * 0.14 * Math.min(1, h0 * 2.2);
    },
    /* die acht Richtungen von near(), einmal ausgerechnet */
    NEAR8 = [0, 1, 2, 3, 4, 5, 6, 7].map(k => [Math.cos((k * Math.PI) / 4) * 2.6, Math.sin((k * Math.PI) / 4) * 2.6]),
    /* H(x, y) > 0.45, aber ohne das Rauschen zu rechnen, wo es nichts entscheidet: Es verschiebt die Höhe um höchstens
       ±0,07 – nur im schmalen Band um die Schwelle wird wirklich gerechnet (gleiches Ergebnis, viel weniger Arbeit) */
    Hgt = (x, y) => {
      const x1 = Math.max(0, Math.min(GW - 1.001, x - 0.5)),
        y1 = Math.max(0, Math.min(GH - 1.001, y - 0.5)),
        xi = x1 | 0,
        yi = y1 | 0,
        fx = x1 - xi,
        fy = y1 - yi,
        k = yi * GW + xi,
        A = R.hgt,
        h0 = (A[k] * (1 - fx) + A[k + 1] * fx) * (1 - fy) + (A[k + GW] * (1 - fx) + A[k + GW + 1] * fx) * fy;
      if (h0 < 0.379) return false;
      if (h0 > 0.521) return true;
      return H(x, y) > 0.45;
    },
    /* liegt ein Geländestück (Wald, Wasser, Hügel, Hecke, Dorf …) in der Nähe? */
    near = (x, y) => {
      for (let k = 0; k < 8; k++) {
        const px = x + NEAR8[k][0],
          py = y + NEAR8[k][1];
        if (px < 0 || py < 0 || px >= GW || py >= GH) continue;
        const q = ci(px, py);
        if (R.ter[q] !== TC.plain || R.dep[q] > 0.1 || Hgt(px, py)) return true;
      }
      return false;
    },
    line = (x1, y1, x2, y2, c, w) => {
      g.strokeStyle = c;
      g.lineWidth = w * PX;
      g.beginPath();
      g.moveTo(x1 * PX, y1 * PX);
      g.lineTo(x2 * PX, y2 * PX);
      g.stroke();
    };
  g.lineCap = 'round';
  for (let y = 0.4; y < GH; y += 0.8) if (!paintRowOut(y))
    for (let x = 0.4; x < GW; x += 0.8) {
      if (paintOut(x, y)) continue;
      const jx = x + (J(x, y) - 0.5) * 0.7,
        jy = y + (J(y + 3, x) - 0.5) * 0.7,
        r = J(x + 11, y + 7),
        i = ci(jx, jy),
        d = R.dep[i],
        t = R.ter[i] === TC.swamp ? TC.swamp : T(jx, jy);
      if (d > 0.1 && t !== TC.swamp) {
        /* Wasser: Schaum am Ufer, Kräuselwellen im Tiefen */
        if (R.ice[i]) {
          if (r < 0.06) line(jx - 0.6, jy, jx + 0.5, jy + 0.3, 'rgba(255,255,255,.5)', 0.07);
        } else if (d < 0.3 && r < 0.45) dot(jx, jy, 0.16 + r * 0.2, 'rgba(236,244,244,.32)');
        else if (d > 0.7 && r < 0.07) {
          g.strokeStyle = 'rgba(210,232,240,.3)';
          g.lineWidth = 0.09 * PX;
          g.beginPath();
          g.arc(jx * PX, jy * PX, 0.6 * PX, 3.6, 5.8);
          g.stroke();
        }
        continue;
      }
      if (t === TC.plain) {
        const nb = near(jx, jy),
          hh = H(jx, jy);
        /* Hänge und Kuppen zeichnet paintHillArt */
        if (hh > 0.18) continue;
        if (r < (nb ? 0.22 : 0.03)) {
          const c = r < 0.15 ? BIO[R.bio || 'gras'].tu[0] : BIO[R.bio || 'gras'].tu[1];
          line(jx, jy, jx - 0.22, jy - 0.5, c, 0.16);
          line(jx, jy, jx + 0.05, jy - 0.58, c, 0.16);
          line(jx, jy, jx + 0.26, jy - 0.46, c, 0.16);
        } else if (r > 1 - (BIO[R.bio || 'gras'].fr || [0.02, 0.004])[nb ? 0 : 1] && BIO[R.bio || 'gras'].fl.length) {
          const F = BIO[R.bio || 'gras'].fl;
          dot(jx, jy, 0.2, F[(J(x, y + 1) * F.length) | 0]);
        }
        else if (r > 0.96 && r < (nb ? 0.975 : 0.965)) dot(jx, jy, 0.2, 'rgba(120,112,100,.6)');
      } else if (t === TC.forest) {
        if (r < 0.35) dot(jx, jy, 0.3 + r * 0.4, 'rgba(18,36,16,.35)');
        else if (r > 0.8) dot(jx, jy, 0.2, 'rgba(160,190,110,.18)');
      } else if (t === TC.swamp) {
        if (r < 0.22) {
          for (let k = 0; k < 4; k++) {
            const ox = (k - 1.5) * 0.18;
            line(jx + ox, jy, jx + ox * 1.6, jy - 0.7 - J(k, x) * 0.3, 'rgba(66,78,36,.9)', 0.16);
          }
          dot(jx + 0.05, jy - 0.85, 0.16, 'rgba(110,80,40,.95)');
        } else if (r > 0.9) {
          g.fillStyle = 'rgba(70,100,104,.45)';
          g.beginPath();
          g.ellipse(jx * PX, jy * PX, 0.7 * PX, 0.4 * PX, 0, 0, 7);
          g.fill();
        }
      } else if (t === TC.field) {
        if (r > 0.985) {
          dot(jx, jy, 0.32, '#c8a24a');
          dot(jx, jy, 0.14, '#8a6a28');
        }
      } else if (t === TC.ash) {
        if (r < 0.1) {
          dot(jx, jy, 0.34, '#2a2420');
          dot(jx, jy, 0.16, '#4a3e34');
        } else if (r > 0.97) dot(jx, jy, 0.12, 'rgba(240,120,40,.85)');
      } else if (t === TC.lava) {
        if (r < 0.12) dot(jx, jy, 0.18, 'rgba(255,214,106,.8)');
      } else if (t === TC.ruins) {
        if (r < 0.05) {
          dot(jx + 0.12, jy + 0.15, 0.48, 'rgba(30,26,22,.4)');
          dot(jx, jy, 0.45, '#b3ac9e');
          dot(jx - 0.1, jy - 0.1, 0.22, '#cfc8ba');
        }
      } else if (t === TC.village) {
        if (steh) {
          /* nur Brunnen, Gärten kommen an die Häuser */
          if (r > 0.99) {
            dot(jx, jy, 0.42, '#6c6a66');
            dot(jx, jy, 0.24, '#2c4a5a');
          }
        } else if (r < 0.04) {
          /* Gartenbeet mit Zaun */
          g.fillStyle = 'rgba(92,70,40,.55)';
          g.fillRect((jx - 0.9) * PX, (jy - 0.6) * PX, 1.8 * PX, 1.2 * PX);
          for (let k = 0; k < 3; k++) line(jx - 0.8, jy - 0.35 + k * 0.35, jx + 0.8, jy - 0.35 + k * 0.35, 'rgba(90,130,60,.8)', 0.12);
          g.strokeStyle = 'rgba(70,50,30,.8)';
          g.lineWidth = 0.08 * PX;
          g.strokeRect((jx - 1) * PX, (jy - 0.7) * PX, 2 * PX, 1.4 * PX);
        } else if (r > 0.99) {
          dot(jx, jy, 0.42, '#6c6a66');
          dot(jx, jy, 0.24, '#2c4a5a');
        }
      }
    }
  /* Ackerfurchen: dunkle Linien längs der Streifen */
  for (let y = 0.25; y < GH; y += 0.5) if (!paintRowOut(y))
    for (let x = 0.25; x < GW; x += 0.5) {
      if (paintOut(x, y)) continue;
      if (T(x, y) !== TC.field) continue;
      if (Math.abs(Math.sin(x * 2.1 + y * 0.5)) < 0.12) dot(x, y, 0.14, 'rgba(110,84,30,.55)');
    }
  /* Dorf: Dachfirst und Schornstein auf den Häusern (gleiche Lagen wie in paintDeco) – nur flach */
  if (!steh) for (let y = 1.6; y < GH; y += 4) if (!paintRowOut(y))
    for (let x = 1.6; x < GW; x += 4) {
      if (paintOut(x, y)) continue;
      const Jd = (a, b) => hsh((a * 7) | 0, (b * 13) | 0),
        jx = x + (Jd(x, y) - 0.5) * 1.4,
        jy = y + (Jd(y, x) - 0.5) * 1.4;
      if (T(jx, jy) !== TC.village || Jd(x + 5, y) < 0.22) continue;
      const w = 2 + Jd(x, y + 1) * 0.8;
      g.save();
      g.translate(jx * PX, jy * PX);
      g.rotate((Jd(x + 3, y + 3) - 0.5) * 0.5);
      g.strokeStyle = 'rgba(40,20,10,.75)';
      g.lineWidth = 0.1 * PX;
      g.beginPath();
      g.moveTo((-w / 2) * PX, 0);
      g.lineTo((w / 2) * PX, 0);
      g.stroke();
      g.fillStyle = '#5a4a40';
      g.fillRect(w * 0.18 * PX, -0.55 * PX, 0.34 * PX, 0.34 * PX);
      g.restore();
    }
}
/* Dorfplan aus dem Gelände: Häuser (gleiche Lagen wie bisher, auch für Fahnen/Rauch in 39-gfx-life), zusammenhängende
   Dorfflächen mit Platz in der Mitte; ab einer gewissen Größe gibt es dort einen Markt. Ergebnis landet in R.town. */
function townPlan(R) {
  const J = (a, b) => hsh((a * 7) | 0, (b * 13) | 0),
    isV = i => R.ter[i] === TC.village && R.dep[i] <= 0.15,
    seen = new Uint8Array(GW * GH),
    plazas = [],
    houses = [];
  for (let i = 0; i < GW * GH; i++) {
    if (seen[i] || !isV(i)) continue;
    const q = [i];
    seen[i] = 1;
    let n = 0,
      sx = 0,
      sy = 0;
    while (q.length) {
      const k = q.pop(),
        x = k % GW,
        y = (k / GW) | 0;
      n++;
      sx += x + 0.5;
      sy += y + 0.5;
      [k - 1, k + 1, k - GW, k + GW].forEach(m => {
        if (m >= 0 && m < GW * GH && !seen[m] && isV(m) && Math.abs((m % GW) - x) <= 1) {
          seen[m] = 1;
          q.push(m);
        }
      });
    }
    if (n >= 20) plazas.push({ x: sx / n, y: sy / n, r: Math.min(6, 1.4 + Math.sqrt(n) * 0.2), n, market: n >= 45 });
  }
  /* stehende Häuser größer (STEH.gross, 41-stehend.js) → weiteres Raster, sonst stoßen sie zusammen */
  const G = typeof stehAn === 'function' && stehAn() ? STEH.gross : 1,
    D = 4 * G;
  for (let y = 1.6; y < GH; y += D)
    for (let x = 1.6; x < GW; x += D) {
      const jx = x + (J(x, y) - 0.5) * 1.4 * G,
        jy = y + (J(y, x) - 0.5) * 1.4 * G,
        i = ci(jx, jy);
      if (!isV(i) || J(x + 5, y) < 0.22) continue;
      /* Häuser nicht mitten auf den Platz stellen */
      if (plazas.some(p => Math.hypot(p.x - jx, p.y - jy) < p.r + 0.6 * G)) continue;
      houses.push([jx, jy, x, y]);
    }
  return { plazas, houses };
}
/* Gassen von jedem Haus zum nächsten Platz, Platz als festgetretene Fläche mit Pflasterrand */
function townStreets(g, town, PX, bio) {
  const dirt = bio === 'winter' ? 'rgba(170,176,180,.75)' : bio === 'wueste' ? 'rgba(186,150,100,.7)' : 'rgba(150,120,80,.62)';
  g.lineCap = 'round';
  town.houses.forEach(([x, y]) => {
    const p = town.plazas.reduce((b, q) => (!b || Math.hypot(q.x - x, q.y - y) < Math.hypot(b.x - x, b.y - y) ? q : b), null);
    if (!p || Math.hypot(p.x - x, p.y - y) > 18) return;
    g.strokeStyle = dirt;
    g.lineWidth = 0.9 * PX;
    g.beginPath();
    g.moveTo(x * PX, y * PX);
    g.quadraticCurveTo(((x + p.x) / 2 + (y - p.y) * 0.12) * PX, ((y + p.y) / 2 - (x - p.x) * 0.12) * PX, p.x * PX, p.y * PX);
    g.stroke();
  });
  town.plazas.forEach(p => {
    g.fillStyle = dirt;
    g.beginPath();
    g.arc(p.x * PX, p.y * PX, p.r * PX, 0, 7);
    g.fill();
    g.strokeStyle = 'rgba(120,110,96,.7)';
    g.lineWidth = 0.18 * PX;
    g.setLineDash([0.35 * PX, 0.25 * PX]);
    g.beginPath();
    g.arc(p.x * PX, p.y * PX, p.r * PX, 0, 7);
    g.stroke();
    g.setLineDash([]);
  });
}
/* Markt: Stände mit gestreiften Markisen und Waren, dazu Karren, Fässer, Kisten, Säcke; kleine Plätze bekommen ein Marktkreuz */
function townMarket(g, town, PX) {
  const AW = [
      ['#c0392b', '#f2e6cc'],
      ['#2c5aa0', '#f2e6cc'],
      ['#3a7a3a', '#f2e6cc'],
      ['#d9a63c', '#7a3a22']
    ],
    GOOD = ['#c0392b', '#e0a030', '#6a9a3a', '#d8c49a', '#8a4a8a'],
    H = (a, b) => hsh((a * 11) | 0, (b * 17) | 0),
    ink = 'rgba(30,20,12,.8)';
  town.plazas.forEach(p => {
    if (!p.market) {
      /* Marktkreuz / Dorflinde */
      g.fillStyle = 'rgba(30,20,12,.4)';
      g.beginPath();
      g.arc((p.x + 0.3) * PX, (p.y + 0.4) * PX, 0.9 * PX, 0, 7);
      g.fill();
      g.fillStyle = '#4c7a3a';
      g.beginPath();
      g.arc(p.x * PX, p.y * PX, 0.9 * PX, 0, 7);
      g.fill();
      g.fillStyle = 'rgba(160,200,110,.6)';
      g.beginPath();
      g.arc((p.x - 0.25) * PX, (p.y - 0.25) * PX, 0.4 * PX, 0, 7);
      g.fill();
      return;
    }
    const n = Math.min(9, 3 + ((p.n / 50) | 0));
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2 + H(p.x, p.y),
        x = p.x + Math.cos(a) * p.r * 0.68,
        y = p.y + Math.sin(a) * p.r * 0.68,
        c = AW[(k + ((p.x | 0) % 4)) % 4];
      g.save();
      g.translate(x * PX, y * PX);
      g.rotate(a + Math.PI / 2);
      const w = 2.1 * PX,
        h = 1.25 * PX;
      g.fillStyle = 'rgba(30,20,12,.4)';
      g.fillRect(-w / 2 + 1, -h / 2 + 1.5, w, h);
      for (let s = 0; s < 5; s++) {
        g.fillStyle = c[s % 2];
        g.fillRect(-w / 2 + (s * w) / 5, -h / 2, w / 5 + 0.5, h);
      }
      g.strokeStyle = ink;
      g.lineWidth = 0.06 * PX;
      g.strokeRect(-w / 2, -h / 2, w, h);
      /* Auslage vor dem Stand */
      for (let s = 0; s < 4; s++) {
        g.fillStyle = GOOD[(k + s) % GOOD.length];
        g.beginPath();
        g.arc(-w / 2 + ((s + 0.5) * w) / 4, h / 2 + 0.22 * PX, 0.17 * PX, 0, 7);
        g.fill();
      }
      g.restore();
    }
    /* Karren, Fässer, Kisten, Säcke in der Mitte */
    const cx = p.x,
      cy = p.y;
    g.save();
    g.translate(cx * PX, cy * PX);
    g.rotate(H(cx, cy + 1) * 3);
    g.fillStyle = '#7a5530';
    g.fillRect(-0.7 * PX, -0.4 * PX, 1.4 * PX, 0.8 * PX);
    g.strokeStyle = ink;
    g.lineWidth = 0.06 * PX;
    g.strokeRect(-0.7 * PX, -0.4 * PX, 1.4 * PX, 0.8 * PX);
    g.fillStyle = '#d8c49a';
    g.fillRect(-0.55 * PX, -0.28 * PX, 1.1 * PX, 0.56 * PX);
    g.fillStyle = '#3b2a18';
    g.fillRect(-0.3 * PX, -0.55 * PX, 0.6 * PX, 0.15 * PX);
    g.fillRect(-0.3 * PX, 0.4 * PX, 0.6 * PX, 0.15 * PX);
    g.strokeStyle = '#5a3e22';
    g.lineWidth = 0.1 * PX;
    g.beginPath();
    g.moveTo(0.7 * PX, -0.2 * PX);
    g.lineTo(1.6 * PX, -0.3 * PX);
    g.moveTo(0.7 * PX, 0.2 * PX);
    g.lineTo(1.6 * PX, 0.3 * PX);
    g.stroke();
    g.restore();
    [
      [0.9, 1.1, 'b'],
      [1.3, 0.8, 'b'],
      [-1.1, 0.9, 'k'],
      [-1.4, 0.4, 's'],
      [-0.9, -1.1, 'k'],
      [1.1, -1, 's']
    ].forEach(([ox, oy, k]) => {
      const x = (cx + ox) * PX,
        y = (cy + oy) * PX;
      g.fillStyle = 'rgba(30,20,12,.35)';
      g.beginPath();
      g.arc(x + 0.25 * PX, y + 0.3 * PX, 0.3 * PX, 0, 7);
      g.fill();
      if (k === 'b') {
        g.fillStyle = '#7a5530';
        g.beginPath();
        g.arc(x, y, 0.3 * PX, 0, 7);
        g.fill();
        g.strokeStyle = '#3b2a18';
        g.lineWidth = 0.05 * PX;
        g.beginPath();
        g.arc(x, y, 0.18 * PX, 0, 7);
        g.stroke();
      } else if (k === 'k') {
        g.fillStyle = '#a07a48';
        g.fillRect(x - 0.28 * PX, y - 0.28 * PX, 0.56 * PX, 0.56 * PX);
        g.strokeStyle = ink;
        g.lineWidth = 0.05 * PX;
        g.strokeRect(x - 0.28 * PX, y - 0.28 * PX, 0.56 * PX, 0.56 * PX);
      } else {
        g.fillStyle = '#d6c8a4';
        g.beginPath();
        g.ellipse(x, y, 0.3 * PX, 0.22 * PX, 0.4, 0, 7);
        g.fill();
      }
    });
  });
}
/* Geländedetails: Steine im Geröll, Mauerreste in Ruinen, Häuser im Dorf, Büsche an Hecken */
function paintDeco(g, R, PX) {
  const T = (x, y) => (R.dep[ci(x, y)] > 0.15 ? -1 : R.ter[ci(x, y)]),
    J = (a, b) => hsh((a * 7) | 0, (b * 13) | 0);
  for (let y = 0.8; y < GH; y += 1.5) if (!paintRowOut(y))
    for (let x = 0.8; x < GW; x += 1.5) {
      if (paintOut(x, y)) continue;
      const jx = x + (J(x, y) - 0.5) * 1.2,
        jy = y + (J(y, x) - 0.5) * 1.2;
      if (T(jx, jy) !== TC.rubble || J(x + 3, y) < 0.35) continue;
      const r = (0.3 + J(x, y + 5) * 0.4) * PX;
      g.fillStyle = 'rgba(40,34,28,.45)';
      g.beginPath();
      g.arc(jx * PX + 1, jy * PX + 1.2, r, 0, 7);
      g.fill();
      g.fillStyle = J(x + 1, y) > 0.5 ? '#a49c8c' : '#8c8476';
      g.beginPath();
      g.arc(jx * PX, jy * PX, r, 0, 7);
      g.fill();
    }
  for (let y = 1.5; y < GH; y += 3.4) if (!paintRowOut(y))
    for (let x = 1.5; x < GW; x += 3.4) {
      if (paintOut(x, y)) continue;
      if (T(x, y) !== TC.ruins || J(x, y) < 0.3) continue;
      const L = (1.6 + J(y, x) * 2.4) * PX,
        th = 0.7 * PX,
        v = J(x + 2, y + 2) > 0.5;
      g.save();
      g.translate(x * PX, y * PX);
      g.rotate((J(x, y + 9) - 0.5) * 0.3);
      g.fillStyle = 'rgba(30,26,22,.4)';
      g.fillRect(1, 1.5, v ? th : L, v ? L : th);
      g.fillStyle = '#9a948a';
      g.fillRect(0, 0, v ? th : L, v ? L : th);
      g.fillStyle = '#bdb6a8';
      g.fillRect(0, 0, v ? th : L, v ? th * 0.4 : th * 0.4);
      g.restore();
    }
  /* Dorf: erst Gassen und Platz, dann Häuser (Dach je Biom, Ziegelreihen, Anbau), dann Markt auf dem Platz */
  const town = townPlan(R);
  R.town = town;
  townStreets(g, town, PX, R.bio);
  const bio = R.bio || 'gras',
    snow = bio === 'winter',
    flat = bio === 'wueste',
    thatch = bio === 'heide' || bio === 'herbst';
  /* Faux-3D (41-haeuser-3d.js): die Häuser stehen auf der Bühne, hier nur ihr Schatten */
  const steh = typeof stehAn === 'function' && stehAn();
  if (!steh && typeof STEH !== 'undefined' && STEH.on && town.houses.length) STEH.flach = true;
  town.houses.forEach(([jx, jy, x, y]) => {
    if (steh) return h3Grund(g, jx, jy, bio, PX);
    const w = (2 + J(x, y + 1) * 0.8) * PX,
      hh = (1.5 + J(x + 1, y) * 0.5) * PX,
      rf = flat ? ['#d2b688', '#c0a274'] : thatch ? ['#c4a462', '#a88a4c'] : J(x + 7, y) > 0.35 ? ['#9a4a36', '#b85c40'] : ['#6c6a66', '#8a8682'],
      ann = J(x + 9, y) > 0.62;
    g.save();
    g.translate(jx * PX, jy * PX);
    g.rotate((J(x + 3, y + 3) - 0.5) * 0.5);
    const roof = (cx, cy, rw, rh) => {
      g.fillStyle = 'rgba(30,20,12,.45)';
      g.fillRect(cx - rw / 2 + 0.375 * PX, cy - rh / 2 + 0.5 * PX, rw, rh);
      g.fillStyle = rf[0];
      g.fillRect(cx - rw / 2, cy - rh / 2, rw, rh / 2);
      g.fillStyle = rf[1];
      g.fillRect(cx - rw / 2, cy, rw, rh / 2);
      if (flat) {
        /* Flachdach mit Brüstung */
        g.fillStyle = rf[1];
        g.fillRect(cx - rw / 2, cy - rh / 2, rw, rh);
        g.strokeStyle = '#e4cc9c';
        g.lineWidth = 0.18 * PX;
        g.strokeRect(cx - rw / 2 + 0.12 * PX, cy - rh / 2 + 0.12 * PX, rw - 0.24 * PX, rh - 0.24 * PX);
      } else {
        /* Ziegelreihen oder Strohstriche parallel zum First */
        g.strokeStyle = thatch ? 'rgba(90,66,30,.45)' : 'rgba(40,16,8,.3)';
        g.lineWidth = 0.05 * PX;
        for (let k = 1; k < 4; k++) {
          const o = (rh / 2) * (k / 4);
          g.beginPath();
          g.moveTo(cx - rw / 2, cy - o);
          g.lineTo(cx + rw / 2, cy - o);
          g.moveTo(cx - rw / 2, cy + o);
          g.lineTo(cx + rw / 2, cy + o);
          g.stroke();
        }
        if (snow) {
          g.fillStyle = 'rgba(246,250,252,.88)';
          g.fillRect(cx - rw / 2, cy - rh / 2, rw, rh * 0.42);
          g.fillStyle = 'rgba(226,234,240,.8)';
          g.fillRect(cx - rw / 2, cy + rh * 0.08, rw, rh * 0.36);
        }
        g.strokeStyle = 'rgba(255,240,210,.45)';
        g.lineWidth = 0.1 * PX;
        g.beginPath();
        g.moveTo(cx - rw / 2, cy);
        g.lineTo(cx + rw / 2, cy);
        g.stroke();
      }
      g.strokeStyle = 'rgba(40,20,10,.7)';
      g.lineWidth = 0.25 * PX;
      g.strokeRect(cx - rw / 2, cy - rh / 2, rw, rh);
    };
    if (ann) {
      /* Anbau quer am Ende */
      g.save();
      g.translate(w * 0.38, hh * 0.55);
      g.rotate(Math.PI / 2);
      roof(0, 0, hh * 0.9, w * 0.42);
      g.restore();
    }
    roof(0, 0, w, hh);
    g.restore();
  });
  /* Faux-3D: Markt, Ware und Gärten stehen auf der Bühne (details-dorf-3d.js), hier nur ihr Boden */
  if (steh) dorf3Boden(g, R, town, PX);
  else townMarket(g, town, PX);
  for (let y = 0.5; y < GH; y += 1.1) if (!paintRowOut(y))
    for (let x = 0.5; x < GW; x += 1.1) {
      if (paintOut(x, y)) continue;
      if (T(x, y) !== TC.hedge) continue;
      const r = (0.55 + J(x, y) * 0.25) * PX;
      g.fillStyle = 'rgba(16,34,14,.5)';
      g.beginPath();
      g.arc(x * PX + 0.8, y * PX + 1, r, 0, 7);
      g.fill();
      g.fillStyle = J(x + 2, y) > 0.5 ? '#3e6a32' : '#4c7a3a';
      g.beginPath();
      g.arc(x * PX, y * PX, r, 0, 7);
      g.fill();
    }
}
function fortSVG(R) {
  return R.forts
    .map(
      ([x, y]) =>
        `<g class="fort"><circle cx="${x}" cy="${y}" r="4.5" fill="#6f523322" stroke="#5b3d22" stroke-width=".9" stroke-dasharray="1.1 .6"/><use href="#ic-fort" x="${x - 1.8}" y="${y - 1.8}" width="3.6" height="3.6"/></g>`
    )
    .join('');
}
let batR = { k: '', R: null };
function frameR(fr) {
  const k = fr.mi + '|' + S.fid;
  if (batR.k !== k) batR = { k, R: bake(S.bmap, S.wx === 'frost', S.bmods.slice(0, fr.mi)) };
  return batR.R;
}
/* Feldzeichen über dem Regiment: Breite in Schritt; Abstand = halbe Höhe des gedrehten Regiments auf dem Bildschirm.
   Fahnenstock über der Mitte (x 30 %), Fuß samt Zahl und Lebensbalken (gap px) über der Oberkante.
   Oben am Rand des Feldes kein Platz: dann unter das Regiment. */
const FZ = {
  bw: 5.5,
  gap: 20,
  w: o => Math.min(3 * o.w, FZ.bw),
  half: (o, deg) => {
    const a = (deg * Math.PI) / 180;
    return Math.abs((o.w / 2) * Math.sin(a)) + Math.abs((o.d / 2) * Math.cos(a));
  },
  tf(o, deg) {
    const w = FZ.w(o),
      h = w * 1.4,
      hy = FZ.half(o, deg) + 0.4,
      up = o.y - hy - h - 2 > 0,
      dy = ((up ? -hy : hy) / h) * 100;
    return `translate(-50%,-50%) rotate(${-deg}deg) translate(0,${dy.toFixed(1)}%) scale(var(--camk,1)) translate(30%,${up ? `calc(-50% - ${FZ.gap}px)` : '50%'})`;
  }
};
