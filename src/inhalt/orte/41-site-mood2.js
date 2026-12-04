/* Autobattler · Stimmungen der 20 neuen besonderen Orte (33-sites2.js). Gleicher Aufbau wie MOOD in 41-site-mood.js:
   eine dunkle Schicht (Abdunkeln mit freiem Hof um den Ort) und eine Lichtschicht (Leuchten am Ort, dazu Teilchen).
   Je Ort nur Zahlen: d = [Farbe, Stärke, Hof innen, Hof außen (Schritte; 0 = Anteil der Feldhöhe 0,55)],
   l = [[Farbe, Stärke, Radius], …] Leuchten am Ort, p = Teilchen [Art, Farbe(n), Zahl] (Art: spark, fog, snow, ember,
   dust, mote), sky = Licht vom Horizont [Farbe, Stärke] (oben, wie die Dämmerung am Hügelgrab). */
const MOOD2 = {
  quelle: { d: ['20,40,30', 0.22, 4, 0], l: [['180,255,230', 0.42, 6], ['255,240,190', 0.4, 2.5]], p: ['mote', ['220,255,240', '255,240,200'], 40] },
  feen: { d: ['30,16,50', 0.5, 3, 14], l: [['220,170,255', 0.45, 6]], p: ['spark', ['230,190,255', '190,230,255', '255,220,250'], 80] },
  koenig: { d: ['40,30,10', 0.3, 4, 0], l: [['255,224,140', 0.45, 6]], sky: ['255,210,120', 0.22] },
  kaserne: { d: ['20,22,28', 0.5, 3, 12], l: [['255,170,90', 0.32, 4]], p: ['dust', ['200,190,170'], 30] },
  klingen: { d: ['50,24,20', 0.4, 4, 0], l: [['230,236,246', 0.35, 5]], sky: ['255,120,80', 0.24] },
  hexe: { d: ['14,26,12', 0.6, 2.5, 9], l: [['140,255,110', 0.5, 4]], p: ['fog', ['180,230,170'], 20] },
  jagd: { d: ['24,14,8', 0.55, 3, 10], l: [['255,180,100', 0.4, 4]], p: ['ember', ['255,170,80'], 24] },
  kloster: { d: ['30,24,14', 0.35, 4, 0], l: [['255,230,170', 0.4, 4]], sky: ['255,200,140', 0.2], p: ['dust', ['255,240,200'], 30] },
  laterne: { d: ['10,22,14', 0.62, 2, 8], l: [['200,255,140', 0.55, 4], ['255,255,220', 0.5, 1.2]], p: ['fog', ['190,220,190'], 26] },
  galgen: { d: ['18,16,26', 0.55, 3, 0], l: [['200,210,230', 0.25, 5]], sky: ['170,60,70', 0.26], p: ['fog', ['190,190,210'], 16] },
  eisthron: { d: ['14,30,56', 0.45, 3, 12], l: [['180,230,255', 0.5, 6]], p: ['snow', ['240,250,255'], 90] },
  mammut: { d: ['20,30,44', 0.38, 4, 0], l: [['230,240,255', 0.3, 5]], p: ['snow', ['240,250,255'], 70] },
  eisheer: { d: ['12,24,48', 0.52, 3, 14], l: [['150,210,255', 0.5, 8]], p: ['snow', ['230,245,255'], 60] },
  kurgan: { d: ['40,30,18', 0.3, 4, 0], l: [['255,220,150', 0.3, 5]], sky: ['255,160,80', 0.28] },
  pferde: { d: ['30,24,14', 0.22, 5, 0], l: [['150,220,255', 0.35, 4]], sky: ['255,190,110', 0.24], p: ['dust', ['230,210,170'], 40] },
  tempel: { d: ['30,20,6', 0.4, 3, 12], l: [['255,220,110', 0.55, 6]], p: ['dust', ['255,230,170'], 50] },
  koenigin: { d: ['26,18,30', 0.45, 3, 0], l: [['255,230,160', 0.45, 5]], sky: ['120,90,200', 0.22], p: ['dust', ['240,220,170'], 40] },
  glas: { d: ['10,16,30', 0.5, 4, 16], l: [['190,235,255', 0.5, 8]], p: ['spark', ['200,240,255', '255,255,255', '160,210,255'], 90] },
  schmiede: { d: ['26,8,4', 0.55, 3, 12], l: [['255,120,40', 0.55, 6], ['255,220,120', 0.5, 2.4]], p: ['ember', ['255,140,50', '255,200,90'], 60] },
  obsidian: { d: ['10,4,16', 0.62, 2.5, 10], l: [['180,120,255', 0.45, 5]], p: ['ember', ['200,140,255'], 30] }
};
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
