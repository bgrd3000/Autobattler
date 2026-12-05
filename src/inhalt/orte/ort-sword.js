/* Autobattler · Besonderer Ort: Hain des Schwertes (sword) – einer der ersten fünf Orte (Umbau Stufe 5, claude/umbau-stufe-5d.md).
   Karte, Ort und Stimmung an einer Stelle (regOrt, 20-ort-register.js). Seine Belohnung regelt 33-heroes.js (Held, Artefakt
   oder Steine); die Stimmung malt er selbst (dk dunkle Schicht, lt Lichtschicht – Werkzeuge in 41-site-mood.js). */
regOrt('sword', {
  /* feste Plätze in MAPS: [normale Karte, große Karte] */
  nr: [114, 119],
  karte: {
    n: 'Hain des Schwertes',
    site: 'sword',
    bio: 'herbst',
    d: 'Ein uralter Wald, so dicht, dass kaum Licht den Boden erreicht. Nur ein einzelner Strahl fällt auf die Lichtung – dort steckt ein Schwert im Stein.',
    forest: mir([2, 30, 10, 2.6, 90], [16, 10, 8, 2, 20], [60, 14, 8, 2, -10], [24, 32, 4.2, 1.4, 30], [56, 36, 3.6], [8, 58, 5], [36, 30, 3], [74, 30, 4, 1.6, 0])
  },
  ort: { n: 'Schwert im Stein', w: 'die Klinge der Wahl für den Sieger', ar: ['xSW', 'Klinge der Wahl', { atk: 5 }, { crit: 0.15 }, 'LI', '#ffe07a', 'w'] },
  /* Hain des Schwertes: tiefer Schatten, ein einziger Lichtstrahl von oben links auf das Schwert */
  stimmung: {
    dk: (g, W, H, X, Y, u) => moodDark(g, W, H, X, Y, 2 * u, 7 * u, '6,12,10', 0.66),
    lt: (g, W, H, X, Y, u) => {
      /* Strahl: schmal am Schwert, breiter zur Lichtquelle außerhalb des Feldes */
      const sx = X - 0.62 * H,
        sy = Y - 0.78 * H,
        a = Math.atan2(Y - sy, X - sx) + Math.PI / 2,
        c = Math.cos(a),
        s = Math.sin(a),
        w0 = 1.6 * u,
        w1 = 9 * u;
      const gr = g.createLinearGradient(sx, sy, X, Y);
      gr.addColorStop(0, 'rgba(255,240,190,0)');
      gr.addColorStop(0.55, 'rgba(255,236,180,0.16)');
      gr.addColorStop(1, 'rgba(255,240,200,0.42)');
      g.fillStyle = gr;
      g.beginPath();
      g.moveTo(sx - c * w1, sy - s * w1);
      g.lineTo(sx + c * w1, sy + s * w1);
      g.lineTo(X + c * w0, Y + s * w0);
      g.lineTo(X - c * w0, Y - s * w0);
      g.closePath();
      g.fill();
      /* Lichtfleck am Boden und Staub im Strahl */
      moodGlow(g, X, Y, 5 * u, '255,236,170', 0.42);
      const r = moodRnd(7);
      for (let i = 0; i < 40; i++) {
        const t = 0.35 + r() * 0.65,
          o = (r() - 0.5) * 2 * (w1 + (w0 - w1) * t),
          x = sx + (X - sx) * t + c * o,
          y = sy + (Y - sy) * t + s * o;
        g.fillStyle = `rgba(255,246,210,${0.25 + r() * 0.5})`;
        g.fillRect(x, y, 0.22 * u, 0.22 * u);
      }
    }
  }
});
