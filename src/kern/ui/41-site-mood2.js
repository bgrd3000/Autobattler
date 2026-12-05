/* Autobattler · Stimmungen der 20 neuen besonderen Orte (33-sites2.js). Gleicher Aufbau wie MOOD in 41-site-mood.js:
   eine dunkle Schicht (Abdunkeln mit freiem Hof um den Ort) und eine Lichtschicht (Leuchten am Ort, dazu Teilchen).
   Je Ort nur Zahlen: d = [Farbe, Stärke, Hof innen, Hof außen (Schritte; 0 = Anteil der Feldhöhe 0,55)],
   l = [[Farbe, Stärke, Radius], …] Leuchten am Ort, p = Teilchen [Art, Farbe(n), Zahl] (Art: spark, fog, snow, ember,
   dust, mote), sky = Licht vom Horizont [Farbe, Stärke] (oben, wie die Dämmerung am Hügelgrab). */
const MOOD2 = ortTeil('stimmung', true);
const mood2Parts = {
  /* funkelnde Punkte, über das Feld verstreut (dichter am Ort) */
  spark: (g, W, H, X, Y, u, C, n, r) => {
    for (let i = 0; i < n; i++) {
      const a = r() * 7,
        d = (3 + r() * r() * 40) * u;
      moodGlow(g, X + Math.cos(a) * d, Y + Math.sin(a) * d * 1.1, (0.4 + r() * 0.8) * u, C[i % C.length], 0.7);
    }
  },
  /* schwebende Lichtpunkte, gleichmäßig */
  mote: (g, W, H, X, Y, u, C, n, r) => {
    for (let i = 0; i < n; i++) moodGlow(g, r() * W, r() * H, (0.4 + r() * 0.6) * u, C[i % C.length], 0.45);
  },
  /* Schnee: kleine helle Flocken */
  snow: (g, W, H, X, Y, u, C, n, r) => {
    for (let i = 0; i < n; i++) {
      g.fillStyle = `rgba(${C[0]},${0.35 + r() * 0.4})`;
      const s = (0.15 + r() * 0.2) * u;
      g.fillRect(r() * W, r() * H, s, s);
    }
  },
  /* Glut: Funken, die vom Ort aufsteigen */
  ember: (g, W, H, X, Y, u, C, n, r) => {
    for (let i = 0; i < n; i++) {
      const x = X + (r() - 0.5) * 14 * u,
        y = Y - r() * 16 * u;
      moodGlow(g, x, y, (0.3 + r() * 0.5) * u, C[i % C.length], 0.75);
    }
  },
  /* Staub im Licht */
  dust: (g, W, H, X, Y, u, C, n, r) => {
    for (let i = 0; i < n; i++) {
      g.fillStyle = `rgba(${C[0]},${0.2 + r() * 0.4})`;
      const s = 0.2 * u;
      g.fillRect(X + (r() - 0.5) * 20 * u, Y + (r() - 0.5) * 16 * u, s, s);
    }
  },
  /* Nebelbänke (dunkle Schicht) */
  fog: (g, W, H, X, Y, u, C, n, r) => {
    for (let i = 0; i < n; i++) {
      const x = r() * W,
        y = r() * H,
        rr = (5 + r() * 9) * u,
        gr = g.createRadialGradient(x, y, 0, x, y, rr);
      gr.addColorStop(0, `rgba(${C[0]},0.18)`);
      gr.addColorStop(1, `rgba(${C[0]},0)`);
      g.fillStyle = gr;
      g.save();
      g.translate(x, y);
      g.scale(1.8, 1);
      g.translate(-x, -y);
      g.fillRect(x - rr, y - rr, 2 * rr, 2 * rr);
      g.restore();
    }
  }
};
for (const k in MOOD2) {
  const M = MOOD2[k],
    seed = [...k].reduce((a, c) => a + c.charCodeAt(0), 7);
  MOOD[k] = {
    dk: (g, W, H, X, Y, u) => {
      const [c, a, r0, r1] = M.d;
      moodDark(g, W, H, X, Y, r0 * u, r1 ? r1 * u : 0.55 * H, c, a);
      if (M.p && M.p[0] === 'fog') mood2Parts.fog(g, W, H, X, Y, u, M.p[1], M.p[2], moodRnd(seed));
    },
    lt: (g, W, H, X, Y, u) => {
      if (M.sky) {
        const gr = g.createLinearGradient(0, 0, 0, H * 0.45);
        gr.addColorStop(0, `rgba(${M.sky[0]},${M.sky[1]})`);
        gr.addColorStop(1, `rgba(${M.sky[0]},0)`);
        g.fillStyle = gr;
        g.fillRect(0, 0, W, H);
      }
      M.l.forEach(([c, a, r]) => moodGlow(g, X, Y, r * u, c, a));
      if (M.p && M.p[0] !== 'fog') mood2Parts[M.p[0]](g, W, H, X, Y, u, M.p[1], M.p[2], moodRnd(seed));
    }
  };
}
