/* Autobattler · Bilder der fünf Elementar-Orte in der Kartenmitte (Florens, 6.12., 08:05; Multiple-Choice „Ort-Bild
   ausbauen“: die ersten Bilder waren wenige Ellipsen und bei Sturm und Nebel kaum zu sehen).
   ELBILD[k](g, X, Y, u, D) malt von oben – X|Y Mitte, u Bildpunkte je Schritt, D Zeichenhilfen aus site2D
   (33-sites2.js). Die Orte rufen es in ihrem draw (ort-el*.js). Alles fest gewürfelt (elRnd), damit das Bild bei
   jedem Neumalen gleich bleibt. Neuer Elementar-Ort: Eintrag in ELBILD. */
/* Größe gegenüber den übrigen Orten (deren Bild misst etwa 4 Schritt): auf dem Feld sonst nur ein Lichtfleck */
const ELGR = 1.35;
const elRnd = s => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
/* Leuchten: weicher Kreis mit Farbverlauf (c = 'r,g,b') */
function elGlow(g, x, y, r, c, a) {
  const G = g.createRadialGradient(x, y, 0, x, y, r);
  G.addColorStop(0, `rgba(${c},${a})`);
  G.addColorStop(0.45, `rgba(${c},${a * 0.45})`);
  G.addColorStop(1, `rgba(${c},0)`);
  g.fillStyle = G;
  g.beginPath();
  g.arc(x, y, r, 0, 7);
  g.fill();
}
/* unregelmäßiger Stein: Vieleck um x|y mit Halbmessern rx|ry */
function elRock(g, x, y, rx, ry, rnd, c, st, u) {
  const n = 6 + Math.floor(rnd() * 3);
  g.beginPath();
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.283,
      k = 0.75 + rnd() * 0.35;
    g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k);
  }
  g.closePath();
  g.fillStyle = c;
  g.fill();
  g.strokeStyle = st;
  g.lineWidth = 0.18 * u;
  g.stroke();
  /* Lichtkante oben links */
  g.beginPath();
  g.ellipse(x - rx * 0.25, y - ry * 0.3, rx * 0.4, ry * 0.25, 0, 0, 7);
  g.fillStyle = 'rgba(255,255,255,0.12)';
  g.fill();
}
/* Ring aus Steinen um die Mitte */
function elRing(g, X, Y, u, R, ry, n, sz, rnd, c, st) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.283 + rnd() * 0.25;
    elRock(g, X + Math.cos(a) * R * u, Y + Math.sin(a) * ry * u, (sz + rnd() * sz * 0.5) * u, (sz * 0.8 + rnd() * sz * 0.4) * u, rnd, c, st, u);
  }
}
const ELBILD = {
  /* Glutkessel: Kraterrand aus Basalt, Lavasee mit erstarrten Schollen, Glutrisse nach außen, Funken */
  feuer(g, X, Y, u, D) {
    (u *= ELGR), (D = site2D(g, u));
    const r = elRnd(11);
    D.sh(X, Y, 4.6 * u, 3.4 * u);
    elGlow(g, X, Y, 6.5 * u, '255,110,30', 0.35);
    /* Glutrisse im Boden */
    g.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * 6.283 + r() * 0.4,
        L = 4.2 + r() * 1.8;
      g.strokeStyle = 'rgba(255,120,30,0.75)';
      g.lineWidth = 0.22 * u;
      g.beginPath();
      g.moveTo(X + Math.cos(a) * 3 * u, Y + Math.sin(a) * 2.2 * u);
      g.lineTo(X + Math.cos(a + 0.12) * (L - 0.8) * u, Y + Math.sin(a + 0.12) * (L - 0.8) * 0.75 * u);
      g.lineTo(X + Math.cos(a - 0.05) * L * u, Y + Math.sin(a - 0.05) * L * 0.75 * u);
      g.stroke();
    }
    D.ell(X, Y, 4 * u, 3 * u), D.fill('#2e221c', '#0e0806', 0.35);
    elRing(g, X, Y, u, 3.5, 2.6, 13, 0.55, r, '#3a2e28', '#120a06');
    /* Lava */
    const L = g.createRadialGradient(X - 0.4 * u, Y - 0.3 * u, 0, X, Y, 2.6 * u);
    L.addColorStop(0, '#fff1a8');
    L.addColorStop(0.35, '#ffb13a');
    L.addColorStop(0.75, '#e8501a');
    L.addColorStop(1, '#7a1a08');
    D.ell(X, Y, 2.6 * u, 1.9 * u), D.fill(L);
    /* erstarrte Schollen */
    for (let i = 0; i < 6; i++) {
      const a = r() * 6.283,
        d = 0.6 + r() * 1.2;
      elRock(g, X + Math.cos(a) * d * u, Y + Math.sin(a) * d * 0.7 * u, (0.35 + r() * 0.3) * u, (0.25 + r() * 0.2) * u, r, '#2a1a14', 'rgba(255,140,40,0.9)', u);
    }
    /* Funken */
    for (let i = 0; i < 14; i++) {
      const a = r() * 6.283,
        d = r() * 4.5;
      D.circ(X + Math.cos(a) * d * u, Y - 0.5 * u + Math.sin(a) * d * 0.7 * u, (0.08 + r() * 0.1) * u), D.fill(r() < 0.5 ? '#ffd27a' : '#ff7a2a');
    }
  },
  /* Quellsee: gefasster Rand aus behauenen Steinen, tiefes Wasser, Quellsprudel mit Ringen, Seerosen und Schilf */
  wasser(g, X, Y, u, D) {
    (u *= ELGR), (D = site2D(g, u));
    const r = elRnd(23);
    D.sh(X, Y, 4.6 * u, 3.4 * u);
    elGlow(g, X, Y, 6 * u, '120,200,255', 0.28);
    /* Schilf am Ufer */
    for (let i = 0; i < 16; i++) {
      const a = r() * 6.283,
        x = X + Math.cos(a) * (3.9 + r() * 0.6) * u,
        y = Y + Math.sin(a) * (2.9 + r() * 0.4) * u;
      g.strokeStyle = r() < 0.5 ? '#5a7a34' : '#7a8a3a';
      g.lineWidth = 0.12 * u;
      for (const k of [-1, 0, 1]) {
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + k * 0.25 * u, y - (0.6 + r() * 0.4) * u);
        g.stroke();
      }
    }
    /* Steinfassung: Blöcke im Ring */
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * 6.283;
      g.save();
      g.translate(X + Math.cos(a) * 3.55 * u, Y + Math.sin(a) * 2.6 * u);
      g.rotate(a + Math.PI / 2);
      D.rect(-0.55 * u, -0.32 * u, 1.1 * u, 0.64 * u), D.fill(i % 2 ? '#bab4a6' : '#a8a294', '#4a463e', 0.18);
      g.restore();
    }
    const W = g.createRadialGradient(X, Y, 0.3 * u, X, Y, 3.2 * u);
    W.addColorStop(0, '#9ee4ff');
    W.addColorStop(0.4, '#3a9ad8');
    W.addColorStop(1, '#0e3a5e');
    D.ell(X, Y, 3.1 * u, 2.25 * u), D.fill(W);
    /* Ringe um den Sprudel */
    g.strokeStyle = 'rgba(230,248,255,0.55)';
    for (const k of [0.6, 1.2, 1.9]) {
      g.lineWidth = 0.12 * u;
      g.beginPath();
      g.ellipse(X, Y, k * u, k * 0.72 * u, 0, 0, 7);
      g.stroke();
    }
    /* Seerosen */
    for (const [dx, dy] of [[-2, 0.9], [1.8, -1.1], [2.1, 0.8], [-1.6, -1.2]]) {
      D.ell(X + dx * u, Y + dy * u, 0.45 * u, 0.35 * u), D.fill('#4a8a3a', '#1e3a18', 0.12);
      D.circ(X + (dx + 0.1) * u, Y + (dy - 0.05) * u, 0.14 * u), D.fill('#f4d8e8');
    }
    /* Sprudel und Spiegelung */
    D.circ(X, Y, 0.45 * u), D.fill('#ffffff');
    D.ell(X - 1.1 * u, Y - 0.9 * u, 1.2 * u, 0.4 * u, -0.3), D.fill('rgba(255,255,255,0.28)');
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 6.283;
      D.circ(X + Math.cos(a) * 0.75 * u, Y + Math.sin(a) * 0.55 * u - 0.2 * u, 0.1 * u), D.fill('rgba(220,245,255,0.9)');
    }
  },
  /* Windharfe: Kreis aus hohen Steinen mit gespannten Saiten, Wirbel aus Wind, Federn */
  luft(g, X, Y, u, D) {
    (u *= ELGR), (D = site2D(g, u));
    const r = elRnd(37);
    D.sh(X, Y, 4.4 * u, 3.2 * u);
    elGlow(g, X, Y, 6 * u, '220,240,255', 0.25);
    D.ell(X, Y, 3.8 * u, 2.8 * u), D.fill('#8a9a6a', '#4a5a3a', 0.2);
    D.ell(X, Y, 2.6 * u, 1.9 * u), D.fill('#a8b48a');
    /* Steine im Kreis, Saiten zwischen Nachbarn */
    const P = [];
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * 6.283 - Math.PI / 2;
      P.push([X + Math.cos(a) * 3.1 * u, Y + Math.sin(a) * 2.25 * u, a]);
    }
    for (const [c, w] of [['rgba(30,40,50,0.5)', 0.2], ['rgba(245,252,255,0.95)', 0.1]]) {
      g.strokeStyle = c;
      g.lineWidth = w * u;
      for (let i = 0; i < P.length; i++) {
        const [x1, y1] = P[i],
          [x2, y2] = P[(i + 2) % P.length];
        for (const o of [-0.18, 0.18]) {
          g.beginPath();
          g.moveTo(x1, y1 + o * u);
          g.lineTo(x2, y2 + o * u);
          g.stroke();
        }
      }
    }
    for (const [x, y, a] of P) {
      g.save();
      g.translate(x, y);
      g.rotate(a + Math.PI / 2);
      D.sh(0, 0, 0.6 * u, 0.4 * u);
      D.rect(-0.45 * u, -0.8 * u, 0.9 * u, 1.6 * u), D.fill('#c4c0b4', '#4e4a42', 0.2);
      D.rect(-0.45 * u, -0.8 * u, 0.9 * u, 0.35 * u), D.fill('#dedad0');
      D.circ(0, 0.1 * u, 0.18 * u), D.fill('#3a4a5a');
      g.restore();
    }
    /* Wind: Spiralen über dem Kreis */
    g.lineCap = 'round';
    for (let k = 0; k < 3; k++) {
      g.strokeStyle = `rgba(255,255,255,${0.55 - k * 0.12})`;
      g.lineWidth = (0.22 - k * 0.05) * u;
      g.beginPath();
      for (let t = 0; t < 1; t += 0.04) {
        const a = t * 9 + k * 2.1,
          d = (0.3 + t * 2.6) * u;
        g[t ? 'lineTo' : 'moveTo'](X + Math.cos(a) * d, Y + Math.sin(a) * d * 0.72);
      }
      g.stroke();
    }
    /* Federn */
    for (let i = 0; i < 6; i++) {
      const x = X + (r() - 0.5) * 7 * u,
        y = Y + (r() - 0.5) * 5 * u;
      D.ell(x, y, 0.32 * u, 0.1 * u, r() * 3), D.fill('rgba(250,250,245,0.9)', 'rgba(80,80,90,0.6)', 0.06);
    }
  },
  /* Herz des Berges: Hügel aus Geröll, im Kern ein Bündel Bernstein-Kristalle, leuchtende Risse, Moos */
  erde(g, X, Y, u, D) {
    (u *= ELGR), (D = site2D(g, u));
    const r = elRnd(53);
    D.sh(X, Y, 4.6 * u, 3.4 * u);
    elGlow(g, X, Y, 6 * u, '255,190,90', 0.25);
    D.ell(X, Y, 4.1 * u, 3 * u), D.fill('#6a5a44', '#2a2218', 0.3);
    elRing(g, X, Y, u, 3.4, 2.5, 11, 0.7, r, '#7a6a56', '#2a2218');
    D.ell(X, Y, 2.5 * u, 1.8 * u), D.fill('#4e4232', '#1e1810', 0.25);
    /* leuchtende Risse zum Kern */
    g.lineCap = 'round';
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * 6.283 + r() * 0.3;
      g.strokeStyle = 'rgba(255,190,80,0.8)';
      g.lineWidth = 0.16 * u;
      g.beginPath();
      g.moveTo(X + Math.cos(a) * 0.8 * u, Y + Math.sin(a) * 0.6 * u);
      g.lineTo(X + Math.cos(a + 0.2) * 1.6 * u, Y + Math.sin(a + 0.2) * 1.2 * u);
      g.lineTo(X + Math.cos(a) * 2.4 * u, Y + Math.sin(a) * 1.75 * u);
      g.stroke();
    }
    elGlow(g, X, Y - 0.3 * u, 2.2 * u, '255,200,100', 0.6);
    /* Kristalle: sechs Spitzen, hell auf der Licht-, dunkel auf der Schattenseite */
    for (const [dx, dy, h, w, rot] of [[0, -0.2, 2.2, 0.55, 0], [-0.7, 0.2, 1.5, 0.45, -0.5], [0.75, 0.15, 1.6, 0.45, 0.45], [-0.3, 0.55, 1.1, 0.35, -0.2], [0.35, 0.6, 1, 0.32, 0.3], [-1.1, -0.3, 0.9, 0.3, -0.9]]) {
      g.save();
      g.translate(X + dx * u, Y + dy * u);
      g.rotate(rot);
      D.poly([[-w, 0], [0, -h], [0, 0.15]], u, 0, 0), D.fill('#ffd27a', '#6a4a14', 0.1);
      D.poly([[0, -h], [w, 0], [0, 0.15]], u, 0, 0), D.fill('#c88a2a', '#6a4a14', 0.1);
      g.restore();
    }
    /* Moos zwischen den Steinen */
    for (let i = 0; i < 8; i++) {
      const a = r() * 6.283;
      D.ell(X + Math.cos(a) * 3 * u, Y + Math.sin(a) * 2.2 * u, (0.3 + r() * 0.3) * u, 0.2 * u), D.fill('rgba(90,120,50,0.8)');
    }
  },
  /* Schattenbrunnen: achteckige Brunnenfassung, schwarze Tiefe mit violettem Schimmer, Schattenranken, Runen, Säulenstümpfe */
  dunkel(g, X, Y, u, D) {
    (u *= ELGR), (D = site2D(g, u));
    const r = elRnd(71);
    D.sh(X, Y, 4.6 * u, 3.4 * u);
    elGlow(g, X, Y, 5.5 * u, '120,70,180', 0.3);
    /* Schattenranken */
    g.lineCap = 'round';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 6.283 + r() * 0.3,
        L = 3.8 + r() * 1.4;
      g.strokeStyle = 'rgba(20,10,30,0.8)';
      g.lineWidth = 0.35 * u;
      g.beginPath();
      g.moveTo(X + Math.cos(a) * 2 * u, Y + Math.sin(a) * 1.5 * u);
      g.quadraticCurveTo(X + Math.cos(a + 0.5) * 3.2 * u, Y + Math.sin(a + 0.5) * 2.4 * u, X + Math.cos(a) * L * u, Y + Math.sin(a) * L * 0.75 * u);
      g.stroke();
    }
    /* Säulenstümpfe */
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * 6.283 + 0.4;
      const x = X + Math.cos(a) * 3.9 * u,
        y = Y + Math.sin(a) * 2.9 * u;
      D.sh(x, y, 0.5 * u, 0.4 * u);
      D.circ(x, y, 0.5 * u), D.fill('#5a5464', '#1e1a24', 0.2);
      D.circ(x - 0.1 * u, y - 0.1 * u, 0.3 * u), D.fill('#6e687a');
    }
    /* Fassung: acht Blöcke */
    D.poly(Array.from({ length: 8 }, (_, i) => [X + Math.cos((i / 8) * 6.283) * 2.8, Y + Math.sin((i / 8) * 6.283) * 2.1]), u, X, Y), D.fill('#4a4452', '#141018', 0.35);
    D.poly(Array.from({ length: 8 }, (_, i) => [X + Math.cos((i / 8) * 6.283) * 2.1, Y + Math.sin((i / 8) * 6.283) * 1.55]), u, X, Y), D.fill('#2a2632');
    /* Tiefe */
    const T = g.createRadialGradient(X, Y, 0, X, Y, 1.9 * u);
    T.addColorStop(0, '#000000');
    T.addColorStop(0.6, '#140a22');
    T.addColorStop(1, '#5a3a8a');
    D.ell(X, Y, 1.9 * u, 1.4 * u), D.fill(T);
    /* Runen auf der Fassung */
    g.strokeStyle = 'rgba(190,150,255,0.9)';
    g.lineWidth = 0.1 * u;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 6.283 + 0.39,
        x = X + Math.cos(a) * 2.45 * u,
        y = Y + Math.sin(a) * 1.82 * u;
      g.beginPath();
      g.moveTo(x - 0.15 * u, y - 0.2 * u);
      g.lineTo(x, y + 0.2 * u);
      g.lineTo(x + 0.15 * u, y - 0.2 * u);
      if (i % 2) g.moveTo(x - 0.15 * u, y), g.lineTo(x + 0.15 * u, y);
      g.stroke();
    }
    /* Funkeln in der Tiefe */
    for (let i = 0; i < 6; i++) {
      const a = r() * 6.283,
        d = r() * 1.3;
      D.circ(X + Math.cos(a) * d * u, Y + Math.sin(a) * d * 0.7 * u, 0.07 * u), D.fill('#c8a8ff');
    }
  }
};
